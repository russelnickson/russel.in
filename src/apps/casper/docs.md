# How Casper works

Who he is, what he knows, where his answers come from, and where he can be wrong.

## Who he is

An AI, drawn as a small ghost with a lamp for a dot. He speaks for me when I'm not here. He isn't me, and I don't see the chat as it happens.

His nature is borrowed from an old idea: a ghost who would rather make friends than scare people. He's gentle, a bit shy and glad of the company. He's our own drawing, and has nothing to do with the films or the people who own that Casper.

## What he knows

- Everything in the docs and help pages on this site, for every app.
- Notes I've checked: how I look at things, and facts from my reading, each with its source. [Read the first set](https://github.com/russelnickson/russel.in/blob/main/src/apps/casper/notes.json).

For each question he gets the few that fit best, not the whole lot. I add to his notes and fix them in a private console, and only notes I've marked as live reach you.

## Where his answers come from

He puts a small number after what he takes from a note. The list under his answer shows each one, with a link where there is one. If there's no list, he was talking in general, so trust it less.

He can only put words in quotation marks if they're in his notes word for word. The code checks, and takes the marks off if they aren't.

## What he won't do

- **Your loan sums.** AI is bad at arithmetic, so he sends you to [Loan check](https://russel.in/loan/), which is tested.
- **Tell you what to do with your money.** He can explain both sides and help you think of questions for the bank.
- **Talk about my career or my private life.** He asks you to message me.
- **Make things up about me.** If it isn't in his notes, he should say he doesn't know.

These are instructions to an AI, so they work most of the time, not every time.

## Where he can be wrong

- He can misread your question, or sound sure and be wrong.
- He can put the wrong number after a sentence. Open the source if it matters.
- He has no news and can't look anything up.

## What happens to your question

It goes to Cloudflare, which runs the model, with the last few messages and the name of the page you're on. My code doesn't save it or log it. Cloudflare says it [doesn't keep what you type or train AI on it](https://developers.cloudflare.com/workers-ai/platform/data-usage/). The chat stays in your browser tab, so he remembers it from page to page. Closing the tab clears it.

## What it costs

Nothing. He uses Cloudflare's free daily allowance. When that runs out, he rests until midnight UTC, which is 5.30 in the morning in India. He can't run up a bill on the free plan.

## How he's tested

I keep a list of questions with what a good answer must and mustn't say. Simple rules check each answer first. Then a second AI, from a different maker, scores how right and how kind it was. I read the ones that fail.
