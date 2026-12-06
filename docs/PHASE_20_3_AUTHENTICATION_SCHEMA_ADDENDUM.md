# PHASE 20.3 — AUTHENTICATION & AUTHORIZATION SCHEMA ADDENDUM (DESIGN ONLY)

## 1. Purpose and scope
- **Purpose:** Resolve the Phase 22 documentation gap by defining complete, reviewable database schema proposals for authentication and authorization tables missing from `docs/PHASE_20_DATABASE_DESIGN.md`.
- **Scope (design only):** `users`, `user_profiles`, `roles`, `permissions`, `role_permissions`, `user_roles`, `refresh_sessions` + related auth/security design decisions required before Phase 22 implementation.
- **No implementation performed:** no SQL executed, no DB connection, no tables created, no SQLAlchemy models, no Alembic migrations, no backend/frontend code changes, no dependency/env changes.
- **Approval state:** This addendum has been reconciled (Phase 20.5, documentation-only) against the owner decision record `docs/PHASE_20_3_5_OWNER_DECISIONS.md`. Items explicitly approved by the owner are marked **APPROVED (OWNER D1.x/D2.x/D3.x/D4.x)**. Items that remain pending, deferred, or unresolved are marked **PENDING (OWNER D...)**, **DEFERRED (OWNER D...)**, or **UNRESOLVED (OWNER D...)** and must not be treated as approved. This document is **NOT fully approved** as complete implementation authorization while unresolved/pending gates remain (notably D1.2 backend origin and D4.10 password max-length interpretation / Argon2id parameter selection). No owner decision was changed by this reconciliation.

## 2. Documentation inspected
| File | Sections inspected / evidence | Notes |
|---|---|---|
| `docs/PHASE_20_DATABASE_DESIGN.md` (complete read) | Status/Scope/sources/Conventions/Core rules/Point 1 email normalization/Point 2 coupon allocation/Point 3 checkout idempotency (incl. `buyer_id UUID NOT NULL FK -> users.id`)/Corrected schema constraints/Transaction boundaries/Phase 20.1 decisions/Consistency review/Remaining unresolved decisions | Only DB design doc found. Confirms no full auth table definitions; confirms email normalization rule and `users` references. |
| Repository docs scan (`docs/` only) | `docs/PHASE_20_DATABASE_DESIGN.md` only | No Phase 19 System Design doc found. |
| Repo-wide scan for Phase 19/System Design/auth design docs | `*PHASE*19*`, `*SYSTEM*DESIGN*`, `*auth*design*` | No Phase 19/auth design document found. |
| `docs/PHASE_20_3_AUTHENTICATION_SCHEMA_ADDENDUM.md` (previous draft, complete read) | All sections | Corrected in place per Phase 20.3.1, 20.3.2, 20.3.3 and 20.3.4 review findings. |

**Phase 19 note (factual):** No Phase 19 System Design document exists in the repository. Phase 20 states "Phase 19 decisions are reflected from approved conversation context already captured in this Phase 20 design," but it does not fully specify auth tables/token/cookie/CSRF schema details. Owner-provided Phase 22 context included Phase 19 decisions (modular monolith FastAPI/PostgreSQL/SQLAlchemy 2.0/Alembic/Pydantic/JWT; refresh token in HttpOnly/Secure/SameSite cookie, refresh never localStorage; CSRF protection for cookie-auth refresh/logout). Where used below, these are labeled **APPROVED (owner-provided Phase 19 decision context; Phase 19 system-design document not found in repo)**; any missing details remain pending owner decision unless explicitly approved elsewhere in this addendum/decision record.

## 3. Existing approved conventions / decisions to preserve
| Item | Status | Source |
|---|---|---|
| PostgreSQL 15+, SQLAlchemy 2.0/Alembic-compatible | APPROVED | Phase 20 Conventions |
| Naming: snake_case, plural tables, `id` UUID PK (`gen_random_uuid()`), `*_id` FKs, `created_at`/`updated_at` timestamptz default `now()` | APPROVED | Phase 20 Conventions |
| Money integer DJF; `NUMERIC` only for non-money precision | APPROVED | Phase 20 Conventions |
| Status/type fields: `VARCHAR` + CHECK constraints (no PostgreSQL ENUM by default) | APPROVED | Phase 20 Conventions |
| JSONB only for genuinely flexible safe metadata | APPROVED | Phase 20 Conventions |
| `users.email` normalized (trim+lowercase+validate) in app flows; stored/used normalized consistently | APPROVED | Phase 20 Point 1 |
| `users.email VARCHAR(255) NOT NULL` | APPROVED | Phase 20 Point 1 |
| DB uniqueness via functional unique index `uq_users_email_lower` UNIQUE btree on `users (lower(email))` (canonical); no redundant plain unique | APPROVED | Phase 20 Point 1 |
| Existing marketplace tables may reference `users.id` (e.g. `checkout_sessions.buyer_id` FK -> `users.id`) | APPROVED (existing design reference) | Phase 20 Point 3 |
| No sensitive card data / no plaintext secrets in DB design | APPROVED principle | Phase 20 core rules / security posture |
| Modular monolith + FastAPI + PostgreSQL + SQLAlchemy 2.0 + Alembic + Pydantic + JWT | APPROVED (owner-provided Phase 19 decision context; doc absent in repo) | User Phase 22 context |
| Refresh token in HttpOnly/Secure/SameSite cookie; refresh token never stored in localStorage | APPROVED (owner-provided Phase 19 decision context; doc absent in repo) | User Phase 22 context |
| CSRF protection required for cookie-auth refresh/logout | APPROVED (owner-provided Phase 19 decision context; doc absent in repo) | User Phase 22 context |

## 4. Proposed table definitions (7 tables)

### 4.1 `users` (APPROVED schema decisions per OWNER D4.1/D4.6/D4.8; registration-status default remains D4.6-resolved / Condition 3 policy notes below)

| Column | Type | Nullable | Default | Notes |
|---|---|---:|---|---|
| `id` | UUID | NO | `gen_random_uuid()` (or app-generated UUID) | PK. Canonical identity anchor for auth domain and existing marketplace FKs. |
| `email` | VARCHAR(255) | NO |  | Normalized before persist/lookup: `lower(trim(email))` (NFKC + lowercase). Unique business identity. |
| `password_hash` | VARCHAR(255) | NO |  | Argon2id encoded hash string (PHC format). Never plaintext. Min length 10 chars (D4.10); 128-byte/char max interpretation remains UNRESOLVED (D4.10). |
| `phone` | VARCHAR(30) | YES | NULL | Optional global account phone. E.164 recommended if used. |
| `email_verified_at` | TIMESTAMPTZ | YES | NULL | Null until verified. Presence does **not** auto-grant access unless owner policy says so. |
| `status` | VARCHAR(20) | NO | `'ACTIVE'` (APPROVED default for V1 registration when no activation workflow exists - OWNER D4.6/Condition 3) | CHECK-limited values (see below). |
| `created_at` | TIMESTAMPTZ | NO | `now()` | Immutable. |
| `updated_at` | TIMESTAMPTZ | NO | `now()` | App/DB-managed update timestamp. |
| `last_login_at` | TIMESTAMPTZ | YES | NULL | Set on successful authentication. |
| `deleted_at` | TIMESTAMPTZ | YES | NULL | Soft-delete marker. No hard delete for active-auth identity row. |

**Constraints/indexes:**
- PK: `pk_users` (`id`)
- UNIQUE: `uq_users_email` (`email`)
- CHECK (APPROVED - OWNER D4.6): `ck_users_status` (`status IN ('ACTIVE','PENDING','LOCKED','DISABLED')`)
- CHECK (APPROVED - OWNER D4.8.c): `ck_users_email_not_blank` (`length(trim(email)) > 0`)
- CHECK (APPROVED - OWNER D4.8.c): `ck_users_email_lower_trim` (`email = lower(trim(email))`)
- Index (APPROVED): `ix_users_status` btree (`status`)

