"""FastAPI dependencies for authentication, RBAC authorization, and audit logging."""
from __future__ import annotations

import uuid
from typing import Annotated

from fastapi import Depends, HTTPException, Request, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy import select
from sqlalchemy.orm import Session

from backend.core.exceptions import AuthenticationError
from backend.core.security import decode_access_token
from backend.database.session import get_db
from backend.models import AuditLog, User

security_scheme = HTTPBearer(auto_error=False)
ACCESS_COOKIE_NAME = "nexusguard_access_token"
REFRESH_COOKIE_NAME = "nexusguard_refresh_token"


def _extract_bearer_token(
    request: Request,
    credentials: HTTPAuthorizationCredentials | None,
) -> str | None:
    if credentials and credentials.credentials:
        return credentials.credentials.strip()
    cookie_token = request.cookies.get(ACCESS_COOKIE_NAME)
    if cookie_token:
        return cookie_token.strip()
    return None


async def get_current_user(
    request: Request,
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(security_scheme)],
    db: Annotated[Session, Depends(get_db)],
) -> User:
    """Validate Bearer JWT token (header or HttpOnly cookie) and return active User instance."""
    raw_token = _extract_bearer_token(request, credentials)
    if not raw_token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication token required.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    try:
        payload = decode_access_token(raw_token, expected_type="access")
        user_id_raw = payload.get("sub")
        if not user_id_raw:
            raise AuthenticationError("Invalid token subject.")
        user_uuid = uuid.UUID(str(user_id_raw))
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired authentication token.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    user = db.scalar(select(User).where(User.id == user_uuid))
    if not user or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User account inactive or not found.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    token_tv = int(payload.get("tv", 0))
    if token_tv != int(getattr(user, "token_version", 0)):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Session has been revoked. Please sign in again.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    return user


def require_permission(permission_code: str):
    """Enforce strict RBAC permission check on authenticated user."""
    def dependency(user: Annotated[User, Depends(get_current_user)]) -> User:
        if not user.role:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="User has no assigned role.",
            )
        user_perms = {p.code for p in user.role.permissions}
        if permission_code not in user_perms and user.role.name != "admin":
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Insufficient clearance: permission '{permission_code}' required.",
            )
        return user

    return dependency


def require_role(*allowed_roles: str):
    """Enforce explicit role membership."""
    allowed = set(allowed_roles)

    def dependency(user: Annotated[User, Depends(get_current_user)]) -> User:
        role_name = user.role.name if user.role else ""
        if role_name not in allowed and role_name != "admin":
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Role clearance required: {', '.join(sorted(allowed))}.",
            )
        return user

    return dependency


def record_audit(
    db: Session,
    user: User | None,
    action: str,
    resource_type: str,
    resource_id: str,
    metadata: dict | None = None,
    ip_address: str | None = None,
    actor_email_override: str | None = None,
) -> None:
    """Record an immutable audit log entry for sensitive investigator actions."""
    entry = AuditLog(
        actor_id=user.id if user else None,
        actor_email=user.email if user else (actor_email_override or "anonymous"),
        action=action,
        resource_type=resource_type,
        resource_id=resource_id,
        audit_metadata=metadata or {},
        ip_address=ip_address,
    )
    db.add(entry)
    db.commit()
