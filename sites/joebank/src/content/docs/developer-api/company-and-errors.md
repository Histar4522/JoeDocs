---
title: "Company API & Error Codes"
description: "Reference for /v2/companies/:companyId/* convenience endpoints and common JoeBank API error codes."
---

## Company Convenience API (`/v2/companies/:companyId/*`)

Existing company integrations using `bank:company:*` scopes authenticate with the same self-maintained `Bearer jbk_live_...` token:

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
