# Souq Djibouti Backend (Phase 21 — Setup)

## Status
Phase 21 infrastructure setup only. This backend provides a clean FastAPI foundation and database migration infrastructure **without** business modules.

## Approved architecture (Phase 19 / Phase 20 alignment)
- Python
- FastAPI
- PostgreSQL
- SQLAlchemy 2.0
- Alembic
- Pydantic + Pydantic Settings

The structure is modular and ready for future domain modules, but **no business domain modules are implemented in Phase 21**.

## Current Phase 21 limitations (important)
- No authentication / authorization / JWT.
- No users/products/orders/exchanges/payments/coupons/delivery/messaging/reviews/admin modules.
- No CRUD/business endpoints.
- No business models or domain-specific database tables.
- No business migrations generated or executed.
- No real payment or external service integrations.
- No production database connection/modification.

## Project structure
```text
backend/
  app/
    __init__.py
    main.py                 # FastAPI app entry point
    core/
      __init__.py
      config.py             # Pydantic Settings (env-based config)
    db/
      __init__.py
      base.py               # SQLAlchemy declarative Base
      session.py            # Engine/session factory + FastAPI DB dependency
    api/
      __init__.py
      router.py             # Root + health endpoints only
  alembic/
    env.py                  # Alembic env wired to settings + Base metadata
    script.py.mako
    versions/               # Empty (no business migrations)
  alembic.ini
  .env.example              # Placeholder values only
  .gitignore
  requirements.txt
  README.md
```

## Prerequisites
- Python 3.11+ (recommended; project was validated with local Python 3.14 where available)
- PostgreSQL (for future development/testing; not required to import app for Phase 21)

## 1) Python environment setup
From the repository root:

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment:

- Windows (PowerShell): `.\.venv\Scripts\Activate.ps1`
- Windows (cmd): `.\.venv\Scripts\activate.bat`
- macOS/Linux: `source .venv/bin/activate`

## 2) Dependency installation
```bash
python -m pip install --upgrade pip
pip install -r requirements.txt
```

### Dependency choices (Phase 21)
- `fastapi`: API framework.
- `uvicorn[standard]`: ASGI server for local/dev run.
- `SQLAlchemy>=2.0`: ORM/database foundation (2.0 style).
- `alembic`: migration infrastructure.
- `psycopg[binary]`: PostgreSQL driver (SQLAlchemy URL uses `postgresql+psycopg://`).
- `pydantic` / `pydantic-settings`: typed config and env validation.
- `python-dotenv`: `.env` loading support for local development.

## 3) Environment variable configuration
Create a local `.env` file from the example:

```bash
# Windows PowerShell
Copy-Item .env.example .env

# macOS/Linux
cp .env.example .env
```

Edit `.env` with local values. **Never commit real credentials or `.env`.**

Required variables:
- `APP_NAME` (default: `Souq Djibouti API`)
- `APP_ENV` (`development|test|staging|production`)
- `API_VERSION` (e.g. `v1`)
- `DATABASE_URL` (PostgreSQL SQLAlchemy URL, e.g. `postgresql+psycopg://user:password@localhost:5432/souq_djibouti_dev`)

Configuration validation:
- Missing/invalid values raise clear Pydantic validation errors.
- `DATABASE_URL` must be a PostgreSQL SQLAlchemy URL.

## 4) Run the FastAPI server
From `backend/` with the virtual environment activated and `.env` configured:

```bash
uvicorn app.main:app --reload
```

The API will start on `http://127.0.0.1:8000` by default.

## 5) Swagger / API docs
- Swagger UI: `http://127.0.0.1:8000/docs`
- ReDoc: `http://127.0.0.1:8000/redoc`
- OpenAPI JSON: `http://127.0.0.1:8000/openapi.json`

## 6) Health-check endpoint
- `GET /` -> `{ "message": "Souq Djibouti API is running" }`
- `GET /health` -> `{ "status": "ok" }`

The health endpoint reports application status only and does not expose secrets or DB credentials.

## 7) Database configuration (foundation only)
- `app/db/session.py` creates a reusable SQLAlchemy engine and session factory.
- `get_db()` is a FastAPI dependency that yields/closes a session safely.
- `app/db/base.py` defines the declarative `Base` for future models.
- Engine creation does not require an immediate real DB connection.
- **No business tables/models/migrations are created in Phase 21.**

## 8) Alembic initialization
Alembic is initialized/configured for future migrations:
- `alembic.ini` has no hardcoded DB URL.
- `alembic/env.py` loads `DATABASE_URL` from app settings/environment.
- `alembic/env.py` points `target_metadata` to `app.db.base.Base.metadata`.
- `alembic/versions/` is empty.

Do **not** generate or run business migrations in Phase 21.
When future phases are approved, typical commands will be:

```bash
alembic revision --autogenerate -m "describe change"
alembic upgrade head
```

## 9) Quick validation (Phase 21)
Examples (from `backend/`):

```bash
python -m compileall app
python -c "from app.core.config import Settings; print('config import ok')"
python -c "from app.api.router import router; print('router import ok')"
```

For endpoint tests without a real DB, set a placeholder `DATABASE_URL` in the shell only (do not write secrets):

```powershell
$env:DATABASE_URL='postgresql+psycopg://postgres:CHANGE_ME@localhost:5432/souq_djibouti_dev'
python -c "from fastapi.testclient import TestClient; from app.main import app; c=TestClient(app); print(c.get('/').json()); print(c.get('/health').json())"
```
