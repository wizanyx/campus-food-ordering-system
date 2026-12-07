"""WebSocket order event tests.

Starlette's synchronous TestClient runs HTTP requests and WebSocket sessions on the same
event loop, so events published by one request reach sockets opened by the same client.
"""

from typing import Any

import pytest
from fastapi.testclient import TestClient
from starlette.websockets import WebSocketDisconnect

from app.api.ws import WS_CLOSE_UNAUTHORIZED
from app.core.security import create_access_token
from app.main import app
from app.models.user import User
from tests.conftest import auth_header


def token_for(user: User) -> str:
    return create_access_token({"sub": str(user.id), "role": user.role.value})


def order_payload(menu: dict[str, Any]) -> dict[str, Any]:
    return {
        "items": [{"menu_item_id": menu["items"]["Mozzarella Sticks"].id}],
        "payment_method": "cash",
    }


def test_rejects_missing_or_invalid_token() -> None:
    with TestClient(app) as client:
        for url in ("/ws/orders", "/ws/orders?token=garbage"):
            with pytest.raises(WebSocketDisconnect) as exc, client.websocket_connect(url) as ws:
                ws.receive_json()
            assert exc.value.code == WS_CLOSE_UNAUTHORIZED


def test_staff_and_owner_receive_order_events(
    student: User, worker: User, menu: dict[str, Any]
) -> None:
    with (
        TestClient(app) as client,
        client.websocket_connect(f"/ws/orders?token={token_for(worker)}") as staff_ws,
        client.websocket_connect(f"/ws/orders?token={token_for(student)}") as student_ws,
    ):
        created = client.post(
            "/api/v1/orders", json=order_payload(menu), headers=auth_header(student)
        )
        order_id = created.json()["id"]

        for ws in (staff_ws, student_ws):
            event = ws.receive_json()
            assert event["type"] == "order.created"
            assert event["order"]["id"] == order_id

        client.patch(
            f"/api/v1/orders/{order_id}/status",
            json={"status": "ready"},
            headers=auth_header(worker),
        )
        for ws in (staff_ws, student_ws):
            event = ws.receive_json()
            assert event["type"] == "order.updated"
            assert event["order"]["status"] == "ready"


def test_students_do_not_receive_other_students_events(
    student: User, other_student: User, menu: dict[str, Any]
) -> None:
    with (
        TestClient(app) as client,
        client.websocket_connect(f"/ws/orders?token={token_for(other_student)}") as other_ws,
    ):
        first = client.post(
            "/api/v1/orders", json=order_payload(menu), headers=auth_header(student)
        ).json()
        own = client.post(
            "/api/v1/orders", json=order_payload(menu), headers=auth_header(other_student)
        ).json()

        # The first event received is for the student's own order, not the other one
        event = other_ws.receive_json()
        assert event["order"]["id"] == own["id"]
        assert event["order"]["id"] != first["id"]
