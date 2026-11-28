import json
from datetime import datetime
from typing import Any, Dict, List, Optional
from urllib.parse import urlparse
from fastapi import APIRouter, Depends, HTTPException, Query, Request
from sqlalchemy.orm import Session

from app.core.rate_limit import rate_limit
from app.core.safety import validate_safe_url
from app.core.security import get_current_user, require_roles
from app.core.vault_crypto import encrypt_secret
from app.database.session import get_db
from app.models.models import (
    ActivityLog,
    BacklinkCampaign,
    BacklinkCheckLog,
    BacklinkMonitor,
    Domain,
    EncryptedCredential,
    PublicationJob,
    User,
    WebsiteAuthorization,
    WebsiteConnection,
)
from app.schemas.schemas import (
    BacklinkCampaignCreateRequest,
    BacklinkCampaignUpdateRequest,
    BacklinkMonitorCreateRequest,
    PublishExecuteRequest,
    WordPressConnectionOnboardRequest,
)
from app.services.access.audit_logger import (
    check_website_authorization,
    record_access_audit,
    record_credential_access,
)
from app.services.access.wp_connection import (
    derive_publishing_capabilities,
    publish_wordpress_article_remote,
    verify_authorized_wp_connection,
    verify_wp_post_status_remote,
)
from app.services.backlinks.monitor import check_single_backlink_monitor
from app.services.backlinks.relevance import (
    VALID_PLACEMENT_TYPES,
    VALID_REL_ATTRIBUTES,
    compute_backlink_relevance_and_preview,
)

router = APIRouter(prefix="/api/backlinks", tags=["Authorized Backlink Automation & Publishing"])


def _serialize_wp_connection(conn: WebsiteConnection, dom: Optional[Domain] = None, auth_status: str = "Unknown") -> Dict[str, Any]:
    perms: List[str] = []
    if conn.available_permissions_json:
        try:
            perms = json.loads(conn.available_permissions_json)
        except Exception:
            perms = []
    granted = perms
    if conn.granted_permissions_json:
        try:
            granted = json.loads(conn.granted_permissions_json)
        except Exception:
            pass
    pub_caps = derive_publishing_capabilities(conn.verified_role or "", perms)
    if conn.publishing_capabilities_json:
        try:
            pub_caps = json.loads(conn.publishing_capabilities_json)
        except Exception:
            pass
    return {
        "id": conn.id,
        "domain_id": conn.domain_id,
        "domain": dom.domain if dom else None,
        "authorization_status": auth_status,
        "credential_id": conn.credential_id,
        "website_url": conn.website_url,
        "website_name": conn.website_name or (dom.title if dom and dom.title else (dom.domain if dom else "WordPress Site")),
        "integration_method": conn.integration_method,
        "connection_status": conn.connection_status,
        "authenticated_username": conn.authenticated_username,
        "verified_role": conn.verified_role,
        "granted_permissions": granted,
        "publishing_capabilities": pub_caps,
        "last_verified_at": conn.last_verified_at.isoformat() if conn.last_verified_at else None,
        "last_synced_at": conn.last_synced_at.isoformat() if conn.last_synced_at else None,
        "error_message": conn.error_message,
        "created_at": conn.created_at.isoformat() if conn.created_at else None,
    }


def _serialize_campaign(c: BacklinkCampaign, domain_name: Optional[str] = None) -> Dict[str, Any]:
    analysis = compute_backlink_relevance_and_preview(
        article_title=c.article_title,
        article_content=c.article_content,
        target_url=c.target_url,
        anchor_text=c.anchor_text,
        target_keywords=c.target_keywords,
        placement_type=c.placement_type,
        rel_attribute=c.rel_attribute,
    )
    return {
        "id": c.id,
        "name": c.name,
        "domain_id": c.domain_id,
        "domain": domain_name,
        "connection_id": c.connection_id,
        "target_url": c.target_url,
        "anchor_text": c.anchor_text,
        "placement_type": c.placement_type,
        "rel_attribute": c.rel_attribute,
        "article_title": c.article_title,
        "target_keywords": c.target_keywords,
        "article_content": c.article_content,
        "category_name": c.category_name,
        "publish_mode": c.publish_mode,
        "scheduled_at": c.scheduled_at.isoformat() if c.scheduled_at else None,
        "editorial_approved": c.editorial_approved,
        "approved_at": c.approved_at.isoformat() if c.approved_at else None,
        "relevance_score": c.relevance_score or analysis["relevance_score"],
        "relevance_notes": c.relevance_notes or analysis["notes"],
        "preview_html": analysis["preview_html"],
        "validation": {
            "valid": analysis["valid"],
            "issues": analysis["issues"],
            "warnings": analysis["warnings"],
            "word_count": analysis["word_count"],
        },
        "status": c.status,
        "created_at": c.created_at.isoformat() if c.created_at else None,
        "updated_at": c.updated_at.isoformat() if c.updated_at else None,
    }


