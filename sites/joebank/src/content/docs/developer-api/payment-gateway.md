---
title: "Payment Gateway & Billing"
description: "Accept one-time payments with hosted or embedded checkout, authorize recurring billing mandates, and manage subscriptions via /v2/gateway/*."
---

Use `/v2/gateway/*` to delegate payment authorization, consent capture, and recurring billing to JoeBank's trusted UI.

## 1. Merchant Profile Setup

Configure your settlement account and allowed redirect/embed origins before creating checkout sessions:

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

---

## 2. Checkout Sessions

| Method | Path | Scope | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/v2/gateway/checkout-sessions` | `gateway:checkout:write` | Create a checkout session (`Idempotency-Key` required) |
| `GET` | `/v2/gateway/checkout-sessions?companyId=...` | `gateway:checkout:read` | List sessions for your company |
| `GET` | `/v2/gateway/checkout-sessions/:id` | `gateway:checkout:read` | Read authoritative session status |
| `POST` | `/v2/gateway/checkout-sessions/:id/capture` | `gateway:checkout:write` | Capture an `awaiting_capture` hold (`Idempotency-Key` required) |
| `POST` | `/v2/gateway/checkout-sessions/:id/cancel` | `gateway:checkout:write` | Cancel an `open` or `awaiting_capture` session |

### Session & Capture Modes

- **`mode: "payment"`** — One-time payment.
- **`mode: "setup"`** — Standalone billing mandate authorization (no charge).
- **`mode: "payment_with_mandate"`** — Initial payment plus recurring authorization.
- **`captureMode: "automatic"`** (default) — Immediately initiates the transfer on authorization.
- **`captureMode: "manual"`** — Places an authorization hold (`awaiting_capture`) until you call `/capture` or the hold expires.

### Creating a Checkout Session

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

### Hosted vs. Embedded Checkout

- **Hosted checkout (recommended):** Redirect the browser to `checkoutUrl`. After authorization or decline, JoeBank redirects back to `returnUrl` or `cancelUrl` with `?session_id=...&status=...`.
- **Embedded checkout:** Load `embedUrl` inside an `<iframe>` on an origin listed in `allowedEmbedOrigins` (append `&origin=https://shop.example.com` if needed). Clicking authorize opens a first-party JoeBank popup and posts `{ type: "joebank:checkout", sessionId, status }` back via `postMessage`.
- **Client-safe preview:** `GET /v1/gateway/public/checkout-sessions/:id?ct=cs_client_...` is safe to call from a browser using the read-only `clientToken`.

> **Always Verify Server-Side:** Redirect query parameters and `postMessage` events are advisory only. Fulfill orders only after receiving a signed webhook or checking `GET /v2/gateway/checkout-sessions/:id` from your backend.

---

## 3. Billing Mandates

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

Charges that exceed `maxChargeCents`, `periodCapCents`, or the customer's available balance are rejected immediately and recorded as failed. Customers can pause, resume, or revoke mandates at any time in **Subscriptions & Billing**.

---

## 4. Managed Subscriptions

Let JoeBank handle recurring billing schedules, invoice creation, and failed-payment retries automatically:

| Method | Path | Scope | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/v2/gateway/subscriptions` | `gateway:subscriptions:manage` | Start a recurring schedule linked to an active `mandateId` |
| `GET` | `/v2/gateway/subscriptions?companyId=...` | `gateway:subscriptions:manage` | List company subscriptions |
| `POST` | `/v2/gateway/subscriptions/:id/cancel` | `gateway:subscriptions:manage` | Cancel future billing cycles |
