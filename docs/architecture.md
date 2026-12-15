# Architecture (proposed, for discussion)

```
Browser ──> Cloudflare Pages (static Astro site: russel.in)
              │
              └─> Pages Functions /api/*  (one router for all apps)
                    1. Rules + cache layer  (FAQ answers, KV cache)      cost: ~0
                    2. Workers AI           (small open model, free tier)  cost: ~0
                    3. Claude Haiku         (hard questions only, capped)  cost: ~0.5p/q
                    + guardrails (topic limits, prompt-injection checks, no invented facts)
                    + cost meter (per request tokens and spend, shown in UI)
              Knowledge: content/*.md (Russel-approved facts) → embedded at build
              Secrets: Cloudflare encrypted env (ANTHROPIC_API_KEY), set by Russel
```

NFRs to agree: p95 response < 3s, 99.9% via Cloudflare, £5/month target, WCAG 2.2 AA, no PII stored.
