from fastapi import APIRouter

router = APIRouter()


@router.get("/", tags=["system"])
def root() -> dict[str, str]:
    """Simple root endpoint for Phase 21 infrastructure verification."""

    return {"message": "Souq Djibouti API is running"}


@router.get("/health", tags=["system"])
def health() -> dict[str, str]:
    """Health check endpoint. Does not expose secrets or DB credentials."""

    return {"status": "ok"}
