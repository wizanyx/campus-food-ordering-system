from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app import models, schemas
from app.db.base import get_db

router = APIRouter()


@router.post("/", response_model=schemas.order.Order)
async def place_order(
    order_in: schemas.order.OrderCreate,
    db: AsyncSession = Depends(get_db),
):
    """
    Place a new order.
    """
    # 1. Check if user exists
    result_user = await db.execute(
        select(models.user.User).where(models.user.User.id == order_in.user_id)
    )
    user = result_user.scalars().first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    # 2. Check if item exists
    result_item = await db.execute(
        select(models.menu.MenuItem).where(models.menu.MenuItem.id == order_in.menu_item_id)
    )
    item = result_item.scalars().first()
    if not item:
        raise HTTPException(status_code=404, detail="Menu item not found")

    # 3. Create Order
    # (Skipping balance check for now)
    new_order = models.order.Order(
        user_id=order_in.user_id, menu_item_id=order_in.menu_item_id, status="Preparing"
    )

    db.add(new_order)
    await db.commit()
    await db.refresh(new_order)
    return new_order


@router.get("/user/{user_id}", response_model=list[schemas.order.Order])
async def read_user_orders(
    user_id: int,
    db: AsyncSession = Depends(get_db),
):
    """
    Get order history for a specific user.
    """
    # We use selectinload to tch the menu_item details to avoid async errors
    query = (
        select(models.order.Order)
        .options(selectinload(models.order.Order.menu_item))
        .where(models.order.Order.user_id == user_id)
    )
    result = await db.execute(query)
    return result.scalars().all()
