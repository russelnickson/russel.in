import test from "node:test";
import assert from "node:assert/strict";
import { pdf, W, H } from "../src/pdf.js";
import { report, page, about, note, toLink, fromLink } from "../src/apps/loan/report.js";

const S = { p: 7800000, n: 20, k: 5, r: 11.85, e: 0, o: 0 }, all = { more: 8500, yearly: 1, lump: 1e7, cut: .5 };
const make = (s, v) => { const R = report(s, v); return pdf(about(R), (p) => page(p, R)); };

test("the report is one A4 page with every word on it, from small loans to crores", () => {
  for (const s of [S, { ...S, k: 0 }, { ...S, p: 456700000, n: 27.4 }, { ...S, p: 10000, n: .5, k: 0 }, { ...S, n: 40, k: 39.5, r: 40 }]) for (const v of [{}, { more: 500 }, all]) {
    const { file, words } = make(s, v);
    assert.equal(file.match(/\/Type \/Page\b/g).length, 1);
    assert.ok(file.includes(`/MediaBox [0 0 ${W} ${H}]`) && W === 595 && H === 842);
    for (const [t, x, y, size, wide] of words) assert.ok(x >= 39 && x + wide <= 557 && y > size && y < 815, `${t} at ${x}, ${y}`);
    assert.doesNotMatch(words.map((w) => w[0]).join(" "), /\?(?! )|undefined|NaN/);
    // Every object is where the file says it is.
    const at = [...file.slice(file.lastIndexOf("xref\n0")).matchAll(/^(\d{10}) 00000 n/gm)];
    assert.equal(at.length, 15);
    at.forEach(([, o], i) => assert.ok(file.startsWith(`${i + 1} 0 obj`, +o)));
  }
  assert.equal(make(S, all).file, make(S, all).file);
});

test("a link carries the numbers and nothing else, and a bad one is ignored", () => {
  const V = { more: 8500, yearly: 1, lump: 0, cut: .5 };
  assert.deepEqual(fromLink(toLink(S, V)), { S, V });
  for (const bad of ["", "#help", "#p=abc&n=20&r=8", "#p=100&n=20&r=8", "#p=3500000&n=20&k=30&r=8", "#p=3500000&n=20&r=8&cut=9"]) assert.equal(fromLink(bad), null, bad);
});

test("the WhatsApp note reads like a person wrote it", () => {
  const say = (s, v) => note(report(s, v), "LINK", true).split("\n")[2];
  assert.equal(say(S, { more: 8500 }), "I still owe ₹71.5 lakh. If I pay ₹8,500 more every month, I’d pay ₹19.5 lakh less interest and finish 3 years 1 month sooner.");
  assert.equal(say(S, {}), "I still owe ₹71.5 lakh.");
  assert.match(say(S, { lump: 1e9 }), /once, now, that clears it today\.$/);
  assert.match(say(S, { more: 8500, yearly: 1, cut: .5 }), /month, pay one extra EMI every year and get the rate down by 0\.5 points, I’d pay/);
});
