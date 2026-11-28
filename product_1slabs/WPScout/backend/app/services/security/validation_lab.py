import base64
import hashlib
import hmac
import json
import time
from datetime import datetime
from typing import Any, Dict, List, Optional
import httpx
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.safety import validate_safe_url
from app.core.vault_crypto import decrypt_secret, encrypt_secret
from app.models.models import (
    AccessAuditLog,
    ActivityLog,
    SandboxEnvironment,
    ValidationRun,
)
from app.services.detection.wp_detector import USER_AGENT

DEFAULT_SANDBOX_FLAGS = {
    "allow_rest_users": True,
    "allow_xmlrpc": True,
    "expose_readme": True,
    "enforce_security_headers": False,
}

VALIDATION_TEST_CATALOG = [
    {
        "key": "rest_user_enum",
        "name": "Unauthenticated REST API User Enumeration",
        "category": "Information Disclosure",
        "tested_role": "unauthenticated",
        "severity": "Medium",
        "description": "Verifies whether /wp-json/wp/v2/users discloses WordPress author usernames without authentication.",
    },
    {
        "key": "xmlrpc_surface",
        "name": "XML-RPC system.listMethods Attack Surface",
        "category": "Authentication Surface",
        "tested_role": "unauthenticated",
        "severity": "Low",
        "description": "Sends a non-destructive system.listMethods XML-RPC POST query to confirm whether RPC endpoints accept remote invocations.",
    },
    {
        "key": "readme_diagnostic",
        "name": "Public Diagnostic File Disclosure (readme.html)",
        "category": "Diagnostic Exposure",
        "tested_role": "unauthenticated",
        "severity": "Informational",
        "description": "Verifies if readme.html is publicly accessible on the sandbox root.",
    },
    {
        "key": "security_headers_guard",
        "name": "Browser Security Headers Enforcement",
        "category": "HTTP Hardening",
        "tested_role": "unauthenticated",
        "severity": "Medium",
        "description": "Evaluates HSTS, X-Frame-Options, and X-Content-Type-Options presence on live sandbox HTTP responses.",
    },
    {
        "key": "priv_boundary_subscriber",
        "name": "Privilege Boundary: Subscriber Role Restriction",
        "category": "Access Control",
        "tested_role": "subscriber",
        "severity": "High",
        "description": "Uses dedicated dummy sandbox_subscriber credentials to verify WordPress enforces HTTP 401/403 on admin settings & post creation.",
    },
    {
        "key": "priv_boundary_editor",
        "name": "Privilege Boundary: Editor User Management Restriction",
        "category": "Access Control",
        "tested_role": "editor",
        "severity": "High",
        "description": "Uses dedicated dummy sandbox_editor credentials to verify Editors cannot enumerate admin edit contexts or create new WordPress users.",
    },
    {
        "key": "xss_kses_sanitization",
        "name": "Content Sanitization Boundary (wp_kses Script Filtering)",
        "category": "XSS / Input Validation",
        "tested_role": "editor",
        "severity": "Medium",
        "description": "Creates an isolated temporary draft with an inert test marker (<script data-wpscout-lab='1'>) via dummy editor account, checks if WP sanitizes it, and deletes the draft immediately.",
    },
    {
        "key": "admin_capability_audit",
        "name": "Dummy Admin Role & Capability Isolation Verification",
        "category": "Privilege Audit",
        "tested_role": "administrator",
        "severity": "Informational",
        "description": "Verifies the isolated sandbox dummy administrator account functions independently via REST API without external third-party credentials.",
    },
]


def ensure_default_sandbox(db: Session) -> SandboxEnvironment:
    sb = db.query(SandboxEnvironment).order_by(SandboxEnvironment.id.asc()).first()
    if not sb:
        now = datetime.utcnow()
        sb = SandboxEnvironment(
            name="WPScout Isolated WordPress Lab Sandbox",
            sandbox_url=settings.WPSCOUT_SANDBOX_URL,
            wp_version="6.x",
            status="Active",
            is_real_wp=True,
            config_flags_json=json.dumps(DEFAULT_SANDBOX_FLAGS),
            test_accounts_json=json.dumps([]),
            last_reset_at=now,
            created_at=now,
            updated_at=now,
        )
        db.add(sb)
        db.commit()
        db.refresh(sb)
    return sb


