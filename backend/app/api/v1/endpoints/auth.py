"""Authentication endpoints - login, register."""

from typing import Annotated

from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_active_user, require_admin
from app.db.base import get_db
from app.models.user import User
from app.schemas.auth import LoginRequest, Token
from app.schemas.user import (
    AdminCreateRequest,
    AdminResponse,
    StudentRegisterRequest,
    StudentResponse,
    WorkerCreateRequest,
    WorkerResponse,
)
from app.services.auth_service import create_admin, create_worker, login, register_student

router = APIRouter()


# Public Endpoints
@router.post("/login", response_model=Token, status_code=status.HTTP_200_OK)
async def login_endpoint(
    login_data: LoginRequest,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> Token:
    """Login with email and password.

    Returns JWT access token.
    """
    return await login(db, login_data.email, login_data.password)


@router.post(
    "/register/student", response_model=StudentResponse, status_code=status.HTTP_201_CREATED
)
async def register_student_endpoint(
    student_data: StudentRegisterRequest,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> User:
    """Register a new student account.

    Public endpoint - any student can self-register.
    """
    return await register_student(db, student_data)


# Admin-Only Endpoints
@router.post("/register/worker", response_model=WorkerResponse, status_code=status.HTTP_201_CREATED)
async def create_worker_endpoint(
    worker_data: WorkerCreateRequest,
    db: Annotated[AsyncSession, Depends(get_db)],
    _: Annotated[User, Depends(require_admin)],
) -> User:
    """Create a new worker account.

    Admin only - workers cannot self-register.
    """
    return await create_worker(db, worker_data)


@router.post("/register/admin", response_model=AdminResponse, status_code=status.HTTP_201_CREATED)
async def create_admin_endpoint(
    admin_data: AdminCreateRequest,
    db: Annotated[AsyncSession, Depends(get_db)],
    _: Annotated[User, Depends(require_admin)],
) -> User:
    """Create a new admin account.

    Admin only - admins cannot self-register.
    """
    return await create_admin(db, admin_data)


# Test Endpoint
@router.get("/me", response_model=StudentResponse | WorkerResponse | AdminResponse)
async def get_current_user_endpoint(
    current_user: Annotated[User, Depends(get_current_active_user)],
) -> User:
    """Get current user information.

    Protected endpoint - requires authentication.
    """
    return current_user
