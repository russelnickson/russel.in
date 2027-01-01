// Casper on the page: his moods, the chat, and the small one who floats in the corner of every page.
// The chat is kept in this tab only (sessionStorage), so it's gone when the tab closes. The answer comes from functions/api/casper.js.
const ART = "<svg class=\"cs\" viewBox=\"14 32 168 194\" aria-hidden=\"true\"><g class=\"cs-all\"><path class=\"cs-back\" d=\"M44 122C44 78 66 52 102 52S162 80 162 124V211C162 224 143 224 143 211C143 202 129 202 129 211C129 224 110 224 110 211C110 202 96 202 96 211C96 224 77 224 77 211C77 202 63 202 63 211C63 224 44 224 44 211Z\"/><path class=\"cs-body\" d=\"M38 120C38 76 60 50 97 50S156 76 156 120V206C156 219 137 219 137 206C137 197 123 197 123 206C123 219 104 219 104 206C104 197 90 197 90 206C90 219 71 219 71 206C71 197 57 197 57 206C57 219 38 219 38 206Z\"/><path class=\"cs-arm\" d=\"M42 150C30 150 20 160 21 169C22 178 33 178 42 170ZM152 150C164 150 174 160 173 169C172 178 161 178 152 170Z\"/><path class=\"cs-band\" d=\"M36 112C36 66 62 43 97 43S158 66 158 112\"/><path class=\"cs-ear\" d=\"M40 98H32C22 98 18 107 18 117S22 136 32 136H40Z\"/><path class=\"cs-ear\" d=\"M154 98H162C172 98 176 107 176 117S172 136 162 136H154Z\"/><path class=\"cs-pad\" d=\"M38 94H47V140H38ZM147 94H156V140H147Z\"/><g class=\"cs-look\"><g class=\"cs-eyes\"><circle cx=\"79\" cy=\"112\" r=\"6.500\"/><circle cx=\"115\" cy=\"112\" r=\"6.500\"/></g><path class=\"cs-glad\" d=\"M71 114C74 106 84 106 87 114M107 114C110 106 120 106 123 114\"/><path class=\"cs-shut\" d=\"M72 111C75 116.500 83 116.500 86 111M108 111C111 116.500 119 116.500 122 111\"/><path class=\"cs-brow\" d=\"M70 100L84 95M124 100L110 95\"/><path class=\"cs-blush\" d=\"M60 128a6 6 0 1012 0 6 6 0 10-12 0M122 128a6 6 0 1012 0 6 6 0 10-12 0\"/><path class=\"cs-smile\" d=\"M89 128C92 134 102 134 105 128\"/><path class=\"cs-oh\" d=\"M93 131a4 4 0 108 0 4 4 0 10-8 0\"/><path class=\"cs-sad\" d=\"M90 134C93 129 101 129 104 134\"/></g></g></svg>", PAGES = ["/loan/","/docs/loan","/help/loan","/dev/loan","/casper/","/docs/casper","/help/casper","/dev/casper","/docs/privacy","/docs/data","/docs/architecture","/docs/adding-an-app","/docs/operations","/docs/decisions","/docs/changelog","/","/docs/","/dev","/help"];
const make = (tag, cls, ...kids) => { const n = document.createElement(tag); if (cls) n.className = cls; n.append(...kids); return n; };
const art = () => { const t = document.createElement("template"); t.innerHTML = ART; return t.content.firstElementChild; };
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const any = (list) => list[Math.floor(Math.random() * list.length)];
const box = { get(k) { try { return JSON.parse(sessionStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { v === null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, JSON.stringify(v)); } catch { /* private windows may refuse */ } } };

// ---- his moods: idle, listening, thinking, talking, happy, sorry, sleepy
const all = () => document.querySelectorAll(".cs");
let back, nap;
export function mood(m, ms) { clearTimeout(back); for (const c of all()) c.dataset.mood = m; if (ms) back = setTimeout(() => mood("idle"), ms); doze(); }
const doze = () => { clearTimeout(nap); nap = setTimeout(() => { if ([...all()].every((c) => (c.dataset.mood || "idle") === "idle")) for (const c of all()) c.dataset.mood = "sleepy"; }, 45000); };
const wake = () => { if ([...all()].some((c) => c.dataset.mood === "sleepy")) mood("idle"); else doze(); };
function alive() {
  const shut = () => { for (const c of all()) { c.classList.add("blink"); setTimeout(() => c.classList.remove("blink"), 130); } };
  const blink = () => setTimeout(() => { if (!calm.matches && !document.hidden) { shut(); if (Math.random() < .2) setTimeout(shut, 260); } blink(); }, 2400 + Math.random() * 4600);
  let at, due = false;
  const look = () => { due = false; for (const c of all()) { const b = c.getBoundingClientRect(); if (!b.width) continue; const x = at.clientX - b.x - b.width / 2, y = at.clientY - b.y - b.height / 2, d = Math.hypot(x, y) || 1, k = Math.min(1, d / 160) * 6; c.style.setProperty("--x", `${(x / d * k).toFixed(1)}px`); c.style.setProperty("--y", `${(y / d * k * .7).toFixed(1)}px`); } };
  const see = (e) => { wake(); if (calm.matches) return; at = e; if (!due) { due = true; requestAnimationFrame(look); } };
  for (const t of ["pointermove", "pointerdown"]) addEventListener(t, see, { passive: true });
  for (const t of ["keydown", "scroll"]) addEventListener(t, wake, { passive: true });
  blink(); doze();
}

// ---- the chat
// Only this site's own pages and the sources he was given become links. Everything else stays text.
const ownPage = (bit) => { const p = bit.replace(/^(https?:\/\/)?(russel\.in)?/, ""); return PAGES.includes(p) ? p : PAGES.includes(p + "/") ? p + "/" : PAGES.includes(p.replace(/\/$/, "")) ? p.replace(/\/$/, "") : ""; };
const safe = (u) => /^(https:\/\/|\/(?!\/))/.test(u || "");
const link = (href, text) => { const a = make("a", "ct-link", text); a.href = href; if (href.startsWith("http")) { a.target = "_blank"; a.rel = "noopener"; } return a; };
export function write(el, text, sources = [], done = true) {
  const used = [];
  const paras = text.replace(/\*\*|^#+ /gm, "").split(/\n{2,}/).map((para) => {
    const p = make("p");
    // Half a "[3]" isn't shown while it's still arriving.
    for (const bit of (done ? para : para.replace(/\s*\[[\d, ]*$/, "")).split(/(\s*\[\d+(?:\s*,\s*\d+)*\]|(?<![\w/.])(?:https?:\/\/)?(?:russel\.in)?\/[a-z][a-z0-9-]*(?:\/[a-z0-9-]+)*\/?)/)) {
      if (/^\s*\[\d/.test(bit)) {
        for (const n of bit.match(/\d+/g).map(Number)) if (sources[n - 1]) { if (!used.includes(n)) used.push(n); const s = make("sup", "", String(used.indexOf(n) + 1)); p.append(s); }
      } else if (/^(https?:\/\/)?(russel\.in)?\//.test(bit) && ownPage(bit)) p.append(link(ownPage(bit), "russel.in" + ownPage(bit)));
      else p.append(bit);
    }
    return p;
  });
  el.replaceChildren(...paras);
  if (done && used.length) el.append(make("ol", "from", ...used.map((n) => { const s = sources[n - 1]; return make("li", "", safe(s.u) ? link(s.u, s.t) : make("b", "", s.t), make("span", "", s.s)); })));
}
const bare = (t) => t.replace(/\s*\[\d+(?:\s*,\s*\d+)*\]/g, "");
const WAIT = ["Floating off to check my notes", "Having a look through my notes", "One moment, I keep these somewhere"];

export function room(el, { send, keep = "ct-casper", asks = [], page = location.pathname } = {}) {
  send ||= (messages) => fetch("/api/casper", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ messages, page }) });
  const turns = (keep && box.get(keep)) || [];
  const log = make("div", "log"), start = make("div", "asks"), form = make("form", "say2"), label = make("label", "", "Ask Casper"), q = make("textarea"), go = make("button", "ct-btn cs-go"), note = make("p", "ct-small"), again = make("button", "ct-link lk again", "Start again");
  log.setAttribute("role", "log"); log.setAttribute("aria-label", "Your chat with Casper"); log.tabIndex = 0; log.hidden = true;
  q.id = "q"; label.htmlFor = "q"; q.rows = 1; q.maxLength = 500; q.autocomplete = "off"; q.placeholder = "Type anything";
  go.innerHTML = "<svg class=\"ic send\" viewBox=\"0 0 24 24\" width=\"22\" height=\"22\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" aria-hidden=\"true\"><path class=\"mv1\" d=\"M12 20V5M5.500 11L12 4.500 18.500 11\"/></svg>"; go.setAttribute("aria-label", "Ask"); note.setAttribute("role", "status"); again.type = "button"; again.hidden = true;
  form.append(label, make("div", "", q, go));
  const end = () => { log.scrollTop = log.scrollHeight; };
  const add = (who, text, sources, done) => { const t = make("div"), d = make("div", `msg ${who}`, make("b", "", who === "you" ? "You" : "Casper"), t); write(t, text, sources, done); log.append(d); log.hidden = false; again.hidden = false; start.hidden = true; end(); return t; };
  async function ask(text) {
    text = text.trim();
    if (!text || go.disabled) return;
    go.disabled = true; q.value = ""; note.textContent = "";
    add("you", text); turns.push({ role: "user", content: text });
    const t = add("casper", any(WAIT) + "\u2026"); t.classList.add("wait"); log.setAttribute("aria-busy", "true"); mood("thinking");
    let out = "", sources = [];
    try {
      const r = await send(turns.slice(-8).map(({ role, content }) => ({ role, content: bare(content) })));
      if (!r.ok) throw new Error("resting");
      try { sources = JSON.parse(decodeURIComponent(r.headers.get("x-sources") || "[]")); } catch { /* no sources, then */ }
      const reader = r.body.pipeThrough(new TextDecoderStream()).getReader();
      for (let x; !(x = await reader.read()).done;) { out += x.value; if (out.trim()) { if (t.classList.contains("wait")) { t.classList.remove("wait"); mood("talking"); } write(t, out.trim(), sources, false); end(); } }
      if (!out.trim()) throw new Error("resting");
      write(t, out.trim(), sources); turns.push({ role: "assistant", content: out.trim(), sources }); if (keep) box.set(keep, turns.slice(-16));
      mood("happy", 2600); el.dispatchEvent(new CustomEvent("answered", { bubbles: true, detail: sources }));
    } catch {
      turns.pop(); t.classList.remove("wait"); mood("sorry", 6000);
      if (out.trim()) note.textContent = "I lost my thread there. Please ask me again.";
      else write(t, "I\u2019m resting, sorry. Either today\u2019s free answers are used up, or something broke. My notes are all in /docs/ and you can reach Russel at /help");
    }
    log.removeAttribute("aria-busy"); go.disabled = false; end(); q.focus({ preventScroll: true });
  }
  const chips = () => { start.replaceChildren(...asks.map((t) => { const b = make("button", "chip", t); b.type = "button"; b.onclick = () => ask(t); return b; })); start.hidden = !!turns.length || !asks.length; };
  again.onclick = () => { turns.length = 0; if (keep) box.set(keep, null); log.replaceChildren(); log.hidden = true; again.hidden = true; note.textContent = ""; chips(); mood("idle"); q.focus(); };
  form.addEventListener("submit", (e) => { e.preventDefault(); ask(q.value); });
  q.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); ask(q.value); } });
  q.addEventListener("input", () => { if (!go.disabled) mood(q.value ? "listening" : "idle"); });
  chips();
  el.replaceChildren(log, start, form, note, again);
  for (const m of turns) add(m.role === "user" ? "you" : "casper", m.content, m.sources);
  return { ask, focus: () => q.focus(), end };
}

