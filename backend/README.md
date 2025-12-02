# Backend API

FastAPI-based REST API for the Wooster Late Night Food Ordering System.

## 🏗️ Tech Stack

- **FastAPI 0.121+** - Modern Python web framework
- **Python 3.13** - Latest Python with type hints
- **PostgreSQL 16** - Relational database
- **SQLAlchemy 2.0** (async) - ORM with async support
- **Alembic** - Database migration tool
- **Pydantic v2** - Data validation and settings
- **JWT** - Stateless authentication
- **Pytest** - Testing framework
- **Ruff** - Fast Python linter and formatter

## 📁 Project Structure
```
backend/
├── app/
│   ├── api/              # API routes
│   │   ├── deps.py       # Dependencies (auth, db)
│   │   └── v1/
│   │       ├── api.py    # Router aggregator
│   │       └── endpoints/
│   ├── core/             # Core functionality
│   │   ├── config.py     # Settings (Pydantic)
│   │   └── security.py   # Auth utilities
│   ├── db/               # Database
│   │   └── base.py       # SQLAlchemy setup
│   ├── models/           # SQLAlchemy models
│   ├── schemas/          # Pydantic schemas
│   └── services/         # Business logic
├── tests/                # Test files
├── alembic/              # Database migrations
├── pyproject.toml        # Dependencies & config
├── .env.example          # Environment template
└── run.py                # Dev server entry point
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

# Watch mode
poetry run pytest-watch
```

### Code Quality
```bash
# Lint
poetry run ruff check .

# Format
poetry run ruff format .

# Type check
poetry run mypy app/

# All checks
poetry run ruff check . && \
poetry run ruff format --check . && \
poetry run mypy app/ && \
poetry run pytest
```

### Database Migrations
```bash
# Create new migration
poetry run alembic revision --autogenerate -m "description"

# Apply migrations
poetry run alembic upgrade head

# Rollback
poetry run alembic downgrade -1

# View current version
poetry run alembic current

# View history
poetry run alembic history
```

## 📡 API Documentation

When running locally:
- **Swagger UI**: http://localhost:8000/api/docs
- **ReDoc**: http://localhost:8000/api/redoc
- **OpenAPI JSON**: http://localhost:8000/api/v1/openapi.json

## 🔐 Authentication

The API uses JWT (JSON Web Tokens) for authentication.

### Endpoints
```
POST /api/v1/auth/register   # Register new user
POST /api/v1/auth/login      # Login (returns JWT)
GET  /api/v1/users/me        # Get current user (requires auth)
```

### Usage
```bash
# Register
curl -X POST http://localhost:8000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "password": "password123", "first_name": "Test", "last_name": "User"}'

# Login
curl -X POST http://localhost:8000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "test@example.com", "password": "password123"}'

# Use token
curl http://localhost:8000/api/v1/users/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## 📊 Database Schema
```
users
  - id (PK)
  - email (unique)
  - hashed_password
  - first_name
  - last_name
  - role (customer/worker/admin)
  - created_at
  - updated_at

restaurants
  - id (PK)
  - name
  - description
  - is_open
  - created_at

menu_items
  - id (PK)
  - restaurant_id (FK)
  - name
  - description
  - price
  - is_available

orders
  - id (PK)
  - user_id (FK)
  - restaurant_id (FK)
  - status (pending/confirmed/ready/completed)
  - total_amount
  - created_at
```

## 🧪 Testing

Tests are organized by feature:
```
tests/
├── conftest.py           # Pytest fixtures
├── factories.py          # Factory-boy factories
├── api/
│   └── v1/
│       ├── test_auth.py
│       └── test_users.py
├── models/
│   └── test_user.py
└── services/
    └── test_email.py
```

### Writing Tests
```python
from tests.factories import UserFactory

def test_create_user(client, db_session):
    """Test user creation."""
    user = UserFactory()
    assert user.id is not None
    assert user.email is not None
```

## 🔧 Configuration

Configuration is managed via environment variables and Pydantic Settings.

See `.env.example` for all available options.

## 📝 Code Style

- **Line length**: 100 characters
- **Import order**: stdlib, third-party, local
- **Type hints**: Required for all functions
- **Docstrings**: Google style for public functions

## 🚀 Deployment

See main README for deployment instructions.

## 📄 License

MIT License - see [LICENSE](../LICENSE) file for details.
