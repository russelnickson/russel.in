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
 "casper": {
  "ask": "How clear was Casper?",
  "low": [
   "He was wrong",
   "He didn’t get my question",
   "He went on too long",
   "Something didn’t work"
  ],
  "high": [
   "Try an app",
   "Ask him more",
   "Read where it came from",
   "Nothing, I was just curious"
  ]
 }
};
// The pages functions/api/from.js counts visits to.
export const PAGES = ["/loan/","/docs/loan","/help/loan","/dev/loan","/casper/","/docs/casper","/help/casper","/dev/casper","/docs/privacy","/docs/data","/docs/architecture","/docs/sop","/docs/adding-an-app","/docs/operations","/docs/decisions","/docs/changelog","/","/docs/","/dev","/help"];
