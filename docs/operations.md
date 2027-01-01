# Running it

How changes go live, how to undo one, what's watched, and what it costs.

## Going live

1. Make a branch and open a pull request.
2. CI runs (`.github/workflows/ci.yml`): the built files are up to date, links work, the sums are right, the pages work on a phone and a laptop, and no secrets were added.
3. Cloudflare Pages adds a preview link to the pull request.
4. Merge only when the checks are green. Cloudflare serves `main` at russel.in, usually within a minute or two.
5. The live check (`.github/workflows/live.yml`) waits until russel.in serves that exact version.

Cloudflare Pages is connected to this repository. Its settings are: no build command, output folder `public`. There are no keys or secrets to manage.

## Undoing a change

- **Fastest:** in the Cloudflare dashboard, open Workers & Pages, then `russel-in`, then Deployments. Pick the last good one and choose "Rollback to this deployment".
- **Then:** revert the pull request on GitHub, so `main` matches what's live.

## What's watched

The live check also runs every morning. If the home page, Loan check or the version is wrong, it opens one issue labelled `outage`, and closes it when the site is well again.

GitHub pauses scheduled checks in a public repository after 60 days with no activity. Switch it back on in the Actions tab.

## What it costs

| Item | Cost |
| --- | --- |
| Cloudflare Pages, free plan | ₹0 |
| GitHub, public repository | ₹0 |
| The domain | Its yearly renewal |

Nothing here can run up a bill: there's no paid model, database or message service. Adding one needs a cost in the pull request first.
