# Development Guide

## Prerequisites

- Python 3.13+
- Node.js 20+
- Docker Desktop
- Poetry
- npm

## Setup

1. Run setup script:
```bash
   ./setup_dev.sh
```

2. Start development:
```bash
   make run
```

3. Access:
   - Frontend: http://localhost:5173
   - Backend: http://localhost:8000
   - API Docs: http://localhost:8000/docs

## Project Structure

```
wooster-late-night-food/
├── backend/             # FastAPI backend
│   ├── app/             # Application code
│   ├── tests/           # Backend tests
│   └── alembic/         # Database migrations
├── frontend/            # React frontend
│   ├── src/             # Source code
│   └── tests/           # Frontend tests
├── .github/
│   └── workflows/       # CI/CD pipelines
├── Makefile             # Development commands
├── docker-compose.yml   # PostgreSQL setup
└── setup.sh             # Initial setup script
```

## Development Workflow

### Database Migrations
```bash
# Create migration
make db-migrate message="Add new table"

# Apply migration
make db-upgrade

# View history
make db-history
```

### Code Quality
- Linting: `make lint-all`
- Formatting: `make format-all`
- Type checking: `make backend-check`
- Tests: `make test-all`


## API Documentation

When the backend is running, visit:
- **Swagger UI**: http://localhost:8000/api/docs
- **ReDoc**: http://localhost:8000/api/redoc

## Testing

### Testing Strategy

- **Backend**: Pytest with fixtures and factory-boy
- **Frontend**: Vitest for unit/integration, Playwright for E2E
- **Pre-commit**: Fast checks (linting, formatting, type checking)
- **CI**: Comprehensive checks including all tests

### Backend
```bash
cd backend
poetry run pytest
poetry run pytest --cov  # with coverage
```

### Frontend
```bash
cd frontend
npm run test
npm run test:e2e  # E2E tests
```

## Makefile Commands

Run `make help` to see all commands.

## Environment Variables

See `.env.example`, `backend/.env.example`, `frontend/.env.example` for required variables.

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Run checks (`make check-all`)
5. Commit your changes (`git commit -m 'Add amazing feature'`)
6. Push to the branch (`git push origin feature/amazing-feature`)
7. Open a Pull Request
