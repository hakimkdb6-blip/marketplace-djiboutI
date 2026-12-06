# PHASE 20 — DATABASE DESIGN (FINAL, DESIGN ONLY)

## Status
PASS WITH CORRECTIONS (Phase 20 + Phase 20.1 documentation finalized; no implementation)

## Scope and sources
- Sources inspected: conversation Phase 20 report + Phase 20 validation/correction context; frontend domain/rule references (`src/types/index.ts`, `src/lib/cart/*`, `src/lib/exchange/commission.ts`, `src/lib/delivery.ts`); this repository structure (`docs/PHASE_20_DATABASE_DESIGN.md` only project DB doc found).
- No existing Phase 19 System Design document was found in the repository; Phase 19 decisions are reflected from approved conversation context already captured in this Phase 20 design.
- Design-only closure. No SQL executed, no migrations/models/endpoints/services created, no frontend/backend code changed.

## Conventions
- PostgreSQL 15+, SQLAlchemy 2.0/Alembic-compatible.
- Naming: snake_case, plural tables, `id` UUID PK (`gen_random_uuid()`), `*_id` FKs, `created_at`/`updated_at` timestamptz default `now()`.
- Money: integer DJF (`INT`/`BIGINT` as needed), never float. `NUMERIC` only for non-money precision (e.g. rating average).
- Status/type fields: `VARCHAR` + CHECK constraints (no PostgreSQL ENUM by default).
- JSONB only for genuinely flexible safe metadata.

## Core business rules (preserved)
- Ordinary purchases: no exchange commission.
- Exchange commission: 5% per exchanged product (both sides), integer DJF, ROUND_HALF_UP in domain service; stored as historical snapshots.
- Product types/listing: `NEW`/`SECOND_HAND`; listing `SALE`/`EXCHANGE`/`SALE_AND_EXCHANGE`.
- Delivery: `SELF_ARRANGED` or `PARTNER_COURIER`.
- Coupon: percentage/fixed, one logical coupon use per checkout, respects expiry/usage limit/min purchase; totals never negative; coupons do not affect exchange commissions.
- No sensitive card data (no PAN/CVV/raw card data). Payments store safe provider refs/tokenized metadata only.
- Repeated payment/checkout confirmation must not create duplicate orders or duplicate coupon redemptions/usages.

## Finalized corrections

### Point 1 — Email normalization (final)
**Final design**
- Application (all user-write/auth flows: register, login, password reset, invite, admin create/update): trim whitespace, lowercase email, validate format, store/use normalized value consistently.
- Database: `users.email VARCHAR(255) NOT NULL`.
- DB uniqueness is enforced by functional unique index on normalized form.

**Constraints/indexes**
- `uq_users_email_lower` UNIQUE btree on `users (lower(email))` (canonical).
- Remove redundant plain `uq_users_email` from final design (same logical key; functional index is authoritative).

**Why**
- Standard PostgreSQL uniqueness is case-sensitive for `varchar/text` under default collations (`User@example.com` and `user@example.com` can coexist under plain unique).
- Application normalization alone is insufficient (bypass via scripts/admin paths/races/legacy rows); DB index is defense in depth.
- Functional index guarantees case-variant duplicates are rejected at DB level.

**Duplicate-data handling (before introducing index)**
- Detect duplicates: group by `lower(email)` having count > 1.
- Resolve manually/admin process: choose canonical account, merge/disable/archive duplicates per policy, update references/audit trail.
- Only create `uq_users_email_lower` after duplicates are resolved; index creation will fail otherwise.

### Point 2 — Coupon allocation (multi-seller checkout, final)
**Final design**
- `coupon_redemptions`: one logical coupon redemption per checkout (one usage-count increment).
- `coupon_redemption_allocations`: one allocation row per generated seller order that has eligible coupon subtotal (`order_eligible_subtotal_djf > 0`) for that redemption.
- One checkout may generate multiple seller orders; allocations link redemption to each eligible order.

