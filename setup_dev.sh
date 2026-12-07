#!/usr/bin/env bash
set -e  # Exit on error

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;36m'
NC='\033[0m' # No Color

# Logging functions
log_info() {
    echo -e "${BLUE}$1${NC}"
}

log_success() {
    echo -e "${GREEN}✓ $1${NC}"
}

log_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

log_error() {
    echo -e "${RED}❌ $1${NC}"
}

# Check if command exists
command_exists() {
    command -v "$1" &> /dev/null
}

# Parse arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        -h|--help)
            echo "Usage: ./setup_dev.sh"
            echo ""
            echo "Sets up the development environment with all dependencies and tools."
            echo ""
            echo "Options:"
            echo "  -h, --help    Show this help message"
            exit 0
            ;;
        *)
            log_error "Unknown option: $1"
            echo "Run './setup_dev.sh --help' for usage information"
            exit 1
            ;;
    esac
done

echo -e "${BLUE}========================================${NC}"
log_info "🚀 Setting up DEVELOPMENT environment"
echo -e "${BLUE}========================================${NC}"
echo ""

# Check if required directories exist
if [ ! -d "backend" ]; then
    log_error "backend/ directory not found"
    log_error "Please run this script from the project root"
    exit 1
fi

if [ ! -d "frontend" ]; then
    log_error "frontend/ directory not found"
    log_error "Please run this script from the project root"
    exit 1
fi

# ========================================
# Check Prerequisites
# ========================================
log_info "🔍 Checking prerequisites..."
echo ""

# Check Python version
log_info "Checking Python version..."
PYTHON_CMD=""
if command_exists python3; then
    PYTHON_CMD=python3
elif command_exists python; then
    PYTHON_CMD=python
else
    log_error "Python is not installed"
    log_warning "Please install Python 3.13+ first"
    log_warning "Visit: https://www.python.org/downloads/"
    exit 1
fi

PYTHON_VERSION=$($PYTHON_CMD --version 2>&1 | awk '{print $2}')
REQUIRED_PYTHON_VERSION="3.13.0"

if [ "$(printf '%s\n' "$REQUIRED_PYTHON_VERSION" "$PYTHON_VERSION" | sort -V | head -n1)" != "$REQUIRED_PYTHON_VERSION" ]; then
    log_error "Python version must be >= 3.13.0 (found: $PYTHON_VERSION)"
    exit 1
fi
log_success "Python $PYTHON_VERSION"

# Check Poetry
log_info "Checking Poetry..."
if ! command_exists poetry; then
    log_warning "Poetry not found. Installing..."
    curl -sSL https://install.python-poetry.org | $PYTHON_CMD -
    export PATH="$HOME/.local/bin:$PATH"

    if ! command_exists poetry; then
        log_error "Poetry installation failed"
        log_warning "Please add Poetry to your PATH or install manually"
        log_warning "Visit: https://python-poetry.org/docs/#installation"
        exit 1
    fi
fi
POETRY_VERSION=$(poetry --version | sed -E 's/.*version ([0-9.]+).*/\1/')
log_success "Poetry $POETRY_VERSION"

# Check Node.js version
log_info "Checking Node.js version..."
if ! command_exists node; then
    log_error "Node.js is not installed"
    log_warning "Please install Node.js 20+ first"
    log_warning "Visit: https://nodejs.org/"
    exit 1
fi

NODE_VERSION=$(node --version | sed 's/v//')
REQUIRED_NODE_VERSION="20.0.0"

if [ "$(printf '%s\n' "$REQUIRED_NODE_VERSION" "$NODE_VERSION" | sort -V | head -n1)" != "$REQUIRED_NODE_VERSION" ]; then
    log_error "Node.js version must be >= 20.0.0 (found: $NODE_VERSION)"
    exit 1
fi
log_success "Node.js $NODE_VERSION"

# Check npm
log_info "Checking npm..."
if ! command_exists npm; then
    log_error "npm is not installed"
    exit 1
