.PHONY: help install-all check fix clean run run-prod shell \
        test test-cov lint format \
        db-upgrade db-downgrade db-migrate db-reset db-history db-current db-seed db-seed-reset \
        frontend-install frontend-dev frontend-build frontend-preview \
        frontend-test frontend-check frontend-fix frontend-clean \
        dev check-all fix-all clean-all \
        docker-up docker-down docker-restart docker-logs docker-clean docker-status \
        docker-prod-build docker-prod-up docker-prod-down docker-prod-restart \
        docker-prod-logs docker-prod-ps docker-prod-clean

.DEFAULT_GOAL := help
SHELL := /bin/bash

help:  ## Show this help message
	@echo -e '\033[1;34mAvailable commands:\033[0m'
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[1;32m%-25s\033[0m %s\n", $$1, $$2}'
	@echo ''
	@echo -e '\033[1;33mFirst time? Run: ./setup_dev.sh\033[0m'
	@echo ''

# ============================================================================
# BACKEND COMMANDS
# ============================================================================

backend-install:  ## Install all backend dependencies
	@cd backend && poetry install --with dev

backend-test:  ## Run backend tests
	@cd backend && poetry run pytest

backend-test-cov:  ## Run backend tests with coverage
	@cd backend && poetry run pytest --cov --cov-report=html --cov-report=term-missing

backend-lint:  ## Run backend linter
	@cd backend && poetry run ruff check .

backend-format:  ## Format backend code
	@cd backend && poetry run ruff format .

backend-check:  ## Run all backend checks (lint, format check, type check, tests)
	@cd backend && poetry run ruff check .
	@cd backend && poetry run ruff format --check .
	@cd backend && poetry run mypy app/
	@cd backend && poetry run pytest

backend-fix:  ## Auto-fix backend linting and formatting issues
	@cd backend && poetry run ruff check --fix .
	@cd backend && poetry run ruff format .

backend-clean:  ## Clean cache files (backend)
	@cd backend && rm -rf .pytest_cache .mypy_cache .ruff_cache htmlcov **/__pycache__ .coverage **/*.pyc coverage.xml

backend-run:  ## Run backend development server
	@cd backend && poetry run python run.py

backend-shell:  ## Open Python shell with app context
	@cd backend && poetry run python -i -c "from app.main import app; from app.db.base import AsyncSessionLocal"

# ============================================================================
# DATABASE COMMANDS (Development)
# ============================================================================

db-upgrade:  ## Apply all pending database migrations
	@echo "🔄 Applying database migrations..."
	@cd backend && poetry run alembic upgrade head
	@echo "✅ Migrations applied!"

db-downgrade:  ## Rollback last database migration
	@echo "⏪ Rolling back last migration..."
	@cd backend && poetry run alembic downgrade -1
	@echo "✅ Migration rolled back!"

db-migrate:  ## Create new database migration (usage: make db-migrate message="your message")
	@if [ -z "$(message)" ]; then \
		read -p "Migration message: " msg; \
		cd backend && poetry run alembic revision --autogenerate -m "$$msg"; \
	else \
		cd backend && poetry run alembic revision --autogenerate -m "$(message)"; \
	fi
	@echo "✅ Migration created!"

db-history:  ## Show database migration history
	@cd backend && poetry run alembic history --verbose

db-current:  ## Show current database migration version
	@cd backend && poetry run alembic current --verbose

db-seed:  ## Add demo accounts, menu and opening hours (safe to re-run)
	@cd backend && poetry run python -m app.scripts.seed

db-seed-reset:  ## Wipe all data and re-seed the demo data
	@cd backend && poetry run python -m app.scripts.seed --reset

db-reset:  ## Reset database (WARNING: deletes all data)
	@echo "⚠️  This will delete all data!"
	@read -p "Continue? (y/N): " confirm; \
	if [ "$$confirm" = "y" ] || [ "$$confirm" = "Y" ]; then \
		cd backend && poetry run alembic downgrade base && poetry run alembic upgrade head; \
		echo "✅ Database reset complete"; \
	fi

# ============================================================================
# FRONTEND COMMANDS
# ============================================================================

frontend-install:  ## Install all frontend dependencies
	@cd frontend && npm ci

frontend-test:  ## Run frontend tests once
	@cd frontend && npx vitest run

frontend-test-watch:  ## Run frontend tests in watch mode
	@cd frontend && npm run test

frontend-test-cov:  ## Run frontend tests with coverage
	@cd frontend && npx vitest run --coverage

frontend-test-e2e:  ## Run E2E tests
	@cd frontend && npm run test:e2e

frontend-lint:  ## Run frontend linter
	@cd frontend && npm run lint

frontend-format:  ## Format frontend code
	@cd frontend && npm run format

frontend-check:  ## Run all frontend checks
	@cd frontend && npm run lint
	@cd frontend && npm run format:check
	@cd frontend && npm run type-check
	@cd frontend && npx vitest run

frontend-fix:  ## Auto-fix frontend issues
	@cd frontend && npm run lint:fix
	@cd frontend && npm run format

frontend-clean:  ## Clean frontend build and cache files
	@cd frontend && rm -rf dist node_modules/.vite coverage test-results

frontend-run:  ## Run frontend development server
	@cd frontend && npm run dev

frontend-build:  ## Build frontend for production (local build only, Docker handles prod builds)
	@cd frontend && npm run build

frontend-preview:  ## Preview production build
	@cd frontend && npm run preview

# ============================================================================
# DOCKER COMMANDS (Development)
# ============================================================================

docker-up:  ## Start PostgreSQL database container
	@echo "🐳 Starting PostgreSQL..."
	@docker-compose up -d
	@echo "✅ Database started!"

docker-down:  ## Stop PostgreSQL database container
	@echo "🛑 Stopping PostgreSQL..."
	@docker-compose down
	@echo "✅ Database stopped!"

docker-restart:  ## Restart PostgreSQL database container
	@make docker-down
	@make docker-up

docker-logs:  ## View PostgreSQL logs
	@docker-compose logs -f db

docker-status:  ## Show status of PostgreSQL container
	@docker-compose ps

docker-clean:  ## Remove database and all data
	@echo "⚠️  This will delete ALL database data!"
	@read -p "Continue? (y/N): " confirm; \
	if [ "$$confirm" = "y" ] || [ "$$confirm" = "Y" ]; then \
		docker-compose down -v; \
		echo "✅ Database removed!"; \
	fi

# ============================================================================
# DOCKER COMMANDS (Production)
# ============================================================================

docker-prod-build:  ## Build production Docker images
	@echo "🏗️  Building production Docker images..."
	@docker-compose -f docker-compose.prod.yml build
	@echo "✅ Production images built!"

docker-prod-up:  ## Start production Docker containers
	@echo "🚀 Starting production containers..."
	@docker-compose -f docker-compose.prod.yml up -d
	@echo "✅ Production containers started!"
	@echo ""
	@echo "🌐 Application running at: http://localhost"
	@echo "📊 View logs: make docker-prod-logs"
	@echo "📈 Check status: make docker-prod-ps"

docker-prod-down:  ## Stop production Docker containers
	@echo "🛑 Stopping production containers..."
	@docker-compose -f docker-compose.prod.yml down
	@echo "✅ Production containers stopped!"

docker-prod-restart:  ## Restart production Docker containers
	@make docker-prod-down
	@make docker-prod-up

docker-prod-logs:  ## View production container logs
	@docker-compose -f docker-compose.prod.yml logs -f

docker-prod-seed:  ## Seed demo data into the production stack
	@docker-compose -f docker-compose.prod.yml exec backend python -m app.scripts.seed

docker-prod-ps:  ## Show production container status
	@docker-compose -f docker-compose.prod.yml ps

docker-prod-clean:  ## Remove production containers and volumes
	@echo "⚠️  This will delete ALL production data!"
	@read -p "Continue? (y/N): " confirm; \
	if [ "$$confirm" = "y" ] || [ "$$confirm" = "Y" ]; then \
		docker-compose -f docker-compose.prod.yml down -v --rmi local; \
		echo "✅ Production environment cleaned!"; \
	fi

docker-prod-rebuild:  ## Rebuild and restart production containers
	@echo "🔄 Rebuilding production environment..."
	@make docker-prod-down
	@make docker-prod-build
	@make docker-prod-up

# ============================================================================
# COMBINED COMMANDS
# ============================================================================

install:  ## Install all dependencies (backend + frontend)
	@echo "📦 Installing backend dependencies..."
	@make backend-install
	@echo ""
	@echo "📦 Installing frontend dependencies..."
	@make frontend-install
	@echo ""
	@echo "✅ All dependencies installed!"

run:  ## Start development servers (backend + frontend) with PostgreSQL database
	@echo "🚀 Starting PostgreSQL..."
	@make docker-up
	@echo ""
	@echo "📝 Applying database migrations..."
	@make db-upgrade
	@echo ""
	@echo "🌱 Seeding demo data (skipped if already present)..."
	@make db-seed
	@echo ""
	@echo "🚀 Starting backend development server..."
	@make backend-run & \
	echo "🚀 Starting frontend development server..."; \
	make frontend-run

stop:  ## Stop PostgreSQL database container
	@make docker-down

test-all:  ## Run all tests (backend + frontend)
	@echo "🧪 Running backend tests..."
	@make backend-test
	@echo ""
	@echo "🧪 Running frontend tests..."
	@make frontend-test
	@echo ""
	@echo "✅ All tests passed!"

cov-all:  ## Run all tests with coverage (backend + frontend)
	@echo "🧪 Running backend tests with coverage..."
	@make backend-test-cov
	@echo ""
	@echo "🧪 Running frontend tests with coverage..."
	@make frontend-test-cov
	@echo ""
	@echo "✅ All tests with coverage passed!"

lint-all:  ## Run all linters (backend + frontend)
	@echo "🔍 Running backend linter..."
	@make backend-lint
	@echo ""
	@echo "🔍 Running frontend linter..."
	@make frontend-lint
	@echo ""
	@echo "✅ All linters passed!"

format-all:  ## Format all code (backend + frontend)
	@echo "🎨 Formatting backend code..."
	@make backend-format
	@echo ""
	@echo "🎨 Formatting frontend code..."
	@make frontend-format
	@echo ""
	@echo "✅ All code formatted!"

check-all:  ## Run all checks (backend + frontend)
	@echo "🔍 Running backend checks..."
	@make backend-check
	@echo ""
	@echo "🔍 Running frontend checks..."
	@make frontend-check
	@echo ""
	@echo "✅ All checks passed!"

fix-all:  ## Auto-fix all issues (backend + frontend)
	@make backend-fix
	@make frontend-fix

clean-all:  ## Clean all cache files (backend + frontend)
	@make backend-clean
	@make frontend-clean