**Eligibility rules (explicit, V1)**
- Coupon eligibility is evaluated against **purchasable sale lines** only (checkout cart items creating orders). Exchanges do not use coupons.
- Eligible listing types for coupon discount: `SALE` and `SALE_AND_EXCHANGE` (sale portion only). `EXCHANGE`-only listings are excluded.
- Eligible product types: `NEW` and `SECOND_HAND` are both eligible when sold as eligible sale lines.
- Ineligible lines: exchange-only lines, any line not in sale checkout, delivery fees, and any future non-sale charges. Delivery fees are always excluded from coupon calculation and from allocation base.
- Coupon combination: not allowed in V1 (one logical coupon per checkout/session; no stacking).
- Minimum purchase (`coupons.min_purchase_djf`) is evaluated against `cart_eligible_subtotal_djf` (eligible sale subtotal), not full cart total and not delivery.
- Product-level discounts/promotions: none in current scope. If added later, coupon eligibility/discount base must be evaluated on the final eligible sale line amount before coupon application (documented future rule; no feature added now).
- Calculate `cart_eligible_subtotal_djf` separately from full cart subtotal (`cart_subtotal_djf` = all purchasable sale items in checkout, including ineligible sale items if any future rule creates them; V1 currently treats all sale checkout items as eligible unless explicitly excluded by rule).
- Discount is calculated only from eligible subtotal: `discount_total_djf <= cart_eligible_subtotal_djf` and coupon caps.
- Never allocate discount to an ineligible seller-order; no allocation may exceed `order_eligible_subtotal_djf`.
- Preserve audit snapshots: redemption `cart_subtotal_djf`, `cart_eligible_subtotal_djf`, `discount_total_djf`; allocation `order_subtotal_djf`, `order_eligible_subtotal_djf`, `discount_applied_djf`.
- Do not assume full order subtotal is eligible.

**Calculation formulas (integer DJF)**
- `cart_subtotal_djf = SUM(all sale checkout line subtotals)`
- `cart_eligible_subtotal_djf = SUM(eligible sale checkout line subtotals)`
- `discount_total_djf = min(calculated_coupon_discount, cart_eligible_subtotal_djf, coupon.max_discount_djf when present)` and `>= 0`
- Per seller order: `order_total_djf = order_subtotal_djf - order_discount_djf + delivery_fee_djf`
- `final_checkout_total_djf = SUM(order_total_djf over checkout orders)`; must be >= 0.
- Invariant: `0 <= discount_total_djf <= cart_eligible_subtotal_djf`.

**Minimum schema adjustment (design-level)**
- `coupons`: keep existing fields; optional future targeting fields (`scope_type`, category/product targeting tables) are out of V1 scope.
- `coupon_redemptions`: add/confirm `cart_subtotal_djf INT NOT NULL`, `cart_eligible_subtotal_djf INT NOT NULL`, `discount_total_djf INT NOT NULL`, `checkout_idempotency_key VARCHAR(100) NOT NULL`, `status VARCHAR(20) NOT NULL`.
- `coupon_redemption_allocations`: add/confirm `order_eligible_subtotal_djf INT NOT NULL`, `order_subtotal_djf INT NOT NULL`, `discount_applied_djf INT NOT NULL`, `redemption_id FK`, `order_id FK UNIQUE`, `seller_id FK`.
- CHECKs: eligible/subtotal/discount >=0; `discount_applied_djf <= order_eligible_subtotal_djf`; `order_eligible_subtotal_djf <= order_subtotal_djf`; `cart_eligible_subtotal_djf <= cart_subtotal_djf`.

**Allocation algorithm (deterministic integer DJF, Largest Remainder)**
1. Build seller-order eligible subtotals `s_i` (integer DJF) from eligible lines only; `S = sum(s_i)`. Exclude seller orders where `s_i == 0` from allocation rows.
2. Compute total discount `D` once (coupon rules/min/cap/expiry/usage), integer DJF, clamp `0 <= D <= S`.
3. Base allocation: `a_i = floor(D * s_i / S)` for `S>0`; remainder `rem_i = (D * s_i) mod S`.
4. Remaining units: `R = D - sum(a_i)`; distribute +1 DJF to first `R` orders sorted by `rem_i DESC`, `s_i DESC`, `seller_id ASC` (stable deterministic tie-break).
5. Safety: if any `a_i > s_i` (should not occur when `D<=S`), cap to `s_i` and redistribute remaining to next eligible orders by same order; fail tx if cannot allocate consistently.
6. Persist one redemption (`discount_total_djf=D`) and one allocation per eligible seller order (`s_i > 0`); set `orders.discount_djf=a_i` (or 0 for no-row ineligible/zero-eligible cases per policy) and recompute order total from integer DJF fields.
7. For seller orders with `s_i == 0` (not eligible for coupon): no allocation row; `orders.discount_djf = 0`.

