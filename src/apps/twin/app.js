// The chat screen. The answer arrives as plain text, a piece at a time, from functions/api/twin.js.
const $ = (id) => document.getElementById(id);
const log = $("log"), form = $("f"), q = $("q"), go = $("go"), start = $("start"), status = $("st");
const turns = [];
form.hidden = start.hidden = false;

// Only links to this site's own pages become links. Everything else stays text.
function write(el, text) {
  el.replaceChildren();
  for (const para of text.replace(/\*\*|^#+ /gm, "").split(/\n{2,}/)) {
    const p = document.createElement("p");
    para.split(/((?<![\w/.])(?:https?:\/\/)?(?:russel\.in)?\/(?:loan|twin|docs|help|dev)\b(?:\/[a-z0-9-]+)*\/?)/).forEach((bit, i) => {
      if (i % 2) { const a = document.createElement("a"); a.className = "ct-link"; a.href = bit.replace(/^(https?:\/\/)?(russel\.in)?/, ""); a.textContent = "russel.in" + a.getAttribute("href"); p.append(a); } else p.append(bit);
    });
    el.append(p);
  }
}
function add(who, text) {
  const d = document.createElement("div"), b = document.createElement("b"), t = document.createElement("div");
  d.className = "msg " + who; b.textContent = who === "you" ? "You" : "My AI twin"; d.append(b, t); write(t, text); log.append(d); log.hidden = false;
  return t;
}
async function ask(text) {
  text = text.trim();
  if (!text || go.disabled) return;
  go.disabled = true; start.hidden = true; q.value = "";
  add("you", text); turns.push({ role: "user", content: text });
  const el = add("twin", "Thinking…"); log.setAttribute("aria-busy", "true");
  el.parentNode.scrollIntoView({ block: "nearest" });
  let out = "";
  try {
    const r = await fetch("/api/twin", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ messages: turns.slice(-8) }) });
    if (!r.ok) throw new Error("resting");
    const reader = r.body.pipeThrough(new TextDecoderStream()).getReader();
    for (let x; !(x = await reader.read()).done;) { out += x.value; if (out.trim()) write(el, out.trim()); }
    if (!out.trim()) throw new Error("resting");
    turns.push({ role: "assistant", content: out.trim() }); status.textContent = ""; $("rate").hidden = false;
  } catch {
    turns.pop();
    if (out.trim()) status.textContent = "That answer was cut short. Please ask again.";
    else write(el, "I’m resting. Either today’s free answers are used up, or something broke. The docs at /docs/ are always open, or you can WhatsApp the real me below.");
  }
  log.removeAttribute("aria-busy"); go.disabled = false; q.focus({ preventScroll: true });
}
for (const t of ["What have you built so far?", "Why does so much of my EMI go to interest?", "Should I pay my loan off early?", "Can you see my loan numbers?"]) {
  const b = document.createElement("button"); b.type = "button"; b.className = "ct-btn quiet"; b.textContent = t; b.onclick = () => ask(t); start.append(b);
}
form.addEventListener("submit", (e) => { e.preventDefault(); ask(q.value); });
q.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); ask(q.value); } });
