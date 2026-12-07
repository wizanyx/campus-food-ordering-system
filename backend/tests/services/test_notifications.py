"""Notification service tests (console fallback, preferences, provider errors)."""

import logging
from types import SimpleNamespace
from typing import Any

import pytest

from app.services import notifications


def fake_user(**prefs: bool) -> Any:
    return SimpleNamespace(
        email="student@example.com",
        full_name="Sam Student",
        phone_number="+13305550101",
        notification_preferences=prefs,
    )


ORDER: Any = SimpleNamespace(id=42)


async def test_logs_to_console_without_keys(caplog: pytest.LogCaptureFixture) -> None:
    caplog.set_level(logging.INFO, logger="app.services.notifications")
    sent = await notifications.notify_order_ready(fake_user(email=True, sms=True), ORDER)
    assert sent == ["email:console", "sms:console"]
    assert "Order #42 is ready for pickup" in caplog.text


async def test_respects_preferences() -> None:
    assert await notifications.notify_order_ready(fake_user(email=False, sms=False), ORDER) == []
    assert await notifications.notify_order_ready(fake_user(email=True), ORDER) == ["email:console"]


async def test_uses_sendgrid_when_configured(monkeypatch: pytest.MonkeyPatch) -> None:
    calls: list[tuple[str, str, str]] = []
    monkeypatch.setattr(notifications.settings, "SENDGRID_API_KEY", "SG.test")
    monkeypatch.setattr(notifications, "_send_email_sync", lambda *args: calls.append(args))

    assert await notifications.send_email("a@example.com", "Hi", "Body") == "sendgrid"
    assert calls == [("a@example.com", "Hi", "Body")]


async def test_provider_errors_are_swallowed(monkeypatch: pytest.MonkeyPatch) -> None:
    def boom(*_: Any) -> None:
        raise RuntimeError("provider down")

    monkeypatch.setattr(notifications.settings, "TWILIO_ACCOUNT_SID", "AC_test")
    monkeypatch.setattr(notifications.settings, "TWILIO_AUTH_TOKEN", "token")
    monkeypatch.setattr(notifications.settings, "TWILIO_PHONE_NUMBER", "+15550000000")
    monkeypatch.setattr(notifications, "_send_sms_sync", boom)

    assert await notifications.send_sms("+15551112222", "Body") == "failed"
