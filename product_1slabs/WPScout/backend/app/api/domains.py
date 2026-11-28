import json
import secrets
from typing import Optional
from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.core.safety import verify_domain_ownership_check
from app.core.security import get_current_user
from app.database.session import get_db
from app.models.models import (
    User,
    Domain,
    DomainTechnology,
    SecurityFinding,
    ActivityLog,
    AppSetting,
    WebsiteAuthorization,
)
from app.schemas.schemas import BulkDomainActionRequest, OwnershipVerificationRequest
from app.workers.task_runner import (
    analyze_single_domain_in_db,
    run_bulk_scan_worker,
    launch_async_worker_in_background,
)

router = APIRouter(prefix="/api/domains", tags=["Domains"])


def serialize_domain_summary(dom: Domain) -> dict:
    plugins = []
    if dom.plugins_json:
        try:
            plugins = json.loads(dom.plugins_json)
        except Exception:
            plugins = []

    tech_names = [t.name for t in dom.technologies[:6]]

    return {
        "id": dom.id,
        "domain": dom.domain,
        "title": dom.title or dom.domain,
        "description": dom.description,
        "http_status": dom.http_status,
        "final_url": dom.final_url,
        "https_available": dom.https_available,
        "https_enforced": dom.https_enforced,
        "response_time_ms": dom.response_time_ms,
        "wp_status": dom.wp_status,
        "detection_confidence": dom.detection_confidence,
        "confidence_score": dom.confidence_score,
        "wp_version": dom.wp_version,
        "theme_name": dom.theme_name,
        "theme_version": dom.theme_version,
        "plugins": plugins,
        "server_tech": dom.server_tech or "Unknown",
        "php_version": dom.php_version,
        "cms_name": dom.cms_name,
        "technologies_preview": tech_names,
        "technologies_count": len(dom.technologies),
        "security_risk": dom.security_risk,
        "security_findings_count": dom.security_findings_count,
        "ownership_verified": dom.ownership_verified,
        "verification_token": dom.verification_token,
        "verification_method": dom.verification_method,
        "discovery_task_id": dom.discovery_task_id,
        "scan_error": dom.scan_error,
        "last_scanned_at": dom.last_scanned_at.isoformat() if dom.last_scanned_at else None,
        "created_at": dom.created_at.isoformat() if dom.created_at else None,
    }


def serialize_domain_detail(dom: Domain) -> dict:
    base = serialize_domain_summary(dom)

    raw_headers = {}
    if dom.raw_headers_json:
        try:
            raw_headers = json.loads(dom.raw_headers_json)
        except Exception:
            pass

    security_headers = {}
    if dom.security_headers_json:
        try:
            security_headers = json.loads(dom.security_headers_json)
        except Exception:
            pass

    evidence = []
    if dom.evidence_json:
        try:
            evidence = json.loads(dom.evidence_json)
        except Exception:
            pass

    base.update({
        "raw_headers": raw_headers,
        "security_headers": security_headers,
        "evidence": evidence,
        "technologies": [
            {
                "id": t.id,
                "name": t.name,
                "category": t.category,
                "version": t.version,
                "confidence": t.confidence,
                "is_confirmed": t.is_confirmed,
                "evidence": t.evidence,
                "detected_at": t.detected_at.isoformat() if t.detected_at else None,
            }
            for t in dom.technologies
        ],
        "security_findings": [
            {
                "id": f.id,
                "finding_type": f.finding_type,
                "title": f.title,
                "cve_id": f.cve_id,
                "affected_component": f.affected_component,
                "detected_version": f.detected_version,
                "affected_version_range": f.affected_version_range,
                "severity": f.severity,
                "description": f.description,
                "remediation": f.remediation,
                "reference_url": f.reference_url,
                "is_confirmed_match": f.is_confirmed_match,
                "detected_at": f.detected_at.isoformat() if f.detected_at else None,
            }
            for f in dom.security_findings
        ],
    })
    return base


