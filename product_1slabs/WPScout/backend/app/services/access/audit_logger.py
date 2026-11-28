import json
from datetime import datetime
from typing import Any, Dict, Optional, Tuple
from sqlalchemy.orm import Session

from app.models.models import (
    AccessAuditLog,
    CredentialAccessLog,
    Domain,
    WebsiteAuthorization,
)

SENSITIVE_KEYS = {
    "password",
    "pass",
    "secret",
    "token",
    "access_token",
    "authorization",
    "api_key",
    "app_password",
    "encrypted_password",
    "one_time_password",
    "current_password",
    "new_password",
}


def sanitize_audit_metadata(data: Any) -> Any:
    """
    Recursively strips any sensitive keys so plaintext passwords, auth tokens,
    or secret headers are never written to audit logs.
    """
    if isinstance(data, dict):
        cleaned = {}
        for k, v in data.items():
            low = str(k).lower()
            if any(s in low for s in SENSITIVE_KEYS):
                cleaned[k] = "[REDACTED]"
            else:
                cleaned[k] = sanitize_audit_metadata(v)
        return cleaned
    if isinstance(data, list):
        return [sanitize_audit_metadata(item) for item in data]
    if isinstance(data, str):
        return data[:500]
    return data


def record_access_audit(
    db: Session,
    user_id: Optional[int],
    domain_id: Optional[int],
    action: str,
    result: str = "Success",
    metadata: Optional[Dict[str, Any]] = None,
) -> AccessAuditLog:
    safe_meta = sanitize_audit_metadata(metadata or {})
    entry = AccessAuditLog(
        user_id=user_id,
        domain_id=domain_id,
        action=action,
        result=result,
        metadata_json=json.dumps(safe_meta),
        created_at=datetime.utcnow(),
    )
    db.add(entry)
    return entry


def record_credential_access(
    db: Session,
    credential_id: Optional[int],
    user_id: Optional[int],
    domain_id: Optional[int],
    access_type: str,
    status: str = "Success",
    reason: Optional[str] = None,
    ip_address: Optional[str] = None,
) -> CredentialAccessLog:
    entry = CredentialAccessLog(
        credential_id=credential_id,
        user_id=user_id,
        domain_id=domain_id,
        access_type=access_type,
        status=status,
        reason=(reason or "")[:500] if reason else None,
        ip_address=ip_address,
        created_at=datetime.utcnow(),
    )
    db.add(entry)
    return entry


def check_website_authorization(
    db: Session,
    domain_id: int,
) -> Tuple[bool, Optional[WebsiteAuthorization], str, str]:
    """
    Server-side authorization enforcement helper.
    Verifies whether a domain has an active, non-expired authorization status
    ('Verified Ownership' or 'Authorized by Client').
    """
    dom = db.query(Domain).filter(Domain.id == domain_id).first()
    if not dom:
        return False, None, "Not Authorized", "Target domain record not found."

    auth = (
        db.query(WebsiteAuthorization)
        .filter(WebsiteAuthorization.domain_id == domain_id)
        .first()
    )
    if not auth:
        if dom.ownership_verified:
            # Auto-hydrate authorization record if legacy domain was already verified
            auth = WebsiteAuthorization(
                domain_id=dom.id,
                domain=dom.domain,
                owner_reference="1sLabs Workspace Owner",
                verification_method=dom.verification_method or "DNS TXT",
                verification_token=dom.verification_token or f"1slabs-auth-{dom.id}",
                verification_status="Verified Ownership",
                verified_at=dom.last_scanned_at or datetime.utcnow(),
            )
            db.add(auth)
            db.flush()
            return True, auth, auth.verification_status, "Website ownership verified."
        return (
            False,
            None,
            "Not Authorized",
            f"Website '{dom.domain}' has no authorization record. Complete ownership or client authorization first.",
        )

    now = datetime.utcnow()
    if auth.expires_at and auth.expires_at < now:
        if auth.verification_status in ("Verified Ownership", "Authorized by Client"):
            auth.verification_status = "Authorization Expired"
            auth.updated_at = now
            dom.ownership_verified = False
            db.flush()
        return (
            False,
            auth,
            "Authorization Expired",
            f"Authorization for '{dom.domain}' expired on {auth.expires_at.isoformat()}. Renew verification to proceed.",
        )

    if auth.verification_status in ("Verified Ownership", "Authorized by Client"):
        return True, auth, auth.verification_status, "Website authorization active."

    return (
        False,
        auth,
        auth.verification_status,
        f"Website '{dom.domain}' authorization status is '{auth.verification_status}'. Verified Ownership or Client Authorization is required.",
    )

