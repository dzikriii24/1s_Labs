import base64
import json
from datetime import datetime
from typing import Any, Dict, List, Optional, Tuple
from urllib.parse import urljoin, urlparse
import httpx
from sqlalchemy.orm import Session

from app.core.safety import validate_safe_url
from app.core.vault_crypto import decrypt_secret, generate_secure_password
from app.models.models import (
    Domain,
    EncryptedCredential,
    WebsiteConnection,
    WordPressAccount,
)
from app.services.detection.wp_detector import USER_AGENT

VALID_WP_ROLES = ["subscriber", "contributor", "author", "editor", "administrator"]


def _resolve_wp_base_url(domain_obj: Domain, website_url: Optional[str] = None) -> str:
    if website_url and website_url.strip():
        parsed = urlparse(website_url.strip())
        if parsed.scheme in ("http", "https") and parsed.netloc:
            path = (parsed.path or "").rstrip("/")
            return f"{parsed.scheme}://{parsed.netloc}{path}"
    if domain_obj.final_url:
        parsed = urlparse(domain_obj.final_url)
        if parsed.scheme in ("http", "https") and parsed.netloc:
            path = (parsed.path or "").rstrip("/")
            return f"{parsed.scheme}://{parsed.netloc}{path}"
    scheme = "https" if domain_obj.https_available else "http"
    return f"{scheme}://{domain_obj.domain}"


def derive_publishing_capabilities(verified_role: str, perms: List[str]) -> Dict[str, Any]:
    role_low = (verified_role or "").strip().lower()
    perm_set = {str(p).lower() for p in (perms or [])}
    can_draft = (
        role_low in ("contributor", "author", "editor", "administrator")
        or "edit_posts" in perm_set
        or "wp_admin_session" in perm_set
    )
    can_pending = can_draft
    can_publish = (
        role_low in ("author", "editor", "administrator")
        or "publish_posts" in perm_set
    )
    can_schedule = can_publish
    can_edit_others = (
        role_low in ("editor", "administrator")
        or "edit_others_posts" in perm_set
    )
    return {
        "can_create_draft": can_draft,
        "can_submit_pending": can_pending,
        "can_schedule": can_schedule,
        "can_publish_directly": can_publish,
        "can_edit_others_posts": can_edit_others,
        "supported_modes": [
            m
            for m, ok in (
                ("draft", can_draft),
                ("pending", can_pending),
                ("future", can_schedule),
                ("publish", can_publish),
            )
            if ok
        ],
    }


def _build_basic_auth_header(username: str, secret_password: str) -> str:
    raw = f"{username}:{secret_password}".encode("utf-8")
    return "Basic " + base64.b64encode(raw).decode("ascii")


