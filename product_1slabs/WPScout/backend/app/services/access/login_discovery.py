import json
from datetime import datetime
from typing import Dict, Any, List
import httpx
from bs4 import BeautifulSoup
from sqlalchemy.orm import Session

from app.core.safety import resolve_and_validate_host, validate_safe_url
from app.models.models import Domain, LoginEndpoint
from app.services.detection.wp_detector import USER_AGENT, fetch_url_safely

LOGIN_TARGET_PATHS = [
    "/wp-login.php",
    "/wp-admin/",
    "/wp-admin/admin-ajax.php",
]


async def discover_login_endpoints_for_domain(
    db: Session,
    domain_obj: Domain,
    timeout_seconds: int = 10,
) -> List[Dict[str, Any]]:
    """
    Passively checks publicly accessible WordPress login-related endpoints
    (/wp-login.php, /wp-admin/, /wp-admin/admin-ajax.php) for an authorized website.
    Never tests credentials or attempts authentication bypass.
    """
    is_safe, reason, _ = resolve_and_validate_host(domain_obj.domain)
    if not is_safe:
        raise ValueError(reason)

    base_scheme = "https" if domain_obj.https_available else "http"
    website_url = f"{base_scheme}://{domain_obj.domain}"
    headers = {
        "User-Agent": USER_AGENT,
        "Accept": "text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8",
    }

    now = datetime.utcnow()
    discovered_rows: List[LoginEndpoint] = []

    db.query(LoginEndpoint).filter(LoginEndpoint.domain_id == domain_obj.id).delete()

    async with httpx.AsyncClient(timeout=float(timeout_seconds), verify=False, headers=headers) as client:
        for path in LOGIN_TARGET_PATHS:
            target_url = f"{website_url}{path}"
            is_url_safe, url_reason = validate_safe_url(target_url)
            if not is_url_safe:
                ep = LoginEndpoint(
                    domain_id=domain_obj.id,
                    website_url=website_url,
                    endpoint_path=path,
                    login_url=target_url,
                    http_status=None,
                    redirect_destination=None,
                    https_status=False,
                    is_available=False,
                    login_markers_json="[]",
                    error_message=url_reason,
                    detected_at=now,
                )
                db.add(ep)
                discovered_rows.append(ep)
                continue

            try:
                resp, final_url = await fetch_url_safely(client, target_url, max_redirects=4)
                redirect_dest = final_url if final_url != target_url else None
                https_ok = final_url.startswith("https://")
                body = resp.text or ""
                body_low = body.lower()

                markers: List[str] = []
                is_available = False

                if path == "/wp-admin/admin-ajax.php":
                    # WordPress admin-ajax.php typically returns HTTP 400 or 200 with body "0" when invoked without action
                    if resp.status_code in (200, 400) and body.strip() in ("0", "-1", ""):
                        is_available = True
                        markers.append(f"WordPress admin-ajax handler response ({resp.status_code}, body='{body.strip()}')")
                else:
                    soup = BeautifulSoup(body, "html.parser")
                    if resp.status_code == 200:
                        if soup.find("input", {"name": "log"}) or soup.find("input", {"id": "user_login"}):
                            markers.append("WordPress username input (#user_login / name=log)")
                        if soup.find("input", {"name": "pwd"}) or soup.find("input", {"id": "user_pass"}):
                            markers.append("WordPress password input (#user_pass / name=pwd)")
                        if soup.find("input", {"name": "wp-submit"}) or "wp-submit" in body_low:
                            markers.append("WordPress login submit button (#wp-submit)")
                        if "lostpassword" in body_low or "wp-login.php" in body_low:
                            markers.append("WordPress login form markers")
                        if markers or ("wp-login.php" in final_url):
                            is_available = True
                    elif resp.status_code in (401, 403):
                        markers.append(f"Endpoint present but access restricted (HTTP {resp.status_code})")

                ep = LoginEndpoint(
                    domain_id=domain_obj.id,
                    website_url=website_url,
                    endpoint_path=path,
                    login_url=final_url or target_url,
                    http_status=resp.status_code,
                    redirect_destination=redirect_dest,
                    https_status=https_ok,
                    is_available=is_available,
                    login_markers_json=json.dumps(markers),
                    error_message=None,
                    detected_at=now,
                )
            except Exception as exc:
                ep = LoginEndpoint(
                    domain_id=domain_obj.id,
                    website_url=website_url,
                    endpoint_path=path,
                    login_url=target_url,
                    http_status=None,
                    redirect_destination=None,
                    https_status=False,
                    is_available=False,
                    login_markers_json="[]",
                    error_message=str(exc)[:300],
                    detected_at=now,
                )

            db.add(ep)
            discovered_rows.append(ep)

    db.flush()
    return [serialize_login_endpoint(r) for r in discovered_rows]


def serialize_login_endpoint(ep: LoginEndpoint) -> Dict[str, Any]:
    markers = []
    if ep.login_markers_json:
        try:
            markers = json.loads(ep.login_markers_json)
        except Exception:
            markers = []
    return {
        "id": ep.id,
        "domain_id": ep.domain_id,
        "website_url": ep.website_url,
        "endpoint_path": ep.endpoint_path,
        "login_url": ep.login_url,
        "http_status": ep.http_status,
        "redirect_destination": ep.redirect_destination,
        "https_status": ep.https_status,
        "is_available": ep.is_available,
        "markers": markers,
        "error_message": ep.error_message,
        "detected_at": ep.detected_at.isoformat() if ep.detected_at else None,
    }

