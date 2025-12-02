# Backend API

FastAPI-based REST API for the Wooster Late Night Food Ordering System.

## 🏗️ Tech Stack

- **FastAPI 0.121+** - Modern Python web framework
- **Python 3.13** - Latest Python with type hints
- **PostgreSQL 16** - Relational database
- **SQLAlchemy 2.0** (async) - ORM with async support
- **Alembic** - Database migration tool
- **Pydantic v2** - Data validation and settings
- **JWT (python-jose)** - Stateless authentication
- **Stripe** - Payment processing
- **SendGrid** - Email notifications
- **Twilio** - SMS notifications
- **Pytest** - Testing framework
- **Ruff** - Fast Python linter and formatter
- **mypy** - Static type checker

## 📁 Project Structure
```
backend/
├── app/
│   ├── main.py              # FastAPI app entry point
│   ├── core/
│   │   ├── config.py        # Settings (Pydantic)
│   │   └── security.py      # Auth utilities (JWT)
│   ├── db/
│   │   └── base.py          # SQLAlchemy setup, session factory
│   ├── models/              # SQLAlchemy models (database tables)
│   │   └── user.py          # Example: User model
│   ├── schemas/             # Pydantic schemas (request/response)
│   │   └── user.py          # Example: User schemas
│   ├── api/
│   │   └── v1/
│   │       ├── api.py       # Router aggregator
│   │       └── endpoints/   # API route handlers
│   │           ├── auth.py
│   │           ├── users.py
│   │           └── orders.py
│   └── services/            # Business logic layer
├── tests/                   # Pytest tests
│   ├── conftest.py         # Test fixtures
│   ├── factories.py        # Factory-boy factories
│   └── api/                # API endpoint tests
├── alembic/                 # Database migrations
│   ├── env.py              # Alembic environment
│   ├── versions/           # Migration files
│   └── alembic.ini         # Alembic configuration
├── pyproject.toml          # Poetry dependencies & config
├── Dockerfile              # Production container
├── .env.example            # Environment template
└── run.py                  # Development server entry point
```

## 🚀 Setup

### Prerequisites

- Python 3.13+
- Poetry
- PostgreSQL (via Docker)

### Installation
```bash
# Install dependencies
poetry install --with dev

# Copy environment file
cp .env.example .env

# Start PostgreSQL
cd .. && make docker-up

# Run migrations
poetry run alembic upgrade head

# Start development server
poetry run python run.py
```

## 🛠️ Development

### Running the Server
```bash
# Development (auto-reload)
poetry run python run.py
# Server runs at http://localhost:8000

# Production
poetry run gunicorn app.main:app \
  --workers 4 \
  --worker-class uvicorn.workers.UvicornWorker \
  --bind 0.0.0.0:8000
```

### Testing
```bash
# Run all tests
poetry run pytest

# With coverage
poetry run pytest --cov=app --cov-report=html

# Specific test file
poetry run pytest tests/api/test_auth.py

# Specific test function
poetry run pytest tests/api/test_auth.py::test_login

# With verbose output
poetry run pytest -v

# Stop on first failure
poetry run pytest -x
```

### Code Quality
```bash
# Lint
poetry run ruff check .

# Format
poetry run ruff format .

# Type check
poetry run mypy app/

# All checks at once
poetry run ruff check . && \
poetry run ruff format --check . && \
poetry run mypy app/ && \
poetry run pytest
```

### Database Migrations
```bash
# Create new migration
poetry run alembic revision --autogenerate -m "Add orders table"

# Apply migrations
poetry run alembic upgrade head

# Rollback one migration
poetry run alembic downgrade -1

# View current version
poetry run alembic current

# View migration history
poetry run alembic history --verbose
```

## 📡 API Documentation

When running locally, access interactive API documentation:

- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc
- **OpenAPI JSON**: http://localhost:8000/openapi.json

## 🔐 Authentication

