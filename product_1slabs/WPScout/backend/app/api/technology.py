import json
from typing import Dict, Any, List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.security import get_current_user
from app.database.session import get_db
from app.models.models import User, Domain, DomainTechnology

router = APIRouter(prefix="/api", tags=["Technology Intelligence"])


@router.get("/domains/{domain_id}/technologies")
def get_domain_technologies(
    domain_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    dom = db.query(Domain).filter(Domain.id == domain_id).first()
    if not dom:
        raise HTTPException(status_code=404, detail="Domain not found.")

    return {
        "domain_id": dom.id,
        "domain": dom.domain,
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
    }


@router.get("/technologies/overview")
def get_technology_intelligence_overview(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    rows = (
        db.query(DomainTechnology, Domain)
        .join(Domain, DomainTechnology.domain_id == Domain.id)
        .order_by(DomainTechnology.detected_at.desc())
        .all()
    )

    categories = [
        "CMS",
        "Server",
        "Programming Languages",
        "Frameworks and Libraries",
        "WordPress Components",
    ]
    grouped: Dict[str, Dict[str, Dict[str, Any]]] = {cat: {} for cat in categories}
    all_detections: List[Dict[str, Any]] = []

    for tech, dom in rows:
        cat = tech.category if tech.category in grouped else "Frameworks and Libraries"
        all_detections.append({
            "id": tech.id,
            "domain_id": dom.id,
            "domain": dom.domain,
            "name": tech.name,
            "category": cat,
            "version": tech.version,
            "confidence": tech.confidence,
            "is_confirmed": tech.is_confirmed,
            "evidence": tech.evidence,
            "detected_at": tech.detected_at.isoformat() if tech.detected_at else None,
        })

        agg_key = tech.name
        if agg_key not in grouped[cat]:
            grouped[cat][agg_key] = {
                "name": tech.name,
                "category": cat,
                "versions_seen": set(),
                "confidence": tech.confidence,
                "is_confirmed": tech.is_confirmed,
                "sample_evidence": tech.evidence,
                "domains_count": 0,
                "domains": [],
                "last_detected_at": tech.detected_at.isoformat() if tech.detected_at else None,
            }
        entry = grouped[cat][agg_key]
        if tech.version:
            entry["versions_seen"].add(tech.version)
        if tech.is_confirmed:
            entry["is_confirmed"] = True
        if dom.domain not in [d["domain"] for d in entry["domains"]]:
            entry["domains_count"] += 1
            entry["domains"].append({
                "id": dom.id,
                "domain": dom.domain,
                "version": tech.version,
                "is_confirmed": tech.is_confirmed,
                "evidence": tech.evidence,
            })

    categorized_summary = {}
    for cat in categories:
        items = list(grouped[cat].values())
        for it in items:
            it["versions_seen"] = sorted(list(it["versions_seen"]))
        items.sort(key=lambda x: x["domains_count"], reverse=True)
        categorized_summary[cat] = items

    return {
        "total_detections": len(all_detections),
        "categorized": categorized_summary,
        "detections": all_detections,
    }

