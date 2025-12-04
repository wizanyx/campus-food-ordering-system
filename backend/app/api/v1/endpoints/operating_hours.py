"""Operating hours endpoints."""

from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import require_admin
from app.db.base import get_db
from app.models.operating_hours import OperatingHours
from app.models.user import User
from app.schemas.operating_hours import (
    OperatingHoursCreateRequest,
    OperatingHoursResponse,
    OperatingHoursUpdateRequest,
)

router = APIRouter()


@router.get("", response_model=list[OperatingHoursResponse])
async def list_operating_hours(
    db: Annotated[AsyncSession, Depends(get_db)],
    active_only: bool = True,
) -> list[OperatingHours]:
    """List operating hours."""
    query = select(OperatingHours).order_by(OperatingHours.day_of_week)

    if active_only:
        query = query.where(OperatingHours.is_active)

    result = await db.execute(query)
    return list(result.scalars().all())


@router.post("", response_model=OperatingHoursResponse, status_code=status.HTTP_201_CREATED)
async def create_operating_hours(
    hours_data: OperatingHoursCreateRequest,
    db: Annotated[AsyncSession, Depends(get_db)],
    _: Annotated[User, Depends(require_admin)],
) -> OperatingHours:
    """Create operating hours (admin only)."""
    hours = OperatingHours(**hours_data.model_dump())
    db.add(hours)
    await db.commit()
    await db.refresh(hours)

    return hours


@router.get("/{hours_id}", response_model=OperatingHoursResponse)
async def get_operating_hours(
    hours_id: int,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> OperatingHours:
    """Get operating hours by ID."""
    result = await db.execute(select(OperatingHours).where(OperatingHours.id == hours_id))
    hours = result.scalar_one_or_none()

    if not hours:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Operating hours not found",
        )

    return hours


@router.patch("/{hours_id}", response_model=OperatingHoursResponse)
async def update_operating_hours(
    hours_id: int,
    update_data: OperatingHoursUpdateRequest,
    db: Annotated[AsyncSession, Depends(get_db)],
    _: Annotated[User, Depends(require_admin)],
) -> OperatingHours:
    """Update operating hours (admin only)."""
    result = await db.execute(select(OperatingHours).where(OperatingHours.id == hours_id))
    hours = result.scalar_one_or_none()

    if not hours:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Operating hours not found",
        )

    for field, value in update_data.model_dump(exclude_unset=True).items():
        setattr(hours, field, value)

    await db.commit()
    await db.refresh(hours)

    return hours


@router.delete("/{hours_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_operating_hours(
    hours_id: int,
    db: Annotated[AsyncSession, Depends(get_db)],
    _: Annotated[User, Depends(require_admin)],
) -> None:
    """Delete operating hours (admin only)."""
    result = await db.execute(select(OperatingHours).where(OperatingHours.id == hours_id))
    hours = result.scalar_one_or_none()
    if not hours:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Operating hours not found",
        )

    await db.delete(hours)
    await db.commit()