def _serialize_job(job: PublicationJob, domain_name: Optional[str] = None, campaign_name: Optional[str] = None) -> Dict[str, Any]:
    val_rep: Dict[str, Any] = {}
    if job.validation_report_json:
        try:
            val_rep = json.loads(job.validation_report_json)
        except Exception:
            val_rep = {}
    return {
        "id": job.id,
        "campaign_id": job.campaign_id,
        "campaign_name": campaign_name,
        "domain_id": job.domain_id,
        "domain": domain_name,
        "connection_id": job.connection_id,
        "requested_mode": job.requested_mode,
        "validation_passed": job.validation_passed,
        "validation_report": val_rep,
        "preview_html": job.preview_html,
        "wp_post_id": job.wp_post_id,
        "published_url": job.published_url,
        "wp_post_status": job.wp_post_status,
        "verification_status": job.verification_status,
        "http_status": job.http_status,
        "error_message": job.error_message,
        "retry_count": job.retry_count,
        "published_at": job.published_at.isoformat() if job.published_at else None,
        "verified_at": job.verified_at.isoformat() if job.verified_at else None,
        "created_at": job.created_at.isoformat() if job.created_at else None,
    }


def _serialize_monitor(m: BacklinkMonitor, domain_name: Optional[str] = None, campaign_name: Optional[str] = None) -> Dict[str, Any]:
    return {
        "id": m.id,
        "campaign_id": m.campaign_id,
        "campaign_name": campaign_name,
        "publication_job_id": m.publication_job_id,
        "domain_id": m.domain_id,
        "domain": domain_name,
        "source_url": m.source_url,
        "destination_url": m.destination_url,
        "anchor_text": m.anchor_text,
        "http_status": m.http_status,
        "link_status": m.link_status,
        "rel_attribute": m.rel_attribute,
        "indexability_status": m.indexability_status,
        "publication_status": m.publication_status,
        "first_detected_at": m.first_detected_at.isoformat() if m.first_detected_at else None,
        "last_checked_at": m.last_checked_at.isoformat() if m.last_checked_at else None,
        "created_at": m.created_at.isoformat() if m.created_at else None,
    }


# =============================================================================
# A. WORDPRESS CONNECTION MANAGER (REUSES AES-256-GCM VAULT & WEBSITE CONNECTIONS)
# =============================================================================

