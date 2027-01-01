// Casper's own page. The chat itself is in src/casper.js, which every page shares.
import { room, hello } from "../casper.js?v=53ec089741dc";
const el = document.getElementById("room");
document.getElementById("hello").textContent = hello();
room(el, { asks: JSON.parse(document.body.dataset.asks) });
el.addEventListener("answered", () => { document.getElementById("rate").hidden = false; });
