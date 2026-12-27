---
title: "Developer API Guide"
description: "Integrate your app, storefront, or backend service with JoeBank using self-maintained company API tokens, transfers, billing, hosted checkout, mandates, and signed webhooks."
---

Integrate your application, storefront, or backend service with **JoeBank** to accept one-time payments, run recurring billing, issue invoices, send programmatic transfers, and issue refunds—without ever handling a user's JoeBank credentials.

> **Simulation Notice:** JoeBank is a closed simulation. All amounts use **Joellar cents (`amountCents`)**, where `100` = `J$1.00`. `J$` has no real-world monetary value.

---

## Quick Reference

### Base URLs

| Environment | Base URL |
| :--- | :--- |
| **Production** | `https://bank.joe-univer.se` |
| **Local dev** | `http://127.0.0.1:8788` (API Worker) / `http://127.0.0.1:4180` (Web UI) |

### Response Envelope

Every JSON response uses a consistent envelope:

```json
// Success (2xx)
{ "data": { ... } }

// Error (4xx / 5xx)
{
  "error": {
    "code": "INSUFFICIENT_FUNDS",
    "message": "Available balance does not cover this transfer and fees.",
    "request_id": "5b1f0c4a-..."
  }
}
```

### Resource Identifiers

| Prefix | Resource | Example |
| :--- | :--- | :--- |
| `JBP-` | Personal member account number | `JBP-0000000001` |
| `JBC-` | Company account number | `JBC-0000000002` |
| `JBB-` | JoeBank system receiving account | `JBB-0000000001` |
| `JBT-` | Transfer / transaction number | `JBT-0000000042` |
| `JBI-` | Bill / invoice number | `JBI-0000000015` |
| `JBM-` | Billing mandate number | `JBM-0000000007` |
| `JBS-` | Subscription number | `JBS-0000000003` |
| `cs_` | Checkout session ID | `cs_8f3a...` |
| `jbk_live_` | Company API token | `jbk_live_...` |
| `whsec_` | Webhook signing secret | `whsec_...` |

---

## Authentication

Company integrations use **self-maintained JoeBank API tokens** (`jbk_live_...`). You do **not** need JoeAuth delegation for company API access.

1. Open **My Company → Company API tokens** in JoeBank.
2. Enter a token name and select only the scopes your app needs.
3. If granting spending scopes, set a **Maximum single payment** and **Daily budget** (resetting on the New York calendar day).
4. Choose an expiration in days (`1`–`365`) or check **Permanent (never expires)**.
5. Copy the generated `jbk_live_...` token immediately—it is shown only once and stored hashed.

Send the token in the `Authorization` header from your **server-side backend only**:

```bash
curl https://bank.joe-univer.se/v2/token/info \
  -H "Authorization: Bearer jbk_live_your_token_here"
```

> **Security Rule:** Never expose `jbk_live_...` tokens in browsers, mobile apps, client bundles, URLs, or logs. Tokens stop working immediately when revoked, rotated, expired, or if the issuing manager loses company access.

### Token Introspection

`GET /v2/token/info` returns the active token's owner, scopes, remaining daily budget, expiry (`null` if permanent), and usage count:

```json
{
  "data": {
    "id": "cred_...",
    "name": "Joe Shop Backend",
    "keyPrefix": "jbk_live_a1b2c3d",
    "ownerType": "company",
    "ownerId": "comp-joeshop",
    "allowedAccountIds": null,
    "scopes": ["gateway:checkout:write", "gateway:checkout:read"],
    "maxTransferCents": 10000,
    "dailyBudgetCents": 50000,
    "dailySpentCents": 2500,
    "dailyRemainingCents": 47500,
    "state": "active",
    "expiresAt": null,
    "usageCount": 14,
    "lastUsedAt": 1766820000
  }
}
```

### Scopes

