---
title: "JoeBank Architecture & Reference"
description: "Comprehensive technical guide to JoeBank: double-entry D1 ledger, centralized transaction clearing, merchant payment gateway, mandates, monetary policy, governance, and API surfaces."
---

**JoeBank** (`joe-banking`) is the authoritative fictional banking and settlement engine of the Joe Universe. Running on **Cloudflare Workers** backed by **D1 (SQLite)**, it owns every member's and company's liquid **Joellar (`J$`)** balance[^1], enforces double-entry accounting invariants at the database layer[^2], settles stock-exchange reservations for **JOE Stock Exchange (JOESE)**, and exposes both a modern centralized transaction core and a full merchant payment gateway.

> **Closed Simulation Notice:** `J$` has no real-world value and cannot be deposited from, withdrawn to, exchanged for, or redeemed as real currency, goods, services, prizes, or cryptocurrency. All balances, yields, loans, and taxes exist strictly inside the Joe Universe simulation.

---

## At a Glance

| Layer | Responsibility | Key Mechanism |
| :--- | :--- | :--- |
| **Ledger Core** | Authoritative `J$` balances & audit trail | Append-only double-entry postings in D1 with integer cents[^2] |
| **Account Registry** | Multi-account ownership & routing | Universal monotonic IDs (`JBP-`, `JBC-`, `JBB-`) with strict immutability triggers[^3] |
| **Transaction System** | Unified transfers, clearing, refunds, fees & bills | Policy singleton (`transaction_system_config`), `transfer_holds`, and idempotent settlement[^4] |
| **Payment Gateway** | Checkout sessions, mandates, subscriptions & webhooks | Hosted/embedded checkout with CSP `frame-ancestors`, dunning retries, HMAC-SHA256 webhooks[^5] |
| **Economy & Governance** | Companies, payroll, taxes, loans, deposits & restrictions | Versioned policies, New York calendar-week rate rules, cash restriction views[^6] |
| **JOESE Integration** | Prevents double-spending across bank and market | Shared `account_balances` view combining `fund_holds`, `exchange_holds`, and `transfer_holds`[^7] |
| **Identity & Access** | SSO, delegated access, and service keys | JoeAuth OAuth 2.0 + PKCE (`S256`), `delegated+jwt`, and scoped `Bearer jbk_...` credentials[^8] |

---

## 1. Accounting Model & Ledger Invariants

JoeBank never stores a mutable "balance" that application code can arbitrarily overwrite. Every unit of `J$` moves through balanced, append-only ledger transactions (`ledger_transactions` and `ledger_lines`) stored in Cloudflare D1[^2].

### How Balances Are Computed

The `account_balances` SQL view computes every account's live position from four distinct components:

```text
available_cents = posted_cents
                - active(fund_holds)
                - active(exchange_holds)
                - active(transfer_holds)
```

| Field | Meaning |
| :--- | :--- |
| `posted_cents` | Settled cash recorded on the account, including funds currently held for open orders or wires[^9]. |
| `held_cents` | Sum of active `fund_holds`, `exchange_holds`, and `transfer_holds`. Already counted inside `posted_cents`[^9]. |
| `available_cents` | Truly disposable `J$` usable for a new transfer, payment, or JOESE order[^10]. |
| `pending_in_cents` | Inbound `bank_transfers` in `pending` or `clearing` status. Informational only—never spendable until settled[^11]. |

### Universal Numbering Scheme

All customer-facing and machine-facing identifiers are generated atomically via monotonic SQLite sequence tables (`bank_number_sequences` and `gateway_number_sequences`)[^3]:

| Prefix | Entity | Format | Source Table |
| :--- | :--- | :--- | :--- |
| `JBP` | Member personal account | `JBP-0000000001` | `bank_number_sequences` |
| `JBC` | Company operating/sub-account | `JBC-0000000001` | `bank_number_sequences` |
| `JBB` | Bank reserve account | `JBB-0000000001` | `bank_number_sequences` |
| `JBT` | Unified commercial transfer | `JBT-0000000001` | `bank_number_sequences` |
| `JBI` | Universal bill / invoice | `JBI-0000000001` | `bank_number_sequences` |
| `JBM` | Billing mandate | `JBM-0000000001` | `gateway_number_sequences` |
| `JBS` | Recurring subscription | `JBS-0000000001` | `gateway_number_sequences` |