async def verify_authorized_wp_connection(
    db: Session,
    domain_obj: Domain,
    cred_obj: EncryptedCredential,
    integration_method: Optional[str] = None,
    timeout_seconds: int = 12,
) -> WebsiteConnection:
    """
    Verifies a single user-supplied authorized credential against the target WordPress website.
    Method A: WordPress REST API with Application Password (/wp-json/wp/v2/users/me).
    Method B: Official WordPress login form cookie authentication check (single request, zero guessing).
    """
    method = integration_method or cred_obj.auth_type or "wp_rest_app_password"
    if method == "application_password":
        method = "wp_rest_app_password"

    base_url = _resolve_wp_base_url(domain_obj, cred_obj.website_url)
    is_safe, reason = validate_safe_url(base_url)
    if not is_safe:
        raise ValueError(f"SSRF Guard blocked target URL: {reason}")

    aad = f"domain:{cred_obj.domain_id}|user:{cred_obj.username}"
    plain_secret = decrypt_secret(cred_obj.encrypted_password, aad=aad)

    now = datetime.utcnow()
    conn = (
        db.query(WebsiteConnection)
        .filter(
            WebsiteConnection.domain_id == domain_obj.id,
            WebsiteConnection.credential_id == cred_obj.id,
        )
        .first()
    )
    if not conn:
        conn = WebsiteConnection(
            domain_id=domain_obj.id,
            credential_id=cred_obj.id,
            website_url=base_url,
            integration_method=method,
            created_at=now,
        )
        db.add(conn)

    conn.website_url = base_url
    conn.integration_method = method
    conn.updated_at = now

    headers = {"User-Agent": USER_AGENT, "Accept": "application/json"}

    try:
        async with httpx.AsyncClient(timeout=float(timeout_seconds), verify=False) as client:
            if method == "wp_rest_app_password":
                auth_header = _build_basic_auth_header(cred_obj.username, plain_secret)
                req_headers = {**headers, "Authorization": auth_header}

                # Initial read-only verification with context=edit to inspect role & capabilities
                me_edit_url = f"{base_url}/wp-json/wp/v2/users/me?context=edit"
                is_me_safe, me_reason = validate_safe_url(me_edit_url)
                if not is_me_safe:
                    raise ValueError(me_reason)

                resp = await client.get(me_edit_url, headers=req_headers, follow_redirects=False)
                if resp.status_code in (301, 302, 307, 308) and resp.headers.get("location"):
                    redir = urljoin(me_edit_url, resp.headers["location"])
                    is_r_safe, r_reason = validate_safe_url(redir)
                    if is_r_safe:
                        resp = await client.get(redir, headers=req_headers, follow_redirects=False)

                # Fallback to standard read-only context=view if edit context is restricted for lower-privilege roles
                if resp.status_code == 403:
                    me_view_url = f"{base_url}/wp-json/wp/v2/users/me"
                    resp = await client.get(me_view_url, headers=req_headers, follow_redirects=False)

                if resp.status_code == 200:
                    data = resp.json()
                    if isinstance(data, dict) and data.get("id"):
                        roles = data.get("roles") or [cred_obj.account_role or "authenticated"]
                        caps_dict = data.get("capabilities") or {}
                        perms = [k for k, v in caps_dict.items() if v is True][:50]
                        if not perms:
                            perms = ["read"]
                        verified_role = str(roles[0]) if roles else (cred_obj.account_role or "subscriber")
                        pub_caps = derive_publishing_capabilities(verified_role, perms)

                        site_title = domain_obj.title or domain_obj.domain
                        try:
                            root_resp = await client.get(f"{base_url}/wp-json/", headers=headers, follow_redirects=False)
                            if root_resp.status_code == 200:
                                rjson = root_resp.json()
                                if isinstance(rjson, dict) and rjson.get("name"):
                                    site_title = str(rjson.get("name"))[:250]
                        except Exception:
                            pass

                        conn.website_name = site_title
                        conn.connection_status = "Verified"
                        conn.authenticated_username = str(data.get("username") or data.get("slug") or cred_obj.username)
                        conn.verified_role = verified_role
                        conn.available_permissions_json = json.dumps(perms)
                        conn.granted_permissions_json = json.dumps(perms)
                        conn.publishing_capabilities_json = json.dumps(pub_caps)
                        conn.last_verified_at = now
                        conn.last_synced_at = now
                        conn.error_message = None

                        cred_obj.account_role = verified_role
                        cred_obj.last_verified_at = now
                        cred_obj.updated_at = now
                        db.flush()
                        return conn

                # Parse WP REST API error response cleanly without leaking secrets
                err_msg = f"WordPress REST API returned HTTP {resp.status_code}"
                try:
                    err_json = resp.json()
                    if isinstance(err_json, dict) and err_json.get("message"):
                        err_msg = f"HTTP {resp.status_code}: {err_json.get('message')}"
                except Exception:
                    pass

                conn.connection_status = "Failed"
                conn.error_message = err_msg[:400]
                db.flush()
                return conn

            else:
                # Method B: Single-attempt authorized WordPress login form check
                login_url = cred_obj.login_url or f"{base_url}/wp-login.php"
                is_l_safe, l_reason = validate_safe_url(login_url)
                if not is_l_safe:
                    raise ValueError(l_reason)

                # Step 1: GET login page to obtain WordPress test cookie
                await client.get(login_url, follow_redirects=True)
                # Step 2: Single authorized POST
                post_resp = await client.post(
                    login_url,
                    data={
                        "log": cred_obj.username,
                        "pwd": plain_secret,
                        "wp-submit": "Log In",
                        "redirect_to": f"{base_url}/wp-admin/",
                        "testcookie": "1",
                    },
                    follow_redirects=False,
                )
                cookie_names = [c.name for c in client.cookies.jar]
                has_logged_in_cookie = any("wordpress_logged_in_" in c for c in cookie_names)
                loc = post_resp.headers.get("location", "")

                if has_logged_in_cookie or (post_resp.status_code in (301, 302) and "/wp-admin" in loc):
                    conn.connection_status = "Verified"
                    conn.authenticated_username = cred_obj.username
                    conn.verified_role = cred_obj.account_role or "authenticated"
                    conn.available_permissions_json = json.dumps(["wp_admin_session"])
                    conn.last_verified_at = now
                    conn.error_message = None

                    cred_obj.last_verified_at = now
                    cred_obj.updated_at = now
                    db.flush()
                    return conn

                conn.connection_status = "Failed"
                conn.error_message = (
                    f"WordPress login check did not return a valid session cookie (HTTP {post_resp.status_code}). "
                    "Verify username/password or prefer an Application Password via REST API."
                )
                db.flush()
                return conn

    except Exception as exc:
        conn.connection_status = "Failed"
        conn.error_message = f"Connection check error: {str(exc)[:300]}"
        db.flush()
        return conn
    finally:
        plain_secret = ""


