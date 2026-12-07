"""Seed the database with demo accounts, a late-night menu and operating hours.

Usage:
    poetry run python -m app.scripts.seed          # add demo data if it is missing
    poetry run python -m app.scripts.seed --reset  # wipe all data first, then seed

All people, emails and phone numbers below are fictional (555 numbers, example.com).
"""

import argparse
import asyncio
from datetime import time
from decimal import Decimal
from typing import Any

from sqlalchemy import select, text
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import get_password_hash
from app.db.base import AsyncSessionLocal, Base, engine
from app.models.customization import (
    CustomizationType,
    ItemCustomizationGroup,
    ItemCustomizationOption,
)
from app.models.menu import MenuCategory, MenuItem
from app.models.operating_hours import OperatingHours
from app.models.user import User, UserRole

DEMO_PASSWORD = "password123"

DEMO_USERS: list[dict[str, Any]] = [
    {
        "email": "student@example.com",
        "full_name": "Sam Student",
        "role": UserRole.STUDENT,
        "college_id_number": "S1000001",
        "phone_number": "+13305550101",
        "notification_preferences": {"email": True, "sms": False, "push": True},
    },
    {
        "email": "student2@example.com",
        "full_name": "Riley Rivera",
        "role": UserRole.STUDENT,
        "college_id_number": "S1000002",
        "phone_number": "+13305550102",
        "notification_preferences": {"email": True, "sms": True, "push": True},
    },
    {"email": "worker@example.com", "full_name": "Wren Worker", "role": UserRole.WORKER},
    {"email": "admin@example.com", "full_name": "Avery Admin", "role": UserRole.ADMIN},
]

Group = tuple[str, CustomizationType, bool, int, int, list[tuple[str, str]]]

SIZE: Group = ("Size", CustomizationType.CHOICE, True, 1, 1, [("Regular", "0"), ("Large", "2.00")])

# category -> list of (name, description, price, customization groups)
MENU: dict[str, list[tuple[str, str, str, list[Group]]]] = {
    "Pizza": [
        (
            "Cheese Pizza",
            "Hand-stretched crust, house tomato sauce and mozzarella. 10 inch.",
            "8.50",
            [
                (
                    "Crust",
                    CustomizationType.CHOICE,
                    True,
                    1,
                    1,
                    [("Classic", "0"), ("Thin", "0"), ("Gluten-free", "2.00")],
                ),
                (
                    "Toppings",
                    CustomizationType.ADDITION,
                    False,
                    0,
                    4,
                    [
                        ("Pepperoni", "1.25"),
                        ("Mushrooms", "0.75"),
                        ("Green peppers", "0.75"),
                        ("Extra cheese", "1.00"),
                    ],
                ),
            ],
        ),
        (
            "Buffalo Chicken Pizza",
            "Buffalo sauce, grilled chicken, mozzarella and a ranch drizzle.",
            "10.25",
            [
                (
                    "Remove",
                    CustomizationType.REMOVAL,
                    False,
                    0,
                    2,
                    [("No ranch", "0"), ("No onions", "0")],
                ),
            ],
        ),
    ],
    "Grill": [
        (
            "Scot Burger",
            "Quarter-pound beef patty, cheddar, lettuce, tomato and Scot sauce on a brioche bun.",
            "7.75",
            [
                (
                    "Cheese",
                    CustomizationType.CHOICE,
                    True,
                    1,
                    1,
                    [("Cheddar", "0"), ("Pepper jack", "0"), ("No cheese", "0")],
                ),
                (
                    "Extras",
                    CustomizationType.ADDITION,
                    False,
                    0,
                    3,
                    [("Bacon", "1.50"), ("Fried egg", "1.00"), ("Jalapeños", "0.50")],
                ),
            ],
        ),
        (
            "Black Bean Burger",
            "Spiced black bean patty with avocado spread, lettuce and tomato. Vegetarian.",
            "7.50",
            [],
        ),
        (
            "Chicken Quesadilla",
            "Grilled chicken, peppers and a three-cheese blend with salsa and sour cream.",
            "8.00",
            [
                (
                    "Remove",
                    CustomizationType.REMOVAL,
                    False,
                    0,
                    2,
                    [("No sour cream", "0"), ("No peppers", "0")],
                ),
            ],
        ),
    ],
    "Wings & Sides": [
        (
            "Boneless Wings",
            "Eight crispy boneless wings tossed in your choice of sauce.",
            "8.25",
            [
                (
                    "Sauce",
                    CustomizationType.CHOICE,
                    True,
                    1,
                    1,
                    [("Buffalo", "0"), ("Honey BBQ", "0"), ("Garlic parmesan", "0")],
                ),
            ],
        ),
        ("Mozzarella Sticks", "Six breaded mozzarella sticks with marinara.", "5.25", []),
        ("Waffle Fries", "Seasoned waffle-cut fries.", "3.50", [SIZE]),
    ],
    "Drinks & Desserts": [
        (
            "Milkshake",
            "Hand-spun with soft serve.",
            "4.50",
            [
                (
                    "Flavor",
                    CustomizationType.CHOICE,
                    True,
                    1,
                    1,
                    [("Vanilla", "0"), ("Chocolate", "0"), ("Oreo", "0.75")],
                ),
            ],
        ),
        ("Chocolate Chip Cookie", "Baked fresh every evening.", "1.75", []),
        ("Iced Tea", "Fresh-brewed, unsweetened.", "2.00", [SIZE]),
    ],
}


