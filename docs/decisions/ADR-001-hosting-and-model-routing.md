# ADR-001: Hosting and model routing

- Date: 2026-12-15
- Status: proposed

## Context
russel.in needs to host several small LLM apps cheaply, with Russel's existing domain on Cloudflare and a near-zero running cost.

## Decision
Cloudflare Pages for the site, Pages Functions for APIs. Hybrid routing per request: rules/cache, then Workers AI, then Claude Haiku under a hard monthly cap.

## Consequences
- Near-zero cost at low traffic; one vendor for hosting, DNS and models (bar Claude).
- Workers AI quality is lower; routing thresholds need evals.
- Claude key managed by Russel in Cloudflare; spend cap enforced in code and in the Anthropic console.
