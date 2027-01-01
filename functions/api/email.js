// Emails a visitor their own report. GET says whether it's connected. POST { app, to, data } sends one.
// The report is written here from numbers, so nobody can use this to send their own words to someone.
// Nothing is saved or logged here. Resend, which delivers it, keeps a copy for 30 days (docs/privacy.md).
import { REPORTS } from "../lib/reports.js";
import { pdf } from "../../src/pdf.js";

const A_DAY = 3; // reports to one address in 24 hours
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { "content-type": "application/json", "cache-control": "no-store", "x-content-type-options": "nosniff" } });
const isAddress = (t) => typeof t === "string" && t.length <= 254 && /^[^\s@<>,;:"()[\]\\]{1,64}@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i.test(t);
const connected = (env) => !!(env.RESEND_KEY && env.EMAIL_FROM);

export const onRequestGet = ({ env }) => json({ ok: connected(env) });

export async function onRequestPost({ request, env }) {
  if (request.headers.get("origin") !== new URL(request.url).origin) return json({ error: "Send it from russel.in" }, 403);
  const raw = await request.text();
  if (raw.length > 2000) return json({ error: "Too long" }, 413);
  let b; try { b = JSON.parse(raw); } catch { /* handled below */ }
  const app = Object.hasOwn(REPORTS, b?.app ?? "") && REPORTS[b.app], R = app && isAddress(b.to) && app.fromNumbers(b.data);
  if (!R) return json({ error: "Check the address" }, 400);
  if (!connected(env)) return json({ error: "Not connected" }, 503);

  const why = "You asked for this at russel.in. It was sent once and you’re not on any list. If it wasn’t you, you can ignore it.";
  const site = new URL(request.url).origin;
  const body = JSON.stringify({ from: env.EMAIL_FROM, to: [b.to], subject: `${R.title}, ${R.date}`, text: `${app.plain(R)}\n\n${why}`,
    attachments: [{ filename: `${R.title.toLowerCase().replace(/ /g, "-")}.pdf`, content: btoa(pdf(app.about(R), (p) => app.page(p, R)).file), content_type: "application/pdf" }],
    html: `<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="color-scheme" content="light only"><title>${R.title}</title></head><body style="margin:0;padding:0;background:#fdeedd;color:#1b1a21"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#fdeedd"><tr><td align="center"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;font:17px/1.5 Inter,-apple-system,Helvetica,Arial,sans-serif;text-align:left;color:#1b1a21"><tr><td style="background:#0f1219;padding:26px 28px 6px;font-size:22px;font-weight:600;color:#fff1dc"><img src="${site}/mail-word.png" width="160" height="32" alt="Curious Techi" style="display:block;border:0"></td></tr>${app.html(R, site)}<tr><td style="padding:20px 28px 36px;font-size:14px;color:#6a4f4b">${why}</td></tr></table></td></tr></table></body></html>` });
  // The daily limit without a database. Resend remembers a key for 24 hours: the same key with the same report isn't sent twice, and with another report it's refused.
  // So each address gets A_DAY keys. The address goes into the key scrambled.
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${env.RESEND_KEY} ${b.to.toLowerCase()}`));
  const who = [...new Uint8Array(hash)].map((x) => x.toString(16).padStart(2, "0")).join("");
  try {
    for (let n = 1; n <= A_DAY; n++) {
      const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { authorization: `Bearer ${env.RESEND_KEY}`, "content-type": "application/json", "idempotency-key": `${who}-${n}` }, body });
      if (r.ok) return json({ ok: true });
      const { name } = await r.json().catch(() => ({}));
      if (r.status === 409 && name === "invalid_idempotent_request") continue;
      return json({ error: "Not sent" }, r.status === 422 ? 400 : 503); // 422: Resend refused the address. Anything else: used up, busy or down.
    }
    return json({ error: "Three today" }, 429);
  } catch {
    return json({ error: "Not sent" }, 503);
  }
}
