# Running it

How changes go live, how to undo one, what's watched, and what it costs.

## Going live

1. Make a branch and open a pull request.
2. CI runs (`.github/workflows/ci.yml`): the built files are up to date, links work, every app has all its parts, the sums are right, the pages work on a phone and a laptop, and no secrets were added.
3. Cloudflare Pages adds a preview link to the pull request.
4. Merge only when the checks are green. Cloudflare serves `main` at russel.in, usually within a minute or two.
5. The live check (`.github/workflows/live.yml`) waits until russel.in serves that exact version.

Cloudflare Pages is connected to this repository. Its settings are in `wrangler.toml`: output folder `public`, and the model for the AI twin. There's no build command, and there are no keys or secrets to manage.

## Changing the AI twin

The tests use a pretend model. So before merging a change to the twin, its rules or `about.md`, ask the real one on the preview and read the answers:

```
node scripts/ask.mjs https://your-preview.russel-in.pages.dev
```

That's 12 questions from the same daily allowance the live site uses.

## Undoing a change

- **Fastest:** in the Cloudflare dashboard, open Workers & Pages, then `russel-in`, then Deployments. Pick the last good one and choose "Rollback to this deployment".
- **Then:** revert the pull request on GitHub, so `main` matches what's live.

## What's watched

The live check also runs every morning. It opens the home page and every app, with its docs, help and dev pages. If one of them or the version is wrong, it opens one issue labelled `outage`, and closes it when the site is well again.

GitHub pauses scheduled checks in a public repository after 60 days with no activity. Switch it back on in the Actions tab.

## What it costs

| Item | Cost |
| --- | --- |
| Cloudflare Pages, free plan | ₹0 |
| GitHub, public repository | ₹0 |
| Cloudflare Workers AI, for the AI twin | ₹0 up to 10,000 units a day, then it stops until midnight UTC |
| The domain | Its yearly renewal |

Nothing here can run up a bill on Cloudflare's free plan. **If the Cloudflare account ever moves to Workers Paid, the twin stops being capped** and is charged $0.011 for every 1,000 units above the free ones ([prices](https://developers.cloudflare.com/workers-ai/platform/pricing/)). Put a daily limit in `functions/api/twin.js` before that. The free plan is shared with webdefy.com, which is on the same account.

Anything else that costs money needs the cost in the pull request first.
