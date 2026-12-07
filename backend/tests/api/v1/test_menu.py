"""Menu category and menu item endpoint tests."""

from typing import Any

from httpx import AsyncClient

from app.models.user import User
from tests.conftest import auth_header


async def test_public_menu_lists_items_with_options(
    client: AsyncClient, menu: dict[str, Any]
) -> None:
    response = await client.get("/api/v1/items")
    assert response.status_code == 200
    items = response.json()
    assert len(items) == len(menu["items"])

    pizza = next(i for i in items if i["name"] == "Cheese Pizza")
    groups = {g["name"]: g for g in pizza["customization_groups"]}
    assert groups["Crust"]["is_required"] is True
    assert [o["name"] for o in groups["Crust"]["options"]] == ["Classic", "Thin", "Gluten-free"]


async def test_item_detail_includes_options(client: AsyncClient, menu: dict[str, Any]) -> None:
    item = menu["items"]["Boneless Wings"]
    response = await client.get(f"/api/v1/items/{item.id}")
    assert response.status_code == 200
    sauce = response.json()["customization_groups"][0]
    assert sauce["name"] == "Sauce"
    assert len(sauce["options"]) == 3


async def test_categories_in_display_order(client: AsyncClient, menu: dict[str, Any]) -> None:
    response = await client.get("/api/v1/categories")
    assert [c["name"] for c in response.json()] == [
        "Pizza",
        "Grill",
        "Wings & Sides",
        "Drinks & Desserts",
    ]


async def test_admin_manages_categories(client: AsyncClient, admin: User) -> None:
    headers = auth_header(admin)
    created = await client.post(
        "/api/v1/categories", json={"name": "Breakfast", "display_order": 5}, headers=headers
    )
    assert created.status_code == 201
    category_id = created.json()["id"]

    duplicate = await client.post("/api/v1/categories", json={"name": "Breakfast"}, headers=headers)
    assert duplicate.status_code == 400

    hidden = await client.patch(
        f"/api/v1/categories/{category_id}", json={"is_active": False}, headers=headers
    )
    assert hidden.json()["is_active"] is False

    public = await client.get("/api/v1/categories")
    assert public.json() == []
    admin_view = await client.get("/api/v1/categories?include_inactive=true")
    assert len(admin_view.json()) == 1

    deleted = await client.delete(f"/api/v1/categories/{category_id}", headers=headers)
    assert deleted.status_code == 204


async def test_admin_manages_menu_items(
    client: AsyncClient, admin: User, menu: dict[str, Any]
) -> None:
    headers = auth_header(admin)
    category_id = menu["items"]["Cheese Pizza"].category_id

    created = await client.post(
        "/api/v1/items",
        json={"name": "Garlic Knots", "base_price": "3.25", "category_id": category_id},
        headers=headers,
    )
    assert created.status_code == 201
    item_id = created.json()["id"]
    assert created.json()["base_price"] == "3.25"

    updated = await client.patch(
        f"/api/v1/items/{item_id}", json={"is_available": False}, headers=headers
    )
    assert updated.json()["is_available"] is False

    public_names = {i["name"] for i in (await client.get("/api/v1/items")).json()}
    assert "Garlic Knots" not in public_names
    all_names = {i["name"] for i in (await client.get("/api/v1/items?available_only=false")).json()}
    assert "Garlic Knots" in all_names

    deleted = await client.delete(f"/api/v1/items/{item_id}", headers=headers)
    assert deleted.status_code == 204


async def test_menu_item_validation(client: AsyncClient, admin: User) -> None:
    headers = auth_header(admin)
    negative = await client.post(
        "/api/v1/items",
        json={"name": "Bad", "base_price": "-1", "category_id": 1},
        headers=headers,
    )
    assert negative.status_code == 422

    no_category = await client.post(
        "/api/v1/items",
        json={"name": "Orphan", "base_price": "1.00", "category_id": 999},
        headers=headers,
    )
    assert no_category.status_code == 400


async def test_students_cannot_edit_menu(
    client: AsyncClient, student: User, menu: dict[str, Any]
) -> None:
    item = menu["items"]["Cheese Pizza"]
    response = await client.patch(
        f"/api/v1/items/{item.id}", json={"name": "Hacked"}, headers=auth_header(student)
    )
    assert response.status_code == 403


async def test_deleting_ordered_item_returns_conflict(
    client: AsyncClient, admin: User, student: User, menu: dict[str, Any]
) -> None:
    item = menu["items"]["Mozzarella Sticks"]
    order = await client.post(
        "/api/v1/orders",
        json={"items": [{"menu_item_id": item.id}], "payment_method": "cash"},
        headers=auth_header(student),
    )
    assert order.status_code == 201

    response = await client.delete(f"/api/v1/items/{item.id}", headers=auth_header(admin))
    assert response.status_code == 409