@router.get("")
def list_domains(
    search: Optional[str] = Query(default=None),
    filter_type: str = Query(default="all"),
    task_id: Optional[int] = Query(default=None),
    sort_by: str = Query(default="id"),
    sort_dir: str = Query(default="desc"),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=5, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(Domain)

    if search and search.strip():
        q = f"%{search.strip()}%"
        query = query.filter((Domain.domain.ilike(q)) | (Domain.title.ilike(q)))

    if task_id is not None:
        query = query.filter(Domain.discovery_task_id == task_id)

    if filter_type == "wordpress":
        query = query.filter(Domain.wp_status == "WordPress")
    elif filter_type == "non_wordpress":
        query = query.filter(Domain.wp_status == "Non-WordPress")
    elif filter_type == "unknown":
        query = query.filter(Domain.wp_status.in_(["Unknown", "Pending"]))
    elif filter_type == "high_confidence":
        query = query.filter(Domain.detection_confidence == "High Confidence")
    elif filter_type == "failed":
        query = query.filter(Domain.wp_status == "Failed")
    elif filter_type == "https_enabled":
        query = query.filter(Domain.https_available.is_(True))
    elif filter_type == "https_disabled":
        query = query.filter(Domain.https_available.is_(False))
    elif filter_type == "security_findings":
        query = query.filter(Domain.security_findings_count > 0)

    total = query.count()

    sort_map = {
        "id": Domain.id,
        "domain": Domain.domain,
        "title": Domain.title,
        "wp_status": Domain.wp_status,
        "wp_version": Domain.wp_version,
        "http_status": Domain.http_status,
        "server_tech": Domain.server_tech,
        "security_risk": Domain.security_risk,
        "last_scanned_at": Domain.last_scanned_at,
    }
    sort_col = sort_map.get(sort_by, Domain.id)
    if sort_dir.lower() == "asc":
        query = query.order_by(sort_col.asc())
    else:
        query = query.order_by(sort_col.desc())

    offset = (page - 1) * page_size
    items = query.offset(offset).limit(page_size).all()

    return {
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": max(1, (total + page_size - 1) // page_size),
        "domains": [serialize_domain_summary(d) for d in items],
    }


@router.get("/{domain_id}")
def get_domain_detail(
    domain_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    dom = db.query(Domain).filter(Domain.id == domain_id).first()
    if not dom:
        raise HTTPException(status_code=404, detail="Domain not found.")
    if not dom.verification_token:
        dom.verification_token = f"1slabs-{secrets.token_hex(8)}"
        db.commit()
    return {"domain": serialize_domain_detail(dom)}


@router.delete("/{domain_id}")
def delete_domain(
    domain_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    dom = db.query(Domain).filter(Domain.id == domain_id).first()
    if not dom:
        raise HTTPException(status_code=404, detail="Domain not found.")
    name = dom.domain
    db.delete(dom)
    db.commit()
    return {"message": f"Domain '{name}' deleted."}


@router.post("/bulk-delete")
def bulk_delete_domains(
    payload: BulkDomainActionRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if not payload.domain_ids:
        return {"message": "No domains selected.", "deleted": 0}
    deleted = (
        db.query(Domain)
        .filter(Domain.id.in_(payload.domain_ids))
        .delete(synchronize_session=False)
    )
    db.commit()
    return {"message": f"Deleted {deleted} selected domain(s).", "deleted": deleted}


@router.post("/{domain_id}/scan")
async def scan_single_domain(
    domain_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    dom = db.query(Domain).filter(Domain.id == domain_id).first()
    if not dom:
        raise HTTPException(status_code=404, detail="Domain not found.")

    req_verify = (
        db.query(AppSetting)
        .filter(AppSetting.setting_key == "require_ownership_for_active_scan")
        .first()
    )
    if req_verify and req_verify.setting_value.lower() == "true" and not dom.ownership_verified:
        raise HTTPException(
            status_code=403,
            detail="Domain ownership verification is required by current settings before active re-analysis. Please verify ownership via DNS TXT or verification file first.",
        )

    await analyze_single_domain_in_db(db=db, domain_obj=dom, timeout_seconds=12, log_activity=True)
    db.refresh(dom)
    return {
        "message": f"Completed analysis for {dom.domain}.",
        "domain": serialize_domain_detail(dom),
    }


@router.post("/bulk-scan")
def bulk_scan_domains(
    payload: BulkDomainActionRequest,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if not payload.domain_ids:
        raise HTTPException(status_code=400, detail="No domain IDs provided for bulk scan.")

    domains = db.query(Domain).filter(Domain.id.in_(payload.domain_ids)).all()
    for d in domains:
        d.wp_status = "Pending"
    db.add(
        ActivityLog(
            event_type="discovery_started",
            title=f"Queued bulk re-analysis for {len(domains)} domains",
            details=", ".join(d.domain for d in domains[:6]),
            status="info",
        )
    )
    db.commit()

    launch_async_worker_in_background(
        run_bulk_scan_worker,
        domain_ids=[d.id for d in domains],
        task_id=None,
        request_delay_ms=300,
        timeout_seconds=12,
    )

    return {
        "message": f"Started background analysis for {len(domains)} domain(s).",
        "queued_count": len(domains),
    }


@router.post("/{domain_id}/verify-ownership")
async def verify_domain_ownership_endpoint(
    domain_id: int,
    payload: OwnershipVerificationRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    dom = db.query(Domain).filter(Domain.id == domain_id).first()
    if not dom:
        raise HTTPException(status_code=404, detail="Domain not found.")

    if not dom.verification_token:
        dom.verification_token = f"1slabs-{secrets.token_hex(8)}"
        db.commit()

    if payload.mode == "authorized_acknowledgement":
        dom.ownership_verified = True
        dom.verification_method = "Authorized Operator Attestation"
        auth = db.query(WebsiteAuthorization).filter(WebsiteAuthorization.domain_id == dom.id).first()
        if not auth:
            auth = WebsiteAuthorization(
                domain_id=dom.id,
                domain=dom.domain,
                owner_reference=current_user.full_name or current_user.username,
                verification_method="Admin Approval",
                verification_token=dom.verification_token,
                verification_status="Authorized by Client",
                verified_by_user_id=current_user.id,
                authorization_notes=payload.authorization_note,
            )
            db.add(auth)
        else:
            auth.verification_status = "Authorized by Client"
            auth.verification_method = "Admin Approval"
            auth.verified_by_user_id = current_user.id
        db.add(
            ActivityLog(
                event_type="website_analyzed",
                title=f"Authorization recorded for {dom.domain}",
                details=payload.authorization_note or "Authorized by workspace administrator",
                status="success",
            )
        )
        db.commit()
        return {
            "verified": True,
            "method": dom.verification_method,
            "message": f"Authorization attestation recorded for {dom.domain}.",
            "domain": serialize_domain_detail(dom),
        }

    result = await verify_domain_ownership_check(dom.domain, dom.verification_token)
    if result["verified"]:
        dom.ownership_verified = True
        dom.verification_method = result["method"]
        auth = db.query(WebsiteAuthorization).filter(WebsiteAuthorization.domain_id == dom.id).first()
        if not auth:
            db.add(
                WebsiteAuthorization(
                    domain_id=dom.id,
                    domain=dom.domain,
                    owner_reference=current_user.full_name or current_user.username,
                    verification_method=result["method"] or "DNS TXT",
                    verification_token=dom.verification_token,
                    verification_status="Verified Ownership",
                    verified_by_user_id=current_user.id,
                )
            )
        else:
            auth.verification_status = "Verified Ownership"
            auth.verification_method = result["method"] or auth.verification_method
            auth.verified_by_user_id = current_user.id
        db.commit()

    return {
        "verified": result["verified"],
        "method": result["method"],
        "message": result["message"],
        "domain": serialize_domain_detail(dom),
    }

