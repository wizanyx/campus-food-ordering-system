"""Password hashing and JWT helper tests."""

from datetime import timedelta

import pytest
from jose import JWTError

from app.core.security import (
    create_access_token,
    decode_access_token,
    get_password_hash,
    verify_password,
)


def test_password_hash_round_trip() -> None:
    hashed = get_password_hash("correct horse battery staple")
    assert hashed != "correct horse battery staple"
    assert verify_password("correct horse battery staple", hashed)
    assert not verify_password("wrong", hashed)


def test_long_passwords_are_supported() -> None:
    long_password = "x" * 100
    assert verify_password(long_password, get_password_hash(long_password))


def test_malformed_hash_does_not_raise() -> None:
    assert verify_password("anything", "not-a-bcrypt-hash") is False


def test_token_round_trip() -> None:
    token = create_access_token({"sub": "7", "role": "worker"})
    payload = decode_access_token(token)
    assert payload["sub"] == "7"
    assert payload["role"] == "worker"


def test_expired_token_is_rejected() -> None:
    token = create_access_token({"sub": "7"}, expires_delta=timedelta(seconds=-1))
    with pytest.raises(JWTError):
        decode_access_token(token)
