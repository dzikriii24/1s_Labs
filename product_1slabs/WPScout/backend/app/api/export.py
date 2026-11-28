from datetime import datetime
from fastapi import APIRouter, Depends
from fastapi.responses import Response
from sqlalchemy.orm import Session

from app.core.security import get_current_user
from app.database.session import get_db
from app.models.models import User, ActivityLog
from app.schemas.schemas import ExportCsvRequest
from app.services.access.audit_logger import record_access_audit
from app.services.export.csv_exporter import build_export_dataset, COLUMN_LABELS

router = APIRouter(prefix="/api/export", tags=["Export Center"])


@router.get("/columns")
def get_available_export_columns(current_user: User = Depends(get_current_user)):
    return {
        "domain_columns": [
            {"key": k, "label": v}
            for k, v in COLUMN_LABELS.items()
            if not k.startswith(("finding_", "cve_", "affected_", "detected_", "severity", "remediation", "reference_", "tech_"))
        ],
        "security_columns": [
            {"key": k, "label": COLUMN_LABELS[k]}
            for k in (
                "domain",
                "finding_title",
                "cve_id",
                "affected_component",
                "detected_version",
                "affected_version_range",
                "severity",
                "remediation",
                "reference_url",
            )
        ],
        "technology_columns": [
            {"key": k, "label": COLUMN_LABELS[k]}
            for k in (
                "domain",
                "tech_name",
                "tech_category",
                "tech_version",
                "tech_confirmed",
                "tech_confidence",
                "tech_evidence",
            )
        ],
        "access_columns": [
            {"key": k, "label": COLUMN_LABELS[k]}
            for k in (
                "website_url",
                "login_url",
                "authorization_status",
                "connection_status",
                "verified_username",
                "account_role",
                "last_verified",
                "security_findings_summary",
            )
        ],
    }


@router.post("/csv")
def export_csv_endpoint(
    payload: ExportCsvRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    dataset = build_export_dataset(
        db=db,
        export_type=payload.export_type,
        domain_ids=payload.domain_ids,
        columns=payload.columns,
    )

    if payload.preview_only:
        return {
            "export_type": payload.export_type,
            "headers": dataset["headers"],
            "preview_rows": dataset["rows"][:15],
            "total_rows": dataset["total_rows"],
        }

    db.add(
        ActivityLog(
            event_type="export_generated",
            title=f"Generated CSV export ({payload.export_type})",
            details=f"Exported {dataset['total_rows']} rows with {len(dataset['headers'])} columns (CSV formula injection guard active).",
            status="success",
        )
    )
    if payload.export_type == "access_audit":
        record_access_audit(
            db=db,
            user_id=current_user.id,
            domain_id=None,
            action="access_export",
            result="Success",
            metadata={
                "export_type": payload.export_type,
                "rows": dataset["total_rows"],
                "columns": [h["key"] for h in dataset["headers"]],
                "passwords_excluded": True,
            },
        )
    db.commit()

    timestamp = datetime.utcnow().strftime("%Y%m%d_%H%M%S")
    filename = f"wpscout_1slabs_{payload.export_type}_{timestamp}.csv"

    return Response(
        content=dataset["csv_content"],
        media_type="text/csv; charset=utf-8",
        headers={
            "Content-Disposition": f'attachment; filename="{filename}"',
            "Access-Control-Expose-Headers": "Content-Disposition",
        },
    )

