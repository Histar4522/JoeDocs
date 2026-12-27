---
title: "Transfers, Wires & Bills"
description: "How to send and receive money, use Saved Recipients, understand clearing times, request refunds, and manage itemized bills in JoeBank."
---

JoeBank gives you several ways to move `J$` depending on whether you are paying a friend, moving funds between your own accounts, or settling an invoice.

## Person-to-Person Wires & Your Inbox

1. Open **Transaction** and search for the recipient by exact username, handle, or account number (or pick someone from your **Saved Recipients**[^1]).
2. Enter the amount and an optional memo.
3. While an outgoing wire waits for the recipient, the money is **held** inside your account balance—it has not disappeared, and it cannot be spent elsewhere.
4. The recipient opens **Inbox** and chooses either **Receive** (money completes and enters their balance) or **Decline** (the hold is released back to your disposable cash)[^2].

## Standard vs. Instant Transfers & Clearing Times

Transfers sent through JoeBank move through clear stages:

- **Pending** — Your money is reserved and waiting for the clearing window.
- **Clearing** — The transfer is being processed for final settlement.
- **Settled** — The transfer is complete and the money is now in the recipient's posted balance.
- **Cancelled / Failed** — No money moved, and any hold is released back to you.

When enabled by bank policy:

- **Standard transfers** include a clearing delay (by default, **48 hours**) before they settle[^3].
- **Internal transfers** between two accounts owned by the same person or company can settle **instantly**.
- **Instant transfers** settle immediately when allowed, and may carry a small flat surcharge if the bank sets one.
- **Cancelling before clearing:** If permitted by current policy, you can cancel an outgoing transfer before it enters clearing[^4].
- **Company wire auto-confirmation:** Wires sent **by a company** automatically confirm after a set waiting period (by default, **24 hours**) so business payouts do not stay stuck indefinitely in a recipient's inbox[^5].

## Refunds

If a settled payment needs to be returned, JoeBank supports **full** and **partial refunds** (within the refund window—by default, **90 days**—when enabled by policy)[^6]:

- Refunds are always returned directly to the **original payer's** account.
- You can never refund more than the original payment amount, and a refund cannot itself be refunded again.
- If a company does not currently have enough cash to cover an approved refund, it may be recorded as a **committed obligation**—reducing the company's available spending until funded[^7].

## Bills and Invoices

Members, companies, and the bank can issue itemized **bills** (`JBI-...`) with clear line items, descriptions, quantities, prices, and a due date:

1. While a bill is in **Draft**, the issuer can edit or remove items.
2. Once **Open** (issued), its parties, line items, total, and due date are locked so the terms you agree to never silently change[^8].
3. Paying a bill moves it through **Payment Pending** to **Paid** (or **Overdue** if the due date passes unpaid, or **Cancelled** if voided before payment).

[^1]: Saved Recipients is your private address book (up to **500** contacts). Saving, renaming with a nickname, or deleting a contact never moves money or authorizes any payment.
[^2]: Classic wires sent from **Transaction → Inbox** never pull money from another person's account. Only **Receive**, **Decline**, or sender cancellation resolves them.
[^3]: The exact clearing delay is controlled by current bank policy and may be adjusted between `0` seconds and `30` days by banking administrators.
[^4]: Once a transfer starts **clearing** or has **settled**, it can no longer be cancelled—you would need to request a **refund** instead.
[^5]: Auto-confirmation only applies to outbound wires sent by a **company** when enabled by policy; personal member-to-member wires still wait for the recipient in **Inbox**.
[^6]: If current policy enables partial refunds, a recipient can return part of a payment across multiple refunds as long as the total never exceeds the original payment.
[^7]: A **commitment** is not a separate wallet or free money—it is a marker reserving future incoming funds to settle an approved obligation.
[^8]: Once a bill is issued, neither the issuer nor the recipient can change its amount, line items, or due date. To change terms, cancel the bill and issue a new one.
