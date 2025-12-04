"""Authentication schemas."""

from pydantic import BaseModel


class Token(BaseModel):
    """Token response schema."""

    access_token: str
    token_type: str = "bearer"


class TokenData(BaseModel):
    """Token data schema (decoded JWT)."""

    user_id: int
    email: str
    role: str


class LoginRequest(BaseModel):
    """Login request schema."""

    email: str
    password: str
