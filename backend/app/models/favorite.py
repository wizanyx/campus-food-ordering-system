"""UserFavoriteItem model."""

from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import DateTime, ForeignKey, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base
from app.db.types import utcnow

if TYPE_CHECKING:
    from app.models.menu import MenuItem
    from app.models.user import User


class UserFavoriteItem(Base):
    """User favorite item model - many-to-many relationship between users and menu items."""

    __tablename__ = "user_favorite_items"
    __table_args__ = (UniqueConstraint("user_id", "menu_item_id", name="uq_user_menu_item"),)

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), nullable=False, index=True)
    menu_item_id: Mapped[int] = mapped_column(
        ForeignKey("menu_items.id"), nullable=False, index=True
    )

    created_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow, nullable=False)

    # Relationships
    user: Mapped["User"] = relationship("User", back_populates="favorite_items")
    menu_item: Mapped["MenuItem"] = relationship("MenuItem", back_populates="favorited_by")

    def __repr__(self) -> str:
        """String representation."""
        return f"<UserFavoriteItem user={self.user_id} item={self.menu_item_id}>"
