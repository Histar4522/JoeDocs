---
title: "Transaction Core API"
description: "Manage multiple accounts, send delayed or instant transfers, issue partial or full refunds, and create itemized bills via /v2/core/*."
---

Use `/v2/core/*` to manage company accounts, move funds, issue refunds, and send invoices programmatically.

## Accounts

| Method | Path | Scope | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/v2/core/accounts` | `core:accounts:read` | List accessible accounts and balances |
| `POST` | `/v2/core/accounts` | `core:accounts:write` | Open a new sub-account (`operating`, `savings`, `reserve`, `payroll`, `escrow`) |
| `GET` | `/v2/core/accounts/resolve?accountNumber=JBC-...` | `core:accounts:read` | Public lookup of owner name, type, and status (no balances) |
| `GET` | `/v2/core/accounts/:accountNumber` | `core:accounts:read` | Read a single account's balances and status |
| `PATCH` | `/v2/core/accounts/:accountNumber` | `core:accounts:write` | Rename (`label`) or update `status` (`active`, `frozen`, `closed`) |

### Balance Fields

- **`postedCents`** — Fully settled ledger balance.
- **`heldCents`** — Reserved by active holds and pending outbound transfers.
- **`pendingInCents`** — Inbound transfers still clearing (not yet spendable).
- **`availableCents`** — Spendable balance (`postedCents - heldCents`).

---

## Transfers

| Method | Path | Scope | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/v2/core/transfers` | `core:transfers:write` | Initiate a transfer (`Idempotency-Key` required) |
| `GET` | `/v2/core/transfers` | `core:transfers:read` | List transfers (`?accountNumber=&status=&direction=&limit=`) |
| `GET` | `/v2/core/transfers/:txNumber` | `core:transfers:read` | Fetch a transfer by `JBT-...` number |
| `POST` | `/v2/core/transfers/:txNumber/cancel` | `core:transfers:write` | Cancel a pending outgoing transfer or void a pending incoming one |
| `POST` | `/v2/core/transfers/:txNumber/refund` | `core:refunds:write` | Receiver-initiated full or partial refund (`Idempotency-Key` required) |

### Creating a Transfer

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

### Settlement Timing

- **Own-account transfers** settle immediately when enabled by bank policy.
- **Company outbound wires** without an explicit `settlementMode` use JoeBank's configurable auto-confirmation delay.
- **Explicit modes:** Pass `"settlementMode": "instant"` (if allowed) or `"settlementMode": "scheduled"` with a future Unix timestamp `settleAt`.

### Transfer States

| State | Meaning |
| :--- | :--- |
| `pending` | Funds are held from the sender and visible in the receiver's `pendingInCents`. |
| `clearing` | Picked up for settlement processing. |
| `settled` | Permanently posted to the ledger. |
| `cancelled` | Cancelled or voided before clearing; hold released. |
| `failed` | Settlement failed (for example, closed account); hold released. |
| `partially_refunded` | One or more partial refunds settled; remainder still refundable. |
| `reversed` | Fully refunded. |

### Issuing Refunds (Receiver Only)

Only the receiver of a settled transfer can refund it. Refunds post as linked counter-entries—history is never deleted or overwritten.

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

Omit `amountCents` to refund the full remaining refundable balance.

---

## Bills & Invoices

| Method | Path | Scope | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/v2/core/bills` | `core:bills:write` | Create a draft bill (or issue immediately with `"issue": true`) |
| `GET` | `/v2/core/bills` | `core:bills:read` | List bills (`?role=issued|received&status=&limit=`) |
| `GET` | `/v2/core/bills/:billNumber` | `core:bills:read` | Fetch a bill and its line items |
| `POST` | `/v2/core/bills/:billNumber/issue` | `core:bills:write` | Move a bill from `draft` to `open` |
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

**Bill lifecycle:** `draft` → `open` → (`overdue` after `dueAt`) → `payment_pending` → `paid`, or `cancelled`.

## Events Feed

`GET /v2/core/events?kind=&limit=50` (scope `core:events:read`) returns scoped `transfer.*` and `bill.*` events for your company's accounts.
