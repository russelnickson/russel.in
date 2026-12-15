# russel.in

Russel Nickson's personal home on the web: a live lab of LLM applications that show how he architects AI. Hosted on Cloudflare (Pages + Workers), deployed from `main`.

## How we work (in this order)
1. Basic setup (done)
2. Sign off specifics one by one (`docs/signoff.md`)
3. Document what was signed off (`docs/brief.md`, `docs/architecture.md`, ADRs)
4. UX design, then sign-off
5. MVP, push live, then build incrementally

Do not start step N+1 until Russel signs off step N.

## Rules
- Spend: every change that adds running cost (models, storage, paid APIs) states the monthly cost first. Hard spend caps on every paid model. Free tiers first.
- Secrets: never in the repo. API keys live in Cloudflare encrypted settings, entered by Russel.
- Facts about Russel come only from `~/Jobs/00_profile/evidence-bank.md` (mirrored into `content/` once signed off). Never invent a number.
- Writing: plain UK English, no long dashes, nothing that reads as AI-written.
- Light process: ADRs and issues only for big or parallel work.
- Check before a PR: run locally, CI green (secret scan + internal links).
