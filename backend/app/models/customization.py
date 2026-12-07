"""Customization models."""

from decimal import Decimal
from enum import Enum
from typing import TYPE_CHECKING

from sqlalchemy import ForeignKey, Integer, Numeric, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base
from app.db.types import str_enum

if TYPE_CHECKING:
    from app.models.menu import MenuItem
    from app.models.order import OrderItemCustomization


class CustomizationType(str, Enum):
    """Customization type enumeration."""

    CHOICE = "choice"  # Required choice (e.g., Size: Small/Large)
    REMOVAL = "removal"  # Remove ingredient (e.g., No Mushrooms)
    ADDITION = "addition"  # Add extra (e.g., Extra Cheese +1, +2)


class ItemCustomizationGroup(Base):
    """Item customization group model."""

    __tablename__ = "item_customization_groups"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    menu_item_id: Mapped[int] = mapped_column(
        ForeignKey("menu_items.id"), nullable=False, index=True
    )

    name: Mapped[str] = mapped_column(String(100), nullable=False)
    type: Mapped[CustomizationType] = mapped_column(str_enum(CustomizationType), nullable=False)
    is_required: Mapped[bool] = mapped_column(default=False, nullable=False)

    min_selections: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    max_selections: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    # Relationships
    menu_item: Mapped["MenuItem"] = relationship("MenuItem", back_populates="customization_groups")
    options: Mapped[list["ItemCustomizationOption"]] = relationship(
        "ItemCustomizationOption",
        back_populates="group",
        cascade="all, delete-orphan",
    )

    def __repr__(self) -> str:
        """String representation."""
        return f"<ItemCustomizationGroup {self.name} ({self.type})>"


class ItemCustomizationOption(Base):
    """Item customization option model."""

    __tablename__ = "item_customization_options"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    customization_group_id: Mapped[int] = mapped_column(
        ForeignKey("item_customization_groups.id"),
        nullable=False,
        index=True,
    )

    name: Mapped[str] = mapped_column(String(100), nullable=False)
    price_modifier: Mapped[Decimal] = mapped_column(Numeric(10, 2), default=0, nullable=False)
    max_quantity: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    # Relationships
    group: Mapped["ItemCustomizationGroup"] = relationship(
        "ItemCustomizationGroup", back_populates="options"
    )
    order_item_customizations: Mapped[list["OrderItemCustomization"]] = relationship(
        "OrderItemCustomization",
        back_populates="customization_option",
    )

    def __repr__(self) -> str:
        """String representation."""
        return f"<ItemCustomizationOption {self.name} (+${self.price_modifier})>"
