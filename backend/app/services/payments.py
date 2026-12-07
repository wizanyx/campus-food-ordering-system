"""Card payments.

When `STRIPE_SECRET_KEY` is set, card orders are paid through a Stripe Checkout Session
(use a test-mode key). Without a key the app runs in demo mode: card payments are
simulated and marked as paid immediately, so the whole flow works with no accounts.
"""

from datetime import datetime
from typing import Any

from fastapi import HTTPException, status

from app.core.config import settings
from app.models.order import Order, PaymentStatus


def stripe_enabled() -> bool:
    return bool(settings.STRIPE_SECRET_KEY)


def mark_paid(order: Order) -> None:
    order.payment_status = PaymentStatus.PAID
    order.paid_at = datetime.utcnow()


def create_checkout_session(order: Order) -> str:
    """Create a Stripe Checkout Session for an order and return its hosted URL."""
    import stripe

    session: Any = stripe.checkout.Session.create(
        api_key=settings.STRIPE_SECRET_KEY,
        mode="payment",
        client_reference_id=str(order.id),
        metadata={"order_id": str(order.id)},
        line_items=[
            {
                "quantity": item.quantity,
                "price_data": {
                    "currency": "usd",
                    "unit_amount": int(item.price_at_time * 100),
                    "product_data": {"name": item.item_name},
                },
            }
            for item in order.items
        ],
        success_url=(
            f"{settings.FRONTEND_URL}/orders/{order.id}"
            "?checkout=success&session_id={CHECKOUT_SESSION_ID}"
        ),
        cancel_url=f"{settings.FRONTEND_URL}/orders/{order.id}?checkout=cancelled",
    )
    return str(session.url)


def verify_checkout_session(order: Order, session_id: str) -> bool:
    """Return True when the Checkout Session belongs to the order and has been paid."""
    import stripe

    try:
        session: Any = stripe.checkout.Session.retrieve(
            session_id, api_key=settings.STRIPE_SECRET_KEY
        )
    except stripe.StripeError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid checkout session"
        ) from exc

    metadata = session.metadata or {}
    return bool(metadata.get("order_id") == str(order.id) and session.payment_status == "paid")
