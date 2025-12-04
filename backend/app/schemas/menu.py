"""Menu schemas."""

from datetime import datetime
from decimal import Decimal
from typing import TYPE_CHECKING

from pydantic import BaseModel, ConfigDict, Field

if TYPE_CHECKING:
    from backend.app.schemas.customization import CustomizationGroupResponse

class MenuCategoryBase(BaseModel):
    """Base menu category schema."""

    name: str = Field(min_length=1, max_length=100)
    display_order: int = Field(ge=0, default=0)
    is_active: bool = True


class MenuCategoryCreateRequest(MenuCategoryBase):
    """Schema for creating menu category."""

    pass


class MenuCategoryUpdateRequest(BaseModel):
    """Schema for updating menu category."""

    name: str | None = Field(None, min_length=1, max_length=100)
    display_order: int | None = Field(None, ge=0)
    is_active: bool | None = None


class MenuCategoryResponse(MenuCategoryBase):
    """Schema for menu category response."""

    model_config = ConfigDict(from_attributes=True)

    id: int

class MenuItemBase(BaseModel):
    """Base menu item schema."""

    name: str = Field(min_length=1, max_length=200)
    description: str | None = None
    base_price: Decimal = Field(gt=0, decimal_places=2)
    image_url: str | None = Field(None, max_length=500)
    is_available: bool = True


class MenuItemCreateRequest(MenuItemBase):
    """Schema for creating menu item."""

    category_id: int


class MenuItemUpdateRequest(BaseModel):
    """Schema for updating menu item."""

    category_id: int | None = None
    name: str | None = Field(None, min_length=1, max_length=200)
    description: str | None = None
    base_price: Decimal | None = Field(None, gt=0, decimal_places=2)
    image_url: str | None = Field(None, max_length=500)
    is_available: bool | None = None


class MenuItemResponse(MenuItemBase):
    """Schema for menu item response."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    category_id: int
    created_at: datetime
    updated_at: datetime


class MenuItemDetailResponse(MenuItemResponse):
    """Schema for menu item with customization groups."""

    customization_groups: list["CustomizationGroupResponse"] = []
