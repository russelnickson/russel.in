// "How bright is it now?" A rating of 1 to 5, then one question that depends on it. For any app: {{feedback}} in its page.
// The rating is sent as it's tapped. Each page visit gets a random number, so the second answer joins the first. It isn't kept on the device.
const box = document.getElementById("fb");
if (box) {
  const $ = (s) => box.querySelector(s), note = $("[role=status]"), id = crypto.randomUUID(), words = $("textarea");
  let score = 0, pick = "";
  const send = async (say) => {
    const r = await fetch("/api/feedback", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ app: box.dataset.app, id, score, pick, note: words.value.trim() }) }).catch(() => ({}));
    note.textContent = r.ok ? say : "That didn\u2019t save. You can send a message instead, just below.";
    return r.ok;
  };
  box.addEventListener("change", (e) => {
    if (e.target.name === "fb-score") {
      score = +e.target.value; pick = "";
      box.dataset.score = score;
      for (const f of box.querySelectorAll("[data-when]")) { f.hidden = f.dataset.when !== (score > 3 ? "high" : "low"); for (const i of f.querySelectorAll("input")) i.checked = false; }
      $(".fb-more").hidden = false;
      send("Thank you. That\u2019s saved.");
    } else if (e.target.name.startsWith("fb-pick")) pick = e.target.value;
  });
  $("form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const go = $("button"); go.disabled = true;
    if (await send(score > 3 ? "Thank you. That tells me what to build next." : "Thank you. Russel will read it. Nobody can write back from here, so send a message if you\u2019d like an answer.")) { $(".fb-more").hidden = true; note.focus(); }
    go.disabled = false;
  });
}
