"""Authentication, registration, session refresh, and RBAC user management routes."""
from __future__ import annotations

import time
import uuid
from collections import defaultdict, deque
from datetime import datetime, timezone
from threading import Lock
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, Request, Response, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from backend.api.deps import (
    ACCESS_COOKIE_NAME,
    REFRESH_COOKIE_NAME,
    get_current_user,
    record_audit,
    require_permission,
)
from backend.core.config import get_settings
from backend.core.security import (
    create_access_token,
    create_refresh_token,
    decode_access_token,
    hash_password,
    verify_password,
)
from backend.database.session import get_db
from backend.models import RoleModel, User
from backend.schemas.auth import (
    ChangePasswordRequest,
    CreateUserRequest,
    LoginRequest,
    RefreshRequest,
    RegisterRequest,
    RoleSummary,
    TokenResponse,
    UpdateProfileRequest,
    UpdateUserAdminRequest,
    UserListItem,
    UserSummary,
)

router = APIRouter(prefix="/auth", tags=["Authentication"])

# In-memory sliding-window login rate limiter (per client IP + identifier)
_LOGIN_ATTEMPTS: dict[str, deque[float]] = defaultdict(deque)
_RATE_LOCK = Lock()


def _enforce_login_rate_limit(key: str) -> None:
    limit = max(1, get_settings().login_rate_limit_per_minute)
    now = time.monotonic()
    cutoff = now - 60.0
    with _RATE_LOCK:
        q = _LOGIN_ATTEMPTS[key]
        while q and q[0] < cutoff:
            q.popleft()
        if len(q) >= limit:
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail="Too many authentication attempts. Please wait 60 seconds and try again.",
            )
        q.append(now)


def _clear_rate_limit(key: str) -> None:
    with _RATE_LOCK:
        _LOGIN_ATTEMPTS.pop(key, None)


def _client_ip(request: Request) -> str:
    forwarded = request.headers.get("X-Forwarded-For")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


def _set_auth_cookies(response: Response, access_token: str, refresh_token: str) -> None:
    settings = get_settings()
    secure = settings.is_production
    response.set_cookie(
        key=ACCESS_COOKIE_NAME,
        value=access_token,
        httponly=True,
        secure=secure,
        samesite="lax",
        max_age=settings.jwt_expire_minutes * 60,
        path="/",
    )
    response.set_cookie(
        key=REFRESH_COOKIE_NAME,
        value=refresh_token,
        httponly=True,
        secure=secure,
        samesite="lax",
        max_age=7 * 24 * 3600,
        path="/api/v1/auth",
    )


def _user_summary(user: User) -> UserSummary:
    perms = [p.code for p in user.role.permissions] if user.role else []
    return UserSummary(
        id=user.id,
        email=user.email,
        full_name=user.full_name,
        role=user.role.name if user.role else "fraud_analyst",
        role_display_name=user.role.display_name if user.role else "Fraud Analyst",
        department=getattr(user, "department", "Financial Crime Operations"),
        permissions=perms,
    )


@router.post("/login", response_model=TokenResponse)
def login(
    req: LoginRequest,
    request: Request,
    response: Response,
    db: Annotated[Session, Depends(get_db)],
):
    """Authenticate user with email and bcrypt-verified password, returning signed JWTs."""
    identifier = req.email.strip().lower()
    ip = _client_ip(request)
    rate_key = f"{ip}:{identifier}"
    _enforce_login_rate_limit(rate_key)

    user = db.scalar(select(User).where(User.email.ilike(identifier)))
    if not user or not verify_password(req.password, user.password_hash):
        record_audit(
            db,
            None,
            action="user_login_failed",
            resource_type="auth",
            resource_id=identifier,
            metadata={"reason": "invalid_credentials"},
            ip_address=ip,
            actor_email_override=identifier,
        )
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if not user.is_active:
        record_audit(
            db,
            user,
            action="user_login_blocked",
            resource_type="auth",
            resource_id=str(user.id),
            metadata={"reason": "account_deactivated"},
            ip_address=ip,
        )
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User account is deactivated. Contact an administrator.",
        )

    _clear_rate_limit(rate_key)
    user.last_login_at = datetime.now(timezone.utc)
    db.commit()

    tv = int(getattr(user, "token_version", 0))
    role_name = user.role.name if user.role else "fraud_analyst"
    access_token, expires_at = create_access_token(
        subject=str(user.id), role=role_name, token_version=tv
    )
    refresh_token, _ = create_refresh_token(
        subject=str(user.id), role=role_name, token_version=tv
    )
    _set_auth_cookies(response, access_token, refresh_token)

    record_audit(
        db,
        user,
        action="user_login",
        resource_type="auth",
        resource_id=str(user.id),
        metadata={"role": role_name},
        ip_address=ip,
    )

    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        token_type="bearer",
        expires_at=expires_at,
        user=_user_summary(user),
    )


