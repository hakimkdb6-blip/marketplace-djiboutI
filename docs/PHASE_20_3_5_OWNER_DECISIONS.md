# PHASE 20.3.5 — OWNER DECISIONS REVIEW (DECISION DOCUMENT ONLY)

## Purpose and status

- **Purpose:** Consolidate every open auth/authz decision from `docs/PHASE_20_3_AUTHENTICATION_SCHEMA_ADDENDUM.md` into a single owner decision record. This document does **not** change the addendum; it prepares choices for the project owner.
- **Source of truth (read-only):** `docs/PHASE_20_3_AUTHENTICATION_SCHEMA_ADDENDUM.md` (519 lines, reviewed in full).
- **Nature of this document:** Documentation and decision preparation only. No source code, SQL, migrations, models, routes, configuration, dependencies, or environment files were changed; no database access; no Git commit/push; no deployment; Phase 22 not started.
- **Decision rule:** A decision is marked `APPROVED` only when explicit owner approval evidence exists in the accessible work history/owner confirmations. If a definition does not match the approval, or approval is not explicit, status remains `PENDING` (or `NOT APPLICABLE` where explicitly defined).
- **This update (Phase 20.3.5 approval-status correction, with later Phase 20.9 wording reconciliation):** Applies owner-confirmed approval statuses from the work-session confirmation. D1.3 and D4.5 are now recorded as APPROVED in this document (explicit owner confirmations recorded). D4.9 is approved for the verified definition (refresh-token storage approach + hash format) based on explicit owner-approved token-format choice (D4.8.d) and consistent approach. D4.10 is reconciled in this document as an approved subset with unresolved implementation gates (no unresolved values selected).

## Status legend

- `APPROVED` — explicit owner approval evidence exists in accessible work history/owner confirmation.
- `PENDING` — no explicit owner approval evidence, or definition/coverage not fully verified.
- `NOT APPLICABLE` — decision does not apply given an explicit approved prerequisite choice.

## How to read each decision

Each decision includes: Decision ID, exact question, available choices, existing recommendation (if any), consequences/trade-offs, owner-recorded choice/evidence, owner decision, and approval status.

## Already approved — NOT open decisions

These are recorded for context only and are **not** re-opened here (see addendum Section 3). They are treated as previously settled project context, not as Phase 20.3.5 owner approvals recorded by this document:

- PostgreSQL 15+, SQLAlchemy 2.0/Alembic-compatible stack; naming/UUID/timestamptz conventions; integer DJF money; `VARCHAR` + CHECK status fields; JSONB only for safe flexible metadata.
- `users.email` normalized (trim+lowercase+validate); `users.email VARCHAR(255) NOT NULL`; uniqueness via `uq_users_email_lower` on `lower(email)`.
- Modular monolith + FastAPI + PostgreSQL + SQLAlchemy 2.0 + Alembic + Pydantic + JWT.
- Refresh token stored in an HttpOnly/Secure/SameSite cookie; never in localStorage.
- CSRF protection required for cookie-auth refresh/logout.

Everything else marked PROPOSED / OWNER APPROVAL REQUIRED / UNRESOLVED / CONDITION 1–3 in the addendum is captured below.

---

# Decision 1 — Deployment topology (CONDITION 1)

**Addendum reference:** Section 7. **Current state:** UNRESOLVED in addendum text; owner confirmations recorded below. Repository evidence (README, `backend/.env.example`, `backend/app/core/config.py`, `next.config.ts`) contains **no** production frontend/backend domains, CORS, cookie, or SameSite settings. No domains are invented here.

## D1.1 — Production frontend origin

- **Decision ID:** D1.1
- **Exact question:** What is the production frontend origin (scheme + host + port)?
- **Available choices:**
  - Provide the concrete production frontend origin.
  - Defer declaration (topology stays unresolved).
- **Existing recommendation, if any:** None specified; evidence only shows local `http://localhost:3000`.
- **Consequences and trade-offs:** The frontend origin determines whether the chosen cookie can be host-scoped and whether credentialed cross-origin requests/CORS are needed. Without it, cookie/CSRF/CORS choices cannot be finalized.
- **Owner-recorded choice / evidence:** Explicit owner confirmation in Phase 20.3.5 correction message (owner confirmed D1.1 approved). Concrete origin value not recorded in this document; implementation must not invent a domain.
- **Owner decision:** `APPROVED` (owner-confirmed; concrete origin to be supplied/used as explicitly defined by owner outside this doc)
- **Approval status:** `APPROVED`

## D1.2 — Production backend API origin

- **Decision ID:** D1.2
- **Exact question:** What is the production backend API origin (scheme + host + port)?
- **Available choices:**
  - Provide the concrete production backend/API origin.
  - Defer declaration.