**Operational rule (application/service layer):** treat rows with `deleted_at IS NOT NULL` as non-authenticatable. Login/refresh must reject soft-deleted users.

### 4.2 `user_profiles` (APPROVED schema decisions per OWNER D4.1/D4.8.b)

| Column | Type | Nullable | Default | Notes |
|---|---|---:|---|---|
| `user_id` | UUID | NO |  | PK and FK to `users.id` (strict 1:1). |
| `full_name` | VARCHAR(150) | YES | NULL | Display/profile name. |
| `phone` | VARCHAR(30) | YES | NULL | Profile contact phone (may differ from account auth phone). |
| `address` | TEXT | YES | NULL | Free-form address. |
| `avatar_url` | TEXT | YES | NULL | URL/path reference only (no blob storage in DB). |
| `created_at` | TIMESTAMPTZ | NO | `now()` | Immutable. |
| `updated_at` | TIMESTAMPTZ | NO | `now()` | App/DB-managed update timestamp. |

**Constraints/indexes:** PK `pk_user_profiles(user_id)`; FK `fk_user_profiles_user_id_users`; UNIQUE enforced by PK. **No `ix_user_profiles_phone` index in V1** (APPROVED - OWNER D4.8.b; do not create now).

### 4.3 `roles` (APPROVED schema decisions per OWNER D4.3/D4.8.a)

| Column | Type | Nullable | Default | Notes |
|---|---|---:|---|---|
| `id` | UUID | NO | `gen_random_uuid()` | PK. |
| `code` | VARCHAR(50) | NO |  | Stable machine code (e.g., `ADMIN`, `USER`). Unique. |
| `name` | VARCHAR(100) | NO |  | Human label (not unique in V1). |
| `description` | TEXT | YES | NULL | Optional. |
| `is_active` | BOOLEAN | NO | `true` | Inactive roles not grantable/effective (policy). |
| `created_at` | TIMESTAMPTZ | NO | `now()` | Immutable. |
| `updated_at` | TIMESTAMPTZ | NO | `now()` | App/DB-managed update timestamp. |

**Constraints/indexes:** PK `pk_roles`; UNIQUE `uq_roles_code` (APPROVED - OWNER D4.8.a); **no `uq_roles_name` in V1** (removed per OWNER D4.8.a); CHECK `ck_roles_code_not_blank` (`length(trim(code)) > 0`).

### 4.4 `permissions` (APPROVED table structure — OWNER D4.3/D4.5/D4.8; no seed data / permission-code catalog approved in V1)
| Column | PostgreSQL type | Null | Default | Constraints / notes |
|---|---|---:|---|---|
| `id` | UUID | NO | `gen_random_uuid()` | PK (`pk_permissions`) |
| `code` | VARCHAR(100) | NO |  | Stable machine code (example only: `users:read`; not an approved seed). |
| `description` | VARCHAR(255) | YES | NULL | Optional. |
| `is_active` | BOOLEAN | NO | `true` | Disable without deleting relation history (semantics in Section 12). |
| `created_at` | TIMESTAMPTZ | NO | `now()` |  |
| `updated_at` | TIMESTAMPTZ | NO | `now()` | Application-managed. |

**Constraints/indexes:** PK `pk_permissions`; UNIQUE `uq_permissions_code`; CHECK `ck_permissions_code_not_blank`.

### 4.5 `role_permissions` (APPROVED table structure — OWNER D4.3/D4.5/D4.8)
| Column | PostgreSQL type | Null | Default | Constraints / notes |
|---|---|---:|---|---|
| `role_id` | UUID | NO |  | FK to `roles.id` |
| `permission_id` | UUID | NO |  | FK to `permissions.id` |
| `created_at` | TIMESTAMPTZ | NO | `now()` | Assignment timestamp |

**Constraints/indexes:** PK `pk_role_permissions(role_id,permission_id)`; FKs `fk_role_permissions_role_id_roles`, `fk_role_permissions_permission_id_permissions`; index `ix_role_permissions_permission_id`.

### 4.6 `user_roles` (APPROVED table structure — OWNER D4.3/D4.5/D4.8; role assignment/bootstrap workflow details deferred)
| Column | PostgreSQL type | Null | Default | Constraints / notes |
|---|---|---:|---|---|
| `user_id` | UUID | NO |  | FK to `users.id` |
| `role_id` | UUID | NO |  | FK to `roles.id` |
| `assigned_at` | TIMESTAMPTZ | NO | `now()` | Assignment timestamp |
| `assigned_by_user_id` | UUID | YES | NULL | Optional audit actor FK to `users.id`; NULL allowed for system/bootstrap/manual admin SQL context (separate secure bootstrap planning deferred). No self-assignment restriction defined in V1 (deferred implementation policy). |

**Constraints/indexes:** PK `pk_user_roles(user_id,role_id)`; FKs `fk_user_roles_user_id_users`, `fk_user_roles_role_id_roles`, `fk_user_roles_assigned_by_user_id_users` (nullable); index `ix_user_roles_role_id`.

### 4.7 `refresh_sessions` (APPROVED table structure — OWNER D4.1/D4.3/D4.4/D4.5/D4.7/D4.8.d-j/D4.9; reuse-detection implementation details remain as approved policy constraints)

| Column | Type | Nullable | Default | Notes |
|---|---|---:|---|---|
| `id` | UUID | NO | `gen_random_uuid()` | PK. Refresh-session row id (also root `family_id` for first session in chain). |
| `user_id` | UUID | NO |  | FK to `users.id`. Session owner. |
| `family_id` | UUID | NO |  | Lineage/root-session identifier for reuse-detection scope. For a root session, `family_id = id`; replacement sessions inherit same `family_id`. Not a FK (self-reference not required). |
| `token_hash` | VARCHAR(64) | NO |  | SHA-256 lowercase hex hash of opaque refresh token. Plaintext token never stored. Exact-match lookup only. |
| `issued_at` | TIMESTAMPTZ | NO | `now()` | Issuance time. |
| `expires_at` | TIMESTAMPTZ | NO |  | Absolute expiration. Must be > `issued_at`. |
| `revoked_at` | TIMESTAMPTZ | YES | NULL | Set when revoked/rotated/invalidated. |
| `replaced_by_session_id` | UUID | YES | NULL | FK to `refresh_sessions.id` (self). Set on rotation to successor session. |
| `revoked_reason` | VARCHAR(30) | YES | NULL | Controlled values (see constraints below). |
| `ip_address` | VARCHAR(45) | YES | NULL | Optional audit metadata (IPv4/IPv6 text). |
| `user_agent` | VARCHAR(512) | YES | NULL | Optional audit metadata (truncated/sanitized by app). |
| `last_used_at` | TIMESTAMPTZ | YES | NULL | Updated on successful refresh use. |
| `created_at` | TIMESTAMPTZ | NO | `now()` | Row creation time. |
| `created_by_context` | VARCHAR(30) | NO | `'LOGIN'` | Controlled values (see constraints below). |

