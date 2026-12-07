"""Auth and User Pydantic schemas."""
from __future__ import annotations

import uuid
from datetime import datetime

from pydantic import BaseModel, EmailStr, Field


class LoginRequest(BaseModel):
    email: str
    password: str


class RegisterRequest(BaseModel):
    email: EmailStr
    full_name: str = Field(min_length=2, max_length=128)
    password: str = Field(min_length=8, max_length=72)
    department: str = Field(default="Financial Crime Operations", max_length=96)


class RefreshRequest(BaseModel):
    refresh_token: str | None = None


class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str = Field(min_length=8, max_length=72)


class UpdateProfileRequest(BaseModel):
    full_name: str | None = Field(default=None, min_length=2, max_length=128)
    department: str | None = Field(default=None, max_length=96)


class UpdateUserAdminRequest(BaseModel):
    role: str | None = None
    is_active: bool | None = None
    full_name: str | None = Field(default=None, min_length=2, max_length=128)
    department: str | None = Field(default=None, max_length=96)


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str | None = None
    token_type: str = "bearer"
    expires_at: datetime
    user: "UserSummary"


class UserSummary(BaseModel):
    id: uuid.UUID
    email: str
    full_name: str
    role: str
    role_display_name: str = "Operator"
    department: str = "Financial Crime Operations"
    permissions: list[str] = []


class UserListItem(BaseModel):
    id: uuid.UUID
    email: str
    full_name: str
    role: str
    role_display_name: str
    department: str = "Financial Crime Operations"
    is_active: bool
    created_at: datetime
    last_login_at: datetime | None = None
    permissions: list[str] = []


class CreateUserRequest(BaseModel):
    email: EmailStr
    full_name: str = Field(min_length=2, max_length=128)
    password: str = Field(min_length=8, max_length=72)
    role: str = "fraud_analyst"
    department: str = "Financial Crime Operations"


class RoleSummary(BaseModel):
    name: str
    display_name: str
    description: str
    permissions: list[str]


TokenResponse.model_rebuild()