- **Existing recommendation, if any:** None specified.
- **Consequences and trade-offs:** The API origin determines whether the `__Host-` refresh cookie (host-only) reaches the API and whether CORS credentialed access is required. Unresolved origin blocks final cookie/CORS configuration.
- **Owner-recorded choice / evidence:** Explicit owner confirmation recorded (Phase 20.3.5). Owner selected **DEFER** (production backend API origin not declared yet).
- **Recorded decision details (DEFER):**
  1. The production backend API origin is not declared yet.
  2. The FastAPI backend has not yet been deployed to Render.
  3. No production hostname or URL must be invented or assumed.
  4. The actual production API origin must be recorded after the Render deployment.
  5. The final cookie and proxy configuration must be verified using the real production URL.
  6. Preserve the previously approved architecture:
     - Browser communicates with the Vercel frontend using same-origin relative `/api/...` requests.
     - Next.js proxies requests server-to-server to the Render backend.
     - Do not introduce direct browser-to-Render requests.
  7. Cookie forwarding and applicable authentication, authorization and CSRF validation must be verified during deployment.
- **Owner decision:** `DEFER`
- **Approval status:** `PENDING`

## D1.3 — Topology classification

- **Decision ID:** D1.3
- **Exact question:** Is the deployment same-origin, same-site (different origin), or cross-site?
- **Available choices:**
  - **Same-origin** (frontend and API share scheme+host+port; e.g., one reverse proxy).
  - **Same-site, different origin** (same registrable site; different host/port/subdomain).
  - **Cross-site** (different registrable sites).
- **Existing recommendation, if any:** Same-origin is the safe V1 recommendation (proposed, not approved).
- **Consequences and trade-offs:**
  - Same-origin: `SameSite=Lax` + `__Host-sdq_refresh` compatible; no CORS for same-origin requests; CSRF still required.
  - Same-site/different-origin: `__Host-` stays host-only (no cross-subdomain sharing); credentialed cross-origin fetches need CORS; browser flow must be validated.
  - Cross-site: `SameSite=Lax` incompatible for credentialed API requests; requires `SameSite=None; Secure` + strict CORS allowlist + `Allow-Credentials: true`, increasing CSRF exposure and requiring explicit security review.
- **Owner-recorded choice / evidence:** Explicit owner approval recorded (Phase 20.3.5). Owner selected **Choice A: Same-origin with Next.js proxy**.
- **Approved architecture (Choice A — Same-origin with Next.js proxy):**
  - Le navigateur communique avec Next.js sur Vercel via des chemins relatifs `/api/...`.
  - Next.js transmet les requêtes à FastAPI hébergé sur Render.
  - La communication Vercel → Render est serveur à serveur.
  - Les requêtes du navigateur restent same-origin.
  - Aucun CORS navigateur n'est nécessaire pour les requêtes passant par ce proxy.
- **Limitations techniques (obligatoires):**
  1. Le navigateur ne doit pas appeler directement l'URL Render.
  2. Les cookies d'authentification doivent être gérés sur l'origine Vercel.
  3. Le proxy doit transmettre correctement les cookies et les en-têtes nécessaires (`Cookie`, `Set-Cookie`, `Authorization` et `X-CSRF-Token` selon le cas).
  4. Le proxy ne doit pas supprimer les protections CSRF.
  5. FastAPI doit toujours vérifier l'authentification, les autorisations et les protections CSRF applicables.
  6. L'absence de CORS navigateur ne signifie pas que le backend n'a besoin d'aucune protection.
  7. Ne jamais exposer les secrets du backend dans le frontend.
  8. Ne pas inventer l'URL de production Render : elle sera définie lorsque le backend sera déployé.
- **Owner decision:** `APPROVED` — Choice A (Same-origin with Next.js proxy)
- **Approval status:** `APPROVED`

## D1.4 — Local development topology

- **Decision ID:** D1.4
- **Exact question:** How should local dev run — same-origin proxy or separate origins (e.g., frontend `localhost:3000` and backend on another port)?
- **Available choices:**
  - Same-origin proxy (recommended).
  - Separate origins with explicit local CORS + cookie settings.
- **Existing recommendation, if any:** Same-origin proxy (proposed).
- **Consequences and trade-offs:** Separate origins require local CORS/cookie configuration that must not leak into production; a proxy keeps dev close to the production same-origin model. Any plain-HTTP localhost cookie exception must be environment-gated and impossible in production.
- **Owner-recorded choice / evidence:** Explicit owner confirmation in Phase 20.3.5 correction message (D1.4 approved).
- **Owner decision:** `APPROVED`
- **Approval status:** `APPROVED`

## D1.5 — Refresh cookie strategy

