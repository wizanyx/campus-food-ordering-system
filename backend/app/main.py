"""FastAPI application entry point."""

from fastapi import FastAPI

app = FastAPI(title="Late Night Food Ordering")


@app.get("/health")
async def health_check() -> dict[str, str]:
    """Health check endpoint."""
    return {"status": "healthy"}
