import asyncio
from app.database.session import SessionLocal
from app.services.discovery.engine import execute_authorized_discovery
from app.models.models import DiscoveryTask
from app.workers.task_runner import run_discovery_task_worker


async def main():
    db = SessionLocal()
    try:
        domains, err = await execute_authorized_discovery(
            db=db,
            provider="crt_sh",
            keyword="university",
            query_string="inurl:wp-content university site:*.sch.id",
            target_tld=".sch.id",
            max_results=8,
            timeout_seconds=12,
        )
        print("Discovered .sch.id domains:", len(domains), domains)
        print("Error:", err)

        # Also check if there is any failed task in DB and re-run it automatically
        failed_tasks = db.query(DiscoveryTask).filter(DiscoveryTask.status == "failed").all()
        for ft in failed_tasks:
            print(f"Re-running previously failed task #{ft.id} ({ft.name})...")
            await run_discovery_task_worker(
                task_id=ft.id,
                max_domains=6,
                max_results=10,
                request_delay_ms=200,
                timeout_seconds=10,
                auto_analyze=True,
            )
            db.refresh(ft)
            print(
                f"Task #{ft.id} completed: status={ft.status}, discovered={ft.total_discovered}, analyzed={ft.domains_analyzed}, wp={ft.wordpress_count}"
            )
    finally:
        db.close()


if __name__ == "__main__":
    asyncio.run(main())
