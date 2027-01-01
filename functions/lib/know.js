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
  "text": "Nobody. They stay in your browser, on your device. They leave it only if you email or WhatsApp the report yourself, or add it to a message to me. \"Clear them\" on the Loan check page removes them."
 },
 {
  "app": "Loan check",
  "path": "/help/loan",
  "title": "How do I save the report as a PDF?",
  "text": "Open your report and tap \"Save as PDF\". Your browser’s print window opens. On a computer or Android, choose \"Save as PDF\". On an iPhone, tap the share button in that window, then save it to Files."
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
  "text": "They stay in your browser, on your device. Loan check saves them there so they’re still there when you come back. There’s no account, and nothing sends them to me. Tap \"Clear them\" on Loan check to remove them. Clearing your browser’s data does the same."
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
  "text": "- Email it to me, WhatsApp it to me: these open your own email or WhatsApp with the report written for you. Nothing goes until you send it, and it goes to whoever you choose. - WhatsApp me: this opens a chat with me. I’ll see your number, your WhatsApp name and what you write. Your loan report is added only if you tick the box. I use it to answer you, and I’ll delete the chat if you ask. - Make a picture to share: the picture shows a share out of ₹100. It never has your amounts."
 },
 {
  "app": "",
  "path": "/docs/privacy",
  "title": "Cookies and tracking",
  "text": "My code sets no cookies and has no analytics, adverts or trackers. Cloudflare hosts the site. Like any host, it handles technical details such as your IP address to deliver the pages and block attacks. See Cloudflare’s privacy policy."
 },
 {
  "app": "",
  "path": "/docs/privacy",
  "title": "Questions",
  "text": "Message me from the help page."
 },
 {
  "app": "",
  "path": "/docs/architecture",
  "title": "The idea",
  "text": "Each app runs in your browser wherever it can. That keeps your numbers on your device, keeps the site fast on a phone, and costs nothing to run. Only the AI twin needs a server, and that’s one small function. Each app is one folder that holds everything about it: the page, the sums, the docs, the help and the notes for developers. The build reads the folders and fills in the rest of the site. So the tenth app is no harder to add than the second."
 },
 {
  "app": "",
  "path": "/docs/architecture",
  "title": "Where things are",
  "text": "Path What src/apps/<app>/ Everything about one app. See Adding an app src/pages/ The home, docs, dev, help and not-found pages src/help.md Questions about the whole site src/find.js The find box on Docs, Dev and Help functions/api/ The AI twin’s server part functions/lib/know.js What the twin knows. The build writes it src/style.css One stylesheet: colours, type and every component src/assets/ Fonts, the two wordmarks, the robot and the sharing pictures src/site.json Name, menu, WhatsApp number and the list of site docs docs/ The docs about the site itself. The same files you read on GitHub wrangler.toml Cloudflare settings scripts/ Build, new app, local server, checks, live check and sharing pictures tests/ One set for each app, and one for every page on a phone and a laptop public/ The built site. Never edit it by hand"
 },
 {
  "app": "",
  "path": "/docs/architecture",
  "title": "What the build fills in",
  "text": ""
 },
 {
  "app": "",
  "path": "/docs/architecture",
  "title": "Rules I keep to",
  "text": "- The sums don’t touch the page, and the page doesn’t do sums. So the sums can be tested alone. - No third-party code reaches the browser. The one font is served from here. - The security rules in src/_headers let the page load files only from this site. - Phone first: it works at 320 pixels wide, and everything you tap is easy to hit. - Pages meet WCAG 2.2 AA as far as automatic checks can tell."
 },
 {
  "app": "",
  "path": "/docs/architecture",
  "title": "How it goes live",
  "text": "See Running it."
 }
];