@router.get("/connections")
def list_wp_publishing_connections(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    domains = db.query(Domain).order_by(Domain.id.desc()).all()
    dom_map = {d.id: d for d in domains}
    auth_map: Dict[int, str] = {}
    authorized_sites = []

    for d in domains:
        is_auth, _, auth_status, _ = check_website_authorization(db, d.id)
        auth_map[d.id] = auth_status
        if is_auth:
            authorized_sites.append({
                "domain_id": d.id,
                "domain": d.domain,
                "website_url": d.final_url or f"{'https' if d.https_available else 'http'}://{d.domain}",
                "authorization_status": auth_status,
                "wp_status": d.wp_status,
                "wp_version": d.wp_version,
            })

    conns = db.query(WebsiteConnection).order_by(WebsiteConnection.updated_at.desc()).all()
    return {
        "connections": [
            _serialize_wp_connection(c, dom_map.get(c.domain_id), auth_map.get(c.domain_id, "Not Authorized"))
            for c in conns
        ],
        "authorized_domains": authorized_sites,
    }


@router.post("/connections/onboard")
async def onboard_and_verify_wp_connection(
    payload: WordPressConnectionOnboardRequest,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("Administrator", "SEO Manager")),
    _rl: User = Depends(rate_limit("wp_conn_onboard", max_requests=15, window_seconds=60)),
):
    dom = db.query(Domain).filter(Domain.id == payload.domain_id).first()
    if not dom:
        raise HTTPException(status_code=404, detail="Target domain not found.")

    is_auth, auth_obj, auth_status, reason = check_website_authorization(db, dom.id)
    if not is_auth:
        record_access_audit(
            db=db,
            user_id=current_user.id,
            domain_id=dom.id,
            action="wp_connection_denied",
            result="Denied",
            metadata={"domain": dom.domain, "auth_status": auth_status, "reason": reason},
        )
        db.commit()
        raise HTTPException(
            status_code=403,
            detail=f"Authorization required before connecting WordPress REST API ({auth_status}): {reason}",
        )

    site_url = (payload.website_url or dom.final_url or f"{'https' if dom.https_available else 'http'}://{dom.domain}").strip().rstrip("/")
    ok_safe, s_reason = validate_safe_url(site_url)
    if not ok_safe:
        raise HTTPException(status_code=400, detail=f"SSRF Guard rejected URL: {s_reason}")

    uname = payload.username.strip()
    aad = f"domain:{dom.id}|user:{uname}"
    enc_secret = encrypt_secret(payload.application_password, aad=aad)
    now = datetime.utcnow()

    cred = (
        db.query(EncryptedCredential)
        .filter(EncryptedCredential.domain_id == dom.id, EncryptedCredential.username == uname)
        .first()
    )
    if not cred:
        cred = EncryptedCredential(
            domain_id=dom.id,
            authorization_id=auth_obj.id if auth_obj else None,
            website_url=site_url,
            login_url=f"{site_url}/wp-login.php",
            username=uname,
            encrypted_password=enc_secret,
            auth_type="application_password",
            account_role=payload.account_role,
            account_description="Connected via WordPress Connection Manager",
            credential_owner=payload.credential_owner,
            created_by_user_id=current_user.id,
            created_at=now,
            updated_at=now,
        )
        db.add(cred)
        db.flush()
    else:
        cred.website_url = site_url
        cred.login_url = f"{site_url}/wp-login.php"
        cred.encrypted_password = enc_secret
        cred.rotated_at = now
        cred.updated_at = now
        db.flush()

    record_credential_access(
        db=db,
        credential_id=cred.id,
        user_id=current_user.id,
        domain_id=dom.id,
        access_type="connection_onboard_encrypt",
        status="Success",
        reason=f"Encrypted Application Password for WordPress connection on {dom.domain}",
        ip_address=request.client.host if request.client else None,
    )

    conn = await verify_authorized_wp_connection(
        db=db,
        domain_obj=dom,
        cred_obj=cred,
        integration_method=payload.integration_method or "wp_rest_app_password",
    )
    record_access_audit(
        db=db,
        user_id=current_user.id,
        domain_id=dom.id,
        action="wp_connection_verified",
        result=conn.connection_status,
        metadata={
            "domain": dom.domain,
            "website_name": conn.website_name,
            "verified_role": conn.verified_role,
            "error": conn.error_message,
        },
    )
    db.commit()
    db.refresh(conn)
    return {
        "message": (
            f"Connected & verified '{conn.website_name}' as {conn.authenticated_username} ({conn.verified_role})."
            if conn.connection_status == "Verified"
            else (conn.error_message or "Connection verification failed.")
        ),
        "connection": _serialize_wp_connection(conn, dom, auth_status),
    }


@router.post("/connections/{conn_id}/sync")
async def resync_wp_connection(
    conn_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("Administrator", "SEO Manager")),
):
    conn = db.query(WebsiteConnection).filter(WebsiteConnection.id == conn_id).first()
    if not conn or not conn.credential_id:
        raise HTTPException(status_code=404, detail="WordPress connection or linked encrypted credential not found.")
    dom = db.query(Domain).filter(Domain.id == conn.domain_id).first()
    cred = db.query(EncryptedCredential).filter(EncryptedCredential.id == conn.credential_id).first()
    is_auth, _, auth_status, reason = check_website_authorization(db, dom.id)
    if not is_auth:
        raise HTTPException(status_code=403, detail=f"Authorization inactive ({auth_status}): {reason}")

    updated = await verify_authorized_wp_connection(db=db, domain_obj=dom, cred_obj=cred, integration_method=conn.integration_method)
    record_access_audit(
        db=db,
        user_id=current_user.id,
        domain_id=dom.id,
        action="wp_connection_resynced",
        result=updated.connection_status,
        metadata={"connection_id": updated.id, "verified_role": updated.verified_role},
    )
    db.commit()
    db.refresh(updated)
    return {
        "message": f"Connection status: {updated.connection_status}",
        "connection": _serialize_wp_connection(updated, dom, auth_status),
    }


# =============================================================================
# B. BACKLINK PLACEMENT & CAMPAIGN MANAGER
# =============================================================================