- **Decision ID:** D1.5
- **Exact question:** Use the primary `__Host-` cookie or the alternative non-`__Host-` cookie?
- **Available choices:**
  - **Primary:** `__Host-sdq_refresh`, `HttpOnly=true`, `Secure=true`, `Path=/`, no `Domain`.
  - **Alternative:** `sdq_refresh`, `HttpOnly=true`, `Secure=true`, `Path=/api/v1/auth`, host-only (no `Domain`).
- **Existing recommendation, if any:** Primary `__Host-sdq_refresh` (proposed).
- **Consequences and trade-offs:**
  - Primary: strongest host-bound rules (prevents Domain/Path weakening), but cookie is sent to all paths on the host, so CSRF protections and endpoint scoping remain mandatory.
  - Alternative: narrows cookie scope to auth endpoints, but loses `__Host-` enforcement and requires careful avoidance of Domain/insecure variants.
- **Owner-recorded choice / evidence:** Explicit owner confirmation in Phase 20.3.5 correction message (D1.5 approved).
- **Owner decision:** `APPROVED`
- **Approval status:** `APPROVED`

## D1.6 — SameSite attribute

- **Decision ID:** D1.6
- **Exact question:** Which `SameSite` value for the refresh (and aligned CSRF) cookie?
- **Available choices:**
  - `Lax` (proposed for V1 same-site/same-origin).
  - `Strict` (more restrictive; may affect legitimate navigation).
  - `None; Secure` (cross-site only; requires explicit CORS/CSRF hardening).
- **Existing recommendation, if any:** `Lax` (proposed), conditional on D1.3.
- **Consequences and trade-offs:** `Lax` fits same-origin/same-site flows; `Strict` may break legitimate navigation flows; `None` is not proposed for V1 and raises CSRF exposure requiring strict CORS. Final choice depends on D1.3.
- **Owner-recorded choice / evidence:** Explicit owner confirmation in Phase 20.3.5 correction message (D1.6 approved).
- **Owner decision:** `APPROVED`
- **Approval status:** `APPROVED`

## D1.7 — CORS and credentialed-cookie requirements

