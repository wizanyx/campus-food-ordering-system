"""Authentication service - handles login, registration, and token generation."""

from datetime import timedelta

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.security import create_access_token, get_password_hash, verify_password
from app.models.user import User, UserRole
from app.schemas.auth import Token
from app.schemas.user import AdminCreateRequest, StudentRegisterRequest, WorkerCreateRequest


# Authentication
async def authenticate_user(db: AsyncSession, email: str, password: str) -> User | None:
    """Authenticate a user by email and password.

    Args:
        db: Database session
        email: User email
        password: Plain text password

    Returns:
        User object if authentication successful, None otherwise
    """
    result = await db.execute(select(User).where(User.email == email))
    user = result.scalar_one_or_none()

    if not user:
        return None

    if not verify_password(password, user.hashed_password):
        return None

    if not user.is_active:
        return None

    return user


def generate_token(user: User) -> Token:
    """Generate JWT token for authenticated user.

    Args:
        user: Authenticated user

    Returns:
        Token object with access_token
    """
    access_token_expires = timedelta(minutes=settings.JWT_ACCESS_TOKEN_EXPIRE_MINUTES)

    token_data = {
        "sub": str(user.id),  # subject (user_id)
        "email": user.email,
        "role": user.role.value,
    }

    access_token = create_access_token(data=token_data, expires_delta=access_token_expires)

    return Token(access_token=access_token, token_type="bearer")


async def login(db: AsyncSession, email: str, password: str) -> Token:
    """Login user and return JWT token.

    Args:
        db: Database session
        email: User email
        password: Plain text password

    Returns:
        Token object

    Raises:
        HTTPException: If authentication fails
    """
    user = await authenticate_user(db, email, password)

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    return generate_token(user)


# Registration
async def register_student(db: AsyncSession, student_data: StudentRegisterRequest) -> User:
    """Register a new student user.

    Args:
        db: Database session
        student_data: Student registration data

    Returns:
        Created user object

    Raises:
        HTTPException: If email or college_id already exists
    """
    # Check if email already exists
    result = await db.execute(select(User).where(User.email == student_data.email))
    if result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered",
        )

    # Check if college_id already exists
    result = await db.execute(
        select(User).where(User.college_id_number == student_data.college_id_number)
    )
    if result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="College ID already registered",
        )

    # Check if phone already exists
    result = await db.execute(select(User).where(User.phone_number == student_data.phone_number))
    if result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Phone number already registered",
        )

    # Create user
    user = User(
        email=student_data.email,
        hashed_password=get_password_hash(student_data.password),
        full_name=student_data.full_name,
        role=UserRole.STUDENT,
        college_id_number=student_data.college_id_number,
        phone_number=student_data.phone_number,
        notification_preferences=student_data.notification_preferences
        or {"email": True, "sms": False, "push": True},
    )

    db.add(user)
    await db.commit()
    await db.refresh(user)

    return user


async def create_worker(db: AsyncSession, worker_data: WorkerCreateRequest) -> User:
    """Create a new worker user (admin only).

    Args:
        db: Database session
        worker_data: Worker creation data

    Returns:
        Created user object

    Raises:
        HTTPException: If email already exists
    """
    # Check if email already exists
    result = await db.execute(select(User).where(User.email == worker_data.email))
    if result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered",
        )

    # Create worker
    user = User(
        email=worker_data.email,
        hashed_password=get_password_hash(worker_data.password),
        full_name=worker_data.full_name,
        role=UserRole.WORKER,
    )

    db.add(user)
    await db.commit()
    await db.refresh(user)

    return user


async def create_admin(db: AsyncSession, admin_data: AdminCreateRequest) -> User:
    """Create a new admin user (admin only).

    Args:
        db: Database session
        admin_data: Admin creation data

    Returns:
        Created user object

    Raises:
        HTTPException: If email already exists
    """
    # Check if email already exists
    result = await db.execute(select(User).where(User.email == admin_data.email))
    if result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered",
        )

    # Create admin
    user = User(
        email=admin_data.email,
        hashed_password=get_password_hash(admin_data.password),
        full_name=admin_data.full_name,
        role=UserRole.ADMIN,
    )

    db.add(user)
    await db.commit()
    await db.refresh(user)

    return user
