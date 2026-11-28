import json
import secrets
from datetime import datetime
from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.security import get_current_user
from app.database.session import get_db
from app.models.models import User, Domain, DiscoveryTask, ActivityLog
from app.schemas.schemas import (
    DiscoveryQueryPreviewRequest,
    DiscoveryStartRequest,
    DomainImportRequest,
)
from app.services.discovery.engine import (
    build_discovery_query,
    parse_and_normalize_domain_list,
)
from app.workers.task_runner import (
    run_discovery_task_worker,
    run_bulk_scan_worker,
    launch_async_worker_in_background,
)

router = APIRouter(prefix="/api/discovery", tags=["Discovery"])


def serialize_task(task: DiscoveryTask) -> dict:
    return {
        "id": task.id,
        "name": task.name,
        "method": task.method,
        "keyword": task.keyword,
        "query_string": task.query_string,
        "target_tld": task.target_tld,
        "provider": task.provider,
        "status": task.status,
        "total_discovered": task.total_discovered,
        "domains_queued": task.domains_queued,
        "domains_analyzed": task.domains_analyzed,
        "wordpress_count": task.wordpress_count,
        "failed_count": task.failed_count,
        "error_message": task.error_message,
        "created_at": task.created_at.isoformat() if task.created_at else None,
        "completed_at": task.completed_at.isoformat() if task.completed_at else None,
    }


@router.post("/query-preview")
def preview_discovery_query(
    payload: DiscoveryQueryPreviewRequest,
    current_user: User = Depends(get_current_user),
):
    return build_discovery_query(
        keyword=payload.keyword,
        operator=payload.operator,
        target_tld=payload.target_tld,
        excluded_keywords=payload.excluded_keywords,
        custom_query=payload.custom_query,
        provider=payload.provider,
    )


@router.post("/start")
def start_discovery(
    payload: DiscoveryStartRequest,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    q_info = build_discovery_query(
        keyword=payload.keyword,
        operator=payload.operator,
        target_tld=payload.target_tld,
        excluded_keywords=payload.excluded_keywords,
        custom_query=payload.custom_query,
        provider=payload.provider,
    )

    task_name = (
        payload.name.strip()
        if payload.name and payload.name.strip()
        else f"Discovery: {payload.keyword or q_info['generated_query'][:36]}"
    )

    task = DiscoveryTask(
        name=task_name,
        method=payload.method,
        keyword=payload.keyword,
        query_string=q_info["generated_query"],
        target_tld=payload.target_tld,
        provider=payload.provider,
        status="running",
        config_json=json.dumps(payload.model_dump()),
        created_at=datetime.utcnow(),
    )
    db.add(task)
    db.add(
        ActivityLog(
            event_type="discovery_started",
            title=f"Discovery started: {task_name}",
            details=f"Provider: {payload.provider} | Query: {q_info['generated_query']}",
            status="info",
        )
    )
    db.commit()
    db.refresh(task)

    launch_async_worker_in_background(
        run_discovery_task_worker,
        task_id=task.id,
        max_domains=payload.max_domains,
        max_results=payload.max_results,
        request_delay_ms=payload.request_delay_ms,
        timeout_seconds=payload.timeout_seconds,
        auto_analyze=payload.auto_analyze,
    )

    return {
        "message": "Discovery process launched.",
        "task": serialize_task(task),
    }


@router.post("/import")
def import_domains(
    payload: DomainImportRequest,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    existing_rows = db.query(Domain.domain).all()
    existing_set = {r[0].lower() for r in existing_rows}

    summary = parse_and_normalize_domain_list(payload.raw_text, existing_set)

    task_name = (
        payload.name.strip()
        if payload.name and payload.name.strip()
        else f"Domain Import ({payload.source_type.upper()})"
    )

    task = DiscoveryTask(
        name=task_name,
        method="import",
        keyword=f"{payload.source_type.upper()} Import",
        query_string=f"Imported {len(summary['valid_domains'])} normalized domains",
        target_tld="Mixed",
        provider="manual_import",
        status="running" if (payload.auto_analyze and summary["valid_domains"]) else "completed",
        total_discovered=len(summary["valid_domains"]),
        domains_queued=len(summary["valid_domains"]) if payload.auto_analyze else 0,
        created_at=datetime.utcnow(),
        completed_at=None if (payload.auto_analyze and summary["valid_domains"]) else datetime.utcnow(),
    )
    db.add(task)
    db.flush()

    domain_ids_to_scan = []
    for d_name in summary["valid_domains"]:
        existing_dom = db.query(Domain).filter(Domain.domain == d_name).first()
        if existing_dom:
            existing_dom.discovery_task_id = task.id
            domain_ids_to_scan.append(existing_dom.id)
        else:
            new_dom = Domain(
                domain=d_name,
                wp_status="Pending",
                detection_confidence="Unknown",
                discovery_task_id=task.id,
                verification_token=f"1slabs-{secrets.token_hex(8)}",
            )
            db.add(new_dom)
            db.flush()
            domain_ids_to_scan.append(new_dom.id)

    db.add(
        ActivityLog(
            event_type="domain_imported",
            title=f"Imported {len(summary['new_domains'])} new domains ({len(summary['valid_domains'])} total valid)",
            details=(
                f"Source: {payload.source_type.upper()} | Duplicates removed: "
                f"{summary['duplicates_in_batch'] + summary['already_in_database']} | "
                f"Invalid rejected: {len(summary['invalid_records'])}"
            ),
            status="success",
        )
    )
    db.commit()
    db.refresh(task)

    if payload.auto_analyze and domain_ids_to_scan:
        launch_async_worker_in_background(
            run_bulk_scan_worker,
            domain_ids=domain_ids_to_scan,
            task_id=task.id,
            request_delay_ms=payload.request_delay_ms,
            timeout_seconds=payload.timeout_seconds,
        )

    return {
        "message": f"Processed {summary['total_input']} records successfully.",
        "summary": {
            "total_input": summary["total_input"],
            "valid_normalized_count": len(summary["valid_domains"]),
            "new_domains_added": len(summary["new_domains"]),
            "duplicates_in_batch": summary["duplicates_in_batch"],
            "already_in_database": summary["already_in_database"],
            "invalid_rejected_count": len(summary["invalid_records"]),
            "invalid_samples": summary["invalid_records"][:15],
            "valid_domains": summary["valid_domains"],
        },
        "task": serialize_task(task),
    }


@router.get("/tasks")
def list_discovery_tasks(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    tasks = db.query(DiscoveryTask).order_by(DiscoveryTask.id.desc()).limit(25).all()
    return {"tasks": [serialize_task(t) for t in tasks]}


@router.get("/tasks/{task_id}")
def get_discovery_task(
    task_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    task = db.query(DiscoveryTask).filter(DiscoveryTask.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Discovery task not found.")
    return {"task": serialize_task(task)}

