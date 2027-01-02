# How it's built

Plain HTML, CSS and JavaScript. One small database holds feedback, a count of tagged links, and Casper's notes.

## The idea

Each app runs in your browser wherever it can. That keeps your numbers on your device, keeps the site fast on a phone, and costs nothing to run. Only Casper, the emailed report and feedback need a server, and each is one small function.

Each app is one folder that holds everything about it: the page, the sums, the docs, the help and the notes for developers. The build reads the folders and fills in the rest of the site. So the tenth app is no harder to add than the second.

## Where things are

| Path | What |
| --- | --- |
| `src/apps/<app>/` | Everything about one app. See [Adding an app](adding-an-app.md) |
| `src/pages/` | The home, docs, dev, help and not-found pages |
| `src/help.md` | Questions about the whole site |
| `src/find.js` | The find box on Docs, Dev and Help |
| `src/send.js` | "Email it to me", for any app |
| `src/pdf.js`, `src/paper.js` | A one-page PDF in the site's look, for any app, and its preview. The email uses the same one |
| `src/report-parts.js` | The font and drawings a report needs. Made by `scripts/report-parts.py` |
| `src/feedback.js` | The feedback box, for any app |
| `src/from.js` | Counts a visit from a tagged link, on every page |
| `src/casper.js` | Casper on the page: his moods, the chat, and the small one in the corner |
| `src/console.js` | The private console at `/console`. See [Running it](operations.md) | <!-- admin -->
| `db/` | The tables: feedback, visits from tagged links, and Casper's notes, tests and sign-ins |
| `functions/api/` | The server parts: Casper, sending a report, saving feedback, and counting tagged links |
| `functions/lib/` | `casper.js` is Casper's rules and how he finds his notes. The build writes the others: what he was built knowing, which apps have a report to send, and what each feedback box offers |
| `src/style.css` | One stylesheet: colours, type and every component |
| `src/assets/` | Fonts, the wordmarks, Casper and the sharing pictures |
| `src/room/` | The 3D studio on the home page and Casper's: its source, the bundle made from it, and its still pictures. Two of them open every other page |
| `src/studio.js` | Brings the studio to life, or leaves the picture where 3D would be slow |
| `src/site.json` | Name, menu, WhatsApp number and which docs are shown, under which heading. The rest of `docs/` stays on GitHub |
| `docs/` | The docs about the site itself. The same files you read on GitHub |
| `wrangler.toml` | Cloudflare settings |
| `scripts/` | Build, new app, local server, checks, live check, link check and sharing pictures |
| `tests/` | One set for each app, and one for every page on a phone and a laptop |
| `public/` | The built site. Never edit it by hand |

## What the build fills in

```
src/apps/loan/ ──> /loan/            the app
                   /docs/loan        how it works
                   /help/loan        questions
                   /dev/loan         for developers
                   home, Docs, Dev and Help lists
                   find box, sitemap, llms.txt, live check, Casper
```

Every script and stylesheet address ends in the build's name, such as `?v=5d19633c213c`. So a browser can't run an old script on a new page.

## The rules it keeps

- The sums don't touch the page, and the page doesn't do sums. So the sums can be tested alone.
- The only third-party code is Cloudflare's visit counter. The one font is served from here.
- The security rules in `src/_headers` let the page load files only from this site, plus that counter.
- Phone first: it works at 320 pixels wide, and everything you tap is easy to hit.
- Pages meet WCAG 2.2 AA as far as automatic checks can tell.

## How it goes live

```
pull request ──> checks on GitHub + a preview on Cloudflare Pages
merge to main ──> Cloudflare Pages serves public/ at russel.in
              └─> live check confirms that version is the one being served
```

See [Running it](operations.md). <!-- admin -->