**Zero-value allocation policy (V1, Decision 3)**
- **Chosen policy: A (explicit zero allocation row) for every seller order with `order_eligible_subtotal_djf > 0` participating in the redemption calculation.** No allocation row for seller orders with `order_eligible_subtotal_djf == 0`.
- Reasoning: eliminates ambiguity. `no row + eligible_subtotal 0` = not eligible; `row with discount_applied_djf 0` = eligible but received zero due to integer remainder distribution. Improves audit/reporting consistency with `orders.discount_djf` and redemption totals.
- Database implications: allocation rows may include zero-discount rows; `discount_applied_djf >= 0` CHECK allows 0; unique `(order_id)` still applies. No extra status column needed.

**Tie-break strategy (final, Decision 4)**
- Deterministic ordering for remainder distribution: `rem_i DESC`, `s_i DESC`, `seller_id ASC`.
- `seller_id` is the seller UUID already known from product ownership during checkout validation (before order IDs are generated).
- Forbidden: DB row order, random ordering, frontend display order, nondeterministic/generated order IDs as tie-break input.
- Same inputs => same allocations always.

**Numerical examples (Decision 4)**
1. **Different remainders** (3 sellers): S=10000, D=1001, eligible subtotals A=1000, B=3000, C=6000.
   - Bases/rem: A floor(100.1)=100 rem 1000; B 300 rem 3000; C 600 rem 6000. R=1.
   - Order by rem desc,s_i desc,seller_id asc: C,B,A. +1 to C.
   - Final: A=100, B=300, C=601. Total=1001. Each <= eligible subtotal. OK.
2. **Equal remainders (tie)** (3 sellers): S=3000, D=1, eligible subtotals A=1000, B=1000, C=1000 (seller_ids ascending A<B<C).
   - Bases/rem: A 0 rem 1000; B 0 rem 1000; C 0 rem 1000. R=1.
   - Tie on rem and subtotal => seller_id ASC: A,B,C. +1 to A.
   - Final: A=1, B=0, C=0 (rows created for all 3 eligible orders per policy A). Total=1. OK.
3. **Zero discount / ineligible seller** (3 sellers): S eligible=5000 (A=2000 eligible, B=3000 eligible), seller C has eligible subtotal 0 (ineligible line), D=0.
   - A base/rem 0/0, B 0/0. R=0.
   - Final: A=0 row, B=0 row, C no row. Total=0. C not eligible (no row). OK.

**Integrity validation (before commit)**
- `SUM(coupon_redemption_allocations.discount_applied_djf) = coupon_redemptions.discount_total_djf` (normal path).
- Each allocation `discount_applied_djf == orders.discount_djf` for same order.
- Each allocation <= its `order_eligible_subtotal_djf`; order discount <= order subtotal.
- `coupons.used_count` increments once per logical redemption insert; retry does not increment again.
- No duplicate redemption for same `(coupon_id, checkout_idempotency_key)`.

**Transaction safety (V1)**
- Single DB transaction.
- Lock coupon row `FOR UPDATE`; validate active/window/min purchase (eligible subtotal)/usage limit/eligibility.
- Insert `coupon_redemptions` with unique `(coupon_id, checkout_idempotency_key)` (idempotent retry returns existing result, no second increment).
- Lock product rows `FOR UPDATE`; validate stock.
- Create orders/order_items snapshots; compute deterministic allocations in domain service; insert allocations (including zero rows for eligible orders); update order discounts/totals.
- Validate aggregate invariants before commit; rollback on any mismatch.
- Ordinary PostgreSQL CHECK constraints cannot enforce cross-row aggregate sums; no trigger required for V1.

### Point 3 — Checkout idempotency (final)
**Final design**
- One checkout can generate multiple seller orders. All orders in same checkout share the same `checkout_idempotency_key` and same checkout session/buyer.
- Global unique on `orders.checkout_idempotency_key` is forbidden (would block multi-seller checkout).

