---
title: "Rates, Deposits & Loans"
description: "Learn how the weekly Joe Rate works, compare fixed-term deposits, and understand loan terms, reserves, grace periods, and late fees."
---

All interest periods, rate-change limits, and weekly reporting follow the **New York calendar week** (`America/New_York`)[^1].

## The Weekly Joe Rate

Open **Interest Rate** to see the current rate and every past adjustment:

- The Joe Rate is quoted **per week**—*not* per year[^2].
- It always stays between **`0.300%` and `2.000%` per week**.
- Authorized operators can adjust it **at most twice per New York week**, and each move must be between **`0.005` and `0.200` percentage points**.
- Every rate change is visible, attributed, and logged in the rate history.

## Fixed-Term Deposits

When deposit funding is enabled, fixed-term deposits lock in their rate on the day you accept them—later changes to the variable Joe Rate do **not** affect your deposit:

| Term | Fixed Weekly Rate |
| :--- | :---: |
| 2 weeks | `1.000%` |
| 4 weeks | `1.500%` |
| 8 weeks | `2.250%` |

*(Note: Displaying the Joe Rate does not automatically pay deposit interest; check the **Deposits** page to see which products are currently active[^3].)*

## Loans & Reserves

- **Bank reserve:** JoeBank's own posted cash pool used to fund accepted loans (kept strictly separate from member deposits and locked company capital). In the default local setup it starts at `J$100,000`, with a warning below `J$90,000`[^4].
- **Loan terms:** Accepted fixed-rate loans keep their rate regardless of later Joe Rate changes. Loans include a **24-hour grace period** and a **single capped late fee** if a payment is missed.
- **Unpaid interest:** Accrued loan interest only enters the bank's reserve once it is actually repaid.

[^1]: Using the **New York calendar week** keeps weekly stats, tax buckets, payroll, and rate-change limits synchronized across JoeBank and JOESE.
[^2]: A **`1.000%` weekly** rate is *much* larger than a `1.000%` annual rate (APR) because it applies every single week. Always check whether a rate is quoted per week.
[^3]: Fixed-term deposits only earn interest when deposit funding is active and funded by policy. Simply seeing a rate on the **Interest Rate** page does not pay interest on checking cash.
[^4]: Member cash and locked company founding capital are always kept separate from the bank's own reserve pool.
