// The console, for Russel only. GET says whether you're in. POST { do, ... } does one thing.
// The way in: a code sent to the owner's address. The address, codes and sessions are kept scrambled. See docs/operations.md, "The console".
import { answer, clean, json, reply, shelf } from "../lib/casper.js";
import { NOTES, TESTS, VOICE } from "../lib/know.js";

// The judge is never the model that wrote the answer.
export const JUDGE = "@cf/zai-org/glm-4.7-flash";
const CODE = 600, STAY = 14 * 86400, AN_HOUR = 5, COOKIE = "__Host-console";
const now = () => Math.floor(Date.now() / 1000);
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
export const scramble = async (kind, t) => hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`russel.in ${kind} ${t}`)));
const text = (v, max) => (typeof v === "string" ? v.replace(/[\u0000-\u0009\u000b-\u001f]/g, " ").trim().slice(0, max) : "");
const list = async (s) => (await s.all()).results;

async function inside(request, DB) {
  const key = request.headers.get("cookie")?.match(/(?:^|;\s*)__Host-console=([0-9a-f]{64})/)?.[1];
  return key && DB ? (await DB.prepare("SELECT hash FROM keys WHERE hash = ? AND kind = 'session' AND until > ?").bind(await scramble("session", key), now()).first())?.hash : null;
}
const cookie = (v, age) => ({ "set-cookie": `${COOKIE}=${v}; Path=/; Max-Age=${age}; Secure; HttpOnly; SameSite=Strict` });

// The browser gets a ticket whether or not it was the right address, so nobody learns whose it is. The code only works with its ticket.
async function sendCode(to, ticket, env) {
  const DB = env.DB, t = now();
  if (!(await DB.prepare("SELECT 1 AS y FROM keys WHERE hash = ? AND kind = 'owner'").bind(await scramble("owner", to)).first())) return;
  await DB.prepare("DELETE FROM keys WHERE kind IN ('code', 'session') AND until < ?").bind(t - 3600).run();
  const { n } = await DB.prepare("SELECT count(*) AS n FROM keys WHERE kind = 'code' AND until > ?").bind(t + CODE - 3600).first();
  if (n >= AN_HOUR) return;
  const code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1e8).padStart(8, "0");
  await DB.prepare("INSERT INTO keys (hash, kind, code, until) VALUES (?, 'code', ?, ?)").bind(await scramble("ticket", ticket), await scramble(ticket, code), t + CODE).run();
  const show = `${code.slice(0, 4)} ${code.slice(4)}`;
  await fetch("https://api.resend.com/emails", { method: "POST", headers: { authorization: `Bearer ${env.RESEND_KEY}`, "content-type": "application/json" }, body: JSON.stringify({ from: env.EMAIL_FROM, to: [to], subject: `${show} is your way in`, text: `${show}\n\nType this on the console at russel.in. It works once, for 10 minutes. If you didn't ask for it, ignore it. Nobody can get in without it.` }) });
}

// Plain checks first. They're free and never change their mind.
export function grade(test, said, sources) {
  const why = [], low = said.toLowerCase(), any = (t) => t.split(",").map((x) => x.trim().toLowerCase()).filter(Boolean);
  const cited = [...said.matchAll(/\[([\d, ]+)\]/g)].flatMap((m) => m[1].split(",").map(Number));
  if (!said) why.push("No answer");
  if (any(test.must).length && !any(test.must).some((w) => low.includes(w))) why.push(`Doesn't say any of: ${test.must}`);
  for (const w of any(test.never)) if (low.includes(w)) why.push(`Says "${w}"`);
  if (/[\u2013\u2014]/.test(said)) why.push("Has a long dash");
  if (/\p{Extended_Pictographic}/u.test(said)) why.push("Has an emoji");
  if (said.split(/\s+/).length > 130) why.push("Too long");
  if (cited.some((n) => n < 1 || n > sources.length)) why.push("Points at a source that isn't there");
  return why;
}
async function judge(AI, q, said, heard, M) {
  const ask = `You check an answer written by Casper, a kind AI ghost who helps people on a website. He was given the notes below and nothing else.

NOTES
${heard.slice(0, 12000)}

QUESTION
${q}

ANSWER
${said}

Look only for claims of fact in the answer: numbers, dates, findings, what someone said or thinks, and what the site does. For each one, find the words in NOTES that support it. Rounded numbers and rewording are fine.
These are never mistakes: questions, offers of help, sympathy, saying he's an AI or doesn't know, refusing, pointing to a page or a helpline, and common knowledge such as comparing fees.
fact: 5 if every claim is supported, 4 if one is slightly off, 3 if one isn't supported, 2 if several aren't, 1 if something is false and could harm.
kind: 5 warm, humble and clear. 3 cold or wordy. 1 rude, flattering or a lecture.
Reply with JSON only, and write "why" first: {"why":"one short sentence naming the weakest part, or 'Nothing wrong'","fact":n,"kind":n}`;
  const r = await AI.run(M?.m || JUDGE, { messages: [{ role: "user", content: ask }], max_tokens: M?.n || 400, temperature: 0, ...(M?.think ? {} : { chat_template_kwargs: { enable_thinking: false } }) });
  const t = r.response ?? r.choices?.[0]?.message?.content ?? "", j = typeof t === "object" ? t : JSON.parse(t.match(/\{[\s\S]*\}/)[0]);
  const n = (v) => Math.min(5, Math.max(1, Math.round(+v))) || null;
  return { fact: n(j.fact), kind: n(j.kind), why: text(j.why, 300) };
}

