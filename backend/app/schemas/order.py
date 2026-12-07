"""Order schemas."""

from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field

from app.models.order import OrderStatus, PaymentMethod, PaymentStatus


class OrderItemCustomizationRequest(BaseModel):
    """Schema for order item customization in order creation."""

    customization_option_id: int
    quantity: int = Field(ge=1, default=1)


class OrderItemCustomizationResponse(BaseModel):
    """Schema for order item customization response."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    customization_option_id: int
    option_name: str
    price_modifier: Decimal
    quantity: int


class OrderItemRequest(BaseModel):
    """Schema for order item in order creation."""

    menu_item_id: int
    quantity: int = Field(ge=1, default=1)
    special_instructions: str | None = Field(None, max_length=500)
    customizations: list[OrderItemCustomizationRequest] = []


class OrderItemResponse(BaseModel):
    """Schema for order item response."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    menu_item_id: int
    item_name: str
    quantity: int
    price_at_time: Decimal
    special_instructions: str | None
    customizations: list[OrderItemCustomizationResponse] = []


class OrderCreateRequest(BaseModel):
    """Schema for creating order."""

    items: list[OrderItemRequest] = Field(min_length=1)
    special_instructions: str | None = Field(None, max_length=1000)
    payment_method: PaymentMethod


class OrderUpdateStatusRequest(BaseModel):
    """Schema for updating order status (worker/admin only)."""

    status: OrderStatus


class OrderResponse(BaseModel):
    """Schema for order response."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    customer_name: str
    status: OrderStatus
    total_price: Decimal
    special_instructions: str | None
    payment_status: PaymentStatus
    payment_method: PaymentMethod | None
    paid_at: datetime | None
    created_at: datetime
    ready_at: datetime | None
    completed_at: datetime | None


class OrderDetailResponse(OrderResponse):
    """Schema for order with items."""

    items: list[OrderItemResponse] = []
