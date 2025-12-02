# Wooster Late Night Food Ordering

A full-stack web application for ordering food from Lowry during late-night hours at The College of Wooster.

[![CI](https://github.com/YOUR_USERNAME/wooster-late-night-food/actions/workflows/ci.yml/badge.svg)](https://github.com/YOUR_USERNAME/wooster-late-night-food/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

## 🎯 Features

- **Student Portal**: Browse menus, place orders, track order status in real-time
- **Worker Dashboard**: View incoming orders, mark orders as ready
- **Admin Panel**: Manage menus, menu items, and user accounts
- **Real-time Notifications**: WebSocket-based instant updates when orders are ready
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## 🏗️ Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** - Fast build tool and dev server
- **TailwindCSS** - Utility-first CSS framework
- **React Router** - Client-side routing
- **React Query** - Server state management
- **Zustand** - Client state management
- **Socket.IO** - Real-time WebSocket communication

### Backend
- **FastAPI** - Modern Python web framework
- **Python 3.13** with type hints
- **PostgreSQL** - Relational database
- **SQLAlchemy** (async) - ORM
- **Alembic** - Database migrations
- **Pydantic v2** - Data validation
- **JWT** - Authentication

### DevOps & Tools
- **Docker** - PostgreSQL containerization
- **Poetry** - Python dependency management
- **Ruff** - Fast Python linter
- **ESLint + Prettier** - JavaScript/TypeScript code quality
- **Pytest + Vitest** - Testing frameworks
- **GitHub Actions** - CI/CD

## 🚀 Quick Start

### Prerequisites

- Python 3.13+
- Node.js 20+
- Docker & Docker Compose
- Poetry

### Installation

1. **Clone the repository**
```bash
   git clone https://github.com/YOUR_USERNAME/wooster-late-night-food.git
   cd wooster-late-night-food
```

2. **Run setup script**
```bash
   ./setup.sh --dev
```

3. **Start PostgreSQL and development servers**
```bash
   make run
```

4. **Access the application**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:8000
   - API Documentation: http://localhost:8000/api/docs

## 📁 Project Structure
```
wooster-late-night-food/
├── backend/              # FastAPI backend
│   ├── app/             # Application code
│   ├── tests/           # Backend tests
│   └── alembic/         # Database migrations
├── frontend/            # React frontend
│   ├── src/            # Source code
│   └── tests/          # Frontend tests
├── .github/
│   └── workflows/      # CI/CD pipelines
├── Makefile            # Development commands
├── docker-compose.yml  # PostgreSQL setup
└── setup.sh           # Initial setup script
```

## 🛠️ Development

### Available Commands
```bash
make help              # Get a list of all available commands
```

### Running Tests
```bash
# All tests
make test-all

# Backend only
make backend-test

# Frontend only
make frontend-test

# With coverage
make cov-all
# or individually
make backend-test-cov
make frontend-test-cov
```

### Code Quality
```bash
# Run all checks
make check-all

# Auto-fix issues
make fix-all

# Individual tools
make backend-lint     # Ruff linting
make frontend-lint    # ESLint
make backend-format   # Ruff formatting
make frontend-format  # Prettier
```

## 🚢 Deployment

### Frontend (Vercel)
1. Connect GitHub repository to Vercel
2. Configure:
   - Root Directory: `frontend`
   - Build Command: `npm run build`
   - Output Directory: `dist`
3. Add environment variables:
   - `VITE_API_URL`: Your backend URL

### Backend (Railway)
1. Connect GitHub repository to Railway
2. Configure:
   - Root Directory: `backend`
   - Build Command: `poetry install --only main`
   - Start Command: `make backend-run-prod`
3. Add PostgreSQL database
4. Configure environment variables from `backend/.env.example`

## 📝 API Documentation

When the backend is running, visit:
- **Swagger UI**: http://localhost:8000/api/docs
- **ReDoc**: http://localhost:8000/api/redoc

## 🧪 Testing Strategy

- **Backend**: Pytest with fixtures and factory-boy
- **Frontend**: Vitest for unit/integration, Playwright for E2E
- **Pre-commit**: Fast checks (linting, formatting, type checking)
- **CI**: Comprehensive checks including all tests

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Run checks (`make check-all`)
5. Commit your changes (`git commit -m 'Add amazing feature'`)
6. Push to the branch (`git push origin feature/amazing-feature`)
7. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👤 Authors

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

For questions or suggestions, please open an issue or contact [ananysachan2005@gmail.com](mailto:ananysachan2005@gmail.com).
