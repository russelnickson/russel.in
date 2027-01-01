# AI twin, for developers

One small server function, a free model, and knowledge taken from the docs.

## How a question is answered

```
your question ──> functions/api/twin.js
                    1. checks it: same site, short, a few messages at most
                    2. picks the parts of the docs that share the most words with it
                    3. sends those, the rules and the question to the model
                  <── the answer, as plain text, a piece at a time
```

## Files

| File | What |
| --- | --- |
| `src/apps/twin/about.md` | What the twin knows about me. Change this to change what it says |
| `functions/api/twin.js` | The rules, the checks and the model call |
| `functions/lib/know.js` | The docs and help, cut into parts. The build writes it. Don't edit it |
| `wrangler.toml` | Connects the model to the site |
| `tests/twin.test.mjs` | The checks, and finding the right part of the docs |
| `tests/twin.spec.mjs` | The page, with a pretend model |
| `scripts/ask.mjs` | Asks the real model a fixed set of questions |

## The model

`@cf/google/gemma-4-26b-a4b-it` on [Cloudflare Workers AI](https://developers.cloudflare.com/workers-ai/models/gemma-4-26b-a4b-it/). There's no key to keep secret.

## Try the real model

On your machine the model is a pretend one. To ask the real one, use a preview:

```
node scripts/ask.mjs https://your-preview.russel-in.pages.dev
```