async def sync_wordpress_accounts_from_site(
    db: Session,
    domain_obj: Domain,
    conn_obj: WebsiteConnection,
    cred_obj: EncryptedCredential,
) -> Tuple[List[WordPressAccount], Optional[str]]:
    """
    Fetches user list from an authorized WordPress site via REST API (/wp-json/wp/v2/users?context=edit).
    Stores only non-sensitive metadata (no passwords or hashes).
    """
    base_url = _resolve_wp_base_url(domain_obj, conn_obj.website_url)
    users_url = f"{base_url}/wp-json/wp/v2/users?context=edit&per_page=50"
    is_safe, reason = validate_safe_url(users_url)
    if not is_safe:
        return [], reason

    aad = f"domain:{cred_obj.domain_id}|user:{cred_obj.username}"
    plain_secret = decrypt_secret(cred_obj.encrypted_password, aad=aad)
    try:
        headers = {
            "User-Agent": USER_AGENT,
            "Accept": "application/json",
            "Authorization": _build_basic_auth_header(cred_obj.username, plain_secret),
        }
        async with httpx.AsyncClient(timeout=12.0, verify=False) as client:
            resp = await client.get(users_url, headers=headers, follow_redirects=False)
            if resp.status_code != 200:
                return [], f"WordPress REST API users list returned HTTP {resp.status_code}"
            users_data = resp.json()
            if not isinstance(users_data, list):
                return [], "Unexpected response format from WordPress users endpoint."

            now = datetime.utcnow()
            synced: List[WordPressAccount] = []
            for u in users_data:
                wp_uid = u.get("id")
                uname = str(u.get("username") or u.get("slug") or "")
                if not uname:
                    continue
                email = str(u.get("email") or f"{uname}@{domain_obj.domain}")
                display_name = str(u.get("name") or uname)
                roles = u.get("roles") or ["subscriber"]
                role = str(roles[0]) if roles else "subscriber"
                desc = str(u.get("description") or "")

                acct = (
                    db.query(WordPressAccount)
                    .filter(
                        WordPressAccount.domain_id == domain_obj.id,
                        WordPressAccount.username == uname,
                    )
                    .first()
                )
                if not acct:
                    acct = WordPressAccount(
                        domain_id=domain_obj.id,
                        connection_id=conn_obj.id,
                        wp_user_id=wp_uid,
                        username=uname,
                        email=email,
                        display_name=display_name,
                        role=role,
                        description=desc,
                        provisioning_status="Synced",
                        created_at=now,
                        updated_at=now,
                    )
                    db.add(acct)
                else:
                    acct.wp_user_id = wp_uid
                    acct.email = email
                    acct.display_name = display_name
                    acct.role = role
                    acct.description = desc
                    acct.updated_at = now
                synced.append(acct)
            db.flush()
            return synced, None
    except Exception as exc:
        return [], f"Failed to sync WordPress accounts: {str(exc)[:250]}"
    finally:
        plain_secret = ""


