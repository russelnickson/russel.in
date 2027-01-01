// Written by scripts/build.mjs from the docs and help pages. Don't edit it here.
export const ABOUT = "- I'm the AI twin of Russel Nickson, who builds russel.in under the name Curious Techi.\n- Russel builds small, free things to work everyday stuff out. No sign-up, no strings attached.\n- Russel is still learning and says so. He'd rather be corrected than sound clever.\n- He built Loan check because he was going through his budget at the end of the year, looked into his own home loan, and is course correcting it now.\n- His view on loans: a bigger EMI over fewer years can save a lot of interest, but it's also a bigger commitment every month. So it depends on what you can keep paying.\n- How he looks at a problem: put the real numbers in, look at what you can still change, then ask the bank better questions.\n- What he might build next: loan eligibility, rate of interest, and IRR. None of these is built yet, and there are no dates.";
export const APPS = "- Loan check (/loan/): See how much of your EMI has gone to interest, what’s left, and what you can do about it.\n- AI twin (/twin/): Ask about anything I’ve built, or how I’d think it through. It’s an AI that talks like me. It isn’t me.";
export const PARTS = [
 {
  "app": "Loan check",
  "path": "/docs/loan",
  "title": "What you put in",
  "text": "- What you borrowed, for how many years, how long you’ve been paying, and the rate now. - If you have them, your exact EMI and what you still owe. These replace my estimates."
 },
 {
  "app": "Loan check",
  "path": "/docs/loan",
  "title": "The sums",
  "text": "Interest is worked out every month on what you still owe. Your EMI pays that interest first, and the rest comes off the loan. What How EMI P × r ÷ (1 − (1 + r)^−n) , where P is what you borrowed, r is the yearly rate ÷ 12, and n is the number of months Interest paid so far Every EMI paid, minus what came off the loan Interest still to come The loan is run month by month from today until it’s paid off What you’d save The same run with your changes, compared with the run without them When you pay extra, I keep the EMI the same and let the loan end sooner. One extra EMI a year is paid every 12th month from now. A one-off payment is made today. A lower rate starts today. Amounts are rounded for reading. A month with a part payment at the end counts as a month."
 },
 {
  "app": "Loan check",
  "path": "/docs/loan",
  "title": "Example",
  "text": "₹35 lakh at 8% over 20 years has an EMI of ₹29,275. After 5 years you’ve paid ₹17.6 lakh. Of that, ₹13.2 lakh was interest and ₹4.4 lakh came off the loan. So ₹75 of every ₹100 went to interest."
 },
 {
  "app": "Loan check",
  "path": "/docs/loan",
  "title": "Where it can be wrong",
  "text": "- Without your exact EMI and balance, I assume the rate never changed. - With them, I assume you’ve paid the same EMI every month so far. - It leaves out tax, charges, insurance and missed payments. - It doesn’t work for loans sold at a flat rate."
 },
 {
  "app": "Loan check",
  "path": "/docs/loan",
  "title": "What I say about bank rules",
  "text": "Claim Source No charge for paying early on a floating-rate loan to an individual, not for business, sanctioned or renewed since 1 January 2026 Upstox on the RBI rule When a floating rate resets, you can choose a higher EMI, a longer loan, or both, and the bank must send a statement every quarter RBI circular The RBI’s own rate went up in December 2026 PSU Connect Checked on 1 January 2027. Rules change, so ask your bank."
 },
 {
  "app": "Loan check",
  "path": "/docs/loan",
  "title": "How it’s tested",
  "text": "Every change runs the sums on 200 made-up loans and compares them with a second method, written separately. It also checks that interest paid plus interest still to come adds up to the whole. See tests/loan.test.mjs ."
 },
 {
  "app": "Loan check",
  "path": "/help/loan",
  "title": "Why doesn’t it match my bank?",
  "text": "Most likely the rate changed since you took the loan, and I assumed it didn’t. Open \"I know my exact EMI and balance\" and put in the numbers from your bank’s app or statement. If it’s still off, your bank’s statement is the one that counts."
 },
 {
  "app": "Loan check",
  "path": "/help/loan",
  "title": "Which loans does it work for?",
  "text": "Any loan with a monthly EMI where interest is charged on what you still owe: home, car or personal. It won’t match a loan sold at a \"flat rate\", where interest is charged on the full amount for the whole term."
 },
 {
  "app": "Loan check",
  "path": "/help/loan",
  "title": "Who can see my loan numbers?",
  "text": "Nobody. They stay in your browser, on your device. They leave it only if you share the report or its link, have it emailed, or add it to a message to me. \"Clear them\" on the Loan check page removes them."
 },
 {
  "app": "Loan check",
  "path": "/help/loan",
  "title": "What happens to my email address?",
  "text": "It’s used once, to send you the report. I don’t save it or add you to a list. Resend, the service that delivers the email, keeps a copy for 30 days. You can use your own email app instead."
 },
 {
  "app": "Loan check",
  "path": "/help/loan",
  "title": "My email didn’t arrive. What now?",
  "text": "Give it a few minutes and look in spam. Check the address for a typo and send it again. Each address can get three different reports in 24 hours."
 },
 {
  "app": "Loan check",
  "path": "/help/loan",
  "title": "How do I save the report as a PDF?",
  "text": "Tap \"Get the PDF\". On a phone, your share menu opens with the file, so you can send it on WhatsApp or save it. On a computer, it goes to your downloads. It’s always one A4 page, and it’s made on your device."
 },
 {
  "app": "Loan check",
  "path": "/help/loan",
  "title": "How do I send the PDF on WhatsApp?",
  "text": "On a phone, tap \"Share via WhatsApp\", pick WhatsApp in the menu, then choose who gets it. Some phones drop the message and send only the PDF. On a computer, the message has a link that opens your report with your numbers in it. To send the PDF from there, get it first and attach it in WhatsApp."
 },
 {
  "app": "Loan check",
  "path": "/help/loan",
  "title": "Can I save or share my numbers as a link?",
  "text": "Yes. Tap \"Copy a link with my numbers\". The link opens Loan check with the same numbers and ticks. Anyone who has the link can see them, so share it with care. Opening it doesn’t replace the numbers saved on that device unless something is changed."
 },
 {
  "app": "Loan check",
  "path": "/help/loan",
  "title": "What happens to my rating?",
  "text": "I read it to decide what to fix or build next. It’s saved with the day and the app’s name, and nothing about you or your loan. It’s deleted after a year. I can’t write back, so message me if you’d like an answer."
 },
 {
  "app": "AI twin",
  "path": "/docs/twin",
  "title": "What it is",
  "text": "An AI model that answers in my voice. It isn’t me, and I don’t see the chat as it happens."
 },
 {
  "app": "AI twin",
  "path": "/docs/twin",
  "title": "What it knows",
  "text": "- Everything in the docs and help pages on this site, for every app. - A short note about me and how I look at things. Read the note. When I add an app, the twin learns it from that app’s own pages. For each question it gets the few parts that fit best, not the whole site."
 },
 {
  "app": "AI twin",
  "path": "/docs/twin",
  "title": "What it won’t do",
  "text": "- Your loan sums. AI is bad at arithmetic, so it sends you to Loan check, which is tested. - Tell you what to do with your money. It can explain and help you think of questions for the bank. - Talk about my career or my private life. It asks you to message me. - Make things up about me. If it isn’t in the note, it should say it doesn’t know. These are instructions to an AI, so they work most of the time, not every time."
 },
 {
  "app": "AI twin",
  "path": "/docs/twin",
  "title": "Where it can be wrong",
  "text": "- It can misread your question, or sound sure and be wrong. - It has no news and can’t look anything up. - It forgets the chat when you close the page."
 },
 {
  "app": "AI twin",
  "path": "/docs/twin",
  "title": "What happens to your question",
  "text": "It goes to Cloudflare, which runs the model, along with the last few messages so the answer makes sense. My code doesn’t save it or log it. Cloudflare says it doesn’t keep what you type or train AI on it."
 },
 {
  "app": "AI twin",
  "path": "/docs/twin",
  "title": "What it costs",
  "text": "Nothing. It uses Cloudflare’s free daily allowance. When that runs out, the twin rests until midnight UTC, which is 5.30 in the morning in India. It can’t run up a bill on the free plan."
 },
 {
  "app": "AI twin",
  "path": "/docs/twin",
  "title": "How it’s tested",
  "text": "Every change checks the page, the rules on what can be sent, and that the twin finds the right part of the site for a question. Before a change to the twin goes live, I also ask the real model a fixed set of questions and read the answers."
 },
 {
  "app": "AI twin",
  "path": "/help/twin",
  "title": "Am I talking to Russel?",
  "text": "No. It’s an AI that talks like me. To reach the real me, use \"WhatsApp me\"."
 },
 {
  "app": "AI twin",
  "path": "/help/twin",
  "title": "Can Russel read my chat with the twin?",
  "text": "No. My code doesn’t save or log what you type. Your question goes to Cloudflare to be answered, and the chat is gone when you close the page."
 },
 {
  "app": "AI twin",
  "path": "/help/twin",
  "title": "Why does the twin say it’s resting?",
  "text": "It runs on a free daily allowance. When that’s used up, it rests until midnight UTC, which is 5.30 in the morning in India. Everything else on the site still works."
 },
 {
  "app": "AI twin",
  "path": "/help/twin",
  "title": "The twin said something wrong. What should I do?",
  "text": "Trust the docs over the twin, and tell me so I can fix it. WhatsApp me, or report it on GitHub."
 },
 {
  "app": "AI twin",
  "path": "/help/twin",
  "title": "Can the twin work out my EMI?",
  "text": "It can explain how an EMI works. For your own numbers, use Loan check. AI is bad at sums."
 },
 {
  "app": "",
  "path": "/help",
  "title": "Do I need an account?",
  "text": "No. There’s nothing to sign up for, and nothing to pay."
 },
 {
  "app": "",
  "path": "/help",
  "title": "What happens to what I type?",
  "text": "It depends on the app, and each one says so on its page. Loan check keeps your numbers on your device. The AI twin sends your question to Cloudflare to be answered, and I don’t keep it. The privacy page has the details."
 },
 {
  "app": "",
  "path": "/help",
  "title": "Is this financial advice?",
  "text": "No. It’s me working things out and sharing the tool. Please check with your bank before you change anything on your loan."
 },
 {
  "app": "",
  "path": "/help",
  "title": "Can I ask for an app?",
  "text": "Yes. Message me with what you’re trying to work out. I can’t promise I’ll build it, but I like good questions."
 },
 {
  "app": "",
  "path": "/docs/privacy",
  "title": "Your loan numbers",
  "text": "They stay in your browser, on your device. Loan check saves them there so they’re still there when you come back. There’s no account, and nothing sends them anywhere unless you share or email your report. Tap \"Clear them\" on Loan check to remove them. Clearing your browser’s data does the same."
 },
 {
  "app": "",
  "path": "/docs/privacy",
  "title": "What you ask the AI twin",
  "text": "Your question goes to Cloudflare, which runs the AI, along with the last few messages in the chat. That’s the only way it can answer. My code doesn’t save it or log it, and I can’t read it. Cloudflare says it doesn’t keep what you type or train AI on it. The chat is gone when you close the page. Please leave out private details, such as account numbers. The twin can’t see your Loan check numbers."
 },
 {
  "app": "",
  "path": "/docs/privacy",
  "title": "When something else leaves your device",
  "text": "- Share via WhatsApp: on a phone, this hands your own WhatsApp the PDF and a short message. On a computer, the message has a link that opens your report. Your loan numbers are inside that link, so whoever has it can see them. They come after a \" \", a part browsers don’t send to any server. Nothing goes until you send it, and it goes to whoever you choose. - Email it to me: you type an email address. Your numbers and that address go to my server, which writes the report, makes the PDF and hands both to Resend, the service that delivers it. My code doesn’t save either one, and there’s no mailing list. Resend keeps a copy of the email for 30 days, where I could see it, and then it’s deleted. If you’d rather not, choose \"Use my own email app instead\". If sending is switched off, the button opens your own email app. - WhatsApp me: this opens a chat with me. I’ll see your number, your WhatsApp name and what you write. Your loan report is added only if you tick the box. I use it to answer you, and I’ll delete the chat if you ask. - Copy a link with my numbers: the link opens Loan check with your numbers and ticks. Anyone who has it can see them. They come after a \" \", so they aren’t sent "
 },
 {
  "app": "",
  "path": "/docs/privacy",
  "title": "Cookies and tracking",
  "text": "There are no cookies, adverts or trackers that follow you. I count visits with Cloudflare Web Analytics. A small script from Cloudflare reports which page was opened, the site you came from, your country, the type of device and browser, and how fast the page loaded. Cloudflare says it uses no cookies and doesn’t fingerprint you. It never gets what you type. An ad blocker stops it, and the site works the same. Cloudflare hosts the site. Like any host, it handles technical details such as your IP address to deliver the pages and block attacks. If a page fails to load, your browser may report the error to Cloudflare. See Cloudflare’s privacy policy. If the link you opened says where it was posted, such as \"from LinkedIn\", I add one to that day’s total for it. Nothing about you goes with it, and the totals are deleted after a year. The full list of what sits where is in Where the data lives."
 },
 {
  "app": "",
  "path": "/docs/privacy",
  "title": "Questions",
  "text": "Message me from the help page."
 },
 {
  "app": "",
  "path": "/docs/data",
  "title": "In short",
  "text": "There are no accounts. I don’t hold a list of visitors, users or email addresses. The one database holds feedback, without names, and daily totals of visits from tagged links."
 },
 {
  "app": "",
  "path": "/docs/data",
  "title": "App by app",
  "text": "App What it keeps What leaves your device Loan check Your loan numbers, in your browser on your device, until you tap \"Clear them\" Nothing by itself. A report or a link goes out only when you share it or email it AI twin Nothing. The chat is gone when you close the page Your question and the last few messages, to Cloudflare’s AI, which answers and doesn’t keep them Each app says this about itself in its app.json , and the checks refuse an app that doesn’t."
 },
 {
  "app": "",
  "path": "/docs/data",
  "title": "Everything else",
  "text": "What Where it sits How long Who can see it An emailed report, with the address it went to Resend, the service that delivers it 30 days The person who gets it, and me in my Resend account Your rating, and a note if you write one A Cloudflare database, with the day and the app. No name, IP address or device One year Me A message you send me WhatsApp, on my phone and yours Until one of us deletes it You and me Visits from a tagged link: the day, the page, where it was posted, and a total A Cloudflare database One year Me, as totals Visits: the page, country, type of device and where you came from Cloudflare Web Analytics, with no cookies Set by Cloudflare Me, as totals Technical details, such as your IP address Cloudflare, which hosts the site Set by Cloudflare Cloudflare. I see totals, not people The code and these docs GitHub For good Everyone Keys Cloudflare’s secret store Until I change them Nobody can read them back"
 },
 {
  "app": "",
  "path": "/docs/data",
  "title": "What I can count",
  "text": "Cloudflare Web Analytics shows me how many times each page was opened, and from which countries and kinds of device. I can’t see who you are, what you typed, or whether you took a report. Ad blockers hide some visits, so the real number is a bit higher."
 },
 {
  "app": "",
  "path": "/docs/architecture",
  "title": "The idea",
  "text": "Each app runs in your browser wherever it can. That keeps your numbers on your device, keeps the site fast on a phone, and costs nothing to run. Only the AI twin, the emailed report and feedback need a server, and each is one small function. Each app is one folder that holds everything about it: the page, the sums, the docs, the help and the notes for developers. The build reads the folders and fills in the rest of the site. So the tenth app is no harder to add than the second."
 },
 {
  "app": "",
  "path": "/docs/architecture",
  "title": "Where things are",
  "text": "Path What src/apps/<app>/ Everything about one app. See Adding an app src/pages/ The home, docs, dev, help and not-found pages src/help.md Questions about the whole site src/find.js The find box on Docs, Dev and Help src/send.js \"Email it to me\", for any app src/pdf.js , src/paper.js A one-page PDF in the site’s look, for any app, and its preview. The email uses the same one src/report-parts.js The font and drawings a report needs. Made by scripts/report-parts.py src/bubble.js A WhatsApp message as it will look src/feedback.js The feedback box, for any app src/from.js Counts a visit from a tagged link, on every page db/ The two tables: feedback, and visits from tagged links functions/api/ The server parts: the AI twin, sending a report, saving feedback, and counting tagged links functions/lib/ What the twin knows, and which apps have a report to send, and what each feedback box offers. The build writes them src/style.css One stylesheet: colours, type and every component src/assets/ Fonts, the two wordmarks, the robot and the sharing pictures src/site.json Name, menu, WhatsApp number and the list of site docs docs/ The docs about the site itself. The same files you read on GitHub wr"
 },
 {
  "app": "",
  "path": "/docs/architecture",
  "title": "What the build fills in",
  "text": "Every script and stylesheet address ends in the build’s name, such as ?v=5d19633c213c . So a browser can’t run an old script on a new page."
 },
 {
  "app": "",
  "path": "/docs/architecture",
  "title": "Rules I keep to",
  "text": "- The sums don’t touch the page, and the page doesn’t do sums. So the sums can be tested alone. - The only third-party code is Cloudflare’s visit counter. The one font is served from here. - The security rules in src/_headers let the page load files only from this site, plus that counter. - Phone first: it works at 320 pixels wide, and everything you tap is easy to hit. - Pages meet WCAG 2.2 AA as far as automatic checks can tell."
 },
 {
  "app": "",
  "path": "/docs/architecture",
  "title": "How it goes live",
  "text": "See Running it."
 }
];
