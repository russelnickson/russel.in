# How it's built

Plain HTML, CSS and JavaScript, with no server and no database behind it.

## The idea

Each app runs fully in your browser. That keeps your numbers on your device, keeps the site fast on a phone, and costs nothing to run.

## Where things are

| Path | What |
| --- | --- |
| `src/pages/` | The home, dev, help and not-found pages |
| `src/loan/` | Loan check: the page, `app.js` for the screen, `sums.js` for the sums |
| `src/style.css` | One stylesheet: colours, type and every component |
| `src/assets/` | Fonts, the two wordmarks, the robot and the sharing pictures |
| `src/site.json` | Name, menu, WhatsApp number and the list of docs |
| `docs/` | These pages. The site shows the same files you read on GitHub |
| `scripts/` | Build, local server, checks and sharing pictures |
| `tests/` | The sums, and the pages on a phone and a laptop |
| `public/` | The built site. Never edit it by hand |

## Rules I keep to

- The sums don't touch the page, and the page doesn't do sums. So the sums can be tested alone.
- No third-party code reaches the browser. The one font is served from here.
- The security rules in `src/_headers` let the page load files only from this site.
- Phone first: it works at 320 pixels wide, and everything you tap is easy to hit.
- Pages meet WCAG 2.2 AA as far as automatic checks can tell.

## How it goes live

```
pull request ──> checks on GitHub + a preview on Cloudflare Pages
merge to main ──> Cloudflare Pages serves public/ at russel.in
              └─> live check confirms that version is the one being served
```

See [Running it](operations.md).