**Constraints/indexes:**
- PK (APPROVED): `pk_refresh_sessions` (`id`)
- FK (APPROVED D4.5 / D4.8.i): `fk_refresh_sessions_user_id_users` (`user_id`) REFERENCES `users(id)`
- FK (APPROVED D4.5 / D4.8.i): `fk_refresh_sessions_replaced_by_session_id_refresh_sessions` (`replaced_by_session_id`) REFERENCES `refresh_sessions(id)`
- UNIQUE (APPROVED D4.8.d / D4.9): `uq_refresh_sessions_token_hash` (`token_hash`)
- CHECK (APPROVED): `ck_refresh_sessions_expires_after_created` (`expires_at > created_at`)
- CHECK (APPROVED): `ck_refresh_sessions_revoked_reason` (`revoked_reason IS NULL OR revoked_reason IN ('ROTATED','LOGOUT','REUSE_DETECTED','ADMIN_REVOKE','PASSWORD_CHANGE','EXPIRED')`)
- CHECK (APPROVED D4.8.e): `ck_refresh_sessions_revoked_state_consistent` (`(revoked_at IS NULL) = (revoked_reason IS NULL)`) (revoked_at and revoked_reason must be both NULL or both NOT NULL)
- CHECK (APPROVED): `ck_refresh_sessions_created_by_context` (`created_by_context IN ('LOGIN','REFRESH_ROTATION','ADMIN')`)
- CHECK (APPROVED D4.8.d / D4.9): `ck_refresh_sessions_token_hash_hex` (`token_hash ~ '^[0-9a-f]{64}$'`) (stores lowercase SHA-256 hex; exact 64-char hash)
- Index (APPROVED D4.8.h): `ix_refresh_sessions_family_id` (`family_id`)
- Composite index (APPROVED D4.8.g): `ix_refresh_sessions_user_id_revoked_at` (`user_id`, `revoked_at`)
- Index (APPROVED D4.8.h): `ix_refresh_sessions_expires_at` (`expires_at`)
- Partial index (APPROVED D4.8.h): `ix_refresh_sessions_active_user_id` (`user_id`, `expires_at`) WHERE `revoked_at IS NULL`
- **No `ix_refresh_sessions_user_id` in V1** (removed per OWNER D4.8.f because composite `(user_id, revoked_at)` covers needed lookups).

**Lineage integrity limitation (APPROVED as limitation note - OWNER D4.4/D4.7/D4.8.j):** The schema above does **not** enforce `family_id` membership or same-user lineage through a complete set of database constraints alone (because `family_id` is not a FK and SQL CHECK constraints cannot reference other rows). V1 requires application-level transaction/service controls to prevent cross-family linkage and cross-user family reuse. Enforceable DB guarantee is limited to: `replaced_by_session_id` references an existing `refresh_sessions.id` row. Optional stricter DB trigger/constraint is DEFERRED (not required for V1).

## 5. Column-by-column data dictionary (consolidated)
(See table definitions above; key clarifications below.)
- `users.email`: normalized (trim+lowercase+validate) before storage/lookup; DB uniqueness by `lower(email)` preserved; DB CHECK enforces `email = lower(trim(email))` (APPROVED D4.8.c).
- `users.password_hash`: Argon2id PHC string (approved D4.10 subset), never plaintext; min 10 chars approved. UNRESOLVED (D4.10 gates): 128 max-length bytes-vs-chars interpretation and exact enforcement/UTF-8 handling; Argon2id memory/iterations/parallelism selection and environment testing.
- `users.status`: account-state gate for login/refresh/authorization (Section 12); V1 default ACTIVE when no activation workflow exists (APPROVED D4.6).
- `refresh_sessions.family_id`: scopes reuse revocation to affected lineage (application-level controls; D4.4/D4.7/D4.8.j).
- `refresh_sessions.token_hash`: SHA-256 lowercase hex of high-entropy opaque refresh token in VARCHAR(64) with CHECK `^[0-9a-f]{64}$` (APPROVED D4.8.d/D4.9); never plaintext token.
- `refresh_sessions.revoked_reason` / `revoked_at`: consistency CHECK requires both NULL or both NOT NULL (APPROVED D4.8.e); `EXPIRED` may be recorded by cleanup/transition logic or treated as derived by `expires_at` (policy detail).

## 6. Relationships and cardinalities (APPROVED - OWNER D4.5: 8 FK ON DELETE behaviors + 1 marketplace-preservation rule)
| Relationship | Cardinality | FK | Delete behavior (APPROVED - OWNER D4.5) | Rationale |
|---|---|---|---|---|
| `users` -> `user_profiles` | 1 : 0..1 | `user_profiles.user_id -> users.id` | `ON DELETE CASCADE` | Dependent profile data. |
| `users` -> `user_roles` | 1 : N | `user_roles.user_id -> users.id` | `ON DELETE CASCADE` | Dependent assignment rows. |
| `roles` -> `user_roles` | 1 : N | `user_roles.role_id -> roles.id` | `ON DELETE RESTRICT` | Prevent silent role-graph breakage. |
| `users` -> `user_roles.assigned_by_user_id` | 1 : N (optional) | `user_roles.assigned_by_user_id -> users.id` | `ON DELETE SET NULL` | Preserve audit history. |
| `roles` -> `role_permissions` | 1 : N | `role_permissions.role_id -> roles.id` | `ON DELETE CASCADE` | Dependent mapping rows. |
| `permissions` -> `role_permissions` | 1 : N | `role_permissions.permission_id -> permissions.id` | `ON DELETE RESTRICT` | Prevent silent permission-graph breakage. |
| `users` -> `refresh_sessions` | 1 : N | `refresh_sessions.user_id -> users.id` | `ON DELETE CASCADE` | Dependent sessions. |
| `refresh_sessions` -> `refresh_sessions` (replacement) | 1 : 0..1 | `replaced_by_session_id -> refresh_sessions.id` | `ON DELETE SET NULL` | Preserve lineage row if replacement removed by retention. |
| existing marketplace tables -> `users` | N : 1 | e.g. `checkout_sessions.buyer_id -> users.id` | **DO NOT ALTER** | Phase 20 compatibility (approved marketplace-preservation rule; not a new auth FK). |

## 7. Cookie configuration (CORRECTION 1)

### Approved V1 production cookie configuration (OWNER D1.4/D1.5 - APPROVED)
Use `__Host-` cookie prefix for the refresh cookie (approved V1 production/staging rule):
- Name: `__Host-sdq_refresh`
- `HttpOnly=true`
- `Secure=true`
- `SameSite=Lax` (approved)
- `Path=/` (**required by `__Host-`**)
- `Domain`: omitted/absent (**required by `__Host-`**)
- `Max-Age`/`Expires`: aligned with refresh-session expiration
- Sent only over HTTPS

**Why `Path=/` (approved):** Browser `__Host-` rules require `Secure`, `Path=/`, and no `Domain` attribute. A path-scoped `Path=/api/v1/auth` refresh cookie is incompatible with the `__Host-` prefix.

### Unselected alternative (NOT selected for V1 production architecture)
- Name: `sdq_refresh` (no `__Host-` prefix)
- `HttpOnly=true`
- `Secure=true`
- `SameSite=Lax` (proposed)
- `Path=/api/v1/auth`
- `Domain`: omitted/absent (host-only)
- Expiration aligned with refresh-session expiration

### Trade-off
| Option | Pros | Cons |
|---|---|---|
| `__Host-sdq_refresh` + `Path=/` | Strongest host-bound cookie rules; prevents Domain/Path weakening; good default security | Cookie sent to all paths on host (larger attach surface), so CSRF protections and endpoint scoping remain mandatory |
| `sdq_refresh` + `Path=/api/v1/auth` | Narrows cookie scope to auth endpoints | Loses `__Host-` enforcement; must carefully avoid Domain attribute and insecure variants |

### Deployment topology / frontend-backend cookie compatibility (CONDITION 1 - RECONCILED WITH OWNER DECISIONS)

