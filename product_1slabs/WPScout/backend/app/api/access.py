import json
import secrets
from datetime import datetime, timedelta
from typing import Any, Dict, List, Optional
from fastapi import APIRouter, Depends, File, HTTPException, Request, UploadFile, status
from fastapi.responses import PlainTextResponse
from sqlalchemy.orm import Session

from app.core.rate_limit import rate_limit
from app.core.safety import normalize_domain, verify_domain_ownership_check
from app.core.security import get_current_user, verify_password
from app.core.vault_crypto import decrypt_secret, encrypt_secret
from app.database.session import get_db
from app.models.models import (
    AccessAuditLog,
    ActivityLog,
    CredentialAccessLog,
    Domain,
    EncryptedCredential,
    LoginEndpoint,
    SecretHandover,
    SecurityFinding,
    User,
    WebsiteAuthorization,
    WebsiteConnection,
    WordPressAccount,
)
from app.schemas.schemas import (
    AccessAuditRunRequest,
    AccountCreateRequest,
    AccountRoleUpdateRequest,
    AuthorizationCreateRequest,
    AuthorizationVerifyRequest,
    ConnectionVerifyRequest,
    CredentialCreateRequest,
    CredentialRevealRequest,
    CredentialUpdateRequest,
    SecretHandoverCreateRequest,
    SecretHandoverRedeemRequest,
)
from app.services.access.audit_logger import (
    check_website_authorization,
    record_access_audit,
    record_credential_access,
)
from app.services.access.login_discovery import (
    discover_login_endpoints_for_domain,
    serialize_login_endpoint,
)
from app.services.access.security_audit import run_authorized_security_exposure_audit
from app.services.access.wp_connection import (
    VALID_WP_ROLES,
    provision_wordpress_account_remote,
    sync_wordpress_accounts_from_site,
    update_wordpress_account_role_remote,
    verify_authorized_wp_connection,
)

router = APIRouter(prefix="/api/access", tags=["WordPress Access Intelligence"])


def _serialize_authorization(auth: WebsiteAuthorization) -> Dict[str, Any]:
    now = datetime.utcnow()
    effective_status = auth.verification_status
    if auth.expires_at and auth.expires_at < now and effective_status in ("Verified Ownership", "Authorized by Client"):
        effective_status = "Authorization Expired"

    return {
        "id": auth.id,
        "domain_id": auth.domain_id,
        "domain": auth.domain,
        "owner_reference": auth.owner_reference,
        "verification_method": auth.verification_method,
        "verification_token": auth.verification_token,
        "verification_status": effective_status,
        "verified_by_user_id": auth.verified_by_user_id,
        "verification_file_name": auth.verification_file_name,
        "authorization_notes": auth.authorization_notes,
        "verified_at": auth.verified_at.isoformat() if auth.verified_at else None,
        "expires_at": auth.expires_at.isoformat() if auth.expires_at else None,
        "created_at": auth.created_at.isoformat() if auth.created_at else None,
        "updated_at": auth.updated_at.isoformat() if auth.updated_at else None,
        "is_active": effective_status in ("Verified Ownership", "Authorized by Client"),
    }


def _serialize_credential(cred: EncryptedCredential, domain_name: Optional[str] = None) -> Dict[str, Any]:
    return {
        "id": cred.id,
        "domain_id": cred.domain_id,
        "domain": domain_name or (cred.domain_obj.domain if cred.domain_obj else None),
        "authorization_id": cred.authorization_id,
        "website_url": cred.website_url,
        "login_url": cred.login_url,
        "username": cred.username,
        "password_masked": "••••••••••••",
        "has_encrypted_secret": bool(cred.encrypted_password),
        "encryption_algorithm": "AES-256-GCM",
        "auth_type": cred.auth_type,
        "account_role": cred.account_role,
        "account_description": cred.account_description,
        "credential_owner": cred.credential_owner,
        "created_at": cred.created_at.isoformat() if cred.created_at else None,
        "last_verified_at": cred.last_verified_at.isoformat() if cred.last_verified_at else None,
        "rotated_at": cred.rotated_at.isoformat() if cred.rotated_at else None,
        "updated_at": cred.updated_at.isoformat() if cred.updated_at else None,
    }


def _serialize_connection(conn: WebsiteConnection, domain_name: Optional[str] = None) -> Dict[str, Any]:
    perms: List[str] = []
    if conn.available_permissions_json:
        try:
            perms = json.loads(conn.available_permissions_json)
        except Exception:
            perms = []
    granted_perms: List[str] = perms
    if conn.granted_permissions_json:
        try:
            granted_perms = json.loads(conn.granted_permissions_json)
        except Exception:
            pass
    pub_caps: Dict[str, Any] = {}
    if conn.publishing_capabilities_json:
        try:
            pub_caps = json.loads(conn.publishing_capabilities_json)
        except Exception:
            pub_caps = {}
    return {
        "id": conn.id,
        "domain_id": conn.domain_id,
        "domain": domain_name or (conn.domain_obj.domain if conn.domain_obj else None),
        "credential_id": conn.credential_id,
        "website_url": conn.website_url,
        "website_name": conn.website_name or domain_name or (conn.domain_obj.domain if conn.domain_obj else None),
        "integration_method": conn.integration_method,
        "connection_status": conn.connection_status,
        "authenticated_username": conn.authenticated_username,
        "verified_role": conn.verified_role,
        "available_permissions": perms,
        "granted_permissions": granted_perms,
        "publishing_capabilities": pub_caps,
        "last_verified_at": conn.last_verified_at.isoformat() if conn.last_verified_at else None,
        "last_synced_at": conn.last_synced_at.isoformat() if conn.last_synced_at else None,
        "error_message": conn.error_message,
        "created_at": conn.created_at.isoformat() if conn.created_at else None,
    }


def _serialize_wp_account(acct: WordPressAccount, domain_name: Optional[str] = None) -> Dict[str, Any]:
    return {
        "id": acct.id,
        "domain_id": acct.domain_id,
        "domain": domain_name or (acct.domain_obj.domain if acct.domain_obj else None),
        "connection_id": acct.connection_id,
        "wp_user_id": acct.wp_user_id,
        "username": acct.username,
        "email": acct.email,
        "display_name": acct.display_name,
        "role": acct.role,
        "description": acct.description,
        "provisioning_status": acct.provisioning_status,
        "created_at": acct.created_at.isoformat() if acct.created_at else None,
        "updated_at": acct.updated_at.isoformat() if acct.updated_at else None,
    }


# =============================================================================
# 1. ACCESS INTELLIGENCE DASHBOARD & AUDIT TABLE
# =============================================================================

