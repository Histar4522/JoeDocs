---
title: "Webhooks & Verification"
description: "Receive signed, tamper-evident JoeBank lifecycle notifications, verify HMAC-SHA256 signatures, and replay failed deliveries."
---

Register an HTTPS webhook endpoint to receive real-time notifications when checkout, mandate, subscription, transfer, or bill states change.

## Managing Endpoints

| Method | Path | Scope | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/v2/gateway/merchants/:companyId/webhooks` | `gateway:webhooks:manage` | Register endpoint (returns `signingSecret` once) |
| `GET` | `/v2/gateway/merchants/:companyId/webhooks` | `gateway:webhooks:manage` | List registered endpoints |
| `PATCH` | `/v2/gateway/webhooks/:id` | `gateway:webhooks:manage` | Enable/disable or update URL/events |
| `GET` | `/v2/gateway/merchants/:companyId/webhook-deliveries` | `gateway:webhooks:manage` | Inspect delivery attempts and HTTP statuses |
| `POST` | `/v2/gateway/webhook-deliveries/:id/replay` | `gateway:webhooks:manage` | Re-queue a failed or dead-letter delivery |

## Request Headers

Every webhook delivery includes these headers:

- **`X-JoeBank-Signature`** — `t=<unix_seconds>,v1=<hmac_sha256_hex>`
- **`X-JoeBank-Event`** — Event kind (for example, `checkout.completed`)
- **`X-JoeBank-Delivery-Id`** — Unique delivery ID for deduplication

## Verifying Signatures

Compute `HMAC-SHA256` over `${timestamp}.${rawBody}` using your `whsec_...` secret, compare in constant time, and reject timestamps older than 5 minutes.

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

## Event Catalog

| Category | Events |
| :--- | :--- |
| **Checkout** | `checkout.authorized`, `checkout.completed`, `checkout.captured`, `checkout.declined`, `checkout.expired`, `checkout.capture_expired`, `checkout.failed`, `checkout.cancelled` |
| **Mandates** | `mandate.created`, `mandate.revoked`, `mandate.charge_succeeded`, `mandate.charge_failed` |
| **Subscriptions** | `subscription.payment_failed`, `subscription.dunning_exhausted`, `subscription.cancelled` |
| **Core** | `transfer.pending`, `transfer.settled`, `transfer.cancelled`, `transfer.failed`, `transfer.refunded`, `bill.issued`, `bill.paid`, `bill.overdue`, `bill.cancelled` |

## Retries & Replay

Non-`2xx` responses are retried automatically with exponential backoff. After reaching the maximum retry count, deliveries move to `dead_letter`, where you can replay them manually via `POST /v2/gateway/webhook-deliveries/:id/replay` once your endpoint is fixed.
