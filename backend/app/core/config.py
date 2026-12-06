from functools import lru_cache

from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings loaded from environment variables.

    No secrets are hardcoded. Provide values via environment variables or a local
    .env file (see .env.example). The .env file must never be committed.
    """

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    app_name: str = Field(default="Souq Djibouti API", min_length=1)
    app_env: str = Field(default="development", min_length=1)
    api_version: str = Field(default="v1", min_length=1)
    database_url: str = Field(..., min_length=1, description="PostgreSQL SQLAlchemy URL")

    @field_validator("app_env")
    @classmethod
    def validate_app_env(cls, value: str) -> str:
        normalized = value.strip().lower()
        allowed = {"development", "test", "staging", "production"}
        if normalized not in allowed:
            raise ValueError(
                f"APP_ENV must be one of: {', '.join(sorted(allowed))}."
            )
        return normalized

    @field_validator("api_version")
    @classmethod
    def validate_api_version(cls, value: str) -> str:
        normalized = value.strip().lower()
        if not normalized.startswith("v") or not normalized[1:].isdigit():
            raise ValueError("API_VERSION must look like 'v1', 'v2', etc.")
        return normalized

    @field_validator("database_url")
    @classmethod
    def validate_database_url(cls, value: str) -> str:
        normalized = value.strip()
        if not normalized:
            raise ValueError("DATABASE_URL is required.")
        allowed_prefixes = (
            "postgresql://",
            "postgresql+psycopg://",
            "postgresql+psycopg2://",
        )
        if not normalized.startswith(allowed_prefixes):
            raise ValueError(
                "DATABASE_URL must be a PostgreSQL SQLAlchemy URL "
                "(e.g. postgresql+psycopg://user:password@host:5432/dbname)."
            )
        return normalized


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    """Return cached settings. Raises a clear validation error when config is invalid."""

    return Settings()