- **Decision ID:** D1.7
- **Exact question:** If not same-origin, what exact CORS configuration and credentialed-cookie requirements apply (allowlist origins, `Allow-Credentials=true`, allowed headers/methods)?
- **Available choices:**
  - No cross-origin CORS needed (same-origin).
  - Define exact CORS allowlist + `Allow-Credentials: true` (no wildcard) + headers/methods.
  - Choose a different auth transport (outside this addendum's approved scope).
- **Existing recommendation, if any:** Avoid cross-site cookie auth by default; prefer same-origin so CORS is unnecessary.
- **Consequences and trade-offs:** Credentialed cross-origin cookie auth requires an exact allowlist (no wildcard), `Allow-Credentials: true`, and aligned CSRF/origin checks; misconfiguration can break cookie delivery or widen CSRF exposure. Same-origin avoids this complexity.
- **Owner-recorded choice / evidence:** Explicit owner confirmation in Phase 20.3.5 correction message (D1.7 approved).
- **Owner decision:** `APPROVED`
- **Approval status:** `APPROVED`

---

# Decision 2 — Refresh-token concurrency and reuse (CONDITION 2)

**Addendum reference:** Sections 9 and 10, Section 15. **Current state:** Owner-confirmed approvals recorded below.

## D2.1 — Rotated-token replay policy (family revocation scope)

- **Decision ID:** D2.1
- **Exact question:** When an already-rotated refresh token is presented again, which policy applies?
- **Available choices:**
  - **A — Recommended default:** First concurrent refresh succeeds; second request receives HTTP 401; **no automatic family-wide revocation**; record a security event/telemetry.
  - **B — Stricter alternative:** First concurrent refresh succeeds; reuse of an already-rotated token triggers **atomic revocation of the affected `family_id`**; HTTP 401; no new token.
- **Existing recommendation, if any:** Option A (recommended default, not approved).
- **Consequences and trade-offs:**
  - A: Protects against false-positive logouts during legitimate races/retries (availability-friendly); weaker automated theft response.
  - B: Simpler, stronger theft-detection rule; higher false-positive risk, and revocation must be atomic in the same transaction as detection. Must not revoke unrelated device families for the same user unless separately approved.
- **Owner-recorded choice / evidence:** Explicit owner confirmation in Phase 20.3.5 correction message (D2.1 approved).
- **Owner decision:** `APPROVED`
- **Approval status:** `APPROVED`

## D2.2 — Grace period

- **Decision ID:** D2.2
- **Exact question:** Is any grace period allowed for a consumed/rotated refresh token?
- **Available choices:**
  - **No grace period** (recommended default): strict single-use rotation; replay returns 401.
  - A narrowly constrained idempotency grace **only if separately approved** (same user/family, same replacement token pair, very short TTL, single-use/replay-safe marker, audit logged).
- **Existing recommendation, if any:** No grace period (recommended).
- **Consequences and trade-offs:** No grace is simpler and avoids reopening a replay window, but a lost response can force re-login. Any grace adds replay-window complexity and must be treated as security-sensitive; it is not part of the default V1 proposal.
- **Owner-recorded choice / evidence:** Explicit owner confirmation in Phase 20.3.5 correction message (D2.2 approved).
- **Owner decision:** `APPROVED`
- **Approval status:** `APPROVED`

## D2.3 — Lost-response handling and re-login consequence

- **Decision ID:** D2.3
- **Exact question:** Confirm the accepted behavior when a refresh rotation commits but the response (new cookie) never reaches the browser.
- **Available choices:**
  - **Accept the documented behavior:** browser keeps the old token; retry returns HTTP 401; user may need to log in again; the replacement session may remain unused until expiry/cleanup.
  - Approve a constrained idempotency grace (see D2.2) as a usability mitigation, accepting the replay-window trade-off.
- **Existing recommendation, if any:** Accept the documented strict behavior (no grace, no token reuse, no duplicate issuance).
- **Consequences and trade-offs:** Strict behavior preserves replay safety but can force re-authentication after network drops/timeouts/tab close; accepting the old token again would reopen a replay window. No grace period, token reuse, or duplicate issuance is introduced by the recommended behavior.
- **Owner-recorded choice / evidence:** Explicit owner confirmation in Phase 20.3.5 correction message (D2.3 approved).
- **Owner decision:** `APPROVED`
- **Approval status:** `APPROVED`

---

# Decision 3 — Registration and account status (CONDITION 3)

**Addendum reference:** Section 12, Section 4.1. **Current state:** Owner-confirmed approvals recorded below.

## D3.1 — Registration default status

- **Decision ID:** D3.1
- **Exact question:** Does registration create `ACTIVE` or `PENDING` accounts?
- **Available choices:**
  - **`ACTIVE`** on registration (recommended when no activation workflow exists).
  - **`PENDING`** on registration, followed by a defined activation workflow (see D3.2).
- **Existing recommendation, if any:** `ACTIVE` (recommended, not approved).
- **Consequences and trade-offs:** `ACTIVE` allows immediate login and matches the absence of an activation workflow; `PENDING` without a defined activation path would block login with no way forward and break registration. Choosing `PENDING` requires D3.2 to be defined first.
- **Owner-recorded choice / evidence:** Explicit owner confirmation in Phase 20.3.5 correction message (D3.1 approved).
- **Owner decision:** `APPROVED`
- **Approval status:** `APPROVED`

## D3.2 — Activation workflow (only if D3.1 = PENDING)

- **Decision ID:** D3.2
- **Exact question:** If registration creates `PENDING`, what event moves the account to `ACTIVE`?
- **Available choices:**
  - Admin/manual activation.
  - Email-verification completion event.
  - Future onboarding completion.
  - (No workflow defined in V1 — no option is selected here.)
- **Existing recommendation, if any:** None; no activation workflow is defined or invented. Not applicable if D3.1 = `ACTIVE`.
- **Consequences and trade-offs:** Without a defined activation event, `PENDING` produces a broken registration flow; each option adds operational/support requirements (admin tooling, email infrastructure, onboarding UI). None exists in the repository today.
- **Owner-recorded choice / evidence:** Explicit owner confirmation in Phase 20.3.5 correction message (D3.2 approved). Applicability depends on D3.1 choice; since D3.1 is approved, any PENDING activation workflow is not required by that choice unless owner later changes D3.1.
- **Owner decision:** `APPROVED` (as recorded)
- **Approval status:** `APPROVED`

## D3.3 — Email verification requirement

- **Decision ID:** D3.3
- **Exact question:** Is email verification required in V1?
- **Available choices:**
  - **No V1 email-verification requirement** (no feature invented).
  - Yes — define the verification workflow and whether it gates login.
- **Existing recommendation, if any:** No V1 requirement (nothing specified in repo evidence).
- **Consequences and trade-offs:** Requiring verification needs email delivery infrastructure, token/expiry handling, and messaging/support flows; not requiring it lets `email_verified_at` stay optional metadata. Absence of `email_verified_at` must not silently block login unless the owner explicitly approves that rule.
- **Owner-recorded choice / evidence:** Explicit owner confirmation in Phase 20.3.5 correction message (D3.3 approved).
- **Owner decision:** `APPROVED`
- **Approval status:** `APPROVED`

## D3.4 — Meaning of LOCKED vs DISABLED (and status set)

- **Decision ID:** D3.4
- **Exact question:** Confirm the final `users.status` set and the exact meaning/behavior of `LOCKED`, `DISABLED`, and `PENDING`.
- **Available choices:**
  - Proposed set `('ACTIVE','PENDING','LOCKED','DISABLED')` with the documented behavior (login/refresh denied for all non-`ACTIVE`; protected actions denied when checked server-side; refresh sessions may be revoked for `LOCKED`/`DISABLED`).
  - Adjust the allowed values or semantics.
- **Existing recommendation, if any:** Proposed set and semantics (not approved); default `'ACTIVE'`.
- **Consequences and trade-offs:** Clear status semantics drive login/refresh/authorization behavior and support workflows; distinct `LOCKED` (e.g., security lock) vs `DISABLED` (e.g., administrative disable) implies different recovery paths, which must be operationally supported. Exact defaults/value set require approval.
- **Owner-recorded choice / evidence:** Explicit owner confirmation in Phase 20.3.5 correction message (D3.4 approved).
- **Owner decision:** `APPROVED`
- **Approval status:** `APPROVED`

---

# Decision 4 — Remaining schema and security choices

**Addendum reference:** Sections 4, 6, 8, 9, 11, 12, 13, 14, 17. Statuses below follow explicit owner confirmations and verification rules.

## D4.1 — JWT algorithm, TTL, claims, issuer/audience, secret rotation

- **Decision ID:** D4.1
- **Exact question:** Confirm JWT `HS256`, access-token TTL, required claims (`exp`, `iat`, `sub`, `jti`, `type=access`), `iss`/`aud`, and secret rotation strategy.
- **Available choices:**
  - Proposed: `HS256`; TTL 15 min (configurable); validate `exp/iat/sub/jti/type`; `iss`/`aud` env-defined; strong random secret with planned rotation window or scheduled rotation.
  - Adjust algorithm/TTL/claims/rotation to owner preference.
- **Existing recommendation, if any:** Proposed defaults (not approved). Roles/permissions are **not** embedded in the token by default.
- **Consequences and trade-offs:** Shorter TTL reduces exposure of stolen tokens but increases refresh frequency (and thus rotation/lost-response exposure). `HS256` suits a single modular monolith; asymmetric algorithms add key-management complexity. Secret rotation needs an old+new verification window to avoid mass logout.
- **Owner-recorded choice / evidence:** Explicit owner confirmation in Phase 20.3.5 correction message (D4.1 approved).
- **Owner decision:** `APPROVED`
- **Approval status:** `APPROVED`

## D4.2 — CSRF model, cookie/header names, lifecycle

- **Decision ID:** D4.2
- **Exact question:** Confirm the CSRF model, cookie/header names, and lifecycle.
- **Available choices:**
  - Signed (HMAC) double-submit or session-bound token (recommended), vs naive unsigned double-submit (weaker, needs strict Origin checks).
  - Header name (proposed `X-CSRF-Token`); CSRF cookie name (proposed `sdq_csrf`, `HttpOnly=false`, `Secure`, aligned SameSite, host-only); expiry/rotation on login/refresh.
- **Existing recommendation, if any:** Signed/session-bound double-submit (proposed); `X-CSRF-Token`; `sdq_csrf`.
- **Consequences and trade-offs:** Signed/session-bound tokens resist naive forgery but add server verification/expiry logic; unsigned double-submit is simpler but offers reduced guarantees and requires strict Origin checks. CSRF still applies even under same-origin.
- **Owner-recorded choice / evidence:** Explicit owner confirmation in Phase 20.3.5 correction message (D4.2 approved).
- **Owner decision:** `APPROVED`
- **Approval status:** `APPROVED`

## D4.3 — RBAC structure and seed roles

- **Decision ID:** D4.3
- **Exact question:** Confirm the RBAC table structure/cardinalities, `is_active` semantics, and whether any seed roles/permissions exist in V1.
- **Available choices:**
  - Approve `roles`/`permissions`/`role_permissions`/`user_roles` as proposed with **no seed data** in V1.
  - Approve the structure **with** specific seed roles/permissions (must define them).
  - Adjust the structure.
- **Existing recommendation, if any:** Proposed structure, `is_active=false` excluded from authorization, no final role/permission names or seed data approved.
- **Consequences and trade-offs:** No seed data keeps V1 minimal but requires a bootstrap path for the first admin. Seeding roles requires defining names and an assignment mechanism. `is_active` semantics affect effective authorization at runtime.
- **Owner-recorded choice / evidence:** Explicit owner approval recorded (Phase 20.3.5). Owner selected **Choice 1 — Approve the proposed RBAC structure with no seed data in V1**.
- **Approved decisions (Choice 1):**
  1. Approve the proposed tables: `roles`, `permissions`, `role_permissions`, `user_roles`.
  2. Preserve the proposed relationships and cardinalities without modification.
  3. No seed roles in V1.
  4. No seed permissions in V1.
  5. `is_active = false` means the role or permission is excluded from authorization.
  6. A secure bootstrap procedure for creating and assigning the first administrator must be planned separately. Do not implement it in this task.
- **Owner decision:** `APPROVED` — Choice 1 (proposed RBAC structure, no seed data in V1)
- **Approval status:** `APPROVED`

## D4.4 — `family_id` database-level integrity

- **Decision ID:** D4.4
- **Exact question:** Do we rely on application-level lineage checks only, or add DB-level constraints for `family_id`/same-user lineage?
- **Available choices:**
  - **Application-level only (proposed):** copy `user_id`/`family_id` from the locked parent; `family_id = id` for roots; reject mismatches.
  - Add DB hardening: self-referential composite FK `(family_id, user_id)` -> `refresh_sessions (family_id, user_id)` with supporting unique index, and/or a trigger enforcing root/child lineage.
- **Existing recommendation, if any:** Application-level invariant now; DB hardening is an optional owner decision, not assumed.
- **Consequences and trade-offs:** Application-only is simpler but leaves integrity dependent on correct code (no DB guarantee). DB constraints/triggers add safety but increase migration/complexity and must be designed carefully to avoid insert-order problems.
- **Owner-recorded choice / evidence:** Explicit owner confirmation in Phase 20.3.5 correction message (D4.4 approved). Also consistent with approved D4.8.j: keep `family_id` controls at application level.
- **Owner decision:** `APPROVED` — application-level `family_id` controls retained.
- **Approval status:** `APPROVED`

## D4.5 — FK deletion behavior

- **Decision ID:** D4.5
- **Exact question:** Confirm `ON DELETE` behavior for each relationship.
- **Available choices (proposed):**
  - `users -> user_profiles`, `users -> user_roles`, `users -> refresh_sessions`, `roles -> role_permissions`: `ON DELETE CASCADE`.
  - `roles -> user_roles`, `permissions -> role_permissions`: `ON DELETE RESTRICT`.
  - `user_roles.assigned_by_user_id -> users`: `ON DELETE SET NULL`.
  - `refresh_sessions.replaced_by_session_id -> refresh_sessions`: `ON DELETE SET NULL`.
  - Existing marketplace -> `users` references: **DO NOT ALTER**.
  - Or adjust any of the above.
- **Existing recommendation, if any:** As listed (proposed).
- **Consequences and trade-offs:** CASCADE simplifies cleanup but can silently remove dependent history; RESTRICT protects the role/permission graph but can block deletes; SET NULL preserves audit rows/lineage. Changing behavior later on populated tables is operationally harder.
- **Owner-recorded choice / evidence:** Explicit owner confirmation in Phase 20.3.5 correction message: the nine FK deletion rules below were explicitly approved by the owner. All nine rules are recorded.
- **Approved FK deletion rules (all 9):**
  1. `users -> user_profiles` : `ON DELETE CASCADE` — APPROVED
  2. `users -> user_roles` : `ON DELETE CASCADE` — APPROVED
  3. `users -> refresh_sessions` : `ON DELETE CASCADE` — APPROVED
  4. `roles -> role_permissions` : `ON DELETE CASCADE` — APPROVED
  5. `roles -> user_roles` : `ON DELETE RESTRICT` — APPROVED
  6. `permissions -> role_permissions` : `ON DELETE RESTRICT` — APPROVED
  7. `user_roles.assigned_by_user_id -> users` : `ON DELETE SET NULL` — APPROVED
  8. `refresh_sessions.replaced_by_session_id -> refresh_sessions` : `ON DELETE SET NULL` — APPROVED
  9. Existing marketplace references to `users` must not be modified — APPROVED
- **Owner decision:** `APPROVED` (all 9 D4.5 rules explicitly approved: 8 FK ON DELETE behaviors + 1 marketplace-preservation rule that existing marketplace references to `users` must not be modified)
- **Approval status:** `APPROVED`

## D4.6 — Session retention and cleanup

- **Decision ID:** D4.6
- **Exact question:** What is the retention/cleanup policy for expired/revoked `refresh_sessions` rows?
- **Available choices:**
  - No automatic purge in Phase 22 (proposed); expired/revoked rows eligible for future maintenance (FUTURE).
  - Define a concrete retention window and cleanup mechanism now.
- **Existing recommendation, if any:** No automatic purge in Phase 22 (proposed).
- **Consequences and trade-offs:** No purge is simplest but grows the table and retains unused replacement sessions (e.g., after lost responses); a purge improves hygiene but needs a scheduled job and retention policy. Audit/security needs may argue for keeping rows longer.
- **Owner-recorded choice / evidence:** Explicit owner confirmation in Phase 20.3.5 correction message (D4.6 approved).
- **Owner decision:** `APPROVED`
- **Approval status:** `APPROVED`

## D4.7 — Immediate access-token revocation requirements

- **Decision ID:** D4.7
- **Exact question:** Is immediate revocation of already-issued access tokens required (e.g., on suspend/disable/password change)?
- **Available choices:**
  - **No dedicated mechanism (proposed):** rely on short TTL; sensitive endpoints re-check account status/RBAC server-side.
  - Add access-token denylist or token-version check for immediate revocation.
- **Existing recommendation, if any:** No denylist/versioning; re-check server-side where immediacy matters; otherwise tokens remain valid until TTL expiry.
- **Consequences and trade-offs:** No mechanism is simpler but means a suspended/disabled user's access token works until expiry (up to TTL) unless endpoints re-check status. A denylist/version check gives immediate cut-off but adds state, lookups, and operational complexity.
- **Owner-recorded choice / evidence:** Explicit owner confirmation in Phase 20.3.5 correction message (D4.7 approved).
- **Owner decision:** `APPROVED`
- **Approval status:** `APPROVED`

## D4.8 — Final table columns, constraints, and indexes

- **Decision ID:** D4.8
- **Exact question:** Approve the final columns, constraints, and indexes for all seven tables (`users`, `user_profiles`, `roles`, `permissions`, `role_permissions`, `user_roles`, `refresh_sessions`), including the specific items below.
- **Available choices:** Approve as proposed; or adjust specific columns/constraints/indexes.
- **Existing recommendation, if any:** Proposed definitions in addendum (not approved as full set before this confirmation).
- **Owner-recorded choice / evidence:** Explicit owner confirmation in Phase 20.3.5 correction message: "D4.8 and its sub-decisions a to j : APPROVED." Detailed choices below were also explicitly provided by owner.
- **Detailed recorded choices (approved):**
  | D4.8 item | Owner-approved choice | Status |
  |---|---|---|
  | D4.8.a | `roles`: keep `uq_roles_code`; remove `uq_roles_name`. | APPROVED |
  | D4.8.b | `user_profiles`: do not create `ix_user_profiles_phone` in V1. | APPROVED |
  | D4.8.c | `users`: add `CHECK (email = lower(trim(email)))`. | APPROVED |
  | D4.8.d | `refresh_sessions.token_hash`: use `VARCHAR(64)` with CHECK `token_hash ~ '^[0-9a-f]{64}$'`. | APPROVED |
  | D4.8.e | Add consistency CHECK between `revoked_at` and `revoked_reason`. | APPROVED |
  | D4.8.f | Remove `ix_refresh_sessions_user_id`. | APPROVED |
  | D4.8.g | Keep composite index `(user_id, revoked_at)`. | APPROVED |
  | D4.8.h | Keep indexes `family_id`, `expires_at`, and the partial active-sessions index. | APPROVED |
  | D4.8.i | Keep FK `replaced_by_session_id` with `ON DELETE SET NULL`. | APPROVED |
  | D4.8.j | Keep `family_id` controls at application level. | APPROVED |
- **Consequences and trade-offs:** These choices reduce redundancy and tighten integrity. They also supersede specific addendum draft details (see contradictions). Full implementation remains blocked until all required decisions are approved and Phase 22 is authorized.
- **Owner decision:** `APPROVED` (including D4.8.a–D4.8.j)
- **Approval status:** `APPROVED`

## D4.9 — Refresh-token storage approach and format

- **Decision ID:** D4.9
- **Exact question:** Confirm the refresh-token storage approach and hash format.
- **Available choices:**
  - **Approach A (proposed):** opaque 256-bit random refresh token; store only SHA-256 lowercase hex in `token_hash CHAR(64)` with `uq_refresh_sessions_token_hash`; lookup by exact hash.
  - Alternative: store `BYTEA(32)` instead of hex `CHAR(64)`.
- **Existing recommendation, if any:** Approach A with hex `CHAR(64)` (proposed).
- **Consequences and trade-offs:** Opaque token + hash protects against DB-row leaks and avoids JWT replay complexity. Owner-approved format uses `VARCHAR(64)` + regex check `^[0-9a-f]{64}$` (D4.8.d), which supersedes the addendum's `CHAR(64)`+lowercase-check draft while preserving lowercase-hex SHA-256 storage semantics.
- **Owner-recorded choice / evidence:** Definition verified: storage approach + hash format. Explicit owner approval given for token format via D4.8.d (APPROVED): `VARCHAR(64)` with CHECK `token_hash ~ '^[0-9a-f]{64}$'`. This confirms the hash format/storage representation; approach remains opaque high-entropy refresh token stored only as SHA-256 lowercase hex hash (consistent with addendum Approach A and approved format).
- **Owner decision:** `APPROVED` — opaque random refresh token, stored only as SHA-256 lowercase hex hash in `token_hash VARCHAR(64)` with regex check `^[0-9a-f]{64}$`; exact-hash lookup.
- **Approval status:** `APPROVED`

## D4.10 — Password hashing and password policy

- **Decision ID:** D4.10
- **Exact question:** Confirm password hashing format and policy.
- **Available choices:**
  - **Argon2id PHC string** (proposed) stored in `password_hash VARCHAR(255)`, never plaintext.
  - Password policy: min 10 (recommended; min 8 optional), max 128 bytes/chars for processing, reject empty/whitespace-only; no breached-password check in V1 (FUTURE).
  - Or adjust parameters/policy.
- **Existing recommendation, if any:** As listed (proposed).
- **Consequences and trade-offs:** Argon2id is appropriate for low-entropy secrets; parameters affect CPU/memory cost. A stricter minimum length improves security but can affect UX; a breached-password check adds an external dependency and is deferred.
- **Owner-recorded choice / evidence:** Explicit owner approval recorded (Phase 20.3.5). Owner selected **Choice 1 - Approve the proposed Argon2id password hashing format and password policy** (approved subset below). Some implementation gates remain unresolved and must be clarified/selected before implementation.
- **APPROVED subset (D4.10):**
  - **Password hashing:**
    - Algorithm: Argon2id.
    - Format: Argon2id PHC string.
    - Database column: `password_hash VARCHAR(255)`.
    - Plaintext passwords must never be stored.
  - **Password policy:**
    - Minimum length: 10 characters.
    - Reject empty passwords.
    - Reject passwords containing only whitespace.
    - No breached-password check in V1.
    - Breached-password checking is marked FUTURE.
- **UNRESOLVED gates (D4.10 - do not invent/select values):**
  - Whether the maximum of 128 means bytes or characters (exact interpretation).
  - Exact max-length enforcement and UTF-8 handling.
  - Argon2id memory cost.
  - Argon2id iterations.
  - Argon2id parallelism.
  - The 128 bytes/chars ambiguity must be clarified before implementation.
  - Exact Argon2id memory/iterations/parallelism parameters remain to be selected and environment-tested before implementation.
- **Owner decision:** `APPROVED (subset) - Choice 1`; unresolved gates remain pending clarification/selection.
- **Approval status:** `APPROVED (subset) / UNRESOLVED GATES`
---

# Final readiness assessment

- **Number of decision groups:** 4 (Deployment topology; Refresh-token concurrency and reuse; Registration and account status; Remaining schema and security).
- **Number of individual decisions identified:** 24 (D1.1–D1.7, D2.1–D2.3, D3.1–D3.4, D4.1–D4.10).
- **Status counts (by approval status):**
  - `APPROVED`: 22
  - `APPROVED (subset) / UNRESOLVED GATES`: 1 (D4.10)
  - `PENDING`: 1
  - `NOT APPLICABLE`: 0
- **APPROVED decisions (fully approved):** D1.1, D1.3, D1.4, D1.5, D1.6, D1.7, D2.1, D2.2, D2.3, D3.1, D3.2, D3.3, D3.4, D4.1, D4.2, D4.3, D4.4, D4.5, D4.6, D4.7, D4.8 (including D4.8.a-D4.8.j), D4.9.
- **APPROVED subset with unresolved gates:** D4.10 (Argon2id+PHC+VARCHAR(255)+min10+reject empty/whitespace-only+no breached-password check V1/FUTURE approved; 128 bytes-vs-chars interpretation/enforcement and Argon2id memory/iterations/parallelism unresolved).
- **PENDING decisions:** D1.2.
- **Why still pending/unresolved:**
  - **D1.2 (PENDING / DEFER):** Production backend/API origin not declared yet (FastAPI not deployed to Render). No production hostname/URL invented. Actual origin must be recorded after Render deployment; final cookie/proxy config must be verified with the real production URL.
- **CONDITION coverage:** CONDITION 1 partially resolved (D1.1,D1.3-D1.7 APPROVED; D1.2 PENDING). CONDITION 2 resolved (D2.1-D2.3 APPROVED). CONDITION 3 resolved (D3.1-D3.4 APPROVED).
- **Addendum approval:** `PENDING` (proposal not approved; addendum not modified).
- **Phase 22 authorization:** `NO` (pending decisions remain; addendum not approved).
- **Implementation:** `NOT STARTED`.
- **Repository actions for this update:** Only `docs/PHASE_20_3_5_OWNER_DECISIONS.md` modified. No source-code, SQL, migration, model, route, configuration, dependency, or environment change; no database access; no Git commit/push; no deployment.

**Owner action required:** Record D1.2 actual production backend API origin after Render deployment (currently DEFER/PENDING; no URL invented). Then explicitly approve the addendum before any Phase 22 implementation.
