# Step by step

The whole procedure, from a question to a live app and the care it needs after. Follow it in order.

## 1. Pick the question

1. Write one line: who it's for, and what they'll know in 30 seconds that they didn't before.
2. Look for a good free tool that already does it. If there is one, stop here.
3. Write down where it could be wrong. If that list is longer than the use, stop here too.

**Done when** the line reads well aloud to someone who has never heard of the idea.

## 2. Settle cost and data first

1. List what it runs on. If anything adds a running cost, write the monthly cost and wait for Russel's yes.
2. List what it keeps and what it sends. The best answer is "nothing leaves the device".
3. A new kind of data about visitors, a secret, a DNS change or a message to people also waits for Russel's yes.

**Done when** both lists could go straight into `app.json`.

## 3. Start the app

1. Make a branch.
2. Run `npm run new -- rate "Rate check"`. It makes the folder, its docs, its help and its first tests.
3. Work through the TODOs. The check fails until they're gone. [Adding an app](adding-an-app.md) explains each file.

**Done when** `npm run check` passes.

## 4. Build it

1. Write the sums in `sums.js`, with no mention of the page. Test them against a second method, written separately.
2. Draw the page for a phone 320 pixels wide. Then let it grow.
3. Give every claim a source, and say on the page where it could be wrong.
4. Save a visitor's choices on their device, with a clear way to remove them.

**Done when** the two methods agree, and someone can get their answer with one thumb.

## 5. Make it look like the lab

1. Keep the `{{open}}` line that `npm run new` puts at the top, with your title and one line in it. That opens the page in the studio, at night, with Casper by the window.
2. Put what people read on warm paper, and pictures on night.
3. Use what's in `src/style.css` before adding anything: Inter, square corners, round dots, one spark of red.
4. Draw the name once, top left. One leaf in a name, never two.
5. Move things slowly, and only when it helps. Everything stops with reduced motion.
6. Show one Casper at a time. He's whole, never cut by an edge, never in a circle.

**Done when** the page beside the home page looks like the next room.

## 6. Write the words

1. Say what the visitor gets, then stop.
2. Speak about the apps, or as Casper. Not as "I", except where the visitor is the one speaking ("I borrowed").
3. Plain UK English. No long dashes and no hype. Money in lakh and crore.
4. Let a button say what it does: "Get the PDF", not "Submit".
5. Let an error say what happened and what to do next.
6. Read it aloud. If it sounds like a station announcement, write it again.

**Done when** nothing can be taken out.

## 7. Chat and pop-ups

They share one drawer, `drawer()` in `src/casper.js`. Don't write another.

| | Phone | Laptop |
| --- | --- | --- |
| Where it opens | From the bottom | Chat in the corner, email in the middle |
| How it closes | The x, a tap outside, or a pull down | The x, a click outside, or Escape |
| The keyboard | The chat fills what is left of the screen. Other drawers move up | The box you type in shows, and nothing overlaps |
| After a tap | No ring round the button it came from | The ring shows again at the next Tab |

1. Ask for one thing on each screen.
2. Closing never loses what someone typed or sends anything.
3. After it closes, the cursor goes back to where it was.
4. Show that something is happening within a second, and give a way to stop it.
5. Every screen has four states: empty, working, done and went wrong. Draw all four.

**Done when** you've opened and closed it every way in the table.

## 8. Teach Casper

1. He reads `docs.md` and `help.md` by himself, so answer there the questions people will ask.
2. Put three good first questions in `asks` in `app.json`.
3. If his rules changed, run `node scripts/ask.mjs <preview address>` and read every answer.
4. A note Russel hasn't approved stays a draft in the console.

**Done when** he answers the three questions and shows where each answer came from.

## 9. Search, AI answers and sharing

The build does most of this from the page itself: the address, the sitemap, the schema.org facts, `/llms.txt`, and the words behind the sharing picture. Your part:

