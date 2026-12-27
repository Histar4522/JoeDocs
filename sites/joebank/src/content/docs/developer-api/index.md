---
title: "Developer API Overview"
description: "Integrate your app, storefront, or backend service with JoeBank to accept payments, manage accounts, issue bills, and receive signed webhooks."
---

Integrate your application, storefront, or backend service with **JoeBank** without ever handling a user's JoeBank credentials.

> **Simulation Notice:** JoeBank is a closed simulation. All amounts use integer **Joellar cents (`amountCents`)**, where `100` = `J$1.00`. `J$` has no real-world monetary value.

## Base URLs

| Environment | Base URL |
| :--- | :--- |
| **Production** | `https://bank.joe-univer.se` |
| **Local dev** | `http://127.0.0.1:8788` (API Worker) / `http://127.0.0.1:4180` (Web UI) |

## Response Format

Every JSON endpoint returns a consistent envelope:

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

## Resource Identifiers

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

## What to Read Next

- **[Authentication & Scopes](authentication/)** — Create self-maintained `jbk_live_...` tokens, inspect budgets, configure scopes, and send idempotent requests.
- **[Transaction Core API](core-api/)** — Manage company accounts, send delayed or instant transfers, issue refunds, and create itemized bills.
- **[Payment Gateway & Billing](payment-gateway/)** — Run hosted or embedded checkout, hold/capture funds, create billing mandates, and automate subscriptions.
- **[Webhooks & Verification](webhooks/)** — Subscribe to lifecycle events, verify HMAC-SHA256 signatures, and replay failed deliveries.
- **[Company API & Error Codes](company-and-errors/)** — Use `/v2/companies/:companyId/*` convenience endpoints and look up error codes.
