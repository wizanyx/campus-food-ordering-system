"""API v1 router aggregator."""

from fastapi import APIRouter

from app.api.v1.endpoints import (
    auth,
    categories,
    favorites,
    menu_items,
    operating_hours,
    orders,
    payments,
    users,
)
from app.core.config import settings
from app.schemas.payment import PublicConfigResponse
from app.services import notifications
from app.services import payments as payment_service

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])
api_router.include_router(users.router, prefix="/users", tags=["Users"])
api_router.include_router(categories.router, prefix="/categories", tags=["Categories"])
api_router.include_router(menu_items.router, prefix="/items", tags=["Menu Items"])
api_router.include_router(orders.router, prefix="/orders", tags=["Orders"])
api_router.include_router(payments.router, prefix="/payments", tags=["Payments"])
api_router.include_router(favorites.router, prefix="/favorites", tags=["Favorites"])
api_router.include_router(
    operating_hours.router, prefix="/operating-hours", tags=["Operating Hours"]
)


# Health check endpoint
@api_router.get("/health", tags=["Health"])
async def health_check() -> dict[str, str]:
    """Health check endpoint."""
    return {"status": "healthy"}


@api_router.get("/config", response_model=PublicConfigResponse, tags=["Health"])
async def public_config() -> PublicConfigResponse:
    """Which optional integrations are configured (no secrets are exposed)."""
    return PublicConfigResponse(
        app_name=settings.APP_NAME,
        stripe_enabled=payment_service.stripe_enabled(),
        email_enabled=notifications.email_enabled(),
        sms_enabled=notifications.sms_enabled(),
    )
