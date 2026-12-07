"""Order notifications by email (SendGrid) and SMS (Twilio).

Both providers are optional. When their credentials are not configured the message is
written to the application log instead, so the app runs fully without any API keys.
Failures are logged and never propagate to the request that triggered them.
"""

import asyncio
import logging

from app.core.config import settings
from app.models.order import Order
from app.models.user import User

logger = logging.getLogger(__name__)


def email_enabled() -> bool:
    return bool(settings.SENDGRID_API_KEY)


def sms_enabled() -> bool:
    return bool(
        settings.TWILIO_ACCOUNT_SID and settings.TWILIO_AUTH_TOKEN and settings.TWILIO_PHONE_NUMBER
    )


def _send_email_sync(to: str, subject: str, body: str) -> None:
    from sendgrid import SendGridAPIClient
    from sendgrid.helpers.mail import Mail

    message = Mail(
        from_email=settings.SENDGRID_FROM_EMAIL,
        to_emails=to,
        subject=subject,
        plain_text_content=body,
    )
    SendGridAPIClient(settings.SENDGRID_API_KEY).send(message)


def _send_sms_sync(to: str, body: str) -> None:
    from twilio.rest import Client

    Client(settings.TWILIO_ACCOUNT_SID, settings.TWILIO_AUTH_TOKEN).messages.create(
        to=to, from_=settings.TWILIO_PHONE_NUMBER, body=body
    )


async def send_email(to: str, subject: str, body: str) -> str:
    """Send an email, or log it when SendGrid is not configured. Returns the channel used."""
    if not email_enabled():
        logger.info("[email:console] to=%s subject=%r body=%r", to, subject, body)
        return "console"
    try:
        await asyncio.to_thread(_send_email_sync, to, subject, body)
        return "sendgrid"
    except Exception:
        logger.exception("SendGrid email to %s failed", to)
        return "failed"


async def send_sms(to: str, body: str) -> str:
    """Send an SMS, or log it when Twilio is not configured. Returns the channel used."""
    if not sms_enabled():
        logger.info("[sms:console] to=%s body=%r", to, body)
        return "console"
    try:
        await asyncio.to_thread(_send_sms_sync, to, body)
        return "twilio"
    except Exception:
        logger.exception("Twilio SMS to %s failed", to)
        return "failed"


async def notify_order_ready(user: User, order: Order) -> list[str]:
    """Tell a student their order is ready, honouring their notification preferences."""
    prefs = user.notification_preferences or {}
    subject = f"Order #{order.id} is ready for pickup"
    body = f"Hi {user.full_name}, your order #{order.id} is ready at the Lowry pickup counter."

    sent: list[str] = []
    if prefs.get("email", True):
        sent.append(f"email:{await send_email(user.email, subject, body)}")
    if prefs.get("sms", False) and user.phone_number:
        sent.append(f"sms:{await send_sms(user.phone_number, body)}")
    return sent