@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
def register(
    req: RegisterRequest,
    request: Request,
    response: Response,
    db: Annotated[Session, Depends(get_db)],
):
    """Register a new analyst account (least-privilege fraud_analyst role; never self-admin)."""
    email = req.email.strip().lower()
    ip = _client_ip(request)

    existing = db.scalar(select(User).where(User.email == email))
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"An account with email '{email}' already exists.",
        )

    role = db.scalar(select(RoleModel).where(RoleModel.name == "fraud_analyst"))
    if not role:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Default role 'fraud_analyst' is not configured.",
        )

    new_user = User(
        email=email,
        full_name=req.full_name.strip(),
        password_hash=hash_password(req.password),
        role_id=role.id,
        department=req.department.strip() or "Financial Crime Operations",
        is_active=True,
        token_version=0,
        last_login_at=datetime.now(timezone.utc),
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    access_token, expires_at = create_access_token(
        subject=str(new_user.id), role=role.name, token_version=0
    )
    refresh_token, _ = create_refresh_token(
        subject=str(new_user.id), role=role.name, token_version=0
    )
    _set_auth_cookies(response, access_token, refresh_token)

    record_audit(
        db,
        new_user,
        action="user_register",
        resource_type="auth",
        resource_id=str(new_user.id),
        metadata={"role": role.name, "department": new_user.department},
        ip_address=ip,
    )

    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        token_type="bearer",
        expires_at=expires_at,
        user=_user_summary(new_user),
    )


@router.post("/refresh", response_model=TokenResponse)
def refresh_session(
    request: Request,
    response: Response,
    db: Annotated[Session, Depends(get_db)],
    req: RefreshRequest | None = None,
):
    """Exchange a valid refresh token for a new access and refresh token pair."""
    raw_refresh = (req.refresh_token if req else None) or request.cookies.get(REFRESH_COOKIE_NAME)
    if not raw_refresh:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Refresh token required.",
        )

    try:
        payload = decode_access_token(raw_refresh, expected_type="refresh")
        user_uuid = uuid.UUID(str(payload["sub"]))
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired refresh token.",
        )

    user = db.scalar(select(User).where(User.id == user_uuid))
    if not user or not user.is_active or int(payload.get("tv", 0)) != int(getattr(user, "token_version", 0)):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Session revoked or account inactive.",
        )

    role_name = user.role.name if user.role else "fraud_analyst"
    tv = int(getattr(user, "token_version", 0))
    access_token, expires_at = create_access_token(
        subject=str(user.id), role=role_name, token_version=tv
    )
    new_refresh, _ = create_refresh_token(
        subject=str(user.id), role=role_name, token_version=tv
    )
    _set_auth_cookies(response, access_token, new_refresh)

    return TokenResponse(
        access_token=access_token,
        refresh_token=new_refresh,
        token_type="bearer",
        expires_at=expires_at,
        user=_user_summary(user),
    )


@router.post("/logout")
def logout(
    request: Request,
    response: Response,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[Session, Depends(get_db)],
):
    """Revoke all active sessions for current user by incrementing token_version and clearing cookies."""
    current_user.token_version = int(getattr(current_user, "token_version", 0)) + 1
    db.commit()

    response.delete_cookie(ACCESS_COOKIE_NAME, path="/")
    response.delete_cookie(REFRESH_COOKIE_NAME, path="/api/v1/auth")

    record_audit(
        db,
        current_user,
        action="user_logout",
        resource_type="auth",
        resource_id=str(current_user.id),
        ip_address=_client_ip(request),
    )
    return {"status": "logged_out"}


@router.get("/me", response_model=UserSummary)
def get_me(
    current_user: Annotated[User, Depends(get_current_user)],
):
    """Return currently authenticated user profile and RBAC permissions."""
    return _user_summary(current_user)


@router.patch("/me", response_model=UserSummary)
def update_my_profile(
    req: UpdateProfileRequest,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[Session, Depends(get_db)],
):
    """Update authenticated user's own profile fields (cannot self-escalate role)."""
    if req.full_name is not None:
        current_user.full_name = req.full_name.strip()
    if req.department is not None:
        current_user.department = req.department.strip()
    db.commit()
    db.refresh(current_user)
    return _user_summary(current_user)


@router.post("/change-password")
def change_password(
    req: ChangePasswordRequest,
    request: Request,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[Session, Depends(get_db)],
):
    """Verify current password, update hash, and revoke prior tokens."""
    if not verify_password(req.current_password, current_user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Current password is incorrect.",
        )
    current_user.password_hash = hash_password(req.new_password)
    current_user.token_version = int(getattr(current_user, "token_version", 0)) + 1
    db.commit()

    record_audit(
        db,
        current_user,
        action="change_password",
        resource_type="auth",
        resource_id=str(current_user.id),
        ip_address=_client_ip(request),
    )
    return {"status": "password_updated"}


@router.get("/roles", response_model=list[RoleSummary])
def list_roles(
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[Session, Depends(get_db)],
):
    """List RBAC roles and their granted permission codes."""
    roles = db.scalars(select(RoleModel).order_by(RoleModel.name)).all()
    return [
        RoleSummary(
            name=r.name,
            display_name=r.display_name,
            description=r.description,
            permissions=sorted(p.code for p in r.permissions),
        )
        for r in roles
    ]


