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
