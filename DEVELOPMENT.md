# Development Guide

Complete guide for setting up and developing the Wooster Late Night Food Ordering application.

## 📋 Table of Contents

- [Prerequisites](#prerequisites)
- [Initial Setup](#initial-setup)
- [Project Structure](#project-structure)
- [Development Workflow](#development-workflow)
- [Database Management](#database-management)
- [Testing](#testing)
- [Code Quality](#code-quality)
- [Troubleshooting](#troubleshooting)

## Prerequisites

Ensure you have the following installed:

- **Python 3.13+** - [Download](https://www.python.org/downloads/)
- **Node.js 20+** - [Download](https://nodejs.org/)
- **Poetry** - Python dependency manager ([Installation](https://python-poetry.org/docs/#installation))
- **Docker Desktop** - For PostgreSQL database ([Download](https://www.docker.com/get-docker/))
- **Git** - Version control

### Verify Installations
```bash
python3 --version    # Should be 3.13+
node --version       # Should be 20+
poetry --version     # Any recent version
docker --version     # Any recent version
```

## Initial Setup

### 1. Clone Repository
```bash
git clone https://github.com/YOUR_USERNAME/wooster-late-night-food.git
cd wooster-late-night-food
```

### 2. Run Setup Script

The setup script will install all dependencies, set up development tools, start the database, and run migrations:
```bash
./setup_dev.sh
```

This script will:
- ✅ Validate all prerequisites
- ✅ Install backend dependencies (Poetry)
- ✅ Install frontend dependencies (npm)
- ✅ Install Playwright browsers
- ✅ Set up pre-commit hooks
- ✅ Create `.env` files from examples
- ✅ Start PostgreSQL container
- ✅ Run database migrations

### 3. Configure Environment Variables

Review and update the generated `.env` files:

**`backend/.env`:**
```bash
DATABASE_URL=postgresql+asyncpg://postgres:postgres@localhost:5432/food_ordering
SECRET_KEY=dev-secret-key-change-in-production
JWT_SECRET_KEY=dev-jwt-secret-key-change-in-production
CORS_ORIGINS=http://localhost:3000,http://localhost:5173
# Add your API keys for Stripe, SendGrid, Twilio
```

**`frontend/.env`:**
```bash
VITE_API_URL=http://localhost:8000
VITE_WS_URL=ws://localhost:8000
VITE_APP_NAME=Late Night Food Ordering
```

### 4. Start Development
```bash
make run
```

This starts:
- PostgreSQL database
- Backend server (http://localhost:8000)
- Frontend dev server (http://localhost:5173)

## Project Structure

### Backend (`backend/`)
```
backend/
├── app/
│   ├── main.py              # FastAPI app entry point
│   ├── core/
│   │   ├── config.py        # Settings (Pydantic)
│   │   └── security.py      # Auth utilities
│   ├── db/
│   │   └── base.py          # Database setup, session
│   ├── models/              # SQLAlchemy models
│   │   └── user.py          # Example: User model
│   ├── schemas/             # Pydantic schemas (request/response)
│   │   └── user.py          # Example: User schemas
│   ├── api/
│   │   └── v1/
│   │       ├── api.py       # Router aggregator
│   │       └── endpoints/   # API route handlers
│   └── services/            # Business logic layer
├── alembic/                 # Database migrations
│   ├── env.py               # Alembic environment
│   └── versions/            # Migration files
├── tests/                   # Pytest tests
│   ├── conftest.py          # Test fixtures
│   └── api/                 # API tests
├── pyproject.toml           # Poetry dependencies
├── Dockerfile               # Production container
└── .env.example             # Environment template
```

### Frontend (`frontend/`)
```
frontend/
├── src/
│   ├── main.tsx            # App entry point
│   ├── App.tsx             # Root component
│   ├── components/         # Reusable components
│   │   ├── common/         # UI primitives (Button, Input)
│   │   ├── layout/         # Layout components
│   │   └── features/       # Feature-specific components
│   ├── pages/              # Route page components
│   ├── hooks/              # Custom React hooks
│   ├── lib/
│   │   ├── api.ts          # Axios instance
│   │   ├── queryClient.ts  # React Query config
│   │   └── utils.ts        # Utility functions
│   ├── services/           # API service functions
│   ├── stores/             # Zustand stores
│   └── types/              # TypeScript type definitions
├── tests/                  # Vitest + Playwright tests
│   ├── setup.ts            # Test setup
│   └── e2e/                # E2E tests
├── package.json            # npm dependencies
├── vite.config.ts          # Vite configuration
├── tsconfig.json           # TypeScript config
├── tailwind.config.js      # Tailwind CSS config
├── Dockerfile              # Production container
└── .env.example            # Environment template
```

## Development Workflow

### Starting Development
```bash
# Start everything (database + backend + frontend)
make run

# Or start services individually:
make docker-up         # Start PostgreSQL only
make backend-run       # Start backend only
make frontend-run      # Start frontend only
```

### Making Changes

1. **Create a feature branch:**
```bash
   git checkout -b feature/your-feature-name
```

2. **Make your changes**

3. **Run tests:**
```bash
   make test-all
```

4. **Run code quality checks:**
```bash
   make check-all
```

5. **Commit (pre-commit hooks will run automatically):**
```bash
   git add .
   git commit -m "feat: add your feature"
```

6. **Push and create PR:**
```bash
   git push origin feature/your-feature-name
```

## Database Management

### Migrations
```bash
# Create a new migration
make db-migrate message="Add orders table"

# Apply pending migrations
make db-upgrade

# Rollback last migration
make db-downgrade

# View migration history
make db-history

# Check current migration version
make db-current

# Reset database (⚠️ deletes all data)
make db-reset
```

### Manual Migration Creation
```bash
cd backend
poetry run alembic revision --autogenerate -m "description"
```

### Accessing PostgreSQL
```bash
# Via Docker exec
docker exec -it food-ordering-db psql -U postgres -d food_ordering

# View all tables
\dt

# Describe table structure
\d table_name

# Exit
\q
```

### Database Status
```bash
# Check database container status
make docker-status

# View database logs
make docker-logs

# Restart database
make docker-restart
```

## Testing

### Backend Testing
```bash
# Run all backend tests
make backend-test

# With coverage
make backend-test-cov

# Specific test file
cd backend
poetry run pytest tests/api/test_auth.py

# Specific test function
poetry run pytest tests/api/test_auth.py::test_login

# With verbose output
poetry run pytest -v

# Stop on first failure
poetry run pytest -x
```

### Frontend Testing
```bash
# Run all unit tests
make frontend-test

# With coverage
make frontend-test-cov

# Watch mode (re-runs on file changes)
cd frontend
npm run test

# With UI
npm run test:ui

# E2E tests
npm run test:e2e

# E2E with UI
npm run test:e2e:ui
```

### Writing Tests

**Backend (Pytest):**
```python
# tests/api/test_users.py
def test_get_current_user(client, auth_headers):
    """Test getting current user info."""
    response = client.get("/api/v1/users/me", headers=auth_headers)
    assert response.status_code == 200
    data = response.json()
    assert "email" in data
```

**Frontend (Vitest):**
```typescript
// src/components/Button.test.tsx
import { render, screen } from '@testing-library/react'
import { Button } from './Button'

test('renders button with text', () => {
  render(<Button>Click me</Button>)
  expect(screen.getByRole('button')).toHaveTextContent('Click me')
})
```

**E2E (Playwright):**
```typescript
// tests/e2e/order-flow.spec.ts
test('user can place order', async ({ page }) => {
  await page.goto('http://localhost:5173')
  await page.click('text=Login')
  // ... complete flow
  await expect(page.locator('text=Order placed!')).toBeVisible()
})
```

## Code Quality

### Linting
```bash
# Lint everything
make lint-all

# Backend only (Ruff)
make backend-lint

# Frontend only (ESLint)
make frontend-lint
```

### Formatting
```bash
# Format everything
make format-all

# Backend only (Ruff)
make backend-format

# Frontend only (Prettier)
make frontend-format
```

### Type Checking
```bash
# Backend (mypy)
cd backend
poetry run mypy app/

# Frontend (TypeScript)
cd frontend
npm run type-check
```

### Auto-fix Issues
```bash
# Fix all auto-fixable issues
make fix-all

# Backend only
make backend-fix

# Frontend only
make frontend-fix
```

### Pre-commit Hooks

Pre-commit hooks run automatically on `git commit`:
- Trailing whitespace removal
- YAML/JSON validation
- Linting (fast checks only)
- Formatting checks

To run manually:
```bash
pre-commit run --all-files
```

### Comprehensive Checks
```bash
# Run all checks (lint, format, type-check, tests)
make check-all

# Backend checks
make backend-check

# Frontend checks
make frontend-check
```

## Troubleshooting

### Port Already in Use
```bash
# Find process using port 8000 (backend)
lsof -i :8000
kill -9 <PID>

# Find process using port 5173 (frontend)
lsof -i :5173
kill -9 <PID>
```

### Database Connection Issues
```bash
# Check if PostgreSQL is running
make docker-status

# Restart database
make docker-restart

# Check logs for errors
make docker-logs

# Reset database (⚠️ deletes data)
make docker-clean
make docker-up
make db-upgrade
```

### Poetry Lock Issues
```bash
cd backend
poetry lock --no-update
poetry install
```

### npm Install Issues
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
```

### Docker Issues
```bash
# Check Docker is running
docker info

# Restart Docker Desktop

# Clean up Docker resources
docker system prune -a
```

### Pre-commit Hook Failures
```bash
# Update pre-commit
pre-commit autoupdate

# Re-install hooks
pre-commit install --install-hooks

# Clear cache
pre-commit clean
```

### Migration Conflicts
```bash
# If you have migration conflicts:
cd backend

# 1. Check current version
poetry run alembic current

# 2. View history
poetry run alembic history

# 3. Downgrade to common point
poetry run alembic downgrade <revision>

# 4. Pull latest migrations
git pull

# 5. Upgrade to head
poetry run alembic upgrade head
```

## Environment-Specific Notes

### macOS

- Install Xcode Command Line Tools: `xcode-select --install`
- Use Homebrew for Python/Node: `brew install python@3.13 node@20`

### Windows

- Use WSL2 for best experience
- Or use Git Bash / PowerShell
- Ensure Docker Desktop uses WSL2 backend

### Linux

- Install build essentials: `sudo apt-get install build-essential`
- Add user to docker group: `sudo usermod -aG docker $USER`

## Additional Resources

- [FastAPI Documentation](https://fastapi.tiangolo.com/)
- [React Documentation](https://react.dev/)
- [SQLAlchemy Documentation](https://docs.sqlalchemy.org/)
- [Vite Documentation](https://vitejs.dev/)
- [Tailwind CSS Documentation](https://tailwindcss.com/)

## Getting Help

1. Check this guide and [DEPLOYMENT.md](DEPLOYMENT.md)
2. Search existing [GitHub Issues](https://github.com/YOUR_USERNAME/wooster-late-night-food/issues)
3. Create a new issue with:
   - Problem description
   - Steps to reproduce
   - Error messages
   - Environment details (OS, Python version, Node version)

## Next Steps

Once your development environment is set up:

1. Review the [backend README](backend/README.md) for API details
2. Review the [frontend README](frontend/README.md) for component architecture
3. Check [DEPLOYMENT.md](DEPLOYMENT.md) for deployment instructions
4. Start building features!

Happy coding! 🚀