@router.post("/campaigns/preview")
def preview_campaign_placement(
    payload: BacklinkCampaignCreateRequest,
    current_user: User = Depends(get_current_user),
):
    if payload.placement_type not in VALID_PLACEMENT_TYPES:
        raise HTTPException(status_code=400, detail=f"Invalid placement_type. Allowed: {', '.join(sorted(VALID_PLACEMENT_TYPES))}")
    if payload.rel_attribute not in VALID_REL_ATTRIBUTES:
        raise HTTPException(status_code=400, detail=f"Invalid rel_attribute. Allowed: {', '.join(sorted(VALID_REL_ATTRIBUTES))}")
    ok_safe, reason = validate_safe_url(payload.target_url)
    if not ok_safe:
        raise HTTPException(status_code=400, detail=f"Destination URL blocked by SSRF Guard: {reason}")
    analysis = compute_backlink_relevance_and_preview(
        article_title=payload.article_title,
        article_content=payload.article_content,
        target_url=payload.target_url,
        anchor_text=payload.anchor_text,
        target_keywords=payload.target_keywords,
        placement_type=payload.placement_type,
        rel_attribute=payload.rel_attribute,
    )
    return analysis


@router.get("/campaigns")
def list_backlink_campaigns(
    status: Optional[str] = Query(default=None),
    domain_id: Optional[int] = Query(default=None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    q = db.query(BacklinkCampaign)
    if status and status != "all":
        q = q.filter(BacklinkCampaign.status == status)
    if domain_id is not None:
        q = q.filter(BacklinkCampaign.domain_id == domain_id)
    campaigns = q.order_by(BacklinkCampaign.id.desc()).all()
    dom_map = {d.id: d.domain for d in db.query(Domain.id, Domain.domain).all()}
    return {"campaigns": [_serialize_campaign(c, dom_map.get(c.domain_id)) for c in campaigns]}


@router.post("/campaigns")
def create_backlink_campaign(
    payload: BacklinkCampaignCreateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("Administrator", "SEO Manager")),
):
    dom = db.query(Domain).filter(Domain.id == payload.domain_id).first()
    if not dom:
        raise HTTPException(status_code=404, detail="Target domain not found.")

    is_auth, _, auth_status, reason = check_website_authorization(db, dom.id)
    if not is_auth:
        raise HTTPException(
            status_code=403,
            detail=f"Cannot create campaign for unauthorized website ({auth_status}): {reason}",
        )

    ok_dest, dest_reason = validate_safe_url(payload.target_url)
    if not ok_dest:
        raise HTTPException(status_code=400, detail=f"Destination URL invalid or blocked: {dest_reason}")

    if payload.placement_type not in VALID_PLACEMENT_TYPES:
        raise HTTPException(status_code=400, detail="Unsupported backlink placement_type.")
    if payload.rel_attribute not in VALID_REL_ATTRIBUTES:
        raise HTTPException(status_code=400, detail="Unsupported rel_attribute.")
    if payload.publish_mode not in ("draft", "pending", "future", "publish"):
        raise HTTPException(status_code=400, detail="Invalid publish_mode.")

    sched_dt = None
    if payload.scheduled_at:
        try:
            sched_dt = datetime.fromisoformat(payload.scheduled_at.replace("Z", ""))
        except Exception:
            raise HTTPException(status_code=400, detail="Invalid scheduled_at ISO datetime.")

    analysis = compute_backlink_relevance_and_preview(
        article_title=payload.article_title,
        article_content=payload.article_content,
        target_url=payload.target_url,
        anchor_text=payload.anchor_text,
        target_keywords=payload.target_keywords,
        placement_type=payload.placement_type,
        rel_attribute=payload.rel_attribute,
    )
    if not analysis["valid"]:
        raise HTTPException(status_code=400, detail="; ".join(analysis["issues"]))

    now = datetime.utcnow()
    init_status = "Ready" if payload.editorial_approved else ("Pending Approval" if payload.publish_mode in ("publish", "future") else "Draft")

    campaign = BacklinkCampaign(
        name=payload.name.strip(),
        domain_id=dom.id,
        connection_id=payload.connection_id,
        created_by_user_id=current_user.id,
        target_url=payload.target_url.strip(),
        anchor_text=payload.anchor_text.strip(),
        placement_type=payload.placement_type,
        rel_attribute=payload.rel_attribute,
        article_title=payload.article_title.strip(),
        target_keywords=(payload.target_keywords or "").strip() or None,
        article_content=payload.article_content,
        category_name=(payload.category_name or "").strip() or None,
        publish_mode=payload.publish_mode,
        scheduled_at=sched_dt,
        editorial_approved=payload.editorial_approved,
        approved_by_user_id=current_user.id if payload.editorial_approved else None,
        approved_at=now if payload.editorial_approved else None,
        relevance_score=analysis["relevance_score"],
        relevance_notes=analysis["notes"],
        status=init_status,
        created_at=now,
        updated_at=now,
    )
    db.add(campaign)
    record_access_audit(
        db=db,
        user_id=current_user.id,
        domain_id=dom.id,
        action="backlink_campaign_created",
        result="Success",
        metadata={"campaign_name": campaign.name, "placement_type": campaign.placement_type, "relevance_score": campaign.relevance_score},
    )
    db.commit()
    db.refresh(campaign)
    return {"message": f"Backlink campaign '{campaign.name}' created.", "campaign": _serialize_campaign(campaign, dom.domain)}


@router.put("/campaigns/{campaign_id}/approve")
def approve_campaign_editorial(
    campaign_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("Administrator", "SEO Manager")),
):
    c = db.query(BacklinkCampaign).filter(BacklinkCampaign.id == campaign_id).first()
    if not c:
        raise HTTPException(status_code=404, detail="Campaign not found.")
    c.editorial_approved = True
    c.approved_by_user_id = current_user.id
    c.approved_at = datetime.utcnow()
    if c.status in ("Draft", "Pending Approval"):
        c.status = "Ready"
    c.updated_at = datetime.utcnow()
    record_access_audit(
        db=db,
        user_id=current_user.id,
        domain_id=c.domain_id,
        action="backlink_campaign_approved",
        result="Success",
        metadata={"campaign_id": c.id, "campaign_name": c.name},
    )
    db.commit()
    db.refresh(c)
    dom = db.query(Domain).filter(Domain.id == c.domain_id).first()
    return {"message": f"Campaign '{c.name}' approved for publishing.", "campaign": _serialize_campaign(c, dom.domain if dom else None)}