| Scope | Allows |
| :--- | :--- |
| `core:accounts:read` | List, read, and resolve accounts |
| `core:accounts:write` | Create, rename, freeze, or close company accounts |
| `core:transfers:read` | List and inspect transfers |
| `core:transfers:write` | Initiate and cancel outbound transfers |
| `core:refunds:write` | Issue full or partial refunds on settled inbound transfers |
| `core:bills:read` | List and inspect bills/invoices |
| `core:bills:write` | Create, issue, pay, and cancel bills |
| `core:events:read` | Read scoped transfer and bill lifecycle events |
| `gateway:checkout:read` | Inspect checkout sessions |
| `gateway:checkout:write` | Create, capture, and cancel checkout sessions |
| `gateway:mandates:read` | List and inspect customer billing mandates |
| `gateway:mandates:charge` | Execute off-session charges against active mandates |
| `gateway:subscriptions:manage` | Create, list, and cancel managed subscriptions |
| `gateway:webhooks:manage` | Manage webhook endpoints, delivery logs, and replays |
| `bank:company:profile:read` | Read company profile (`/v2/companies/:id`) |
| `bank:company:profile:write` | Update public company description |
| `bank:company:accounts:read` | Read company spending balance |
| `bank:company:transactions:read` | Read company ledger history and transfers |
| `bank:company:pay` | Send company transfers and full refunds |
| `bank:company:products:manage` | Manage fixed products and checkouts |
| `bank:company:subscriptions:manage` | Manage consented company subscriptions |
| `bank:company:events:read` | Read company outbox events |

---

## Idempotency

All mutating money endpoints require an `Idempotency-Key` header matching `^[A-Za-z0-9_-]{8,128}$`.

- Retrying a request with the **same key and payload** safely replays the original response (`200 OK`) without creating a duplicate charge, transfer, or session.
- Reusing a key with a **different payload** returns `409 IDEMPOTENCY_CONFLICT`.

```http
Idempotency-Key: order-42-attempt-1
```

---

## Transaction Core API (`/v2/core/*`)

Use the Transaction Core API to manage multiple company accounts, send transfers, handle refunds, and issue bills.

### Accounts

| Method | Path | Scope | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/v2/core/accounts` | `core:accounts:read` | List accessible accounts and balances |
| `POST` | `/v2/core/accounts` | `core:accounts:write` | Open a new sub-account (`operating`, `savings`, `reserve`, `payroll`, `escrow`) |
| `GET` | `/v2/core/accounts/resolve?accountNumber=JBC-...` | `core:accounts:read` | Public lookup of account owner name, type, and status (no balances) |
| `GET` | `/v2/core/accounts/:accountNumber` | `core:accounts:read` | Read a single account's balances and status |
| `PATCH` | `/v2/core/accounts/:accountNumber` | `core:accounts:write` | Rename (`label`) or update `status` (`active`, `frozen`, `closed`) |

**Balance fields returned on every account:**

- `postedCents` — Fully settled balance in the ledger.
- `heldCents` — Reserved by active outbound holds and pending transfers.
- `pendingInCents` — Inbound transfers currently pending/clearing (not yet spendable).
- `availableCents` — Spendable balance (`postedCents - heldCents`).

### Transfers & Delayed Settlement

| Method | Path | Scope | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/v2/core/transfers` | `core:transfers:write` | Initiate a transfer (`Idempotency-Key` required) |
| `GET` | `/v2/core/transfers` | `core:transfers:read` | List transfers (`?accountNumber=&status=&direction=&limit=`) |
| `GET` | `/v2/core/transfers/:txNumber` | `core:transfers:read` | Fetch a transfer by `JBT-...` number |
| `POST` | `/v2/core/transfers/:txNumber/cancel` | `core:transfers:write` | Cancel a `pending` outgoing transfer or void a `pending` incoming one |
| `POST` | `/v2/core/transfers/:txNumber/refund` | `core:refunds:write` | Receiver-initiated full or partial refund (`Idempotency-Key` required) |

**Create a transfer:**

