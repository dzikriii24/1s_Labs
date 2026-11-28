from datetime import datetime
from typing import Dict, Any
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import get_current_user
from app.database.session import get_db, test_database_connection
from app.models.models import User, AppSetting, ActivityLog
from app.schemas.schemas import SettingsUpdateRequest

router = APIRouter(prefix="/api/settings", tags=["Settings"])

SECRET_KEYS = {
    "google_cse_api_key",
    "bing_search_api_key",
    "brave_search_api_key",
    "wpscan_api_token",
    "nvd_api_key",
}


def mask_secret(val: str) -> str:
    if not val:
        return ""
    if len(val) <= 6:
        return "••••••••"
    return f"{val[:3]}••••••••••••{val[-3:]}"


@router.get("")
def get_all_settings(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    rows = db.query(AppSetting).all()
    settings_dict: Dict[str, Any] = {}
    configured_secrets: Dict[str, bool] = {}

    for r in rows:
        if r.is_secret or r.setting_key in SECRET_KEYS:
            has_val = bool(r.setting_value and r.setting_value.strip())
            configured_secrets[r.setting_key] = has_val
            # Never expose raw API credentials in frontend responses or browser logs
            settings_dict[r.setting_key] = mask_secret(r.setting_value) if has_val else ""
        else:
            settings_dict[r.setting_key] = r.setting_value

    db_status = test_database_connection()
    db_url_masked = (
        "sqlite:///./wpscout.db (Local Development)"
        if settings.DATABASE_URL.startswith("sqlite")
        else "mysql+pymysql://u1zh8984_oneslabs:***@127.0.0.1:3306/u1zh8984_oneslabs (1sLabs Production DB)"
    )

    return {
        "settings": settings_dict,
        "configured_secrets": configured_secrets,
        "database_info": {
            "connected": db_status["connected"],
            "db_type": db_status["db_type"],
            "connection_string_masked": db_url_masked,
            "message": db_status["message"],
        },
    }


@router.put("")
def update_settings(
    payload: SettingsUpdateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    updated_count = 0
    for key, raw_val in payload.settings.items():
        str_val = str(raw_val).strip() if raw_val is not None else ""
        row = db.query(AppSetting).filter(AppSetting.setting_key == key).first()

        # Skip overwriting secret if frontend sent back the masked placeholder
        if key in SECRET_KEYS and "••••" in str_val:
            continue

        if row:
            row.setting_value = str_val
            row.updated_at = datetime.utcnow()
            updated_count += 1
        else:
            db.add(
                AppSetting(
                    setting_key=key,
                    setting_value=str_val,
                    category="custom",
                    is_secret=(key in SECRET_KEYS),
                )
            )
            updated_count += 1

    db.add(
        ActivityLog(
            event_type="settings_updated",
            title=f"System configuration updated ({updated_count} parameters)",
            details=f"Updated by {current_user.username}",
            status="info",
        )
    )
    db.commit()

    return {"message": "Settings saved and persisted successfully.", "updated_count": updated_count}


@router.post("/test-db")
def test_db_endpoint(current_user: User = Depends(get_current_user)):
    return test_database_connection()

