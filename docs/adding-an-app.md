# Adding an app

The steps I follow each time I build a new small thing.

## Before building

Write one line: who it's for, and what they'll know in 30 seconds that they didn't before. If a good free tool already does it, don't build it.

## Building

1. Make a folder in `src/`, such as `src/rate/`. It becomes `russel.in/rate/`.
2. Add `index.html`. It starts with a comment that gives the title, description, theme and script.
3. Put the sums in their own file, with no mention of the page.
4. Put the screen in `app.js`. Nothing may send a visitor's numbers anywhere.
5. Add it to the list on the home page, `src/pages/index.html`.
6. Write `docs/how-<name>-works.md` with the sums, sources and limits, and add it to `docs` in `src/site.json`.

## Before it goes live

- Test the sums against a second method, written separately.
- Add a page test for a phone and a laptop.
- Every claim has a source, and the page says where it could be wrong.
- Add a line to the [changelog](changelog.md).
- Run `npm run build`, then `npm run check && npm test && npm run test:e2e`.
