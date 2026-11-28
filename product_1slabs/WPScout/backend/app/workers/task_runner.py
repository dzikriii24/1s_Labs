import asyncio
import json
import secrets
import threading
from datetime import datetime
from typing import List, Optional, Callable, Any
from sqlalchemy.orm import Session


def launch_async_worker_in_background(coro_func: Callable[..., Any], *args: Any, **kwargs: Any) -> None:
    """
    Runs an async background worker in a daemon thread with its own event loop.
    Works non-blockingly under both Uvicorn ASGI and CloudLinux Passenger WSGI (a2wsgi).
    """
    def _runner():
        try:
            asyncio.run(coro_func(*args, **kwargs))
        except Exception:
            pass

    t = threading.Thread(target=_runner, daemon=True)
    t.start()

from app.database.session import SessionLocal
from app.models.models import (
    Domain,
    DomainTechnology,
    SecurityFinding,
    DiscoveryTask,
    ActivityLog,
)
from app.services.detection.wp_detector import detect_wordpress_and_http
from app.services.technology.analyzer import analyze_technologies
from app.services.security.evaluator import evaluate_security_posture
from app.services.discovery.engine import execute_authorized_discovery
from app.services.access.audit_logger import check_website_authorization
from app.services.access.login_discovery import discover_login_endpoints_for_domain


async def analyze_single_domain_in_db(
    db: Session,
    domain_obj: Domain,
    timeout_seconds: int = 12,
    log_activity: bool = True,
) -> bool:
    """
    Runs real HTTP-based WordPress detection, technology intelligence extraction,
    and passive security posture evaluation for a single domain record and persists results.
    """
    if not domain_obj.verification_token:
        domain_obj.verification_token = f"1slabs-{secrets.token_hex(8)}"

    scan_res = await detect_wordpress_and_http(
        domain=domain_obj.domain,
        timeout_seconds=timeout_seconds,
        check_rest_api=True,
        check_assets=True,
    )

    now = datetime.utcnow()
    domain_obj.last_scanned_at = now

    if not scan_res.get("success"):
        domain_obj.wp_status = "Failed"
        domain_obj.detection_confidence = "Unknown"
        domain_obj.confidence_score = 0
        domain_obj.scan_error = scan_res.get("error", "Request failed")
        domain_obj.security_risk = "Unknown"
        if log_activity:
            db.add(
                ActivityLog(
                    event_type="analysis_failed",
                    title=f"Analysis failed for {domain_obj.domain}",
                    details=domain_obj.scan_error,
                    status="error",
                )
            )
        db.commit()
        return False

    domain_obj.title = scan_res.get("title")
    domain_obj.description = scan_res.get("description")
    domain_obj.http_status = scan_res.get("http_status")
    domain_obj.final_url = scan_res.get("final_url")
    domain_obj.https_available = bool(scan_res.get("https_available"))
    domain_obj.https_enforced = bool(scan_res.get("https_enforced"))
    domain_obj.response_time_ms = scan_res.get("response_time_ms")
    domain_obj.wp_status = scan_res.get("wp_status", "Unknown")
    domain_obj.detection_confidence = scan_res.get("detection_confidence", "Unknown")
    domain_obj.confidence_score = int(scan_res.get("confidence_score", 0))
    domain_obj.wp_version = scan_res.get("wp_version")
    domain_obj.theme_name = scan_res.get("theme_name")
    domain_obj.theme_version = scan_res.get("theme_version")
    domain_obj.plugins_json = json.dumps(scan_res.get("plugins", []))
    domain_obj.server_tech = scan_res.get("server_tech")
    domain_obj.php_version = scan_res.get("php_version")
    domain_obj.cms_name = scan_res.get("cms_name")
    domain_obj.raw_headers_json = json.dumps(scan_res.get("raw_headers", {}))
    domain_obj.evidence_json = json.dumps(scan_res.get("evidence", []))
    domain_obj.scan_error = None

    # Replace technologies
    db.query(DomainTechnology).filter(DomainTechnology.domain_id == domain_obj.id).delete()
    tech_records = analyze_technologies(scan_res)
    for t in tech_records:
        db.add(
            DomainTechnology(
                domain_id=domain_obj.id,
                name=t["name"],
                category=t["category"],
                version=t.get("version"),
                confidence=t.get("confidence", "High Confidence"),
                is_confirmed=bool(t.get("is_confirmed", True)),
                evidence=t.get("evidence", ""),
                detected_at=now,
            )
        )

    # Replace security findings
    db.query(SecurityFinding).filter(SecurityFinding.domain_id == domain_obj.id).delete()
    sec_eval = evaluate_security_posture(scan_res)
    domain_obj.security_risk = sec_eval.get("overall_risk", "Informational")
    domain_obj.security_headers_json = json.dumps(sec_eval.get("security_headers", {}))

    findings = sec_eval.get("findings", [])
    domain_obj.security_findings_count = len(findings)
    for f in findings:
        db.add(
            SecurityFinding(
                domain_id=domain_obj.id,
                finding_type=f["finding_type"],
                title=f["title"],
                cve_id=f.get("cve_id"),
                affected_component=f["affected_component"],
                detected_version=f.get("detected_version"),
                affected_version_range=f.get("affected_version_range"),
                severity=f["severity"],
                description=f["description"],
                evidence=f.get("evidence"),
                remediation=f["remediation"],
                reference_url=f.get("reference_url"),
                is_confirmed_match=bool(f.get("is_confirmed_match", True)),
                detected_at=now,
            )
        )

    # Extend domain analysis: for authorized websites, also detect publicly accessible login endpoints
    try:
        is_auth, _, _, _ = check_website_authorization(db, domain_obj.id)
        if is_auth:
            await discover_login_endpoints_for_domain(db, domain_obj, timeout_seconds=timeout_seconds)
    except Exception:
        pass

    if log_activity:
        db.add(
            ActivityLog(
                event_type="website_analyzed",
                title=f"Analyzed {domain_obj.domain} ({domain_obj.wp_status})",
                details=f"Confidence: {domain_obj.detection_confidence} | Server: {domain_obj.server_tech} | HTTP {domain_obj.http_status}",
                status="success",
            )
        )

    db.commit()
    return True