Auto-registration SQLite triggers (`registry_auto_member_primary`, `registry_auto_company_primary`, `registry_auto_bank_reserve`) ensure that primary checking, operating, and reserve accounts receive canonical numbers automatically—even when seeded locally or created by legacy economy routines[^12].

---

## 2. Multi-Account Registry & Lifecycle

With Migration `0016`, members and companies are no longer limited to a single account. Every account registered in `bank_account_registry` carries:

- **Owner:** `member`, `company`, or `bank`
- **Account type:** `checking`, `operating`, `savings`, `reserve`, `payroll`, or `escrow`
- **Status:** `active`, `frozen`, or `closed`
- **Primary flag:** Exactly one `is_primary = 1` account per `(owner_type, owner_id)` enforced by a partial unique index (`one_primary_account_per_owner`)[^13].

Default caps are policy-driven: `max_accounts_per_member = 10` (configurable `1..100`) and `max_accounts_per_company = 20` (configurable `1..200`).

### Database-Enforced Closure & Immutability

Triggers prevent deleting registry rows (`ACCOUNT_REGISTRY_IMMUTABLE`) and prohibit mutating `account_id`, `account_number`, `owner_type`, `owner_id`, `account_type`, or `created_at`. Closing an account fails with `ACCOUNT_NOT_EMPTY` unless all five conditions hold simultaneously:

1. `posted_cents == 0`
2. Zero active `fund_holds`
3. Zero active `exchange_holds`
4. Zero active `transfer_holds`
5. Zero `pending` or `clearing` transfers where the account is source or destination[^14]

---

## 3. Centralized Transaction System (`0016` & `0018`)

JoeBank supports both the classic sender-initiated **Inbox Wire** model[^15] and the reformed **Centralized Transaction System** (`bank_transfers`), governed by the admin-editable singleton table `transaction_system_config`.

### Configurable Policy Parameters

| Parameter | Default | Range / Values | Purpose |
| :--- | :---: | :--- | :--- |
| `defaultSettlementDelaySeconds` | `172800` (48h) | `0..2592000` | Delay before standard transfers settle |
| `internalTransferInstant` | `true` | boolean | Whether same-owner internal transfers bypass clearing |
| `refundSettlementDelaySeconds` | `0` | `0..2592000` | Optional delay for refund settlement |
| `allowInstantMode` | `true` | boolean | Enables `settlement_mode = 'instant'` |
| `allowSenderCancelBeforeClearing` | `true` | boolean | Lets sender cancel before clearing begins |
| `senderCancelWindowSeconds` | `0` | `0..2592000` | Optional cap on cancellation window |
| `allowP2pRefunds` | `true` | boolean | Allows refunds on member-to-member transfers |
| `allowPartialRefunds` | `true` | boolean | Allows multiple partial refunds up to original amount |
| `refundWindowSeconds` | `7776000` (90d) | `0..315360000` | Maximum age of a refundable settled transfer |
| `refundInsufficientFundsMode` | `'reject'` | `'reject' \| 'commitment'` | Reject unfunded refunds or record a protected commitment[^16] |
| `overdraftLimitCents` | `0` | `0..1000000000` | Permitted negative cushion when inserting a `transfer_hold` |
| `transferFeeBps` / `transferFeeFlatCents` | `0` / `0` | `0..1000` bps / `0..1000000` | Percentage + flat transfer fees |
| `instantFeeFlatCents` | `0` | `0..1000000` | Extra flat surcharge for instant settlement |
| `restrictionsApplyOwnerWide` | `true` | boolean | Applies cash restrictions across *all* accounts of an owner[^17] |
| `clearingBatchSize` | `25` | `1..200` | Max due transfers processed per clearing sweep |
| `companyWireAutoConfirmEnabled` | `true` | boolean | Enables auto-confirmation for company-initiated wires (`0018`)[^18] |
| `companyWireAutoConfirmSeconds` | `86400` (24h) | `0..2592000` | Countdown before a company wire auto-confirms |