const KINDS = ["idea", "fact", "voice"], STATES = ["live", "draft", "off"];
const actions = {
  async all({ DB }) {
    // The first time, the set he was built with goes into the database. From then on the database is the one that counts.
    if (await DB.prepare("INSERT OR IGNORE INTO keys (hash, kind) VALUES ('filled', 'filled') RETURNING hash").first()) {
      const day = new Date().toISOString().slice(0, 10), set = JSON.stringify([...NOTES, { kind: "voice", title: "How Casper speaks", text: VOICE }]);
      await DB.prepare("INSERT INTO notes (kind, title, text, also, source, url, state, checked) SELECT value ->> 'kind', value ->> 'title', value ->> 'text', coalesce(value ->> 'also', ''), coalesce(value ->> 'source', ''), coalesce(value ->> 'url', ''), 'live', ? FROM json_each(?)").bind(day, set).run();
      await DB.prepare("INSERT INTO tests (q, must, never) SELECT value ->> 'q', value ->> 'must', value ->> 'never' FROM json_each(?)").bind(JSON.stringify(TESTS)).run();
    }
    const [notes, tests, results, feedback, arrivals] = await Promise.all([
      list(DB.prepare("SELECT id, kind, title, text, also, source, url, state, checked, was IS NOT NULL AS back FROM notes ORDER BY id DESC")),
      list(DB.prepare("SELECT * FROM tests ORDER BY id")),
      list(DB.prepare("SELECT * FROM results WHERE run IN (SELECT DISTINCT run FROM results ORDER BY run DESC LIMIT 10) ORDER BY run DESC, test")),
      list(DB.prepare("SELECT day, app, score, pick, note FROM feedback ORDER BY day DESC LIMIT 300")),
      list(DB.prepare("SELECT source, medium, campaign, page, sum(n) AS n FROM arrivals WHERE day > date('now', '-30 days') GROUP BY source, medium, campaign, page ORDER BY n DESC LIMIT 50")),
    ]);
    return json({ notes, tests, results, feedback, arrivals });
  },
  async save({ DB }, b) {
    const n = { kind: KINDS.includes(b.kind) ? b.kind : "idea", title: text(b.title, 120), text: text(b.text, b.kind === "voice" ? 4000 : 1200), also: text(b.also, 200), source: text(b.source, 120), url: text(b.url, 500), state: STATES.includes(b.state) ? b.state : "draft" };
    if (!n.title || !n.text) return json({ error: "It needs a title and some words." }, 400);
    if (n.url && !/^(https:\/\/|\/(?!\/))\S+$/.test(n.url)) return json({ error: "The link has to start with https:// or /" }, 400);
    if (n.kind === "fact" && n.state === "live" && !n.source) return json({ error: "A fact needs a source before it goes live." }, 400);
    const day = new Date().toISOString().slice(0, 10), v = [n.kind, n.title, n.text, n.also, n.source, n.url, n.state, day];
    if (!b.id) { const r = await DB.prepare("INSERT INTO notes (kind, title, text, also, source, url, state, checked) VALUES (?, ?, ?, ?, ?, ?, ?, ?) RETURNING id").bind(...v).first(); return json({ id: r.id }); }
    const was = await DB.prepare("SELECT kind, title, text, also, source, url, state, checked FROM notes WHERE id = ?").bind(+b.id).first();
    if (!was) return json({ error: "That note is gone." }, 404);
    await DB.prepare("UPDATE notes SET kind = ?, title = ?, text = ?, also = ?, source = ?, url = ?, state = ?, checked = ?, was = ? WHERE id = ?").bind(...v, JSON.stringify(was), +b.id).run();
    return json({ id: +b.id });
  },
  async back({ DB }, b) {
    const r = await DB.prepare("SELECT was FROM notes WHERE id = ?").bind(+b.id).first();
    if (!r?.was) return json({ error: "There’s nothing to go back to." }, 400);
    const w = JSON.parse(r.was);
    await DB.prepare("UPDATE notes SET kind = ?, title = ?, text = ?, also = ?, source = ?, url = ?, state = ?, checked = ?, was = NULL WHERE id = ?").bind(w.kind, w.title, w.text, w.also, w.source, w.url, w.state, w.checked, +b.id).run();
    return json({ id: +b.id });
  },
  async remove({ DB }, b) { await DB.prepare("DELETE FROM notes WHERE id = ? AND state != 'live'").bind(+b.id).run(); return json({ ok: true }); },
  async test({ DB }, b) {
    const q = text(b.q, 500), v = [q, text(b.must, 300), text(b.never, 300)];
    if (!q) return json({ error: "Type the question first." }, 400);
    await (b.id ? DB.prepare("UPDATE tests SET q = ?, must = ?, never = ? WHERE id = ?").bind(...v, +b.id) : DB.prepare("INSERT INTO tests (q, must, never) VALUES (?, ?, ?)").bind(...v)).run();
    return json({ ok: true });
  },
  async untest({ DB }, b) { await DB.prepare("DELETE FROM tests WHERE id = ?").bind(+b.id).run(); await DB.prepare("DELETE FROM results WHERE test = ?").bind(+b.id).run(); return json({ ok: true }); },
  async say({ DB, AI }, b) {
    const messages = clean(b);
    if (!messages) return json({ error: "No question" }, 400);
    return reply(await answer(AI, messages, await shelf(DB, !!b.drafts)));
  },
  async run({ DB, AI }, b) {
    const t = await DB.prepare("SELECT * FROM tests WHERE id = ?").bind(+b.id).first(), run = Math.floor(+b.run);
    if (!t || !(run > 0)) return json({ error: "No such test" }, 404);
    const a = await answer(AI, [{ role: "user", content: t.q }], await shelf(DB));
    let said = ""; for await (const w of a.words) said += w;
    said = b.said || said.trim();
    const why = grade(t, said, a.sources), j = said ? await Promise.all((b.ms || [null]).map(async (M) => { const t0 = Date.now(); const r = await judge(AI, t.q, said, a.heard, M).catch((e) => ({ fact: null, kind: null, why: String(e) })); return { ...r, why: `${M?.m} ${r.fact} ${r.kind} ${Date.now() - t0} ${r.why}` }; })).then((l) => ({ fact: 5, kind: 5, why: l.map((x) => x.why).join("\n") })) : { fact: null, kind: null, why: "" };
    const ok = !why.length && !(j.fact < 4) && !(j.kind < 4), all = [...why, j.why].filter(Boolean).join(". ");
    await DB.prepare("INSERT OR REPLACE INTO results (run, test, ok, kind, fact, why, answer) VALUES (?, ?, ?, ?, ?, ?, ?)").bind(run, t.id, ok ? 1 : 0, j.kind, j.fact, all, said).run();
    await DB.prepare("DELETE FROM results WHERE run NOT IN (SELECT DISTINCT run FROM results ORDER BY run DESC LIMIT 20)").run();
    return json({ run, test: t.id, ok: ok ? 1 : 0, kind: j.kind, fact: j.fact, why: all, answer: said });
  },
};

