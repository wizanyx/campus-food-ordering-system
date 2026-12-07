# Development Guide

## Prerequisites

- Python 3.13 and [Poetry](https://python-poetry.org/docs/#installation) 2.x
- Node.js 20.19+ (22 recommended) and npm
- Docker with Docker Compose (for PostgreSQL)

## First-time setup

```bash
git clone https://github.com/wizanyx/campus-food-ordering-system.git
cd campus-food-ordering-system
./setup_dev.sh
```

The script installs backend and frontend dependencies and Playwright's Chromium, creates `backend/.env` and `frontend/.env` from the examples, installs pre-commit hooks, starts PostgreSQL in Docker, applies migrations and seeds demo data.

No API keys are needed. Stripe, SendGrid and Twilio are optional; see the comments in `backend/.env.example`.

## Daily workflow

```bash
make run          # PostgreSQL + migrations + seed (if empty) + API on :8000 + web app on :5173
make stop         # stop PostgreSQL
```

Or run the pieces separately: `make docker-up`, `make backend-run`, `make frontend-run`.

The Vite dev server proxies `/api` and `/ws` to `localhost:8000`, so the frontend needs no environment variables in development.

Demo accounts (password `password123`): `student@example.com`, `student2@example.com`, `worker@example.com`, `admin@example.com`.

## Database

| Command | Purpose |
| --- | --- |
| `make db-upgrade` | Apply migrations |
| `make db-migrate message="..."` | Autogenerate a migration from model changes |
| `make db-downgrade` | Roll back one migration |
| `make db-seed` | Add demo data if it's missing |
| `make db-seed-reset` | Wipe all rows and reseed |
| `make db-reset` | Downgrade to base and upgrade again |

Connect with psql: `docker exec -it food-ordering-db psql -U postgres -d food_ordering`.

CI runs `alembic check`, so forgetting a migration after changing a model fails the build.

## Testing

```bash
make backend-test          # pytest; uses TEST_DATABASE_URL (created automatically)
make frontend-test         # vitest, single run (frontend-test-watch for watch mode)
make test-all              # both, once
cd frontend && npx playwright test        # end-to-end (starts the servers if needed)
cd frontend && npm run screenshots        # regenerate docs/img (run `make db-seed-reset` first)
```

- **Backend tests** run against a real PostgreSQL database. Each test starts from empty tables, and fixtures in `tests/conftest.py` create users, tokens and the demo menu.
- **Frontend tests** mock the network with MSW (`src/test/server.ts`). `renderWithProviders` in `src/test/utils.tsx` wraps components in a router, a fresh QueryClient and the toaster. `axeViolations` runs axe-core.
- **E2E tests** use two browser contexts to check that a worker's actions reach the student's page over the WebSocket, and run axe WCAG 2.1 AA scans with colour contrast.

## Code quality

```bash
make check-all    # lint + format check + type check + tests (backend and frontend)
make fix-all      # auto-fix lint and formatting
```

- Backend: Ruff (lint + format), mypy in strict mode
- Frontend: ESLint (incl. React Hooks, Testing Library, import order), Prettier with the Tailwind plugin, `tsc`
- Pre-commit runs these checks on staged files

Commit messages follow Conventional Commits: `feat(frontend): ...`, `fix(backend): ...`, `test(e2e): ...`.

## Where things live

| Area | Path |
| --- | --- |
| API routes | `backend/app/api/v1/endpoints/` |
| WebSocket endpoint / connection manager | `backend/app/api/ws.py`, `backend/app/realtime/manager.py` |
| Order pricing and status rules | `backend/app/services/order_service.py` |
| Payments / notifications | `backend/app/services/payments.py`, `backend/app/services/notifications.py` |
| Demo data | `backend/app/scripts/seed.py` |
| Pages | `frontend/src/pages/` (`worker/`, `admin/`) |
| Data hooks | `frontend/src/hooks/` |
| Client state | `frontend/src/stores/` |
| Shared UI primitives | `frontend/src/components/ui/` |
