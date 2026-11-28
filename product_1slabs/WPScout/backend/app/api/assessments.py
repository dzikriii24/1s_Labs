import json
from datetime import datetime
from typing import Any, Dict, List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.core.rate_limit import rate_limit
from app.core.safety import validate_safe_url
from app.core.security import get_current_user, require_roles
from app.database.session import get_db
from app.models.models import (
    AccessAuditLog,
    ActivityLog,
    AssessmentRun,
    BacklinkCampaign,
    BacklinkMonitor,
    Domain,
    PublicationJob,
    SandboxEnvironment,
    SecurityFinding,
    User,
    ValidationRun,
    WebsiteAuthorization,
    WebsiteConnection,
)
from app.schemas.schemas import (
    AssessmentRunCreateRequest,
    FindingStatusUpdateRequest,
    SandboxConfigUpdateRequest,
    SandboxResetRequest,
    ValidationRunExecuteRequest,
)
from app.services.access.audit_logger import check_website_authorization, record_access_audit
from app.services.security.validation_lab import (
    DEFAULT_SANDBOX_FLAGS,
    VALIDATION_TEST_CATALOG,
    ensure_default_sandbox,
    execute_sandbox_validation_suite,
    push_sandbox_control_to_wp,
    serialize_sandbox_public,
)
from app.services.security.vulnerability_scanner import (
    ALL_SCANNER_MODULES,
    run_vulnerability_assessment_worker,
)
from app.workers.task_runner import launch_async_worker_in_background

router = APIRouter(tags=["Vulnerability Assessment & Validation Lab"])


def _serialize_assessment_run(run: AssessmentRun, domain_name: Optional[str] = None) -> Dict[str, Any]:
    checks: List[str] = []
    if run.checks_executed_json:
        try:
            checks = json.loads(run.checks_executed_json)
        except Exception:
            checks = []
    return {
        "id": run.id,
        "domain_id": run.domain_id,
        "domain": domain_name,
        "triggered_by_user_id": run.triggered_by_user_id,
        "scan_mode": run.scan_mode,
        "status": run.status,
        "progress_pct": run.progress_pct,
        "current_step": run.current_step,
        "checks_executed": checks,
        "total_findings": run.total_findings,
        "critical_count": run.critical_count,
        "high_count": run.high_count,
        "medium_count": run.medium_count,
        "low_count": run.low_count,
        "info_count": run.info_count,
        "overall_risk": run.overall_risk,
        "wp_version_snapshot": run.wp_version_snapshot,
        "server_info_snapshot": run.server_info_snapshot,
        "error_message": run.error_message,
        "started_at": run.started_at.isoformat() if run.started_at else None,
        "completed_at": run.completed_at.isoformat() if run.completed_at else None,
        "created_at": run.created_at.isoformat() if run.created_at else None,
    }


def _serialize_validation_run(v: ValidationRun, domain_name: Optional[str] = None) -> Dict[str, Any]:
    ev: Dict[str, Any] = {}
    if v.technical_evidence_json:
        try:
            ev = json.loads(v.technical_evidence_json)
        except Exception:
            ev = {}
    return {
        "id": v.id,
        "sandbox_id": v.sandbox_id,
        "domain_id": v.domain_id,
        "domain": domain_name,
        "security_finding_id": v.security_finding_id,
        "test_case_key": v.test_case_key,
        "test_case_name": v.test_case_name,
        "category": v.category,
        "tested_role": v.tested_role,
        "status": v.status,
        "exploitable": v.exploitable,
        "severity": v.severity,
        "impact_summary": v.impact_summary,
        "technical_evidence": ev,
        "remediation_verified": v.remediation_verified,
        "executed_at": v.executed_at.isoformat() if v.executed_at else None,
    }


