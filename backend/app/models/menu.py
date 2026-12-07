"""Menu models - MenuCategory and MenuItem."""

from datetime import datetime
from decimal import Decimal
from typing import TYPE_CHECKING

from sqlalchemy import Boolean, DateTime, ForeignKey, Integer, Numeric, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base
from app.db.types import utcnow

if TYPE_CHECKING:
    from app.models.customization import ItemCustomizationGroup
    from app.models.favorite import UserFavoriteItem
    from app.models.order import OrderItem


class MenuCategory(Base):
    """Menu category model."""

    __tablename__ = "menu_categories"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(100), unique=True, nullable=False)
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    # Relationships
    menu_items: Mapped[list["MenuItem"]] = relationship(
        "MenuItem", back_populates="category", cascade="all, delete-orphan"
    )

    def __repr__(self) -> str:
        """String representation."""
        return f"<MenuCategory {self.name}>"


class MenuItem(Base):
    """Menu item model."""

    __tablename__ = "menu_items"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    category_id: Mapped[int] = mapped_column(
        ForeignKey("menu_categories.id"), nullable=False, index=True
    )

    name: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[str | None] = mapped_column(Text)
    base_price: Mapped[Decimal] = mapped_column(Numeric(10, 2), nullable=False)
    image_url: Mapped[str | None] = mapped_column(String(500))

    is_available: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    created_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=utcnow, onupdate=utcnow, nullable=False
    )

    # Relationships
    category: Mapped["MenuCategory"] = relationship("MenuCategory", back_populates="menu_items")
    customization_groups: Mapped[list["ItemCustomizationGroup"]] = relationship(
        "ItemCustomizationGroup",
        back_populates="menu_item",
        cascade="all, delete-orphan",
    )
    order_items: Mapped[list["OrderItem"]] = relationship("OrderItem", back_populates="menu_item")
    favorited_by: Mapped[list["UserFavoriteItem"]] = relationship(
        "UserFavoriteItem",
        back_populates="menu_item",
        cascade="all, delete-orphan",
    )

    def __repr__(self) -> str:
        """String representation."""
        return f"<MenuItem {self.name} (${self.base_price})>"
