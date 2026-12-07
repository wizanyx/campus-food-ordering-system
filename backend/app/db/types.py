"""Shared column types."""

from datetime import UTC, datetime
from enum import Enum
from typing import Any

from sqlalchemy import Enum as SAEnum


def str_enum(enum_cls: type[Enum], length: int = 20) -> SAEnum:
    """Store a Python Enum as its string value in a VARCHAR column.

    Values round-trip as enum members (so `user.role.value` works after loading), while the
    database keeps a plain VARCHAR rather than a native PostgreSQL ENUM type.
    """

    def values(cls: Any) -> list[str]:
        return [member.value for member in cls]

    return SAEnum(
        enum_cls,
        native_enum=False,
        create_constraint=False,
        length=length,
        values_callable=values,
        validate_strings=True,
    )


def utcnow() -> datetime:
    """Current UTC time as a naive datetime (columns are TIMESTAMP WITHOUT TIME ZONE)."""
    return datetime.now(UTC).replace(tzinfo=None)
