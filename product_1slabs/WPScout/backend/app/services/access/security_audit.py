from datetime import datetime
from typing import Any, Dict, List
import httpx
from sqlalchemy.orm import Session

from app.core.safety import validate_safe_url
from app.models.models import Domain, LoginEndpoint, SecurityFinding
from app.services.detection.wp_detector import USER_AGENT, fetch_url_safely
from app.services.security.evaluator import SEVERITY_RANK


async def run_authorized_security_exposure_audit(
    db: Session,
    domain_obj: Domain,
    timeout_seconds: int = 10,
) -> Dict[str, Any]:
    """
    Runs a non-intrusive, passive Security Exposure Audit on an authorized website.
    Checks publicly exposed diagnostic paths, user enumeration exposure, XML-RPC presence,
    and login transport security without executing exploits or intrusive tests.
    """
    base_scheme = "https" if domain_obj.https_available else "http"
    base_url = f"{base_scheme}://{domain_obj.domain}"
    now = datetime.utcnow()

    extra_findings: List[Dict[str, Any]] = []

    headers = {
        "User-Agent": USER_AGENT,
        "Accept": "text/html,application/json;q=0.9,*/*;q=0.8",
    }

    async with httpx.AsyncClient(timeout=float(timeout_seconds), verify=False, headers=headers) as client:
        # 1. Check publicly exposed readme.html diagnostic file
        readme_url = f"{base_url}/readme.html"
        if validate_safe_url(readme_url)[0]:
            try:
                resp, final_u = await fetch_url_safely(client, readme_url, max_redirects=2)
                if resp.status_code == 200 and "wordpress" in (resp.text or "").lower():
                    extra_findings.append({
                        "finding_type": "diagnostic_exposure",
                        "title": "Public WordPress readme.html Diagnostic File Exposed",
                        "cve_id": None,
                        "affected_component": "WordPress Installation Root",
                        "detected_version": domain_obj.wp_version,
                        "affected_version_range": "All",
                        "severity": "Informational",
                        "description": (
                            "The default WordPress readme.html file is publicly accessible and may reveal "
                            "WordPress installation details and core documentation."
                        ),
                        "evidence": f"HTTP 200 OK on {final_u} containing WordPress documentation signature",
                        "remediation": "Restrict public access to readme.html via web server rules or remove after updates.",
                        "reference_url": "https://wordpress.org/documentation/article/hardening-wordpress/",
                    })
            except Exception:
                pass

        # 2. Check publicly exposed debug.log
        debug_url = f"{base_url}/wp-content/debug.log"
        if validate_safe_url(debug_url)[0]:
            try:
                resp, final_u = await fetch_url_safely(client, debug_url, max_redirects=2)
                txt = (resp.text or "")[:1500]
                if resp.status_code == 200 and any(
                    tok in txt for tok in ("PHP Fatal error", "PHP Warning", "PHP Notice", "Stack trace:", "WordPress database error")
                ):
                    extra_findings.append({
                        "finding_type": "diagnostic_exposure",
                        "title": "Publicly Accessible WordPress debug.log Diagnostic Exposure",
                        "cve_id": None,
                        "affected_component": "wp-content/debug.log",
                        "detected_version": None,
                        "affected_version_range": "WP_DEBUG_LOG enabled",
                        "severity": "High",
                        "description": (
                            "WordPress debug logging output is publicly readable at /wp-content/debug.log, "
                            "potentially disclosing server filesystem paths, PHP stack traces, or database warnings."
                        ),
                        "evidence": f"HTTP 200 OK on {final_u} with PHP diagnostic log entries",
                        "remediation": "Set WP_DEBUG_LOG to a non-public path outside webroot and block access to *.log in Nginx/Apache.",
                        "reference_url": "https://developer.wordpress.org/advanced-administration/debug/debug-wordpress/",
                    })
            except Exception:
                pass

        # 3. Check /wp-json/wp/v2/users public user enumeration
        users_api_url = f"{base_url}/wp-json/wp/v2/users"
        if validate_safe_url(users_api_url)[0]:
            try:
                resp, final_u = await fetch_url_safely(client, users_api_url, max_redirects=2)
                if resp.status_code == 200 and "application/json" in resp.headers.get("content-type", "").lower():
                    data = resp.json()
                    if isinstance(data, list) and len(data) > 0 and isinstance(data[0], dict) and "slug" in data[0]:
                        sample_slugs = [str(u.get("slug")) for u in data[:5] if u.get("slug")]
                        extra_findings.append({
                            "finding_type": "login_configuration",
                            "title": "Public WordPress REST API User Enumeration Enabled (/wp-json/wp/v2/users)",
                            "cve_id": None,
                            "affected_component": "WordPress REST API Users Endpoint",
                            "detected_version": domain_obj.wp_version,
                            "affected_version_range": "Default REST API",
                            "severity": "Low",
                            "description": (
                                "Unauthenticated requests to /wp-json/wp/v2/users return public author usernames/slugs, "
                                "which can facilitate targeted login attempts if strong MFA and rate limiting are absent."
                            ),
                            "evidence": f"HTTP 200 JSON array returned {len(data)} public author slug(s): {', '.join(sample_slugs)}",
                            "remediation": "Require authentication for /wp-json/wp/v2/users via rest_authentication_errors or security plugin.",
                            "reference_url": "https://developer.wordpress.org/rest-api/using-the-rest-api/authentication/",
                        })
            except Exception:
                pass

        # 4. Check xmlrpc.php exposure
        xmlrpc_url = f"{base_url}/xmlrpc.php"
        if validate_safe_url(xmlrpc_url)[0]:
            try:
                resp, final_u = await fetch_url_safely(client, xmlrpc_url, max_redirects=2)
                if resp.status_code in (200, 405) and "xml-rpc server accepts post requests only" in (resp.text or "").lower():
                    extra_findings.append({
                        "finding_type": "login_configuration",
                        "title": "WordPress XML-RPC Endpoint Enabled (xmlrpc.php)",
                        "cve_id": None,
                        "affected_component": "xmlrpc.php",
                        "detected_version": None,
                        "affected_version_range": "Enabled",
                        "severity": "Low",
                        "description": (
                            "The XML-RPC interface is publicly reachable. Unless legacy remote publishing or Jetpack "
                            "requires it, xmlrpc.php increases authentication surface area for multicall attempts."
                        ),
                        "evidence": f"HTTP {resp.status_code} on {final_u} ('XML-RPC server accepts POST requests only')",
                        "remediation": "Disable XML-RPC via web server rules or filter xmlrpc_enabled if not required.",
                        "reference_url": "https://wordpress.org/documentation/article/hardening-wordpress/",
                    })
            except Exception:
                pass

    # 5. Check login endpoint transport configuration from discovered login endpoints
    login_eps = (
        db.query(LoginEndpoint)
        .filter(LoginEndpoint.domain_id == domain_obj.id, LoginEndpoint.endpoint_path == "/wp-login.php")
        .all()
    )
    for ep in login_eps:
        if ep.is_available and not ep.https_status:
            extra_findings.append({
                "finding_type": "login_configuration",
                "title": "WordPress Login Page Accessible Without HTTPS Encryption",
                "cve_id": None,
                "affected_component": "WordPress Login Endpoint (/wp-login.php)",
                "detected_version": None,
                "affected_version_range": "HTTP-only login",
                "severity": "High",
                "description": (
                    "The WordPress login form was served over unencrypted HTTP without enforcing an HTTPS redirect."
                ),
                "evidence": f"Login endpoint {ep.login_url} responded HTTP {ep.http_status} with https_status=False",
                "remediation": "Enforce FORCE_SSL_ADMIN in wp-config.php and redirect all HTTP login traffic to HTTPS.",
                "reference_url": "https://developer.wordpress.org/advanced-administration/security/https/",
            })

    # Merge without duplicating existing titles on the domain
    existing_titles = {
        f.title
        for f in db.query(SecurityFinding).filter(SecurityFinding.domain_id == domain_obj.id).all()
    }
    added_count = 0
    for item in extra_findings:
        if item["title"] in existing_titles:
            continue
        db.add(
            SecurityFinding(
                domain_id=domain_obj.id,
                finding_type=item["finding_type"],
                title=item["title"],
                cve_id=item.get("cve_id"),
                affected_component=item["affected_component"],
                detected_version=item.get("detected_version"),
                affected_version_range=item.get("affected_version_range"),
                severity=item["severity"],
                description=item["description"],
                evidence=item.get("evidence"),
                remediation=item["remediation"],
                reference_url=item.get("reference_url"),
                is_confirmed_match=True,
                detected_at=now,
            )
        )
        added_count += 1

    db.flush()

    all_findings = db.query(SecurityFinding).filter(SecurityFinding.domain_id == domain_obj.id).all()
    overall_risk = "Informational"
    max_rank = 1
    for f in all_findings:
        rank = SEVERITY_RANK.get(f.severity, 1)
        if rank > max_rank:
            max_rank = rank
            overall_risk = f.severity

    domain_obj.security_findings_count = len(all_findings)
    domain_obj.security_risk = overall_risk
    db.flush()

    return {
        "domain_id": domain_obj.id,
        "domain": domain_obj.domain,
        "new_findings_added": added_count,
        "total_findings": len(all_findings),
        "overall_risk": overall_risk,
        "audited_at": now.isoformat(),
    }

