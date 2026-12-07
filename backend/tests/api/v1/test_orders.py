"""Order endpoint tests: pricing, visibility and the status workflow."""

from typing import Any
from unittest.mock import AsyncMock

import pytest
from httpx import AsyncClient

from app.models.user import User
from tests.conftest import auth_header


def pizza_order(menu: dict[str, Any], quantity: int = 1, method: str = "cash") -> dict[str, Any]:
    opts = menu["options"]
    return {
        "items": [
            {
                "menu_item_id": menu["items"]["Cheese Pizza"].id,
                "quantity": quantity,
                "customizations": [
                    {"customization_option_id": opts[("Cheese Pizza", "Gluten-free")]},
                    {"customization_option_id": opts[("Cheese Pizza", "Pepperoni")]},
                ],
            },
            {"menu_item_id": menu["items"]["Chocolate Chip Cookie"].id, "quantity": 2},
        ],
        "special_instructions": "Extra napkins please",
        "payment_method": method,
    }


async def place(client: AsyncClient, user: User, payload: dict[str, Any]) -> dict[str, Any]:
    response = await client.post("/api/v1/orders", json=payload, headers=auth_header(user))
    assert response.status_code == 201, response.text
    body: dict[str, Any] = response.json()
    return body


async def set_status(client: AsyncClient, staff: User, order_id: int, status: str) -> Any:
    return await client.patch(
        f"/api/v1/orders/{order_id}/status", json={"status": status}, headers=auth_header(staff)
    )


async def test_order_is_priced_on_the_server(
    client: AsyncClient, student: User, menu: dict[str, Any]
) -> None:
    order = await place(client, student, pizza_order(menu, quantity=2))

    # Pizza: 8.50 + 2.00 (gluten-free) + 1.25 (pepperoni) = 11.75 each; cookie 1.75 each
    pizza, cookie = order["items"]
    assert pizza["item_name"] == "Cheese Pizza"
    assert pizza["price_at_time"] == "11.75"
    assert {c["option_name"] for c in pizza["customizations"]} == {"Gluten-free", "Pepperoni"}
    assert cookie["price_at_time"] == "1.75"
    assert order["total_price"] == "27.00"
    assert order["status"] == "pending"
    assert order["payment_status"] == "pending"
    assert order["customer_name"] == student.full_name


async def test_required_choice_must_be_selected(
    client: AsyncClient, student: User, menu: dict[str, Any]
) -> None:
    payload = {
        "items": [{"menu_item_id": menu["items"]["Boneless Wings"].id}],
        "payment_method": "cash",
    }
    response = await client.post("/api/v1/orders", json=payload, headers=auth_header(student))
    assert response.status_code == 400
    assert "Sauce" in response.json()["detail"]


async def test_choice_group_rejects_multiple_selections(
    client: AsyncClient, student: User, menu: dict[str, Any]
) -> None:
    opts = menu["options"]
    payload = {
        "items": [
            {
                "menu_item_id": menu["items"]["Boneless Wings"].id,
                "customizations": [
                    {"customization_option_id": opts[("Boneless Wings", "Buffalo")]},
                    {"customization_option_id": opts[("Boneless Wings", "Honey BBQ")]},
                ],
            }
        ],
        "payment_method": "cash",
    }
    response = await client.post("/api/v1/orders", json=payload, headers=auth_header(student))
    assert response.status_code == 400


async def test_option_from_another_item_is_rejected(
    client: AsyncClient, student: User, menu: dict[str, Any]
) -> None:
    payload = {
        "items": [
            {
                "menu_item_id": menu["items"]["Mozzarella Sticks"].id,
                "customizations": [
                    {"customization_option_id": menu["options"][("Cheese Pizza", "Thin")]}
                ],
            }
        ],
        "payment_method": "cash",
    }
    response = await client.post("/api/v1/orders", json=payload, headers=auth_header(student))
    assert response.status_code == 400


