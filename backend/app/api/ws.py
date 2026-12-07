"""WebSocket endpoint for real-time order updates."""

from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from jose import JWTError

from app.core.security import decode_access_token
from app.models.user import UserRole
from app.realtime.manager import Subscriber, manager

router = APIRouter()

# Custom close code (4000-4999 range is reserved for applications)
WS_CLOSE_UNAUTHORIZED = 4401


@router.websocket("/ws/orders")
async def order_updates(websocket: WebSocket, token: str = "") -> None:
    """Stream order events to the authenticated user.

    Browsers cannot set headers on WebSocket requests, so the JWT is passed as the
    `token` query parameter. Messages look like
    `{"type": "order.updated", "order": {...OrderDetailResponse}}`.
    """
    try:
        payload = decode_access_token(token)
        subscriber = Subscriber(user_id=int(payload["sub"]), role=UserRole(payload["role"]))
    except (JWTError, KeyError, ValueError):
        await websocket.close(code=WS_CLOSE_UNAUTHORIZED)
        return

    await manager.connect(websocket, subscriber)
    try:
        while True:
            # Clients may send keep-alive pings; anything received is ignored.
            await websocket.receive_text()
    except WebSocketDisconnect:
        pass
    finally:
        manager.disconnect(websocket)