```bash
curl -X POST https://bank.joe-univer.se/v2/core/transfers \
  -H "Authorization: Bearer jbk_live_..." \
  -H "Idempotency-Key: payout-order-1001" \
  -H "Content-Type: application/json" \
  -d '{
    "sourceAccountNumber": "JBC-0000000002",
    "destinationAccountNumber": "JBP-0000000001",
    "amountCents": 15000,
    "memo": "Partner payout #1001",
    "externalReference": "PAYOUT-1001",
    "metadata": { "orderId": "1001" },
    "settlementMode": "standard"
  }'
```

**Transfer states:**

- `pending` — Funds are held from the sender's `availableCents`; visible in the receiver's `pendingInCents`.
- `clearing` — Picked up for settlement.
- `settled` — Permanently posted to the ledger.
- `cancelled` — Cancelled by sender or voided by receiver before clearing; hold released.
- `failed` — Settlement failed (e.g., destination account closed); hold released.
- `partially_refunded` — One or more partial refunds have settled; remaining amount is still refundable.
- `reversed` — Fully refunded.

**Settlement timing:**

- Own-account transfers (`internal_transfer`) settle immediately when enabled by bank policy.
- Company outbound wires without an explicit `settlementMode` use JoeBank's configurable company auto-confirmation window.
- Pass `"settlementMode": "instant"` for immediate settlement (if permitted by policy) or `"settlementMode": "scheduled"` with a future Unix timestamp `settleAt`.

**Issue a partial or full refund (receiver only):**

```bash
curl -X POST https://bank.joe-univer.se/v2/core/transfers/JBT-0000000042/refund \
  -H "Authorization: Bearer jbk_live_..." \
  -H "Idempotency-Key: refund-order-1001-a" \
  -H "Content-Type: application/json" \
  -d '{
    "amountCents": 5000,
    "reason": "Partial return"
  }'
```

Omit `amountCents` to refund the full remaining balance. Refunds always post as linked counter-entries—original transactions are never deleted or overwritten.

### Bills & Invoices

| Method | Path | Scope | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/v2/core/bills` | `core:bills:write` | Create a draft (or immediately issued with `"issue": true`) bill |
| `GET` | `/v2/core/bills` | `core:bills:read` | List bills (`?role=issued|received&status=&limit=`) |
| `GET` | `/v2/core/bills/:billNumber` | `core:bills:read` | Fetch a bill and its line items |
| `POST` | `/v2/core/bills/:billNumber/issue` | `core:bills:write` | Issue a `draft` bill (`draft` → `open`) |
| `POST` | `/v2/core/bills/:billNumber/pay` | `core:bills:write` | Pay an `open` or `overdue` bill (`Idempotency-Key` required) |
| `POST` | `/v2/core/bills/:billNumber/cancel` | `core:bills:write` | Cancel a `draft`, `open`, or `overdue` bill |

```bash
curl -X POST https://bank.joe-univer.se/v2/core/bills \
  -H "Authorization: Bearer jbk_live_..." \
  -H "Content-Type: application/json" \
  -d '{
    "issuerAccountNumber": "JBC-0000000002",
    "recipientAccountNumber": "JBP-0000000001",
    "title": "Invoice #204",
    "dueAt": 1767500000,
    "issue": true,
    "lines": [
      { "description": "Coffee Beans", "quantity": 2, "unitAmountCents": 1500 },
      { "description": "Ceramic Mug", "quantity": 1, "unitAmountCents": 1000 }
    ]
  }'