async def test_unavailable_and_unknown_items_are_rejected(
    client: AsyncClient, student: User, admin: User, menu: dict[str, Any]
) -> None:
    cookie = menu["items"]["Chocolate Chip Cookie"]
    await client.patch(
        f"/api/v1/items/{cookie.id}", json={"is_available": False}, headers=auth_header(admin)
    )
    unavailable = await client.post(
        "/api/v1/orders",
        json={"items": [{"menu_item_id": cookie.id}], "payment_method": "cash"},
        headers=auth_header(student),
    )
    assert unavailable.status_code == 400

    unknown = await client.post(
        "/api/v1/orders",
        json={"items": [{"menu_item_id": 9999}], "payment_method": "cash"},
        headers=auth_header(student),
    )
    assert unknown.status_code == 404

    empty = await client.post(
        "/api/v1/orders", json={"items": [], "payment_method": "cash"}, headers=auth_header(student)
    )
    assert empty.status_code == 422


async def test_only_students_place_orders(
    client: AsyncClient, worker: User, menu: dict[str, Any]
) -> None:
    response = await client.post(
        "/api/v1/orders", json=pizza_order(menu), headers=auth_header(worker)
    )
    assert response.status_code == 403


async def test_students_only_see_their_own_orders(
    client: AsyncClient,
    make_user,
    worker: User,
    menu: dict[str, Any],  # type: ignore[no-untyped-def]
) -> None:
    alice = await make_user()
    bob = await make_user()
    alice_order = await place(client, alice, pizza_order(menu))
    await place(client, bob, pizza_order(menu))

    mine = await client.get("/api/v1/orders", headers=auth_header(alice))
    assert [o["id"] for o in mine.json()] == [alice_order["id"]]

    other = await client.get(f"/api/v1/orders/{alice_order['id']}", headers=auth_header(bob))
    assert other.status_code == 403

    staff_view = await client.get("/api/v1/orders", headers=auth_header(worker))
    assert len(staff_view.json()) == 2


async def test_worker_moves_order_through_workflow(
    client: AsyncClient,
    student: User,
    worker: User,
    menu: dict[str, Any],
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    notify = AsyncMock(return_value=["email:console"])
    monkeypatch.setattr("app.api.v1.endpoints.orders.notify_order_ready", notify)

    order = await place(client, student, pizza_order(menu, method="dining_dollars"))
    order_id = order["id"]

    preparing = await set_status(client, worker, order_id, "preparing")
    assert preparing.json()["status"] == "preparing"
    notify.assert_not_called()

    ready = await set_status(client, worker, order_id, "ready")
    assert ready.json()["status"] == "ready"
    assert ready.json()["ready_at"] is not None
    notify.assert_awaited_once()

    completed = await set_status(client, worker, order_id, "completed")
    body = completed.json()
    assert body["status"] == "completed"
    # Dining dollars are collected at pickup
    assert body["payment_status"] == "paid"
    assert body["completed_at"] is not None


async def test_status_filter(
    client: AsyncClient, student: User, worker: User, menu: dict[str, Any]
) -> None:
    first = await place(client, student, pizza_order(menu))
    await place(client, student, pizza_order(menu))
    await set_status(client, worker, first["id"], "ready")

    response = await client.get(
        "/api/v1/orders?status_filter=pending&status_filter=preparing",
        headers=auth_header(worker),
    )
    assert len(response.json()) == 1
    assert response.json()[0]["status"] == "pending"


async def test_invalid_transitions_are_rejected(
    client: AsyncClient, student: User, worker: User, menu: dict[str, Any]
) -> None:
    order = await place(client, student, pizza_order(menu))
    assert (await set_status(client, worker, order["id"], "completed")).status_code == 409
    await set_status(client, worker, order["id"], "ready")
    assert (await set_status(client, worker, order["id"], "preparing")).status_code == 409
    assert (await set_status(client, worker, order["id"], "cancelled")).status_code == 409


async def test_students_cannot_change_status(
    client: AsyncClient, student: User, menu: dict[str, Any]
) -> None:
    order = await place(client, student, pizza_order(menu))
    response = await set_status(client, student, order["id"], "ready")
    assert response.status_code == 403


async def test_student_cancels_pending_order_only(
    client: AsyncClient, student: User, worker: User, menu: dict[str, Any]
) -> None:
    first = await place(client, student, pizza_order(menu))
    cancelled = await client.post(
        f"/api/v1/orders/{first['id']}/cancel", headers=auth_header(student)
    )
    assert cancelled.json()["status"] == "cancelled"

    second = await place(client, student, pizza_order(menu))
    await set_status(client, worker, second["id"], "preparing")
    too_late = await client.post(
        f"/api/v1/orders/{second['id']}/cancel", headers=auth_header(student)
    )
    assert too_late.status_code == 409
