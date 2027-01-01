// Russel's console: what Casper knows, how he speaks, his tests, and what people said. Nothing here works without signing in (functions/api/console.js).
// Everything that comes back is shown as text, never as HTML.
import { room } from "./casper.js?v=021a8276ed5c";
const root = document.getElementById("con");
const el = (tag, o = {}, ...kids) => { const n = document.createElement(tag); for (const [k, v] of Object.entries(o)) k in n && k !== "list" ? (n[k] = v) : n.setAttribute(k, v); n.append(...kids.flat().filter((k) => k !== null && k !== undefined && k !== false)); return n; };
const post = (b) => fetch("/api/console", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(b) });
async function call(b) { const r = await post(b).catch(() => null), j = (await r?.json().catch(() => null)) || { error: "I couldn\u2019t reach the server." }; if (r?.status === 401 && b.do !== "enter") enter(); return j; }
const field = (name, input) => el("label", {}, el("span", { textContent: name }), input);
const pick = (list, v) => { const s = el("select", {}, list.map(([k, t]) => el("option", { value: k, textContent: t }))); s.value = v; return s; };
const button = (t, onclick, cls = "ct-link lk") => el("button", { type: "button", className: cls, textContent: t, onclick });
const tag = (t, cls = "") => el("span", { className: `tag ${cls}`, textContent: t });

// ---- signing in
function enter() {
  const to = el("input", { type: "email", autocomplete: "email", required: true }), err = el("p", { className: "err", role: "alert" }), go = el("button", { className: "ct-btn", textContent: "Send me a code" });
  root.replaceChildren(el("form", { className: "enter", noValidate: true, onsubmit: async (e) => { e.preventDefault(); if (!to.value.trim() || !to.checkValidity()) return void (err.textContent = "Type your email address."); go.disabled = true; const r = await call({ do: "code", to: to.value }); if (r.ticket) code(r.ticket); else { go.disabled = false; err.textContent = r.error; } } },
    el("p", { className: "ct-lead", textContent: "This is Russel\u2019s side of the site. If that\u2019s you, I\u2019ll email you a code." }), field("Your email address", to), err, go));
  to.focus();
}
function code(ticket) {
  const c = el("input", { inputMode: "numeric", autocomplete: "one-time-code", maxLength: 12 }), err = el("p", { className: "err", role: "alert" });
  root.replaceChildren(el("form", { className: "enter", onsubmit: async (e) => { e.preventDefault(); const r = await call({ do: "enter", ticket, code: c.value }); if (r.in) open(); else { err.textContent = r.error; c.select(); } } },
    el("p", { className: "ct-lead", textContent: "If that address is the right one, a code is on its way. It works for 10 minutes." }), field("The code", c), err, el("button", { className: "ct-btn", textContent: "Come in" }), button("Use another address", enter)));
  c.focus();
}

// ---- inside
let D, tab = "knows";
const TABS = { knows: ["What he knows", knows], talk: ["Try him", talk], tests: ["Tests", tests], voice: ["How he speaks", voice], said: ["What people said", said] };
async function open() { D = await call({ do: "all" }); if (D.notes) show(tab); else if (D.error !== "Please sign in.") root.replaceChildren(el("p", { className: "err", textContent: D.error })); }
function show(k) {
  tab = k;
  const body = el("div", { id: "pane", role: "tabpanel" });
  root.replaceChildren(el("div", { className: "tabs", role: "tablist", "aria-label": "Console" }, Object.entries(TABS).map(([n, [t]]) => { const b = el("button", { type: "button", role: "tab", textContent: t, onclick: () => { show(n); root.querySelector("[aria-selected=true]").focus(); } }); b.setAttribute("aria-selected", n === k); return b; })), body, el("p", {}, button("Sign out", async () => { await call({ do: "leave" }); enter(); })));
  TABS[k][1](body);
}
const KIND = { idea: "Idea", fact: "Fact" }, STATE = { live: "Live", draft: "Draft", off: "Off" };

