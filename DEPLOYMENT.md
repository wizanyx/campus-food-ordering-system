# Deployment Guide

This repository includes two recommended deployment flows:

- Recommended production: Vercel (frontend) + Railway (backend)
- Self-hosted / single-server: Docker Compose

This document is a concise, actionable guide for both approaches. Use the "Quick start" at the top for fast setup, and refer to the details below if you need more control.

## Quick start

- Frontend (Vercel): connect the project, use `frontend` as root, set Vite env vars, deploy.
- Backend (Railway): connect `backend` as root, add PostgreSQL, set env vars, run migrations.
- Docker (single server): copy `.env`, then run `make docker-prod-build` and `make docker-prod-up`.

If you need a one-line checklist before committing:

```bash
# Frontend on Vercel: set VITE_* vars and deploy `frontend` folder
# Backend on Railway: set DATABASE_URL and other secrets, deploy `backend` folder
# Or, to run locally/on a server with Docker: cp .env.example .env && make docker-prod-build && make docker-prod-up
```

## Method 1 — Vercel (frontend) + Railway (backend) — recommended for production

### Prerequisites

- Vercel account (frontend)
- Railway account (backend)
- GitHub repository connected to both

### Frontend: Vercel

1. On Vercel, import the repository and set the Root Directory to `frontend`.
2. Build settings (Vite):

```text
Framework Preset: Vite
Root Directory: frontend
Install Command: npm install
Build Command: npm run build
Output Directory: dist
```

3. Add environment variables in Vercel (example values):

```text
VITE_API_URL=https://your-backend.railway.app
VITE_WS_URL=wss://your-backend.railway.app
VITE_APP_NAME=Late Night Food Ordering
```

4. Deploy — Vercel will auto-deploy on pushes to `main`.

### Backend: Railway

1. In Railway, choose "Deploy from GitHub" and set Root Directory to `backend`.
2. Configure build & start commands:

```text
Build Command: poetry install --only main
Start Command: gunicorn app.main:app --workers 4 --worker-class uvicorn.workers.UvicornWorker --bind 0.0.0.0:$PORT
```

3. Add a PostgreSQL service in Railway — Railway will provide a `DATABASE_URL`.

4. Add required environment variables (examples):

```text
DATABASE_URL=[Railway-provided URL]
SECRET_KEY=[random 32+ chars]
JWT_SECRET_KEY=[random 32+ chars]
JWT_ACCESS_TOKEN_EXPIRE_MINUTES=30
CORS_ORIGINS=https://your-frontend.vercel.app
STRIPE_SECRET_KEY=[your stripe key]
SENDGRID_API_KEY=[your sendgrid key]
TWILIO_ACCOUNT_SID=[your twilio sid]
TWILIO_AUTH_TOKEN=[your twilio token]
```

5. Deploy and run migrations. You can either run migrations manually or include them in the start command:

```bash
alembic upgrade head && gunicorn app.main:app --workers 4 --worker-class uvicorn.workers.UvicornWorker --bind 0.0.0.0:$PORT
```

### Custom domains and monitoring

- Configure domains in Vercel and Railway project settings and update DNS per each provider's instructions.
- Vercel and Railway both offer logs and basic monitoring in their dashboards.

## Method 2 — Docker (self-hosted or single server)

Use this when you host on a VPS or other single server.

### Prerequisites

- Docker and Docker Compose installed on the server
- Optional: a domain and Nginx/Certbot for SSL

### Deploy steps

1. SSH to the server:

```bash
ssh user@your-server.com
```

2. Clone the repo and enter it:

```bash
git clone https://github.com/your-username/your-repo.git
cd your-repo
```

3. Prepare environment variables (copy and edit):

```bash
cp .env.example .env
nano .env  # edit with production values (POSTGRES_PASSWORD, SECRET_KEY, etc.)
```

4. Build and start the production services (Make targets provided by this repo):

```bash
make docker-prod-build
make docker-prod-up
```

5. Check running containers and logs:

```bash
make docker-prod-ps
make docker-prod-logs
```

### Optional: Nginx reverse proxy + Certbot

Use Nginx in front of your docker-compose stack for SSL termination. Example minimal server block:

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:80;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Then request a certificate with Certbot:

```bash
sudo certbot --nginx -d your-domain.com
```

To update a running deployment:

```bash
git pull
make docker-prod-rebuild
```

## Environment variables (reference)

This project expects a small set of environment variables. Keep secrets out of git and set them in your host/provider.

- POSTGRES_USER, POSTGRES_PASSWORD, POSTGRES_DB — Postgres credentials (Docker/railway)
- DATABASE_URL — Full DB URL (Railway)
- SECRET_KEY — Django/Flask-style app secret (32+ chars)
- JWT_SECRET_KEY — JWT signing secret (32+ chars)
- JWT_ACCESS_TOKEN_EXPIRE_MINUTES — token lifetime in minutes
- CORS_ORIGINS — comma-separated allowed origins (frontend URL)
- STRIPE_SECRET_KEY, SENDGRID_API_KEY, SENDGRID_FROM_EMAIL — external service secrets
- TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_PHONE_NUMBER — Twilio creds
- VITE_API_URL, VITE_WS_URL, VITE_APP_NAME — frontend build-time variables

For local development you can copy the included `.env` (or `.env.example`) and fill values.

## Troubleshooting

- Frontend build fails: check Vercel build logs and ensure `VITE_*` vars are set in the Vercel project.
- Backend connection issues: verify `DATABASE_URL` or Docker Postgres credentials and that migrations were applied.
- Docker containers fail to start: inspect the container logs with `make docker-prod-logs` and confirm `.env` values.

If something is unclear or errors persist, include the exact log lines when asking for help.

## CI / CD

- This repository has GitHub Actions configured to run tests and checks on PRs.
- When merged to `main`, Vercel/Railway will perform the configured deployments (if connected).
