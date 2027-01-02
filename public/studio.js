// The studio on the home page and on Casper's. The words and a still picture come first; the live room (room/room.js, built with
// three.js) is fetched afterwards, and only where it can run. With reduced motion, a data saver, a slow connection, or no WebGL, the lit picture stays.
const set = document.querySelector(".set"), hero = set.parentElement, ask = hero.querySelector(".askc");
const calm = matchMedia("(prefers-reduced-motion:reduce)"), narrow = () => innerWidth <= 820;
const still = () => { set.classList.remove("live"); set.classList.add("still"); const i = set.querySelector(".lit img"); if (!i.src) { i.previousElementSibling.srcset = "/room/phone-lit.webp"; i.src = "/room/wide-lit.webp"; } };
const can = () => { try { return !!document.createElement("canvas").getContext("webgl2"); } catch { return false; } };
// On his own page the chat is already there, so pressing him puts the cursor in it.
const casper = (text = "") => { const q = document.getElementById("q"); if (!ask && q) q.focus(); else document.dispatchEvent(new CustomEvent("ask-casper", { detail: text })); };
ask?.addEventListener("submit", (e) => { e.preventDefault(); const q = ask.elements.askc; casper(q.value.trim()); q.value = ""; });

async function live() {
  const { room } = await import("./room/room.js?v=3aac270777d9"), canvas = set.querySelector("canvas"), R = room(canvas, { small: narrow() });
  set.classList.add("live"); set.classList.remove("still"); set.room = R;
  const at = (e) => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; }, inside = ([x, y]) => x >= 0 && x <= 1 && y >= 0 && y <= 1, free = (e) => !e.target.closest?.("a,button,input,textarea,label,dialog,.cs-dock,.log");
  // He drifts after the cursor, or towards a touch. Press him and his chat opens.
  addEventListener("pointermove", (e) => { const p = at(e); if (!inside(p) || R.S.intro < 2.4) return; R.point(...p); canvas.style.cursor = hero.style.cursor = free(e) && R.over(...p) ? "pointer" : ""; }, { passive: true });
  hero.addEventListener("click", (e) => { if (!free(e)) return; const p = at(e); if (R.over(...p)) { R.smile(); casper(); } else R.point(...p); });
  ask?.addEventListener("submit", () => R.smile());
  document.documentElement.addEventListener("pointerleave", () => R.leave());
  addEventListener("resize", () => R.size());
  let seen = true; const go = () => R.play(seen && !document.hidden && !calm.matches);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; go(); }, { threshold: .02 }).observe(set);
  document.addEventListener("visibilitychange", go); calm.addEventListener("change", go);
  canvas.addEventListener("webglcontextlost", () => { R.play(false); still(); });
  go();
}
if (calm.matches || navigator.connection?.saveData || /2g|3g/.test(navigator.connection?.effectiveType) || !can()) still();
else { const start = () => live().catch(still); document.readyState === "complete" ? start() : addEventListener("load", start, { once: true }); }