**`checkout_sessions` structure (add to design)**
- `id` UUID PK
- `checkout_idempotency_key` VARCHAR(100) NOT NULL, globally unique
- `buyer_id` UUID NOT NULL FK -> users.id
- `request_hash` VARCHAR(64) NOT NULL (SHA-256 hex fingerprint of canonical checkout payload)
- `status` VARCHAR(20) NOT NULL CHECK (`PENDING`,`COMPLETED`,`FAILED`,`CANCELLED`)
- `coupon_redemption_id` UUID NULL FK -> coupon_redemptions.id
- `cart_subtotal_djf` INT NOT NULL CHECK >=0
- `cart_eligible_subtotal_djf` INT NOT NULL CHECK >=0
- `discount_total_djf` INT NOT NULL CHECK >=0
- `created_at` timestamptz NOT NULL default now()
- `updated_at` timestamptz NOT NULL default now()

**Canonical payload hashing (Decision 2)**
- Server computes hash; **never trust client-generated hash**.
- Included fields (canonical): `buyer_id`; checkout line items as sorted array by `(product_id ASC)` with `product_id`, `quantity` (integer); `delivery_method`; delivery destination fingerprint (must identify the actual delivery address used for this checkout); `coupon_code_normalized` (trim + uppercase) or null; relevant checkout options affecting pricing/fulfillment (if added later, must be versioned into payload schema).
- Delivery address rule (V1, anti-mismatch): do **not** hash a mutable `delivery_address_id` alone. The canonical payload must include either (a) an immutable delivery-address snapshot reference/ID created for this checkout, OR (b) normalized delivery address contents (e.g., recipient name, phone, country/region/city, street/line details, postal/landmark fields as used) plus a reliable address version/timestamp-version token that changes on every address update. The selected address record used at checkout time must be captured as that snapshot/normalized-versioned fingerprint before hashing so an address row change cannot produce the same hash for a different delivery destination.
- Excluded fields: generated order IDs, payment IDs, timestamps not part of the address versioning rule above, random/nonces, idempotency key itself, request_hash, client display-only fields, UI locale, cart display labels.
- Deterministic canonicalization: validate request -> normalize values (trim/case for coupon, integer quantities, normalized address fields) -> sort unordered collections (`items` by product_id asc) -> serialize stable JSON with sorted object keys (canonical JSON / RFC 8785-equivalent practice) -> SHA-256 hash bytes -> store lowercase hex (64 chars).
- Same key + same buyer + same hash => return existing checkout session/result (idempotent).
- Same key + same buyer + different hash => 409 conflict (payload mismatch).
- Same key + different buyer => 409 conflict (key ownership mismatch).
- Concurrent same key: `uq_checkout_sessions_idempotency_key` + transaction row lock on session row; first request creates/locks PENDING session, others wait/lock-read then return existing COMPLETED result or conflict on hash/buyer mismatch; do not execute duplicate business effects.
- Failed checkout retry: same key + same buyer + same hash may retry only when session status is `FAILED` (reattempt in new transaction, revalidate stock/coupon/prices) or when business operation is safely resumable; `PENDING` means in-progress; `COMPLETED` returns stored result.

**Relationships**
- `checkout_sessions (1) -> (N) orders`: same checkout key; each order belongs to one checkout session context.
- `checkout_sessions (0..1) -> (0..1) coupon_redemptions`: one logical redemption for coupon-using checkout; redemption linked by `coupon_redemption_id` and same checkout key.
- `coupon_redemptions (1) -> (N) coupon_redemption_allocations (1) -> (1) orders`.

**Unique constraints/indexes**
- `uq_checkout_sessions_idempotency_key` UNIQUE (`checkout_idempotency_key`).
- `uq_orders_checkout_seller` UNIQUE (`checkout_idempotency_key`, `seller_id`) WHERE `checkout_idempotency_key IS NOT NULL`.
- `ix_orders_checkout_idempotency_key` btree (`checkout_idempotency_key`) WHERE `checkout_idempotency_key IS NOT NULL`.
- `uq_coupon_redemptions_coupon_checkout` UNIQUE (`coupon_id`, `checkout_idempotency_key`).
- Keep `uq_coupon_allocations_order` UNIQUE (`order_id`).

**Retry/conflict behavior**
- Same key + same buyer + same request_hash: idempotent success, return original result; no duplicate orders, redemption, allocations, coupon usage increment.
- Same key + same seller within same checkout retry: absorbed by `uq_orders_checkout_seller` and checkout-session idempotent flow.
- Same key + different buyer: conflict (409).
- Same key + different payload/hash: conflict (409), no reuse.
- Retries never duplicate orders, coupon redemptions, allocations, or coupon usage increments.