**Inspected project evidence (no domains invented):**
- `README.md`: Next.js frontend local dev runs at `http://localhost:3000` ("Open http://localhost:3000 with your browser..."). README also contains a generic Vercel deployment note but does not by itself establish the owner-approved production origin value.
- `backend/.env.example`: only `APP_NAME`, `APP_ENV`, `API_VERSION`, `DATABASE_URL` placeholders; **no frontend/backend URL, domain, origin, CORS, cookie, or SameSite settings**.
- `backend/app/core/config.py`: only `app_name`, `app_env`, `api_version`, `database_url`; **no CORS/origin/frontend/backend/domain/cookie settings**.
- No Vercel config, reverse-proxy config, CORS middleware config, or production domain config files found in repository.

**Phase 19 note (factual):** No Phase 19 System Design document exists in the repository to declare the deployment topology.

**Owner-approved production frontend origin (OWNER D1.1 - APPROVED):** `https://marketplace-djibout-i-n1lt.vercel.app/` (HTTPS, port 443). This is the approved frontend origin value for V1 production configuration.

**Backend production origin (OWNER D1.2 - DEFERRED / PENDING):** FastAPI backend is not deployed yet. The actual backend API origin (Render URL/hostname) will be recorded after backend deployment. Do not invent a Render URL, hostname, or origin.

**Approved V1 deployment architecture (OWNER D1.3 - APPROVED): Choice A - same-origin Next.js proxy on Vercel**
- Browser calls same-origin relative `/api/...` endpoints on the Vercel/Next.js origin (`https://marketplace-djibout-i-n1lt.vercel.app/`).
- Next.js server-side proxy/route handler forwards the request server-to-server to the FastAPI backend on Render (actual Render origin to be recorded after deployment per D1.2).
- The browser must **never** call Render directly in V1.
- No browser-to-Render CORS policy is required for this approved proxied flow.
- Cookies and CSRF protections are applied on the Vercel same-origin surface.
- The Next.js proxy must forward required request context to FastAPI as applicable: `Cookie` (when needed for refresh/session flows), `Authorization` (when access token is forwarded), `X-CSRF-Token` for unsafe requests requiring CSRF validation, and any other explicitly required safe headers; it must also forward `Set-Cookie` response headers from FastAPI back to the browser when session cookies are issued/rotated/cleared.
- FastAPI remains responsible for authentication, authorization, and applicable CSRF validation. The proxy does not replace backend security checks.
- No backend secrets or secret-bearing credentials are exposed in frontend code or browser-accessible bundles.

| Scenario | Definition | V1 status |
|---|---|---|
| Same-origin browser surface via Next.js proxy (approved) | Browser talks only to Vercel same-origin `/api/...`; Next.js forwards server-to-server to Render | **APPROVED (D1.3)**. Host-only cookie works simply; browser CORS not required for proxied flow |
| Same-site, different origin | Same registrable site but different origins/hosts/ports depending on setup | Not selected for V1 browser flow |
| Cross-site browser-to-API | Different registrable sites called directly by browser | **Not approved for V1**. Would require `SameSite=None; Secure`, CORS allowlist with credentials, and extra hardening |

**Required decisions before Phase 22 implementation (remaining):**
1. ~~Confirm production frontend origin~~ - **APPROVED (D1.1):** `https://marketplace-djibout-i-n1lt.vercel.app/`.
2. **PENDING / DEFERRED (D1.2):** Confirm production backend API origin after Render deployment (exact scheme/host/path base). Do not invent.
3. ~~Confirm browser topology~~ - **APPROVED (D1.3):** same-origin browser-to-Next.js `/api/...`; Next.js server-to-server proxy to FastAPI.
4. **DEFERRED (D1.2):** Record final Render origin and verify proxy target configuration with the real production URL.
5. ~~Confirm cookie Domain/Path/SameSite/Secure values for V1 topology~~ - **APPROVED (D1.4/D1.5/D4.1):** host-only, `Secure=true` in prod/staging, `SameSite=Lax`, `__Host-` prefix rules as specified.
6. Confirm local-dev topology details for proxy/no-proxy behavior (implementation planning detail; must remain compatible with approved cookie strategy).
7. If mobile/native clients are planned, confirm whether they use cookie refresh or a separate token-storage strategy (separate auth channel, out of V1 scope).

### Local development notes (implementation-planning details; not a production-architecture change)
- Production/staging (approved): `Secure=true` always; HTTPS only; never disable `HttpOnly`. Approved V1 browser architecture remains D1.3 (browser -> Vercel same-origin `/api/...` -> Next.js server-side proxy -> FastAPI on Render). D1.2 Render origin remains pending.
- Local dev: prefer HTTPS localhost. If plain HTTP localhost is explicitly used for developer convenience, a separate non-`__Host-` dev-only cookie name/config may be allowed by environment flag; this exception must be environment-gated and impossible to enable in production.
- If local frontend/backend run on different origins (e.g. `localhost:3000` and another local port), local topology remains an implementation-planning detail: either use same-origin proxy (recommended, consistent with approved D1.3 production architecture) or define explicit local-only CORS+CSRF rules. No local-dev choice changes D1.3.
- If cross-origin local dev is chosen, do not use wildcard CORS with credentials; allow only explicit localhost origin(s). This local-dev exception does not change the approved V1 production architecture (D1.3): browser never calls Render directly.
- Never log cookie values or tokens.

### SameSite
**APPROVED (OWNER D1.4):** `SameSite=Lax` for V1 same-origin/proxy flows. `Strict` is more restrictive but may affect legitimate navigation flows. `SameSite=None` is **not approved for V1** and would require separate explicit owner approval plus cross-site justification + `Secure=true` + CSRF hardening. No cross-site browser-to-Render credentialed flow is approved for V1.

## 8. Refresh-token generation and storage (CORRECTION 2)

**Recommended approach (APPROVED - OWNER D4.9): Approach A** - opaque random refresh token + SHA-256 hash stored in `refresh_sessions`.

### Generation/storage rules
- Generate refresh token using a cryptographically secure RNG (e.g., Python `secrets.token_urlsafe`/`secrets.token_bytes`).
- Recommended entropy: **256 bits** minimum randomness before encoding.
- Token is an opaque bearer secret, not a JWT and not user data.
- Store only SHA-256 lowercase hex hash (`token_hash`, **VARCHAR(64)**, lowercase hex) in DB (APPROVED - OWNER D4.8.d/D4.9).
- Compare by hashing presented token and exact-match lookup on `token_hash`.
- Never log plaintext token, full hash, or cookie values.

### Why SHA-256 is appropriate here
- Refresh token is already high-entropy random; lookup needs deterministic exact match.
- SHA-256 gives fixed-length indexable value (no password slow-hash needed).
- Argon2/bcrypt are for low-entropy passwords, not random 256-bit tokens.

### Format check
`ck_refresh_sessions_token_hash_hex` (`^[0-9a-f]{64}$`) is **APPROVED (OWNER D4.8.d/D4.9)** to prevent malformed values. Storage format is VARCHAR(64) lowercase hex (not CHAR(64)). Alternative BYTEA(32) was not selected for V1.

## 9. Refresh rotation and concurrency (CORRECTION 3)

### Approved V1 rotation procedure (OWNER D1.7 / D2.1 / D2.2 / D2.3)
1. Receive refresh request (cookie-auth endpoint).
2. Validate CSRF (double-submit + origin checks per Section 11) before token rotation side effects.
3. Extract refresh token from HttpOnly cookie; reject missing/empty token (401/invalid session).
4. Compute SHA-256 hex hash of presented token.
5. Begin DB transaction.
6. Find matching `refresh_sessions` row by `token_hash`; lock row `FOR UPDATE`.
7. Validate session: exists, belongs to expected user context as needed, `revoked_at IS NULL`, `expires_at > now()`, user account is eligible (Section 12), token not already replaced.
8. Create replacement session row (new `id`, same `user_id`, same `family_id`, new `token_hash`, new `expires_at`, `created_by_context='REFRESH_ROTATION'`).
9. Mark old session as rotated: set `revoked_at=now()`, `revoked_reason='ROTATED'`, `replaced_by_session_id=new_id`, `last_used_at=now()`.
10. Commit transaction.
11. Issue new access token and set new refresh cookie only after successful commit.

