"""FastAPI application entry point."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1 import api_router  # Import the master router we just made

app = FastAPI(title="Late Night Food Ordering")

# Fix CORS so React can talk to the backend (CRITICAL FOR REACT)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows localhost:5173 to connect
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Connect the routes
# This means all routes will start with /api/v1 (e.g., /api/v1/menu)
app.include_router(api_router, prefix="/api/v1")


@app.get("/health")
async def health_check() -> dict[str, str]:
    """Health check endpoint."""
    return {"status": "healthy"}