@router.delete("/campaigns/{campaign_id}")
def delete_backlink_campaign(
    campaign_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("Administrator", "SEO Manager")),
):
    c = db.query(BacklinkCampaign).filter(BacklinkCampaign.id == campaign_id).first()
    if not c:
        raise HTTPException(status_code=404, detail="Campaign not found.")
    c_name = c.name
    dom_id = c.domain_id
    db.delete(c)
    record_access_audit(
        db=db,
        user_id=current_user.id,
        domain_id=dom_id,
        action="backlink_campaign_deleted",
        result="Success",
        metadata={"campaign_id": campaign_id, "campaign_name": c_name},
    )
    db.commit()
    return {"message": f"Campaign '{c_name}' deleted."}


# =============================================================================
# C. AUTO-PUBLISHING ENGINE
# =============================================================================

@router.post("/publish")
async def execute_auto_publish(
    payload: PublishExecuteRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("Administrator", "SEO Manager")),
    _rl: User = Depends(rate_limit("wp_publish", max_requests=10, window_seconds=60)),
):
    c = db.query(BacklinkCampaign).filter(BacklinkCampaign.id == payload.campaign_id).first()
    if not c:
        raise HTTPException(status_code=404, detail="Backlink campaign not found.")
    dom = db.query(Domain).filter(Domain.id == c.domain_id).first()
    if not dom:
        raise HTTPException(status_code=404, detail="Target domain not found.")

    if not payload.confirm_publish:
        raise HTTPException(status_code=400, detail="Explicit publication confirmation (confirm_publish=true) is required.")

    is_auth, _, auth_status, reason = check_website_authorization(db, dom.id)
    if not is_auth:
        record_access_audit(
            db=db,
            user_id=current_user.id,
            domain_id=dom.id,
            action="auto_publish_denied",
            result="Denied",
            metadata={"campaign_id": c.id, "auth_status": auth_status, "reason": reason},
        )
        db.commit()
        raise HTTPException(status_code=403, detail=f"Website authorization required before publishing ({auth_status}): {reason}")

    mode = (payload.publish_mode or c.publish_mode or "draft").strip().lower()
    if mode not in ("draft", "pending", "future", "publish"):
        raise HTTPException(status_code=400, detail="Invalid publish mode. Use draft, pending, future, or publish.")

    if payload.editorial_approved is True:
        c.editorial_approved = True
        c.approved_by_user_id = current_user.id
        c.approved_at = datetime.utcnow()

    if mode in ("publish", "future") and not c.editorial_approved:
        raise HTTPException(
            status_code=403,
            detail="Explicit editorial approval is required before direct 'publish' or 'future' scheduled posting. Submit as 'draft' or 'pending', or approve the campaign first.",
        )

    sched_dt = c.scheduled_at
    if payload.scheduled_at:
        try:
            sched_dt = datetime.fromisoformat(payload.scheduled_at.replace("Z", ""))
        except Exception:
            raise HTTPException(status_code=400, detail="Invalid scheduled_at timestamp.")
    if mode == "future" and not sched_dt:
        raise HTTPException(status_code=400, detail="Scheduled publication ('future' mode) requires scheduled_at timestamp.")

    # Locate verified WordPress REST connection
    conn_q = db.query(WebsiteConnection).filter(
        WebsiteConnection.domain_id == dom.id,
        WebsiteConnection.connection_status == "Verified",
    )
    if c.connection_id:
        conn_q = conn_q.filter(WebsiteConnection.id == c.connection_id)
    conn = conn_q.order_by(WebsiteConnection.last_verified_at.desc()).first()
    if not conn or not conn.credential_id:
        raise HTTPException(
            status_code=403,
            detail="No verified WordPress REST API connection available for this website. Connect via WordPress Connection Manager first.",
        )

    perms = []
    if conn.available_permissions_json:
        try:
            perms = json.loads(conn.available_permissions_json)
        except Exception:
            perms = []
    caps = derive_publishing_capabilities(conn.verified_role or "", perms)
    if mode in ("publish", "future") and not caps["can_publish_directly"]:
        raise HTTPException(
            status_code=403,
            detail=f"Connected WordPress role '{conn.verified_role}' lacks publish_posts permission required for '{mode}' mode.",
        )
    if mode in ("draft", "pending") and not caps["can_create_draft"]:
        raise HTTPException(
            status_code=403,
            detail=f"Connected WordPress role '{conn.verified_role}' lacks edit_posts permission required to save '{mode}' content.",
        )

    cred = db.query(EncryptedCredential).filter(EncryptedCredential.id == conn.credential_id).first()
    if not cred:
        raise HTTPException(status_code=404, detail="Encrypted Application Password credential missing.")

    # Step 1-4: Content Validation, Relevance Check & HTML Preview Generation
    analysis = compute_backlink_relevance_and_preview(
        article_title=c.article_title,
        article_content=c.article_content,
        target_url=c.target_url,
        anchor_text=c.anchor_text,
        target_keywords=c.target_keywords,
        placement_type=c.placement_type,
        rel_attribute=c.rel_attribute,
    )
    if not analysis["valid"]:
        raise HTTPException(status_code=400, detail="Content validation failed: " + "; ".join(analysis["issues"]))

    now = datetime.utcnow()
    job = PublicationJob(
        campaign_id=c.id,
        domain_id=dom.id,
        connection_id=conn.id,
        executed_by_user_id=current_user.id,
        requested_mode=mode,
        validation_passed=True,
        validation_report_json=json.dumps({
            "relevance_score": analysis["relevance_score"],
            "word_count": analysis["word_count"],
            "warnings": analysis["warnings"],
            "matched_keywords": analysis["matched_keywords"],
        }),
        preview_html=analysis["preview_html"],
        verification_status="Pending",
        created_at=now,
        updated_at=now,
    )
    db.add(job)
    db.flush()

    # Step 5-7: Push to WordPress REST API + Verify Status
    res = await publish_wordpress_article_remote(
        domain_obj=dom,
        conn_obj=conn,
        cred_obj=cred,
        title=c.article_title,
        content_html=analysis["preview_html"],
        status_mode=mode,
        scheduled_at=sched_dt,
        category_name=c.category_name,
    )

    if res.get("ok"):
        job.wp_post_id = res.get("wp_post_id")
        job.published_url = res.get("published_url")
        job.wp_post_status = res.get("wp_post_status")
        job.verification_status = res.get("verification_status", "Verified Draft/Pending")
        job.http_status = res.get("http_status")
        job.retry_count = int(res.get("retry_count", 0))
        job.published_at = now
        job.verified_at = now
        job.updated_at = now

        c.status = "Published" if job.wp_post_status == "publish" else ("Scheduled" if job.wp_post_status == "future" else "Draft")
        c.updated_at = now

        # Auto-create BacklinkMonitor record cleanly
        if job.published_url:
            monitor = BacklinkMonitor(
                campaign_id=c.id,
                publication_job_id=job.id,
                domain_id=dom.id,
                source_url=job.published_url,
                destination_url=c.target_url,
                anchor_text=c.anchor_text,
                http_status=job.http_status,
                link_status="Active" if job.verification_status == "Verified Live" else "Pending",
                rel_attribute=c.rel_attribute,
                indexability_status="Unknown",
                publication_status=job.wp_post_status or mode,
                first_detected_at=now if job.verification_status == "Verified Live" else None,
                last_checked_at=now,
                created_at=now,
            )
            db.add(monitor)
            db.flush()
            if job.wp_post_status == "publish":
                await check_single_backlink_monitor(db, monitor)

        record_access_audit(
            db=db,
            user_id=current_user.id,
            domain_id=dom.id,
            action="auto_publish_executed",
            result="Success",
            metadata={
                "campaign_id": c.id,
                "wp_post_id": job.wp_post_id,
                "mode": job.wp_post_status,
                "published_url": job.published_url,
            },
        )
        db.add(
            ActivityLog(
                event_type="backlink_published",
                title=f"WordPress post #{job.wp_post_id} ({job.wp_post_status}) created on {dom.domain}",
                details=f"Campaign: {c.name} | URL: {job.published_url}",
                status="success",
                created_at=now,
            )
        )
        db.commit()
        db.refresh(job)
        return {
            "message": f"Article submitted to {dom.domain} (WP Post ID #{job.wp_post_id}, Status: {job.wp_post_status}).",
            "job": _serialize_job(job, dom.domain, c.name),
        }

    job.verification_status = "Failed"
    job.error_message = res.get("error", "Publication failed.")
    job.retry_count = int(res.get("retry_count", 0))
    job.updated_at = now
    c.status = "Failed"
    c.updated_at = now
    record_access_audit(
        db=db,
        user_id=current_user.id,
        domain_id=dom.id,
        action="auto_publish_executed",
        result="Failed",
        metadata={"campaign_id": c.id, "error": job.error_message},
    )
    db.commit()
    db.refresh(job)
    raise HTTPException(status_code=400, detail=job.error_message)


