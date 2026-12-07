# Wooster Late Night Food Ordering (LastBite)

A full-stack web app for ordering late-night food from Lowry, the dining hall at The College of Wooster. Students order ahead from their phones, the kitchen works from a live order board, and students see their order move from "received" to "ready for pickup" in real time.

[![CI](https://github.com/wizanyx/campus-food-ordering-system/actions/workflows/ci.yml/badge.svg)](https://github.com/wizanyx/campus-food-ordering-system/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

![Worker order board](docs/img/worker-board.png)

| Student menu | Live order tracking (mobile) | Admin: menu items |
| --- | --- | --- |
| ![Menu](docs/img/menu.png) | ![Order tracking on mobile](docs/img/mobile-order-tracking.png) | ![Admin menu](docs/img/admin-menu.png) |

More screenshots: [sign-in](docs/img/login.png), [customization validation](docs/img/customize-validation.png), [cart and checkout](docs/img/cart.png), [order tracking](docs/img/order-tracking.png), [user management](docs/img/admin-users.png), [mobile menu](docs/img/mobile-menu.png), [mobile order board](docs/img/mobile-worker-board.png).

## Features

**Student portal**
- Browse tonight's menu by category, search it, and see tonight's opening hours
- Customize items (required choices, optional add-ons with limits, special instructions); the dialog enforces the same rules as the server and shows the price as you go
- Cart and checkout with Dining Dollars, cash at pickup, or card
- "My orders" plus an order page with a step tracker that updates live, with a toast and a screen-reader announcement when the order is ready
- Cancel an order while it is still pending; edit profile, phone, notification preferences and password
- Self-service sign-up with validated forms

**Worker dashboard**
- Three-column board (new, preparing, ready) where new orders appear instantly
- One-click status changes with optimistic updates that roll back if the server refuses
- Marking an order ready notifies the student (WebSocket push plus email/SMS)

**Admin panel**
- Menu items: add, edit, switch availability, delete (blocked, with an explanation, for items that already appear in orders)
- Categories: add, show/hide on the menu, delete
- Users: filter by role, create worker/admin accounts, deactivate or reactivate accounts
- Admins can also use the worker board

**Platform**
- JWT authentication with student, worker and admin roles, enforced by the API and the router
- Server-side pricing: the client sends only item and option IDs; the API validates every customization and computes totals
- Real-time order events over a native WebSocket (`/ws/orders`), with automatic reconnect and backoff
- Responsive layout for phones, tablets and desktops
- Accessibility: semantic landmarks and headings, labelled controls, a skip link, visible focus rings, `aria-live` status updates, focus management on validation errors, and WCAG AA colour contrast, checked with axe in unit and end-to-end tests

**Optional integrations.** The app runs fully without any API keys:

| Integration | With keys | Without keys (default) |
| --- | --- | --- |
| Stripe | Card orders go through Stripe Checkout (use test-mode keys) | Demo mode: card payments are simulated and marked paid |
| SendGrid | "Order ready" emails | Message is written to the backend log |
| Twilio | "Order ready" texts (for students who opt in) | Message is written to the backend log |

## Quick start

Prerequisites: Python 3.13, [Poetry](https://python-poetry.org/) 2.x, Node.js 20.19+ (22 recommended), Docker.

```bash
git clone https://github.com/wizanyx/campus-food-ordering-system.git
cd campus-food-ordering-system

./setup_dev.sh   # installs dependencies, starts PostgreSQL, migrates and seeds demo data
make run         # starts PostgreSQL, the API (:8000) and the web app (:5173)
```

Open http://localhost:5173 and sign in with a demo account (the sign-in page has one-click buttons for these):

| Role | Email | Password |
| --- | --- | --- |
| Student | `student@example.com` | `password123` |
| Student | `student2@example.com` | `password123` |
| Worker | `worker@example.com` | `password123` |
| Admin | `admin@example.com` | `password123` |

To see real-time updates, sign in as the student in one browser window and as the worker in a private window, place an order, and move it along the board.

Other useful commands (`make help` lists them all):

```bash
make db-seed-reset   # wipe the database and reload the demo data
make check-all       # lint, format check, type check and tests for both apps
make stop            # stop the database container
```

API docs are served at http://localhost:8000/docs while the backend is running.

### Run the production build with Docker

```bash
make docker-prod-build
make docker-prod-up     # nginx + FastAPI (Gunicorn) + PostgreSQL on http://localhost
make docker-prod-seed   # load the demo accounts and menu
make docker-prod-down
```

The stack works without a `.env` file. Copy `.env.example` to `.env` to set real secrets or enable Stripe, SendGrid or Twilio. See [DEPLOYMENT.md](DEPLOYMENT.md).

## Architecture

```
Browser (React SPA)
  │  REST /api/v1/*   (JWT bearer token)
  │  WebSocket /ws/orders?token=…
  ▼
Vite dev server (dev) or nginx (Docker)  ── proxies /api and /ws ──►  FastAPI
                                                                       │
                                     order service · payments · notifications
                                                                       │
                                     async SQLAlchemy 2 ──► PostgreSQL 16
```

**Frontend** (`frontend/`): React 19, TypeScript, Vite 7, Tailwind CSS 4, Radix UI primitives (shadcn/ui style).
- **Server state** lives in TanStack Query. Query keys are centralized, and the order hooks handle optimistic updates and cache writes.
- **Client state** lives in small Zustand stores: auth session (persisted), cart (persisted), toasts, socket status.
- **Real time:** `useOrderSocket` keeps one WebSocket open per signed-in user and writes each pushed order straight into the query cache, so every screen showing that order re-renders. It reconnects with exponential backoff, refetches after reconnecting, and signs the user out if the server rejects the token (close code 4401).
- **Forms** use React Hook Form + Zod; the form-field component wires labels, hints and errors together with `aria-describedby`.
- **Routing:** React Router with `RequireAuth` guards per role. Staff screens are lazy-loaded so students never download them.

**Backend** (`backend/`): FastAPI, async SQLAlchemy 2, Alembic, Pydantic v2, PostgreSQL 16.
- Routers in `app/api/v1/endpoints`, business rules in `app/services` (order pricing and the status workflow, payments, notifications).
- Order lines keep a snapshot of item and option names and prices, so menu edits don't rewrite order history.
- Status workflow: `pending → preparing → ready → completed`, or `cancelled` before ready. Other transitions return 409.
- `app/realtime/manager.py` fans events out to the order's owner and to all staff. Connections are held in process memory, so the API runs as a single process (see [DEPLOYMENT.md](DEPLOYMENT.md#scaling)).

```
backend/
  app/api/v1/endpoints/   auth, users, categories, items, orders, payments, favorites, operating-hours
  app/api/ws.py           WebSocket endpoint
  app/services/           order_service, payments, notifications, auth_service
  app/scripts/seed.py     demo data
  alembic/                migrations
  tests/                  pytest suite (real PostgreSQL)
frontend/
  src/pages/              student, worker/ and admin/ screens
  src/components/         layout, feature components, UI primitives
  src/hooks/              TanStack Query hooks and the WebSocket hook
  src/stores/             Zustand stores
  tests/e2e/              Playwright specs
```

## Testing and CI

| Suite | Tool | What it covers |
| --- | --- | --- |
| Backend, 52 tests | Pytest + HTTPX against PostgreSQL | Auth and roles, menu and user admin, pricing and validation, status workflow, payments (demo and mocked Stripe), WebSocket fan-out, notification fallbacks |
| Frontend, 49 tests | Vitest + React Testing Library + MSW | Forms and validation, route guards, loading/error/empty states, checkout payloads, optimistic updates with rollback, the WebSocket hook, axe accessibility checks |
| End-to-end, 4 tests | Playwright + axe | Student orders → worker prepares and marks ready → student's page updates live; WCAG 2.1 AA scans (including contrast) of the main screens |

```bash
make backend-test                      # needs the dev database running (make docker-up)
make frontend-test                     # Vitest (single run)
cd frontend && npx playwright test     # starts the API and web app if they aren't running
```

GitHub Actions runs Ruff, mypy, an Alembic migration drift check, Pytest, ESLint, Prettier, `tsc`, Vitest, a production build and the Playwright suite on every push. CI needs no secrets.

## Team and credits

This started as a team project for **CS 399 Web Development (Fall 2025) at The College of Wooster**, built by **Anany Sachan**, **Yajas Kandel** and **Aayush Rajak**. The course repository was created from the instructor's template.

## License

MIT. See [LICENSE](LICENSE).