### Failure branches (no new token issued)
| Case | Approved V1 handling |
|---|---|
| Unknown token hash | 401 invalid/expired session; no token issuance; do not reveal existence. |
| Expired token (`expires_at <= now`) | 401; optionally mark/revoke as EXPIRED in a separate atomic step if found (implementation policy detail); no new token. |
| Revoked token (not rotated reuse case) | 401; apply reuse/family policy from Section 10. |
| Already rotated token (has replacement / revoked_reason ROTATED) | Treat as rotated-token replay. Reject with 401 and do **not** issue a new token. No grace period (D2.2). No automatic family-wide revocation (D2.1 Option A). Record a security event/telemetry. |
| Invalid user account state (DISABLED/LOCKED/PENDING policy-dependent) | 401/403 per policy; revoke current session optionally; no new token. |
| Concurrent refresh request with same token | Use row lock + rotation state check. First request may succeed; second must fail with 401 and no new token. See “Concurrent same-token refresh requests (CONDITION 2 — APPROVED / RESOLVED)”. |
| CSRF/origin validation failure | 403 before rotation; no DB rotation side effects. |

### Concurrent same-token refresh requests (CONDITION 2 — APPROVED / RESOLVED — OWNER D2.1 Option A / D2.2 / D2.3)

**Scenario:** two legitimate refresh requests (or one request + network retry race) present the same current refresh token at nearly the same time.

| Request | Expected result (APPROVED V1 — D2.1 Option A) |
|---|---|
| First request (wins DB row lock and passes validation) | Normal success: old session rotated, replacement session created, new access token + new refresh cookie issued (only after commit). |
| Second request (arrives during/after first transaction) | Must **not** issue a new token. It either waits on `FOR UPDATE` then observes the session is already rotated/replaced, or it observes rotated state. Return HTTP 401 invalid/expired session (or equivalent auth error). No second refresh token issued. |

**Does the second request trigger family-wide revocation? (APPROVED — OWNER D2.1 Option A)**
- **APPROVED (D2.1 Option A): NO, not automatically.** When an already-rotated refresh token is presented again, the request receives HTTP 401, no new refresh token is issued, and no automatic family-wide revocation occurs. A security event/telemetry is recorded.
- **Explicitly rejected/not selected for V1 (historical context only, not an active option):** automatic family-wide revocation on any already-rotated token replay. This was not selected because legitimate client races/retries can happen and would create false-positive logouts.

**How legitimate network retries are handled (APPROVED — D2.2 no grace period):**
- Client should use single-flight refresh (one refresh request at a time per session/client).
- On 401 from refresh, client clears local auth state and requires re-login (or uses already-obtained new tokens if the first response was received).
- Server-side: no automatic grace period; no duplicate token issuance.
- Transport/network retries must not replay a consumed refresh token as a “success” path.

**Is a grace period necessary? (APPROVED — D2.2)**
- **No grace period is introduced (D2.2, APPROVED).** A grace period would add replay-window complexity and is not approved for V1.
- Historical note (not active/approved): a narrowly constrained idempotency grace was considered as a possible future mitigation; it is **NOT** approved and **NOT** part of V1.

**Lost refresh response (rotation committed, response never received) (APPROVED — D2.3):**
- The server commits the refresh rotation: the old session becomes `ROTATED` and the replacement session is created and committed.
- The response carrying the new refresh cookie never reaches the browser (network drop, timeout, tab close, proxy failure).
- The browser still holds the old refresh token; the replacement session exists server-side but the client never received the new token.
- Retrying with the old token matches an already-rotated session and returns HTTP 401; no new token is issued and old-token reuse is not permitted (D2.3, APPROVED).
- The user may need to log in again. The replacement session may remain unused in the database until it expires or is removed by future cleanup/retention.
- Security/usability trade-off (recorded): rejecting the retry preserves strict single-use rotation and prevents replay/duplicate issuance, but can force re-authentication after a lost response. No grace period, token reuse, or duplicate token issuance is introduced.

### Atomicity/concurrency
- Steps 6-10 must be atomic in one DB transaction.
- `FOR UPDATE` on the matched session row prevents double rotation.
- New session insert and old session revoke must commit together.
- If commit fails, no cookie/token is returned as rotated success.

## 10. Token reuse detection and family revocation (CORRECTION 4)

### Approved narrower V1 strategy (OWNER D2.1 Option A / D2.2 / D2.3 / D4.4)
- Track direct replacement via `replaced_by_session_id` and lineage scope via `family_id`.
- `family_id` identifies the login-session lineage (root session and its rotated descendants). Root session: `family_id = id`. Rotated child: inherits parent's `family_id`.
- **Primary reuse signal (APPROVED):** presented token hash matches a session that is already `ROTATED` (or already replaced) and is presented again after rotation completed.
- **Approved V1 behavior (D2.1 Option A):** reject already-rotated replay with HTTP 401 and no new token. Do **not** automatically revoke the whole family. Record a security event/telemetry.
- **Explicitly rejected/not selected for V1 (historical context only, not an active option):** automatic family-wide revocation on any already-rotated token replay. This was not selected for V1 (false-positive logout risk during legitimate concurrent retries).
- Do **not** automatically revoke unrelated device/session families for the same user unless owner approves stricter policy in a separate decision.

### State handling
| State/reason | Meaning | Approved V1 handling when token presented |
|---|---|---|
| `ACTIVE` (not revoked, not expired) | Valid current refresh session | Eligible for normal rotation (subject to CSRF/user checks). |
| `ROTATED` | Legitimately replaced by rotation | Reject replay (HTTP 401), no new token. No automatic family-wide revocation (D2.1 Option A). Record security event/telemetry. No grace period (D2.2). |
| `LOGOUT` | User intentionally logged out session | Reject as revoked (401). Do not issue token. No automatic family-wide reuse revocation by default. |
| `ADMIN_REVOKE` | Admin/security revocation | Reject (401). No automatic family-wide reuse revocation by default. |
| `PASSWORD_CHANGE` | Revoked due to credential change | Reject (401). No automatic family-wide reuse revocation by default; session-revocation policy for password change is a separate implementation policy detail. |
| `REUSE_DETECTED` | Family/session revoked due to reuse | Reject (401). Already contained. |
| `EXPIRED` | Past `expires_at` | Reject (401). Not theft evidence by itself. |

### Legitimate concurrency / retry trade-off (APPROVED)
- Concurrent refresh requests with the same valid token can occur (network retry/race). Row-lock + atomic rotation prevents double success (Section 9).
- A narrow race window may produce benign "already rotated" presentation; therefore D2.1 Option A does **not** auto-revoke family on rotated replay.
- **No grace period** (D2.2, APPROVED). No grace period is introduced.
- Lost rotation response: retrying the old token returns HTTP 401 and may require re-login (D2.3, APPROVED). No token reuse or duplicate token issuance.

## 11. JWT and CSRF (CORRECTIONS 5 & 6)

