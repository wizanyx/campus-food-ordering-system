# Backend: FastAPI service

REST API and WebSocket server for LastBite. See the [root README](../README.md) for the full picture and [DEVELOPMENT.md](../DEVELOPMENT.md) for setup.

**Stack:** FastAPI · async SQLAlchemy 2 (asyncpg) · Alembic · Pydantic v2 · PostgreSQL 16 · JWT (python-jose) · bcrypt · optional Stripe / SendGrid / Twilio · Pytest · Ruff · mypy (strict)

## Running

```bash
poetry install --with dev
cp .env.example .env
poetry run alembic upgrade head
poetry run python -m app.scripts.seed   # demo accounts + menu (add --reset to wipe first)
poetry run python run.py                # http://localhost:8000, docs at /docs
```

## API overview

All REST routes are under `/api/v1`. Interactive docs: `/docs` (Swagger) and `/redoc`.

| Area | Endpoints | Access |
| --- | --- | --- |
| Auth | `POST /auth/login`, `POST /auth/register/student` | public |
| | `POST /auth/register/worker`, `POST /auth/register/admin` | admin |
| Me | `GET/PATCH /users/me`, `POST /users/me/change-password` | signed in |
| Users | `GET /users?role=`, `GET/PATCH/DELETE /users/{id}` | admin |
| Categories | `GET /categories?include_inactive=` | public |
| | `POST`, `PATCH /{id}`, `DELETE /{id}` | admin |
| Menu items | `GET /items?available_only=&category_id=`, `GET /items/{id}` (with customization groups) | public |
| | `POST`, `PATCH /{id}`, `DELETE /{id}` | admin |
| Orders | `POST /orders`, `POST /orders/{id}/cancel` | student |
| | `GET /orders?status_filter=`, `GET /orders/{id}` | students see their own; staff see all |
| | `PATCH /orders/{id}/status` | worker, admin |
| Payments | `POST /payments/{id}/checkout`, `POST /payments/{id}/confirm` | student (card orders) |
| Other | `GET /operating-hours`, `GET/POST/DELETE /favorites`, `GET /health`, `GET /config` | mixed |

**WebSocket:** `ws://host/ws/orders?token=<JWT>`. Each message is `{"type": "order.created" | "order.updated", "order": {...}}`. Students receive events for their own orders; workers and admins receive all of them. An invalid token closes the socket with code `4401`.

### Order rules

- The client sends only item IDs, option IDs and quantities. The server checks each option belongs to the item, enforces required groups and per-group min/max, and computes prices.
- Status flow: `pending → preparing → ready → completed`. `pending → ready` is allowed, and `pending`/`preparing → cancelled`. Anything else returns `409`.
- Marking an order `ready` notifies the student by email/SMS according to their preferences. Without SendGrid/Twilio keys the message is logged.
- Cash and Dining Dollars orders are marked paid on `completed`. Card orders are paid through Stripe Checkout, or immediately in demo mode when no Stripe key is set.

## Layout

```
app/
  api/v1/endpoints/   route handlers
  api/ws.py           WebSocket endpoint
  api/deps.py         auth and role dependencies
  core/               settings, JWT and password hashing
  db/                 engine/session, shared column types
  models/ schemas/    SQLAlchemy models, Pydantic schemas
  realtime/           WebSocket connection manager
  services/           order_service, payments, notifications, auth_service
  scripts/seed.py     demo data
alembic/              migrations
tests/                pytest suite (needs PostgreSQL; TEST_DATABASE_URL is created if missing)
```

## Quality checks

```bash
poetry run ruff check . && poetry run ruff format --check .
poetry run mypy app
poetry run alembic check     # models and migrations agree
poetry run pytest            # 52 tests with coverage
```
