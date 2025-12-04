"""OperatingHours model."""

from datetime import time

from sqlalchemy import Boolean, Integer, Time
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class OperatingHours(Base):
    """Operating hours model - defines when orders can be placed."""

    __tablename__ = "operating_hours"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    day_of_week: Mapped[int] = mapped_column(Integer, nullable=False)  # 0=Monday, 6=Sunday
    open_time: Mapped[time] = mapped_column(Time, nullable=False)
    close_time: Mapped[time] = mapped_column(Time, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    def __repr__(self) -> str:
        """String representation."""
        days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
        return f"<OperatingHours {days[self.day_of_week]} {self.open_time}-{self.close_time}>"
