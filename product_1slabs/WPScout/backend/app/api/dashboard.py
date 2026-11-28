from datetime import datetime, timedelta
from typing import Dict, Any, List
from fastapi import APIRouter, Depends, Query
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.core.security import get_current_user
from app.database.session import get_db
from app.models.models import (
    User,
    Domain,
    DomainTechnology,
    SecurityFinding,
    ActivityLog,
)

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])


@router.get("/statistics")
def get_dashboard_statistics(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    total_domains = db.query(func.count(Domain.id)).scalar() or 0
    wordpress_count = (
        db.query(func.count(Domain.id)).filter(Domain.wp_status == "WordPress").scalar() or 0
    )
    non_wordpress_count = (
        db.query(func.count(Domain.id)).filter(Domain.wp_status == "Non-WordPress").scalar() or 0
    )
    pending_count = (
        db.query(func.count(Domain.id)).filter(Domain.wp_status == "Pending").scalar() or 0
    )
    successfully_analyzed = (
        db.query(func.count(Domain.id))
        .filter(Domain.wp_status.in_(["WordPress", "Non-WordPress", "Unknown"]))
        .filter(Domain.last_scanned_at.isnot(None))
        .scalar()
        or 0
    )
    security_findings_count = db.query(func.count(SecurityFinding.id)).scalar() or 0

    # Technology distribution calculated directly from database
    tech_counts: Dict[str, int] = {
        "WordPress": wordpress_count,
        "PHP": 0,
        "Nginx": 0,
        "Apache": 0,
        "LiteSpeed": 0,
        "Cloudflare": 0,
        "Other": 0,
    }

    tech_rows = (
        db.query(DomainTechnology.name, func.count(func.distinct(DomainTechnology.domain_id)))
        .group_by(DomainTechnology.name)
        .all()
    )
    for t_name, cnt in tech_rows:
        low = t_name.lower()
        if low == "wordpress" or low == "wordpress core":
            continue
        elif low == "php":
            tech_counts["PHP"] += cnt
        elif "nginx" in low:
            tech_counts["Nginx"] += cnt
        elif "apache" in low:
            tech_counts["Apache"] += cnt
        elif "litespeed" in low:
            tech_counts["LiteSpeed"] += cnt
        elif "cloudflare" in low:
            tech_counts["Cloudflare"] += cnt
        else:
            tech_counts["Other"] += cnt

    tech_distribution = [
        {"name": k, "count": v} for k, v in tech_counts.items()
    ]

    return {
        "total_domains": total_domains,
        "wordpress_websites": wordpress_count,
        "non_wordpress_websites": non_wordpress_count,
        "pending_analysis": pending_count,
        "successfully_analyzed": successfully_analyzed,
        "potential_security_findings": security_findings_count,
        "technology_distribution": tech_distribution,
    }


@router.get("/activity")
def get_discovery_activity(
    days: int = Query(default=7, ge=7, le=90),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    now = datetime.utcnow()
    start_date = (now - timedelta(days=days - 1)).date()

    domains = (
        db.query(Domain)
        .filter(Domain.created_at >= datetime.combine(start_date, datetime.min.time()))
        .all()
    )

    buckets: Dict[str, Dict[str, Any]] = {}
    for i in range(days):
        d = start_date + timedelta(days=i)
        key = d.strftime("%Y-%m-%d")
        buckets[key] = {
            "date": d.strftime("%b %d"),
            "full_date": key,
            "discovered": 0,
            "wordpress": 0,
            "non_wordpress": 0,
        }

    for dom in domains:
        dt = (dom.created_at or now).date().strftime("%Y-%m-%d")
        if dt in buckets:
            buckets[dt]["discovered"] += 1
            if dom.wp_status == "WordPress":
                buckets[dt]["wordpress"] += 1
            elif dom.wp_status == "Non-WordPress":
                buckets[dt]["non_wordpress"] += 1

    return {
        "days": days,
        "series": list(buckets.values()),
    }


@router.get("/recent")
def get_dashboard_recent(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    recent_domains = (
        db.query(Domain)
        .order_by(Domain.created_at.desc(), Domain.id.desc())
        .limit(8)
        .all()
    )
    recent_logs = (
        db.query(ActivityLog)
        .order_by(ActivityLog.created_at.desc(), ActivityLog.id.desc())
        .limit(10)
        .all()
    )

    return {
        "recent_discoveries": [
            {
                "id": d.id,
                "domain": d.domain,
                "title": d.title,
                "wp_status": d.wp_status,
                "detection_confidence": d.detection_confidence,
                "wp_version": d.wp_version,
                "http_status": d.http_status,
                "server_tech": d.server_tech or "Unknown",
                "security_risk": d.security_risk,
                "last_scanned_at": d.last_scanned_at.isoformat() if d.last_scanned_at else None,
            }
            for d in recent_domains
        ],
        "recent_activities": [
            {
                "id": log.id,
                "event_type": log.event_type,
                "title": log.title,
                "details": log.details,
                "status": log.status,
                "created_at": log.created_at.isoformat() if log.created_at else None,
            }
            for log in recent_logs
        ],
    }