### Transfer State Machine & Categories

Supported transfer categories: `transfer`, `payment`, `bill_payment`, `payroll`, `refund`, `reversal`, `internal_transfer`, and `fee`.

```text
pending  ──► clearing ──► settled ──► partially_refunded ──► reversed
   │                         ▲
   ├──► cancelled            └── (instant / internal_transfer skips clearing)
   └──► failed
```

Key database-level invariants on `bank_transfers`:

- **No self-transfers:** `CHECK (source_account_id != destination_account_id)`
- **Idempotency:** `UNIQUE (initiator_type, initiator_id, idempotency_key)`[^19]
- **Immutable identity & amounts:** `bank_transfers_immutable_fields` blocks changes to accounts, amounts, fees, category, initiator, parent reference, bill reference, or idempotency key; `bank_transfers_no_delete` forbids deletion.
- **Refund guard trigger (`bank_transfers_refund_guard`):** A refund row (`parent_transfer_id IS NOT NULL`) is accepted only if the parent is a non-refund transfer in `settled` or `partially_refunded` state, source/destination are strictly reversed, and cumulative non-failed/non-cancelled refunds never exceed the parent's `amount_cents`[^20].

### Cash Restrictions & Enforcement

The `cash_restriction_rules` view joins active `financial_restrictions` against member and company accounts—optionally spanning every secondary account under the same owner when `restrictionsApplyOwnerWide` is enabled. On every `transfer_holds` insert, the `transfer_hold_validate` trigger checks both available balance (plus overdraft limit) **and** whether the deduction would drop the account below its restricted floor, aborting with `INSUFFICIENT_FUNDS` or `FINANCIAL_RESTRICTION`[^17].

---

## 4. Universal Bills & Invoices (`bank_bills`)

Members, companies, and the bank itself can issue itemized bills (`JBI-...`) to members or companies:

- **Lifecycle:** `draft` → `open` → `payment_pending` → `paid` (or `overdue` / `cancelled`).
- **Line-item integrity:** `bank_bill_lines` enforces `line_total_cents = quantity * unit_amount_cents` via a SQLite `CHECK` constraint.
- **Draft-only mutability:** Once a bill leaves `draft`, triggers (`bill_lines_draft_only_*`, `bank_bills_immutable_terms`, `bank_bills_no_delete`) lock all line items, parties, amounts, due dates, and bill numbers permanently[^21].

---

## 5. Merchant Payment Gateway & Automated Billing (`0017`)

Built directly on top of the transaction core, Migration `0017` adds a Stripe-class merchant platform tailored to the Joe Universe economy.

### Gateway Policy Defaults (`gateway_config`)

| Parameter | Default | Description |
| :--- | :---: | :--- |
| `defaultSessionTtlSeconds` | `1800` (30m) | Checkout expiry window (`min: 300`, `max: 86400`) |
| `manualCaptureMaxSeconds` | `604800` (7d) | Max hold duration for manual-capture checkouts (`1h..30d`) |
| `dunningScheduleSeconds` | `[86400, 259200, 604800]` | Retry delays (1d, 3d, 7d) for past-due subscriptions[^22] |
| `dunningExhaustedAction` | `'paused'` | Action after final failed retry (`'paused'` or `'cancelled'`) |
| `webhookMaxAttempts` | `6` | Delivery attempts before entering `dead_letter` |
| `webhookTimeoutMs` | `5000` | Per-attempt outbound HTTP timeout (`1000..15000` ms) |
| `webhookBackoffSeconds` | `[60, 300, 900, 3600, 21600, 86400]` | Exponential retry backoff (1m → 24h) |
| `allowManualCapture` | `true` | Enables auth-then-capture holds |
| `allowEmbeddedCheckout` | `true` | Enables `/embed/checkout/:id` iframe mode |
| `allowUsageMandates` | `true` | Enables metered/usage-based billing mandates |

### Checkout Sessions

Merchants create idempotent checkout sessions in three modes:

1. **`payment`** — One-time payment (`amount_cents` required).
2. **`setup`** — Standalone mandate authorization (`amount_cents` must be `NULL`).
3. **`payment_with_mandate`** — Charges an initial amount and saves a reusable billing mandate simultaneously.