async def reset_database() -> None:
    """Delete every row from every table (schema is kept)."""
    async with engine.begin() as conn:
        tables = ", ".join(table.name for table in Base.metadata.sorted_tables)
        await conn.execute(text(f"TRUNCATE {tables} RESTART IDENTITY CASCADE"))


async def seed_users(db: AsyncSession) -> int:
    created = 0
    hashed = get_password_hash(DEMO_PASSWORD)
    for data in DEMO_USERS:
        exists = await db.scalar(select(User).where(User.email == data["email"]))
        if exists is None:
            db.add(User(hashed_password=hashed, **data))
            created += 1
    return created


async def seed_menu(db: AsyncSession) -> int:
    if await db.scalar(select(MenuCategory).limit(1)) is not None:
        return 0

    count = 0
    for order, (category_name, items) in enumerate(MENU.items()):
        category = MenuCategory(name=category_name, display_order=order)
        for name, description, price, groups in items:
            item = MenuItem(name=name, description=description, base_price=Decimal(price))
            for g_order, (g_name, g_type, required, min_sel, max_sel, options) in enumerate(groups):
                item.customization_groups.append(
                    ItemCustomizationGroup(
                        name=g_name,
                        type=g_type,
                        is_required=required,
                        min_selections=min_sel,
                        max_selections=max_sel,
                        display_order=g_order,
                        options=[
                            ItemCustomizationOption(
                                name=o_name, price_modifier=Decimal(o_price), display_order=i
                            )
                            for i, (o_name, o_price) in enumerate(options)
                        ],
                    )
                )
            category.menu_items.append(item)
            count += 1
        db.add(category)
    return count


async def seed_hours(db: AsyncSession) -> int:
    if await db.scalar(select(OperatingHours).limit(1)) is not None:
        return 0
    for day in range(7):
        db.add(OperatingHours(day_of_week=day, open_time=time(20, 0), close_time=time(23, 59)))
    return 7


async def seed(reset: bool = False) -> None:
    if reset:
        await reset_database()
    async with AsyncSessionLocal() as db:
        users = await seed_users(db)
        items = await seed_menu(db)
        hours = await seed_hours(db)
        await db.commit()
    await engine.dispose()
    print(f"Seeded {users} users, {items} menu items, {hours} operating-hour rows.")
    print(f"Demo accounts (password '{DEMO_PASSWORD}'):")
    for data in DEMO_USERS:
        print(f"  {data['role'].value:<8} {data['email']}")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0] if __doc__ else None)
    parser.add_argument("--reset", action="store_true", help="delete all data before seeding")
    args = parser.parse_args()
    asyncio.run(seed(reset=args.reset))


if __name__ == "__main__":
    main()
