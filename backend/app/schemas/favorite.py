"""Favorite schemas."""

from datetime import datetime

from pydantic import BaseModel, ConfigDict


class FavoriteCreateRequest(BaseModel):
    """Schema for adding favorite."""

    menu_item_id: int


class FavoriteResponse(BaseModel):
    """Schema for favorite response."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    menu_item_id: int
    created_at: datetime
