"""Payment endpoint tests (demo mode and a mocked Stripe)."""

from typing import Any

import pytest
from httpx import AsyncClient

from app.models.user import User
from tests.conftest import auth_header


async def card_order(client: AsyncClient, student: User, menu: dict[str, Any]) -> int:
    response = await client.post(
        "/api/v1/orders",
        json={
            "items": [{"menu_item_id": menu["items"]["Mozzarella Sticks"].id, "quantity": 2}],
            "payment_method": "card",
        },
        headers=auth_header(student),
    )
    order_id: int = response.json()["id"]
    return order_id


async def test_config_reports_demo_mode(client: AsyncClient) -> None:
    response = await client.get("/api/v1/config")
    assert response.status_code == 200
    assert response.json()["stripe_enabled"] is False


async def test_demo_checkout_marks_order_paid(
    client: AsyncClient, student: User, menu: dict[str, Any]
) -> None:
    order_id = await card_order(client, student, menu)
    response = await client.post(
        f"/api/v1/payments/{order_id}/checkout", headers=auth_header(student)
    )
    assert response.status_code == 200
    body = response.json()
    assert body["checkout_url"] is None
    assert body["order"]["payment_status"] == "paid"
    assert body["order"]["paid_at"] is not None


async def test_checkout_rejects_pay_at_pickup_orders(
    client: AsyncClient, student: User, menu: dict[str, Any]
) -> None:
    response = await client.post(
        "/api/v1/orders",
        json={
            "items": [{"menu_item_id": menu["items"]["Mozzarella Sticks"].id}],
            "payment_method": "cash",
        },
        headers=auth_header(student),
    )
    checkout = await client.post(
        f"/api/v1/payments/{response.json()['id']}/checkout", headers=auth_header(student)
    )
    assert checkout.status_code == 400


async def test_cannot_pay_for_someone_elses_order(
    client: AsyncClient,
    make_user,
    menu: dict[str, Any],  # type: ignore[no-untyped-def]
) -> None:
    owner = await make_user()
    other = await make_user()
    order_id = await card_order(client, owner, menu)
    response = await client.post(
        f"/api/v1/payments/{order_id}/checkout", headers=auth_header(other)
    )
    assert response.status_code == 403


async def test_stripe_checkout_flow(
    client: AsyncClient,
    student: User,
    menu: dict[str, Any],
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    from app.services import payments

    monkeypatch.setattr(payments, "stripe_enabled", lambda: True)
    monkeypatch.setattr(
        payments, "create_checkout_session", lambda order: f"https://stripe.test/{order.id}"
    )
    verified: dict[str, bool] = {"value": False}
    monkeypatch.setattr(payments, "verify_checkout_session", lambda order, sid: verified["value"])

    order_id = await card_order(client, student, menu)
    started = await client.post(
        f"/api/v1/payments/{order_id}/checkout", headers=auth_header(student)
    )
    assert started.json()["checkout_url"] == f"https://stripe.test/{order_id}"
    assert started.json()["order"]["payment_status"] == "pending"

    unpaid = await client.post(
        f"/api/v1/payments/{order_id}/confirm",
        json={"session_id": "cs_test_123"},
        headers=auth_header(student),
    )
    assert unpaid.status_code == 402

    verified["value"] = True
    paid = await client.post(
        f"/api/v1/payments/{order_id}/confirm",
        json={"session_id": "cs_test_123"},
        headers=auth_header(student),
    )
    assert paid.status_code == 200
    assert paid.json()["order"]["payment_status"] == "paid"
