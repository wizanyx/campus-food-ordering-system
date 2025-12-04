"""Favorite item endpoints."""

from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import require_student
from app.db.base import get_db
from app.models.favorite import UserFavoriteItem
from app.models.menu import MenuItem
from app.models.user import User
from app.schemas.favorite import FavoriteCreateRequest, FavoriteResponse

router = APIRouter()


@router.get("", response_model=list[FavoriteResponse])
async def list_favorites(
    db: Annotated[AsyncSession, Depends(get_db)],
    current_user: Annotated[User, Depends(require_student)],
) -> list[UserFavoriteItem]:
    """List current user's favorite items."""
    result = await db.execute(
        select(UserFavoriteItem)
        .where(UserFavoriteItem.user_id == current_user.id)
        .order_by(UserFavoriteItem.created_at.desc())
    )
    return list(result.scalars().all())


@router.post("", response_model=FavoriteResponse, status_code=status.HTTP_201_CREATED)
async def add_favorite(
    favorite_data: FavoriteCreateRequest,
    db: Annotated[AsyncSession, Depends(get_db)],
    current_user: Annotated[User, Depends(require_student)],
) -> UserFavoriteItem:
    """Add item to favorites."""
    # Check if menu item exists
    result = await db.execute(select(MenuItem).where(MenuItem.id == favorite_data.menu_item_id))
    if not result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Menu item not found",
        )

    # Check if already favorited
    result = await db.execute(
        select(UserFavoriteItem).where(
            UserFavoriteItem.user_id == current_user.id,
            UserFavoriteItem.menu_item_id == favorite_data.menu_item_id,
        )
    )
    if result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Item already in favorites",
        )

    # Add favorite
    favorite = UserFavoriteItem(
        user_id=current_user.id,
        menu_item_id=favorite_data.menu_item_id,
    )
    db.add(favorite)
    await db.commit()
    await db.refresh(favorite)

    return favorite


@router.delete("/{menu_item_id}", status_code=status.HTTP_204_NO_CONTENT)
async def remove_favorite(
    menu_item_id: int,
    db: Annotated[AsyncSession, Depends(get_db)],
    current_user: Annotated[User, Depends(require_student)],
) -> None:
    """Remove item from favorites."""
    result = await db.execute(
        select(UserFavoriteItem).where(
            UserFavoriteItem.user_id == current_user.id,
            UserFavoriteItem.menu_item_id == menu_item_id,
        )
    )
    favorite = result.scalar_one_or_none()

    if not favorite:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Favorite not found",
        )

    await db.delete(favorite)
    await db.commit()
