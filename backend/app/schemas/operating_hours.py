"""Operating hours schemas."""

from datetime import time

from pydantic import BaseModel, ConfigDict, Field, ValidationInfo, field_validator


class OperatingHoursBase(BaseModel):
    """Base operating hours schema."""

    day_of_week: int = Field(ge=0, le=6)  # 0=Monday, 6=Sunday
    open_time: time
    close_time: time
    is_active: bool = True

    @field_validator("close_time")
    @classmethod
    def validate_close_after_open(cls, v: time, values: ValidationInfo) -> time:
        """Ensure close time is after open time."""
        if "open_time" in values.data and v <= values.data["open_time"]:
            raise ValueError("close_time must be after open_time")
        return v


class OperatingHoursCreateRequest(OperatingHoursBase):
    """Schema for creating operating hours."""

    pass


class OperatingHoursUpdateRequest(BaseModel):
    """Schema for updating operating hours."""

    open_time: time | None = None
    close_time: time | None = None
    is_active: bool | None = None


class OperatingHoursResponse(OperatingHoursBase):
    """Schema for operating hours response."""

    model_config = ConfigDict(from_attributes=True)

    id: int
