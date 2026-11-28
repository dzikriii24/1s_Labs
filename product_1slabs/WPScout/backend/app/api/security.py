import json
from typing import Dict, Any, List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.security import get_current_user
from app.database.session import get_db
from app.models.models import User, Domain, SecurityFinding
from app.services.security.evaluator import PUBLIC_VULNERABILITY_CATALOG, LATEST_WP_VERSION

router = APIRouter(prefix="/api", tags=["Security Insights"])


@router.get("/domains/{domain_id}/security")
def get_domain_security(
    domain_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    dom = db.query(Domain).filter(Domain.id == domain_id).first()
    if not dom:
        raise HTTPException(status_code=404, detail="Domain not found.")

    sec_headers = {}
    if dom.security_headers_json:
        try:
            sec_headers = json.loads(dom.security_headers_json)
        except Exception:
            pass

    return {
        "domain_id": dom.id,
        "domain": dom.domain,
        "https_available": dom.https_available,
        "https_enforced": dom.https_enforced,
        "wp_version": dom.wp_version,
        "overall_risk": dom.security_risk,
        "security_headers": sec_headers,
        "findings": [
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
                "evidence": f.evidence or f.description,
                "remediation": f.remediation,
                "reference_url": f.reference_url,
                "is_confirmed_match": f.is_confirmed_match,
                "detected_at": f.detected_at.isoformat() if f.detected_at else None,
            }
            for f in dom.security_findings
        ],
    }


@router.get("/security/overview")
def get_security_insights_overview(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    domains = db.query(Domain).all()
    findings_rows = (
        db.query(SecurityFinding, Domain)
        .join(Domain, SecurityFinding.domain_id == Domain.id)
        .order_by(SecurityFinding.id.desc())
        .all()
    )

    severity_counts = {
        "Critical": 0,
        "High": 0,
        "Medium": 0,
        "Low": 0,
        "Informational": 0,
        "Unknown": 0,
    }

    findings_list: List[Dict[str, Any]] = []
    cve_matches_count = 0

    for finding, dom in findings_rows:
        sev = finding.severity if finding.severity in severity_counts else "Informational"
        severity_counts[sev] += 1
        if finding.cve_id:
            cve_matches_count += 1
        findings_list.append({
            "id": finding.id,
            "domain_id": dom.id,
            "domain": dom.domain,
            "finding_type": finding.finding_type,
            "title": finding.title,
            "cve_id": finding.cve_id,
            "affected_component": finding.affected_component,
            "detected_version": finding.detected_version,
            "affected_version_range": finding.affected_version_range,
            "severity": finding.severity,
            "description": finding.description,
            "evidence": finding.evidence or finding.description,
            "remediation": finding.remediation,
            "reference_url": finding.reference_url,
            "is_confirmed_match": finding.is_confirmed_match,
            "detected_at": finding.detected_at.isoformat() if finding.detected_at else None,
        })

    https_enabled_count = sum(1 for d in domains if d.https_available)
    https_disabled_count = sum(1 for d in domains if not d.https_available and d.last_scanned_at)
    wp_version_exposed_count = sum(1 for d in domains if d.wp_status == "WordPress" and d.wp_version)
    outdated_wp_count = sum(
        1
        for d in domains
        if d.wp_status == "WordPress"
        and d.wp_version
        and not d.wp_version.startswith(("6.6", "6.7"))
    )

    return {
        "latest_wp_reference": LATEST_WP_VERSION,
        "total_findings": len(findings_list),
        "cve_matches_count": cve_matches_count,
        "severity_counts": severity_counts,
        "posture_metrics": {
            "https_enabled_domains": https_enabled_count,
            "https_disabled_domains": https_disabled_count,
            "wp_version_exposed_domains": wp_version_exposed_count,
            "outdated_wp_domains": outdated_wp_count,
        },
        "findings": findings_list,
        "advisory_catalog_size": len(PUBLIC_VULNERABILITY_CATALOG),
    }

