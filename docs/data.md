# Where the data lives

Every kind of data on russel.in, where it sits, for how long, and who can see it.

## In short

There are no accounts. There is no list of visitors, users or email addresses. The one database holds feedback, without names, daily totals of visits from tagged links, and what Casper knows.

## App by app

<!-- apps -->

Each app says this about itself in its `app.json`, and the checks refuse an app that doesn't.

## Everything else

| What | Where it sits | How long | Who can see it |
| --- | --- | --- | --- |
| An emailed report, with the address it went to | Resend, the service that delivers it | 30 days | The person who gets it, and Russel, in his Resend account |
| Your rating, and a note if you write one | A Cloudflare database, with the day and the app. No name, IP address or device | One year | Russel |
| A message you send Russel | WhatsApp, on his phone and yours | Until one of us deletes it | You and him |
| Visits from a tagged link: the day, the page, where it was posted, and a total | A Cloudflare database | One year | Russel, as totals |
| Visits: the page, country, type of device and where you came from | Cloudflare Web Analytics, with no cookies | Set by Cloudflare | Russel, as totals |
| Technical details, such as your IP address | Cloudflare, which hosts the site | Set by [Cloudflare](https://www.cloudflare.com/privacypolicy/) | Cloudflare. Russel sees totals, not people |
| The code and these docs | [GitHub](https://github.com/russelnickson/russel.in) | For good | Everyone |
| Casper's notes, his tests and how he speaks | A Cloudflare database | Until they're changed | Russel. The notes marked live reach you through his answers |
| The way in to the console: Russel's address, codes and sign-ins, all scrambled | A Cloudflare database | Codes for 10 minutes, a sign-in for 14 days | Nobody can read them back | <!-- admin -->
| Keys | Cloudflare's secret store | Until they're changed | Nobody can read them back |

## What can be counted

Cloudflare Web Analytics shows how many times each page was opened, and from which countries and kinds of device. It can't show who you are, what you typed, or whether you took a report. Ad blockers hide some visits, so the real number is a bit higher.