### 11.1 JWT validation (APPROVED — OWNER D4.1)
- **APPROVED (D4.1):** V1 algorithm for the single modular monolith is **HS256 only**.
- **APPROVED (D4.1):** Exact algorithm allowlist is only the configured algorithm (`HS256`). Reject `none`. Reject any unexpected algorithm.
- **APPROVED (D4.1):** Verifier must enforce the configured algorithm; do not trust the JWT `alg` header alone.
- **APPROVED (D4.1):** Validate signature, `exp`, `iat`, `sub` (UUID/user id), `jti`, and token `type=access`.
- **APPROVED (D4.1):** Required claims are `exp`, `iat`, `sub`, `jti`, `type=access`.
- **APPROVED (D4.1):** `iss` and `aud` are environment-defined and validated.
- **APPROVED (D4.1):** Access-token TTL is 15 minutes, configurable.
- **APPROVED (D4.1):** Signing secret is a strong random secret from environment only (no hardcoded production secret) with minimum 256-bit entropy.
- **APPROVED (D4.1):** Planned secret rotation with an old/new verification window is required.
- **APPROVED (D4.1):** Roles/permissions are **not embedded by default** in the access token; current RBAC is fetched server-side.
- Implementation config details (exact env var names, exact rotation procedure steps/schedule) are implementation-planning details and must not introduce additional JWT claims, TTLs, algorithms, or rotation schedules beyond the approved D4.1 values above.

### 11.2 CSRF (double-submit) (APPROVED MODEL - OWNER D4.2 / D1.3)

**Applicability (APPROVED):** required for cookie-authenticated state-changing requests (POST/PUT/PATCH/DELETE) on web/browser flows, especially refresh/logout endpoints.

**Selected V1 model (APPROVED - OWNER D4.2): signed, session-bound HMAC double-submit CSRF**
- Server issues a signed CSRF token verifiable by server-side HMAC/signature and bound to session/user context (session-bound). This is the selected V1 model.
- Unsigned/plain "value equality only" double-submit is **not selected** as the V1 CSRF model.
- CSRF cookie: `HttpOnly=false` (JS-readable for double-submit), `Secure=true` in prod/staging, `SameSite` aligned with refresh strategy (`Lax` approved, D1.4), `Path=/` or `/api/v1/auth` (implementation spec detail).
- Client sends CSRF token in dedicated header: `X-CSRF-Token` (approved header name for V1 proxy forwarding/design).
- Server validates: header token exists, cookie token exists, values match where required by the signed double-submit scheme (constant-time compare), signature/HMAC is valid, session/user binding is valid, and token format is valid.

**Validation rules (APPROVED / PROPOSED implementation details):**
- Reject missing/mismatched/invalid CSRF token for protected state-changing requests with 403 (or 401/403 per final policy).
- Do not require CSRF for pure Bearer-token API calls that do not rely on cookies (if any non-browser channel is added later).
- Rotate/refresh CSRF token on login and optionally on refresh.

**Expiration duration:** **UNRESOLVED / NOT SPECIFIED** (owner did not approve a CSRF expiration duration). Do not invent an expiration value in implementation without explicit approval.

**Risk note (context):**
- Plain stateless double-submit can be weaker if an attacker can force cookie planting in some scenarios. `__Host-` cookie prefix and strict origin/HTTPS controls reduce risk. The selected signed, session-bound HMAC model is stronger than unsigned equality.

**CORS / proxy assumptions (aligned with D1.3 - APPROVED):**
- V1 browser flow is same-origin via Next.js proxy on Vercel; browser CORS to Render is not used.
- Next.js proxy forwards `X-CSRF-Token` (and other required headers/cookies) to FastAPI for unsafe requests as applicable, and forwards `Set-Cookie` responses back to browser.
- FastAPI remains responsible for CSRF validation for applicable cookie-authenticated unsafe requests.
- No cross-site browser credentialed CORS flow is approved for V1. If a future cross-origin cookie-auth flow is ever considered, it requires separate owner approval with exact origin allowlist, `Access-Control-Allow-Credentials=true`, never `*` with credentials, and explicit CSRF/CORS review.

## 12. Account status and RBAC semantics (CORRECTION 7)

### Account status (APPROVED baseline - OWNER D3.1/D3.2/D3.3/D4.6)

| Status | Login | Refresh | Protected actions |
|---|---|---|---|
| `ACTIVE` | Allowed (if password valid) | Allowed if session valid | Allowed if authorized |
| `PENDING` | Denied until activated (reserved) | Denied | Denied when checked server-side |
| `LOCKED` | Denied | Denied; active refresh sessions may be revoked (policy) | Denied when checked server-side |
| `DISABLED` | Denied | Denied; active refresh sessions may be revoked (policy) | Denied when checked server-side |

### PENDING account status clarification (CONDITION 3 - RESOLVED FOR V1 BASELINE)

- `email_verified_at` is present (Phase 20 alignment) but email verification is **not required for V1 login** (APPROVED - OWNER D3.3).
- Registration default status in V1 is **ACTIVE** when no activation workflow exists (APPROVED - OWNER D4.6).
- No activation workflow is required in V1 because D3.1 ACTIVE is approved as default registration/login baseline (APPROVED - OWNER D3.2, recorded; not an implementation workflow to build in V1).
- `PENDING` remains reserved for a future explicit owner-approved activation workflow; do not enable `PENDING` default without defining activation event and user messaging/support flow.
- Do not invent an activation workflow in V1.

**V1 baseline (APPROVED):**
- Registration creates `ACTIVE` by default (D4.6).
- Email verification is not required for V1 login (D3.3).
- `PENDING` remains reserved for future/explicit owner-approved activation workflow.
- Password change: revoke active refresh families/sessions for user (PROPOSED implementation policy) and require re-login.
- Soft-deleted users (`deleted_at IS NOT NULL`): cannot login, cannot refresh, treated as inactive identity.

### RBAC semantics (APPROVED - OWNER D4.3)
- Roles/permissions are **normalized** (no JSON permission blobs).
- Keep the four approved RBAC tables: `roles`, `permissions`, `role_permissions`, `user_roles`.
- Preserve existing proposed relationships and cardinalities (as defined in Sections 4/6).
- Roles/permissions `is_active=false`: excluded from effective authorization checks.
- No seed roles or permissions are approved/created in V1.
- Secure first-admin bootstrap planning is deferred to a separate task (not implemented in Phase 22 by default).
- `user_roles` is many-to-many with optional assignment audit.
- Future admin-scope constraints (e.g., family scope) must be enforced in service/policy layer, not by this schema alone.
- Phase 22 may implement RBAC tables/mechanics, but must not assume seed roles/permissions exist unless owner approves them separately.

## 13. Database detail gaps / clarifications (CORRECTION 8)

