# Sign-off log

Work through these one at a time. Each line moves to "Signed off" with a date before we document and design.

## Step 2: specifics to sign off
| # | Decision | Proposed | Status |
|---|---|---|---|
| 1 | Domain layout | Apps live on russel.in (e.g. russel.in/ask, /cost, /review); Rewind later on rewind.russel.in | open |
| 2 | First app to ship | Ask Russel | open |
| 3 | Home page role | Short intro + doors into each app; not a CV page | open |
| 4 | Model routing | Rules/cache → Cloudflare Workers AI → Claude Haiku with hard cap | open |
| 5 | Spend cap | Claude £10/month hard cap; alert at £5 | open |
| 6 | Knowledge source for Ask Russel | Evidence bank + master profile + CV text, reviewed by Russel | open |
| 7 | Handover | "Email the real Russel" form or mailto; no data stored beyond the message | open |
| 8 | Stack | Astro (static) + Cloudflare Pages Functions; no database at MVP | open |
| 9 | Analytics and privacy | Cloudflare Web Analytics (cookie-free); no chat logs kept beyond 30 days | open |
| 10 | Brand and tone | Same palette as CV (navy/blue), plain UK English | open |

## Done in setup
- 2026-12-15: repo skeleton, docs, holding page (public/index.html). Cloudflare Pages: build command none, output directory `public`.

## Signed off
(none yet)

## Signed off, 15 Dec 2026 (Russel: "we push MVP live and improve daily; nothing waits")
- **1. Domain layout:** all on russel.in. Rewind later on rewind.russel.in.
- **3. Home page:** the AI twin *is* the home page (chat first), with a static HTML layer underneath for search engines, link previews and no-JS visitors.
- **8. Stack:** Cloudflare Pages + Pages Functions now; Workers Agents SDK (Durable Objects per visitor) as the twin grows.
- **MVP model (interim, £0):** Workers AI `llama-3.3-70b-instruct-fp8-fast` within the free daily allowance (~50 answers a day, estimate). When the allowance runs out the twin hands over to Russel; it never falls through to a paid model. Claude Haiku waits on decisions 4 and 5.
- **Persona:** first person ("I"), labelled "Russel's AI twin". Knowledge in `functions/lib/knowledge.js`, from the evidence bank only. Clients under NDA review described generically.

## Backlog (daily improvements, in order)
1. Booking page (Cal.com, free) wired into `BOOK_URL` and the twin's handover.
2. Essence interview (views, stories, voice) → `knowledge.js`.
3. Question log to D1 + nightly review agent proposing improvements for Russel's approval.
4. Rate limit rule on `/api/chat` + Turnstile.
5. Nightly news run (RSS → Workers AI summaries) for "Russel's take", scoped to tech, AI, fintech and UK FS regulation.
6. Role fit check skill, then AI use-case pre-check, then architecture reviewer.
7. WhatsApp channel (Meta Cloud API) on the same agent, once a number is verified.
8. Claude Haiku via AI Gateway with £10/month cap, after sign-off 4 and 5.
