"""Payment schemas."""

from pydantic import BaseModel

from app.schemas.order import OrderDetailResponse  # noqa: TC001


class CheckoutResponse(BaseModel):
    """Result of starting a card payment.

    `checkout_url` is set when the student must complete payment on Stripe's hosted page;
    it is null in demo mode, where the order has already been marked as paid.
    """

    checkout_url: str | None
    order: OrderDetailResponse


class ConfirmPaymentRequest(BaseModel):
    """Stripe Checkout Session to verify."""

    session_id: str


class PublicConfigResponse(BaseModel):
    """Feature flags the frontend needs before login."""

    app_name: str
    stripe_enabled: bool
    email_enabled: bool
    sms_enabled: bool