function editor(n, done) {
  const title = el("input", { value: n.title || "", maxLength: 120 }), text = el("textarea", { value: n.text || "", maxLength: 1200, rows: 5 }), also = el("input", { value: n.also || "", maxLength: 200 }), source = el("input", { value: n.source || "", maxLength: 120 }), url = el("input", { value: n.url || "", maxLength: 500 }), kind = pick(Object.entries(KIND), n.kind || "idea"), state = pick(Object.entries(STATE), n.state || "draft"), err = el("p", { className: "err", role: "alert" });
  return el("form", { className: "edit", onsubmit: async (e) => { e.preventDefault(); const r = await call({ do: "save", id: n.id, kind: kind.value, title: title.value, text: text.value, also: also.value, source: source.value, url: url.value, state: state.value }); if (r.error) err.textContent = r.error; else open(); } },
    field("Title", title), field("What he should know", text), field("Other words people might use for it", also), el("div", { className: "two" }, field("Where it\u2019s from", source), field("Link", url), field("Kind", kind), field("State", state)),
    el("p", { className: "ct-small ct-muted", textContent: "Casper can quote these words exactly. Drafts reach only you, in \u201cTry him\u201d." }), err, el("div", { className: "acts" }, el("button", { className: "ct-btn", textContent: "Save" }), button("Cancel", done)));
}
function knows(body) {
  const q = el("input", { type: "search" }), st = pick([["", "All"], ...Object.entries(STATE)], ""), list = el("ul", { className: "list" }), count = el("p", { className: "ct-small", role: "status" }), fresh = el("div");
  const notes = D.notes.filter((n) => n.kind !== "voice").sort((a, b) => (b.state === "draft") - (a.state === "draft") || b.id - a.id);
  const row = (n) => {
    const li = el("li"), view = () => li.replaceChildren(el("div", { className: "top" }, el("h2", { className: "ct-title", textContent: n.title }), tag(STATE[n.state], n.state), tag(KIND[n.kind])), el("p", { textContent: n.text }),
      el("p", { className: "ct-small ct-muted" }, n.source || "No source yet", n.url ? [". ", el("a", { className: "ct-link", href: n.url, target: "_blank", rel: "noopener", textContent: "Open it" })] : "", `. Changed ${n.checked || "never"}`),
      el("div", { className: "acts" }, button("Edit", () => { li.replaceChildren(editor(n, view)); li.querySelector("input").focus(); }), n.state === "live" ? button("Turn off", () => set(n, "off")) : button("Make it live", () => set(n, "live")), n.back ? button("Go back to the last version", async () => { await call({ do: "back", id: n.id }); open(); }) : null, n.state !== "live" ? button("Delete", (e) => { if (e.target.dataset.sure) call({ do: "remove", id: n.id }).then(open); else { e.target.dataset.sure = 1; e.target.textContent = "Delete for good?"; } }) : null, el("p", { className: "err", role: "alert" })));
    const set = async (n, state) => { const r = await call({ do: "save", ...n, state }); if (r.error) li.querySelector(".err").textContent = r.error; else open(); };
    view(); return li;
  };
  const draw = () => { const w = q.value.toLowerCase(), on = notes.filter((n) => (!st.value || n.state === st.value) && `${n.title} ${n.text} ${n.also} ${n.source}`.toLowerCase().includes(w)); count.textContent = `${on.length} of ${notes.length} notes. He also reads the docs and help pages by himself.`; list.replaceChildren(...on.map(row)); };
  q.oninput = st.onchange = draw;
  const copy = () => { const a = el("a", { href: URL.createObjectURL(new Blob([JSON.stringify({ notes: D.notes, tests: D.tests }, null, 1)], { type: "application/json" })), download: "casper.json" }); a.click(); };
  body.append(el("div", { className: "tools" }, field("Find a note", q), field("Show", st), button("New note", () => { fresh.replaceChildren(editor({}, () => fresh.replaceChildren())); fresh.querySelector("input").focus(); }, "ct-btn")), fresh, count, list, button("Download a copy of everything he knows", copy));
  draw();
}
function talk(body) {
  const drafts = el("input", { type: "checkbox", checked: true }), r = el("div", { className: "room" }), given = el("div");
  body.append(el("label", { className: "ct-check" }, drafts, "Let him use my drafts"), r, given);
  room(r, { keep: "", asks: ["Big EMI or small EMI?", "Who are you, really?"], send: (messages) => post({ do: "say", messages, drafts: drafts.checked }) });
  r.addEventListener("answered", (e) => given.replaceChildren(el("h2", { className: "ct-title", textContent: "What he was given for that" }), el("ol", {}, e.detail.map((s) => el("li", { textContent: `${s.t} (${s.s})` })))));
}
function tests(body) {
  const runs = [...new Set(D.results.map((r) => r.run))], last = D.results.filter((r) => r.run === runs[0]), by = Object.fromEntries(last.map((r) => [r.test, r])), note = el("p", { role: "status" });
  const avg = (k) => { const v = last.map((r) => r[k]).filter(Boolean); return v.length ? (v.reduce((a, b) => a + b, 0) / v.length).toFixed(1) : "none"; };
  const stat = (n, t) => el("p", {}, el("b", { textContent: n }), t);
  const go = button("Run them all", async () => {
    go.disabled = true; const run = Math.floor(Date.now() / 1000), todo = [...D.tests], all = []; let stop = "";
    // Three at a time: quick, and kind to the free allowance.
    await Promise.all([0, 1, 2].map(async () => { for (let t; !stop && (t = todo.shift());) { const r = await call({ do: "run", id: t.id, run }); if (r.error) stop = r.error; else all.push(r); note.textContent = `Asked ${all.length} of ${D.tests.length}`; } }));
    await open(); if (stop) document.querySelector("#pane [role=status]").textContent = `Stopped early. ${stop}`;
  }, "ct-btn");
  const edit = (t, done) => { const q = el("input", { value: t.q || "", maxLength: 500 }), must = el("input", { value: t.must || "" }), never = el("input", { value: t.never || "" }), err = el("p", { className: "err", role: "alert" }); return el("form", { className: "edit", onsubmit: async (e) => { e.preventDefault(); const r = await call({ do: "test", id: t.id, q: q.value, must: must.value, never: never.value }); if (r.error) err.textContent = r.error; else open(); } }, field("Question", q), field("A good answer says at least one of (commas between)", must), field("It never says any of", never), err, el("div", { className: "acts" }, el("button", { className: "ct-btn", textContent: "Save" }), button("Cancel", done))); };
  const fresh = el("div"), row = (t) => {
    const r = by[t.id], li = el("li"), view = () => li.replaceChildren(el("div", { className: "top" }, el("h2", { className: "ct-title", textContent: t.q }), r ? tag(r.ok ? "Passed" : "Look at this", r.ok ? "" : "bad") : tag("Not run yet", "off"), r?.fact ? tag(`Right ${r.fact} of 5`) : null, r?.kind ? tag(`Kind ${r.kind} of 5`) : null), r ? el("p", { textContent: r.answer }) : null, r?.why ? el("p", { className: "ct-small ct-muted", textContent: r.why }) : null, el("div", { className: "acts" }, button("Edit", () => li.replaceChildren(edit(t, view))), button("Delete", (e) => { if (e.target.dataset.sure) call({ do: "untest", id: t.id }).then(open); else { e.target.dataset.sure = 1; e.target.textContent = "Delete for good?"; } })));
    view(); return li;
  };
  body.append(last.length ? el("div", { className: "sum" }, stat(`${last.filter((r) => r.ok).length} of ${last.length}`, "passed"), stat(avg("fact"), "right, out of 5"), stat(avg("kind"), "kind, out of 5"), stat(runs.slice(0, 6).reverse().map((n) => D.results.filter((r) => r.run === n && r.ok).length).join(", "), "passed in recent runs")) : "",
    el("div", { className: "tools" }, go, button("New test", () => { fresh.replaceChildren(edit({}, () => fresh.replaceChildren())); fresh.querySelector("input").focus(); }, "ct-btn quiet")), note,
    el("p", { className: "ct-small ct-muted", textContent: `Each test asks the real Casper, using live notes only. Simple rules check the answer, then a different maker\u2019s AI scores it. A full run uses very roughly ${Math.max(1, Math.round(D.tests.length * 1.1))}% of the day\u2019s free answers, which visitors and webdefy.com share.` }), fresh, el("ul", { className: "list" }, [...D.tests].sort((a, b) => (by[a.id]?.ok ?? 1) - (by[b.id]?.ok ?? 1)).map(row)));
}
function voice(body) {
  const n = D.notes.find((x) => x.kind === "voice") || { kind: "voice", title: "How Casper speaks", text: "", state: "live" }, t = el("textarea", { value: n.text, maxLength: 4000, rows: 14 }), note = el("p", { role: "status" });
  const save = async (b) => { const r = await call(b); if (r.error) note.textContent = r.error; else { await open(); document.querySelector("#pane [role=status]").textContent = "Saved, and live now. Run the tests to see what it changed."; } };
  body.append(el("p", { className: "ct-lead", textContent: "His manner, in your words. The safety rules sit in the code and can\u2019t be changed from here." }), field("How he is", t), note, el("div", { className: "acts" }, button("Save", () => save({ do: "save", ...n, text: t.value, state: "live" }), "ct-btn"), n.back ? button("Go back to the last version", () => save({ do: "back", id: n.id })) : null));
}
function said(body) {
  const f = D.feedback, a = f.length ? (f.reduce((s, x) => s + x.score, 0) / f.length).toFixed(1) : "none";
  body.append(el("div", { className: "sum" }, el("p", {}, el("b", { textContent: f.length }), "ratings"), el("p", {}, el("b", { textContent: a }), "clear, out of 5")), el("h2", { className: "ct-title", textContent: "Ratings" }), f.length ? el("ul", { className: "list" }, f.map((x) => el("li", {}, el("div", { className: "top" }, el("b", { textContent: `${x.score} of 5` }), tag(x.app), x.day), x.pick ? el("p", { textContent: x.pick }) : null, x.note ? el("p", { textContent: `\u201c${x.note}\u201d` }) : null))) : el("p", { textContent: "Nobody has rated anything yet." }),
    el("h2", { className: "ct-title", style: "margin-top:40px", textContent: "Visits from tagged links, last 30 days" }), D.arrivals.length ? el("ul", { className: "list" }, D.arrivals.map((x) => el("li", { textContent: `${x.n} from ${[x.source, x.medium, x.campaign].filter(Boolean).join(", ")}, to ${x.page}` }))) : el("p", { textContent: "None yet." }),
    el("p", { className: "ct-small ct-muted", textContent: "You don\u2019t see what people ask Casper. Their questions aren\u2019t kept." }));
}
fetch("/api/console").then((r) => r.json()).then((j) => (j.in ? open() : enter()), enter);