@router.get("/overview")
def get_access_intelligence_overview(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    now = datetime.utcnow()
    auths = db.query(WebsiteAuthorization).all()
    authorized_count = 0
    pending_count = 0
    for a in auths:
        if a.expires_at and a.expires_at < now and a.verification_status in ("Verified Ownership", "Authorized by Client"):
            a.verification_status = "Authorization Expired"
            db.flush()
        if a.verification_status in ("Verified Ownership", "Authorized by Client"):
            authorized_count += 1
        elif a.verification_status == "Pending Verification":
            pending_count += 1
    db.commit()

    detected_login_pages = (
        db.query(LoginEndpoint)
        .filter(LoginEndpoint.endpoint_path == "/wp-login.php", LoginEndpoint.is_available.is_(True))
        .count()
    )
    verified_connections = (
        db.query(WebsiteConnection)
        .filter(WebsiteConnection.connection_status == "Verified")
        .count()
    )
    failed_auth_checks = (
        db.query(WebsiteConnection)
        .filter(WebsiteConnection.connection_status == "Failed")
        .count()
    )
    managed_accounts = db.query(WordPressAccount).count()

    recent_audit = (
        db.query(AccessAuditLog)
        .order_by(AccessAuditLog.created_at.desc(), AccessAuditLog.id.desc())
        .limit(12)
        .all()
    )
    domain_lookup = {d.id: d.domain for d in db.query(Domain.id, Domain.domain).all()}
    user_lookup = {u.id: u.username for u in db.query(User.id, User.username).all()}

    recent_connections = (
        db.query(WebsiteConnection)
        .order_by(WebsiteConnection.updated_at.desc(), WebsiteConnection.id.desc())
        .limit(8)
        .all()
    )
    recent_accounts = (
        db.query(WordPressAccount)
        .order_by(WordPressAccount.created_at.desc(), WordPressAccount.id.desc())
        .limit(8)
        .all()
    )

    # Security audit summaries for authorized websites
    authorized_domain_ids = [
        a.domain_id for a in auths if a.verification_status in ("Verified Ownership", "Authorized by Client")
    ]
    security_summaries = []
    if authorized_domain_ids:
        auth_domains = db.query(Domain).filter(Domain.id.in_(authorized_domain_ids)).all()
        for d in auth_domains:
            security_summaries.append({
                "domain_id": d.id,
                "domain": d.domain,
                "https_available": d.https_available,
                "wp_version": d.wp_version,
                "security_risk": d.security_risk,
                "security_findings_count": d.security_findings_count,
                "last_scanned_at": d.last_scanned_at.isoformat() if d.last_scanned_at else None,
            })

    return {
        "statistics": {
            "total_authorized_websites": authorized_count,
            "detected_login_pages": detected_login_pages,
            "verified_website_connections": verified_connections,
            "managed_wordpress_accounts": managed_accounts,
            "pending_access_verification": pending_count,
            "failed_authentication_checks": failed_auth_checks,
        },
        "recent_verification_activity": [
            {
                "id": log.id,
                "user_id": log.user_id,
                "username": user_lookup.get(log.user_id, "system"),
                "domain_id": log.domain_id,
                "domain": domain_lookup.get(log.domain_id, "Workspace"),
                "action": log.action,
                "result": log.result,
                "metadata": json.loads(log.metadata_json) if log.metadata_json else {},
                "created_at": log.created_at.isoformat() if log.created_at else None,
            }
            for log in recent_audit
        ],
        "website_connections": [_serialize_connection(c, domain_lookup.get(c.domain_id)) for c in recent_connections],
        "recent_account_provisioning": [_serialize_wp_account(a, domain_lookup.get(a.domain_id)) for a in recent_accounts],
        "security_audit_summaries": security_summaries,
    }


@router.get("/audit/table")
def get_access_audit_table(
    search: Optional[str] = None,
    auth_status: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    domains_q = db.query(Domain)
    if search and search.strip():
        q = f"%{search.strip()}%"
        domains_q = domains_q.filter((Domain.domain.ilike(q)) | (Domain.title.ilike(q)))

    domains = domains_q.order_by(Domain.id.desc()).all()
    rows = []

    for dom in domains:
        auth = dom.authorization
        status_label = auth.verification_status if auth else ("Verified Ownership" if dom.ownership_verified else "Not Authorized")
        if auth and auth.expires_at and auth.expires_at < datetime.utcnow() and status_label in ("Verified Ownership", "Authorized by Client"):
            status_label = "Authorization Expired"

        if auth_status and auth_status != "all" and status_label != auth_status:
            continue

        # Primary login endpoint (/wp-login.php)
        login_ep = next((ep for ep in dom.login_endpoints if ep.endpoint_path == "/wp-login.php"), None)
        if not login_ep and dom.login_endpoints:
            login_ep = dom.login_endpoints[0]

        website_url = dom.final_url or f"{'https' if dom.https_available else 'http'}://{dom.domain}"
        login_url = login_ep.login_url if login_ep else None
        login_page_status = (
            f"Available (HTTP {login_ep.http_status})"
            if login_ep and login_ep.is_available
            else (f"HTTP {login_ep.http_status}" if login_ep and login_ep.http_status else "Not Scanned")
        )

        # Latest connection
        latest_conn = sorted(dom.connections, key=lambda c: c.updated_at or datetime.min, reverse=True)
        conn = latest_conn[0] if latest_conn else None

        rows.append({
            "domain_id": dom.id,
            "domain": dom.domain,
            "website_url": website_url,
            "wp_status": dom.wp_status,
            "login_url": login_url,
            "authorization_id": auth.id if auth else None,
            "authorization_status": status_label,
            "login_page_status": login_page_status,
            "login_available": bool(login_ep and login_ep.is_available),
            "connection_id": conn.id if conn else None,
            "connection_status": conn.connection_status if conn else "Not Connected",
            "verified_username": conn.authenticated_username if conn else None,
            "account_role": conn.verified_role if conn else None,
            "last_verified": conn.last_verified_at.isoformat() if conn and conn.last_verified_at else (auth.verified_at.isoformat() if auth and auth.verified_at else None),
            "credentials_count": len(dom.credentials),
            "accounts_count": len(dom.wp_accounts),
            "security_risk": dom.security_risk,
            "security_findings_count": dom.security_findings_count,
        })

    return {"rows": rows}


# =============================================================================
# 2. WEBSITE AUTHORIZATION MANAGEMENT
# =============================================================================

@router.get("/authorization")
def list_authorizations(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    auths = db.query(WebsiteAuthorization).order_by(WebsiteAuthorization.updated_at.desc()).all()
    return {"authorizations": [_serialize_authorization(a) for a in auths]}


@router.post("/authorization")
def create_or_update_authorization(
    payload: AuthorizationCreateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    dom = db.query(Domain).filter(Domain.id == payload.domain_id).first()
    if not dom:
        raise HTTPException(status_code=404, detail="Domain record not found.")

    allowed_methods = {"DNS TXT", "Verification File", "Admin Approval"}
    if payload.verification_method not in allowed_methods:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid verification method. Choose from: {', '.join(sorted(allowed_methods))}",
        )

    now = datetime.utcnow()
    expires_at = now + timedelta(days=payload.expires_in_days)
    token = dom.verification_token or f"1slabs-{secrets.token_hex(8)}"
    dom.verification_token = token

    auth = db.query(WebsiteAuthorization).filter(WebsiteAuthorization.domain_id == dom.id).first()
    if not auth:
        auth = WebsiteAuthorization(
            domain_id=dom.id,
            domain=dom.domain,
            owner_reference=payload.owner_reference.strip(),
            verification_method=payload.verification_method,
            verification_token=token,
            verification_status="Pending Verification",
            authorization_notes=payload.authorization_notes,
            expires_at=expires_at,
            created_at=now,
            updated_at=now,
        )
        db.add(auth)
    else:
        auth.owner_reference = payload.owner_reference.strip()
        auth.verification_method = payload.verification_method
        auth.authorization_notes = payload.authorization_notes
        auth.expires_at = expires_at
        auth.updated_at = now

    record_access_audit(
        db=db,
        user_id=current_user.id,
        domain_id=dom.id,
        action="authorization_created",
        result="Success",
        metadata={
            "domain": dom.domain,
            "owner_reference": auth.owner_reference,
            "verification_method": auth.verification_method,
            "status": auth.verification_status,
        },
    )
    db.commit()
    db.refresh(auth)
    return {"message": "Website authorization record prepared.", "authorization": _serialize_authorization(auth)}


@router.get("/authorization/{auth_id}/verification-file")
def download_verification_file(
    auth_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    auth = db.query(WebsiteAuthorization).filter(WebsiteAuthorization.id == auth_id).first()
    if not auth:
        raise HTTPException(status_code=404, detail="Authorization record not found.")
    content = f"wpscout-verification={auth.verification_token}\n"
    return PlainTextResponse(
        content=content,
        headers={
            "Content-Disposition": 'attachment; filename="wpscout-verify.txt"',
            "Access-Control-Expose-Headers": "Content-Disposition",
        },
    )


@router.post("/authorization/{auth_id}/upload-proof")
async def upload_client_verification_file(
    auth_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    auth = db.query(WebsiteAuthorization).filter(WebsiteAuthorization.id == auth_id).first()
    if not auth:
        raise HTTPException(status_code=404, detail="Authorization record not found.")

    raw_bytes = await file.read(1024 * 512)  # Max 512 KB proof file
    if not raw_bytes:
        raise HTTPException(status_code=400, detail="Uploaded verification file is empty.")

    safe_name = (file.filename or "verification-proof.txt")[:180]
    auth.verification_file_name = safe_name
    auth.updated_at = datetime.utcnow()

    # If the uploaded verification file itself contains the exact verification token, mark verified via file upload
    text_preview = ""
    try:
        text_preview = raw_bytes.decode("utf-8", errors="ignore")
    except Exception:
        pass

    dom = db.query(Domain).filter(Domain.id == auth.domain_id).first()
    if f"wpscout-verification={auth.verification_token}" in text_preview:
        auth.verification_status = "Authorized by Client"
        auth.verification_method = "Verification File"
        auth.verified_by_user_id = current_user.id
        auth.verified_at = datetime.utcnow()
        if not auth.expires_at:
            auth.expires_at = datetime.utcnow() + timedelta(days=90)
        if dom:
            dom.ownership_verified = True
            dom.verification_method = "Verification File"

    record_access_audit(
        db=db,
        user_id=current_user.id,
        domain_id=auth.domain_id,
        action="authorization_proof_uploaded",
        result="Success",
        metadata={"domain": auth.domain, "filename": safe_name, "status": auth.verification_status},
    )
    db.commit()
    db.refresh(auth)
    return {
        "message": f"Uploaded proof file '{safe_name}'. Current status: {auth.verification_status}.",
        "authorization": _serialize_authorization(auth),
    }


@router.post("/authorization/{auth_id}/verify")
async def verify_authorization(
    auth_id: int,
    payload: AuthorizationVerifyRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(rate_limit("auth_verify", max_requests=25, window_seconds=60)),
):
    auth = db.query(WebsiteAuthorization).filter(WebsiteAuthorization.id == auth_id).first()
    if not auth:
        raise HTTPException(status_code=404, detail="Authorization record not found.")

    dom = db.query(Domain).filter(Domain.id == auth.domain_id).first()
    if not dom:
        raise HTTPException(status_code=404, detail="Associated domain not found.")

    now = datetime.utcnow()
    if payload.expires_in_days:
        auth.expires_at = now + timedelta(days=payload.expires_in_days)
    elif not auth.expires_at or auth.expires_at < now:
        auth.expires_at = now + timedelta(days=90)

    if payload.authorization_notes:
        auth.authorization_notes = payload.authorization_notes

    mode = payload.mode
    if mode == "auto":
        if auth.verification_method == "Admin Approval":
            mode = "admin_approval"
        elif auth.verification_method == "Verification File":
            mode = "verification_file"
        else:
            mode = "dns_txt"

    if mode == "admin_approval":
        auth.verification_method = "Admin Approval"
        auth.verification_status = "Authorized by Client"
        auth.verified_by_user_id = current_user.id
        auth.verified_at = now
        auth.updated_at = now
        dom.ownership_verified = True
        dom.verification_method = "Admin Approval"

        record_access_audit(
            db=db,
            user_id=current_user.id,
            domain_id=dom.id,
            action="authorization_verified",
            result="Success",
            metadata={"domain": dom.domain, "method": "Admin Approval", "status": auth.verification_status},
        )
        db.commit()
        db.refresh(auth)
        return {
            "verified": True,
            "message": f"Client authorization manually approved for {dom.domain}.",
            "authorization": _serialize_authorization(auth),
        }

    # Live DNS TXT or HTTP /.well-known/wpscout-verify.txt verification
    check_res = await verify_domain_ownership_check(dom.domain, auth.verification_token)
    if check_res["verified"]:
        auth.verification_method = check_res["method"] or auth.verification_method
        auth.verification_status = "Verified Ownership"
        auth.verified_by_user_id = current_user.id
        auth.verified_at = now
        auth.updated_at = now
        dom.ownership_verified = True
        dom.verification_method = auth.verification_method

        record_access_audit(
            db=db,
            user_id=current_user.id,
            domain_id=dom.id,
            action="authorization_verified",
            result="Success",
            metadata={"domain": dom.domain, "method": auth.verification_method, "status": "Verified Ownership"},
        )
        db.commit()
        db.refresh(auth)
        return {
            "verified": True,
            "message": check_res["message"],
            "authorization": _serialize_authorization(auth),
        }

    auth.updated_at = now
    record_access_audit(
        db=db,
        user_id=current_user.id,
        domain_id=dom.id,
        action="authorization_verified",
        result="Failed",
        metadata={"domain": dom.domain, "method": mode, "reason": check_res["message"]},
    )
    db.commit()
    db.refresh(auth)
    return {
        "verified": False,
        "message": check_res["message"],
        "authorization": _serialize_authorization(auth),
    }


# =============================================================================
# 3. WORDPRESS LOGIN ENDPOINT DISCOVERY
# =============================================================================

@router.get("/websites/{domain_id}/login-endpoints")
async def get_or_scan_login_endpoints(
    domain_id: int,
    refresh: bool = False,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    dom = db.query(Domain).filter(Domain.id == domain_id).first()
    if not dom:
        raise HTTPException(status_code=404, detail="Website record not found.")

    if refresh or not dom.login_endpoints:
        is_auth, _, auth_status, reason = check_website_authorization(db, domain_id)
        if not is_auth:
            raise HTTPException(
                status_code=403,
                detail=f"Authorization required before active login endpoint probing ({auth_status}): {reason}",
            )
        endpoints = await discover_login_endpoints_for_domain(db, dom)
        record_access_audit(
            db=db,
            user_id=current_user.id,
            domain_id=dom.id,
            action="login_discovery",
            result="Success",
            metadata={
                "domain": dom.domain,
                "endpoints_checked": len(endpoints),
                "available_count": sum(1 for e in endpoints if e["is_available"]),
            },
        )
        db.commit()
        return {"domain_id": dom.id, "domain": dom.domain, "endpoints": endpoints}

    return {
        "domain_id": dom.id,
        "domain": dom.domain,
        "endpoints": [serialize_login_endpoint(ep) for ep in dom.login_endpoints],
    }


@router.post("/websites/{domain_id}/login-endpoints/scan")
async def trigger_login_endpoint_discovery(
    domain_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(rate_limit("login_discovery", max_requests=20, window_seconds=60)),
):
    is_auth, _, auth_status, reason = check_website_authorization(db, domain_id)
    if not is_auth:
        record_access_audit(
            db=db,
            user_id=current_user.id,
            domain_id=domain_id,
            action="login_discovery",
            result="Denied",
            metadata={"reason": reason, "auth_status": auth_status},
        )
        db.commit()
        raise HTTPException(status_code=403, detail=reason)

    dom = db.query(Domain).filter(Domain.id == domain_id).first()
    endpoints = await discover_login_endpoints_for_domain(db, dom)
    record_access_audit(
        db=db,
        user_id=current_user.id,
        domain_id=dom.id,
        action="login_discovery",
        result="Success",
        metadata={
            "domain": dom.domain,
            "endpoints_checked": len(endpoints),
            "available_count": sum(1 for e in endpoints if e["is_available"]),
        },
    )
    db.commit()
    return {"domain_id": dom.id, "domain": dom.domain, "endpoints": endpoints}


# =============================================================================
# 4. ENCRYPTED CREDENTIAL VAULT (AES-256-GCM)
# =============================================================================

@router.get("/credentials")
def list_credentials(
    domain_id: Optional[int] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    q = db.query(EncryptedCredential)
    if domain_id is not None:
        q = q.filter(EncryptedCredential.domain_id == domain_id)
    creds = q.order_by(EncryptedCredential.updated_at.desc()).all()
    domain_lookup = {d.id: d.domain for d in db.query(Domain.id, Domain.domain).all()}
    return {
        "credentials": [_serialize_credential(c, domain_lookup.get(c.domain_id)) for c in creds]
    }


@router.post("/credentials")
def create_credential(
    payload: CredentialCreateRequest,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(rate_limit("cred_write", max_requests=20, window_seconds=60)),
):
    is_auth, auth_obj, auth_status, reason = check_website_authorization(db, payload.domain_id)
    if not is_auth:
        record_credential_access(
            db=db,
            credential_id=None,
            user_id=current_user.id,
            domain_id=payload.domain_id,
            access_type="create",
            status="Denied",
            reason=reason,
            ip_address=request.client.host if request.client else None,
        )
        db.commit()
        raise HTTPException(
            status_code=403,
            detail=f"Cannot store credentials for unauthorized website ({auth_status}): {reason}",
        )

    dom = db.query(Domain).filter(Domain.id == payload.domain_id).first()
    scheme = "https" if dom.https_available else "http"
    website_url = (payload.website_url or dom.final_url or f"{scheme}://{dom.domain}").strip()
    login_url = (payload.login_url or f"{scheme}://{dom.domain}/wp-login.php").strip()

    clean_role = (payload.account_role or "subscriber").strip().lower()
    if clean_role not in VALID_WP_ROLES:
        clean_role = "subscriber"

    aad = f"domain:{dom.id}|user:{payload.username.strip()}"
    encrypted_blob = encrypt_secret(payload.password, aad=aad)
    now = datetime.utcnow()

    cred = EncryptedCredential(
        domain_id=dom.id,
        authorization_id=auth_obj.id if auth_obj else None,
        website_url=website_url,
        login_url=login_url,
        username=payload.username.strip(),
        encrypted_password=encrypted_blob,
        auth_type=payload.auth_type,
        account_role=clean_role,
        account_description=payload.account_description,
        credential_owner=payload.credential_owner.strip(),
        created_by_user_id=current_user.id,
        created_at=now,
        updated_at=now,
    )
    db.add(cred)
    db.flush()

    record_credential_access(
        db=db,
        credential_id=cred.id,
        user_id=current_user.id,
        domain_id=dom.id,
        access_type="create",
        status="Success",
        reason=f"Stored AES-256-GCM encrypted credential for {cred.username}",
        ip_address=request.client.host if request.client else None,
    )
    record_access_audit(
        db=db,
        user_id=current_user.id,
        domain_id=dom.id,
        action="credential_created",
        result="Success",
        metadata={
            "domain": dom.domain,
            "username": cred.username,
            "account_role": cred.account_role,
            "auth_type": cred.auth_type,
        },
    )
    db.commit()
    db.refresh(cred)
    return {
        "message": "Credential encrypted with AES-256-GCM and stored in vault.",
        "credential": _serialize_credential(cred, dom.domain),
    }


@router.put("/credentials/{cred_id}")
def update_or_rotate_credential(
    cred_id: int,
    payload: CredentialUpdateRequest,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(rate_limit("cred_write", max_requests=20, window_seconds=60)),
):
    cred = db.query(EncryptedCredential).filter(EncryptedCredential.id == cred_id).first()
    if not cred:
        raise HTTPException(status_code=404, detail="Credential record not found.")

    is_auth, _, _, reason = check_website_authorization(db, cred.domain_id)
    if not is_auth:
        raise HTTPException(status_code=403, detail=reason)

    now = datetime.utcnow()
    old_username = cred.username
    rotated = False

    if payload.login_url is not None:
        cred.login_url = payload.login_url.strip()
    if payload.auth_type is not None:
        cred.auth_type = payload.auth_type
    if payload.account_role is not None and payload.account_role.lower() in VALID_WP_ROLES:
        cred.account_role = payload.account_role.lower()
    if payload.account_description is not None:
        cred.account_description = payload.account_description
    if payload.credential_owner is not None:
        cred.credential_owner = payload.credential_owner.strip()

    if payload.password and payload.password.strip():
        new_username = (payload.username or cred.username).strip()
        aad = f"domain:{cred.domain_id}|user:{new_username}"
        cred.username = new_username
        cred.encrypted_password = encrypt_secret(payload.password, aad=aad)
        cred.rotated_at = now
        rotated = True
    elif payload.username and payload.username.strip() != old_username:
        # Re-encrypt under updated AAD if username changed without new password
        old_aad = f"domain:{cred.domain_id}|user:{old_username}"
        plain = decrypt_secret(cred.encrypted_password, aad=old_aad)
        new_username = payload.username.strip()
        new_aad = f"domain:{cred.domain_id}|user:{new_username}"
        cred.username = new_username
        cred.encrypted_password = encrypt_secret(plain, aad=new_aad)
        plain = ""

    cred.updated_at = now
    dom = db.query(Domain).filter(Domain.id == cred.domain_id).first()

    record_credential_access(
        db=db,
        credential_id=cred.id,
        user_id=current_user.id,
        domain_id=cred.domain_id,
        access_type="rotate" if rotated else "update",
        status="Success",
        reason="Secret rotated" if rotated else "Metadata updated",
        ip_address=request.client.host if request.client else None,
    )
    record_access_audit(
        db=db,
        user_id=current_user.id,
        domain_id=cred.domain_id,
        action="credential_rotated" if rotated else "credential_updated",
        result="Success",
        metadata={"domain": dom.domain if dom else None, "username": cred.username, "rotated": rotated},
    )
    db.commit()
    db.refresh(cred)
    return {
        "message": "Credential rotated and encrypted." if rotated else "Credential updated.",
        "credential": _serialize_credential(cred, dom.domain if dom else None),
    }


@router.post("/credentials/{cred_id}/reveal")
def reveal_credential_secret(
    cred_id: int,
    payload: CredentialRevealRequest,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(rate_limit("cred_reveal", max_requests=10, window_seconds=60)),
):
    cred = db.query(EncryptedCredential).filter(EncryptedCredential.id == cred_id).first()
    if not cred:
        raise HTTPException(status_code=404, detail="Credential record not found.")

    if not verify_password(payload.current_password, current_user.password_hash):
        record_credential_access(
            db=db,
            credential_id=cred.id,
            user_id=current_user.id,
            domain_id=cred.domain_id,
            access_type="reveal_secret",
            status="Denied",
            reason="Failed administrator re-authentication check",
            ip_address=request.client.host if request.client else None,
        )
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Administrator password verification failed. Secret reveal denied.",
        )

    aad = f"domain:{cred.domain_id}|user:{cred.username}"
    plain_secret = decrypt_secret(cred.encrypted_password, aad=aad)
    dom = db.query(Domain).filter(Domain.id == cred.domain_id).first()

    record_credential_access(
        db=db,
        credential_id=cred.id,
        user_id=current_user.id,
        domain_id=cred.domain_id,
        access_type="reveal_secret",
        status="Success",
        reason=payload.reason or "Explicitly revealed after password re-authentication",
        ip_address=request.client.host if request.client else None,
    )
    record_access_audit(
        db=db,
        user_id=current_user.id,
        domain_id=cred.domain_id,
        action="credential_revealed",
        result="Success",
        metadata={"domain": dom.domain if dom else None, "username": cred.username},
    )
    db.commit()

    return {
        "credential_id": cred.id,
        "username": cred.username,
        "secret_value": plain_secret,
        "warning": "Secret revealed after re-authentication. This access has been logged.",
    }


@router.delete("/credentials/{cred_id}")
def delete_credential(
    cred_id: int,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    cred = db.query(EncryptedCredential).filter(EncryptedCredential.id == cred_id).first()
    if not cred:
        raise HTTPException(status_code=404, detail="Credential record not found.")

    dom_id = cred.domain_id
    uname = cred.username
    dom = db.query(Domain).filter(Domain.id == dom_id).first()

    record_credential_access(
        db=db,
        credential_id=None,
        user_id=current_user.id,
        domain_id=dom_id,
        access_type="delete",
        status="Success",
        reason=f"Deleted vault credential for {uname}",
        ip_address=request.client.host if request.client else None,
    )
    record_access_audit(
        db=db,
        user_id=current_user.id,
        domain_id=dom_id,
        action="credential_deleted",
        result="Success",
        metadata={"domain": dom.domain if dom else None, "username": uname},
    )
    db.delete(cred)
    db.commit()
    return {"message": f"Credential for '{uname}' securely deleted from vault."}


# =============================================================================
# 5. SECURE EXPIRING HANDOVER MECHANISM (FOR VAULT OR NEWLY CREATED ACCOUNTS)
# =============================================================================

@router.post("/credentials/{cred_id}/handover")
def create_credential_handover(
    cred_id: int,
    payload: SecretHandoverCreateRequest,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(rate_limit("handover_create", max_requests=10, window_seconds=60)),
):
    cred = db.query(EncryptedCredential).filter(EncryptedCredential.id == cred_id).first()
    if not cred:
        raise HTTPException(status_code=404, detail="Credential record not found.")

    if not verify_password(payload.current_password, current_user.password_hash):
        raise HTTPException(status_code=403, detail="Password verification failed.")

    aad = f"domain:{cred.domain_id}|user:{cred.username}"
    plain_secret = decrypt_secret(cred.encrypted_password, aad=aad)

    token = f"wph-{secrets.token_urlsafe(24)}"
    now = datetime.utcnow()
    expires_at = now + timedelta(minutes=payload.expires_in_minutes)
    handover_aad = f"handover:{token}"
    enc_secret = encrypt_secret(plain_secret, aad=handover_aad)
    plain_secret = ""

    ho = SecretHandover(
        token=token,
        domain_id=cred.domain_id,
        credential_id=cred.id,
        created_by_user_id=current_user.id,
        recipient_label=payload.recipient_label.strip(),
        username=cred.username,
        account_role=cred.account_role,
        encrypted_secret=enc_secret,
        max_views=payload.max_views,
        view_count=0,
        expires_at=expires_at,
        created_at=now,
    )
    db.add(ho)

    record_credential_access(
        db=db,
        credential_id=cred.id,
        user_id=current_user.id,
        domain_id=cred.domain_id,
        access_type="handover_create",
        status="Success",
        reason=f"Created expiring handover for {payload.recipient_label}",
        ip_address=request.client.host if request.client else None,
    )
    record_access_audit(
        db=db,
        user_id=current_user.id,
        domain_id=cred.domain_id,
        action="handover_created",
        result="Success",
        metadata={
            "recipient_label": payload.recipient_label,
            "username": cred.username,
            "expires_at": expires_at.isoformat(),
            "max_views": payload.max_views,
        },
    )
    db.commit()
    return {
        "handover_token": token,
        "expires_at": expires_at.isoformat(),
        "max_views": payload.max_views,
        "recipient_label": ho.recipient_label,
    }


@router.post("/websites/{domain_id}/accounts/handover")
def create_provisioned_account_handover(
    domain_id: int,
    username: str,
    role: str,
    payload: SecretHandoverCreateRequest,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(rate_limit("handover_create", max_requests=10, window_seconds=60)),
):
    if not payload.one_time_secret:
        raise HTTPException(status_code=400, detail="One-time secret required to package handover.")
    if not verify_password(payload.current_password, current_user.password_hash):
        raise HTTPException(status_code=403, detail="Password verification failed.")

    dom = db.query(Domain).filter(Domain.id == domain_id).first()
    if not dom:
        raise HTTPException(status_code=404, detail="Domain not found.")

    token = f"wph-{secrets.token_urlsafe(24)}"
    now = datetime.utcnow()
    expires_at = now + timedelta(minutes=payload.expires_in_minutes)
    enc_secret = encrypt_secret(payload.one_time_secret, aad=f"handover:{token}")

    ho = SecretHandover(
        token=token,
        domain_id=dom.id,
        credential_id=None,
        created_by_user_id=current_user.id,
        recipient_label=payload.recipient_label.strip(),
        username=username.strip(),
        account_role=role.strip(),
        encrypted_secret=enc_secret,
        max_views=payload.max_views,
        view_count=0,
        expires_at=expires_at,
        created_at=now,
    )
    db.add(ho)
    record_access_audit(
        db=db,
        user_id=current_user.id,
        domain_id=dom.id,
        action="handover_created",
        result="Success",
        metadata={"recipient_label": ho.recipient_label, "username": ho.username, "expires_at": expires_at.isoformat()},
    )
    db.commit()
    return {
        "handover_token": token,
        "expires_at": expires_at.isoformat(),
        "max_views": payload.max_views,
        "recipient_label": ho.recipient_label,
    }


@router.post("/handovers/{token}/redeem")
def redeem_secret_handover(
    token: str,
    payload: SecretHandoverRedeemRequest,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(rate_limit("handover_redeem", max_requests=10, window_seconds=60)),
):
    ho = db.query(SecretHandover).filter(SecretHandover.token == token).first()
    if not ho:
        raise HTTPException(status_code=404, detail="Handover token not found or already purged.")
    if not verify_password(payload.current_password, current_user.password_hash):
        raise HTTPException(status_code=403, detail="Administrator password verification failed.")

    now = datetime.utcnow()
    if ho.expires_at < now:
        raise HTTPException(status_code=410, detail="Handover token has expired.")
    if ho.view_count >= ho.max_views:
        raise HTTPException(status_code=410, detail="Handover token view limit exhausted.")

    plain_secret = decrypt_secret(ho.encrypted_secret, aad=f"handover:{ho.token}")
    ho.view_count += 1

    dom = db.query(Domain).filter(Domain.id == ho.domain_id).first()
    record_credential_access(
        db=db,
        credential_id=ho.credential_id,
        user_id=current_user.id,
        domain_id=ho.domain_id,
        access_type="handover_redeem",
        status="Success",
        reason=f"Handover redeemed ({ho.view_count}/{ho.max_views} views)",
        ip_address=request.client.host if request.client else None,
    )
    record_access_audit(
        db=db,
        user_id=current_user.id,
        domain_id=ho.domain_id,
        action="handover_accessed",
        result="Success",
        metadata={"domain": dom.domain if dom else None, "username": ho.username, "view_count": ho.view_count},
    )
    db.commit()

    return {
        "domain": dom.domain if dom else None,
        "username": ho.username,
        "account_role": ho.account_role,
        "recipient_label": ho.recipient_label,
        "secret_value": plain_secret,
        "remaining_views": max(0, ho.max_views - ho.view_count),
    }


# =============================================================================
# 6. AUTHORIZED CONNECTION VERIFICATION
# =============================================================================

@router.get("/connections")
def list_connections(
    domain_id: Optional[int] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    q = db.query(WebsiteConnection)
    if domain_id is not None:
        q = q.filter(WebsiteConnection.domain_id == domain_id)
    conns = q.order_by(WebsiteConnection.updated_at.desc()).all()
    domain_lookup = {d.id: d.domain for d in db.query(Domain.id, Domain.domain).all()}
    return {"connections": [_serialize_connection(c, domain_lookup.get(c.domain_id)) for c in conns]}


@router.post("/connections/verify")
async def verify_connection_endpoint(
    payload: ConnectionVerifyRequest,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(rate_limit("conn_verify", max_requests=15, window_seconds=60)),
):
    is_auth, _, auth_status, reason = check_website_authorization(db, payload.domain_id)
    if not is_auth:
        record_access_audit(
            db=db,
            user_id=current_user.id,
            domain_id=payload.domain_id,
            action="connection_verified",
            result="Denied",
            metadata={"reason": reason, "auth_status": auth_status},
        )
        db.commit()
        raise HTTPException(status_code=403, detail=reason)

    dom = db.query(Domain).filter(Domain.id == payload.domain_id).first()
    cred = (
        db.query(EncryptedCredential)
        .filter(
            EncryptedCredential.id == payload.credential_id,
            EncryptedCredential.domain_id == payload.domain_id,
        )
        .first()
    )
    if not cred:
        raise HTTPException(status_code=404, detail="Authorized credential record not found for this website.")

    conn = await verify_authorized_wp_connection(
        db=db,
        domain_obj=dom,
        cred_obj=cred,
        integration_method=payload.integration_method,
    )

    record_credential_access(
        db=db,
        credential_id=cred.id,
        user_id=current_user.id,
        domain_id=dom.id,
        access_type="verify_connection",
        status=conn.connection_status,
        reason=conn.error_message or f"Verified via {conn.integration_method}",
        ip_address=request.client.host if request.client else None,
    )
    record_access_audit(
        db=db,
        user_id=current_user.id,
        domain_id=dom.id,
        action="connection_verified",
        result=conn.connection_status,
        metadata={
            "domain": dom.domain,
            "username": cred.username,
            "method": conn.integration_method,
            "verified_role": conn.verified_role,
            "error": conn.error_message,
        },
    )
    db.commit()
    db.refresh(conn)
    return {
        "message": (
            f"Connection verified for {dom.domain} as {conn.authenticated_username} ({conn.verified_role})."
            if conn.connection_status == "Verified"
            else (conn.error_message or "Connection verification failed.")
        ),
        "connection": _serialize_connection(conn, dom.domain),
    }


# =============================================================================
# 7. AUTHORIZED WORDPRESS ACCOUNT PROVISIONING & MANAGEMENT
# =============================================================================

@router.get("/websites/{domain_id}/accounts")
async def list_website_accounts(
    domain_id: int,
    sync: bool = False,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    dom = db.query(Domain).filter(Domain.id == domain_id).first()
    if not dom:
        raise HTTPException(status_code=404, detail="Website not found.")

    sync_error = None
    if sync:
        is_auth, _, _, reason = check_website_authorization(db, domain_id)
        if not is_auth:
            raise HTTPException(status_code=403, detail=reason)
        conn = (
            db.query(WebsiteConnection)
            .filter(
                WebsiteConnection.domain_id == domain_id,
                WebsiteConnection.connection_status == "Verified",
            )
            .order_by(WebsiteConnection.last_verified_at.desc())
            .first()
        )
        if not conn or not conn.credential_id:
            raise HTTPException(
                status_code=400,
                detail="No verified WordPress REST connection found to sync accounts.",
            )
        cred = db.query(EncryptedCredential).filter(EncryptedCredential.id == conn.credential_id).first()
        if cred:
            _, sync_error = await sync_wordpress_accounts_from_site(db, dom, conn, cred)
            db.commit()

    accounts = (
        db.query(WordPressAccount)
        .filter(WordPressAccount.domain_id == domain_id)
        .order_by(WordPressAccount.id.desc())
        .all()
    )
    return {
        "domain_id": dom.id,
        "domain": dom.domain,
        "sync_error": sync_error,
        "accounts": [_serialize_wp_account(a, dom.domain) for a in accounts],
    }


@router.post("/websites/{domain_id}/accounts")
async def provision_website_account(
    domain_id: int,
    payload: AccountCreateRequest,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(rate_limit("acct_provision", max_requests=10, window_seconds=60)),
):
    is_auth, _, auth_status, reason = check_website_authorization(db, domain_id)
    if not is_auth:
        record_access_audit(
            db=db,
            user_id=current_user.id,
            domain_id=domain_id,
            action="account_created",
            result="Denied",
            metadata={"reason": reason, "auth_status": auth_status},
        )
        db.commit()
        raise HTTPException(status_code=403, detail=reason)

    if not payload.confirm_creation:
        raise HTTPException(
            status_code=400,
            detail="Explicit user confirmation (confirm_creation=true) is required before provisioning an account.",
        )

    requested_role = (payload.requested_role or "subscriber").strip().lower()
    if requested_role not in VALID_WP_ROLES:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid role '{requested_role}'. Allowed roles: {', '.join(VALID_WP_ROLES)}",
        )

    if requested_role == "administrator" and not payload.confirm_admin_privilege:
        raise HTTPException(
            status_code=400,
            detail="Additional administrator privilege confirmation is required when requesting the 'administrator' role.",
        )

    # Locate verified administrator connection
    conn_q = db.query(WebsiteConnection).filter(
        WebsiteConnection.domain_id == domain_id,
        WebsiteConnection.connection_status == "Verified",
    )
    if payload.connection_id:
        conn_q = conn_q.filter(WebsiteConnection.id == payload.connection_id)
    conn = conn_q.order_by(WebsiteConnection.last_verified_at.desc()).first()

    if not conn or not conn.credential_id:
        raise HTTPException(
            status_code=403,
            detail="An existing verified website connection is required before creating WordPress accounts.",
        )

    # Validate administrator privilege on verified connection
    perms = []
    if conn.available_permissions_json:
        try:
            perms = json.loads(conn.available_permissions_json)
        except Exception:
            perms = []
    has_admin_cap = (
        (conn.verified_role or "").lower() == "administrator"
        or "create_users" in perms
    )
    if not has_admin_cap:
        record_access_audit(
            db=db,
            user_id=current_user.id,
            domain_id=domain_id,
            action="account_created",
            result="Denied",
            metadata={
                "reason": "Verified connection lacks administrator / create_users capability",
                "verified_role": conn.verified_role,
            },
        )
        db.commit()
        raise HTTPException(
            status_code=403,
            detail=(
                f"Verified connection role '{conn.verified_role}' does not hold administrator / create_users "
                "privileges required to provision WordPress accounts."
            ),
        )

    cred = db.query(EncryptedCredential).filter(EncryptedCredential.id == conn.credential_id).first()
    if not cred:
        raise HTTPException(status_code=404, detail="Associated encrypted credential not found.")

    dom = db.query(Domain).filter(Domain.id == domain_id).first()
    acct, one_time_pwd, err_msg = await provision_wordpress_account_remote(
        db=db,
        domain_obj=dom,
        conn_obj=conn,
        cred_obj=cred,
        operator_user_id=current_user.id,
        username=payload.username,
        email=payload.email,
        display_name=payload.display_name,
        role=requested_role,
        description=payload.description,
    )

    record_credential_access(
        db=db,
        credential_id=cred.id,
        user_id=current_user.id,
        domain_id=dom.id,
        access_type="account_provisioning",
        status="Success" if acct else "Failed",
        reason=f"Provisioned WP user {payload.username} ({requested_role})" if acct else err_msg,
        ip_address=request.client.host if request.client else None,
    )
    record_access_audit(
        db=db,
        user_id=current_user.id,
        domain_id=dom.id,
        action="account_created",
        result="Success" if acct else "Failed",
        metadata={
            "domain": dom.domain,
            "username": payload.username,
            "requested_role": requested_role,
            "error": err_msg,
        },
    )
    db.commit()

    if not acct:
        raise HTTPException(status_code=400, detail=err_msg or "Failed to provision WordPress account.")

    db.refresh(acct)
    return {
        "message": f"WordPress account '{acct.username}' created with role '{acct.role}'. Copy the one-time password now — it is not persisted.",
        "account": _serialize_wp_account(acct, dom.domain),
        "one_time_password": one_time_pwd,
    }


@router.put("/websites/{domain_id}/accounts/{account_id}")
async def update_website_account_role(
    domain_id: int,
    account_id: int,
    payload: AccountRoleUpdateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(rate_limit("acct_role_update", max_requests=15, window_seconds=60)),
):
    is_auth, _, _, reason = check_website_authorization(db, domain_id)
    if not is_auth:
        raise HTTPException(status_code=403, detail=reason)

    acct = (
        db.query(WordPressAccount)
        .filter(WordPressAccount.id == account_id, WordPressAccount.domain_id == domain_id)
        .first()
    )
    if not acct:
        raise HTTPException(status_code=404, detail="WordPress account record not found.")

    new_role = (payload.role or "").strip().lower()
    if new_role not in VALID_WP_ROLES:
        raise HTTPException(status_code=400, detail=f"Invalid role '{new_role}'.")
    if new_role == "administrator" and not payload.confirm_admin_privilege:
        raise HTTPException(
            status_code=400,
            detail="Additional confirmation required when assigning administrator role.",
        )

    conn = (
        db.query(WebsiteConnection)
        .filter(
            WebsiteConnection.domain_id == domain_id,
            WebsiteConnection.connection_status == "Verified",
        )
        .order_by(WebsiteConnection.last_verified_at.desc())
        .first()
    )
    if not conn or not conn.credential_id:
        raise HTTPException(status_code=403, detail="Verified administrator connection required.")
    cred = db.query(EncryptedCredential).filter(EncryptedCredential.id == conn.credential_id).first()
    dom = db.query(Domain).filter(Domain.id == domain_id).first()

    old_role = acct.role
    ok, err_msg = await update_wordpress_account_role_remote(db, dom, conn, cred, acct, new_role)
    record_access_audit(
        db=db,
        user_id=current_user.id,
        domain_id=dom.id,
        action="account_role_updated",
        result="Success" if ok else "Failed",
        metadata={
            "domain": dom.domain,
            "username": acct.username,
            "old_role": old_role,
            "new_role": new_role,
            "error": err_msg,
        },
    )
    db.commit()

    if not ok:
        raise HTTPException(status_code=400, detail=err_msg or "Failed to update account role.")

    return {
        "message": f"Updated role for '{acct.username}' from '{old_role}' to '{new_role}'.",
        "account": _serialize_wp_account(acct, dom.domain),
    }


# =============================================================================
# 8. SECURITY EXPOSURE AUDIT & ACCESS AUDIT HISTORY
# =============================================================================

@router.post("/audit")
async def run_access_security_audit(
    payload: AccessAuditRunRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(rate_limit("access_audit", max_requests=15, window_seconds=60)),
):
    target_ids: List[int] = []
    if payload.domain_id:
        target_ids = [payload.domain_id]
    elif payload.domain_ids:
        target_ids = payload.domain_ids
    else:
        auths = db.query(WebsiteAuthorization).filter(
            WebsiteAuthorization.verification_status.in_(["Verified Ownership", "Authorized by Client"])
        ).all()
        target_ids = [a.domain_id for a in auths]

    if not target_ids:
        raise HTTPException(
            status_code=400,
            detail="No authorized websites selected or available for audit.",
        )

    results = []
    for d_id in target_ids:
        is_auth, _, auth_status, reason = check_website_authorization(db, d_id)
        if not is_auth:
            results.append({"domain_id": d_id, "status": "Denied", "message": f"{auth_status}: {reason}"})
            record_access_audit(
                db=db,
                user_id=current_user.id,
                domain_id=d_id,
                action="security_audit",
                result="Denied",
                metadata={"reason": reason},
            )
            continue

        dom = db.query(Domain).filter(Domain.id == d_id).first()
        await discover_login_endpoints_for_domain(db, dom)
        audit_res = await run_authorized_security_exposure_audit(db, dom)
        results.append({"status": "Completed", **audit_res})
        record_access_audit(
            db=db,
            user_id=current_user.id,
            domain_id=dom.id,
            action="security_audit",
            result="Success",
            metadata={
                "domain": dom.domain,
                "new_findings_added": audit_res["new_findings_added"],
                "total_findings": audit_res["total_findings"],
                "overall_risk": audit_res["overall_risk"],
            },
        )

    db.commit()
    return {"message": f"Processed security exposure audit for {len(results)} website(s).", "results": results}


@router.get("/audit/history")
def get_access_audit_history(
    action: Optional[str] = None,
    domain_id: Optional[int] = None,
    result: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    q = db.query(AccessAuditLog)
    if action and action != "all":
        q = q.filter(AccessAuditLog.action == action)
    if domain_id is not None:
        q = q.filter(AccessAuditLog.domain_id == domain_id)
    if result and result != "all":
        q = q.filter(AccessAuditLog.result == result)

    logs = q.order_by(AccessAuditLog.created_at.desc(), AccessAuditLog.id.desc()).limit(200).all()

    cred_q = db.query(CredentialAccessLog)
    if domain_id is not None:
        cred_q = cred_q.filter(CredentialAccessLog.domain_id == domain_id)
    cred_logs = cred_q.order_by(CredentialAccessLog.created_at.desc(), CredentialAccessLog.id.desc()).limit(150).all()

    domain_lookup = {d.id: d.domain for d in db.query(Domain.id, Domain.domain).all()}
    user_lookup = {u.id: u.username for u in db.query(User.id, User.username).all()}

    return {
        "audit_logs": [
            {
                "id": l.id,
                "user_id": l.user_id,
                "username": user_lookup.get(l.user_id, "system"),
                "domain_id": l.domain_id,
                "domain": domain_lookup.get(l.domain_id, "Workspace"),
                "action": l.action,
                "result": l.result,
                "metadata": json.loads(l.metadata_json) if l.metadata_json else {},
                "created_at": l.created_at.isoformat() if l.created_at else None,
            }
            for l in logs
        ],
        "credential_access_logs": [
            {
                "id": cl.id,
                "credential_id": cl.credential_id,
                "user_id": cl.user_id,
                "username": user_lookup.get(cl.user_id, "system"),
                "domain_id": cl.domain_id,
                "domain": domain_lookup.get(cl.domain_id, "Workspace"),
                "access_type": cl.access_type,
                "status": cl.status,
                "reason": cl.reason,
                "ip_address": cl.ip_address,
                "created_at": cl.created_at.isoformat() if cl.created_at else None,
            }
            for cl in cred_logs
        ],
    }

