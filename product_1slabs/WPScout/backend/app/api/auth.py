from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.security import (
    verify_password,
    hash_password,
    create_access_token,
    get_current_user,
    require_roles,
)
from app.database.session import get_db
from app.models.models import User, ActivityLog
from app.schemas.schemas import (
    LoginRequest,
    PasswordChangeRequest,
    ProfileUpdateRequest,
    WorkspaceUserCreateRequest,
    WorkspaceUserRoleUpdateRequest,
)

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


@router.post("/login")
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    identifier = payload.username.strip()
    user = (
        db.query(User)
        .filter((User.username == identifier) | (User.email == identifier))
        .first()
    )
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username/email or password.",
        )

    user.last_login_at = datetime.utcnow()
    db.commit()

    token = create_access_token({"sub": user.username, "role": user.role})
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "username": user.username,
            "email": user.email,
            "full_name": user.full_name,
            "role": user.role,
            "workspace": user.workspace,
            "last_login_at": user.last_login_at.isoformat() if user.last_login_at else None,
        },
    }


@router.post("/logout")
def logout(current_user: User = Depends(get_current_user)):
    return {"message": "Session terminated successfully."}


@router.get("/me")
def get_me(current_user: User = Depends(get_current_user)):
    return {
        "id": current_user.id,
        "username": current_user.username,
        "email": current_user.email,
        "full_name": current_user.full_name,
        "role": current_user.role,
        "workspace": current_user.workspace,
        "last_login_at": current_user.last_login_at.isoformat() if current_user.last_login_at else None,
    }


@router.put("/profile")
def update_profile(
    payload: ProfileUpdateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    current_user.full_name = payload.full_name.strip()
    current_user.email = payload.email.strip()
    current_user.workspace = payload.workspace.strip() or "1sLabs Primary Workspace"
    db.commit()
    return {
        "message": "Profile updated successfully.",
        "user": {
            "id": current_user.id,
            "username": current_user.username,
            "email": current_user.email,
            "full_name": current_user.full_name,
            "role": current_user.role,
            "workspace": current_user.workspace,
        },
    }


@router.post("/change-password")
def change_password(
    payload: PasswordChangeRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if not verify_password(payload.current_password, current_user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Current password is incorrect.",
        )
    current_user.password_hash = hash_password(payload.new_password)
    db.add(
        ActivityLog(
            event_type="settings_updated",
            title=f"Administrator password updated by {current_user.username}",
            details="Account security credentials rotated.",
            status="info",
        )
    )
    db.commit()
    return {"message": "Password changed successfully."}


ALLOWED_WORKSPACE_ROLES = {"Administrator", "Security Analyst", "SEO Manager", "Viewer"}


@router.get("/users")
def list_workspace_users(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("Administrator")),
):
    users = db.query(User).order_by(User.id.asc()).all()
    return {
        "users": [
            {
                "id": u.id,
                "username": u.username,
                "email": u.email,
                "full_name": u.full_name,
                "role": u.role,
                "workspace": u.workspace,
                "last_login_at": u.last_login_at.isoformat() if u.last_login_at else None,
                "created_at": u.created_at.isoformat() if u.created_at else None,
            }
            for u in users
        ],
        "available_roles": sorted(ALLOWED_WORKSPACE_ROLES),
    }


@router.post("/users")
def create_workspace_user(
    payload: WorkspaceUserCreateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("Administrator")),
):
    if payload.role not in ALLOWED_WORKSPACE_ROLES:
        raise HTTPException(status_code=400, detail=f"Invalid role. Allowed: {', '.join(sorted(ALLOWED_WORKSPACE_ROLES))}")
    existing = db.query(User).filter((User.username == payload.username.strip()) | (User.email == payload.email.strip())).first()
    if existing:
        raise HTTPException(status_code=409, detail="Username or email already exists.")
    u = User(
        username=payload.username.strip(),
        email=payload.email.strip(),
        full_name=payload.full_name.strip(),
        role=payload.role,
        workspace=current_user.workspace or "1sLabs Primary Workspace",
        password_hash=hash_password(payload.password),
        created_at=datetime.utcnow(),
    )
    db.add(u)
    db.add(
        ActivityLog(
            event_type="rbac_user_created",
            title=f"Workspace user '{u.username}' created with role '{u.role}'",
            details=f"Provisioned by {current_user.username}",
            status="info",
        )
    )
    db.commit()
    db.refresh(u)
    return {
        "message": f"User '{u.username}' created with role '{u.role}'.",
        "user": {"id": u.id, "username": u.username, "email": u.email, "full_name": u.full_name, "role": u.role},
    }


@router.put("/users/{user_id}/role")
def update_workspace_user_role(
    user_id: int,
    payload: WorkspaceUserRoleUpdateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("Administrator")),
):
    if payload.role not in ALLOWED_WORKSPACE_ROLES:
        raise HTTPException(status_code=400, detail=f"Invalid role. Allowed: {', '.join(sorted(ALLOWED_WORKSPACE_ROLES))}")
    u = db.query(User).filter(User.id == user_id).first()
    if not u:
        raise HTTPException(status_code=404, detail="User not found.")
    old_role = u.role
    u.role = payload.role
    db.add(
        ActivityLog(
            event_type="rbac_role_updated",
            title=f"Updated role for '{u.username}' ({old_role} -> {payload.role})",
            details=f"Modified by {current_user.username}",
            status="info",
        )
    )
    db.commit()
    return {"message": f"Updated '{u.username}' to '{payload.role}'."}

