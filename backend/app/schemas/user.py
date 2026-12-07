"""User schemas."""

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator

from app.models.user import UserRole


class UserBase(BaseModel):
    """Base user schema."""

    email: EmailStr
    full_name: str = Field(min_length=1, max_length=100)


class StudentRegisterRequest(UserBase):
    """Schema for student registration."""

    password: str = Field(min_length=8, max_length=100)
    college_id_number: str = Field(min_length=1, max_length=50)
    phone_number: str = Field(pattern=r"^\+?1?\d{9,15}$")  # E.164 format
    notification_preferences: dict[str, bool] | None = None


class WorkerCreateRequest(UserBase):
    """Schema for creating worker account (admin only)."""

    password: str = Field(min_length=8, max_length=100)
    role: Literal[UserRole.WORKER] = UserRole.WORKER


class AdminCreateRequest(UserBase):
    """Schema for creating admin account (admin only)."""

    password: str = Field(min_length=8, max_length=100)
    role: Literal[UserRole.ADMIN] = UserRole.ADMIN


class UserUpdateRequest(BaseModel):
    """Schema for updating user (students can update themselves)."""

    full_name: str | None = Field(None, min_length=1, max_length=100)
    phone_number: str | None = Field(None, pattern=r"^\+?1?\d{9,15}$")
    notification_preferences: dict[str, bool] | None = None

    @field_validator("notification_preferences")
    @classmethod
    def validate_notification_prefs(cls, v: dict[str, bool] | None) -> dict[str, bool] | None:
        """Validate notification preferences structure."""
        if v is not None:
            allowed_keys = {"email", "sms", "push"}
            if not set(v.keys()).issubset(allowed_keys):
                raise ValueError(f"Only {allowed_keys} are allowed as notification preferences")
        return v


class AdminUserUpdateRequest(BaseModel):
    """Schema for an admin updating another user's account."""

    full_name: str | None = Field(None, min_length=1, max_length=100)
    is_active: bool | None = None


class PasswordChangeRequest(BaseModel):
    """Schema for changing password."""

    current_password: str
    new_password: str = Field(min_length=8, max_length=100)


class UserResponseBase(UserBase):
    """Schema for user response."""

    model_config = ConfigDict(from_attributes=True)
    id: int
    is_active: bool
    created_at: datetime
    updated_at: datetime


class UserResponse(UserResponseBase):
    """General user response schema (role not specified)."""

    role: UserRole
    college_id_number: str | None = None
    phone_number: str | None = None
    notification_preferences: dict[str, bool] | None = None


class StudentResponse(UserResponseBase):
    """Schema for student response (guarantees student-specific fields)."""

    role: Literal[UserRole.STUDENT] = UserRole.STUDENT
    college_id_number: str
    phone_number: str
    notification_preferences: dict[str, bool]


class WorkerResponse(UserResponseBase):
    """Schema for worker response."""

    role: Literal[UserRole.WORKER] = UserRole.WORKER


class AdminResponse(UserResponseBase):
    """Schema for admin response."""

    role: Literal[UserRole.ADMIN] = UserRole.ADMIN
