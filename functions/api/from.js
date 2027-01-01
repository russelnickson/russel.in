// Counts visits from tagged links. GET says whether it's connected. POST { page, source, medium, campaign } adds one to today's total.
// Kept: the day, the page, the tags and a number. Never an IP address, device or time. Don't add logging here.
import { PAGES } from "../lib/asks.js";

const A_DAY = 5000, TAGS = 200; // visits and different tags in a day, so a script can't use up the free allowance
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { "content-type": "application/json", "cache-control": "no-store", "x-content-type-options": "nosniff" } });
// "LinkedIn Post!" becomes "linkedin-post". Anything with an @ is dropped whole: some mail tools put an address in a link.
const tag = (t) => (typeof t === "string" && !t.includes("@") ? t.toLowerCase().replace(/[^a-z0-9._]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) : "");

export const onRequestGet = ({ env }) => json({ ok: !!env.DB });

export async function onRequestPost({ request, env }) {
  if (request.headers.get("origin") !== new URL(request.url).origin) return json({ error: "Only from russel.in" }, 403);
  const raw = await request.text();
  if (raw.length > 1000) return json({ error: "Too long" }, 413);
  let b; try { b = JSON.parse(raw); } catch { /* handled below */ }
  const source = tag(b?.source);
  if (!source || !PAGES.includes(b.page)) return json({ error: "Not a visit" }, 400);
  if (!env.DB) return json({ error: "Not connected" }, 503);
  try {
    const day = new Date().toISOString().slice(0, 10), key = [day, b.page, source, tag(b.medium), tag(b.campaign)];
    const { n, tags } = await env.DB.prepare("SELECT coalesce(sum(n), 0) AS n, count(*) AS tags FROM arrivals WHERE day = ?").bind(day).first();
    if (n >= A_DAY) return json({ error: "Full for today" }, 429);
    if (tags >= TAGS) key.splice(2, 3, "other", "", "");
    await env.DB.prepare("INSERT INTO arrivals (day, page, source, medium, campaign) VALUES (?, ?, ?, ?, ?) ON CONFLICT DO UPDATE SET n = n + 1").bind(...key).run();
    if (!n) await env.DB.prepare("DELETE FROM arrivals WHERE day < date('now', '-1 year')").run(); // once a day, with the first visit
    return json({ ok: true });
  } catch {
    return json({ error: "Not saved" }, 503);
  }
}
