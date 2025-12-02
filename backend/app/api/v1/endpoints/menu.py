from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app import models, schemas
from app.db.base import get_db  # Importing the dependency from your base.py

router = APIRouter()


@router.get("/", response_model=list[schemas.menu.MenuItem])
async def read_menu(
    skip: int = 0,
    limit: int = 100,
    db: AsyncSession = Depends(get_db),
):
    """
    Retrieve menu items (Async version).
    """
    # Create the query
    query = (
        select(models.menu.MenuItem)
        .where(models.menu.MenuItem.is_available == True)
        .offset(skip)
        .limit(limit)
    )

    # Execute the query asynchronously
    result = await db.execute(query)

    # .scalars().all() extracts the actual list of items
    return result.scalars().all()


@router.post("/", response_model=schemas.menu.MenuItem)
async def create_menu_item(
    item_in: schemas.menu.MenuItemCreate,
    db: AsyncSession = Depends(get_db),
):
    """
    Create new menu item.
    """
    new_item = models.menu.MenuItem(**item_in.dict())
    db.add(new_item)
    # Must await the commit
    await db.commit()
    await db.refresh(new_item)
    return new_item
