from typing import List, Any
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

# We import the "Contract" (Schemas) and the "Table" (Models)
from app.schemas.menu import MenuItem, MenuItemCreate
from app.models.menu import MenuItem as MenuItemModel
from app.db.base import get_db

router = APIRouter()

@router.get("/", response_model=List[MenuItem])
async def read_menu(
    skip: int = 0,
    limit: int = 100,
    db: AsyncSession = Depends(get_db),
) -> Any:
    """
    Retrieve menu items.
    """
    # Async Query: select * from menu_items where is_available = true
    query = select(MenuItemModel).where(MenuItemModel.is_available == True).offset(skip).limit(limit)
    result = await db.execute(query)

    # Return the data
    return result.scalars().all()

@router.post("/", response_model=MenuItem)
async def create_menu_item(
    item_in: MenuItemCreate,
    db: AsyncSession = Depends(get_db),
) -> Any:
    """
    Create new menu item.
    """
    # Create the model instance
    item = MenuItemModel(**item_in.dict())

    db.add(item)
    await db.commit()
    await db.refresh(item)
    return item
