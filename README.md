# Wooster Late Night Food Ordering

A full-stack web application for ordering food from Lowry during late-night hours at The College of Wooster.

[![CI](https://github.com/Wooster-CS399-WebDev-F25/naanbinary/actions/workflows/ci.yml/badge.svg)](https://github.com/Wooster-CS399-WebDev-F25/naanbinary/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

## 🎯 Features

- **Student Portal**: Browse menus, place orders, track order status in real-time
- **Worker Dashboard**: View incoming orders, mark orders as ready
- **Admin Panel**: Manage menus, menu items, and user accounts
- **Real-time Notifications**: WebSocket-based instant updates when orders are ready
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## 🏗️ Tech Stack

### Frontend
- **React 19** with TypeScript
- **Vite 7** - Fast build tool and dev server
- **Tailwind CSS 4** - Utility-first CSS framework
- **React Router 7** - Client-side routing
- **TanStack Query** - Server state management
- **Zustand** - Client state management
- **Socket.IO Client** - Real-time WebSocket communication
- **React Hook Form + Zod** - Form handling and validation

### Backend
- **FastAPI 0.121+** - Modern Python web framework
- **Python 3.13** with type hints
- **PostgreSQL 16** - Relational database
- **SQLAlchemy 2.0** (async) - ORM with async support
- **Alembic** - Database migrations
- **Pydantic v2** - Data validation and settings
- **JWT** - Authentication (python-jose)
- **Stripe** - Payment processing
- **SendGrid** - Email notifications
- **Twilio** - SMS notifications

### DevOps & Tools
- **Docker** - Containerization
- **Poetry** - Python dependency management
- **Ruff** - Fast Python linter and formatter
- **ESLint + Prettier** - JavaScript/TypeScript code quality
- **Pytest + Vitest** - Testing frameworks
- **Playwright** - E2E testing
- **GitHub Actions** - CI/CD
- **Vercel** - Frontend hosting
- **Railway** - Backend hosting

## 🚀 Quick Start

### Development Setup
```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/wooster-late-night-food.git
cd wooster-late-night-food

# Run setup script (installs all dependencies and starts database)
./setup_dev.sh

# Start development servers
make run
```

**Access the application:**
- Frontend: http://localhost:5173
- Backend API: http://localhost:8000
- API Documentation: http://localhost:8000/docs

### Production Deployment (Docker)
```bash
# Build and start all services
make docker-prod-build
make docker-prod-up

# View logs
make docker-prod-logs

# Access at http://localhost
```

## 📖 Documentation

- **[Development Guide](DEVELOPMENT.md)** - Local setup, workflow, testing
- **[Deployment Guide](DEPLOYMENT.md)** - Vercel, Railway, Docker deployment
- **[Backend Documentation](backend/README.md)** - API details, database schema
- **[Frontend Documentation](frontend/README.md)** - Component architecture, state management

## 📁 Project Structure
```
wooster-late-night-food/
├── backend/                 # FastAPI backend
│   ├── app/                 # Application code
│   │   ├── api/             # API routes
│   │   ├── core/            # Config, security
│   │   ├── db/              # Database setup
│   │   ├── models/          # SQLAlchemy models
│   │   ├── schemas/         # Pydantic schemas
│   │   └── services/        # Business logic
│   ├── alembic/             # Database migrations
│   ├── tests/               # Backend tests
│   └── Dockerfile           # Production container
├── frontend/                # React frontend
│   ├── src/                 # Source code
│   │   ├── components/      # React components
│   │   ├── pages/           # Route pages
│   │   ├── hooks/           # Custom hooks
│   │   ├── lib/             # Utilities, API client
│   │   └── stores/          # Zustand stores
│   ├── tests/               # Frontend tests
│   └── Dockerfile           # Production container
├── .github/
│   └── workflows/           # CI/CD pipelines
├── docker-compose.yml       # Development database
├── docker-compose.prod.yml  # Production stack
├── Makefile                 # Development commands
├── setup_dev.sh             # Development setup script
├── DEVELOPMENT.md           # Development guide
└── DEPLOYMENT.md            # Deployment guide
```

## 🛠️ Development Commands
```bash
make help              # Show all available commands

# Development
make run               # Start backend + frontend + database
make stop              # Stop database

# Testing
make test-all          # Run all tests
make backend-test      # Backend tests only
make frontend-test     # Frontend tests only
make cov-all          # Run tests with coverage

# Code Quality
make check-all         # Run all checks (lint, format, type-check, tests)
make lint-all          # Lint backend + frontend
make format-all        # Format backend + frontend
make fix-all          # Auto-fix all issues

# Database
make db-migrate        # Create new migration
make db-upgrade        # Apply migrations
make db-history        # View migration history

# Docker (Development)
make docker-up         # Start PostgreSQL
make docker-down       # Stop PostgreSQL
make docker-logs       # View database logs

# Docker (Production)
make docker-prod-build    # Build production images
make docker-prod-up       # Start production stack
make docker-prod-down     # Stop production stack
make docker-prod-logs     # View production logs
```

## 🧪 Testing
```bash
# Run all tests
make test-all

# Backend tests with coverage
cd backend && poetry run pytest --cov --cov-report=html

# Frontend tests with coverage
cd frontend && npm run test:coverage

# E2E tests
cd frontend && npm run test:e2e
```

## 📝 API Documentation

When the backend is running:
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

## 🚢 Deployment

This project supports multiple deployment methods:

### Vercel + Railway (Recommended for Production)
- **Frontend**: Automatically deployed to Vercel on push to `main`
- **Backend**: Automatically deployed to Railway on push to `main`
- See [DEPLOYMENT.md](DEPLOYMENT.md) for full instructions

### Docker (Self-hosted)
```bash
make docker-prod-build
make docker-prod-up
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Run checks (`make check-all`)
5. Commit your changes (`git commit -m 'Add amazing feature'`)
6. Push to the branch (`git push origin feature/amazing-feature`)
7. Open a Pull Request

See [DEVELOPMENT.md](DEVELOPMENT.md) for detailed development workflow.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👥 Authors

**Anany Sachan**
- GitHub: [@wizanyx](https://github.com/wizanyx)
- LinkedIn: [anany-sachan](https://linkedin.com/in/anany-sachan)

**Yajas Kandel**
- GitHub: [@ykande1](https://github.com/ykande1)
- LinkedIn: [yajas-kandel](https://linkedin.com/in/yajaskandel)

**Aayush Rajak**
- GitHub: [@arajak8848](https://github.com/arajak8848)

## 🙏 Acknowledgments

- The College of Wooster Computer Science Department
- FastAPI and React communities
- All contributors and testers

## 📧 Contact

For questions or suggestions, please open an issue.