def _sign_sandbox_control(payload_bytes: bytes, timestamp: str) -> str:
    secret = (settings.WPSCOUT_SANDBOX_HMAC_SECRET or settings.WPSCOUT_VAULT_KEY or "wpscout-sandbox").encode("utf-8")
    msg = timestamp.encode("utf-8") + b"." + payload_bytes
    return hmac.new(secret, msg, hashlib.sha256).hexdigest()


def load_sandbox_accounts_decrypted(sb: SandboxEnvironment) -> Dict[str, Dict[str, str]]:
    """
    Loads ONLY sandbox dummy test accounts configured in SandboxEnvironment.
    Never accesses or extracts third-party website credentials.
    """
    result: Dict[str, Dict[str, str]] = {}
    if not sb.test_accounts_json:
        return result
    try:
        items = json.loads(sb.test_accounts_json)
    except Exception:
        return result
    for item in items:
        role = str(item.get("role") or "").lower()
        uname = str(item.get("username") or "")
        enc_secret = item.get("encrypted_app_password") or ""
        if role and uname and enc_secret:
            try:
                plain = decrypt_secret(enc_secret, aad=f"sandbox:{sb.id}|user:{uname}")
                result[role] = {"username": uname, "app_password": plain, "email": item.get("email", "")}
            except Exception:
                continue
    return result


def serialize_sandbox_public(sb: SandboxEnvironment) -> Dict[str, Any]:
    flags = dict(DEFAULT_SANDBOX_FLAGS)
    if sb.config_flags_json:
        try:
            flags.update(json.loads(sb.config_flags_json))
        except Exception:
            pass
    accounts_meta = []
    if sb.test_accounts_json:
        try:
            for item in json.loads(sb.test_accounts_json):
                accounts_meta.append({
                    "role": item.get("role"),
                    "username": item.get("username"),
                    "email": item.get("email"),
                    "configured": bool(item.get("encrypted_app_password")),
                })
        except Exception:
            pass
    return {
        "id": sb.id,
        "name": sb.name,
        "sandbox_url": sb.sandbox_url,
        "wp_version": sb.wp_version,
        "status": sb.status,
        "is_real_wp": sb.is_real_wp,
        "config_flags": flags,
        "test_accounts": accounts_meta,
        "last_reset_at": sb.last_reset_at.isoformat() if sb.last_reset_at else None,
        "updated_at": sb.updated_at.isoformat() if sb.updated_at else None,
    }


def save_sandbox_test_accounts(
    db: Session,
    sb: SandboxEnvironment,
    accounts: List[Dict[str, str]],
) -> None:
    """Stores dummy sandbox test account Application Passwords encrypted with AES-256-GCM."""
    stored = []
    for a in accounts:
        uname = a["username"].strip()
        role = a["role"].strip().lower()
        raw_pwd = a["app_password"].strip()
        stored.append({
            "role": role,
            "username": uname,
            "email": a.get("email", f"{uname}@sandbox.1slabs.my.id"),
            "encrypted_app_password": encrypt_secret(raw_pwd, aad=f"sandbox:{sb.id}|user:{uname}"),
        })
    sb.test_accounts_json = json.dumps(stored)
    sb.updated_at = datetime.utcnow()
    db.flush()


async def push_sandbox_control_to_wp(
    sb: SandboxEnvironment,
    action: str,
    flags: Dict[str, Any],
) -> Dict[str, Any]:
    """
    Calls the isolated WordPress sandbox MU-plugin control endpoint using HMAC-SHA256
    so hardening toggles & cleanup run directly inside the isolated WP installation.
    """
    base_url = sb.sandbox_url.rstrip("/")
    control_url = f"{base_url}/wp-json/wpscout-sandbox/v1/control"
    ok_safe, reason = validate_safe_url(control_url)
    if not ok_safe:
        return {"ok": False, "detail": f"SSRF Guard blocked URL: {reason}"}

    payload_obj = {"action": action, "flags": flags}
    body_bytes = json.dumps(payload_obj, separators=(",", ":")).encode("utf-8")
    ts = str(int(time.time()))
    sig = _sign_sandbox_control(body_bytes, ts)

    try:
        async with httpx.AsyncClient(timeout=12.0, verify=False) as client:
            resp = await client.post(
                control_url,
                content=body_bytes,
                headers={
                    "User-Agent": USER_AGENT,
                    "Content-Type": "application/json",
                    "X-WPScout-Timestamp": ts,
                    "X-WPScout-Signature": sig,
                },
            )
            if resp.status_code == 200:
                return {"ok": True, "response": resp.json()}
            return {"ok": False, "detail": f"Sandbox control returned HTTP {resp.status_code}: {resp.text[:200]}"}
    except Exception as exc:
        return {"ok": False, "detail": f"Sandbox control request failed: {str(exc)[:200]}"}