## Corrected schema constraints (must remain in final design)

### Products/stock
- `ck_products_price_non_negative`: `price_djf >= 0`
- `ck_products_qty_non_negative`: `quantity_available >= 0`
- `ck_products_second_hand_qty`: `product_type <> 'SECOND_HAND' OR quantity_available IN (0,1)`
- NEW out-of-stock allowed (`quantity_available = 0`); SECOND_HAND sold-out allowed (`0`) but never >1.

### Payments
- `ck_payments_order_xor_exchange`: `(order_id IS NOT NULL AND exchange_id IS NULL) OR (order_id IS NULL AND exchange_id IS NOT NULL)`
- No PAN/CVV/raw card data columns; safe refs/metadata only.
- For exchange commission payments (V1): `exchange_commission_id` is set (see Decision 5); for order payments it is NULL.

### Deliveries
- `ck_deliveries_order_xor_exchange`: `(order_id IS NOT NULL AND exchange_id IS NULL) OR (order_id IS NULL AND exchange_id IS NOT NULL)`
- `uq_deliveries_order_id` UNIQUE (`order_id`) (nullable unique)
- `uq_deliveries_exchange_id` UNIQUE (`exchange_id`) (nullable unique) — one delivery per exchange.

### Orders/coupons
- `orders.total_djf = subtotal_djf - discount_djf + delivery_fee_djf`; all non-negative; discount <= subtotal.
- One logical coupon redemption per checkout; per-order allocations only.

## Transaction boundaries (final)
- **Checkout/order creation**: single tx; lock coupon row (if any) + product rows; validate cart/eligibility/stock; create checkout session (idempotency key + buyer + request_hash); create one logical coupon redemption and increment usage once; create N seller orders/items; create N allocations with deterministic algorithm (policy A); create payments/deliveries/history/audit/outbox; validate aggregate invariants; commit.
- **Stock**: `SELECT FOR UPDATE`; NEW decrement to >=0; SECOND_HAND 1 -> 0 only.
- **Exchange confirmation**: single tx; lock exchange + both products; validate; transition; mark exchanged (second-hand to 0 as applicable); create two commission rows (5% each side, ROUND_HALF_UP integer DJF); create two commission payment records (Model B) when online payment is required; create delivery only with XOR target; audit/outbox; commit.
- **Payment confirmation**: idempotency key + unique constraints prevent duplicates; same tx as state transition where applicable. For exchange commissions (Model B), retry/reconciliation reuses the existing commission obligation and existing payment record for that obligation; no duplicate commission obligation or duplicate payment record.

## Phase 20.1 — Final business/technical decisions

### Decision 1 — Coupon eligibility (resolved)
- Eligible: `SALE` and `SALE_AND_EXCHANGE` purchasable sale lines; `NEW` and `SECOND_HAND` products eligible when sold.
- Excluded: `EXCHANGE`-only listings, exchange flows, delivery fees, non-sale charges.
- Delivery excluded from coupon base. No coupon stacking in V1. Min purchase uses eligible subtotal.
- No product-level discounts in current scope.

### Decision 2 — Checkout payload hashing (resolved)
- Canonical JSON payload with sorted keys/items; SHA-256 hex stored in `checkout_sessions.request_hash`.
- Server computes hash only; client hash not trusted.
- Delivery destination fingerprint is required in the hash and must identify the actual delivery address used (immutable snapshot reference/ID, or normalized address contents + reliable version token); mutable `delivery_address_id` alone is forbidden.
- Conflict/return behavior defined for same/different hash/buyer and concurrent/failed retries.

### Decision 3 — Zero-value allocations (resolved)
- Policy A: create zero-allocation rows for eligible seller orders (`eligible_subtotal_djf > 0`) when allocated amount is 0; no row for ineligible (`eligible_subtotal_djf == 0`).

### Decision 4 — Deterministic tie-break (resolved)
- `rem_i DESC`, `s_i DESC`, `seller_id ASC`. Seller UUID known at validation.

### Decision 5 — Exchange commission payment cardinality (resolved)
**Chosen V1 model: B — two separate payments (one per participant/commission obligation).**
- Preserves existing rule: each participant pays own product commission.
- Model A rejected for V1 because it would require one participant to pay combined amount or introduce third-party payer ambiguity.