fi
NPM_VERSION=$(npm --version)
log_success "npm $NPM_VERSION"

# Check Docker
log_info "Checking Docker..."
if ! command_exists docker; then
    log_error "Docker is not installed"
    log_warning "Please install Docker first"
    log_warning "Visit: https://docs.docker.com/get-docker/"
    exit 1
fi
DOCKER_VERSION=$(docker --version | sed -E 's/Docker version ([0-9.]+).*/\1/')
log_success "Docker $DOCKER_VERSION"

# Check Docker Compose
log_info "Checking Docker Compose..."
if docker compose version &> /dev/null; then
    COMPOSE_VERSION=$(docker compose version | sed -E 's/.*version v?([0-9.]+).*/\1/')
    log_success "Docker Compose $COMPOSE_VERSION (plugin)"
elif command_exists docker-compose; then
    COMPOSE_VERSION=$(docker-compose --version | sed -E 's/.*version v?([0-9.]+).*/\1/')
    log_success "Docker Compose $COMPOSE_VERSION (standalone)"
else
    log_error "Docker Compose is not installed"
    log_warning "Please install Docker Compose"
    log_warning "Visit: https://docs.docker.com/compose/install/"
    exit 1
fi

# Check if Docker daemon is running
log_info "Checking Docker daemon..."
if ! docker info &> /dev/null; then
    log_error "Docker daemon is not running"
    log_warning "Please start Docker and try again"
    exit 1
fi
log_success "Docker daemon is running"

echo ""

# ========================================
# Setup Backend
# ========================================
log_info "🛠️  Setting up backend..."
echo ""

cd backend

# Prefer a Python 3.13 interpreter for the virtualenv when one is available
if command_exists python3.13; then
    poetry env use python3.13 > /dev/null
fi

# Install backend dependencies
log_info "📦 Installing backend dependencies..."
poetry install --with dev
log_success "Backend dependencies installed"
echo ""

# Create backend .env if it doesn't exist
if [ ! -f .env ]; then
    log_info "📝 Creating backend/.env file..."
    if [ -f .env.example ]; then
        cp .env.example .env
        log_success "backend/.env created from .env.example"
        log_warning "Please update backend/.env with your actual values"
    else
        log_warning "backend/.env.example not found, skipping"
    fi
else
    log_warning "backend/.env already exists, skipping"
fi
echo ""

cd ..

# ========================================
# Setup Frontend
# ========================================
log_info "🛠️  Setting up frontend..."
echo ""

cd frontend

# Install frontend dependencies
log_info "📦 Installing frontend dependencies..."
npm ci
log_success "Frontend dependencies installed"
echo ""

# Install Playwright browsers
log_info "🎭 Installing Playwright browsers..."
npx playwright install chromium
log_success "Playwright browsers installed"
echo ""

# Create frontend .env if it doesn't exist
if [ ! -f .env ]; then
    log_info "📝 Creating frontend/.env file..."
    if [ -f .env.example ]; then
        cp .env.example .env
        log_success "frontend/.env created from .env.example"
        log_warning "Please update frontend/.env with your actual values"
    else
        log_warning "frontend/.env.example not found, skipping"
    fi
else
    log_warning "frontend/.env already exists, skipping"
fi
echo ""

cd ..

# ========================================
# Development Tools Setup
# ========================================
log_info "🛠️  Setting up development tools..."
echo ""

# Install pre-commit hooks
log_info "🪝 Setting up pre-commit hooks..."
if ! command_exists pre-commit; then
    log_warning "pre-commit not found in PATH, using Poetry..."
    cd backend
    poetry run pre-commit install --install-hooks
    cd ..
else
    pre-commit install --install-hooks
fi
log_success "Pre-commit hooks installed"
echo ""

# Run initial pre-commit on all files
log_info "🔍 Running initial checks..."
if (cd backend && poetry run pre-commit run --all-files); then
    log_success "All checks passed!"