// ---- the one in the corner
const ASKS = (() => { try { return JSON.parse(document.body.dataset.asks || "[]"); } catch { return []; } })();
const PRIVATE = () => make("p", "ct-small ct-muted", "He\u2019s an AI and can be wrong. Your question goes to Cloudflare\u2019s AI, and I don\u2019t keep it. ", link("/docs/privacy", "Privacy"));
function dock() {
  const btn = make("button", "cs-btn", art()), side = make("aside", "cs-dock", btn), panel = make("dialog", "ct cs-panel"), shut = make("button", "x", "Close"), top = make("div", "cs-top", art(), make("p", "", make("b", "", "Casper"), make("span", "", "He speaks for Russel")), shut), body = make("div", "cs-in");
  side.setAttribute("aria-label", "Casper"); btn.type = shut.type = "button"; btn.setAttribute("aria-label", "Ask Casper"); btn.setAttribute("aria-haspopup", "dialog"); panel.setAttribute("aria-label", "Casper"); panel.dataset.theme = "day"; top.dataset.theme = "night";
  panel.append(top, body); document.body.append(side, panel);
  let chat, hi;
  const close = () => panel.close();
  btn.onclick = () => {
    hi?.remove();
    if (!chat) { const r = make("div"); body.append(make("p", "cs-hello", hello()), r, PRIVATE()); chat = room(r, { asks: ASKS }); }
    matchMedia("(max-width: 640px)").matches ? panel.showModal() : panel.show();
    side.classList.add("open"); chat.end(); chat.focus(); mood("happy", 1600);
  };
  // The banner on the home page opens him too, sometimes with a question already typed.
  document.addEventListener("ask-casper", ({ detail }) => { if (!panel.open) btn.click(); if (detail) chat.ask(detail); });
  shut.onclick = close;
  panel.addEventListener("close", () => { side.classList.remove("open"); mood("idle"); btn.focus({ preventScroll: true }); });
  panel.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.preventDefault(); close(); } });
  panel.addEventListener("click", (e) => { if (e.target === panel) close(); });
  // One Casper at a time: while a bigger one is on the screen, the small one stays down. He also fades while the page is moving, so he isn't in the way of reading.
  const bigger = new Set(), eye = new IntersectionObserver((list) => { for (const { target, isIntersecting } of list) bigger[isIntersecting ? "add" : "delete"](target); side.classList.toggle("away", !!bigger.size); }, { threshold: .5 });
  for (const c of document.querySelectorAll("#main .cs, .set")) eye.observe(c);
  let still;
  addEventListener("scroll", () => { if (calm.matches) return; side.classList.add("duck"); clearTimeout(still); still = setTimeout(() => side.classList.remove("duck"), 350); }, { passive: true });
  // One hello, on the first page of a visit, if it's the home page. It leaves by itself.
  if (location.pathname === "/" && !box.get("ct-hi")) setTimeout(() => {
    if (panel.open || bigger.size) return;
    box.set("ct-hi", 1); hi = make("button", "cs-hi", "Hi, I\u2019m Casper. Ask me anything."); hi.type = "button"; hi.onclick = () => btn.click();
    side.prepend(hi); mood("happy", 2400); setTimeout(() => { hi.classList.add("off"); setTimeout(() => hi.remove(), 400); }, 9000);
  }, 2600);
}
export const hello = (h = new Date().getHours()) => h < 5 || h > 22 ? "You\u2019re up late. Me too, but I\u2019m a ghost. What\u2019s on your mind?" : h < 12 ? "Good morning. What are you trying to work out?" : h < 18 ? "Hello. What are you trying to work out?" : "Good evening. What are you trying to work out?";

// ---- his card on the home page: someone asks, he thinks, he answers with a source. Once, when it's first seen.
function scene(el) {
  if (calm.matches) return;
  const him = el.querySelector(".cs"), at = (n, m) => { el.dataset.at = n; him.dataset.mood = m; }, later = (ms, f) => setTimeout(f, ms);
  el.dataset.at = 0;
  const eye = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    eye.disconnect();
    later(250, () => at(1, "listening")); later(950, () => at(1, "thinking")); later(2300, () => at(2, "happy")); later(4600, () => at(2, "idle"));
  }, { threshold: .6 });
  eye.observe(el);
}

if (document.body.dataset.casper !== "no") dock();
document.querySelectorAll(".scene").forEach(scene);
alive();
