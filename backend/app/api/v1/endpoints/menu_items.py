"""Menu item endpoints."""

from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import Select, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.api.deps import require_admin
from app.db.base import get_db
from app.models.customization import ItemCustomizationGroup
from app.models.menu import MenuCategory, MenuItem
from app.models.user import User
from app.schemas.menu import (
    MenuItemCreateRequest,
    MenuItemDetailResponse,
    MenuItemResponse,
    MenuItemUpdateRequest,
)

router = APIRouter()


def _item_query() -> Select[tuple[MenuItem]]:
    """Menu items with their customization groups and options eagerly loaded."""
    return select(MenuItem).options(
        selectinload(MenuItem.customization_groups).selectinload(ItemCustomizationGroup.options)
    )


async def _get_item_or_404(db: AsyncSession, item_id: int) -> MenuItem:
    result = await db.execute(
        _item_query().where(MenuItem.id == item_id).execution_options(populate_existing=True)
    )
    item = result.scalar_one_or_none()
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Menu item not found",
        )
    return item


async def _ensure_category_exists(db: AsyncSession, category_id: int) -> None:
    if await db.get(MenuCategory, category_id) is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="Category does not exist"
        )


@router.get("", response_model=list[MenuItemDetailResponse])
async def list_menu_items(
    db: Annotated[AsyncSession, Depends(get_db)],
    category_id: int | None = None,
    available_only: bool = True,
    skip: int = 0,
    limit: int = 200,
) -> list[MenuItem]:
    """List menu items with their customization options.

    Pass `available_only=false` to include items that are switched off (admin view).
    """
    query = (
        _item_query().join(MenuItem.category).order_by(MenuCategory.display_order, MenuItem.name)
    )

    if category_id:
        query = query.where(MenuItem.category_id == category_id)

    if available_only:
        query = query.where(MenuItem.is_available)

    query = query.offset(skip).limit(limit)

    result = await db.execute(query)
    return list(result.scalars().all())


@router.post("", response_model=MenuItemResponse, status_code=status.HTTP_201_CREATED)
async def create_menu_item(
    item_data: MenuItemCreateRequest,
    db: Annotated[AsyncSession, Depends(get_db)],
    _: Annotated[User, Depends(require_admin)],
) -> MenuItem:
    """Create menu item (admin only)."""
    await _ensure_category_exists(db, item_data.category_id)
    item = MenuItem(**item_data.model_dump())
    db.add(item)
    await db.commit()
    await db.refresh(item)

    return item


@router.get("/{item_id}", response_model=MenuItemDetailResponse)
async def get_menu_item(
    item_id: int,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> MenuItem:
    """Get menu item with customization groups."""
    return await _get_item_or_404(db, item_id)


@router.patch("/{item_id}", response_model=MenuItemResponse)
async def update_menu_item(
    item_id: int,
    update_data: MenuItemUpdateRequest,
    db: Annotated[AsyncSession, Depends(get_db)],
    _: Annotated[User, Depends(require_admin)],
) -> MenuItem:
    """Update menu item (admin only)."""
    result = await db.execute(select(MenuItem).where(MenuItem.id == item_id))
    item = result.scalar_one_or_none()

    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Menu item not found",
        )

    update_dict = update_data.model_dump(exclude_unset=True)
    if update_dict.get("category_id") is not None:
        await _ensure_category_exists(db, update_dict["category_id"])
    for field, value in update_dict.items():
        setattr(item, field, value)

    await db.commit()
    await db.refresh(item)

    return item


@router.delete("/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_menu_item(
    item_id: int,
    db: Annotated[AsyncSession, Depends(get_db)],
    _: Annotated[User, Depends(require_admin)],
) -> None:
    """Delete menu item (admin only)."""
    result = await db.execute(select(MenuItem).where(MenuItem.id == item_id))
    item = result.scalar_one_or_none()

    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Menu item not found",
        )

    await db.delete(item)
    try:
        await db.commit()
    except IntegrityError:
        await db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="This item appears in past orders. Mark it unavailable instead.",
        ) from None


@router.get("/category/{category_id}", response_model=list[MenuItemResponse])
async def list_menu_items_by_category(
    category_id: int,
    db: Annotated[AsyncSession, Depends(get_db)],
    available_only: bool = True,
    skip: int = 0,
    limit: int = 100,
) -> list[MenuItem]:
    """List menu items by category."""
    query = select(MenuItem).where(MenuItem.category_id == category_id)

    if available_only:
        query = query.where(MenuItem.is_available)

    query = query.offset(skip).limit(limit)

    result = await db.execute(query)
    return list(result.scalars().all())