1. Write the title as the question or job someone would search for, in 60 characters or so.
2. Write the description as what they'll get, in 160 or so. No two pages share one.
3. Write each `##` heading in `help.md` in the words people use. Put the answer in its first sentence. That's what search and AI tools lift out.
4. Make a sharing picture: add it to `scripts/og.mjs`, run `npm run pictures -- og-rate`, and put `image` and `alt` at the top of `index.html`.
5. Keep a page for builders out of search by adding it to `quiet` in `src/site.json`. Dev pages are out already.
6. Keep anything about running the site off it. A new file in `docs/` isn't shown until `docs` in `src/site.json` lists it, and a line that ends in `<!-- admin -->` stays on GitHub.
7. Never hide a page with `robots.txt`. A page a search engine can't read can't say "leave me out".

AI search tools can read the site. Crawlers that collect text to train AI models are turned away, by a setting in Cloudflare (AI Crawl Control), not by this repository.

**Done when** the preview link, sent to yourself on WhatsApp, makes you want to tap it.

## 10. Counting visits

1. Cloudflare counts visits by itself. It uses no cookies.
2. Anywhere you post a link, tag it: `?utm_source=linkedin&utm_medium=post&utm_campaign=rate`. [Running it](operations.md) shows how to read the totals.
3. Give the feedback box one question and choices that would change what gets built next.
4. Add no other counter.

**Done when** a tagged link to the preview opens the app as usual.

## 11. Check everything

Run `npm run build`, then `npm run check && npm test && npm run test:e2e`.

| The computer checks | On |
| --- | --- |
| Every link and place on the site leads somewhere | Every page |
| Title, description, sharing picture and its words, schema.org facts, sitemap | Every page |
| No long dashes, old names or unfilled blanks | Every page |
| The page with its styles, scripts and font is under 260 KB before compression | Every page |
| Fits at 320 pixels, contrast, labels, the order of headings | Every page, on a small phone, a phone and a laptop |
| Sums, sending, chat, drawers, feedback and tagged links | Each app |
| No secrets in the files | The whole repository |

Then look for yourself, on a real phone:

1. Open it from a WhatsApp message, not from a bookmark.
2. Use it with one thumb, then turn the phone on its side.
3. Open the chat and the email screen with the keyboard up. Nothing important is covered.
4. Turn on reduced motion. Nothing moves, and nothing is missing.
5. Type something silly. It answers kindly.
6. Run Lighthouse in Chrome, with the phone setting. 90 or more for speed, 100 for the rest.

**Done when** both lists are clean. If one fails, fix the cause. Never skip a test to get past it.

## 12. Ship one thing at a time

1. One pull request for one change someone could describe in a sentence.
2. Add a line to the [changelog](changelog.md), one to `PROGRESS.md`, and one to [Decisions](decisions.md) if you chose between two ways.
3. Open the pull request, and wait for all four checks to go green.
4. Look at the Cloudflare preview on a phone.
5. Merge. russel.in changes within a minute or two.
6. Wait for the live check to pass before starting the next one.

**Done when** the live check on GitHub says "All well".

## 13. If something goes wrong

1. Undo first: Cloudflare, Workers & Pages, `russel-in`, Deployments, the last good one, "Rollback to this deployment".
2. Revert the pull request, so `main` matches what's live.
3. Find the cause. Write the test that would have caught it. Then fix it.

## 14. Looking after it

| When | What |
| --- | --- |
| Every morning, by itself | The live check opens every app and its pages. Trouble opens an issue labelled `outage` |
| Every Monday, by itself | The link check looks for pages we point at that have gone. GitHub emails when it finds one |
| Every week, ten minutes | Read the feedback and the tagged links in the [console](operations.md). Look at Web Analytics with bots left out |
| Every month | In Google Search Console, look at what people searched for and which pages are in. A question with no good answer here goes in `help.md`, or becomes the next app |
| Every month | Ask Casper's tests in the console. Check that rates and rules quoted in the docs are still right |
| Every two months | Check that scheduled checks are still on. GitHub pauses them after 60 quiet days |
| Once a year | Renew the domain. Read [Privacy](privacy.md) against what the site really does |

## 15. When the name or address changes

1. Change `name`, `line` or `url` in `src/site.json`.
2. Redraw the wordmarks and pictures, in the order given in [Running it](operations.md).
3. Connect the new address in Cloudflare, and forward the old one, page to page.
4. Tell Google Search Console about the move.
5. Leave email on `mail.russel.in`, unless there's a reason to move it.
