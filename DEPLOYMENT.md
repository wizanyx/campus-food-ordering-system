# Deployment

The project ships a production Docker stack: nginx serves the built React app and proxies `/api` and `/ws` to FastAPI (Gunicorn + Uvicorn workers), backed by PostgreSQL 16. This stack is tested end to end; the Playwright suite passes against it.

The app is not deployed publicly. The notes at the end cover what to change before running it on a real host.

## Docker (self-hosted)

```bash
cp .env.example .env      # optional for a local demo; required for anything public
make docker-prod-build
make docker-prod-up       # http://localhost
make docker-prod-seed     # optional: demo accounts and menu
```

| Command | What it does |
| --- | --- |
| `make docker-prod-logs` | Follow logs from all containers |
| `make docker-prod-ps` | Container status and health |
| `make docker-prod-down` | Stop the stack (data is kept in the `postgres_data` volume) |
| `make docker-prod-clean` | Stop the stack and delete its data |

The backend container runs `alembic upgrade head` on start, so migrations are applied automatically.

To check the running stack with the end-to-end tests:

```bash
cd frontend && E2E_BASE_URL=http://localhost npx playwright test
```

## Configuration

Every variable has a local-demo default in `docker-compose.prod.yml`. Override them in `.env`:

| Variable | Purpose |
| --- | --- |
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` | Database credentials |
| `SECRET_KEY`, `JWT_SECRET_KEY` | Signing secrets. **Set long random values** before exposing the app. |
| `FRONTEND_URL` | Public site URL, used for Stripe Checkout redirects |
| `CORS_ORIGINS` | Comma-separated allowed origins (only needed if the API is on another origin) |
| `STRIPE_SECRET_KEY` | Optional. Enables Stripe Checkout for card orders. Use `sk_test_...` keys for testing. |
| `SENDGRID_API_KEY`, `SENDGRID_FROM_EMAIL` | Optional. Sends "order ready" emails. |
| `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_PHONE_NUMBER` | Optional. Sends "order ready" texts. |
| `VITE_API_URL`, `VITE_WS_URL` | Frontend build args. Leave blank to use the same origin. |

Without the optional keys, card payments run in demo mode and notifications go to the backend log. `GET /api/v1/config` reports which integrations are active.

## Before running it somewhere real

- **Secrets:** set `SECRET_KEY`, `JWT_SECRET_KEY` and `POSTGRES_PASSWORD`, and don't seed demo accounts.
- **HTTPS:** put the stack behind a TLS-terminating proxy or load balancer. The WebSocket URL switches to `wss://` automatically on HTTPS pages.
- **Stripe:** card orders currently confirm payment when the student returns from Checkout. A production setup should also handle Stripe webhooks so payments still complete if the student closes the tab.

### Scaling

Order events are fanned out from an in-memory connection list, so the API must run as **one process** (the Dockerfile starts one Gunicorn worker). To run several workers or replicas, publish order events through a shared broker (for example Redis pub/sub) and have each process forward them to its own sockets.
