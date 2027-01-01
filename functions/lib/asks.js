// Written by scripts/build.mjs from each app.json. Don't edit it here.
export const ASKS = {
 "loan": {
  "ask": "How clear is your loan now?",
  "low": [
   "The numbers don’t match my bank",
   "I didn’t follow a word or a number",
   "I don’t know what to do next",
   "Something didn’t work"
  ],
  "high": [
   "Pay a bit extra",
   "Call my bank",
   "Look for a lower rate",
   "Nothing yet, but now I know"
  ]
 },
 "twin": {
  "ask": "How clear was the twin?",
  "low": [
   "It was wrong",
   "It didn’t get my question",
   "It was too long",
   "Something didn’t work"
  ],
  "high": [
   "Try an app",
   "Ask more",
   "Read the docs",
   "Nothing, I was just curious"
  ]
 }
};
// The pages functions/api/from.js counts visits to.
export const PAGES = ["/loan/","/docs/loan","/help/loan","/dev/loan","/twin/","/docs/twin","/help/twin","/dev/twin","/docs/privacy","/docs/data","/docs/architecture","/docs/adding-an-app","/docs/operations","/docs/decisions","/docs/changelog","/","/docs/","/dev","/help"];
