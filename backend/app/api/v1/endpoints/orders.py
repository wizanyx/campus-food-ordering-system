"""Order endpoints."""

from typing import Annotated

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_active_user, require_student, require_worker_or_admin
from app.db.base import get_db
from app.models.order import Order, OrderStatus
from app.models.user import User, UserRole
from app.realtime.manager import manager
from app.schemas.order import (
    OrderCreateRequest,
    OrderDetailResponse,
    OrderUpdateStatusRequest,
)
from app.services import order_service
from app.services.notifications import notify_order_ready

router = APIRouter()


def _ensure_can_view(order: Order, user: User) -> None:
    if user.role == UserRole.STUDENT and order.user_id != user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to view this order",
        )


@router.get("", response_model=list[OrderDetailResponse])
async def list_orders(
    db: Annotated[AsyncSession, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_active_user)],
    status_filter: Annotated[list[OrderStatus] | None, Query()] = None,
    skip: int = 0,
    limit: int = 100,
) -> list[Order]:
    """List orders, newest first.

    - Students: only their own orders
    - Workers/Admins: all orders (filter with repeated `status_filter` params)
    """
    query = order_service.order_query()

    if current_user.role == UserRole.STUDENT:
        query = query.where(Order.user_id == current_user.id)

    if status_filter:
        query = query.where(Order.status.in_(status_filter))

    query = query.order_by(Order.created_at.desc()).offset(skip).limit(limit)

    result = await db.execute(query)
    return list(result.scalars().all())


@router.post("", response_model=OrderDetailResponse, status_code=status.HTTP_201_CREATED)
async def create_order(
    order_data: OrderCreateRequest,
    db: Annotated[AsyncSession, Depends(get_db)],
    current_user: Annotated[User, Depends(require_student)],
) -> Order:
    """Place a new order (students only). Prices are computed on the server."""
    order = await order_service.create_order(db, current_user, order_data)
    await manager.publish_order("order.created", order)
    return order


@router.get("/{order_id}", response_model=OrderDetailResponse)
async def get_order(
    order_id: int,
    db: Annotated[AsyncSession, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_active_user)],
) -> Order:
    """Get order details."""
    order = await order_service.get_order_or_404(db, order_id)
    _ensure_can_view(order, current_user)
    return order


@router.patch("/{order_id}/status", response_model=OrderDetailResponse)
async def update_order_status(
    order_id: int,
    status_data: OrderUpdateStatusRequest,
    background_tasks: BackgroundTasks,
    db: Annotated[AsyncSession, Depends(get_db)],
    _: Annotated[User, Depends(require_worker_or_admin)],
) -> Order:
    """Advance an order through its workflow (workers/admins only).

    pending -> preparing -> ready -> completed, or cancelled before it is ready.
    """
    order = await order_service.get_order_or_404(db, order_id)
    previous = order.status
    order = await order_service.update_status(db, order, status_data.status)

    if order.status != previous:
        await manager.publish_order("order.updated", order)
        if order.status == OrderStatus.READY:
            background_tasks.add_task(notify_order_ready, order.user, order)

    return order


@router.post("/{order_id}/cancel", response_model=OrderDetailResponse)
async def cancel_order(
    order_id: int,
    db: Annotated[AsyncSession, Depends(get_db)],
    current_user: Annotated[User, Depends(require_student)],
) -> Order:
    """Cancel your own order while it is still pending (students only)."""
    order = await order_service.get_order_or_404(db, order_id)
    _ensure_can_view(order, current_user)
    if order.status != OrderStatus.PENDING:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Only pending orders can be cancelled",
        )
    order = await order_service.update_status(db, order, OrderStatus.CANCELLED)
    await manager.publish_order("order.updated", order)
    return order