@router.get("/jobs")
def list_publication_jobs(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    jobs = db.query(PublicationJob).order_by(PublicationJob.id.desc()).limit(100).all()
    dom_map = {d.id: d.domain for d in db.query(Domain.id, Domain.domain).all()}
    camp_map = {c.id: c.name for c in db.query(BacklinkCampaign.id, BacklinkCampaign.name).all()}
    return {"jobs": [_serialize_job(j, dom_map.get(j.domain_id), camp_map.get(j.campaign_id)) for j in jobs]}


@router.post("/jobs/{job_id}/verify")
async def verify_publication_job_status(
    job_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("Administrator", "SEO Manager")),
):
    job = db.query(PublicationJob).filter(PublicationJob.id == job_id).first()
    if not job or not job.wp_post_id or not job.connection_id:
        raise HTTPException(status_code=404, detail="Publication job or remote WP post ID not found.")
    conn = db.query(WebsiteConnection).filter(WebsiteConnection.id == job.connection_id).first()
    dom = db.query(Domain).filter(Domain.id == job.domain_id).first()
    cred = db.query(EncryptedCredential).filter(EncryptedCredential.id == conn.credential_id).first() if conn else None
    if not cred:
        raise HTTPException(status_code=404, detail="Connection credential not available.")

    res = await verify_wp_post_status_remote(dom, conn, cred, job.wp_post_id)
    now = datetime.utcnow()
    if res.get("ok"):
        job.wp_post_status = res.get("wp_post_status")
        job.published_url = res.get("published_url") or job.published_url
        job.verification_status = res.get("verification_status", job.verification_status)
        job.http_status = res.get("http_status")
        job.verified_at = now
        job.updated_at = now
        db.commit()
    return {"verification": res, "job": _serialize_job(job, dom.domain if dom else None)}


