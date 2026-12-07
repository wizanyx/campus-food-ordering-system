"""In-process WebSocket connection manager.

Students receive events for their own orders; workers and admins receive events for
every order. Connections live in this process's memory, so the API must run as a single
worker process (or be extended with a shared pub/sub such as Redis) for every client to
receive every event.
"""

import logging
from dataclasses import dataclass
from typing import Any, Literal

from fastapi import WebSocket

from app.models.order import Order
from app.models.user import UserRole
from app.schemas.order import OrderDetailResponse

logger = logging.getLogger(__name__)

OrderEventType = Literal["order.created", "order.updated"]


@dataclass(frozen=True)
class Subscriber:
    """Identity attached to an open socket."""

    user_id: int
    role: UserRole

    @property
    def is_staff(self) -> bool:
        return self.role in (UserRole.WORKER, UserRole.ADMIN)


class ConnectionManager:
    """Tracks open sockets and fans order events out to the right users."""

    def __init__(self) -> None:
        self._connections: dict[WebSocket, Subscriber] = {}

    @property
    def connection_count(self) -> int:
        return len(self._connections)

    async def connect(self, websocket: WebSocket, subscriber: Subscriber) -> None:
        await websocket.accept()
        self._connections[websocket] = subscriber

    def disconnect(self, websocket: WebSocket) -> None:
        self._connections.pop(websocket, None)

    def _recipients(self, owner_id: int) -> list[WebSocket]:
        return [
            ws for ws, sub in self._connections.items() if sub.is_staff or sub.user_id == owner_id
        ]

    async def broadcast(self, message: dict[str, Any], owner_id: int) -> None:
        """Send a message to staff and to the order's owner, dropping dead sockets."""
        for websocket in self._recipients(owner_id):
            try:
                await websocket.send_json(message)
            except Exception:  # noqa: BLE001 - a broken socket must not break the request
                logger.info("Dropping closed WebSocket connection")
                self.disconnect(websocket)

    async def publish_order(self, event: OrderEventType, order: Order) -> None:
        payload = OrderDetailResponse.model_validate(order).model_dump(mode="json")
        await self.broadcast({"type": event, "order": payload}, owner_id=order.user_id)


manager = ConnectionManager()
