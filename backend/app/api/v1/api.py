"""API v1 router aggregator."""

from fastapi import APIRouter

from app.api.v1.endpoints import auth

api_router = APIRouter()

# Include auth router
api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])

# TODO: Add other routers
# api_router.include_router(users.router, prefix="/users", tags=["Users"])
# api_router.include_router(menu_items.router, prefix="/menu-items", tags=["Menu Items"])
# api_router.include_router(orders.router, prefix="/orders", tags=["Orders"])
