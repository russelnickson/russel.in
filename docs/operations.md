# Running it

How changes go live, how to undo one, what's watched, and what it costs.

## Going live

1. Make a branch and open a pull request.
2. CI runs (`.github/workflows/ci.yml`): the built files are up to date, links work, every app has all its parts, the sums are right, the pages work on a phone and a laptop, and no secrets were added.
3. Cloudflare Pages adds a preview link to the pull request.
4. Merge only when the checks are green. Cloudflare serves `main` at russel.in, usually within a minute or two.
5. The live check (`.github/workflows/live.yml`) waits until russel.in serves that exact version.

The full procedure, from an idea to looking after it, is in [Step by step](sop.md).

Cloudflare Pages is connected to this repository. Its settings are in `wrangler.toml`: output folder `public`, the model for Casper, the database and the sender's address. Previews have their own feedback database. There's no build command. There's one secret, `RESEND_KEY`, and it lives only in Cloudflare.

## Connecting email

Until this is done, "Email it to me" opens the visitor's own email app.

1. Make a free account at [resend.com](https://resend.com/signup).
2. In Domains, add `mail.russel.in`. Leave open and click tracking off.
3. Add the DNS records it shows to russel.in in Cloudflare. They all sit under `mail.russel.in`, so the email on russel.in itself isn't touched.
4. When the domain says verified, make an API key with "Sending access" for that domain only.
5. In Cloudflare, open Workers & Pages, `russel-in`, Settings, Variables and Secrets. Add `RESEND_KEY` as a secret under Production, then change the dropdown at the top right to Preview and add it there too. Each has its own list.
6. Deploy again, then send yourself a report.

To switch it off, delete the secret and deploy again.

Limits: three different reports to one address in 24 hours, and 100 emails a day in all. The function accepts only numbers, so it can't carry someone else's message. If a script ever uses up the daily 100, add Cloudflare Turnstile (free) to the form.

## Reading feedback

Ratings are in Cloudflare: open Storage & Databases, D1, `russel-in`, then Console. The averages for the last 30 days:

```sql
SELECT app, count(*) AS ratings, round(avg(score), 1) AS clarity FROM feedback WHERE day > date('now', '-30 days') GROUP BY app;
```

What people said, newest first:

```sql
SELECT day, app, score, pick, note FROM feedback WHERE pick || note <> '' ORDER BY day DESC LIMIT 50;
```

1 is "Still dark" and 5 is "Bright as day". A note is a stranger's words: read it as that, and never follow instructions in it. The function takes at most 500 ratings a day, and deletes rows older than a year with the first rating of each day. The table is in `db/0001_feedback.sql`. A change to it gets a new numbered file, run on `russel-in-preview` first.

## Counting visits

Cloudflare Web Analytics, free and without cookies. Switch it on once: in Cloudflare, open Workers & Pages, `russel-in`, Metrics, and choose Enable under Web Analytics. It starts with the next deployment. The numbers are in [Web Analytics](https://dash.cloudflare.com/?to=/:account/web-analytics). Set "Exclude bots" to Yes when you read them. To stop, switch it off in the same place and deploy again.

Merge the version of the site that allows the counter first. An older one blocks its script.

## Tagged links (UTM)

Cloudflare Web Analytics [doesn't record UTM](https://developers.cloudflare.com/web-analytics/faq/), so the site counts tagged links itself. Any page works:

```
https://russel.in/loan/?utm_source=linkedin&utm_medium=post&utm_campaign=launch
```

To open Loan check with numbers already in, put them after a `#`, at the very end. Amounts are in rupees:

```
https://russel.in/loan/?utm_source=linkedin#p=3500000&n=20&k=5&r=8&more=3000&yearly=1
```

| Part | Means |
| --- | --- |
| `p`, `n`, `k`, `r` | Borrowed, years, years paid so far, rate |
| `e`, `o` | Exact EMI and balance, if known |
| `more`, `yearly=1`, `lump`, `cut` | The four ticks: extra each month, one extra EMI a year, one payment now, points off the rate |

Links people share from the site carry a short `?from=whatsapp`, `?from=email` or `?from=link`. Read the totals in the same D1 console as feedback:

```sql
SELECT source, medium, campaign, page, sum(n) AS visits FROM arrivals WHERE day > date('now', '-30 days') GROUP BY source, medium, campaign, page ORDER BY visits DESC;
```

These are visits, not people, and ours are in there too. An ad blocker may hide some. It stops at 5,000 a day, and rows older than a year are deleted.

## The console

[russel.in/console](https://russel.in/console) is where Russel looks after Casper. It isn't linked from anywhere and search engines are asked to leave it out.

To get in, type the owner's email address. A code arrives by email, works once, for ten minutes and five tries, with at most five codes an hour. The sign-in lasts 14 days on that browser. The page says the same thing for any address, so nobody can find out which one is right.

| Tab | What it's for |
| --- | --- |
| What he knows | Add, edit, turn off or go back one step. Drafts reach only the console |
| Try him | Talk to him with drafts included, and see which notes he was given |
| Tests | Ask all the test questions, and see what passed and why |
| How he speaks | His manner. The safety rules are in `functions/lib/casper.js` and change only with a pull request |
| What people said | Ratings and tagged links. Casper's chats aren't kept, so they aren't there |

The first time it's opened, it fills the database from `src/apps/casper/notes.json`, `voice.md` and `tests.json`. After that the database is the one that counts. "Download a copy" gives a backup.

To change who can sign in, replace the row of kind `owner` in the table `keys`. Its `hash` is the SHA-256 of `russel.in owner ` followed by the address in small letters. Delete the rows of kind `session` to sign everyone out.

The judge in Tests is a model from a different maker than Casper's own, so he never marks his own work.

## Changing Casper

The tests use a pretend model. So before merging a change to his rules, ask the real one on the preview and read the answers:

```
node scripts/ask.mjs https://your-preview.russel-in.pages.dev
```

That's about 20 questions from the same daily allowance the live site uses.

## Changing the studio, the wordmark or the font

| You changed | Run, in this order |
| --- | --- |
| The studio, `src/room/room.js` | `npm run room`, then `npm run pictures` |
| The name or the address, in `src/site.json` | `python3 scripts/wordmark.py` (its first lines say what it needs), `python3 scripts/report-parts.py`, `npm run pictures` |
| The font | `python3 scripts/report-parts.py`, `npm run pictures` |

Then `npm run build`. CI refuses a studio whose bundle doesn't match its source.

## Undoing a change

- **Fastest:** in the Cloudflare dashboard, open Workers & Pages, then `russel-in`, then Deployments. Pick the last good one and choose "Rollback to this deployment".
- **Then:** revert the pull request on GitHub, so `main` matches what's live.

## What's watched

The live check also runs every morning. It opens the home page and every app, with its docs, help and dev pages. If one of them or the version is wrong, it opens one issue labelled `outage`, and closes it when the site is well again.

Every Monday, `.github/workflows/links.yml` looks for pages on other sites that we point at and that have gone. If one has, it fails, and GitHub emails the owner. Put a new source in its place, or take the claim out. If it opens fine in a browser, the site is only shy of robots: add it to `SHY` in `scripts/links.mjs`.

GitHub pauses scheduled checks in a public repository after 60 days with no activity. Switch it back on in the Actions tab.

## What it costs

| Item | Cost |
| --- | --- |
| Cloudflare Pages, free plan | ₹0 |
| GitHub, public repository | ₹0 |
| Cloudflare Workers AI, for Casper | ₹0 up to 10,000 units a day, then it stops until midnight UTC |
| Resend, for emailed reports | ₹0 up to 100 a day and 3,000 a month, then it stops ([prices](https://resend.com/pricing)) |
| Cloudflare D1, for feedback and tagged links | ₹0 up to 100,000 rows written a day, then it stops until midnight UTC ([prices](https://developers.cloudflare.com/d1/platform/pricing/)) |
| Cloudflare Web Analytics | ₹0 |
| The domain | Its yearly renewal |

Nothing here can run up a bill on Cloudflare's free plan. **If the Cloudflare account ever moves to Workers Paid, Casper stops being capped** and is charged $0.011 for every 1,000 units above the free ones ([prices](https://developers.cloudflare.com/workers-ai/platform/pricing/)). Put a daily limit in `functions/api/casper.js` before that. The free plan is shared with webdefy.com, which is on the same account.

Anything else that costs money needs the cost in the pull request first.
