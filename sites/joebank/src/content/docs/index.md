---
title: "JoeBank User Manual"
description: "A complete member and company guide to using JoeBank: balances, transfers, bills, subscriptions, deposits, loans, payroll, and rates."
---

Welcome to **JoeBank**, the bank of the Joe Universe. Whether you are checking your **Joellar (`J$`)** balance, sending money to a friend, paying a company, managing a recurring subscription, or running your own business, this manual walks through every part of the app in plain language[^1].

> **Good to Know:** JoeBank is a closed simulation. Joellars (`J$`) have no real-world monetary value and cannot be deposited from, withdrawn to, exchanged for, or redeemed as real money, goods, services, prizes, or cryptocurrency.

---

## Where to Go in JoeBank

Every main screen is available from the navigation menu:

| Page | What You Can Do There |
| :--- | :--- |
| **Account Balance** | See your posted, held, and disposable `J$`, plus your recent activity |
| **Transaction** | Send transfers or wires, review clearing status, and make payments to the bank |
| **Company payment** | Search for a company or open a fixed-price payment link |
| **My Company** | Create or manage a private or public company, receive payments, run payroll, and manage billing |
| **Subscriptions & Billing** | Review active billing agreements, update your funding account, pause, or cancel renewals |
| **Notices & Agreements** | Read private notices, decisions, appeals, and bilateral agreements |
| **Tax Bills** | View tax assessments, statements, and payment history |
| **Assistance** | Check redistribution and assistance programs |
| **Interest Rate** | View the current weekly Joe Rate and the history of past rate changes |
| **Deposits** | Browse demand and fixed-term deposit options and rates |
| **Loans** | Apply for loans, review offers, check repayment schedules, and pay installments |
| **Inbox** | Accept or decline incoming wires waiting for your response |

You can also visit the **Rules** page at any time—without signing in—to read the full Joe Universe Trading Laws summary and policy guidelines.

---

## 1. Understanding Your Balances

Because your JoeBank cash is shared directly with **JOE Stock Exchange (JOESE)**, you only ever have **one** liquid `J$` balance per account[^2]. This prevents accidentally spending the same money twice—once in the bank and again in the market.

| Label | What It Means |
| :--- | :--- |
| **Posted cash** | All settled money recorded in your account, **including** money temporarily set aside for open market orders or pending outgoing transfers[^3]. |
| **Held J$** | Money temporarily reserved for pending outgoing wires, checkout holds, or active exchange orders. It cannot be spent a second time until it settles or is released[^3]. |
| **Disposable cash** | The portion of your posted cash you can spend right now on a new transfer, payment, or trade[^4]. |
| **Pending inbound** | Incoming transfers currently on their way to you. You can see them for planning, but they cannot be spent until they finish clearing[^5]. |
| **Simulated net position** | Your posted cash (including held money), plus the estimated value of your stocks and crypto (and frozen company shares), minus any active loan principal and accrued interest[^6]. |

### Understanding Your Account Numbers

Every account in JoeBank has an easy-to-read number that tells you what kind of account it is:

- **`JBP-...`** — A personal member account (for example, your primary Personal Checking account)
- **`JBC-...`** — A company account (operating, payroll, savings, or escrow)
- **`JBB-...`** — The bank's own reserve account

You may also see reference numbers on receipts and agreements:

- **`JBT-...`** — Transfer or payment receipt number
- **`JBI-...`** — Bill or invoice number
- **`JBM-...`** — Recurring billing authorization (mandate) number
- **`JBS-...`** — Subscription number

Depending on current bank policy, members and companies can open **multiple accounts**—such as a separate savings, payroll, or escrow account—each with its own number and label[^7]. You always have exactly one **primary** account. An account can only be closed once its balance is `J$0.00` and it has no active holds or in-flight transfers[^8].

---

## 2. Sending and Receiving Money

### Person-to-Person Wires & Your Inbox

1. Open **Transaction** and search for the recipient by exact username, handle, or account number (or pick someone from your **Saved Recipients**[^9]).
2. Enter the amount and an optional memo.
3. While an outgoing wire waits for the recipient, the money is **held** inside your account balance—it has not disappeared, and it cannot be spent elsewhere.
4. The recipient opens **Inbox** and chooses either **Receive** (money completes and enters their balance) or **Decline** (the hold is released back to your disposable cash)[^10].