# =============================================================================
# D. BACKLINK MONITORING & CHECK HISTORY
# =============================================================================

@router.get("/monitors")
def list_backlink_monitors(
    link_status: Optional[str] = Query(default=None),
    domain_id: Optional[int] = Query(default=None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    q = db.query(BacklinkMonitor)
    if link_status and link_status != "all":
        q = q.filter(BacklinkMonitor.link_status == link_status)
    if domain_id is not None:
        q = q.filter(BacklinkMonitor.domain_id == domain_id)
    monitors = q.order_by(BacklinkMonitor.id.desc()).all()
    dom_map = {d.id: d.domain for d in db.query(Domain.id, Domain.domain).all()}
    camp_map = {c.id: c.name for c in db.query(BacklinkCampaign.id, BacklinkCampaign.name).all()}

    summary = {
        "total_monitored": len(monitors),
        "active_links": sum(1 for m in monitors if m.link_status == "Active"),
        "missing_or_removed": sum(1 for m in monitors if m.link_status in ("Missing Link", "Removed", "HTTP Error")),
        "dofollow_count": sum(1 for m in monitors if m.rel_attribute == "dofollow"),
        "indexable_count": sum(1 for m in monitors if m.indexability_status == "Indexable"),
    }
    return {
        "summary": summary,
        "monitors": [_serialize_monitor(m, dom_map.get(m.domain_id), camp_map.get(m.campaign_id)) for m in monitors],
    }


@router.post("/monitors")
async def create_backlink_monitor(
    payload: BacklinkMonitorCreateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("Administrator", "SEO Manager")),
):
    ok_src, s_reason = validate_safe_url(payload.source_url)
    ok_dst, d_reason = validate_safe_url(payload.destination_url)
    if not ok_src or not ok_dst:
        raise HTTPException(status_code=400, detail=f"SSRF Guard rejected URL: {s_reason if not ok_src else d_reason}")
    dom = db.query(Domain).filter(Domain.id == payload.domain_id).first()
    if not dom:
        raise HTTPException(status_code=404, detail="Domain not found.")

    camp_id = payload.campaign_id
    if not camp_id:
        first_c = db.query(BacklinkCampaign).filter(BacklinkCampaign.domain_id == dom.id).first()
        if not first_c:
            # Create lightweight tracking campaign wrapper cleanly
            first_c = BacklinkCampaign(
                name=f"Tracked Placement on {dom.domain}",
                domain_id=dom.id,
                created_by_user_id=current_user.id,
                target_url=payload.destination_url.strip(),
                anchor_text=payload.anchor_text.strip(),
                placement_type="contextual",
                rel_attribute="dofollow",
                article_title=f"Tracked Source {urlparse(payload.source_url).path or '/'}",
                article_content=f"Tracked authorized placement referencing {payload.anchor_text.strip()}.",
                publish_mode="publish",
                editorial_approved=True,
                relevance_score=75,
                status="Published",
                created_at=datetime.utcnow(),
                updated_at=datetime.utcnow(),
            )
            db.add(first_c)
            db.flush()
        camp_id = first_c.id

    monitor = BacklinkMonitor(
        campaign_id=camp_id,
        domain_id=dom.id,
        source_url=payload.source_url.strip(),
        destination_url=payload.destination_url.strip(),
        anchor_text=payload.anchor_text.strip(),
        publication_status="publish",
        created_at=datetime.utcnow(),
    )
    db.add(monitor)
    db.flush()
    await check_single_backlink_monitor(db, monitor)
    return {"message": f"Backlink monitor added & checked ({monitor.link_status}).", "monitor": _serialize_monitor(monitor, dom.domain)}


@router.post("/monitors/{monitor_id}/check")
async def run_single_backlink_check(
    monitor_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("Administrator", "SEO Manager", "Security Analyst")),
):
    m = db.query(BacklinkMonitor).filter(BacklinkMonitor.id == monitor_id).first()
    if not m:
        raise HTTPException(status_code=404, detail="Backlink monitor not found.")
    updated = await check_single_backlink_monitor(db, m)
    dom = db.query(Domain).filter(Domain.id == updated.domain_id).first()
    return {
        "message": f"Checked {updated.source_url}: {updated.link_status} (HTTP {updated.http_status}).",
        "monitor": _serialize_monitor(updated, dom.domain if dom else None),
    }


