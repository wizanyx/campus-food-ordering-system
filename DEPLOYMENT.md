# Deployment Guide

Complete guide for deploying the Wooster Late Night Food Ordering application.

## 📋 Table of Contents

- [Deployment Options](#deployment-options)
- [Method 1: Vercel + Railway (Recommended)](#method-1-vercel--railway-recommended)
- [Method 2: Docker (Self-hosted)](#method-2-docker-self-hosted)
- [Environment Variables](#environment-variables)
- [Custom Domains](#custom-domains)
- [Monitoring & Logs](#monitoring--logs)
- [Troubleshooting](#troubleshooting)

## Deployment Options

This project supports two deployment methods:

| Method | Best For | Difficulty | Cost |
|--------|----------|------------|------|
| **Vercel + Railway** | Production, live demos | Easy | Free tier available |
| **Docker** | Self-hosted, full control | Medium | Server costs |

---

## Method 1: Vercel + Railway (Recommended)

Best for production deployment with automatic CI/CD.

### Prerequisites

- GitHub repository
- [Vercel account](https://vercel.com/signup)
- [Railway account](https://railway.app/)

### Architecture
```
GitHub Push
    ↓
CI Tests Run (GitHub Actions)
    ↓
Auto-Deploy:
├── Frontend → Vercel
└── Backend → Railway (+ PostgreSQL)
```

---

### Frontend Deployment (Vercel)

#### 1. Connect Repository

1. Go to [vercel.com/new](https://vercel.com/new)
2. Click "Import Git Repository"
3. Select your GitHub repository
4. Click "Import"

#### 2. Configure Project
```
Framework Preset: Vite
Root Directory: frontend
Build Command: npm run build
Output Directory: dist
Install Command: npm install
Node.js Version: 20.x
```

#### 3. Environment Variables

Add these in Vercel dashboard (Settings → Environment Variables):
```bash
VITE_API_URL=https://your-backend.up.railway.app
VITE_WS_URL=wss://your-backend.up.railway.app
VITE_APP_NAME=Late Night Food Ordering
```

**Important:** Add these to **all environments** (Production, Preview, Development)

#### 4. Deploy

Click "Deploy" - Vercel will:
- ✅ Install dependencies
- ✅ Build your application
- ✅ Deploy to CDN
- ✅ Provide deployment URL

#### 5. Automatic Deployments

Vercel automatically deploys:
- **Production**: On push to `main` branch
- **Preview**: On pull requests (each PR gets unique URL)

---

### Backend Deployment (Railway)

#### 1. Connect Repository

1. Go to [railway.app/new](https://railway.app/new)
2. Click "Deploy from GitHub repo"
3. Select your repository
4. Click "Deploy Now"

#### 2. Add PostgreSQL Database

1. Click "New" → "Database" → "Add PostgreSQL"
2. Railway automatically provides `DATABASE_URL`

#### 3. Configure Service

Click on your backend service → Settings:
```
Root Directory: backend
Build Command: (leave empty, Railway auto-detects)
Start Command: sh -c "alembic upgrade head && gunicorn app.main:app --workers 4 --worker-class uvicorn.workers.UvicornWorker --bind 0.0.0.0:$PORT"
```

**The start command:**
- Runs migrations first
- Then starts Gunicorn with 4 workers
- Uses `$PORT` (Railway provides this)

#### 4. Environment Variables

Add these in Railway dashboard (Variables tab):
```bash
# Database (automatically provided)
DATABASE_URL=${{Postgres.DATABASE_URL}}

# Security (generate random 32-character strings)
SECRET_KEY=your-random-secret-key-32-chars
JWT_SECRET_KEY=your-random-jwt-key-32-chars
JWT_ACCESS_TOKEN_EXPIRE_MINUTES=30

# CORS (your Vercel frontend URL)
CORS_ORIGINS=https://your-frontend.vercel.app,https://your-frontend-*.vercel.app

# External Services
STRIPE_SECRET_KEY=sk_live_your_stripe_key
SENDGRID_API_KEY=SG.your_sendgrid_key
SENDGRID_FROM_EMAIL=noreply@yourdomain.com
TWILIO_ACCOUNT_SID=your_twilio_sid
TWILIO_AUTH_TOKEN=your_twilio_token
TWILIO_PHONE_NUMBER=+1234567890
```

**Generating Secure Keys:**
```bash
# On macOS/Linux
openssl rand -hex 32

# Or in Python
python3 -c "import secrets; print(secrets.token_hex(32))"
```

#### 5. Deploy

Railway will:
- ✅ Auto-detect Python project
- ✅ Install dependencies with Poetry
- ✅ Run migrations
- ✅ Start your application
- ✅ Provide public URL

#### 6. Health Check

Railway provides a public URL like `https://your-app.up.railway.app`

Test it:
```bash
curl https://your-backend.up.railway.app/health
# Should return: {"status":"healthy"}
```

---

### Connecting Frontend to Backend

After both are deployed:

1. **Get Railway backend URL** from Railway dashboard
2. **Update Vercel environment variables:**
   - Go to Vercel → Settings → Environment Variables
   - Update `VITE_API_URL` with Railway URL
   - Click "Save"
3. **Redeploy frontend:**
   - Go to Deployments tab
   - Click "..." on latest deployment
   - Click "Redeploy"

---

### Custom Domains

#### Vercel Custom Domain

1. Go to Project Settings → Domains
2. Add your domain (e.g., `food.yourdomain.com`)
3. Update DNS records as instructed:
```
   Type: CNAME
   Name: food
   Value: cname.vercel-dns.com
```

#### Railway Custom Domain

1. Go to Project Settings → Networking → Custom Domains
2. Add your domain (e.g., `api.yourdomain.com`)
3. Update DNS records:
```
   Type: CNAME
   Name: api
   Value: your-app.up.railway.app
```

4. **Update CORS in Railway:**
```bash
   CORS_ORIGINS=https://food.yourdomain.com
```

5. **Update API URL in Vercel:**
```bash
   VITE_API_URL=https://api.yourdomain.com
```

---

### CI/CD Integration

GitHub Actions automatically:
- ✅ Runs tests on pull requests
- ✅ Checks code quality
- ✅ Blocks merge if tests fail

Vercel and Railway:
- ✅ Auto-deploy on push to `main`
- ✅ Create preview deployments for PRs
- ✅ Run health checks
- ✅ Auto-rollback on failure

**No manual deployment needed!**

---

## Method 2: Docker (Self-hosted)

Best for full control, resume projects, or local testing.

### Prerequisites

- Server with Docker installed (VPS, AWS EC2, DigitalOcean, etc.)
- Domain name (optional but recommended)
- SSH access to server

---

### Server Setup

#### 1. Provision Server

Minimum requirements:
- **CPU**: 1 vCPU (2+ recommended)
- **RAM**: 2GB (4GB recommended)
- **Storage**: 20GB
- **OS**: Ubuntu 22.04 LTS (recommended)

#### 2. Install Docker
```bash
# SSH into server
ssh user@your-server.com

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER

# Install Docker Compose
sudo apt-get update
sudo apt-get install docker-compose-plugin

# Verify
docker --version
docker compose version
```

---

### Application Deployment

#### 1. Clone Repository
```bash
git clone https://github.com/YOUR_USERNAME/wooster-late-night-food.git
cd wooster-late-night-food
```

#### 2. Configure Environment
```bash
# Create production environment file
cp .env.example .env

# Edit with your production values
nano .env
```

**`.env` file:**
```bash
# Database
POSTGRES_USER=postgres
POSTGRES_PASSWORD=your-strong-password-here
POSTGRES_DB=food_ordering

# Backend Security
SECRET_KEY=your-random-secret-key-32-chars
JWT_SECRET_KEY=your-random-jwt-key-32-chars
JWT_ACCESS_TOKEN_EXPIRE_MINUTES=30

# CORS (your domain)
CORS_ORIGINS=https://yourdomain.com,https://www.yourdomain.com

# Frontend Build
VITE_API_URL=/api
VITE_WS_URL=/ws
VITE_APP_NAME=Late Night Food Ordering

# External Services
STRIPE_SECRET_KEY=sk_live_your_key
SENDGRID_API_KEY=your_key
SENDGRID_FROM_EMAIL=noreply@yourdomain.com
TWILIO_ACCOUNT_SID=your_sid
TWILIO_AUTH_TOKEN=your_token
TWILIO_PHONE_NUMBER=+1234567890
```

#### 3. Build and Start
```bash
# Build Docker images
make docker-prod-build

# Start all services
make docker-prod-up

# Check status
make docker-prod-ps

# View logs
make docker-prod-logs
```

Services will be available:
- **Frontend + Backend**: http://your-server-ip
- **API docs**: http://your-server-ip/api/docs

#### 4. Verify Deployment
```bash
# Check health
curl http://localhost/api/health

# Should return: {"status":"healthy"}

# Check containers
docker ps

# All 3 containers should be running:
# - food-ordering-frontend
# - food-ordering-backend
# - food-ordering-db
```

---

### SSL Setup (Recommended)

Use Nginx as reverse proxy with Let's Encrypt SSL.

#### 1. Install Nginx
```bash
sudo apt-get update
sudo apt-get install nginx
```

#### 2. Configure Nginx
```bash
sudo nano /etc/nginx/sites-available/food-ordering
```

Add this configuration:
```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    location / {
        proxy_pass http://localhost:80;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable site:
```bash
sudo ln -s /etc/nginx/sites-available/food-ordering /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

#### 3. Install SSL Certificate
```bash
# Install Certbot
sudo apt-get install certbot python3-certbot-nginx

# Get certificate
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Auto-renewal is set up automatically
```

Now your app is available at `https://yourdomain.com` with SSL! 🔒

---

### Updating Application
```bash
# SSH into server
ssh user@your-server.com
cd wooster-late-night-food

# Pull latest changes
git pull origin main

# Rebuild and restart
make docker-prod-rebuild

# Check status
make docker-prod-ps
make docker-prod-logs
```

---

### Backup Database
```bash
# Backup
docker exec food-ordering-db pg_dump -U postgres food_ordering > backup.sql

# Restore
docker exec -i food-ordering-db psql -U postgres food_ordering < backup.sql
```

---

## Environment Variables Reference

### Backend Variables

| Variable | Description | Required | Example |
|----------|-------------|----------|---------|
| `DATABASE_URL` | PostgreSQL connection string | Yes | `postgresql+asyncpg://user:pass@host:5432/db` |
| `SECRET_KEY` | Application secret key | Yes | Random 32+ chars |
| `JWT_SECRET_KEY` | JWT signing key | Yes | Random 32+ chars |
| `JWT_ACCESS_TOKEN_EXPIRE_MINUTES` | Token expiration | No | `30` (default) |
| `CORS_ORIGINS` | Allowed origins (comma-separated) | Yes | `https://app.com` |
| `STRIPE_SECRET_KEY` | Stripe API key | Yes | `sk_live_...` |
| `SENDGRID_API_KEY` | SendGrid API key | Yes | `SG....` |
| `SENDGRID_FROM_EMAIL` | Email sender address | Yes | `noreply@domain.com` |
| `TWILIO_ACCOUNT_SID` | Twilio account SID | Yes | `AC...` |
| `TWILIO_AUTH_TOKEN` | Twilio auth token | Yes | `...` |
| `TWILIO_PHONE_NUMBER` | Twilio phone number | Yes | `+1234567890` |

### Frontend Variables (Build Time)

| Variable | Description | Required | Example |
|----------|-------------|----------|---------|
| `VITE_API_URL` | Backend API URL | Yes | `https://api.domain.com` or `/api` |
| `VITE_WS_URL` | WebSocket URL | Yes | `wss://api.domain.com` or `/ws` |
| `VITE_APP_NAME` | Application name | No | `Late Night Food Ordering` |

---

## Custom Domains

### Vercel Custom Domain

1. Go to Project Settings → Domains
2. Add your domain (e.g., `food.yourdomain.com`)
3. Update DNS records as instructed:
```
   Type: CNAME
   Name: food
   Value: cname.vercel-dns.com
```

### Railway Custom Domain

1. Go to Project Settings → Networking → Custom Domains
2. Add your domain (e.g., `api.yourdomain.com`)
3. Update DNS records:
```
   Type: CNAME
   Name: api
   Value: your-app.up.railway.app
```

4. **Update CORS in Railway:**
```bash
   CORS_ORIGINS=https://food.yourdomain.com
```

5. **Update API URL in Vercel:**
```bash
   VITE_API_URL=https://api.yourdomain.com
```

---

## Monitoring & Logs

### Vercel

- **Logs:** Project → Deployments → Click deployment → Logs
- **Analytics:** Built-in Web Analytics (free)
- **Monitoring:** Automatic health checks, error tracking, performance metrics

### Railway

- **Logs:** Project → Service → Logs tab (real-time streaming)
- **Metrics:** CPU usage, memory usage, network traffic, request volume
- **Database:** Connection count, query performance, storage usage

### Docker
```bash
# View all logs
make docker-prod-logs

# Follow logs in real-time
docker-compose -f docker-compose.prod.yml logs -f

# Specific service
docker-compose -f docker-compose.prod.yml logs backend

# Container stats
docker stats

# Health status
make docker-prod-ps
```

---

## Troubleshooting

### Vercel Issues

**Build Fails:**
- Check build logs in Vercel dashboard
- Common causes: missing environment variables, TypeScript errors, wrong Node.js version
- Solution: Add missing env vars, fix errors locally first, set Node.js version in Project Settings

**Environment Variables Not Working:**
- Variables are only available after redeploy
- After adding/changing vars: Deployments → ... → Redeploy

**CORS Errors:**
- Update backend `CORS_ORIGINS` to include Vercel domain
- Include both `https://your-app.vercel.app` and `https://your-app-*.vercel.app` (for preview deployments)

### Railway Issues

**Database Connection Errors:**
- Check `DATABASE_URL` format in Railway
- Should be: `postgresql://user:pass@host:port/db` (NOT `postgresql+asyncpg://...`)
- Railway provides correct format automatically with `${{Postgres.DATABASE_URL}}`

**Application Crashes on Start:**
- Check logs in Railway dashboard
- Common causes: missing environment variables, migration failures, port binding issues
- Solution: Add all required env vars, ensure start command includes `alembic upgrade head`, use `$PORT` variable

**Out of Memory:**
- Upgrade Railway plan for more memory
- Or reduce Gunicorn workers: `--workers 2` (instead of 4)

### Docker Issues

**Containers Won't Start:**
```bash
# Check logs
make docker-prod-logs

# Check container status
docker ps -a

# Common fixes
docker system prune -a  # Clean up
make docker-prod-build  # Rebuild
make docker-prod-up     # Start
```

**Database Connection Refused:**
```bash
# Check if database is healthy
docker inspect food-ordering-db

# Check logs
docker logs food-ordering-db

# Reset database
make docker-prod-down
make docker-prod-up
```

**Port Conflicts:**
```bash
# Change ports in docker-compose.prod.yml:
ports:
  - "8080:80"  # Change from 80 to 8080
```

### Migration Issues
```bash
# Railway/Docker: Check logs for migration errors
# Common causes: migration file conflicts, database schema mismatch, missing dependencies

# Check alembic_version table:
docker exec food-ordering-db psql -U postgres -d food_ordering -c "SELECT * FROM alembic_version;"

# Manually run migrations:
docker exec food-ordering-backend alembic upgrade head
```

---

## Additional Resources

- [Vercel Documentation](https://vercel.com/docs)
- [Railway Documentation](https://docs.railway.app/)
- [Docker Documentation](https://docs.docker.com/)
- [Let's Encrypt](https://letsencrypt.org/)
- [Nginx Configuration](https://nginx.org/en/docs/)

---

## Getting Help

If you encounter issues:

1. Check this guide thoroughly
2. Search [GitHub Issues](https://github.com/YOUR_USERNAME/wooster-late-night-food/issues)
3. Check platform status pages:
   - [Vercel Status](https://www.vercel-status.com/)
   - [Railway Status](https://status.railway.app/)
4. Create detailed issue with:
   - Deployment method
   - Error messages
   - Steps to reproduce
   - Environment details

---