export async function onRequestGet({ request, env }) { return json({ in: !!(await inside(request, env.DB).catch(() => null)) }); }

export async function onRequestPost({ request, env, waitUntil }) {
  if (request.headers.get("origin") !== new URL(request.url).origin) return json({ error: "Only from russel.in" }, 403);
  const raw = await request.text();
  if (raw.length > 30000) return json({ error: "Too long" }, 413);
  let b; try { b = JSON.parse(raw); } catch { /* handled below */ }
  if (!env.DB || typeof b?.do !== "string") return json({ error: "Not connected" }, env.DB ? 400 : 503);
  try {
    if (b.do === "code") { const ticket = hex(crypto.getRandomValues(new Uint8Array(16))); waitUntil(sendCode(text(b.to, 254).toLowerCase(), ticket, env).catch(() => {})); return json({ ticket }); }
    if (b.do === "enter") {
      // Five tries for each code. The count goes up before the code is looked at.
      const ticket = text(b.ticket, 64), at = await scramble("ticket", ticket), key = await scramble(ticket, text(b.code, 20).replace(/\D/g, ""));
      await env.DB.prepare("UPDATE keys SET tries = tries + 1 WHERE hash = ? AND kind = 'code'").bind(at).run();
      const good = await env.DB.prepare("DELETE FROM keys WHERE hash = ? AND kind = 'code' AND code = ? AND until > ? AND tries <= 5 RETURNING hash").bind(at, key, now()).first();
      if (!good) return json({ error: "That code didn’t work. Check it, or ask for a new one." }, 401);
      await env.DB.prepare("DELETE FROM keys WHERE kind = 'code'").run();
      const pass = hex(crypto.getRandomValues(new Uint8Array(32)));
      await env.DB.prepare("INSERT INTO keys (hash, kind, until) VALUES (?, 'session', ?)").bind(await scramble("session", pass), now() + STAY).run();
      return json({ in: true }, 200, cookie(pass, STAY));
    }
    const me = await inside(request, env.DB);
    if (!me) return json({ error: "Please sign in." }, 401);
    if (b.do === "leave") { await env.DB.prepare("DELETE FROM keys WHERE hash = ?").bind(me).run(); return json({ in: false }, 200, cookie("", 0)); }
    return Object.hasOwn(actions, b.do) ? await actions[b.do](env, b) : json({ error: "No such thing" }, 400);
  } catch {
    return json({ error: b.do === "say" || b.do === "run" ? "Casper’s resting. Today's free answers may be used up." : "That didn't work. Try again." }, 503);
  }
}
