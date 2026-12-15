# Brief (draft, not signed off)

## Why
- Give hirers and clients something to try, not just read: proof that Russel ships governed, cost-aware AI.
- One link for every application's "Website" field, and the pinned project on GitHub.

## Who it is for
1. Hiring managers and recruiters (2 minutes, want proof)
2. Engineers and architects (want to see how it is built)
3. Potential clients of Webdefy / Scalarix (want to see value)

## Apps (candidates; order and scope to be signed off)
| App | What it does | Pattern it demonstrates |
|---|---|---|
| Ask Russel | Answers questions about Russel's work from his evidence bank, with sources; hands over to the real Russel | RAG, guardrails, grounding, human in the loop |
| AI cost calculator | Compares LLM-only, rules-first and hybrid designs for a workload: monthly cost, latency, accuracy | Inference unit economics, AI FinOps |
| Architecture reviewer | Takes a system or AI idea; returns risks, NFRs, a design sketch and a cost estimate | Solution architecture, evals, structured output |
| More later | e.g. eval playground, prompt-injection sandbox, ADR generator | |

## Principles
- Hybrid model routing on every app: rules and cache first, small open model next, Claude only when it earns its cost. A live cost meter shows it.
- Every answer traceable; no invented facts.
- Fast, mobile-first, accessible; no login to try.

## Success (to agree)
- Live within days, not weeks
- Running cost under £5 a month at launch
- Used in every application; mentioned in interviews