Checkout supports **`automatic`** capture (immediate transfer on authorization) or **`manual`** capture (places a `transfer_hold` up to `capture_expires_at` until the merchant calls `/capture` or `/cancel`). Embedded checkouts at `/embed/checkout/:id` validate the requesting origin against the merchant's `allowed_embed_origins_json` and emit a strict per-merchant `Content-Security-Policy` header with `frame-ancestors <origin>`[^23]. Public read-only previews require a SHA-256-hashed client token (`x-checkout-client-token` or `?ct=`)[^24].

### Mandates & Subscriptions

- **`fixed_recurring` mandates:** Authorize fixed-amount charges on a set day interval (`1..366` days).
- **`usage_based` mandates:** Authorize variable charges bounded by `max_charge_cents` per charge and optional `period_cap_cents` over `period_days`.
- **Terminal revocation:** Database trigger `gateway_mandate_revoked_terminal` guarantees a `revoked` mandate can never be reactivated[^25].
- **Subscriptions (`JBS-...`):** JoeBank tracks periods (`current_period_start`, `current_period_end`), `cancel_at_period_end`, automatic billing charges (`gateway_mandate_charges`), and dunning retries.

### Signed Webhooks & SSRF Protection

Outbound merchant webhooks (`gateway_webhook_endpoints` & `gateway_webhook_deliveries`) enforce:

- **HTTPS-only** in non-local environments, rejecting loopback (`127.0.0.1`, `::1`, `localhost`, `.local`) and RFC 1918 / link-local IP ranges (`10.*`, `192.168.*`, `172.16–31.*`, `169.254.*`) with `SSRF_REJECTED`[^26].
- **HMAC-SHA256 signing:** Header format `t=<unix_timestamp>,v1=<hex_hmac>` over `${timestamp}.${rawBody}`, verified in constant time with a default 300-second replay window[^27].
- **Idempotent delivery & replay:** `UNIQUE (endpoint_id, event_id)` prevents duplicate events; operators can manually replay deliveries via `POST /webhook-deliveries/:id/replay`.

---

## 6. Monetary Policy, Rates, Deposits & Loans

JoeBank simulates a bounded central bank policy anchored to the **New York calendar week** (`America/New_York`):

- **Variable Joe Rate:** Quoted per **week** (not per year), bounded between **`0.300%` and `2.000%` per week**[^28].
- **Adjustment guardrails:** Authorized operators may adjust the variable rate at most **twice per New York week**, with each adjustment moving between **`0.005` and `0.200` percentage points**. Every move is attributed, audited, and recorded in `economy_rate_history`.
- **Fixed-term deposit catalog:** Fixed accepted rates remain immune to later variable-rate moves:

| Term | Fixed Weekly Rate | Basis (PPM) |
| :--- | :---: | :---: |
| 2 weeks | `1.000%` | `10000` |
| 4 weeks | `1.500%` | `15000` |
| 8 weeks | `2.250%` | `22500` |

- **Bank reserve & lending pools:** Baseline local reserve begins at `J$100,000` (warning threshold `< J$90,000`). The `v1.0.1-beta` release configuration introduces a `J$500,000` reviewed capital target and separate `J$20,000` / `J$30,000` lending pools, with a 24-hour grace period and a single capped late fee on loans[^29].

---

## 7. Companies, Payroll, Taxes & Receiving Directory

Private companies can be formed in **My Company** (`/company`) without going public, while public offerings retain company identity, obligations, and the exact `J$1,000` capital lock:

- **Receiving directory:** Publicly searchable by company name, `@handle`, `JBC-` number, or `JBB-` bank number. Fixed-price payment links (`/v1/payment-links/:hex32`, `/pay/:id`) expose terms and expiry without moving money until explicitly confirmed.
- **Employee payroll:** Employee rosters with individual weekly wages, explicit employee consent, company-funded automatic payouts, and overdue recovery. Owning shares alone never earns wages[^30].
- **Taxes & redistribution:** All tax receipts, tax refunds, service refunds, opening grants (once-only `J$10,000`), and funded redistributions are tracked on New York calendar-week buckets. Unpaid assessments are never counted as cash received.
- **Governance & rules:** `/rules` exposes the public JUTL V2 draft, sanction catalog, and policy-design summaries without requiring sign-in.

