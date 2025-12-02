from fastapi import APIRouter

from app.api.v1.endpoints import menu, order

api_router = APIRouter()

# This prefixes the routes so they become /menu and /orders
api_router.include_router(menu.router, prefix="/menu", tags=["menu"])
api_router.include_router(order.router, prefix="/orders", tags=["orders"])
