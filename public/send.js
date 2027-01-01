// "Email it to me", for any app. Put {{email}} at the end of its page and a mailto link with data-send="mail" where it's offered.
// If the sender isn't connected, those links keep opening the visitor's own email app.
const $ = (i) => document.getElementById(i);
export async function email({ app, data, on }) {
  const ok = await fetch("/api/email").then((r) => r.json()).then((j) => j.ok, () => false);
  if (!ok) return;
  const box = $("mail"), to = $("mail-to"), go = $("mail-go"), note = $("mail-n");
  for (const a of document.querySelectorAll("[data-send=mail]")) {
    a.setAttribute("aria-haspopup", "dialog");
    a.addEventListener("click", (e) => { e.preventDefault(); note.textContent = ""; $("mail-own").href = a.href; box.showModal(); to.focus(); });
  }
  box.addEventListener("click", (e) => { if (e.target === box || e.target.closest("[data-close]")) box.close(); });
  $("mail-f").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (go.disabled) return;
    to.value = to.value.trim();
    if (!to.checkValidity()) { note.textContent = "That doesn\u2019t look like an email address. Please check it."; to.focus(); return; }
    go.disabled = true; note.textContent = "Sending\u2026";
    const r = await fetch("/api/email", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ app, to: to.value, data: data() }) }).catch(() => ({ status: 0 }));
    go.disabled = false;
    note.textContent = r.status === 200 ? "Sent. It can take a minute, and it may land in spam."
      : r.status === 400 ? "That address didn\u2019t work. Please check it."
      : r.status === 429 ? "That address has had three reports today. Please try tomorrow, or use your own email app."
      : "It didn\u2019t send. Please try again later, or use your own email app.";
    if (r.status === 200) to.value = "";
  });
  on?.();
}
