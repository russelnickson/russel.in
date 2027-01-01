# Inside Casper

How a question becomes an answer, and how to change him.

## How it works

```
your question ──> functions/api/casper.js
                    1. checks it: same site, short, a few messages at most
                    2. picks the notes that share the most unusual words with it
                    3. sends those, the rules and the question to the model
                  <── the answer, a piece at a time, with quotes checked
                      and the notes he was given in the x-sources header
```

## Files

| File | What |
| --- | --- |
| `functions/lib/casper.js` | The rules, finding notes, checking quotes, and the model call |
| `functions/api/casper.js` | The address visitors ask |
| `functions/api/console.js` | The private console: sign-in, notes, tests and the judge |
| `src/casper.js` | On the page: his moods, the chat, and the small one in the corner |
| `src/assets/casper.svg` | The drawing. Its moods are in `src/style.css` |
| `src/apps/casper/notes.json`, `voice.md`, `tests.json` | The first set of notes, his manner and his tests. The database takes over once the console has been opened |
| `functions/lib/know.js` | The docs and help, cut into parts. The build writes it. Don't edit it |
| `db/0003_casper.sql` | The tables |
| `tests/casper.*`, `tests/console.*` | The checks, with a pretend model |
| `scripts/ask.mjs` | Asks the real model the test questions |

## The models

He is `@cf/google/gemma-4-26b-a4b-it` and his judge is `@cf/zai-org/glm-4.7-flash`, both on [Cloudflare Workers AI](https://developers.cloudflare.com/workers-ai/models/). There's no key to keep secret.

## Questions for a new app

Put three or four in `"asks"` in the app's `app.json`. Casper offers them on that app's pages.

## Try the real model

On your machine the model is a pretend one. To ask the real one, use a preview:

```
node scripts/ask.mjs https://your-preview.russel-in.pages.dev
```