@router.post("/monitors/check-all")
async def run_all_backlink_checks(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("Administrator", "SEO Manager")),
):
    monitors = db.query(BacklinkMonitor).all()
    for m in monitors:
        await check_single_backlink_monitor(db, m)
    record_access_audit(
        db=db,
        user_id=current_user.id,
        domain_id=None,
        action="backlink_monitoring_batch_checked",
        result="Success",
        metadata={"checked_count": len(monitors)},
    )
    db.commit()
    return {"message": f"Completed live HTTP verification on {len(monitors)} monitored backlink(s).", "checked_count": len(monitors)}


@router.get("/monitors/{monitor_id}/history")
def get_monitor_check_history(
    monitor_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    m = db.query(BacklinkMonitor).filter(BacklinkMonitor.id == monitor_id).first()
    if not m:
        raise HTTPException(status_code=404, detail="Backlink monitor not found.")
    logs = (
        db.query(BacklinkCheckLog)
        .filter(BacklinkCheckLog.monitor_id == m.id)
        .order_by(BacklinkCheckLog.checked_at.desc(), BacklinkCheckLog.id.desc())
        .limit(50)
        .all()
    )
    return {
        "monitor": _serialize_monitor(m),
        "history": [
            {
                "id": l.id,
                "http_status": l.http_status,
                "link_status": l.link_status,
                "rel_attribute": l.rel_attribute,
                "indexability_status": l.indexability_status,
                "anchor_found": l.anchor_found,
                "change_note": l.change_note,
                "response_time_ms": l.response_time_ms,
                "checked_at": l.checked_at.isoformat() if l.checked_at else None,
            }
            for l in logs
        ],
    }

