"""Customization schemas."""

from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field

from app.models.customization import CustomizationType


class CustomizationOptionBase(BaseModel):
    """Base customization option schema."""

    name: str = Field(min_length=1, max_length=100)
    price_modifier: Decimal = Field(ge=0, decimal_places=2, default=Decimal("0.00"))
    max_quantity: int = Field(ge=1, default=1)
    display_order: int = Field(ge=0, default=0)


class CustomizationOptionCreateRequest(CustomizationOptionBase):
    """Schema for creating customization option."""

    pass


class CustomizationOptionUpdateRequest(BaseModel):
    """Schema for updating customization option."""

    name: str | None = Field(None, min_length=1, max_length=100)
    price_modifier: Decimal | None = Field(None, ge=0, decimal_places=2)
    max_quantity: int | None = Field(None, ge=1)
    display_order: int | None = Field(None, ge=0)


class CustomizationOptionResponse(CustomizationOptionBase):
    """Schema for customization option response."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    customization_group_id: int


class CustomizationGroupBase(BaseModel):
    """Base customization group schema."""

    name: str = Field(min_length=1, max_length=100)
    type: CustomizationType
    is_required: bool = False
    min_selections: int = Field(ge=0, default=0)
    max_selections: int = Field(ge=1, default=1)
    display_order: int = Field(ge=0, default=0)


class CustomizationGroupCreateRequest(CustomizationGroupBase):
    """Schema for creating customization group."""

    menu_item_id: int
    options: list[CustomizationOptionCreateRequest] = []


class CustomizationGroupUpdateRequest(BaseModel):
    """Schema for updating customization group."""

    name: str | None = Field(None, min_length=1, max_length=100)
    type: CustomizationType | None = None
    is_required: bool | None = None
    min_selections: int | None = Field(None, ge=0)
    max_selections: int | None = Field(None, ge=1)
    display_order: int | None = Field(None, ge=0)


class CustomizationGroupResponse(CustomizationGroupBase):
    """Schema for customization group response."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    menu_item_id: int
    options: list[CustomizationOptionResponse] = []
