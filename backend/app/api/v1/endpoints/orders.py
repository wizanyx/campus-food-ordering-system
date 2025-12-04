"""Order endpoints."""

from datetime import datetime
from decimal import Decimal
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.api.deps import get_current_active_user, require_student, require_worker_or_admin
from app.db.base import get_db
from app.models.menu import MenuItem
from app.models.order import Order, OrderItem, OrderItemCustomization, OrderStatus
from app.models.user import User, UserRole
from app.schemas.order import (
    OrderCreateRequest,
    OrderDetailResponse,
    OrderResponse,
    OrderUpdateStatusRequest,
)

router = APIRouter()


@router.get("", response_model=list[OrderResponse])
async def list_orders(
    db: Annotated[AsyncSession, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_active_user)],
    status_filter: OrderStatus | None = None,
    skip: int = 0,
    limit: int = 100,
) -> list[Order]:
    """List orders.

    - Students: See only their own orders
    - Workers/Admins: See all orders
    """
    query = select(Order)

    # Students can only see their own orders
    if current_user.role == UserRole.STUDENT:
        query = query.where(Order.user_id == current_user.id)

    if status_filter:
        query = query.where(Order.status == status_filter)

    query = query.order_by(Order.created_at.desc()).offset(skip).limit(limit)

    result = await db.execute(query)
    return list(result.scalars().all())


@router.post("", response_model=OrderDetailResponse, status_code=status.HTTP_201_CREATED)
async def create_order(
    order_data: OrderCreateRequest,
    db: Annotated[AsyncSession, Depends(get_db)],
    current_user: Annotated[User, Depends(require_student)],
) -> Order:
    """Create a new order (students only)."""
    total_price = Decimal("0")

    # Create order
    order = Order(
        user_id=current_user.id,
        special_instructions=order_data.special_instructions,
        payment_method=order_data.payment_method,
        total_price=Decimal("0"),  # Will calculate
    )
    db.add(order)
    await db.flush()  # Get order ID

    # Add order items
    for item_data in order_data.items:
        # Get menu item
        result = await db.execute(select(MenuItem).where(MenuItem.id == item_data.menu_item_id))
        menu_item = result.scalar_one_or_none()

        if not menu_item:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Menu item {item_data.menu_item_id} not found",
            )

        if not menu_item.is_available:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Menu item '{menu_item.name}' is not available",
            )

        # Calculate price (base + customizations)
        item_price = menu_item.base_price

        # Create order item
        order_item = OrderItem(
            order_id=order.id,
            menu_item_id=menu_item.id,
            quantity=item_data.quantity,
            price_at_time=item_price,  # Will update with customizations
            special_instructions=item_data.special_instructions,
        )
        db.add(order_item)
        await db.flush()  # Get order_item ID

        # Add customizations
        for custom_data in item_data.customizations:
            customization = OrderItemCustomization(
                order_item_id=order_item.id,
                customization_option_id=custom_data.customization_option_id,
                quantity=custom_data.quantity,
            )
            db.add(customization)

            # TODO: Add price_modifier to total

        # Update total
        total_price += item_price * item_data.quantity

    # Update order total
    order.total_price = total_price

    await db.commit()
    await db.refresh(order, ["items"])

    return order


@router.get("/{order_id}", response_model=OrderDetailResponse)
async def get_order(
    order_id: int,
    db: Annotated[AsyncSession, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_active_user)],
) -> Order:
    """Get order details."""
    result = await db.execute(
        select(Order)
        .options(selectinload(Order.items).selectinload(OrderItem.customizations))
        .where(Order.id == order_id)
    )
    order = result.scalar_one_or_none()

    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found",
        )

    # Students can only see their own orders
    if current_user.role == UserRole.STUDENT and order.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to view this order",
        )

    return order


@router.patch("/{order_id}/status", response_model=OrderResponse)
async def update_order_status(
    order_id: int,
    status_data: OrderUpdateStatusRequest,
    db: Annotated[AsyncSession, Depends(get_db)],
    _: Annotated[User, Depends(require_worker_or_admin)],
) -> Order:
    """Update order status (workers/admins only)."""
    result = await db.execute(select(Order).where(Order.id == order_id))
    order = result.scalar_one_or_none()

    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found",
        )

    # Update status
    order.status = status_data.status

    # Set timestamps
    if status_data.status == OrderStatus.READY and not order.ready_at:
        order.ready_at = datetime.utcnow()
        # TODO: Send notification to student
    elif status_data.status == OrderStatus.COMPLETED and not order.completed_at:
        order.completed_at = datetime.utcnow()

    await db.commit()
    await db.refresh(order)

    return order