- `refresh_sessions.token_hash`: **VARCHAR(64)**, lowercase SHA-256 hex, CHECK `^[0-9a-f]{64}$` (APPROVED - OWNER D4.8.d/D4.9). Plaintext token never stored.
- `refresh_sessions.created_by_context`: CHECK (`LOGIN`,`REFRESH_ROTATION`,`ADMIN`) (approved/proposed as listed).
- `refresh_sessions.revoked_reason`: CHECK includes `ROTATED`,`LOGOUT`,`REUSE_DETECTED`,`ADMIN_REVOKE`,`PASSWORD_CHANGE`,`EXPIRED`.
- `refresh_sessions.revoked_at` / `revoked_reason` consistency: CHECK `(revoked_at IS NULL) = (revoked_reason IS NULL)` (APPROVED - OWNER D4.8.e).
- `refresh_sessions.family_id`: UUID NOT NULL, indexed; root = own id; no extra table.
- `refresh_sessions.family_id` integrity limitation (APPROVED limitation note - OWNER D4.4/D4.7): the database schema does **not** enforce family membership or same-user lineage through a complete set of DB constraints; V1 relies on application-level transaction/service controls.
- `refresh_sessions.replaced_by_session_id`: self FK (APPROVED D4.5 / D4.8.i ON DELETE SET NULL).
- Password hash format: Argon2id PHC string (APPROVED - OWNER D4.10 subset); `password_hash VARCHAR(255)` (APPROVED - OWNER D4.10 subset).
- Password policy (APPROVED SUBSET / UNRESOLVED GATES - OWNER D4.10): **APPROVED:** Argon2id algorithm, PHC string format, `password_hash VARCHAR(255)`, minimum 10 characters, reject empty passwords, reject whitespace-only passwords, no breached-password check in V1 (FUTURE). **UNRESOLVED:** whether the maximum 128 limit means bytes or characters (exact interpretation), exact enforcement and UTF-8 handling, Argon2id memory cost, Argon2id iterations, Argon2id parallelism. Do not invent or select unresolved values.
- `uq_roles_name`: **removed / not created in V1** (APPROVED - OWNER D4.8.a); keep `uq_roles_code` only.
- `users.email` normalization: app lowercases/trims before insert/lookup; DB CHECK `email = lower(trim(email))` (APPROVED - OWNER D4.8.c).
- `users.status`: allowed values include `PENDING`; V1 default is `ACTIVE` when no activation workflow exists (APPROVED - OWNER D4.6 / Condition 3 clarification below). `PENDING` reserved for future explicit activation workflow.
- Soft delete: `deleted_at` marker on users; auth endpoints must deny deleted users.
- No `email_verification_tokens` / password reset tables in this addendum (out of scope for Phase 22 baseline). Separate design required.

## 14. Constraints and indexes (consolidated)

### users
- `pk_users`, `uq_users_email`, `ck_users_status`, `ck_users_email_not_blank`, `ck_users_email_lower_trim` (`email = lower(trim(email))`) (APPROVED D4.8.c), `ix_users_status`

### user_profiles
- `pk_user_profiles` (also FK/1:1), no `ix_user_profiles_phone` in V1 (APPROVED D4.8.b)

### roles
- `pk_roles`, `uq_roles_code`, `ck_roles_code_not_blank` (APPROVED D4.8.a; no `uq_roles_name`)

### permissions
- `pk_permissions`, `uq_permissions_code`, `ck_permissions_code_not_blank`

### role_permissions
- `pk_role_permissions`, `fk_role_permissions_role_id_roles` (D4.5), `fk_role_permissions_permission_id_permissions` (D4.5)

### user_roles
- `pk_user_roles`, `fk_user_roles_user_id_users` (D4.5), `fk_user_roles_role_id_roles` (D4.5), `fk_user_roles_assigned_by_user_id_users` (D4.5), `ix_user_roles_role_id`

### refresh_sessions
- `pk_refresh_sessions`, `uq_refresh_sessions_token_hash`
- FKs: `fk_refresh_sessions_user_id_users` (D4.5), `fk_refresh_sessions_replaced_by_session_id_refresh_sessions` (D4.5 / D4.8.i)
- Checks: `ck_refresh_sessions_expires_after_created`, `ck_refresh_sessions_revoked_reason`, `ck_refresh_sessions_revoked_state_consistent` (`(revoked_at IS NULL) = (revoked_reason IS NULL)`, APPROVED D4.8.e), `ck_refresh_sessions_created_by_context`, `ck_refresh_sessions_token_hash_hex` (`token_hash ~ '^[0-9a-f]{64}$'`, APPROVED D4.8.d/D4.9)
- Indexes: `ix_refresh_sessions_family_id` (APPROVED D4.8.h), `ix_refresh_sessions_user_id_revoked_at` (APPROVED D4.8.g retained), `ix_refresh_sessions_expires_at` (APPROVED D4.8.h), partial `ix_refresh_sessions_active_user_id` (`user_id`, `expires_at`) WHERE `revoked_at IS NULL` (APPROVED D4.8.h)
- Removed/not created in V1: `ix_refresh_sessions_user_id` (APPROVED D4.8.f)

## 15. Transaction and concurrency rules
- Registration: single DB transaction (user + optional profile/initial role assignment if ever approved); rely on `uq_users_email_lower` for race safety.
- Role/permission assignment: transaction for multi-row changes; composite PK prevents duplicates.
- Login: validate credentials/account status, insert refresh session, update `last_login_at` atomically in DB transaction; issue tokens after commit.
- Refresh rotation: single transaction with row lock (`FOR UPDATE`), replacement insert + old revoke/update atomic; no token issuance on failure.
- Logout: revoke targeted current session atomically (idempotent response allowed); clear cookies.
- Reuse detection (APPROVED — OWNER D2.1 Option A / D2.2 / D2.3): when an already-rotated refresh token is presented again, reject with HTTP 401 and issue no new token; do **not** automatically revoke the whole family. Record a security event/telemetry. No grace period. If the rotation response was lost, retrying the old token returns HTTP 401 and may require re-login.
- Family-wide automatic revocation on rotated-token replay is **not selected for V1** (explicitly rejected/not selected historical alternative; not an active option). No separate owner-approval gate remains for this V1 choice.
- Concurrency risks: duplicate registration, double refresh, refresh after logout/revocation, role-change races. Mitigations: unique constraints, row locks, transactions, server-side status/RBAC checks.

## 16. Phase 20 compatibility
- Preserves all Phase 20 conventions listed in Section 3.
- Preserves `users.id` UUID PK compatibility and existing marketplace FK references.
- Preserves approved `users.email` normalization and `uq_users_email_lower`.
- No existing marketplace table definitions altered.
- No SQL executed, no migrations generated, no DB created/connected.

## 17. Owner approval / status checklist (reconciled Phase 20.7)

**Status legend:** APPROVED = explicitly approved by owner (see `docs/PHASE_20_3_5_OWNER_DECISIONS.md`). PENDING/DEFERRED = not approved yet. UNRESOLVED = explicit implementation gate remains open.

### A) Owner decision record mapping (traceability)