def _compute_workflow_stage(
    db: Session,
    dom: Domain,
) -> Dict[str, Any]:
    is_auth, auth_obj, auth_status, _ = check_website_authorization(db, dom.id)
    latest_assessment = (
        db.query(AssessmentRun)
        .filter(AssessmentRun.domain_id == dom.id)
        .order_by(AssessmentRun.id.desc())
        .first()
    )
    latest_validation = (
        db.query(ValidationRun)
        .filter(ValidationRun.domain_id == dom.id)
        .order_by(ValidationRun.id.desc())
        .first()
    )
    verified_conn = (
        db.query(WebsiteConnection)
        .filter(
            WebsiteConnection.domain_id == dom.id,
            WebsiteConnection.connection_status == "Verified",
        )
        .first()
    )
    campaigns_count = db.query(BacklinkCampaign).filter(BacklinkCampaign.domain_id == dom.id).count()
    pub_jobs = db.query(PublicationJob).filter(PublicationJob.domain_id == dom.id).count()
    monitors_count = db.query(BacklinkMonitor).filter(BacklinkMonitor.domain_id == dom.id).count()

    current_stage = "Discovery"
    if monitors_count > 0:
        current_stage = "Monitoring"
    elif pub_jobs > 0:
        current_stage = "Publishing"
    elif campaigns_count > 0 or verified_conn:
        current_stage = "Campaign"
    elif is_auth:
        current_stage = "Authorization"
    elif latest_validation:
        current_stage = "Validation"
    elif latest_assessment or (dom.last_scanned_at is not None):
        current_stage = "Assessment"

    return {
        "domain_id": dom.id,
        "domain": dom.domain,
        "current_stage": current_stage,
        "stages": {
            "discovery": {"done": dom.wp_status != "Pending", "status": dom.wp_status},
            "assessment": {
                "done": bool(latest_assessment and latest_assessment.status == "completed"),
                "last_run_at": latest_assessment.completed_at.isoformat() if latest_assessment and latest_assessment.completed_at else (dom.last_scanned_at.isoformat() if dom.last_scanned_at else None),
                "findings_count": dom.security_findings_count,
                "risk": dom.security_risk,
            },
            "validation": {
                "done": latest_validation is not None,
                "last_status": latest_validation.status if latest_validation else None,
            },
            "authorization": {
                "done": is_auth,
                "status": auth_status,
                "expires_at": auth_obj.expires_at.isoformat() if auth_obj and auth_obj.expires_at else None,
            },
            "campaign": {
                "done": campaigns_count > 0,
                "connected": verified_conn is not None,
                "campaigns_count": campaigns_count,
            },
            "publishing": {
                "done": pub_jobs > 0,
                "jobs_count": pub_jobs,
            },
            "monitoring": {
                "done": monitors_count > 0,
                "monitors_count": monitors_count,
            },
        },
    }


