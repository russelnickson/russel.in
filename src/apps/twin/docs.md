# How the AI twin works

What it knows, what it won't do, and where it can be wrong.

## What it is

An AI model that answers in my voice. It isn't me, and I don't see the chat as it happens.

## What it knows

- Everything in the docs and help pages on this site, for every app.
- A short note about me and how I look at things. [Read the note](https://github.com/russelnickson/russel.in/blob/main/src/apps/twin/about.md).

When I add an app, the twin learns it from that app's own pages. For each question it gets the few parts that fit best, not the whole site.

## What it won't do

- **Your loan sums.** AI is bad at arithmetic, so it sends you to [Loan check](https://russel.in/loan/), which is tested.
- **Tell you what to do with your money.** It can explain and help you think of questions for the bank.
- **Talk about my career or my private life.** It asks you to message me.
- **Make things up about me.** If it isn't in the note, it should say it doesn't know.

These are instructions to an AI, so they work most of the time, not every time.

## Where it can be wrong

- It can misread your question, or sound sure and be wrong.
- It has no news and can't look anything up.
- It forgets the chat when you close the page.

## What happens to your question

It goes to Cloudflare, which runs the model, along with the last few messages so the answer makes sense. My code doesn't save it or log it. Cloudflare says it [doesn't keep what you type or train AI on it](https://developers.cloudflare.com/workers-ai/platform/data-usage/).

## What it costs

Nothing. It uses Cloudflare's free daily allowance. When that runs out, the twin rests until midnight UTC, which is 5.30 in the morning in India. It can't run up a bill on the free plan.

## How it's tested

Every change checks the page, the rules on what can be sent, and that the twin finds the right part of the site for a question. Before a change to the twin goes live, I also ask the real model a fixed set of questions and read the answers.