async def provision_wordpress_account_remote(
    db: Session,
    domain_obj: Domain,
    conn_obj: WebsiteConnection,
    cred_obj: EncryptedCredential,
    operator_user_id: int,
    username: str,
    email: str,
    display_name: str,
    role: str,
    description: Optional[str] = None,
) -> Tuple[Optional[WordPressAccount], Optional[str], Optional[str]]:
    """
    Creates a new WordPress account on a verified website via official WordPress REST API
    (POST /wp-json/wp/v2/users) using an authorized administrator Application Password.
    Returns (WordPressAccount, one_time_password, error_message).
    """
    clean_role = (role or "subscriber").strip().lower()
    if clean_role not in VALID_WP_ROLES:
        return None, None, f"Invalid WordPress role '{role}'. Allowed: {', '.join(VALID_WP_ROLES)}"

    base_url = _resolve_wp_base_url(domain_obj, conn_obj.website_url)
    create_url = f"{base_url}/wp-json/wp/v2/users"
    is_safe, reason = validate_safe_url(create_url)
    if not is_safe:
        return None, None, reason

    one_time_password = generate_secure_password(20)
    aad = f"domain:{cred_obj.domain_id}|user:{cred_obj.username}"
    plain_admin_secret = decrypt_secret(cred_obj.encrypted_password, aad=aad)

    try:
        headers = {
            "User-Agent": USER_AGENT,
            "Accept": "application/json",
            "Content-Type": "application/json",
            "Authorization": _build_basic_auth_header(cred_obj.username, plain_admin_secret),
        }
        payload = {
            "username": username.strip(),
            "email": email.strip(),
            "name": display_name.strip(),
            "password": one_time_password,
            "roles": [clean_role],
            "description": (description or "").strip(),
        }
        async with httpx.AsyncClient(timeout=15.0, verify=False) as client:
            resp = await client.post(create_url, json=payload, headers=headers, follow_redirects=False)
            if resp.status_code in (200, 201):
                data = resp.json()
                now = datetime.utcnow()
                acct = WordPressAccount(
                    domain_id=domain_obj.id,
                    connection_id=conn_obj.id,
                    wp_user_id=data.get("id"),
                    username=username.strip(),
                    email=email.strip(),
                    display_name=display_name.strip(),
                    role=clean_role,
                    description=(description or "").strip(),
                    provisioning_status="Provisioned",
                    created_by_user_id=operator_user_id,
                    created_at=now,
                    updated_at=now,
                )
                db.add(acct)
                db.flush()
                return acct, one_time_password, None

            err_msg = f"WordPress REST API account creation failed (HTTP {resp.status_code})"
            try:
                err_json = resp.json()
                if isinstance(err_json, dict) and err_json.get("message"):
                    err_msg = f"HTTP {resp.status_code}: {err_json.get('message')}"
            except Exception:
                pass
            return None, None, err_msg[:350]
    except Exception as exc:
        return None, None, f"Account provisioning request error: {str(exc)[:250]}"
    finally:
        plain_admin_secret = ""


