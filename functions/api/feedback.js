// Ratings and feedback. GET says whether it's connected. POST { app, id, score, pick, note } saves one, and the same id again updates it.
// Kept: the day, the app, the rating, the choice and the words. Never an IP address, device or time. Don't add logging here.
import { ASKS } from "../lib/asks.js";

const A_DAY = 500; // so a script can't fill the database or use up the free allowance shared with webdefy.com
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { "content-type": "application/json", "cache-control": "no-store", "x-content-type-options": "nosniff" } });

export const onRequestGet = ({ env }) => json({ ok: !!env.DB });

export async function onRequestPost({ request, env }) {
  if (request.headers.get("origin") !== new URL(request.url).origin) return json({ error: "Send it from russel.in" }, 403);
  const raw = await request.text();
  if (raw.length > 4000) return json({ error: "Too long" }, 413);
  let b; try { b = JSON.parse(raw); } catch { /* handled below */ }
  const ask = typeof b?.app === "string" && Object.hasOwn(ASKS, b.app) && ASKS[b.app];
  const fine = ask && /^[0-9a-f-]{36}$/.test(b.id) && [1, 2, 3, 4, 5].includes(b.score) && (b.pick === "" || ask[b.score > 3 ? "high" : "low"].includes(b.pick)) && typeof b.note === "string";
  if (!fine) return json({ error: "Not a rating" }, 400);
  if (!env.DB) return json({ error: "Not connected" }, 503);
  const note = b.note.replace(/[\u0000-\u0009\u000b-\u001f]/g, " ").trim().slice(0, 500);
  try {
    const day = new Date().toISOString().slice(0, 10);
    const { n } = await env.DB.prepare("SELECT count(*) AS n FROM feedback WHERE day = ?").bind(day).first();
    if (n >= A_DAY) return json({ error: "Full for today" }, 429);
    await env.DB.prepare("INSERT INTO feedback (id, day, app, score, pick, note) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT (id) DO UPDATE SET score = excluded.score, pick = excluded.pick, note = excluded.note WHERE app = excluded.app").bind(b.id, day, b.app, b.score, b.pick, note).run();
    if (n === 0) await env.DB.prepare("DELETE FROM feedback WHERE day < date('now', '-1 year')").run(); // once a day, with the first rating
    return json({ ok: true });
  } catch {
    return json({ error: "Not saved" }, 503);
  }
}
