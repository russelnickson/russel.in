# russel.in

Curious Techi: small things Russel Nickson builds to work everyday stuff out. Free, no sign-up, no strings attached.

- **Live:** https://russel.in
- [Loan check](https://russel.in/loan/), which shows where your home loan EMI has gone and what you can do about it
- [AI twin](https://russel.in/twin/), which answers questions about the apps, in Russel's voice

## Run it

```bash
npm install
npm run dev        # http://localhost:4321
```

Before a pull request:

```bash
npm run build && npm run check && npm test && npm run test:e2e
```

`npm run check` fails until the built files in `public/` and `functions/lib/` are added to git.

## Add an app

```bash
npm run new -- rate "Rate check"
```

Everything about an app lives in `src/apps/<app>/`. The home page, Docs, Dev, Help and the AI twin pick it up by themselves. See [adding an app](docs/adding-an-app.md).

## Docs

They're in [`docs/`](docs) and at https://russel.in/docs/. Start with [how it's built](docs/architecture.md), [running it](docs/operations.md) and [adding an app](docs/adding-an-app.md). What's done and next is in [PROGRESS.md](PROGRESS.md).

Merging to `main` puts the site live through Cloudflare Pages.