async def update_wordpress_account_role_remote(
    db: Session,
    domain_obj: Domain,
    conn_obj: WebsiteConnection,
    cred_obj: EncryptedCredential,
    acct_obj: WordPressAccount,
    new_role: str,
) -> Tuple[bool, Optional[str]]:
    clean_role = (new_role or "").strip().lower()
    if clean_role not in VALID_WP_ROLES:
        return False, f"Invalid WordPress role '{new_role}'."

    if not acct_obj.wp_user_id:
        acct_obj.role = clean_role
        acct_obj.updated_at = datetime.utcnow()
        db.flush()
        return True, None

    base_url = _resolve_wp_base_url(domain_obj, conn_obj.website_url)
    update_url = f"{base_url}/wp-json/wp/v2/users/{acct_obj.wp_user_id}"
    is_safe, reason = validate_safe_url(update_url)
    if not is_safe:
        return False, reason

    aad = f"domain:{cred_obj.domain_id}|user:{cred_obj.username}"
    plain_admin_secret = decrypt_secret(cred_obj.encrypted_password, aad=aad)

    try:
        headers = {
            "User-Agent": USER_AGENT,
            "Accept": "application/json",
            "Content-Type": "application/json",
            "Authorization": _build_basic_auth_header(cred_obj.username, plain_admin_secret),
        }
        async with httpx.AsyncClient(timeout=12.0, verify=False) as client:
            resp = await client.post(
                update_url,
                json={"roles": [clean_role]},
                headers=headers,
                follow_redirects=False,
            )
            if resp.status_code == 200:
                acct_obj.role = clean_role
                acct_obj.updated_at = datetime.utcnow()
                db.flush()
                return True, None

            err_msg = f"WordPress REST API role update failed (HTTP {resp.status_code})"
            try:
                err_json = resp.json()
                if isinstance(err_json, dict) and err_json.get("message"):
                    err_msg = f"HTTP {resp.status_code}: {err_json.get('message')}"
            except Exception:
                pass
            return False, err_msg[:350]
    except Exception as exc:
        return False, f"Role update request error: {str(exc)[:250]}"
    finally:
        plain_admin_secret = ""


async def publish_wordpress_article_remote(
    domain_obj: Domain,
    conn_obj: WebsiteConnection,
    cred_obj: EncryptedCredential,
    title: str,
    content_html: str,
    status_mode: str = "draft",
    scheduled_at: Optional[datetime] = None,
    category_name: Optional[str] = None,
    timeout_seconds: int = 15,
    retries: int = 1,
) -> Dict[str, Any]:
    """
    Publishes or saves an authorized article on a connected WordPress site via REST API
    (POST /wp-json/wp/v2/posts) using AES-256-GCM decrypted Application Password.
    Supports draft | pending | future | publish with retries and post verification.
    """
    import asyncio

    base_url = _resolve_wp_base_url(domain_obj, conn_obj.website_url)
    posts_url = f"{base_url}/wp-json/wp/v2/posts"
    is_safe, reason = validate_safe_url(posts_url)
    if not is_safe:
        return {"ok": False, "error": f"SSRF Guard blocked target URL: {reason}"}

    aad = f"domain:{cred_obj.domain_id}|user:{cred_obj.username}"
    plain_secret = decrypt_secret(cred_obj.encrypted_password, aad=aad)

    try:
        headers = {
            "User-Agent": USER_AGENT,
            "Accept": "application/json",
            "Content-Type": "application/json",
            "Authorization": _build_basic_auth_header(cred_obj.username, plain_secret),
        }
        payload: Dict[str, Any] = {
            "title": title,
            "content": content_html,
            "status": status_mode,
        }
        if status_mode == "future" and scheduled_at:
            payload["date_gmt"] = scheduled_at.strftime("%Y-%m-%dT%H:%M:%S")

        async with httpx.AsyncClient(timeout=float(timeout_seconds), verify=False) as client:
            # Optional category match/creation if specified
            if category_name and category_name.strip():
                try:
                    cat_resp = await client.get(
                        f"{base_url}/wp-json/wp/v2/categories",
                        params={"search": category_name.strip(), "per_page": 10},
                        headers=headers,
                    )
                    if cat_resp.status_code == 200 and isinstance(cat_resp.json(), list):
                        for cat in cat_resp.json():
                            if str(cat.get("name", "")).lower() == category_name.strip().lower():
                                payload["categories"] = [int(cat["id"])]
                                break
                except Exception:
                    pass

            last_err = None
            for attempt in range(max(1, retries + 1)):
                try:
                    resp = await client.post(posts_url, json=payload, headers=headers, follow_redirects=False)
                    if resp.status_code in (200, 201):
                        data = resp.json()
                        wp_post_id = data.get("id")
                        published_url = str(data.get("link") or "")
                        wp_status = str(data.get("status") or status_mode)

                        # Immediate publication verification step
                        pub_http = None
                        ver_status = "Verified Draft/Pending"
                        if wp_post_id:
                            check_post = await client.get(
                                f"{base_url}/wp-json/wp/v2/posts/{wp_post_id}?context=edit",
                                headers=headers,
                            )
                            if check_post.status_code == 200:
                                cp_data = check_post.json()
                                wp_status = str(cp_data.get("status") or wp_status)
                                published_url = str(cp_data.get("link") or published_url)

                        if wp_status == "publish" and published_url and validate_safe_url(published_url)[0]:
                            try:
                                live_r = await client.get(published_url, headers={"User-Agent": USER_AGENT}, follow_redirects=True)
                                pub_http = live_r.status_code
                                ver_status = "Verified Live" if 200 <= pub_http < 400 else f"HTTP {pub_http}"
                            except Exception:
                                ver_status = "Published (Live Check Failed)"

                        return {
                            "ok": True,
                            "wp_post_id": wp_post_id,
                            "published_url": published_url,
                            "wp_post_status": wp_status,
                            "verification_status": ver_status,
                            "http_status": pub_http or resp.status_code,
                            "retry_count": attempt,
                        }

                    last_err = f"WordPress REST API returned HTTP {resp.status_code}"
                    try:
                        ej = resp.json()
                        if isinstance(ej, dict) and ej.get("message"):
                            last_err = f"HTTP {resp.status_code}: {ej.get('message')}"
                    except Exception:
                        pass
                    if resp.status_code in (400, 401, 403):
                        break
                except Exception as exc:
                    last_err = str(exc)[:250]
                if attempt < retries:
                    await asyncio.sleep(0.5 * (attempt + 1))

            return {"ok": False, "error": last_err or "WordPress REST publication failed.", "retry_count": retries}
    finally:
        plain_secret = ""


