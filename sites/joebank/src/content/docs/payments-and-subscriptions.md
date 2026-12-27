---
title: "Payments & Subscriptions"
description: "Pay companies directly, use payment links and checkout sessions, and manage recurring subscriptions and billing agreements in JoeBank."
---

JoeBank makes it straightforward to pay companies safely and stay in control of every ongoing subscription or billing agreement.

## Direct Company Payments & Payment Links

Open **Company payment** to look up any registered company by name, `@handle`, or `JBC-` account number—or open a shared **fixed-price payment link**. Before you confirm any payment, JoeBank always shows you:

- The exact recipient name and receiving number
- The exact `J$` amount
- The service description, terms, and expiry date

Simply opening a payment link **never** charges your account—money only moves after you sign in and explicitly confirm[^1].

## Merchant Checkout Sessions

When you buy something from a participating Joe Universe app or company, you may see a **JoeBank Checkout** page (either directly in JoeBank or embedded inside the merchant's site). A checkout can do one of three things:

1. **One-time payment** — Charges a single fixed amount.
2. **Authorization setup** — Approves a future billing agreement without charging you today.
3. **Payment + billing agreement** — Pays an initial amount and authorizes future billing at the same time.

Some merchants use **two-step (manual) capture**[^2]: when you confirm, your funds are placed on a temporary hold (up to **7 days** by default) while the merchant fulfills your order. The money only leaves your account once the merchant captures the payment; if they cancel or the hold expires, the funds are released back to you.

## Subscriptions & Automatic Billing

Open **Subscriptions & Billing** to manage everything you have authorized for recurring or automatic payments.

### Two Types of Billing Agreements (Mandates)

- **Fixed recurring (`JBM-...`)** — Authorizes a set `J$` amount on a regular schedule (for example, every 7 or 30 days).
- **Usage-based (`JBM-...`)** — Authorizes variable charges as you use a service, always capped by a **maximum per charge** and optionally a **period spending cap**[^3].

### Managing Your Subscriptions (`JBS-...`)

You stay in control of every billing agreement:

- **Switch funding account** — Move a mandate to a different eligible account you own.
- **Pause or resume** — Temporarily stop charges without losing your agreement.
- **Cancel at period end** — Stop future renewals while keeping access for the period you have already paid for.
- **Revoke permanently** — Immediately end a mandate so no further charges can ever be made under it[^4].

If a scheduled subscription charge fails (for example, due to insufficient disposable cash), JoeBank marks it **Past Due** and retries automatically over a **dunning schedule** (by default: **1 day**, **3 days**, and **7 days** later). If all retries fail, the subscription is automatically **paused** (or cancelled, depending on bank settings)[^5].

[^1]: You will always see the exact recipient, amount, and terms inside JoeBank before your balance is ever touched.
[^2]: Manual capture is common when a merchant wants to verify stock or complete a service before taking your money. You will see the temporary hold in **Held J$** until it is captured or released.
[^3]: For example, a usage-based mandate might allow up to `J$50` per charge and no more than `J$200` every `30` days. JoeBank automatically blocks any charge that would exceed either limit.
[^4]: Once you **revoke** a mandate, it cannot be turned back on—not even by the merchant. If you ever want to resume later, you would have to authorize a brand-new checkout agreement.
[^5]: Dunning retries give you time to top up your disposable cash without losing your subscription immediately on the first missed charge.
