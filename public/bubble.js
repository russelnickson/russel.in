// Shows a message the way WhatsApp will: *bold*, lists, and the time at the foot. Everything is set as text, never as HTML.
// card is what sits above the words: a PDF { file, about }, or a link's picture { img, title, about }.
export function bubble(el, text, card) {
  const put = (tag, t) => { const n = document.createElement(tag); t.split("*").forEach((b, i) => { if (i % 2) { const s = document.createElement("strong"); s.textContent = b; n.append(s); } else n.append(b); }); return n; };
  const out = []; let list;
  for (const line of text.split("\n")) {
    const m = line.match(/^(?:(-)|\d+\.) (.*)/);
    if (!m) { list = null; out.push(put("p", line)); continue; }
    if (!list) out.push(list = document.createElement(m[1] ? "ul" : "ol"));
    list.append(put("li", m[2]));
  }
  const t = document.createElement("time"); t.textContent = new Date().toLocaleTimeString("en-GB", { hour: "numeric", minute: "2-digit" }); out.push(t);
  if (card) {
    const box = document.createElement("div"), pic = document.createElement(card.img ? "img" : "canvas"), b = document.createElement("b"), s = document.createElement("span");
    const old = el.querySelector("canvas"); // kept, so it doesn't flicker while the numbers change
    if (card.img) { pic.src = card.img; pic.alt = ""; pic.width = 1200; pic.height = 630; }
    b.textContent = card.file || card.title; s.textContent = card.about; box.className = "card"; box.append(card.file && old ? old : pic, b, s); out.unshift(box);
  }
  el.replaceChildren(...out);
}