async def verify_wp_post_status_remote(
    domain_obj: Domain,
    conn_obj: WebsiteConnection,
    cred_obj: EncryptedCredential,
    wp_post_id: int,
) -> Dict[str, Any]:
    base_url = _resolve_wp_base_url(domain_obj, conn_obj.website_url)
    url = f"{base_url}/wp-json/wp/v2/posts/{wp_post_id}?context=edit"
    is_safe, reason = validate_safe_url(url)
    if not is_safe:
        return {"ok": False, "error": reason}

    aad = f"domain:{cred_obj.domain_id}|user:{cred_obj.username}"
    plain_secret = decrypt_secret(cred_obj.encrypted_password, aad=aad)
    try:
        headers = {
            "User-Agent": USER_AGENT,
            "Accept": "application/json",
            "Authorization": _build_basic_auth_header(cred_obj.username, plain_secret),
        }
        async with httpx.AsyncClient(timeout=12.0, verify=False) as client:
            resp = await client.get(url, headers=headers)
            if resp.status_code != 200:
                return {"ok": False, "error": f"REST verification returned HTTP {resp.status_code}", "http_status": resp.status_code}
            data = resp.json()
            wp_status = str(data.get("status") or "unknown")
            link = str(data.get("link") or "")
            pub_http = None
            ver_status = "Verified Draft/Pending"
            if wp_status == "publish" and link and validate_safe_url(link)[0]:
                live_r = await client.get(link, headers={"User-Agent": USER_AGENT}, follow_redirects=True)
                pub_http = live_r.status_code
                ver_status = "Verified Live" if 200 <= pub_http < 400 else f"HTTP {pub_http}"
            return {
                "ok": True,
                "wp_post_status": wp_status,
                "published_url": link,
                "http_status": pub_http or 200,
                "verification_status": ver_status,
            }
    finally:
        plain_secret = ""

