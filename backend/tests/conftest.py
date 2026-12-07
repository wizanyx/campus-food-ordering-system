"""Shared pytest fixtures.

Tests run against a real PostgreSQL database (TEST_DATABASE_URL). The database is created
if missing, the schema is rebuilt once per session, and every table is truncated before
each test.
"""

import asyncio
from collections.abc import AsyncIterator, Callable
from typing import Any

import asyncpg
import pytest
from httpx import ASGITransport, AsyncClient
from sqlalchemy import text
from sqlalchemy.engine import make_url
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.pool import NullPool

from app.core.config import settings
from app.core.security import create_access_token, get_password_hash
from app.db.base import Base, get_db
from app.main import app
from app.models.user import User, UserRole
from app.scripts.seed import seed_menu

TEST_DB_URL = settings.TEST_DATABASE_URL
PASSWORD = "password123"

# NullPool: connections are never shared between event loops (pytest-asyncio creates a
# loop per test, and Starlette's TestClient runs the app on its own loop).
engine = create_async_engine(TEST_DB_URL, poolclass=NullPool)
SessionLocal = async_sessionmaker(engine, expire_on_commit=False)


async def _create_database_if_missing() -> None:
    url = make_url(TEST_DB_URL)
    conn = await asyncpg.connect(
        user=url.username,
        password=url.password,
        host=url.host,
        port=url.port,
        database="postgres",
    )
    try:
        exists = await conn.fetchval("SELECT 1 FROM pg_database WHERE datname = $1", url.database)
        if not exists:
            await conn.execute(f'CREATE DATABASE "{url.database}"')
    finally:
        await conn.close()


async def _rebuild_schema() -> None:
    await _create_database_if_missing()
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
        await conn.run_sync(Base.metadata.create_all)


@pytest.fixture(scope="session", autouse=True)
def _schema() -> None:
    asyncio.run(_rebuild_schema())


async def _override_get_db() -> AsyncIterator[AsyncSession]:
    async with SessionLocal() as session:
        yield session


app.dependency_overrides[get_db] = _override_get_db


@pytest.fixture(autouse=True)
async def _clean_tables() -> None:
    tables = ", ".join(t.name for t in Base.metadata.sorted_tables)
    async with engine.begin() as conn:
        await conn.execute(text(f"TRUNCATE {tables} RESTART IDENTITY CASCADE"))


@pytest.fixture
async def db() -> AsyncIterator[AsyncSession]:
    async with SessionLocal() as session:
        yield session


@pytest.fixture
async def client() -> AsyncIterator[AsyncClient]:
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as c:
        yield c


UserFactory = Callable[..., Any]


@pytest.fixture
def make_user(db: AsyncSession) -> UserFactory:
    counter = {"n": 0}

    async def factory(role: UserRole = UserRole.STUDENT, **overrides: Any) -> User:
        counter["n"] += 1
        n = counter["n"]
        data: dict[str, Any] = {
            "email": f"{role.value}{n}@example.com",
            "full_name": f"Test {role.value.title()} {n}",
            "role": role,
            "hashed_password": get_password_hash(PASSWORD),
        }
        if role == UserRole.STUDENT:
            data |= {
                "college_id_number": f"S{n:07d}",
                "phone_number": f"+1330555{n:04d}",
                "notification_preferences": {"email": True, "sms": False, "push": True},
            }
        data |= overrides
        user = User(**data)
        db.add(user)
        await db.commit()
        await db.refresh(user)
        return user

    return factory


def auth_header(user: User) -> dict[str, str]:
    token = create_access_token({"sub": str(user.id), "email": user.email, "role": user.role.value})
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture
async def student(make_user: UserFactory) -> User:
    user: User = await make_user(UserRole.STUDENT)
    return user


@pytest.fixture
async def other_student(make_user: UserFactory) -> User:
    user: User = await make_user(UserRole.STUDENT)
    return user


@pytest.fixture
async def worker(make_user: UserFactory) -> User:
    user: User = await make_user(UserRole.WORKER)
    return user


@pytest.fixture
async def admin(make_user: UserFactory) -> User:
    user: User = await make_user(UserRole.ADMIN)
    return user


@pytest.fixture
async def menu(db: AsyncSession) -> dict[str, Any]:
    """Seed the demo menu and return lookup helpers keyed by item name."""
    from sqlalchemy import select
    from sqlalchemy.orm import selectinload

    from app.models.customization import ItemCustomizationGroup
    from app.models.menu import MenuItem

    await seed_menu(db)
    await db.commit()
    result = await db.execute(
        select(MenuItem).options(
            selectinload(MenuItem.customization_groups).selectinload(ItemCustomizationGroup.options)
        )
    )
    items = {item.name: item for item in result.scalars().all()}
    options = {
        (item.name, option.name): option.id
        for item in items.values()
        for group in item.customization_groups
        for option in group.options
    }
    return {"items": items, "options": options}
