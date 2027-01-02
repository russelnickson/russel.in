// The find box on Docs, Dev and Help. It reads one small file and searches it in the browser.
const box = document.querySelector(".find"), input = document.getElementById("find"), list = document.getElementById("find-r"), note = document.getElementById("find-n"), hub = document.querySelector(".hub");
let data;
box.hidden = false;
async function run() {
  const ask = input.value.toLowerCase().replaceAll("'", "’").match(/[\p{L}\p{N}₹’]+/gu) || [];
  hub.hidden = ask.length > 0;
  if (!ask.length) { list.replaceChildren(); note.textContent = ""; return; }
  data ??= await fetch("/find.json").then((r) => r.json());
  const hits = data.map((d) => { const t = `${d.p} ${d.t}`.toLowerCase(), x = d.x.toLowerCase(); return { d, s: ask.every((w) => t.includes(w) || x.includes(w)) ? ask.reduce((s, w) => s + (t.includes(w) ? 3 : 1), 0) : 0 }; }).filter((h) => h.s).sort((a, b) => b.s - a.s).slice(0, 12);
  note.textContent = hits.length ? `${hits.length === 12 ? "First 12" : hits.length} found` : "Nothing found. Try one simple word, or ask a person on the Help page.";
  list.replaceChildren(...hits.map(({ d }) => { const li = document.createElement("li"), a = document.createElement("a"), b = document.createElement("b"), s = document.createElement("span"); a.href = d.u; b.textContent = d.t; s.textContent = d.p; a.append(b, s); li.append(a); return li; }));
}
input.addEventListener("input", run);
if (input.value) run();