### Standard vs. Instant Transfers & Clearing Times

Transfers sent through JoeBank move through clear stages:

- **Pending** — Your money is reserved and waiting for the clearing window.
- **Clearing** — The transfer is being processed for final settlement.
- **Settled** — The transfer is complete and the money is now in the recipient's posted balance.
- **Cancelled / Failed** — No money moved, and any hold is released back to you.

When enabled by bank policy:

- **Standard transfers** include a clearing delay (by default, **48 hours**) before they settle[^11].
- **Internal transfers** between two accounts owned by the same person or company can settle **instantly**.
- **Instant transfers** settle immediately when allowed, and may carry a small flat surcharge if the bank sets one.
- **Cancelling before clearing:** If permitted by current policy, you can cancel an outgoing transfer before it enters clearing[^12].
- **Company wire auto-confirmation:** Wires sent **by a company** automatically confirm after a set waiting period (by default, **24 hours**) so business payouts do not stay stuck indefinitely in a recipient's inbox[^13].

### Refunds

If a settled payment needs to be returned, JoeBank supports **full** and **partial refunds** (within the refund window—by default, **90 days**—when enabled by policy)[^14]:

- Refunds are always returned directly to the **original payer's** account.
- You can never refund more than the original payment amount, and a refund cannot itself be refunded again.
- If a company does not currently have enough cash to cover an approved refund, it may be recorded as a **committed obligation**—reducing the company's available spending until funded[^15].

---

## 3. Bills and Invoices

Members, companies, and the bank can issue itemized **bills** (`JBI-...`) with clear line items, descriptions, quantities, prices, and a due date:

1. While a bill is in **Draft**, the issuer can edit or remove items.
2. Once **Open** (issued), its parties, line items, total, and due date are locked so the terms you agree to never silently change[^16].
3. Paying a bill moves it through **Payment Pending** to **Paid** (or **Overdue** if the due date passes unpaid, or **Cancelled** if voided before payment).

---

## 4. Paying Companies & Using Checkout

### Direct Company Payments & Payment Links

Open **Company payment** to look up any registered company by name, `@handle`, or `JBC-` account number—or open a shared **fixed-price payment link**. Before you confirm any payment, JoeBank always shows you:

- The exact recipient name and receiving number
- The exact `J$` amount
- The service description, terms, and expiry date

Simply opening a payment link **never** charges your account—money only moves after you sign in and explicitly confirm[^17].

### Merchant Checkout Sessions

