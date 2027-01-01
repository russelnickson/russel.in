// "Email it to me", for any app. Put {{email}} at the end of its page and a mailto link with data-send="mail" where it's offered.
// If the sender isn't connected, those links keep opening the visitor's own email app.
const $ = (i) => document.getElementById(i);
export async function email({ app, data, on }) {
  const ok = await fetch("/api/email").then((r) => r.json()).then((j) => j.ok, () => false);
  if (!ok) return;
  const box = $("mail"), to = $("mail-to"), note = $("mail-n"), head = $("mail-h"), say = $("mail-say"), tip = $("mail-tip");
  let last = "", turn = 0;
  // One screen at a time: ask, sending, sent or failed.
  const show = (state, h, s = "", t = "") => {
    box.dataset.state = state; head.textContent = h; tip.textContent = t; note.textContent = ""; to.removeAttribute("aria-invalid");
    // The address is set as text and stands out on its own line.
    say.replaceChildren(...s.split(to.value && state !== "ask" ? to.value : "\n").flatMap((b, i) => { if (!i) return [b]; const a = document.createElement("strong"); a.textContent = to.value; return [a, b]; }));
    (state === "ask" ? to : head).focus();
  };
  const ask = () => show("ask", "Email it to me");
  const wrong = (t) => { ask(); note.textContent = t; to.setAttribute("aria-invalid", "true"); };
  for (const a of document.querySelectorAll("[data-send=mail]")) {
    a.setAttribute("aria-haspopup", "dialog");
    a.addEventListener("click", (e) => { e.preventDefault(); $("mail-own").href = a.href; box.showModal(); if (box.dataset.state !== "sending") ask(); });
  }
  box.addEventListener("click", (e) => { if (e.target === box || e.target.closest("[data-close]")) box.close(); });
  $("mail-other").addEventListener("click", () => { to.value = ""; ask(); });
  const go = async () => {
    if (box.dataset.state === "sending") return;
    to.value = to.value.trim();
    if (!to.checkValidity()) return wrong(to.value ? "That doesn\u2019t look like an email address. Please check it." : "Type your email address first.");
    const body = JSON.stringify({ app, to: to.value, data: data() }), me = ++turn;
    const where = "If it isn\u2019t there in a few minutes, look in spam or Promotions.";
    if (body === last) return show("sent", "Already on its way", `I\u2019ve sent this same report to ${to.value}.`, `I don\u2019t send the same one twice in a day. ${where}`);
    show("sending", "Sending\u2026", `To ${to.value}`);
    // At least a second, so the screen can be read before it changes.
    const [r] = await Promise.all([fetch("/api/email", { method: "POST", headers: { "content-type": "application/json" }, body, signal: AbortSignal.timeout?.(20000) }).catch(() => ({ status: 0 })), new Promise((k) => setTimeout(k, 1100))]);
    if (me !== turn) return;
    if (r.status === 200) { last = body; show("sent", "It\u2019s on its way", `I\u2019ve sent your report to ${to.value}.`, `Look for an email from Curious Techi. It can take a minute. ${where}`); }
    else if (r.status === 400) wrong("That address didn\u2019t work. Please check it.");
    else if (r.status === 429) { show("failed", "That\u2019s three today", `${to.value} has had three reports in 24 hours, so this one wasn\u2019t sent.`, "Try tomorrow, or use your own email app."); box.dataset.state = "full"; }
    else show("failed", "It didn\u2019t send", r.status ? "Something went wrong at my end. Your address is fine." : "I couldn\u2019t reach the server. Check your connection.", "Try again, or use your own email app.");
  };
  $("mail-f").addEventListener("submit", (e) => { e.preventDefault(); go(); });
  $("mail-again").addEventListener("click", go);
  on?.();
}