def _basic_auth(username: str, app_password: str) -> str:
    return "Basic " + base64.b64encode(f"{username}:{app_password}".encode("utf-8")).decode("ascii")


async def execute_sandbox_validation_suite(
    db: Session,
    sb: SandboxEnvironment,
    user_id: int,
    test_case_keys: Optional[List[str]] = None,
    domain_id: Optional[int] = None,
    security_finding_id: Optional[int] = None,
) -> List[ValidationRun]:
    """
    Runs real non-destructive validation tests against the configured isolated WordPress
    sandbox environment using ONLY dummy sandbox accounts and captures technical HTTP evidence.
    """
    base_url = sb.sandbox_url.rstrip("/")
    ok_safe, reason = validate_safe_url(base_url)
    if not ok_safe:
        raise ValueError(f"Sandbox URL blocked by SSRF Guard: {reason}")

    accounts = load_sandbox_accounts_decrypted(sb)
    selected_keys = set(test_case_keys or [t["key"] for t in VALIDATION_TEST_CATALOG])
    catalog_map = {t["key"]: t for t in VALIDATION_TEST_CATALOG if t["key"] in selected_keys}

    now = datetime.utcnow()
    created_runs: List[ValidationRun] = []

    async with httpx.AsyncClient(timeout=12.0, verify=False, headers={"User-Agent": USER_AGENT}) as client:
        # Check WordPress version from REST index cleanly
        try:
            root_resp = await client.get(f"{base_url}/wp-json/", follow_redirects=False)
            if root_resp.status_code == 200:
                sb.status = "Active"
        except Exception:
            pass

        for key, meta in catalog_map.items():
            t0 = time.monotonic()
            status = "Validated"
            exploitable = False
            remediation_verified = False
            impact = ""
            evidence: Dict[str, Any] = {"sandbox_url": base_url, "test_case": key}

            try:
                if key == "rest_user_enum":
                    ep = f"{base_url}/wp-json/wp/v2/users"
                    r = await client.get(ep, follow_redirects=False)
                    ms = int((time.monotonic() - t0) * 1000)
                    evidence.update({"method": "GET", "endpoint": ep, "http_status": r.status_code, "latency_ms": ms})
                    if r.status_code == 200 and isinstance(r.json(), list) and len(r.json()) > 0:
                        slugs = [str(u.get("slug")) for u in r.json()[:5]]
                        exploitable = True
                        status = "Validated"
                        evidence["disclosed_slugs"] = slugs
                        impact = f"Confirmed unauthenticated user enumeration: exposed {len(slugs)} sandbox user slug(s): {', '.join(slugs)}."
                    else:
                        exploitable = False
                        remediation_verified = True
                        status = "Mitigated"
                        impact = f"Verified REST user endpoint restricted without authentication (HTTP {r.status_code})."

                elif key == "xmlrpc_surface":
                    ep = f"{base_url}/xmlrpc.php"
                    payload = '<?xml version="1.0"?><methodCall><methodName>system.listMethods</methodName><params></params></methodCall>'
                    r = await client.post(ep, content=payload, headers={"Content-Type": "text/xml"}, follow_redirects=False)
                    ms = int((time.monotonic() - t0) * 1000)
                    evidence.update({"method": "POST", "endpoint": ep, "http_status": r.status_code, "latency_ms": ms})
                    txt = r.text or ""
                    if r.status_code == 200 and "<methodResponse>" in txt and "<fault>" not in txt:
                        mcount = txt.count("<string>")
                        exploitable = True
                        status = "Validated"
                        evidence["rpc_methods_count"] = mcount
                        impact = f"Confirmed active XML-RPC service responding to system.listMethods with {mcount} RPC methods."
                    else:
                        exploitable = False
                        remediation_verified = True
                        status = "Mitigated"
                        evidence["response_excerpt"] = txt[:160]
                        impact = f"Verified XML-RPC requests blocked or disabled (HTTP {r.status_code})."

                elif key == "readme_diagnostic":
                    ep = f"{base_url}/readme.html"
                    r = await client.get(ep, follow_redirects=False)
                    ms = int((time.monotonic() - t0) * 1000)
                    evidence.update({"method": "GET", "endpoint": ep, "http_status": r.status_code, "latency_ms": ms})
                    if r.status_code == 200 and "wordpress" in (r.text or "").lower():
                        exploitable = True
                        status = "Validated"
                        impact = "Confirmed readme.html diagnostic file publicly readable over HTTP."
                    else:
                        exploitable = False
                        remediation_verified = True
                        status = "Mitigated"
                        impact = f"Verified readme.html access is blocked or absent (HTTP {r.status_code})."

                elif key == "security_headers_guard":
                    r = await client.get(f"{base_url}/", follow_redirects=True)
                    ms = int((time.monotonic() - t0) * 1000)
                    hdrs = {k.lower(): v for k, v in r.headers.items()}
                    missing = [h for h in ("strict-transport-security", "x-frame-options", "x-content-type-options") if h not in hdrs]
                    evidence.update({"method": "GET", "endpoint": f"{base_url}/", "http_status": r.status_code, "missing_headers": missing, "latency_ms": ms})
                    if missing:
                        exploitable = True
                        status = "Validated"
                        impact = f"Confirmed missing security headers on live HTTP response: {', '.join(missing)}."
                    else:
                        exploitable = False
                        remediation_verified = True
                        status = "Mitigated"
                        impact = "All core HTTP defense headers (HSTS, X-Frame-Options, X-Content-Type-Options) verified present."

                elif key == "priv_boundary_subscriber":
                    creds = accounts.get("subscriber")
                    if not creds:
                        status = "Error"
                        impact = "Dummy sandbox_subscriber credentials are not configured in Sandbox Environment."
                    else:
                        ep_settings = f"{base_url}/wp-json/wp/v2/settings"
                        ep_posts = f"{base_url}/wp-json/wp/v2/posts"
                        h = {"Authorization": _basic_auth(creds["username"], creds["app_password"])}
                        r_set = await client.get(ep_settings, headers=h)
                        r_post = await client.post(ep_posts, json={"title": "WPScout Priv Boundary Check", "status": "publish"}, headers=h)
                        ms = int((time.monotonic() - t0) * 1000)
                        evidence.update({
                            "tested_account": creds["username"],
                            "settings_status": r_set.status_code,
                            "post_create_status": r_post.status_code,
                            "latency_ms": ms,
                        })
                        if r_set.status_code in (401, 403) and r_post.status_code in (401, 403):
                            exploitable = False
                            remediation_verified = True
                            status = "Mitigated"
                            impact = (
                                f"Privilege boundary verified: dummy '{creds['username']}' rejected with "
                                f"HTTP {r_set.status_code} on settings and HTTP {r_post.status_code} on post publishing."
                            )
                        else:
                            exploitable = True
                            status = "Validated"
                            impact = f"Privilege boundary anomaly: subscriber got HTTP {r_set.status_code}/{r_post.status_code}."

                elif key == "priv_boundary_editor":
                    creds = accounts.get("editor")
                    if not creds:
                        status = "Error"
                        impact = "Dummy sandbox_editor credentials are not configured in Sandbox Environment."
                    else:
                        ep_users = f"{base_url}/wp-json/wp/v2/users?context=edit"
                        ep_set = f"{base_url}/wp-json/wp/v2/settings"
                        h = {"Authorization": _basic_auth(creds["username"], creds["app_password"])}
                        r_u = await client.get(ep_users, headers=h)
                        r_s = await client.get(ep_set, headers=h)
                        ms = int((time.monotonic() - t0) * 1000)
                        evidence.update({
                            "tested_account": creds["username"],
                            "users_edit_status": r_u.status_code,
                            "settings_status": r_s.status_code,
                            "latency_ms": ms,
                        })
                        if r_u.status_code in (401, 403) and r_s.status_code in (401, 403):
                            exploitable = False
                            remediation_verified = True
                            status = "Mitigated"
                            impact = (
                                f"Privilege boundary verified: dummy editor '{creds['username']}' denied user management "
                                f"(HTTP {r_u.status_code}) and site settings (HTTP {r_s.status_code})."
                            )
                        else:
                            exploitable = True
                            status = "Validated"
                            impact = f"Unexpected editor privilege scope detected (HTTP {r_u.status_code}/{r_s.status_code})."

                elif key == "xss_kses_sanitization":
                    creds = accounts.get("editor") or accounts.get("administrator")
                    if not creds:
                        status = "Error"
                        impact = "Dummy editor/administrator credentials required to verify WP kses HTML sanitization."
                    else:
                        ep_posts = f"{base_url}/wp-json/wp/v2/posts"
                        h = {"Authorization": _basic_auth(creds["username"], creds["app_password"])}
                        inert_probe = '<p>WPScout Sanitization Check</p><script data-wpscout-lab="1">/*noop*/</script>'
                        r_create = await client.post(
                            ep_posts,
                            json={"title": "[WPScout Lab] KSES Probe", "content": inert_probe, "status": "draft"},
                            headers=h,
                        )
                        ms = int((time.monotonic() - t0) * 1000)
                        evidence.update({"tested_account": creds["username"], "create_status": r_create.status_code, "latency_ms": ms})
                        if r_create.status_code in (200, 201):
                            pdata = r_create.json()
                            post_id = pdata.get("id")
                            rendered = (pdata.get("content") or {}).get("rendered") or ""
                            raw_saved = (pdata.get("content") or {}).get("raw") or ""
                            evidence["wp_post_id"] = post_id
                            evidence["rendered_excerpt"] = rendered[:220]
                            # Immediately delete temporary validation draft
                            if post_id:
                                await client.delete(f"{ep_posts}/{post_id}?force=true", headers=h)
                            if "<script" in rendered.lower() or "<script" in raw_saved.lower():
                                exploitable = True
                                status = "Validated"
                                impact = (
                                    f"Confirmed unfiltered HTML capability for '{creds['username']}': <script> probe persisted in draft #{post_id} (draft cleaned up)."
                                )
                            else:
                                exploitable = False
                                remediation_verified = True
                                status = "Mitigated"
                                impact = f"Verified wp_kses stripped <script> tag from '{creds['username']}' post content before storage (draft #{post_id} cleaned up)."
                        else:
                            status = "Failed"
                            impact = f"Sanitization test draft could not be created (HTTP {r_create.status_code})."

                elif key == "admin_capability_audit":
                    creds = accounts.get("administrator")
                    if not creds:
                        status = "Error"
                        impact = "Dummy sandbox_admin credentials not configured."
                    else:
                        ep_me = f"{base_url}/wp-json/wp/v2/users/me?context=edit"
                        r = await client.get(ep_me, headers={"Authorization": _basic_auth(creds["username"], creds["app_password"])})
                        ms = int((time.monotonic() - t0) * 1000)
                        evidence.update({"tested_account": creds["username"], "endpoint": ep_me, "http_status": r.status_code, "latency_ms": ms})
                        if r.status_code == 200:
                            me_data = r.json()
                            roles = me_data.get("roles") or []
                            caps = [c for c, v in (me_data.get("capabilities") or {}).items() if v is True][:12]
                            exploitable = False
                            remediation_verified = True
                            status = "Mitigated"
                            evidence["roles"] = roles
                            evidence["sample_capabilities"] = caps
                            impact = f"Verified dummy administrator '{creds['username']}' connected to isolated sandbox with roles {roles}."
                        else:
                            status = "Failed"
                            impact = f"Dummy sandbox admin REST check failed with HTTP {r.status_code}."
            except Exception as exc:
                status = "Failed"
                impact = f"Validation execution error: {str(exc)[:220]}"
                evidence["error"] = str(exc)[:220]

            vrun = ValidationRun(
                sandbox_id=sb.id,
                domain_id=domain_id,
                security_finding_id=security_finding_id,
                triggered_by_user_id=user_id,
                test_case_key=key,
                test_case_name=meta["name"],
                category=meta["category"],
                tested_role=meta["tested_role"],
                status=status,
                exploitable=exploitable,
                severity=meta["severity"],
                impact_summary=impact,
                technical_evidence_json=json.dumps(evidence),
                remediation_verified=remediation_verified,
                executed_at=datetime.utcnow(),
            )
            db.add(vrun)
            created_runs.append(vrun)

    db.flush()
    db.add(
        AccessAuditLog(
            user_id=user_id,
            domain_id=domain_id,
            action="validation_lab_executed",
            result="Success",
            metadata_json=json.dumps({
                "sandbox_id": sb.id,
                "tests_run": len(created_runs),
                "validated_exploitable": sum(1 for r in created_runs if r.exploitable),
                "mitigated_count": sum(1 for r in created_runs if r.status == "Mitigated"),
            }),
            created_at=now,
        )
    )
    db.add(
        ActivityLog(
            event_type="exploit_validation_lab",
            title=f"Exploit Validation Lab ran {len(created_runs)} test(s) on {sb.name}",
            details=f"Confirmed {sum(1 for r in created_runs if r.exploitable)} exposed, {sum(1 for r in created_runs if r.status == 'Mitigated')} hardened",
            status="info",
            created_at=now,
        )
    )
    db.commit()
    for r in created_runs:
        db.refresh(r)
    return created_runs

