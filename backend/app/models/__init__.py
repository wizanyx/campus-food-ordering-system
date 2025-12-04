"""Import all models for Alembic auto-detection."""

from app.models.customization import ItemCustomizationGroup, ItemCustomizationOption
from app.models.favorite import UserFavoriteItem
from app.models.menu import MenuCategory, MenuItem
from app.models.operating_hours import OperatingHours
from app.models.order import Order, OrderItem, OrderItemCustomization
from app.models.user import User

__all__ = [
    "User",
    "MenuCategory",
    "MenuItem",
    "ItemCustomizationGroup",
    "ItemCustomizationOption",
    "Order",
    "OrderItem",
    "OrderItemCustomization",
    "UserFavoriteItem",
    "OperatingHours",
]
