from fastapi import FastAPI

from app.api.router import router
from app.core.config import get_settings


def create_app() -> FastAPI:
    settings = get_settings()
    application = FastAPI(
        title=settings.app_name,
        version=settings.api_version,
    )
    application.include_router(router)
    return application


# Default app for `uvicorn app.main:app`. Requires valid environment configuration.
app = create_app()