- [x] **D1.1 (APPROVED):** Production frontend origin = `https://marketplace-djibout-i-n1lt.vercel.app/` (HTTPS, 443).
- [ ] **D1.2 (PENDING / DEFERRED):** Production backend API origin (Render) not declared/deployed yet. Record actual Render origin after backend deployment; do not invent.
- [x] **D1.3 (APPROVED):** V1 architecture = Browser -> same-origin relative `/api/...` on Vercel/Next.js -> Next.js server-to-server proxy -> FastAPI on Render. Browser never calls Render directly. No browser-to-Render CORS for proxied flow. Proxy forwards required Cookie/Set-Cookie/Authorization/X-CSRF-Token as applicable. FastAPI remains responsible for auth/authz/applicable CSRF validation. No backend secrets in frontend.
- [x] **D1.4 (APPROVED, topology/cookie strategy):** `Secure=true` (prod/staging), `HttpOnly=true` for refresh cookie, `SameSite=Lax`.
- [x] **D1.5 (APPROVED, topology/cookie strategy):** Host-only cookies (no Domain attribute) for V1; `__Host-` refresh cookie rules as specified in Section 7.
- [x] **D1.6 (APPROVED, topology/cookie strategy):** Access token delivery = `Authorization: Bearer` (no access-token cookie in V1).
- [x] **D1.7 (APPROVED, topology/cookie strategy):** Refresh rotation enabled in V1.
- [x] **D2.1 (APPROVED / RESOLVED — OWNER D2.1 Option A):** When an already-rotated refresh token is presented again, the first concurrent refresh succeeds; the second request receives HTTP 401; no new refresh token is issued to the second request; no automatic family-wide revocation occurs; a security event/telemetry is recorded.
- [x] **D2.2 (APPROVED / RESOLVED):** No grace period is introduced.
- [x] **D2.3 (APPROVED / RESOLVED):** If the rotation response is lost, retrying the old (already-rotated) token returns HTTP 401 and may require re-login; no token reuse and no duplicate token issuance.
- [x] **D3.1 (APPROVED):** V1 account status model = ACTIVE, PENDING, LOCKED, DISABLED.
- [x] **D3.2 (APPROVED, recorded):** No activation workflow in V1 (consistent with D3.1 ACTIVE default); PENDING reserved for future explicit activation workflow.
- [x] **D3.3 (APPROVED):** Email verification not required for V1 login.
- [x] **D3.4 (APPROVED):** `users.deleted_at` soft delete retained; deleted users cannot authenticate.
- [x] **D4.1 (APPROVED — OWNER D4.1, JWT):** HS256 only; reject `none` and unexpected algorithms; access-token TTL 15 minutes (configurable); required claims `exp`,`iat`,`sub`,`jti`,`type=access`; `iss`/`aud` environment-defined and validated; strong random secret (min 256-bit entropy) from env only; planned secret rotation with old/new verification window; roles/permissions not embedded in JWT by default (current RBAC fetched server-side). (See Section 11.1.)
- [x] **D4.2 (APPROVED):** Signed, session-bound HMAC double-submit CSRF model selected. Unsigned/plain value-equality-only alternative not selected. CSRF expiration duration not specified (do not invent).
- [x] **D4.3 (APPROVED):** Keep 4 RBAC tables (`roles`,`permissions`,`role_permissions`,`user_roles`); keep relationships/cardinalities unchanged; no seed roles/permissions in V1; `is_active=false` excluded from effective authorization; secure first-admin bootstrap planning deferred to separate task. Table structures are approved per D4.8/D4.5 where specified; role/permission seeding and bootstrap workflow details remain deferred/unapproved.
- [x] **D4.4 (APPROVED):** `family_id` application-level controls required in V1 (no DB-enforced lineage/family membership beyond existing FK/nullability).
- [x] **D4.5 (APPROVED):** 8 FK ON DELETE behaviors + 1 marketplace-preservation rule approved (9 approved D4.5 rules total; see Section 6 matrix + preservation note).
- [x] **D4.6 (APPROVED):** Registration default status = ACTIVE (no activation workflow in V1).
- [x] **D4.7 (APPROVED):** No extra DB trigger for `family_id` integrity in V1 (service-layer controls required).
- [x] **D4.8.a-j (APPROVED):** Schema/index/constraint corrections approved and reconciled (traceability below; no schema/index decision changes in Phase 20.7).
- [x] **D4.9 (APPROVED):** Refresh token hash format = SHA-256 lowercase hex in `VARCHAR(64)` with `^[0-9a-f]{64}$`; exact-hash lookup.
- [ ] **D4.10 (PARTIALLY RESOLVED / UNRESOLVED GATES):** Minimum 10 chars APPROVED. Argon2id PHC in `password_hash VARCHAR(255)` APPROVED. Reject empty/whitespace-only APPROVED. No breached-password check in V1/FUTURE APPROVED. **UNRESOLVED:** 128-character/byte maximum interpretation (bytes vs chars) and exact enforcement rule. **UNRESOLVED:** Argon2id parameter selection/tuning (memory, iterations, parallelism) and environment-specific testing.

### B) D4.8.a-j traceability (approved subdecisions)

- [x] **D4.8.a (APPROVED):** `roles` keeps `uq_roles_code`; `uq_roles_name` is removed/not created in V1. (Sections 4.3, 13, 14)
- [x] **D4.8.b (APPROVED):** `user_profiles` has no `ix_user_profiles_phone` in V1. (Sections 4.2, 14)
- [x] **D4.8.c (APPROVED):** `users.email` has CHECK `email = lower(trim(email))` (with existing normalization and lowercase-email uniqueness convention preserved per Phase 20). (Sections 4.1, 13, 14)
- [x] **D4.8.d (APPROVED):** `refresh_sessions.token_hash` is `VARCHAR(64)` with CHECK `token_hash ~ '^[0-9a-f]{64}$'` (lowercase SHA-256 hex, exact 64 chars). (Sections 4.7, 8, 13, 14; D4.9)
- [x] **D4.8.e (APPROVED):** Add consistency CHECK between `revoked_at` and `revoked_reason`: `(revoked_at IS NULL) = (revoked_reason IS NULL)`. (Sections 4.7, 13, 14)
- [x] **D4.8.f (APPROVED):** Remove `ix_refresh_sessions_user_id` in V1. (Sections 4.7, 14)
- [x] **D4.8.g (APPROVED):** Keep composite index `ix_refresh_sessions_user_id_revoked_at (user_id, revoked_at)`. (Sections 4.7, 14)
- [x] **D4.8.h (APPROVED):** Keep indexes `ix_refresh_sessions_family_id`, `ix_refresh_sessions_expires_at`, and the partial active-sessions index `ix_refresh_sessions_active_user_id (user_id, expires_at) WHERE revoked_at IS NULL`. (Sections 4.7, 14)
- [x] **D4.8.i (APPROVED):** Keep FK `replaced_by_session_id` with `ON DELETE SET NULL`. (Sections 4.7, 6, 14; D4.5)
- [x] **D4.8.j (APPROVED):** Keep `family_id` controls at application level (no DB-enforced lineage/family membership beyond existing FK/nullability). (Sections 4.7, 10, 13, 15; D4.4/D4.7)

### C) Condition / gate status summary

- [ ] **Condition 1 (PARTIALLY RESOLVED):** Frontend origin approved (D1.1) and V1 proxy architecture approved (D1.3). Backend Render origin remains PENDING/DEFERRED (D1.2).
- [x] **Condition 2 (APPROVED / RESOLVED):** D2.1 Option A, D2.2 (no grace period), and D2.3 (lost-response retry => 401, may require re-login) are explicitly approved and reconciled. No automatic family-wide revocation; security event/telemetry required; no token reuse/duplicate issuance.
- [x] **Condition 3 (RESOLVED for V1 baseline by D3.1/D3.2/D3.3/D4.6):** No activation workflow in V1; default ACTIVE; PENDING reserved. Any future activation workflow remains separate owner decision.
- [ ] **D4.10 (UNRESOLVED GATES):** 128 bytes/chars max-password interpretation/enforcement unresolved; Argon2id memory/iterations/parallelism unresolved pending implementation testing.
- [ ] **CSRF expiration duration (UNRESOLVED / NOT SPECIFIED):** Owner did not approve a CSRF expiration duration. Do not invent.

## 18. Final review checklist
- [x] Condition 1 documented with inspected evidence; frontend origin recorded (D1.1) and V1 proxy architecture recorded (D1.3); backend Render origin left PENDING/DEFERRED (D1.2, no domains invented).
- [x] Condition 2 APPROVED / RESOLVED (OWNER D2.1 Option A / D2.2 / D2.3): first concurrent refresh succeeds; second gets HTTP 401; no new token to second; no automatic family-wide revocation; security event/telemetry recorded; no grace period; lost-response retry of old token => HTTP 401 and may require re-login.
- [x] Condition 3 documented (PENDING/ACTIVE/email verification clarified for V1 baseline; no feature invented).
- [x] D4.1 explicitly marked APPROVED (OWNER D4.1) in Section 11.1 with exact approved JWT values only.
- [x] D4.8.a-j traceability improved in Section 17 without changing schema/index decisions.
- [x] Section 3 reviewed against actual repository files; no stale Phase 19/7-table-matrix contradiction found requiring correction.
- [x] Phase 20 compatibility preserved.
- [x] No implementation/migration/DB/git/deploy actions performed.
- [ ] Document remains NOT fully approved for implementation authorization while D1.2, D4.10 (128 bytes/chars + Argon2id params), and CSRF expiration duration remain unresolved/pending.
