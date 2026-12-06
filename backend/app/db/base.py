from sqlalchemy.orm import DeclarativeBase


class Base(DeclarativeBase):
    """Declarative base for future SQLAlchemy models.

    Phase 21 creates no business models/tables. Future domain models should inherit
    from this Base so Alembic can discover metadata.
    """

    pass
