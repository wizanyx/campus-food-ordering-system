"""Order service - pricing, validation and status transitions."""

from collections import Counter
from datetime import datetime
from decimal import Decimal

from fastapi import HTTPException, status
from sqlalchemy import Select, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.customization import ItemCustomizationGroup
from app.models.menu import MenuItem
from app.models.order import (
    Order,
    OrderItem,
    OrderItemCustomization,
    OrderStatus,
    PaymentMethod,
    PaymentStatus,
)
from app.models.user import User
from app.schemas.order import OrderCreateRequest, OrderItemRequest

# Allowed status transitions for staff. Anything else is rejected with 409.
ALLOWED_TRANSITIONS: dict[OrderStatus, set[OrderStatus]] = {
    OrderStatus.PENDING: {OrderStatus.PREPARING, OrderStatus.READY, OrderStatus.CANCELLED},
    OrderStatus.PREPARING: {OrderStatus.READY, OrderStatus.CANCELLED},
    OrderStatus.READY: {OrderStatus.COMPLETED},
    OrderStatus.COMPLETED: set(),
    OrderStatus.CANCELLED: set(),
}

# Payment methods that are settled in person when the order is picked up
PAY_AT_PICKUP = {PaymentMethod.CASH, PaymentMethod.DINING_DOLLARS}


def order_query() -> Select[tuple[Order]]:
    """Base query that eagerly loads everything an order response needs."""
    return select(Order).options(
        selectinload(Order.user),
        selectinload(Order.items).selectinload(OrderItem.customizations),
    )


async def get_order_or_404(db: AsyncSession, order_id: int) -> Order:
    """Load an order with its items, or raise 404."""
    result = await db.execute(
        order_query().where(Order.id == order_id).execution_options(populate_existing=True)
    )
    order = result.scalar_one_or_none()
    if order is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found")
    return order


def _bad_request(detail: str) -> HTTPException:
    return HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=detail)


async def _load_menu_item(db: AsyncSession, menu_item_id: int) -> MenuItem:
    result = await db.execute(
        select(MenuItem)
        .options(
            selectinload(MenuItem.customization_groups).selectinload(ItemCustomizationGroup.options)
        )
        .where(MenuItem.id == menu_item_id)
    )
    menu_item = result.scalar_one_or_none()
    if menu_item is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Menu item {menu_item_id} not found",
        )
    if not menu_item.is_available:
        raise _bad_request(f"Menu item '{menu_item.name}' is not available")
    return menu_item


def build_order_item(menu_item: MenuItem, item_data: OrderItemRequest) -> OrderItem:
    """Validate customizations against the item's groups and build a priced OrderItem."""
    options_by_id = {
        option.id: (group, option)
        for group in menu_item.customization_groups
        for option in group.options
    }

    selections_per_group: Counter[int] = Counter()
    customizations: list[OrderItemCustomization] = []
    unit_price = Decimal(menu_item.base_price)

    for custom in item_data.customizations:
        if custom.customization_option_id not in options_by_id:
            raise _bad_request(
                f"Option {custom.customization_option_id} is not valid for '{menu_item.name}'"
            )
        group, option = options_by_id[custom.customization_option_id]
        if custom.quantity > option.max_quantity:
            raise _bad_request(f"'{option.name}' allows at most {option.max_quantity}")

        selections_per_group[group.id] += 1
        unit_price += Decimal(option.price_modifier) * custom.quantity
        customizations.append(
            OrderItemCustomization(
                customization_option_id=option.id,
                option_name=option.name,
                price_modifier=option.price_modifier,
                quantity=custom.quantity,
            )
        )

    for group in menu_item.customization_groups:
        count = selections_per_group[group.id]
        minimum = max(group.min_selections, 1 if group.is_required else 0)
        if count < minimum:
            raise _bad_request(f"Please choose an option for '{group.name}' ({menu_item.name})")
        if count > group.max_selections:
            raise _bad_request(f"'{group.name}' allows at most {group.max_selections} selection(s)")

    return OrderItem(
        menu_item_id=menu_item.id,
        item_name=menu_item.name,
        quantity=item_data.quantity,
        price_at_time=unit_price,
        special_instructions=item_data.special_instructions,
        customizations=customizations,
    )


async def create_order(db: AsyncSession, student: User, order_data: OrderCreateRequest) -> Order:
    """Create an order for a student, pricing every line on the server."""
    order_items = [
        build_order_item(await _load_menu_item(db, item.menu_item_id), item)
        for item in order_data.items
    ]
    total = sum((item.price_at_time * item.quantity for item in order_items), Decimal("0"))

    order = Order(
        user_id=student.id,
        special_instructions=order_data.special_instructions,
        payment_method=order_data.payment_method,
        payment_status=PaymentStatus.PENDING,
        total_price=total,
        items=order_items,
    )
    db.add(order)
    await db.commit()
    return await get_order_or_404(db, order.id)


async def update_status(db: AsyncSession, order: Order, new_status: OrderStatus) -> Order:
    """Move an order to a new status, enforcing the allowed workflow."""
    current = OrderStatus(order.status)
    if new_status == current:
        return order
    if new_status not in ALLOWED_TRANSITIONS[current]:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Cannot change order from '{current.value}' to '{new_status.value}'",
        )

    now = datetime.utcnow()
    order.status = new_status
    if new_status == OrderStatus.READY:
        order.ready_at = now
    elif new_status == OrderStatus.COMPLETED:
        order.completed_at = now
        # Cash / dining dollars are collected at the counter on pickup
        if order.payment_method in PAY_AT_PICKUP and order.payment_status == PaymentStatus.PENDING:
            order.payment_status = PaymentStatus.PAID
            order.paid_at = now

    await db.commit()
    return await get_order_or_404(db, order.id)
