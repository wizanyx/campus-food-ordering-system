"""Order models."""

from datetime import datetime
from decimal import Decimal
from enum import Enum
from typing import TYPE_CHECKING

from sqlalchemy import DateTime, ForeignKey, Integer, Numeric, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base
from app.db.types import str_enum

if TYPE_CHECKING:
    from app.models.customization import ItemCustomizationOption
    from app.models.menu import MenuItem
    from app.models.user import User


class OrderStatus(str, Enum):
    """Order status enumeration."""

    PENDING = "pending"
    PREPARING = "preparing"
    READY = "ready"
    COMPLETED = "completed"
    CANCELLED = "cancelled"


class PaymentStatus(str, Enum):
    """Payment status enumeration."""

    PENDING = "pending"
    PAID = "paid"
    REFUNDED = "refunded"


class PaymentMethod(str, Enum):
    """Payment method enumeration."""

    CASH = "cash"
    CARD = "card"
    DINING_DOLLARS = "dining_dollars"


class Order(Base):
    """Order model."""

    __tablename__ = "orders"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), nullable=False, index=True)

    status: Mapped[OrderStatus] = mapped_column(
        str_enum(OrderStatus), default=OrderStatus.PENDING, nullable=False
    )
    total_price: Mapped[Decimal] = mapped_column(Numeric(10, 2), nullable=False)
    special_instructions: Mapped[str | None] = mapped_column(Text)

    # Payment
    payment_status: Mapped[PaymentStatus] = mapped_column(
        str_enum(PaymentStatus),
        default=PaymentStatus.PENDING,
        nullable=False,
    )
    payment_method: Mapped[PaymentMethod | None] = mapped_column(str_enum(PaymentMethod))
    paid_at: Mapped[datetime | None] = mapped_column(DateTime)

    # Timestamps
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, nullable=False)
    ready_at: Mapped[datetime | None] = mapped_column(DateTime)
    completed_at: Mapped[datetime | None] = mapped_column(DateTime)

    # Relationships
    user: Mapped["User"] = relationship("User", back_populates="orders")
    items: Mapped[list["OrderItem"]] = relationship(
        "OrderItem",
        back_populates="order",
        cascade="all, delete-orphan",
    )

    @property
    def customer_name(self) -> str:
        """Name of the student who placed the order (requires `user` to be loaded)."""
        return self.user.full_name

    def __repr__(self) -> str:
        """String representation."""
        return f"<Order #{self.id} ({self.status}) - ${self.total_price}>"


class OrderItem(Base):
    """Order item model."""

    __tablename__ = "order_items"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    order_id: Mapped[int] = mapped_column(ForeignKey("orders.id"), nullable=False, index=True)
    menu_item_id: Mapped[int] = mapped_column(
        ForeignKey("menu_items.id"), nullable=False, index=True
    )

    # Snapshot of the item name so order history survives menu edits
    item_name: Mapped[str] = mapped_column(String(200), nullable=False, server_default="")
    quantity: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    # Unit price including customizations at the time of ordering
    price_at_time: Mapped[Decimal] = mapped_column(Numeric(10, 2), nullable=False)
    special_instructions: Mapped[str | None] = mapped_column(Text)

    # Relationships
    order: Mapped["Order"] = relationship("Order", back_populates="items")
    menu_item: Mapped["MenuItem"] = relationship("MenuItem", back_populates="order_items")
    customizations: Mapped[list["OrderItemCustomization"]] = relationship(
        "OrderItemCustomization",
        back_populates="order_item",
        cascade="all, delete-orphan",
    )

    def __repr__(self) -> str:
        """String representation."""
        return f"<OrderItem {self.quantity}x {self.item_name} @ ${self.price_at_time}>"


class OrderItemCustomization(Base):
    """Order item customization model."""

    __tablename__ = "order_item_customizations"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    order_item_id: Mapped[int] = mapped_column(
        ForeignKey("order_items.id"), nullable=False, index=True
    )
    customization_option_id: Mapped[int] = mapped_column(
        ForeignKey("item_customization_options.id"),
        nullable=False,
        index=True,
    )

    # Snapshot of the option at the time of ordering
    option_name: Mapped[str] = mapped_column(String(100), nullable=False, server_default="")
    price_modifier: Mapped[Decimal] = mapped_column(
        Numeric(10, 2), nullable=False, server_default="0"
    )
    quantity: Mapped[int] = mapped_column(Integer, default=1, nullable=False)

    # Relationships
    order_item: Mapped["OrderItem"] = relationship("OrderItem", back_populates="customizations")
    customization_option: Mapped["ItemCustomizationOption"] = relationship(
        "ItemCustomizationOption",
        back_populates="order_item_customizations",
    )

    def __repr__(self) -> str:
        """String representation."""
        return f"<OrderItemCustomization {self.quantity}x {self.option_name}>"
