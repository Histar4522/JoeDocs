---
title: "Authentication & Scopes"
description: "Authenticate server-to-server calls with self-maintained JoeBank company API tokens, scopes, budgets, and idempotency keys."
---

Company integrations use **self-maintained JoeBank API tokens** (`jbk_live_...`). You do **not** need JoeAuth delegation for company API access.

## Creating a Token

1. Open **My Company → Company API tokens** in JoeBank.
2. Enter a descriptive token name and select only the scopes your app needs.
3. For spending scopes, set a **Maximum single payment** and **Daily budget** (resetting on the New York calendar day).
4. Set an expiration in days (`1`–`365`) or check **Permanent (never expires)**.
5. Copy the generated token immediately—it is shown only once and stored hashed.

## Sending Authenticated Requests

Pass the token in the `Authorization` header from your **server-side backend only**:

```bash
curl https://bank.joe-univer.se/v2/token/info \
  -H "Authorization: Bearer jbk_live_your_token_here"
```

> **Security Rule:** Never expose `jbk_live_...` tokens in browsers, mobile apps, client bundles, URLs, or logs.

Tokens stop working immediately when revoked, rotated, expired, or if the issuing manager loses company access.

## Token Introspection

Call `GET /v2/token/info` to check the active token's scopes, remaining daily budget, expiry (`null` if permanent), and usage count:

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

## Available Scopes

### Transaction Core Scopes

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

### Payment Gateway Scopes

| Scope | Allows |
| :--- | :--- |
| `gateway:checkout:read` | Inspect checkout sessions |
| `gateway:checkout:write` | Create, capture, and cancel checkout sessions |
| `gateway:mandates:read` | List and inspect customer billing mandates |
| `gateway:mandates:charge` | Execute off-session charges against active mandates |
| `gateway:subscriptions:manage` | Create, list, and cancel managed subscriptions |
| `gateway:webhooks:manage` | Manage webhook endpoints, delivery logs, and replays |

### Company Convenience Scopes

| Scope | Allows |
| :--- | :--- |
| `bank:company:profile:read` | Read company profile (`/v2/companies/:id`) |
| `bank:company:profile:write` | Update public company description |
| `bank:company:accounts:read` | Read company spending balance |
| `bank:company:transactions:read` | Read company ledger history and transfers |
| `bank:company:pay` | Send company transfers and full refunds |
| `bank:company:products:manage` | Manage fixed products and checkouts |
| `bank:company:subscriptions:manage` | Manage consented company subscriptions |
| `bank:company:events:read` | Read company outbox events |

## Idempotency

All mutating money endpoints require an `Idempotency-Key` header matching `^[A-Za-z0-9_-]{8,128}$`.

```http
Idempotency-Key: order-42-attempt-1
```

- **Same key + same payload:** Replays the original response (`200 OK`) with no duplicate charge or transfer.
- **Same key + different payload:** Returns `409 IDEMPOTENCY_CONFLICT`.
