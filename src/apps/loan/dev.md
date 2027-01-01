# Loan check, for developers

The loan sums are one small file with no dependencies. Use them in your own thing.

## Use the sums

The file is [`/loan/sums.js`](/loan/sums.js).

```js
import { Sums } from "./sums.js";

const emi  = Sums.emi(3500000, 8, 240);        // 29275.40
const owed = Sums.owed(3500000, 8, 240, 60);   // after 5 years
const now  = Sums.run(owed, 8, emi);           // months and interest left
const more = Sums.run(owed, 8, emi, { more: 3000 });
```

## Files

| File | What |
| --- | --- |
| `index.html` | The page |
| `app.js` | The screen: inputs, chart and buttons |
| `sums.js` | The sums. It never touches the page |
| `report.js` | What it says, in words. The page, the PDF, the message and the email all use it |
| `page.js` | The one-page PDF, drawn with [`/pdf.js`](/pdf.js) |
| `tests/loan.test.mjs` | The sums against a second method, on 200 made-up loans |
| `tests/loan.spec.mjs` | The page, on a phone and a laptop |

## What runs where

The PDF is made in the browser, with no library: its words are real text, so you can search and copy them. The same code makes the one that's attached to an email.

Everything runs in the browser, except feedback and "Email it to me". Feedback sends the rating, the choice and the note to `/api/feedback`, never the loan numbers. Email sends the numbers and the address to `/api/email`, which writes the same report and sends it. The address and the numbers aren't saved or logged.