```

**Bill states:** `draft` → `open` → (`overdue` if past `dueAt`) → `payment_pending` (when paid via delayed transfer) → `paid` (once settled), or `cancelled`.

### Events Feed

`GET /v2/core/events?kind=&limit=50` (scope `core:events:read`) returns scoped `transfer.*` and `bill.*` events for your company's accounts.

---

## Payment Gateway & Automated Billing (`/v2/gateway/*`)

Use the Payment Gateway to collect payments from customers through a trusted, JoeBank-controlled checkout UI, set up recurring billing mandates, and receive signed webhooks.

### 1. Configure Your Merchant Profile

Register your allowed redirect and embed origins before creating checkout sessions:

`PUT /v2/gateway/merchants/:companyId`

```json
{
  "displayName": "Joe Shop",
  "supportUrl": "https://shop.example.com/support",
  "defaultSettlementAccountNumber": "JBC-0000000002",
  "allowedRedirectOrigins": ["https://shop.example.com"],
  "allowedEmbedOrigins": ["https://shop.example.com"]
}
```

### 2. Checkout Sessions (One-Time & Setup)

| Method | Path | Scope | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/v2/gateway/checkout-sessions` | `gateway:checkout:write` | Create a checkout session (`Idempotency-Key` required) |
| `GET` | `/v2/gateway/checkout-sessions?companyId=...` | `gateway:checkout:read` | List sessions for your company |
| `GET` | `/v2/gateway/checkout-sessions/:id` | `gateway:checkout:read` | Check authoritative session status |
| `POST` | `/v2/gateway/checkout-sessions/:id/capture` | `gateway:checkout:write` | Capture an `awaiting_capture` authorization (`Idempotency-Key` required) |
| `POST` | `/v2/gateway/checkout-sessions/:id/cancel` | `gateway:checkout:write` | Cancel an `open` or `awaiting_capture` session and release any hold |

**Session modes:**
- `"payment"` — One-time payment.
- `"setup"` — Standalone mandate authorization (no charge).
- `"payment_with_mandate"` — Initial payment + recurring billing authorization.

**Capture modes:**
- `"automatic"` (default) — Immediately creates the transfer when the customer authorizes.
- `"manual"` — Places an authorization hold (`awaiting_capture`) until you call `/capture` or the hold expires.

```bash
curl -X POST https://bank.joe-univer.se/v2/gateway/checkout-sessions \
  -H "Authorization: Bearer jbk_live_..." \
  -H "Idempotency-Key: cs-order-42" \
  -H "Content-Type: application/json" \
  -d '{
    "mode": "payment",
    "amountCents": 15000,
    "title": "Coffee Bundle",
    "captureMode": "automatic",
    "settlementMode": "standard",
    "lineItems": [
      { "description": "Espresso Beans", "quantity": 3, "unitAmountCents": 5000 }
    ],
    "returnUrl": "https://shop.example.com/checkout/complete",
    "cancelUrl": "https://shop.example.com/cart"
  }'
```

**Response:**

```json
{
  "data": {
    "session": { "id": "cs_...", "status": "open", "expiresAt": 1766821800 },
    "clientToken": "cs_client_...",
    "checkoutUrl": "https://bank.joe-univer.se/checkout/cs_...?ct=cs_client_...",
    "embedUrl": "https://bank.joe-univer.se/embed/checkout/cs_...?ct=cs_client_..."
  }
}
```

- **Hosted checkout (recommended):** Redirect the customer's browser to `checkoutUrl`. After authorizing or declining, JoeBank redirects back to `returnUrl` or `cancelUrl` with `?session_id=...&status=...`.
- **Embedded checkout:** Load `embedUrl` inside an `<iframe>` on a page whose origin is listed in `allowedEmbedOrigins` (append `&origin=https://shop.example.com` if needed). Clicking authorize opens a first-party JoeBank popup and posts `{ type: "joebank:checkout", sessionId, status }` back via `postMessage`.
- **Client-side preview:** `GET /v1/gateway/public/checkout-sessions/:id?ct=cs_client_...` is safe to call from a browser using the read-only `clientToken` (never exposes balances or allows debits).

> **Always Verify Server-Side:** Treat redirect query parameters and `postMessage` payloads as advisory only. Fulfill orders only after receiving a verified webhook or checking `GET /v2/gateway/checkout-sessions/:id` from your backend.

### 3. Billing Mandates & Off-Session Charges

For `"setup"` or `"payment_with_mandate"` sessions, include `mandateTerms`:

```json
{
  "kind": "usage_based",
  "maxChargeCents": 5000,
  "periodCapCents": 20000,
  "periodDays": 30,
  "termsSummary": "Usage billing up to J$50 per charge and J$200 per 30 days"
}
```

For fixed recurring billing, use `"kind": "fixed_recurring"` with `fixedAmountCents` and `intervalDays`.

| Method | Path | Scope | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/v2/gateway/mandates?companyId=...` | `gateway:mandates:read` | List customer mandates for your company |
| `GET` | `/v2/gateway/mandates/:id` | `gateway:mandates:read` | Fetch mandate status and spending caps |
| `POST` | `/v2/gateway/mandates/:id/charges` | `gateway:mandates:charge` | Charge an active mandate off-session (`Idempotency-Key` required) |
| `POST` | `/v2/gateway/mandates/:id/revoke` | `gateway:mandates:read` | Revoke a mandate immediately |

Charges that exceed `maxChargeCents`, `periodCapCents`, or the customer's available balance are rejected immediately and recorded as failed. Customers can pause, resume, switch funding accounts, or revoke mandates at any time in **Subscriptions & Billing**.

### 4. Managed Subscriptions

Let JoeBank handle recurring billing schedules, invoice generation, and failed-payment retries automatically:

| Method | Path | Scope | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/v2/gateway/subscriptions` | `gateway:subscriptions:manage` | Start a schedule linked to an active `mandateId` |
| `GET` | `/v2/gateway/subscriptions?companyId=...` | `gateway:subscriptions:manage` | List company subscriptions |
| `POST` | `/v2/gateway/subscriptions/:id/cancel` | `gateway:subscriptions:manage` | Cancel future billing cycles |

---

## Webhooks

Register an HTTPS endpoint to receive real-time, tamper-evident notifications when payment, mandate, or subscription states change.

| Method | Path | Scope | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/v2/gateway/merchants/:companyId/webhooks` | `gateway:webhooks:manage` | Register endpoint (returns `signingSecret` once) |
| `GET` | `/v2/gateway/merchants/:companyId/webhooks` | `gateway:webhooks:manage` | List endpoints |
| `PATCH` | `/v2/gateway/webhooks/:id` | `gateway:webhooks:manage` | Enable/disable or update URL/events |
| `GET` | `/v2/gateway/merchants/:companyId/webhook-deliveries` | `gateway:webhooks:manage` | Inspect delivery attempts and HTTP statuses |
| `POST` | `/v2/gateway/webhook-deliveries/:id/replay` | `gateway:webhooks:manage` | Re-queue a failed or dead-letter delivery |

### Request Headers

- `X-JoeBank-Signature`: `t=<unix_seconds>,v1=<hmac_sha256_hex>`
- `X-JoeBank-Event`: Event kind (e.g., `checkout.completed`, `mandate.revoked`)
- `X-JoeBank-Delivery-Id`: Unique delivery ID (use for deduplication)

### Verifying Signatures (Node.js)

Compute `HMAC-SHA256` over `${timestamp}.${rawBody}` using your `whsec_...` secret, compare in constant time, and reject timestamps older than 5 minutes:

```ts
import crypto from "node:crypto";

export function verifyJoeBankWebhook(
  secret: string,
  signatureHeader: string,
  rawBody: string,
  maxAgeSeconds = 300,
): boolean {
  const parts = Object.fromEntries(
    signatureHeader.split(",").map((p) => p.split("=")),
  );
  const timestamp = Number(parts.t);
  const received = parts.v1 ?? "";
  if (!Number.isSafeInteger(timestamp) || !received) return false;
  if (Math.abs(Math.floor(Date.now() / 1000) - timestamp) > maxAgeSeconds) {
    return false;
  }

  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${timestamp}.${rawBody}`)
    .digest("hex");

  const a = Buffer.from(expected, "hex");
  const b = Buffer.from(received, "hex");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
```

### Event Types

- **Checkout:** `checkout.authorized`, `checkout.completed`, `checkout.captured`, `checkout.declined`, `checkout.expired`, `checkout.capture_expired`, `checkout.failed`, `checkout.cancelled`
- **Mandates:** `mandate.created`, `mandate.revoked`, `mandate.charge_succeeded`, `mandate.charge_failed`
- **Subscriptions:** `subscription.payment_failed`, `subscription.dunning_exhausted`, `subscription.cancelled`
- **Core:** `transfer.pending`, `transfer.settled`, `transfer.cancelled`, `transfer.failed`, `transfer.refunded`, `bill.issued`, `bill.paid`, `bill.overdue`, `bill.cancelled`

Non-2xx responses are retried automatically with exponential backoff before moving to `dead_letter`, where you can replay them manually after fixing your endpoint.

---

## Company Convenience API (`/v2/companies/:companyId/*`)

Existing company integrations using `bank:company:*` scopes authenticate with the same `Bearer jbk_live_...` token:

| Method | Path | Scope |
| :--- | :--- | :--- |
| `GET` / `PATCH` | `/v2/companies/:companyId` | `bank:company:profile:read` / `write` |
| `GET` | `/v2/companies/:companyId/accounts` | `bank:company:accounts:read` |
| `GET` | `/v2/companies/:companyId/transactions` | `bank:company:transactions:read` |
| `POST` / `GET` | `/v2/companies/:companyId/transfers` | `bank:company:pay` / `transactions:read` |
| `GET` / `POST` | `/v2/companies/:companyId/products` | `bank:company:products:manage` |
| `POST` / `GET` | `/v2/companies/:companyId/checkouts` | `bank:company:products:manage` |
| `GET` / `POST` | `/v2/companies/:companyId/subscriptions` | `bank:company:subscriptions:manage` |
| `POST` | `/v2/companies/:companyId/payments/:id/refunds` | `bank:company:pay` |
| `GET` | `/v2/companies/:companyId/events` | `bank:company:events:read` |

---

## Common Error Codes

| HTTP | Code | Meaning |
| :--- | :--- | :--- |
| `400` | `IDEMPOTENCY_REQUIRED` | Missing or malformed `Idempotency-Key` header |
| `401` | `COMPANY_TOKEN_REQUIRED` / `INVALID_CREDENTIAL` | Missing, revoked, expired, or invalid `jbk_live_...` token |
| `403` | `INSUFFICIENT_SCOPE` | Token does not include the required scope |
| `403` | `ACCOUNT_FORBIDDEN` | Token is restricted from accessing this account |
| `403` | `CREDENTIAL_BUDGET_EXCEEDED` | Amount exceeds token per-transaction or daily budget |
| `403` | `MANDATE_CAP_EXCEEDED` / `MANDATE_PERIOD_CAP_EXCEEDED` | Off-session charge exceeds customer's mandate cap |
| `403` | `ORIGIN_NOT_ALLOWED` | Redirect or embed origin is not allowlisted on the merchant profile |
| `403` | `MANAGER_AUTHORITY_LOST` | Issuing manager no longer has company access |
| `409` | `INSUFFICIENT_FUNDS` | Available balance does not cover the debit and any fees |
| `409` | `IDEMPOTENCY_CONFLICT` | Same `Idempotency-Key` reused with different parameters |
| `409` | `SESSION_EXPIRED` | Checkout session is no longer `open` |
| `409` | `MANDATE_NOT_ACTIVE` | Mandate is paused, revoked, or expired |
| `409` | `REFUND_EXCEEDS_ORIGINAL` | Refund amount exceeds remaining refundable balance |
| `429` | `RATE_LIMITED` | Too many requests—back off and retry with the same `Idempotency-Key` |
