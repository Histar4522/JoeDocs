---
title: "Balances & Accounts"
description: "Understand posted cash, held J$, disposable cash, pending inbound transfers, account numbers, and multiple accounts in JoeBank."
---

Because your JoeBank cash is shared directly with **JOE Stock Exchange (JOESE)**, you only ever have **one** liquid `J$` balance per account[^1]. This prevents accidentally spending the same money twice—once in the bank and again in the market.

## Understanding Your Balances

| Label | What It Means |
| :--- | :--- |
| **Posted cash** | All settled money recorded in your account, **including** money temporarily set aside for open market orders or pending outgoing transfers[^2]. |
| **Held J$** | Money temporarily reserved for pending outgoing wires, checkout holds, or active exchange orders. It cannot be spent a second time until it settles or is released[^2]. |
| **Disposable cash** | The portion of your posted cash you can spend right now on a new transfer, payment, or trade[^3]. |
| **Pending inbound** | Incoming transfers currently on their way to you. You can see them for planning, but they cannot be spent until they finish clearing[^4]. |
| **Simulated net position** | Your posted cash (including held money), plus the estimated value of your stocks and crypto (and frozen company shares), minus any active loan principal and accrued interest[^5]. |

## Understanding Your Account Numbers

Every account in JoeBank has an easy-to-read number that tells you what kind of account it is:

- **`JBP-...`** — A personal member account (for example, your primary Personal Checking account)
- **`JBC-...`** — A company account (operating, payroll, savings, or escrow)
- **`JBB-...`** — The bank's own reserve account

You may also see reference numbers on receipts and agreements:

- **`JBT-...`** — Transfer or payment receipt number
- **`JBI-...`** — Bill or invoice number
- **`JBM-...`** — Recurring billing authorization (mandate) number
- **`JBS-...`** — Subscription number

## Multiple Accounts & Closing Rules

Depending on current bank policy, members and companies can open **multiple accounts**—such as a separate savings, payroll, or escrow account—each with its own number and label[^6]. You always have exactly one **primary** account.

An account can only be closed once:

1. Its balance is **`J$0.00`**
2. It has **no active holds**
3. It has **no incoming or outgoing transfers** still in progress[^7]

[^1]: Even though JoeBank and **JOE Stock Exchange (JOESE)** are separate websites, they share the same cash balance. Reserving cash for a stock order immediately lowers your disposable cash in JoeBank.
[^2]: **Held J$** is *already included* inside your **Posted cash**. Do not add **Posted cash + Held J$** together—that would count the same money twice.
[^3]: **Disposable cash** equals your posted cash minus your active holds. It is the exact amount available for a new wire, bill payment, or stock purchase.
[^4]: Pending inbound transfers show up so you can see money on the way, but you cannot spend them or trade with them until they finish clearing.
[^5]: Because stock and crypto prices move over time, your **Simulated net position** is an estimate—not spendable cash. Frozen company shares are listed separately and only become cash if another member accepts your private share offer.
[^6]: Default policy allows up to **10** accounts per member and up to **20** accounts per company, though bank administrators can adjust these limits.
[^7]: This protects you from accidentally closing an account that still holds money or is waiting for a transfer to settle.
