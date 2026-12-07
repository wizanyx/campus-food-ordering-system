"""FastAPI application entry point."""

import logging
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import ws
from app.api.v1.api import api_router
from app.core.config import settings
from app.services import notifications, payments

logging.basicConfig(
    level=settings.LOG_LEVEL.upper(),
    format="%(asctime)s %(levelname)s [%(name)s] %(message)s",
)
logger = logging.getLogger("app")


@asynccontextmanager
async def lifespan(_: FastAPI) -> AsyncIterator[None]:
    """Log which optional integrations are active on startup."""
    logger.info("%s starting up - API docs at /docs", settings.APP_NAME)
    logger.info(
        "Integrations: stripe=%s email=%s sms=%s",
        "on" if payments.stripe_enabled() else "demo",
        "sendgrid" if notifications.email_enabled() else "console",
        "twilio" if notifications.sms_enabled() else "console",
    )
    yield
    logger.info("%s shutting down", settings.APP_NAME)


app = FastAPI(
    title=settings.APP_NAME,
    description=settings.APP_NAME + " System API",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# REST API and WebSocket routes
app.include_router(api_router, prefix="/api/v1")
app.include_router(ws.router)