---

## 8. Identity, Authentication & API Surfaces

JoeBank separates authentication into three strictly isolated surfaces:

| Surface | Route Prefix | Auth Mechanism | Notes |
| :--- | :--- | :--- | :--- |
| **Native Session API** | `/v1/*` | `__Host-joebank_session` cookie (or local `joebank_session`) | Exact `Origin` + `X-CSRF-Token` + `Idempotency-Key` required on mutations[^31] |
| **JoeAuth Delegated API** | `/v1/delegated/*`, `/v2/*` | `Bearer <delegated+jwt>` (live introspection) | Requires member consent + native company grant for company writes[^8] |
| **Core & Gateway Service API** | `/v2/core/*`, `/v2/gateway/*` | `Bearer jbk_...` (SHA-256 hashed in DB) | Owner-scoped, account-allowlisted, per-transfer & daily budget capped[^32] |

### Service Credential Scopes (`CORE_SCOPES`)

| Domain | Scopes |
| :--- | :--- |
| **Config** | `core:config:read`, `core:config:write` |
| **Accounts** | `core:accounts:read`, `core:accounts:write` |
| **Transfers & Refunds** | `core:transfers:read`, `core:transfers:write`, `core:refunds:write` |
| **Bills** | `core:bills:read`, `core:bills:write` |
| **Credentials & Events** | `core:credentials:manage`, `core:events:read` |
| **Gateway Checkout** | `gateway:checkout:read`, `gateway:checkout:write` |
| **Gateway Mandates & Subs** | `gateway:mandates:read`, `gateway:mandates:charge`, `gateway:subscriptions:manage` |
| **Gateway Webhooks** | `gateway:webhooks:manage` |

---

## 9. Member Web App Routes

The frontend SPA serves 12 primary destinations alongside specialized public/embedded routes:

| Title | Path | Purpose |
| :--- | :--- | :--- |
| Account Balance | `/account` | Posted, held, disposable balances, and activity |
| Transaction | `/transactions` | Transfers, wires, clearing status, and bank payments |
| Company payment | `/pay` (and `/pay/:id`) | Searchable receiving directory & fixed-price link checkout |
| My Company | `/company` | Private/public company workspace, payroll, API keys, gateway portal |
| Subscriptions & Billing | `/subscriptions` | Active mandates, renewals, and cancellation controls |
| Notices & Agreements | `/cases` | Governance notices, decisions, and bilateral agreements |
| Tax Bills | `/tax-bills` | Assessments, statements, and payment history |
| Assistance | `/assistance` | Redistribution & assistance programs |
| Interest Rate | `/rates` | Current weekly Joe Rate & applied history |
| Deposits | `/deposits` | Demand/fixed deposit catalog & contracts |
| Loans | `/loans` | Applications, offers, repayment schedules, and late fees |
| Inbox | `/inbox` | Pending inbound wires awaiting Receive/Decline |

Additional utility routes include `/rules` (public rulebook reader), `/embed/checkout/:id` (origin-locked embedded gateway checkout), `/v1/capabilities` (live feature/migration flags), `/v1/openapi.json`, and `/v2/openapi.json`.

---

## 10. Database Migration Timeline

JoeBank's D1 schema evolved additively across 18 migrations, preserving historical ledger rows at every step[^33]:

