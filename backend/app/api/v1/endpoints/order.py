from typing import List, Any
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload

# Imports
from app import schemas
from app.models.order import Order as OrderModel
from app.models.user import User as UserModel
from app.models.menu import MenuItem as MenuItemModel
from app.db.base import get_db

from datetime import datetime
from pydantic import BaseModel

# Input: Schema for creating an order
class OrderCreate(BaseModel):
    menu_item_id: int
    user_id: int

# Output: Schema for reading an order
class Order(BaseModel):
    id: int
    status: str
    created_at: datetime
    menu_item_id: int

    class Config:
        from_attributes = True

router = APIRouter()

@router.post("/", response_model=schemas.order.Order)
async def place_order(
    order_in: schemas.order.OrderCreate,
    db: AsyncSession = Depends(get_db),
) -> Any:
    """
    Place a new order.
    """
    # 1. Async Check: Does the user exist?
    user_result = await db.execute(select(UserModel).where(UserModel.id == order_in.user_id))
    user = user_result.scalars().first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    # 2. Async Check: Does the item exist?
    item_result = await db.execute(select(MenuItemModel).where(MenuItemModel.id == order_in.menu_item_id))
    item = item_result.scalars().first()
    if not item:
        raise HTTPException(status_code=404, detail="Menu item not found")

    # 3. Create the Order
    new_order = OrderModel(
        user_id=order_in.user_id,
        menu_item_id=order_in.menu_item_id,
        status="Preparing"
    )

    db.add(new_order)
    await db.commit()
    await db.refresh(new_order)
    return new_order

@router.get("/user/{user_id}", response_model=List[schemas.order.Order])
async def read_user_orders(
    user_id: int,
    db: AsyncSession = Depends(get_db),
) -> Any:
    """
    Get order history for a specific user.
    """
    # We use selectinload to fetch the menu_item relationship efficiently in Async
    query = (
        select(OrderModel)
        .options(selectinload(OrderModel.menu_item))
        .where(OrderModel.user_id == user_id)
    )
    result = await db.execute(query)
    return result.scalars().all()
