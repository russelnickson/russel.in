// Casper, for visitors. GET says he's there. POST { messages, page } answers as plain text, streamed, with his sources in a header.
// Nothing a visitor types is saved or logged (docs/privacy.md). Don't add logging here.
import { answer, clean, json, reply, shelf } from "../lib/casper.js";
import { PAGES } from "../lib/asks.js";

export const onRequestGet = ({ env }) => json({ ok: !!env.AI });

export async function onRequestPost({ request, env }) {
  if (request.headers.get("origin") !== new URL(request.url).origin) return json({ error: "Ask from russel.in" }, 403);
  const raw = await request.text();
  if (raw.length > 20000) return json({ error: "Too long" }, 413);
  let messages, page;
  try { const b = JSON.parse(raw); messages = clean(b); page = PAGES.includes(b.page) ? b.page : ""; } catch { /* handled below */ }
  if (!messages) return json({ error: "No question" }, 400);
  if (!env.AI) return json({ error: "Resting" }, 503);
  try { return reply(await answer(env.AI, messages, await shelf(env.DB), page)); }
  catch { return json({ error: "Resting" }, 503); } // The free allowance is used up, or the model is down.
}