@router.get("/api/assessments/overview")
def get_assessment_overview(
    severity: Optional[str] = Query(default=None),
    domain_id: Optional[int] = Query(default=None),
    status: Optional[str] = Query(default=None),
    date_from: Optional[str] = Query(default=None),
    date_to: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    domains = db.query(Domain).all()
    domain_map = {d.id: d.domain for d in domains}

    scanned_count = sum(1 for d in domains if d.last_scanned_at is not None)
    all_findings = (
        db.query(SecurityFinding, Domain)
        .join(Domain, SecurityFinding.domain_id == Domain.id)
        .order_by(SecurityFinding.id.desc())
        .all()
    )

    risk_dist = {"Critical": 0, "High": 0, "Medium": 0, "Low": 0, "Informational": 0}
    filtered_findings: List[Dict[str, Any]] = []

    dt_from = None
    dt_to = None
    if date_from:
        try:
            dt_from = datetime.strptime(date_from[:10], "%Y-%m-%d")
        except Exception:
            pass
    if date_to:
        try:
            dt_to = datetime.strptime(date_to[:10], "%Y-%m-%d").replace(hour=23, minute=59, second=59)
        except Exception:
            pass

    for f, dom in all_findings:
        sev = f.severity if f.severity in risk_dist else "Informational"
        risk_dist[sev] += 1

        if severity and severity != "All" and sev != severity:
            continue
        if domain_id and f.domain_id != domain_id:
            continue
        if status and status != "All" and (f.finding_status or "Open") != status:
            continue
        if dt_from and f.detected_at and f.detected_at < dt_from:
            continue
        if dt_to and f.detected_at and f.detected_at > dt_to:
            continue

        filtered_findings.append({
            "id": f.id,
            "domain_id": dom.id,
            "domain": dom.domain,
            "assessment_run_id": f.assessment_run_id,
            "finding_type": f.finding_type,
            "title": f.title,
            "cve_id": f.cve_id,
            "affected_component": f.affected_component,
            "detected_version": f.detected_version,
            "affected_version_range": f.affected_version_range,
            "severity": sev,
            "description": f.description,
            "potential_impact": f.potential_impact,
            "evidence": f.evidence or f.description,
            "remediation": f.remediation,
            "reference_url": f.reference_url,
            "finding_status": f.finding_status or "Open",
            "is_confirmed_match": f.is_confirmed_match,
            "detected_at": f.detected_at.isoformat() if f.detected_at else None,
        })

    val_runs = db.query(ValidationRun).order_by(ValidationRun.executed_at.desc()).all()
    successful_validations = sum(1 for v in val_runs if v.status in ("Validated", "Mitigated"))
    failed_validations = sum(1 for v in val_runs if v.status in ("Failed", "Error"))

    recent_runs = db.query(AssessmentRun).order_by(AssessmentRun.created_at.desc(), AssessmentRun.id.desc()).limit(20).all()

    return {
        "statistics": {
            "total_scanned_websites": scanned_count,
            "total_vulnerabilities": len(all_findings),
            "critical_vulnerabilities": risk_dist["Critical"],
            "high_vulnerabilities": risk_dist["High"],
            "successful_validations": successful_validations,
            "failed_validations": failed_validations,
        },
        "risk_distribution": [{"name": k, "count": v} for k, v in risk_dist.items()],
        "findings": filtered_findings,
        "recent_assessment_activity": [
            _serialize_assessment_run(r, domain_map.get(r.domain_id)) for r in recent_runs
        ],
        "recent_validations": [
            _serialize_validation_run(v, domain_map.get(v.domain_id)) for v in val_runs[:10]
        ],
    }


@router.get("/api/assessments/targets")
def list_assessment_targets(
    search: Optional[str] = Query(default=None),
    auth_only: bool = Query(default=False),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    q = db.query(Domain)
    if search and search.strip():
        like = f"%{search.strip()}%"
        q = q.filter((Domain.domain.ilike(like)) | (Domain.title.ilike(like)))
    domains = q.order_by(Domain.id.desc()).all()

    targets = []
    for dom in domains:
        is_auth, auth_obj, auth_status, _ = check_website_authorization(db, dom.id)
        if auth_only and not is_auth:
            continue
        plugins = []
        if dom.plugins_json:
            try:
                plugins = json.loads(dom.plugins_json)
            except Exception:
                plugins = []
        last_run = (
            db.query(AssessmentRun)
            .filter(AssessmentRun.domain_id == dom.id)
            .order_by(AssessmentRun.id.desc())
            .first()
        )
        run_count = db.query(AssessmentRun).filter(AssessmentRun.domain_id == dom.id).count()
        workflow = _compute_workflow_stage(db, dom)

        targets.append({
            "domain_id": dom.id,
            "domain": dom.domain,
            "website_url": dom.final_url or f"{'https' if dom.https_available else 'http'}://{dom.domain}",
            "wp_status": dom.wp_status,
            "wp_version": dom.wp_version,
            "server_info": dom.server_tech,
            "php_version": dom.php_version,
            "theme_name": dom.theme_name,
            "theme_version": dom.theme_version,
            "plugins": plugins,
            "authorization_status": auth_status,
            "is_authorized": is_auth,
            "authorization_expires_at": auth_obj.expires_at.isoformat() if auth_obj and auth_obj.expires_at else None,
            "security_risk": dom.security_risk,
            "security_findings_count": dom.security_findings_count,
            "assessment_history_count": run_count,
            "last_assessment_run": _serialize_assessment_run(last_run, dom.domain) if last_run else None,
            "last_scanned_at": dom.last_scanned_at.isoformat() if dom.last_scanned_at else None,
            "workflow_stage": workflow["current_stage"],
        })

    return {"targets": targets, "scanner_modules": ALL_SCANNER_MODULES}


@router.post("/api/assessments/run")
def start_vulnerability_assessment(
    payload: AssessmentRunCreateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("Administrator", "Security Analyst")),
    _rl: User = Depends(rate_limit("vuln_assess", max_requests=15, window_seconds=60)),
):
    dom = db.query(Domain).filter(Domain.id == payload.domain_id).first()
    if not dom:
        raise HTTPException(status_code=404, detail="Target website not found.")

    is_auth, _, auth_status, reason = check_website_authorization(db, dom.id)
    if not is_auth:
        record_access_audit(
            db=db,
            user_id=current_user.id,
            domain_id=dom.id,
            action="vulnerability_assessment_denied",
            result="Denied",
            metadata={"domain": dom.domain, "auth_status": auth_status, "reason": reason},
        )
        db.commit()
        raise HTTPException(
            status_code=403,
            detail=f"Authorization required before security assessment ({auth_status}): {reason}",
        )

    if not payload.confirm_authorized:
        raise HTTPException(
            status_code=400,
            detail="Explicit authorization confirmation (confirm_authorized=true) is required to start assessment.",
        )

    run = AssessmentRun(
        domain_id=dom.id,
        triggered_by_user_id=current_user.id,
        scan_mode=payload.scan_mode,
        status="queued",
        progress_pct=5,
        current_step="Queued authorized vulnerability scan",
        checks_executed_json=json.dumps(ALL_SCANNER_MODULES),
        wp_version_snapshot=dom.wp_version,
        server_info_snapshot=dom.server_tech,
        created_at=datetime.utcnow(),
    )
    db.add(run)
    record_access_audit(
        db=db,
        user_id=current_user.id,
        domain_id=dom.id,
        action="vulnerability_assessment_started",
        result="Success",
        metadata={"domain": dom.domain, "scan_mode": payload.scan_mode},
    )
    db.commit()
    db.refresh(run)

    launch_async_worker_in_background(
        run_vulnerability_assessment_worker,
        run_id=run.id,
        domain_id=dom.id,
        timeout_seconds=payload.timeout_seconds,
        retry_attempts=payload.retry_attempts,
    )

    return {
        "message": f"Vulnerability assessment queued for authorized website {dom.domain}.",
        "assessment_run": _serialize_assessment_run(run, dom.domain),
    }


@router.get("/api/assessments/runs")
def list_assessment_runs(
    domain_id: Optional[int] = Query(default=None),
    status: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    q = db.query(AssessmentRun)
    if domain_id is not None:
        q = q.filter(AssessmentRun.domain_id == domain_id)
    if status and status != "all":
        q = q.filter(AssessmentRun.status == status)
    runs = q.order_by(AssessmentRun.id.desc()).limit(200).all()
    domain_map = {d.id: d.domain for d in db.query(Domain.id, Domain.domain).all()}
    return {"runs": [_serialize_assessment_run(r, domain_map.get(r.domain_id)) for r in runs]}


@router.get("/api/assessments/runs/{run_id}")
def get_assessment_run_detail(
    run_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    run = db.query(AssessmentRun).filter(AssessmentRun.id == run_id).first()
    if not run:
        raise HTTPException(status_code=404, detail="Assessment run not found.")
    dom = db.query(Domain).filter(Domain.id == run.domain_id).first()
    findings = (
        db.query(SecurityFinding)
        .filter(SecurityFinding.domain_id == run.domain_id)
        .order_by(SecurityFinding.id.desc())
        .all()
    )
    return {
        "assessment_run": _serialize_assessment_run(run, dom.domain if dom else None),
        "findings": [
            {
                "id": f.id,
                "domain_id": f.domain_id,
                "title": f.title,
                "cve_id": f.cve_id,
                "severity": f.severity,
                "affected_component": f.affected_component,
                "description": f.description,
                "potential_impact": f.potential_impact,
                "evidence": f.evidence,
                "remediation": f.remediation,
                "finding_status": f.finding_status or "Open",
                "detected_at": f.detected_at.isoformat() if f.detected_at else None,
            }
            for f in findings
        ],
    }


@router.put("/api/assessments/findings/{finding_id}/status")
def update_finding_status(
    finding_id: int,
    payload: FindingStatusUpdateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("Administrator", "Security Analyst")),
):
    allowed = {"Open", "Validated", "Mitigated", "Accepted Risk"}
    if payload.finding_status not in allowed:
        raise HTTPException(status_code=400, detail=f"Invalid finding_status. Allowed: {', '.join(sorted(allowed))}")
    finding = db.query(SecurityFinding).filter(SecurityFinding.id == finding_id).first()
    if not finding:
        raise HTTPException(status_code=404, detail="Security finding not found.")
    finding.finding_status = payload.finding_status
    record_access_audit(
        db=db,
        user_id=current_user.id,
        domain_id=finding.domain_id,
        action="finding_status_updated",
        result="Success",
        metadata={"finding_id": finding.id, "title": finding.title, "new_status": payload.finding_status},
    )
    db.commit()
    return {"message": f"Finding updated to '{payload.finding_status}'.", "finding_status": finding.finding_status}


@router.get("/api/assessments/workflow/{domain_id}")
def get_domain_unified_workflow(
    domain_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    dom = db.query(Domain).filter(Domain.id == domain_id).first()
    if not dom:
        raise HTTPException(status_code=404, detail="Domain not found.")
    return _compute_workflow_stage(db, dom)


# =============================================================================
# EXPLOIT VALIDATION LAB & ISOLATED WORDPRESS SANDBOX
# =============================================================================

@router.get("/api/lab/sandbox")
def get_sandbox_lab_state(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    sb = ensure_default_sandbox(db)
    runs = db.query(ValidationRun).order_by(ValidationRun.executed_at.desc(), ValidationRun.id.desc()).limit(100).all()
    domain_map = {d.id: d.domain for d in db.query(Domain.id, Domain.domain).all()}
    return {
        "sandbox": serialize_sandbox_public(sb),
        "test_catalog": VALIDATION_TEST_CATALOG,
        "validation_runs": [_serialize_validation_run(r, domain_map.get(r.domain_id)) for r in runs],
    }


@router.put("/api/lab/sandbox")
async def update_sandbox_configuration(
    payload: SandboxConfigUpdateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("Administrator", "Security Analyst")),
):
    sb = ensure_default_sandbox(db)
    if payload.name and payload.name.strip():
        sb.name = payload.name.strip()
    if payload.sandbox_url and payload.sandbox_url.strip():
        ok, reason = validate_safe_url(payload.sandbox_url.strip())
        if not ok:
            raise HTTPException(status_code=400, detail=f"Sandbox URL blocked by SSRF Guard: {reason}")
        sb.sandbox_url = payload.sandbox_url.strip().rstrip("/")

    flags = dict(DEFAULT_SANDBOX_FLAGS)
    if sb.config_flags_json:
        try:
            flags.update(json.loads(sb.config_flags_json))
        except Exception:
            pass
    for key in ("allow_rest_users", "allow_xmlrpc", "expose_readme", "enforce_security_headers"):
        val = getattr(payload, key)
        if val is not None:
            flags[key] = bool(val)
    sb.config_flags_json = json.dumps(flags)
    sb.updated_at = datetime.utcnow()

    sync_res = await push_sandbox_control_to_wp(sb, "update_flags", flags)
    record_access_audit(
        db=db,
        user_id=current_user.id,
        domain_id=None,
        action="sandbox_config_updated",
        result="Success" if sync_res.get("ok") else "Partial",
        metadata={"flags": flags, "wp_sync": sync_res.get("ok")},
    )
    db.commit()
    db.refresh(sb)
    return {
        "message": "Sandbox configuration updated.",
        "wp_control_sync": sync_res,
        "sandbox": serialize_sandbox_public(sb),
    }


@router.post("/api/lab/sandbox/reset")
async def reset_sandbox_environment(
    payload: SandboxResetRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("Administrator", "Security Analyst")),
):
    if not payload.confirm_reset:
        raise HTTPException(status_code=400, detail="Explicit reset confirmation (confirm_reset=true) is required.")
    sb = ensure_default_sandbox(db)
    sb.status = "Active"
    sb.config_flags_json = json.dumps(DEFAULT_SANDBOX_FLAGS)
    now = datetime.utcnow()
    sb.last_reset_at = now
    sb.updated_at = now

    reset_res = await push_sandbox_control_to_wp(sb, "reset", DEFAULT_SANDBOX_FLAGS)
    db.query(ValidationRun).filter(ValidationRun.sandbox_id == sb.id).delete()
    record_access_audit(
        db=db,
        user_id=current_user.id,
        domain_id=None,
        action="sandbox_reset",
        result="Success",
        metadata={"sandbox_url": sb.sandbox_url, "wp_control_ok": reset_res.get("ok")},
    )
    db.add(
        ActivityLog(
            event_type="sandbox_reset",
            title=f"Isolated WordPress Sandbox reset by {current_user.username}",
            details=f"Target: {sb.sandbox_url}",
            status="info",
            created_at=now,
        )
    )
    db.commit()
    db.refresh(sb)
    return {
        "message": "Sandbox reset to clean baseline state.",
        "wp_control_sync": reset_res,
        "sandbox": serialize_sandbox_public(sb),
    }


@router.post("/api/lab/validations/run")
async def run_sandbox_validations(
    payload: ValidationRunExecuteRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("Administrator", "Security Analyst")),
    _rl: User = Depends(rate_limit("lab_validate", max_requests=15, window_seconds=60)),
):
    sb = ensure_default_sandbox(db)
    if payload.domain_id is not None:
        is_auth, _, auth_status, reason = check_website_authorization(db, payload.domain_id)
        if not is_auth:
            raise HTTPException(
                status_code=403,
                detail=f"Cannot link validation run to unauthorized website ({auth_status}): {reason}",
            )

    try:
        runs = await execute_sandbox_validation_suite(
            db=db,
            sb=sb,
            user_id=current_user.id,
            test_case_keys=payload.test_case_keys,
            domain_id=payload.domain_id,
            security_finding_id=payload.security_finding_id,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))

    domain_map = {d.id: d.domain for d in db.query(Domain.id, Domain.domain).all()}
    return {
        "message": f"Executed {len(runs)} validation test(s) against isolated WordPress sandbox.",
        "validation_runs": [_serialize_validation_run(r, domain_map.get(r.domain_id)) for r in runs],
    }

