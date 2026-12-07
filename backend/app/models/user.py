"""User model."""

from datetime import datetime
from enum import Enum
from typing import TYPE_CHECKING

from sqlalchemy import JSON, Boolean, CheckConstraint, DateTime, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base
from app.db.types import str_enum

if TYPE_CHECKING:
    from app.models.favorite import UserFavoriteItem
    from app.models.order import Order


class UserRole(str, Enum):
    """User role enumeration."""

    STUDENT = "student"
    WORKER = "worker"
    ADMIN = "admin"


class User(Base):
    """User model - handles students, workers, and admins."""

    __tablename__ = "users"
    __table_args__ = (
        # Ensure students have required fields
        CheckConstraint(
            "(role != 'student') OR (college_id_number IS NOT NULL AND phone_number IS NOT NULL)",
            name="student_required_fields",
        ),
        # Ensure non-students don't have college_id_number
        CheckConstraint(
            "(role = 'student') OR (college_id_number IS NULL)",
            name="non_student_no_college_id",
        ),
    )

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)
    hashed_password: Mapped[str] = mapped_column(String(255), nullable=False)
    full_name: Mapped[str] = mapped_column(String(100), nullable=False)
    role: Mapped[UserRole] = mapped_column(
        str_enum(UserRole), nullable=False, default=UserRole.STUDENT
    )

    # Student-specific fields (required for students, null for workers/admins)
    college_id_number: Mapped[str | None] = mapped_column(String(50), unique=True, index=True)
    phone_number: Mapped[str | None] = mapped_column(String(20), unique=True, index=True)

    # Student-specific: notification preferences
    notification_preferences: Mapped[dict[str, bool] | None] = mapped_column(
        JSON, default={"email": True, "sms": True, "push": True}
    )

    # Status
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    # Timestamps
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow,
        nullable=False,
    )

    # Relationships (only meaningful for students)
    orders: Mapped[list["Order"]] = relationship(
        "Order", back_populates="user", cascade="all, delete-orphan"
    )
    favorite_items: Mapped[list["UserFavoriteItem"]] = relationship(
        "UserFavoriteItem",
        back_populates="user",
        cascade="all, delete-orphan",
    )

    def __repr__(self) -> str:
        """String representation."""
        return f"<User {self.email} ({self.role})>"