@router.get("/users", response_model=list[UserListItem])
def list_system_users(
    current_user: Annotated[User, Depends(require_permission("users:manage"))],
    db: Annotated[Session, Depends(get_db)],
    sort_by: str = Query("created_at"),
    sort_dir: str = Query("asc"),
):
    """Return all registered platform operators and analysts (requires users:manage permission)."""
    stmt = select(User)
    col_map = {
        "created_at": User.created_at,
        "full_name": User.full_name,
        "name": User.full_name,
        "email": User.email,
        "last_login_at": User.last_login_at,
        "is_active": User.is_active,
    }
    col = col_map.get(sort_by.lower(), User.created_at)
    stmt = stmt.order_by(col.desc().nullslast() if sort_dir.lower() == "desc" else col.asc().nullsfirst())

    users = db.scalars(stmt).all()
    return [
        UserListItem(
            id=u.id,
            email=u.email,
            full_name=u.full_name,
            role=u.role.name if u.role else "fraud_analyst",
            role_display_name=u.role.display_name if u.role else "Fraud Analyst",
            department=getattr(u, "department", "Financial Crime Operations"),
            is_active=u.is_active,
            created_at=u.created_at,
            last_login_at=u.last_login_at,
            permissions=[p.code for p in u.role.permissions] if u.role else [],
        )
        for u in users
    ]


@router.post("/users", response_model=UserListItem, status_code=status.HTTP_201_CREATED)
def create_system_user(
    req: CreateUserRequest,
    request: Request,
    current_user: Annotated[User, Depends(require_permission("users:manage"))],
    db: Annotated[Session, Depends(get_db)],
):
    """Register a new platform operator or fraud analyst (requires users:manage permission)."""
    email = req.email.strip().lower()
    existing = db.scalar(select(User).where(User.email == email))
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"User with email '{email}' already exists.",
        )

    role = db.scalar(select(RoleModel).where(RoleModel.name == req.role))
    if not role:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unknown role '{req.role}'.",
        )

    new_user = User(
        email=email,
        full_name=req.full_name.strip(),
        password_hash=hash_password(req.password),
        role_id=role.id,
        department=req.department.strip() or "Financial Crime Operations",
        is_active=True,
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    record_audit(
        db,
        current_user,
        action="create_user",
        resource_type="user",
        resource_id=str(new_user.id),
        metadata={"email": new_user.email, "role": role.name},
        ip_address=_client_ip(request),
    )

    return UserListItem(
        id=new_user.id,
        email=new_user.email,
        full_name=new_user.full_name,
        role=role.name,
        role_display_name=role.display_name,
        department=new_user.department,
        is_active=new_user.is_active,
        created_at=new_user.created_at,
        last_login_at=new_user.last_login_at,
        permissions=[p.code for p in role.permissions],
    )


@router.patch("/users/{user_id}", response_model=UserListItem)
def update_system_user(
    user_id: uuid.UUID,
    req: UpdateUserAdminRequest,
    request: Request,
    current_user: Annotated[User, Depends(require_permission("users:manage"))],
    db: Annotated[Session, Depends(get_db)],
):
    """Update a user's RBAC role, active status, or profile (requires users:manage permission)."""
    target = db.scalar(select(User).where(User.id == user_id))
    if not target:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found.")

    if target.id == current_user.id and req.is_active is False:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Administrators cannot deactivate their own account.",
        )

    changes: dict = {}
    if req.role is not None:
        role = db.scalar(select(RoleModel).where(RoleModel.name == req.role))
        if not role:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=f"Unknown role '{req.role}'.")
        if target.id == current_user.id and role.name != "admin":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Administrators cannot demote their own admin role.",
            )
        target.role_id = role.id
        target.token_version = int(getattr(target, "token_version", 0)) + 1
        changes["role"] = role.name

    if req.is_active is not None:
        target.is_active = req.is_active
        if not req.is_active:
            target.token_version = int(getattr(target, "token_version", 0)) + 1
        changes["is_active"] = req.is_active

    if req.full_name is not None:
        target.full_name = req.full_name.strip()
        changes["full_name"] = target.full_name

    if req.department is not None:
        target.department = req.department.strip()
        changes["department"] = target.department

    db.commit()
    db.refresh(target)

    record_audit(
        db,
        current_user,
        action="update_user",
        resource_type="user",
        resource_id=str(target.id),
        metadata=changes,
        ip_address=_client_ip(request),
    )

    return UserListItem(
        id=target.id,
        email=target.email,
        full_name=target.full_name,
        role=target.role.name,
        role_display_name=target.role.display_name,
        department=getattr(target, "department", "Financial Crime Operations"),
        is_active=target.is_active,
        created_at=target.created_at,
        last_login_at=target.last_login_at,
        permissions=[p.code for p in target.role.permissions],
    )
