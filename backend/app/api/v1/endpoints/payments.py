"""Payment endpoints (card payments via Stripe Checkout, or demo mode)."""

from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import require_student
from app.db.base import get_db
from app.models.order import Order, OrderStatus, PaymentMethod, PaymentStatus
from app.models.user import User
from app.realtime.manager import manager
from app.schemas.order import OrderDetailResponse
from app.schemas.payment import CheckoutResponse, ConfirmPaymentRequest
from app.services import order_service, payments

router = APIRouter()


def _response(order: Order, checkout_url: str | None) -> CheckoutResponse:
    return CheckoutResponse(
        checkout_url=checkout_url, order=OrderDetailResponse.model_validate(order)
    )


async def _get_payable_order(db: AsyncSession, order_id: int, student: User) -> Order:
    order = await order_service.get_order_or_404(db, order_id)
    if order.user_id != student.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not your order")
    if order.payment_method != PaymentMethod.CARD:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This order is paid at pickup",
        )
    if order.status == OrderStatus.CANCELLED:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Order was cancelled")
    return order


@router.post("/{order_id}/checkout", response_model=CheckoutResponse)
async def start_checkout(
    order_id: int,
    db: Annotated[AsyncSession, Depends(get_db)],
    current_user: Annotated[User, Depends(require_student)],
) -> CheckoutResponse:
    """Start paying for a card order.

    With Stripe configured this returns a hosted Checkout URL. Without it (demo mode) the
    payment is simulated and the order is returned already marked as paid.
    """
    order = await _get_payable_order(db, order_id, current_user)
    if order.payment_status == PaymentStatus.PAID:
        return _response(order, None)

    if payments.stripe_enabled():
        url = payments.create_checkout_session(order)
        return _response(order, url)

    payments.mark_paid(order)
    await db.commit()
    order = await order_service.get_order_or_404(db, order.id)
    await manager.publish_order("order.updated", order)
    return _response(order, None)


@router.post("/{order_id}/confirm", response_model=CheckoutResponse)
async def confirm_checkout(
    order_id: int,
    body: ConfirmPaymentRequest,
    db: Annotated[AsyncSession, Depends(get_db)],
    current_user: Annotated[User, Depends(require_student)],
) -> CheckoutResponse:
    """Verify a completed Stripe Checkout Session and mark the order as paid."""
    order = await _get_payable_order(db, order_id, current_user)
    if order.payment_status != PaymentStatus.PAID:
        if not payments.stripe_enabled() or not payments.verify_checkout_session(
            order, body.session_id
        ):
            raise HTTPException(
                status_code=status.HTTP_402_PAYMENT_REQUIRED, detail="Payment not completed"
            )
        payments.mark_paid(order)
        await db.commit()
        order = await order_service.get_order_or_404(db, order.id)
        await manager.publish_order("order.updated", order)
    return _response(order, None)