| # | Migration | Milestone |
| :--- | :--- | :--- |
| `0001` | `0001_banking_foundation.sql` | Customers, sessions, accounts, holds, append-only ledger, wires |
| `0002` | `0002_exchange_integration.sql` | JOESE `exchange_holds` and settlement bridge |
| `0003` | `0003_economy.sql` | Core economy runtime, policies, rate history, outbox |
| `0004` | `0004_stage3_recovery.sql` | Recovery, idempotency, and audit refinements |
| `0005` | `0005_company_commitments.sql` | Protected company refund/obligation commitments |
| `0006` | `0006_blueprint_v2.sql` | Work, contracts, acquisitions, fiscal budgets, notices |
| `0007` | `0007_decision_scope.sql` | Scoped financial decisions and appeal deadlines |
| `0008` | `0008_private_companies_receiving.sql` | Private companies, `receiving_directory`, payment links |
| `0009` | `0009_delegated_payment_requests.sql` | JoeAuth delegated payment requests |
| `0010` | `0010_staff_personal_membership.sql` | Linked personal banking accounts for staff |
| `0011` | `0011_v101_foundations.sql` | Address-book contacts & v1.0.1 foundation tables |
| `0012` | `0012_v101_programs.sql` | Loans, funded deposits, and reserve capital programs |
| `0013` | `0013_v101_admission.sql` | Private-to-public company admission & capital lock |
| `0014` | `0014_v101_app_access.sql` | Scoped native app grants & external company spending |
| `0015` | `0015_stage4_company_payroll.sql` | Employee rosters, consent, and weekly payroll |
| `0016` | `0016_transaction_system_reform.sql` | Multi-account registry, `bank_transfers`, `bank_bills`, `transfer_holds` |
| `0017` | `0017_payment_gateway.sql` | Checkout sessions, mandates, subscriptions, webhooks |
| `0018` | `0018_company_wire_auto_confirm.sql` | Configurable auto-confirm window for company wires |

---

## Footnotes & Technical Annotations