**Commission obligations (example)**
- Product A declared value 10,000 DJF => commission A = `round_half_up(10000 * 0.05)=500` DJF (payer = participant A / owner of product A side).
- Product B declared value 20,000 DJF => commission B = `round_half_up(20000 * 0.05)=1000` DJF (payer = participant B).
- Total platform commission = 1500 DJF (sum of two obligations), recorded as two commission rows.

**Payment relationships (Model B, V1)**
- `exchange_commissions` (existing): one row per exchange side (`uq exchange_id, side`), stores `exchange_id`, `payer_user_id`, amount, status.
- `payments`: one payment record per commission obligation when paid online (not one per retry attempt). `exchange_commission_id` is set; for order payments it remains NULL.
- Minimum schema adjustment (design-only, preserved): add `payments.exchange_commission_id UUID NULL FK exchange_commissions.id`; add `uq_payments_exchange_commission_id` UNIQUE (`exchange_commission_id`) WHERE `exchange_commission_id IS NOT NULL`; preserve existing `ck_payments_order_xor_exchange` and independent payment statuses/provider references.
- Consistency rule (required): a payment row referencing `exchange_commission_id` must match the same `exchange_id` and same `payer_user_id` as the referenced `exchange_commissions` row (`payment.exchange_commission_id -> exchange_commission.id`; `payment.exchange_id == exchange_commission.exchange_id`; `payment.payer_user_id == exchange_commission.payer_user_id`). A payment must never be associated with a commission from another exchange or another participant.
- Enforcement (V1 design requirement): plain FKs/nullable columns cannot fully guarantee this cross-row consistency by themselves, so V1 requires transactional validation in the service layer **and** DB-level enforcement selected during Phase 21 migration design (e.g., composite FK/trigger/constraint mechanism). No SQL/migration implemented in this phase.
- This preserves existing XOR (`order_id` vs `exchange_id`) while supporting two exchange payments.

**Failure/retry behavior**
- Each payment has independent status/provider reference/idempotency key.
- Participant A failure does not overwrite Participant B success.
- Retry reuses the existing commission obligation row and the existing payment record for that same commission obligation; it must **not** create a duplicate commission obligation and must **not** create a duplicate payment record for the same obligation. (No payment-attempt history table in V1; only a future optional improvement if explicitly approved.)
- Provider/idempotency retries update/reconcile the same logical payment record per obligation according to idempotency rules.

**Workflow (V1 safe default)**
- Exchange proposed/accepted per existing exchange flow.
- On acceptance confirmation step requiring commission: create two commission obligation rows + two pending payment records (one per participant/obligation); each participant pays own commission.
- Both commission obligations must reach `PAID` before the exchange can be considered financially complete and proceed to completion/fulfillment.
- V1 waiver policy: `WAIVED` is **not** allowed to replace `PAID` for financial completion. No admin waiver permissions/workflows are introduced in V1. Waiver/exception handling is only a future decision requiring explicit owner approval.
- Cancel/refund: handled per payment row; commission/payment statuses updated accordingly.
- Cancel/refund: handled per payment row; commission status updated accordingly.

## Consistency review
- Phase 19 consistency: preserved (modular monolith, no real payment integration, no sensitive card data, exchanges/coupons/orders rules).
- Phase 20 consistency: preserved (XOR payment/delivery, one delivery per exchange, stock rules, checkout sessions, deterministic allocation, one logical coupon redemption).
- No unresolved code/schema conflicts introduced; only minimal documented schema adjustments for coupon audit fields and `payments.exchange_commission_id`.

## Remaining unresolved decisions (owner approval before Phase 21 implementation)
1. Coupon eligibility future targeting (categories/products/sellers) — out of V1, schema not added.
2. Canonical checkout payload versioning when new pricing/fulfillment options are added.
3. Whether failed checkout sessions are reusable with same key/hash or require a new key after terminal failure (recommended reusable only for FAILED + same hash/buyer).
4. Future waiver/exception policy (if ever considered): requires explicit owner approval; not a V1 workflow and not a substitute for `PAID`.

## Final recommendation
READY FOR PHASE 21 (database design documentation finalized; implementation still requires explicit approval and must follow these constraints).