async def run_discovery_task_worker(
    task_id: int,
    max_domains: int = 25,
    max_results: int = 50,
    request_delay_ms: int = 400,
    timeout_seconds: int = 12,
    auto_analyze: bool = True,
):
    """
    Background worker that executes a discovery task, stores discovered domains,
    and sequentially analyzes queued domains with respectful delays.
    """
    db = SessionLocal()
    try:
        task = db.query(DiscoveryTask).filter(DiscoveryTask.id == task_id).first()
        if not task:
            return

        task.status = "running"
        task.error_message = None
        db.commit()

        discovered_domains, err_msg = await execute_authorized_discovery(
            db=db,
            provider=task.provider,
            keyword=task.keyword or "",
            query_string=task.query_string or "",
            target_tld=task.target_tld or "",
            max_results=min(max_results, max_domains),
            timeout_seconds=timeout_seconds,
        )

        if err_msg and not discovered_domains:
            task.status = "failed"
            task.error_message = err_msg
            task.completed_at = datetime.utcnow()
            db.add(
                ActivityLog(
                    event_type="analysis_failed",
                    title=f"Discovery task '{task.name}' halted",
                    details=err_msg,
                    status="warning",
                )
            )
            db.commit()
            return

        discovered_domains = discovered_domains[:max_domains]
        task.total_discovered = len(discovered_domains)
        task.domains_queued = len(discovered_domains)
        db.commit()

        domain_records: List[Domain] = []
        for d_name in discovered_domains:
            existing = db.query(Domain).filter(Domain.domain == d_name).first()
            if existing:
                existing.discovery_task_id = task.id
                domain_records.append(existing)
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
                domain_records.append(new_dom)
        db.commit()

        if auto_analyze:
            wp_count = 0
            analyzed_count = 0
            failed_count = 0
            delay_sec = max(0.1, request_delay_ms / 1000.0)

            for dom in domain_records:
                ok = await analyze_single_domain_in_db(
                    db=db,
                    domain_obj=dom,
                    timeout_seconds=timeout_seconds,
                    log_activity=False,
                )
                analyzed_count += 1
                if ok:
                    if dom.wp_status == "WordPress":
                        wp_count += 1
                else:
                    failed_count += 1

                task.domains_analyzed = analyzed_count
                task.wordpress_count = wp_count
                task.failed_count = failed_count
                db.commit()
                await asyncio.sleep(delay_sec)

        task.status = "completed"
        task.error_message = None
        task.completed_at = datetime.utcnow()
        db.add(
            ActivityLog(
                event_type="website_analyzed",
                title=f"Completed discovery '{task.name}'",
                details=f"Discovered {task.total_discovered} domains ({task.wordpress_count} WordPress sites identified).",
                status="success",
            )
        )
        db.commit()
    except Exception as exc:
        task = db.query(DiscoveryTask).filter(DiscoveryTask.id == task_id).first()
        if task:
            task.status = "failed"
            task.error_message = str(exc)
            task.completed_at = datetime.utcnow()
            db.commit()
    finally:
        db.close()


async def run_bulk_scan_worker(
    domain_ids: List[int],
    task_id: Optional[int] = None,
    request_delay_ms: int = 300,
    timeout_seconds: int = 12,
):
    """
    Background worker for analyzing imported or bulk-selected domains.
    """
    db = SessionLocal()
    try:
        task = db.query(DiscoveryTask).filter(DiscoveryTask.id == task_id).first() if task_id else None
        if task:
            task.status = "running"
            db.commit()

        wp_count = 0
        analyzed_count = 0
        failed_count = 0
        delay_sec = max(0.1, request_delay_ms / 1000.0)

        for d_id in domain_ids:
            dom = db.query(Domain).filter(Domain.id == d_id).first()
            if not dom:
                continue
            ok = await analyze_single_domain_in_db(
                db=db,
                domain_obj=dom,
                timeout_seconds=timeout_seconds,
                log_activity=True,
            )
            analyzed_count += 1
            if ok:
                if dom.wp_status == "WordPress":
                    wp_count += 1
            else:
                failed_count += 1

            if task:
                task.domains_analyzed = analyzed_count
                task.wordpress_count = wp_count
                task.failed_count = failed_count
                db.commit()

            await asyncio.sleep(delay_sec)

        if task:
            task.status = "completed"
            task.completed_at = datetime.utcnow()
            db.commit()
    finally:
        db.close()

