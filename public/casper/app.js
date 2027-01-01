// Casper's own page. The chat itself is in src/casper.js, which every page shares.
import { room } from "../casper.js?v=069b31b6ace5";
const el = document.getElementById("room");
// He looks pleased in the studio too.
el.addEventListener("answered", () => document.querySelector(".set").room?.smile());
room(el, { asks: JSON.parse(document.body.dataset.asks) });
el.addEventListener("answered", () => { document.getElementById("rate").hidden = false; });
