# Adding an app

What each file in an app is for, and the rules they keep.

This page is about the files. [Step by step](sop.md) has the whole procedure.

## Before building

Write one line: who it's for, and what they'll know in 30 seconds that they didn't before. If a good free tool already does it, don't build it.

## Start it

```
npm run new -- rate "Rate check"
```

That makes `src/apps/rate/` and its first tests. The app will be at `russel.in/rate/`. Each file has a TODO in it, and the checks fail until they're all gone.

| File | What goes in it | Where it shows up |
| --- | --- | --- |
| `app.json` | Name, one line, place on the shelf, what data it keeps and sends, and what its feedback box asks | Home page, menus, live check, feedback box, [Where the data lives](data.md) |
| `card.html` | A small picture | Home page |
| `index.html`, `app.js` | The screen | `/rate/` |
| `sums.js` | The sums, with no mention of the page | `/rate/sums.js` |
| `docs.md` | How it works, sources and limits | `/docs/rate` |
| `help.md` | One `##` heading for each question people ask | `/help/rate` |
| `dev.md` | How to reuse the code | `/dev/rate` |

You don't edit the home page, Docs, Dev, Help, the find box, the sitemap, the live check or Casper. They all read these files.

## Rules

- Nothing may send what a visitor types anywhere, unless the page says so next to the box and the [privacy page](privacy.md) explains it.
- If it needs a server, add `functions/api/rate.js` and put `"api": "/api/rate"` in `app.json`. It must answer a plain visit with `{"ok":true}`, so the live check can watch it.
- To let people email a report, add `report.js` with `fromNumbers`, `plain`, `html`, `page` and `about`, as Loan check does. The PDF is attached for you. Then put `{{email}}` at the end of `index.html` and call `email()` from `/send.js`. The report must be written from numbers or fixed choices, never from text someone typed.
- To give people a PDF, draw one page as `src/apps/loan/page.js` does. `preview()` from `/paper.js` shows it on the screen, and `file()` makes the PDF. Reports can use plain English letters, numbers and ₹. Anything else needs adding in `scripts/report-parts.py`.
- Every app has `{{feedback}}` near the end of its page. The question and the choices come from `feedback` in `app.json`. `low` is for a rating of 1 to 3 and `high` for 4 or 5. Pick choices that would change what you build next.
- If someone might want to keep or share what they picked, add a link that opens it, with the choices after a `#`, as `toLink` and `fromLink` in Loan check do. Never put a visitor's numbers before the `#`.
- If it adds a running cost, write the monthly cost in the pull request first.

## Before it goes live

- Test the sums against a second method, written separately.
- Test the page the way a person would use it. Fit, contrast and links are checked for every page already.
- Every claim has a source, and the page says where it could be wrong.
- Add a line to the [changelog](changelog.md).
- Run `npm run build`, then `npm run check && npm test && npm run test:e2e`.