When you buy something from a participating Joe Universe app or company, you may see a **JoeBank Checkout** page (either directly in JoeBank or embedded inside the merchant's site). A checkout can do one of three things:

1. **One-time payment** — Charges a single fixed amount.
2. **Authorization setup** — Approves a future billing agreement without charging you today.
3. **Payment + billing agreement** — Pays an initial amount and authorizes future billing at the same time.

Some merchants use **two-step (manual) capture**[^18]: when you confirm, your funds are placed on a temporary hold (up to **7 days** by default) while the merchant fulfills your order. The money only leaves your account once the merchant captures the payment; if they cancel or the hold expires, the funds are released back to you.

---

## 5. Subscriptions & Automatic Billing

Open **Subscriptions & Billing** to manage everything you have authorized for recurring or automatic payments.

### Two Types of Billing Agreements (Mandates)

- **Fixed recurring (`JBM-...`)** — Authorizes a set `J$` amount on a regular schedule (for example, every 7 or 30 days).
- **Usage-based (`JBM-...`)** — Authorizes variable charges as you use a service, always capped by a **maximum per charge** and optionally a **period spending cap**[^19].

### Managing Your Subscriptions (`JBS-...`)

You stay in control of every billing agreement:

- **Switch funding account** — Move a mandate to a different eligible account you own.
- **Pause or resume** — Temporarily stop charges without losing your agreement.
- **Cancel at period end** — Stop future renewals while keeping access for the period you have already paid for.
- **Revoke permanently** — Immediately end a mandate so no further charges can ever be made under it[^20].

If a scheduled subscription charge fails (for example, due to insufficient disposable cash), JoeBank marks it **Past Due** and retries automatically over a **dunning schedule** (by default: **1 day**, **3 days**, and **7 days** later). If all retries fail, the subscription is automatically **paused** (or cancelled, depending on bank settings)[^21].

---

## 6. Running a Company (`My Company`)

You can create a **private company** in **My Company** without ever listing it on the stock exchange. Every company gets its own separate operating account (`JBC-...`), public receiving number, and customer payment history.

### Revenue, Capital & Spending

Company dashboards separate your money carefully so everyone understands what is spendable:

| Metric | What It Means |
| :--- | :--- |
| **Operating cash** | The company's posted `J$`, including any cash committed to unpaid refunds. |
| **Committed company cash** | Approved unpaid refunds and other recorded obligations waiting to be funded. |
| **Available company spending** | Operating cash minus active holds and unpaid commitments (never below zero). |
| **Locked founding capital** | The verified founding contribution attributed to the company. It stays locked and cannot be withdrawn by selling shares[^22]. |
| **Weekly net revenue** | Service payments minus service refunds in the current New York week, before employee payouts. |
| **Lifetime gross revenue** | All posted service-payment revenue before refunds and employee payouts. |

### Employee Payroll

Companies can maintain an employee roster with individual **weekly wages**:

- Each employee must **explicitly accept** their agreement before wages are paid.
- When funded, payroll pays out automatically each week and tracks overdue recovery if cash is short.
- Simply owning shares in a company does **not** earn wages[^23].

### Going Public

Private companies can apply for public admission on JOESE while keeping their existing company identity, obligations, and receiving number. Public offerings include an exact **`J$1,000` capital lock**[^22].

---

## 7. Interest Rates, Deposits & Loans

All interest periods, rate-change limits, and weekly reporting follow the **New York calendar week** (`America/New_York`)[^24].

### The Weekly Joe Rate

Open **Interest Rate** to see the current rate and every past adjustment:

- The Joe Rate is quoted **per week**—*not* per year[^25].
- It always stays between **`0.300%` and `2.000%` per week**.
- Authorized operators can adjust it **at most twice per New York week**, and each move must be between **`0.005` and `0.200` percentage points**.
- Every rate change is visible, attributed, and logged in the rate history.

### Fixed-Term Deposits

When deposit funding is enabled, fixed-term deposits lock in their rate on the day you accept them—later changes to the variable Joe Rate do **not** affect your deposit:

| Term | Fixed Weekly Rate |
| :--- | :---: |
| 2 weeks | `1.000%` |
| 4 weeks | `1.500%` |
| 8 weeks | `2.250%` |

*(Note: Displaying the Joe Rate does not automatically pay deposit interest; check the **Deposits** page to see which products are currently active[^26].)*

### Loans & Reserves

- **Bank reserve:** JoeBank's own posted cash pool used to fund accepted loans (kept strictly separate from member deposits and locked company capital). In the default local setup it starts at `J$100,000`, with a warning below `J$90,000`[^27].
- **Loan terms:** Accepted fixed-rate loans keep their rate regardless of later Joe Rate changes. Loans include a **24-hour grace period** and a **single capped late fee** if a payment is missed.
- **Unpaid interest:** Accrued loan interest only enters the bank's reserve once it is actually repaid.

---

## 8. Taxes, Assistance, Notices & Restrictions

- **Opening grant:** Eligible new members receive a once-only **`J$10,000`** opening grant. Existing members cannot receive a second grant[^28].
- **Tax Bills:** Shows your tax assessments and payments. Unpaid assessments are never counted as tax cash received by the bank.
- **Assistance:** Tracks funded redistribution programs. Redistributed payouts require an approved budget and eligible members—they are not a guaranteed weekly allowance.
- **Notices & Agreements:** Private notices, governance decisions, and bilateral agreements appear in `/cases`.
- **Financial restrictions:** If an active restriction applies to your cash (for example, from a final decision after any appeal window), JoeBank automatically protects that restricted floor so it cannot be transferred or withdrawn. When owner-wide protection is enabled, the restriction applies across all accounts you own[^29].

---

## 9. Safety & Privacy Tips

- **Always double-check the recipient** and account number (`JBP-`, `JBC-`, or `JBB-`) before confirming a transfer or payment.
- **Your JoeAuth sign-in does not automatically grant banking staff privileges.** Banking roles are assigned separately.
- **Revoke unused subscriptions and mandates** in **Subscriptions & Billing** whenever you stop using a service.
- **Use Saved Recipients** to avoid typos when paying people or companies regularly.

---

## Footnotes & Helpful Notes

[^1]: Every `J$` balance and payment in JoeBank is tracked down to the exact cent (`J$0.01`) so rounding errors never creep into your balance, fees, or receipts.
[^2]: Even though JoeBank and **JOE Stock Exchange (JOESE)** are separate websites, they share the same cash balance. Reserving cash for a stock order immediately lowers your disposable cash in JoeBank.
[^3]: **Held J$** is *already included* inside your **Posted cash**. Do not add **Posted cash + Held J$** together—that would count the same money twice.
[^4]: **Disposable cash** equals your posted cash minus your active holds. It is the exact amount available for a new wire, bill payment, or stock purchase.
[^5]: Pending inbound transfers show up so you can see money on the way, but you cannot spend them or trade with them until they finish clearing.
[^6]: Because stock and crypto prices move over time, your **Simulated net position** is an estimate—not spendable cash. Frozen company shares are listed separately and only become cash if another member accepts your private share offer.
[^7]: Default policy allows up to **10** accounts per member and up to **20** accounts per company, though bank administrators can adjust these limits.
[^8]: This protects you from accidentally closing an account that still holds money or is waiting for an incoming or outgoing transfer to settle.
[^9]: Saved Recipients is your private address book (up to **500** contacts). Saving, renaming with a nickname, or deleting a contact never moves money or authorizes any payment.
[^10]: Classic wires sent from **Transaction → Inbox** never pull money from another person's account. Only **Receive**, **Decline**, or sender cancellation resolves them.
[^11]: The exact clearing delay is controlled by current bank policy and may be adjusted between `0` seconds and `30` days by banking administrators.
[^12]: Once a transfer starts **clearing** or has **settled**, it can no longer be cancelled—you would need to request a **refund** instead.
[^13]: Auto-confirmation only applies to outbound wires sent by a **company** when enabled by policy; personal member-to-member wires still wait for the recipient in **Inbox**.
[^14]: If current policy enables partial refunds, a recipient can return part of a payment across multiple refunds as long as the total never exceeds the original payment.
[^15]: A **commitment** is not a separate wallet or free money—it is a marker reserving future incoming funds to settle an approved obligation.
[^16]: Once a bill is issued, neither the issuer nor the recipient can change its amount, line items, or due date. To change terms, cancel the bill and issue a new one.
[^17]: You will always see the exact recipient, amount, and terms inside JoeBank before your balance is ever touched.
[^18]: Manual capture is common when a merchant wants to verify stock or complete a service before taking your money. You will see the temporary hold in **Held J$** until it is captured or released.
[^19]: For example, a usage-based mandate might allow up to `J$50` per charge and no more than `J$200` every `30` days. JoeBank automatically blocks any charge that would exceed either limit.
[^20]: Once you **revoke** a mandate, it cannot be turned back on—not even by the merchant. If you ever want to resume later, you would have to authorize a brand-new checkout agreement.
[^21]: Dunning retries give you time to top up your disposable cash without losing your subscription immediately on the first missed charge.
[^22]: Neither founders nor shareholders can withdraw **Locked founding capital** by selling shares—it stays locked with the company.
[^23]: Owning shares in a company gives you equity, not a salary. Only consenting employees on the company's payroll roster receive weekly wages.
[^24]: Using the **New York calendar week** keeps weekly stats, tax buckets, payroll, and rate-change limits synchronized across JoeBank and JOESE.
[^25]: A **`1.000%` weekly** rate is *much* larger than a `1.000%` annual rate (APR) because it applies every single week. Always check whether a rate is quoted per week.
[^26]: Fixed-term deposits only earn interest when deposit funding is active and funded by policy. Simply seeing a rate on the **Interest Rate** page does not pay interest on checking cash.
[^27]: Member cash and locked company founding capital are always kept separate from the bank's own reserve pool.
[^28]: Opening grants are strictly one-time per member.
[^29]: While a cash restriction is active, you can still receive money and spend any balance *above* the restricted floor.
