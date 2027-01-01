// Shows a message the way WhatsApp will: *bold*, lists, and the time at the foot. Everything is set as text, never as HTML.
export function bubble(el, text) {
  const put = (tag, t) => { const n = document.createElement(tag); t.split("*").forEach((b, i) => { if (i % 2) { const s = document.createElement("strong"); s.textContent = b; n.append(s); } else n.append(b); }); return n; };
  const out = []; let list;
  for (const line of text.split("\n")) {
    const m = line.match(/^(?:(-)|\d+\.) (.*)/);
    if (!m) { list = null; out.push(put("p", line)); continue; }
    if (!list) out.push(list = document.createElement(m[1] ? "ul" : "ol"));
    list.append(put("li", m[2]));
  }
  const t = document.createElement("time"); t.textContent = new Date().toLocaleTimeString("en-GB", { hour: "numeric", minute: "2-digit" }); out.push(t);
  el.replaceChildren(...out);
}
