# Decisions

What was chosen and why, newest last.

| No. | Date | Decision | Why |
| --- | --- | --- | --- |
| D1 | 1 Jan 2027 | russel.in is a shelf of small apps, not a profile page. It replaces the December site with the AI twin | Something useful beats something about a person |
| D2 | 1 Jan 2027 | No sign-up and no strings attached | People can use it and leave |
| D3 | 1 Jan 2027 | A small build script, with the built site kept in the repository | It works with the Cloudflare setup already there, and there's no framework to keep up to date. CI refuses a change whose built files are out of date |
| D4 | 1 Jan 2027 | Numbers stay on the visitor's device | A loan is private, and nobody else needs to see it |
| D5 | 1 Jan 2027 | A report instead of comments | People want to take their numbers to the bank, not write to strangers |
| D6 | 1 Jan 2027 | The report goes through the visitor's own email or WhatsApp | It costs nothing and nobody else sees it. An email service comes only if people need one |
| D7 | 1 Jan 2027 | Help is a WhatsApp message to Russel | It's the quickest way to reach him |
| D8 | 1 Jan 2027 | Docs, tests and code are open to read | So anyone can check the sums |
| D9 | 1 Jan 2027 | Each app is one folder, and the site fills in its own lists | More apps are coming. Nothing should depend on someone remembering to edit five pages |
| D10 | 1 Jan 2027 | The AI twin is back, as an app. It learns from the docs and help pages | It can explain each new app without being taught again |
| D11 | 1 Jan 2027 | The twin talks about the apps and how Russel thinks, not his career | The site is about the apps. People can message him for the rest |
| D12 | 1 Jan 2027 | The twin runs on a free model with a daily limit, and nothing typed is saved | It can't run up a bill, and your questions are yours |
| D13 | 1 Jan 2027 | The twin never does your sums | AI is bad at arithmetic. Loan check is tested |
| D14 | 1 Jan 2027 | The report can be emailed: you type an address and it's sent once. This changes D6 | People expect it. It falls back to your own email app if sending is off |
| D15 | 1 Jan 2027 | The server writes the email from numbers, never from text it's given | So nobody can use the site's address to send their own words to someone |
| D16 | 1 Jan 2027 | Resend delivers it, on the free plan, from mail.russel.in | ₹0 for up to 100 a day, and then it stops. Cloudflare's own sender needs the paid plan to email visitors, which would also take the cap off the AI twin |
| D17 | 1 Jan 2027 | Every app states what it keeps and what it sends | So the picture stays true as apps are added |
| D18 | 1 Jan 2027 | Count visits with Cloudflare Web Analytics, and nothing else | It helps to know which apps people use. It's free, has no cookies and needs no upkeep |
| D19 | 1 Jan 2027 | The app makes the PDF itself, on the visitor's device | A phone's print window adds its own margins and splits the page. This is always one A4 page, and nothing is uploaded |
| D20 | 1 Jan 2027 | The page and the WhatsApp message are shown before you take them | You can see what you'll get, and what someone else will see |
| D21 | 1 Jan 2027 | Each app asks how clear things are now, on a lamp with five steps, then one question that depends on the answer | The point is to know if it helped, not to collect stars. Ratings are private: still no public comments |
| D22 | 1 Jan 2027 | Feedback goes into Cloudflare D1, with the day but no name, address or device, and is deleted after a year | ₹0, in the account the site already uses, and it stops at its limit instead of charging |
| D23 | 1 Jan 2027 | On a phone, "Share via WhatsApp" sends the PDF with a short note. On a computer it sends a link that opens the report. This changes the message in D20 | WhatsApp's links carry only words, never a file. A phone's share menu can carry one |
| D24 | 1 Jan 2027 | The PDF is drawn as shapes and real text by our own small writer, in the browser and on the server | The emailed PDF and the downloaded one are the same file, sharp at any size and about 45 KB |
| D25 | 1 Jan 2027 | Every script and stylesheet has the build's name in its address | Browsers keep files for four hours. On 1 January, a phone ran an old script on the new page and the boxes came up empty |
| D26 | 1 Jan 2027 | A link can open Loan check with its numbers and ticks. They sit after the `#`, and are made only when asked for | Browsers don't send that part to a server. Changing the address with every move would put a loan in the browser's history and within reach of the visit counter |
| D27 | 1 Jan 2027 | Tagged links (UTM) are counted in our own database, as daily totals. This adds to D18 | Cloudflare Web Analytics doesn't record UTM. A total says which post worked, and nothing about who came |
| D28 | 1 Jan 2027 | The AI twin is now Casper, a small ghost who speaks for Russel. This replaces D10's name and look, and keeps D11 to D13 | People talk to someone kind more easily than to a tool |
| D29 | 1 Jan 2027 | Casper is our own drawing, with no film art, lines or tagline | The name belongs to a well-known film character, and its owner holds trademarks. Changing the name later touches one folder |
| D30 | 1 Jan 2027 | Casper numbers his sources, and the code takes quotation marks off words that aren't in his notes | An AI can sound sure and be wrong. You should be able to check |
| D31 | 1 Jan 2027 | What he knows lives in the database, edited in a private console | A note can be fixed in a minute, without a release | <!-- admin -->
| D32 | 1 Jan 2027 | The way in to the console is a code sent by email, with no password | There's nothing to remember or leak, and it uses the sender we already have | <!-- admin -->
| D33 | 1 Jan 2027 | The judge of his tests is a different maker's model | Whoever did the work shouldn't be the one who checks it |
| D34 | 1 Jan 2027 | Small movements only: they never block a tap, and they stop if your device asks for less motion | They should be felt, not noticed |
| D35 | 1 Jan 2027 | The site is called Tinker Labs, with the line "Experiments in AI, architecture, and systems by Russel". The lit dot moves to the i in Tinker | It says what this is: things are tried, and the working is shown. It leaves room for more than money apps |
| D36 | 1 Jan 2027 | The name always travels with "by Russel" or russel.in, and the address stays russel.in | Other people use similar names, so the name alone wouldn't find the site |
| D37 | 1 Jan 2027 | Casper has no lamp and no circle around him. He just floats, whiter and with a soft shadow on light pages. The rating box dims and brightens him instead | The lamp belongs to the robot and the i in Tinker. In a circle he looked boxed in |
| D38 | 1 Jan 2027 | The small Casper peeks over the bottom edge, ducks while you scroll, and stays down when a bigger Casper is on the screen | [Baymard's tests](https://baymard.com/blog/live-chat-usability-issues) found floating chat buttons often cover what people are reading, most of all on phones |
| D39 | 1 Jan 2027 | Casper's card on the home page shows him answering one question, with his source | It shows what he does, not only what he looks like |
| D40 | 1 Jan 2027 | Loan check shows only the report. The WhatsApp message isn't drawn any more, and its note is in a tooltip. This changes D20 | The two pictures said the same thing. WhatsApp shows the message before you send it |
| D41 | 1 Jan 2027 | In the name, the i is short and red, and stands under the arm of the T. This changes the dot in D35 | With only the dot lit, the T and i looked spaced out, and the dot got lost at small sizes |
| D42 | 1 Jan 2027 | The name is drawn in Poppins with a tall t, and the dot of the i is a red leaf. There is only ever one leaf in a name. This replaces D41 | It reads as one word, and the leaf is easy to remember |
| D43 | 1 Jan 2027 | The home page opens on a dark studio in 3D, lit only by Casper. The robot is gone | The robot and the lamp were too much to look at. One calm room and one ghost say more |
| D44 | 1 Jan 2027 | The studio is drawn with three.js, fetched after the words and a still picture. Where it can't run, or someone asks for less motion or less data, the still stays | The page is useful before the 3D arrives, and never waits for it. It costs nothing to run |
| D45 | 1 Jan 2027 | You can ask Casper straight from the banner | He is how a visitor finds things here |
| D46 | 1 Jan 2027 | The name sits once, top left. The foot has only the address and one short line | Saying the name again told nobody anything new |
| D47 | 1 Jan 2027 | The small Casper floats whole in the corner, and fades while you scroll. This changes D38 | Peeking over the edge looked like a mistake on a phone |
| D48 | 1 Jan 2027 | Casper's chat is one dark panel. One box to type in, with send inside it, which turns into stop while he answers | The old one had a label, a box, a button and three lines of small print, and they ran into each other |
| D49 | 1 Jan 2027 | On a phone it's a drawer. It closes with the x, a tap outside, or a pull down, and the keyboard waits until you tap the box | Opening the keyboard straight away hid the questions he suggests |
| D50 | 1 Jan 2027 | A long answer grows below your question, and he offers two things to ask next | You read from the top, at your own pace |
| D51 | 1 Jan 2027 | The email screen asks one thing, in the same drawer as Casper's chat. Closing it while it's sending doesn't stop it: a line at the foot of the page says how it went | One pattern for everything that opens over a page, so it only has to be learned once |
| D52 | 1 Jan 2027 | Casper is on the PDF and in the email, in place of the robot | The same ghost from the first page to the last |
| D53 | 1 Jan 2027 | Every page opens in the same dark room, then turns to paper for reading. Pressing Casper in the picture opens his chat, and the small one comes back once the picture has scrolled away | One place, wherever you come in. Dark suits a picture, and paper suits reading |
| D54 | 1 Jan 2027 | Casper's own page is the studio, with the chat in it | You're talking to him where he lives |
| D55 | 1 Jan 2027 | The words speak about the apps and Russel, not as "I" | The apps are the point. Casper answers from these pages, and he isn't Russel |
| D56 | 1 Jan 2027 | Search engines get the apps, their help and how they work, privacy, how it's built and decisions. Dev pages, running it, adding an app, the data table and the changelog say noindex | A visitor searching for an EMI answer should land on the app, not on notes for builders. The list is "quiet" in `src/site.json` |
| D57 | 1 Jan 2027 | Every page tells search engines and AI tools what it is in schema.org form, and `/llms.txt` holds the apps and help in plain text. Both are written by the build from the page itself | Nobody has to remember it for a new app, and it can't say something the page doesn't. No proof yet that AI tools read llms.txt, but it costs nothing |
| D58 | 1 Jan 2027 | On a slow connection (2G or 3G) the studio stays a picture | The 3D room is about 200 KB to fetch. The words and the apps matter more |
| D59 | 1 Jan 2027 | The check before every merge also covers titles, descriptions, sharing pictures, the sitemap and page weight (260 KB before compression). Links to other sites are checked every Monday | What isn't checked drifts |
| D60 | 1 Jan 2027 | One procedure, [Step by step](sop.md), from a question to looking after a live app, with a "done when" for each step | So the tenth app gets the same care as the first, whoever builds it | <!-- admin -->
| D61 | 2 Jan 2027 | Each way to take a report away is a row with its own line of explanation. The tooltip is gone. This changes D40 | A question mark beside one button made the three uneven, and hid what people need to know |
| D62 | 2 Jan 2027 | Casper is in the first picture the page shows, not brought in by the 3D room | Someone who scrolls at once would miss him |
| D63 | 2 Jan 2027 | Pages for running the site are only on GitHub. Single lines can be kept there too | Visitors don't need them. The old addresses lead to GitHub | <!-- admin -->
| D64 | 2 Jan 2027 | The ring round a button shows for people using a keyboard, not after a tap | On a phone it was only an orange box round Casper |
| D65 | 2 Jan 2027 | The live room replaces the picture in the same pose and at a sharpness chosen before it shows. Then Casper makes one quick dash, and goes to the cursor or the touch | The change looked hazy. The dash shows people that he moves |