else
    log_warning "Some checks failed."
    log_warning "Run 'make fix-all' to auto-fix issues."
fi
echo ""

# ========================================
# Start Development Database
# ========================================
log_info "🐳 Starting PostgreSQL database..."
echo ""

if docker compose ps 2>/dev/null | grep -q "food-ordering-db" || docker-compose ps 2>/dev/null | grep -q "food-ordering-db"; then
    log_warning "Database container already running, skipping"
else
    if docker compose version &> /dev/null; then
        docker compose up -d
    else
        docker-compose up -d
    fi
    log_success "PostgreSQL database started"

    # Wait for database to be ready
    log_info "⏳ Waiting for database to be ready..."
    sleep 5

    # Check if database is actually ready
    max_attempts=10
    attempt=0
    while [ $attempt -lt $max_attempts ]; do
        if docker exec food-ordering-db pg_isready -U postgres &> /dev/null; then
            log_success "Database is ready!"
            break
        fi
        attempt=$((attempt + 1))
        if [ $attempt -eq $max_attempts ]; then
            log_error "Database failed to start"
            exit 1
        fi
        sleep 2
    done
fi
echo ""

# Run migrations
log_info "📝 Running database migrations..."
(cd backend && poetry run alembic upgrade head)
log_success "Database migrations applied"
echo ""

# Seed demo data
log_info "🌱 Seeding demo accounts and menu..."
(cd backend && poetry run python -m app.scripts.seed)
log_success "Demo data ready (password for every demo account: password123)"
echo ""

# ========================================
# Final Instructions
# ========================================
echo -e "${GREEN}========================================${NC}"
log_success "Development environment setup complete!"
echo -e "${GREEN}========================================${NC}"
echo ""

echo -e "${BLUE}📚 What's been set up:${NC}"
echo ""
echo -e "  ${GREEN}✓${NC} Python dependencies installed"
echo -e "  ${GREEN}✓${NC} Node.js dependencies installed"
echo -e "  ${GREEN}✓${NC} Playwright browsers installed"
echo -e "  ${GREEN}✓${NC} Pre-commit hooks configured"
echo -e "  ${GREEN}✓${NC} PostgreSQL database started"
echo -e "  ${GREEN}✓${NC} Database migrations applied"
echo -e "  ${GREEN}✓${NC} Demo data seeded"
echo ""

echo -e "${YELLOW}🚀 To start development:${NC}"
echo -e "  ${BLUE}make run${NC}                Start backend + frontend servers"
echo ""

echo -e "${YELLOW}📖 Useful commands:${NC}"
echo -e "  ${BLUE}make help${NC}               See all available commands"
echo -e "  ${BLUE}make test-all${NC}           Run all tests"
echo -e "  ${BLUE}make check-all${NC}          Run all code quality checks"
echo -e "  ${BLUE}make lint-all${NC}           Run linters"
echo -e "  ${BLUE}make format-all${NC}         Format all code"
echo ""

echo -e "${YELLOW}🗄️  Database commands:${NC}"
echo -e "  ${BLUE}make db-migrate${NC}         Create new migration"
echo -e "  ${BLUE}make db-upgrade${NC}         Apply migrations"
echo -e "  ${BLUE}make db-history${NC}         View migration history"
echo -e "  ${BLUE}make docker-status${NC}      Check database status"
echo -e "  ${BLUE}make docker-logs${NC}        View database logs"
echo ""

echo -e "${YELLOW}📝 Next steps:${NC}"
echo -e "  1. (Optional) add Stripe/SendGrid/Twilio keys to ${BLUE}backend/.env${NC}"
echo -e "  2. Run ${BLUE}make run${NC} to start development servers"
echo -e "  3. Backend will be at: ${GREEN}http://localhost:8000${NC}"
echo -e "  4. Frontend will be at: ${GREEN}http://localhost:5173${NC}"
echo -e "  5. Sign in as student@example.com, worker@example.com or admin@example.com"
echo -e "     (password: password123)"
echo ""