[^1]: Every monetary amount in JoeBank—across D1 columns, API payloads, fees, limits, and webhook events—is stored and transmitted as **integer cents** (`100` cents = `J$1.00`) to eliminate floating-point rounding drift. Individual transfer and hold checks cap single amounts at `1_000_000_000_000` cents (`J$10 billion`).
[^2]: "Rebuildable balances" means `bank_accounts.posted_cents` can always be cross-checked against the sum of immutable `ledger_lines` via `GET /v1/console/reconciliation` and `GET /v1/core/reconciliation` (admin-only).
[^3]: Prefix semantics make every ID self-identifying in logs, receipts, and support tickets: `P` = personal, `C` = company, `B` = bank, `T` = transfer, `I` = invoice/bill, `M` = mandate, `S` = subscription. All numeric suffixes are zero-padded to 10 digits.
[^4]: Migration `0016` is strictly additive: it leaves legacy `bank_accounts`, `fund_holds`, `exchange_holds`, `ledger_transactions`, and `ledger_lines` completely intact while layering the unified transaction engine on top.
[^5]: The gateway is intentionally **decoupled** from `bank_accounts`: checkout authorizations, captures, and subscription charges all execute as first-class `bank_transfers` with full auditability, idempotency, and refund support.
[^6]: Fiscal periods and rate-change quotas use the **`America/New_York`** calendar week, ensuring consistent rollover boundaries across JoeBank and JOESE regardless of server UTC offset.
[^7]: Because JOESE reserves liquid cash through JoeBank's `exchange_holds` rather than keeping a separate cash balance, a member can never spend the same `J$` simultaneously in the stock market and in a bank transfer.
[^8]: The global JoeAuth administrator role deliberately grants **no** JoeBank role. Banking privileges require an explicit linked `bank_customers` record (matched by immutable JoeAuth `sub`, never by email address).
[^9]: Held cash is **already included** in `posted_cents`. Summing `posted_cents + held_cents` would double-count reserved money.
[^10]: In member-facing UI copy, `available_cents` is labeled **Disposable** (or **Disposable cash**), representing funds ready for immediate new commitments.
[^11]: Pending inbound transfers appear as `pending_in_cents` for transparency and cash-flow forecasting, but cannot back outgoing wires, trades, or mandate charges until settlement posts to the ledger.
[^12]: During `0016` backfill, company operating accounts **reused** their existing `JBC-` receiving-directory numbers and the reserve account reused its `JBB-` number, advancing sequences past the maximum backfilled value to guarantee zero collisions.
[^13]: Partial unique index `one_primary_account_per_owner` prevents two primary accounts for the same owner while permitting any number of secondary `savings`, `payroll`, or `escrow` accounts.
[^14]: These five checks are enforced directly inside the `account_registry_validate_update` SQLite `BEFORE UPDATE` trigger, so even a buggy code path or ad-hoc SQL statement cannot orphan funds or in-flight transfers.
[^15]: In the classic wire model (`/v1/wires`), an outgoing transfer reserves cash via `fund_holds` until the named recipient clicks **Receive** or **Decline** in `/inbox` (or the sender cancels). There is intentionally no pull-payment/debit-request feature on `/v1/wires`—recurring/pull billing lives exclusively in the explicit consent-gated Payment Gateway.
[^16]: When `refundInsufficientFundsMode` is `'commitment'`, an unfunded company refund is recorded as a protected obligation (`Committed company cash`) that reduces **Available company spending** (floored at zero) without overdrawing posted cash.
[^17]: The `transfer_hold_validate` trigger checks `a.available_cents - NEW.amount_cents < MIN(a.posted_cents, SUM(COALESCE(r.amount_cents, a.posted_cents)))`, honoring appeal deadlines (`d.appeal_deadline <= NEW.created_at`) and active windows (`starts_at` / `expires_at`) atomically.
[^18]: Company-initiated outbound wires auto-confirm after `company_wire_auto_confirm_seconds` (default `86400s` = 24 hours) when enabled, preventing legitimate B2B payouts from stalling indefinitely in a recipient's inbox.
[^19]: Idempotency keys are scoped by `(initiator_type, initiator_id, idempotency_key)` and validated as `8..128` URL-safe characters. Replaying a key returns the original transfer (`200 OK` instead of `201 Created`) without moving money twice.
[^20]: Because refund chains are constrained to `p.parent_transfer_id IS NULL`, you cannot refund a refund—preventing recursive reversal loops in the ledger.
[^21]: Making `bank_bills` immutable after leaving `draft` ensures that a payer's approved obligation always matches the exact line items and total shown at issuance time.
[^22]: Dunning retries fire automatically during scheduled sweeps (`gateway_subscriptions` index `gateway_subs_due` covers `(status, next_charge_at, next_retry_at)`), keeping D1 read load tightly bounded.
[^23]: Embedded checkout rejects missing or unlisted `origin` / `referer` headers with `403` before returning HTML, preventing clickjacking across untrusted third-party sites.
[^24]: Raw checkout client tokens are never persisted in D1; only `client_token_hash` (SHA-256) is stored.
[^25]: Once a payer revokes a mandate, `gateway_mandate_revoked_terminal` aborts any attempt to move its status away from `'revoked'`. Resuming billing requires a brand-new checkout authorization with explicit consent.
[^26]: Local HTTP and loopback hosts are permitted *only* when the Worker runs in an isolated local environment (`isLocalEnv`). Production deployments enforce strict HTTPS and SSRF blocking.
[^27]: Signature verification compares HMAC digests using a constant-time XOR loop (`diff |= a ^ b`) to avoid timing side channels.
[^28]: JoeBank's weekly rate is **not** an APR. A `1.000%` weekly Joe Rate compounds very differently from `1.000%` per year—a distinction highlighted prominently in `statisticHelp` across the UI.
[^29]: Operators should treat `J$90,000` reserve as a warning threshold in the default local configuration; member cash and locked company founding capital are strictly segregated from the bank's own reserve.
[^30]: Company net revenue, lifetime gross revenue, refunds, and employee payments are reported separately from **Locked founding capital**. Neither founders nor shareholders can withdraw founding capital through share sales.
[^31]: Mutating `/v1/*` requests fail closed with `403 ORIGIN_REJECTED` if `Origin !== env.APP_ORIGIN`. Rate limits run per principal (e.g., `10/window` for recipient lookup, `20/window` for wires, `120/window` for `/v1/core` & `/v2/core`).
[^32]: Service credentials are generated with 24 random bytes, prefixed `jbk_`, hashed with SHA-256 prior to storage, and can carry `allowed_account_ids_json`, `max_transfer_cents`, `daily_budget_cents`, and optional `expires_at`.
[^33]: Always run migrations in order without re-seeding an upgraded database. Use `GET /v1/capabilities` to inspect which schema milestones (`transactionCore`, `paymentGateway`, `weeklyPayroll`, `apiV2`, `contacts`) are actually installed and active—migrations alone never silently activate policy.