The API uses JWT (JSON Web Tokens) for stateless authentication.

### Auth Endpoints
```
POST /api/v1/auth/register   # Register new user
POST /api/v1/auth/login      # Login (returns JWT token)
GET  /api/v1/users/me        # Get current user (requires auth)
```

### Usage Example
```bash
# Register
curl -X POST http://localhost:8000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "username": "testuser",
    "full_name": "Test User"
  }'

# Login
curl -X POST http://localhost:8000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "test@example.com",
    "password": "password123"
  }'

# Response: {"access_token": "eyJ...", "token_type": "bearer"}

# Use token
curl http://localhost:8000/api/v1/users/me \
  -H "Authorization: Bearer eyJ..."
```

## 📊 Database Models

### User Model
```python
class User(Base):
    __tablename__ = "users"
    
    id: int (PK)
    email: str (unique, indexed)
    username: str (unique, indexed)
    hashed_password: str
    full_name: str | None
    role: UserRole (student/worker/admin)
    is_active: bool
    created_at: datetime
    updated_at: datetime
```

### Additional Models (To Be Implemented)

- **MenuItem**: Restaurant menu items
- **Order**: Customer orders
- **OrderItem**: Items in an order
- **Restaurant**: Restaurant information

## 🧪 Testing

Tests are organized by feature:
```
tests/
├── conftest.py           # Pytest fixtures (db, client, etc.)
├── factories.py          # Factory-boy factories for test data
├── api/
│   └── v1/
│       ├── test_auth.py  # Authentication tests
│       └── test_users.py # User endpoint tests
├── models/
│   └── test_user.py      # Model tests
└── services/
    └── test_email.py     # Service tests
```

### Writing Tests
```python
# tests/api/v1/test_users.py
from tests.factories import UserFactory

def test_get_current_user(client, auth_headers):
    """Test getting current user information."""
    response = client.get("/api/v1/users/me", headers=auth_headers)
    assert response.status_code == 200
    data = response.json()
    assert "email" in data
    assert "username" in data

def test_create_user(db_session):
    """Test user creation."""
    user = UserFactory()
    assert user.id is not None
    assert user.email is not None
```

## 🔧 Configuration

Configuration is managed via environment variables and Pydantic Settings.

See `.env.example` for all available options:
```bash
# Database
DATABASE_URL=postgresql+asyncpg://postgres:postgres@localhost:5432/food_ordering

# Security
SECRET_KEY=your-secret-key
JWT_SECRET_KEY=your-jwt-secret-key
JWT_ACCESS_TOKEN_EXPIRE_MINUTES=30

# CORS
CORS_ORIGINS=http://localhost:3000,http://localhost:5173

# External Services
STRIPE_SECRET_KEY=sk_test_...
SENDGRID_API_KEY=SG...
TWILIO_ACCOUNT_SID=AC...
```

## 📝 Code Style

- **Line length**: 100 characters
- **Import order**: stdlib → third-party → local
- **Type hints**: Required for all public functions
- **Docstrings**: Google style for public functions/classes
- **Format**: Ruff (compatible with Black)

Example:
```python
from typing import Optional

from sqlalchemy.ext.asyncio import AsyncSession

from app.models.user import User
from app.schemas.user import UserCreate


async def create_user(
    db: AsyncSession,
    user_in: UserCreate
) -> User:
    """Create a new user.
    
    Args:
        db: Database session
        user_in: User creation data
        
    Returns:
        Created user instance
        
    Raises:
        ValueError: If email already exists
    """
    # Implementation...
```

## 🚀 Deployment

See [DEPLOYMENT.md](../DEPLOYMENT.md) for deployment instructions.

### Quick Deploy

**Railway:**
```bash
# Automatically deployed on push to main
# Railway detects Python + Poetry and builds automatically
```

**Docker:**
```bash
make docker-prod-build
make docker-prod-up
```

## 📄 License

MIT License - see [LICENSE](../LICENSE) file for details.
