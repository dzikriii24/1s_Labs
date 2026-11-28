import json
from datetime import datetime
from typing import Optional
from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.core.security import get_current_user
from app.database.session import get_db
from app.models.models import User, DiscoveryTask, Domain, ActivityLog, AccessAuditLog
from app.api.discovery import serialize_task
from app.api.domains import serialize_domain_summary
from app.workers.task_runner import (
    run_discovery_task_worker,
    run_bulk_scan_worker,
    launch_async_worker_in_background,
)

router = APIRouter(prefix="/api/history", tags=["Search History"])


@router.get("")
def list_search_history(
    status_filter: Optional[str] = Query(default=None),
    date_filter: Optional[str] = Query(default=None),
    search: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(DiscoveryTask)

    if status_filter and status_filter != "all":
        query = query.filter(DiscoveryTask.status == status_filter)

    if search and search.strip():
        q = f"%{search.strip()}%"
        query = query.filter(
            (DiscoveryTask.name.ilike(q))
            | (DiscoveryTask.keyword.ilike(q))
            | (DiscoveryTask.query_string.ilike(q))
        )

    tasks = query.order_by(DiscoveryTask.created_at.desc(), DiscoveryTask.id.desc()).all()

    results = []
    for t in tasks:
        if date_filter and t.created_at:
            if not t.created_at.strftime("%Y-%m-%d").startswith(date_filter):
                continue
        results.append(serialize_task(t))

    return {"history": results}


@router.get("/{history_id}")
def get_history_detail(
    history_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    task = db.query(DiscoveryTask).filter(DiscoveryTask.id == history_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Search history record not found.")

    domains = (
        db.query(Domain)
        .filter(Domain.discovery_task_id == task.id)
        .order_by(Domain.id.desc())
        .all()
    )

    return {
        "task": serialize_task(task),
        "domains": [serialize_domain_summary(d) for d in domains],
    }


@router.post("/{history_id}/rerun")
def rerun_search_history(
    history_id: int,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    task = db.query(DiscoveryTask).filter(DiscoveryTask.id == history_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Search history record not found.")

    task.status = "running"
    task.domains_analyzed = 0
    task.failed_count = 0
    task.error_message = None
    task.completed_at = None

    db.add(
        ActivityLog(
            event_type="discovery_started",
            title=f"Re-running search: {task.name}",
            details=f"Query: {task.query_string} | Provider: {task.provider}",
            status="info",
        )
    )
    db.commit()

    if task.method == "import":
        domains = db.query(Domain).filter(Domain.discovery_task_id == task.id).all()
        launch_async_worker_in_background(
            run_bulk_scan_worker,
            domain_ids=[d.id for d in domains],
            task_id=task.id,
            request_delay_ms=300,
            timeout_seconds=12,
        )
    else:
        cfg = {}
        if task.config_json:
            try:
                cfg = json.loads(task.config_json)
            except Exception:
                pass
        launch_async_worker_in_background(
            run_discovery_task_worker,
            task_id=task.id,
            max_domains=int(cfg.get("max_domains", 25)),
            max_results=int(cfg.get("max_results", 50)),
            request_delay_ms=int(cfg.get("request_delay_ms", 400)),
            timeout_seconds=int(cfg.get("timeout_seconds", 12)),
            auto_analyze=True,
        )

    return {
        "message": f"Re-started search task '{task.name}'.",
        "task": serialize_task(task),
    }


@router.delete("/{history_id}")
def delete_search_history(
    history_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    task = db.query(DiscoveryTask).filter(DiscoveryTask.id == history_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Search history record not found.")
    name = task.name
    db.delete(task)
    db.commit()
    return {"message": f"Deleted history record '{name}'."}


activity_router = APIRouter(prefix="/api/activity-logs", tags=["Activity Logs"])


@activity_router.get("")
def list_unified_activity_logs(
    module: Optional[str] = Query(default="all"),
    status_filter: Optional[str] = Query(default="all"),
    domain_id: Optional[int] = Query(default=None),
    search: Optional[str] = Query(default=None),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=50, ge=10, le=200),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    domain_lookup = {d.id: d.domain for d in db.query(Domain.id, Domain.domain).all()}
    user_lookup = {u.id: u.username for u in db.query(User.id, User.username).all()}

    items = []

    if domain_id is None:
        for log in db.query(ActivityLog).order_by(ActivityLog.created_at.desc(), ActivityLog.id.desc()).limit(250).all():
            mod = "discovery"
            ev = (log.event_type or "").lower()
            if "assessment" in ev or "sandbox" in ev or "validation" in ev:
                mod = "security"
            elif "backlink" in ev or "publish" in ev:
                mod = "backlinks"
            elif "settings" in ev or "rbac" in ev or "export" in ev:
                mod = "system"
            items.append({
                "id": f"act-{log.id}",
                "source": "ActivityLog",
                "module": mod,
                "action": log.event_type,
                "title": log.title,
                "details": log.details,
                "actor": "system",
                "domain_id": None,
                "domain": None,
                "status": log.status,
                "created_at": log.created_at.isoformat() if log.created_at else None,
            })

    audit_q = db.query(AccessAuditLog)
    if domain_id is not None:
        audit_q = audit_q.filter(AccessAuditLog.domain_id == domain_id)
    for al in audit_q.order_by(AccessAuditLog.created_at.desc(), AccessAuditLog.id.desc()).limit(250).all():
        act = (al.action or "").lower()
        mod = "access"
        if "assessment" in act or "finding" in act or "sandbox" in act or "validation" in act:
            mod = "security"
        elif "backlink" in act or "publish" in act or "wp_connection" in act:
            mod = "backlinks"
        meta = {}
        if al.metadata_json:
            try:
                meta = json.loads(al.metadata_json)
            except Exception:
                pass
        items.append({
            "id": f"aud-{al.id}",
            "source": "AccessAuditLog",
            "module": mod,
            "action": al.action,
            "title": f"{al.action} ({domain_lookup.get(al.domain_id, 'Workspace')})",
            "details": json.dumps(meta) if meta else "",
            "actor": user_lookup.get(al.user_id, "system"),
            "domain_id": al.domain_id,
            "domain": domain_lookup.get(al.domain_id),
            "status": al.result,
            "created_at": al.created_at.isoformat() if al.created_at else None,
        })

    # Filter cleanly
    q_low = (search or "").strip().lower()
    filtered = []
    for it in items:
        if module and module != "all" and it["module"] != module:
            continue
        if status_filter and status_filter != "all" and (it["status"] or "").lower() != status_filter.lower():
            continue
        if q_low:
            hay = f"{it['action']} {it['title']} {it['details'] or ''} {it['domain'] or ''} {it['actor']}".lower()
            if q_low not in hay:
                continue
        filtered.append(it)

    filtered.sort(key=lambda x: x.get("created_at") or "", reverse=True)
    total = len(filtered)
    start = (page - 1) * page_size
    return {
        "total": total,
        "page": page,
        "page_size": page_size,
        "logs": filtered[start : start + page_size],
    }

