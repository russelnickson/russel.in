# How Loan check works

The sums behind Loan check, what it assumes, and where it can be wrong.

## What you put in

- What you borrowed, for how many years, how long you've been paying, and the rate now.
- If you have them, your exact EMI and what you still owe. These replace the estimates.

## The sums

Interest is worked out every month on what you still owe. Your EMI pays that interest first, and the rest comes off the loan.

| What | How |
| --- | --- |
| EMI | `P × r ÷ (1 − (1 + r)^−n)`, where `P` is what you borrowed, `r` is the yearly rate ÷ 12, and `n` is the number of months |
| Interest paid so far | Every EMI paid, minus what came off the loan |
| Interest still to come | The loan is run month by month from today until it's paid off |
| What you'd save | The same run with your changes, compared with the run without them |

When you pay extra, the EMI stays the same and the loan ends sooner. One extra EMI a year is paid every 12th month from now. A one-off payment is made today. A lower rate starts today.

Amounts are rounded for reading. A month with a part payment at the end counts as a month.

## Example

₹35 lakh at 8% over 20 years has an EMI of ₹29,275. After 5 years you've paid ₹17.6 lakh. Of that, ₹13.2 lakh was interest and ₹4.4 lakh came off the loan. So ₹75 of every ₹100 went to interest.

## Where it can be wrong

- Without your exact EMI and balance, it assumes the rate never changed.
- With them, it assumes you've paid the same EMI every month so far.
- It leaves out tax, charges, insurance and missed payments.
- It doesn't work for loans sold at a flat rate.

## What it says about bank rules

| Claim | Source |
| --- | --- |
| No charge for paying early on a floating-rate loan to an individual, not for business, sanctioned or renewed since 1 January 2026 | [Upstox on the RBI rule](https://upstox.com/news/personal-finance/financial-regulations/new-rbi-rule-on-prepayment-charges-for-floating-rate-home-personal-mse-loans-from-january-1-2026-explained/article-177494) |
| When a floating rate resets, you can choose a higher EMI, a longer loan, or both, and the bank must send a statement every quarter | [RBI circular](https://website.rbi.org.in/documents/d/rbi/reset-of-floating-interest-rate-on-equated-monthly-1-) |
| The RBI's own rate went up in December 2026 | [PSU Connect](https://www.psuconnect.in/bank-news/psu-home-loan-rates-after-repo-hike-which-bank-is-cheapest) |

Checked on 1 January 2027. Rules change, so ask your bank.

## How it's tested

Every change runs the sums on 200 made-up loans and compares them with a second method, written separately. It also checks that interest paid plus interest still to come adds up to the whole. See `tests/loan.test.mjs`.
