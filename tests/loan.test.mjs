import test from "node:test";
import assert from "node:assert/strict";
import { Sums, words, span, num } from "../src/apps/loan/sums.js";

// A second method, written separately: exact whole numbers (one unit = 1e-12 rupee) instead of floating point.
const U = 10n ** 12n, R = 10n ** 18n;
const mul = (a, r) => (a * r) / R;
function ref(p, rateBp, n, k, plan = {}) {
  const r = (BigInt(rateBp) * R) / 120000n;
  let g = R;
  for (let i = 0; i < n; i++) g = (g * (R + r)) / R;
  const emi = (mul(BigInt(p) * U, r) * g) / (g - R);
  let b = BigInt(p) * U;
  for (let i = 0; i < k; i++) b += mul(b, r) - emi;
  const owed = b, r2 = (BigInt(rateBp - (plan.cutBp || 0)) * R) / 120000n;
  b -= BigInt(plan.lump || 0) * U;
  let m = 0, interest = 0n;
  while (b > U / 200n) {
    m++;
    const i = mul(b, r2);
    let pay = emi + BigInt(plan.more || 0) * U + (plan.yearly && m % 12 === 0 ? emi : 0n);
    if (pay > b + i) pay = b + i;
    b += i - pay;
    interest += i;
  }
  const f = (x) => Number(x) / 1e12;
  return { emi: f(emi), owed: f(owed), interest: f(interest), months: m };
}
// The same "random" loans on every run.
let seed = 7;
const rnd = (a, b) => { seed = (seed * 1103515245 + 12345) % 2147483648; return a + Math.floor((seed / 2147483648) * (b - a + 1)); };
const near = (a, b, why) => assert.ok(Math.abs(a - b) < 0.5, `${why}: ${a} and ${b}`);

test("200 loans match the second method", () => {
  for (let i = 0; i < 200; i++) {
    const p = rnd(1, 400) * 50000, bp = rnd(600, 1800), n = rnd(12, 360), k = rnd(0, n - 6);
    const plan = { more: rnd(0, 2) * 2500, yearly: rnd(0, 1), cutBp: rnd(0, 4) * 25 };
    const emi = Sums.emi(p, bp / 100, n), owed = Sums.owed(p, bp / 100, n, k);
    plan.lump = Math.min(rnd(0, 3) * 20000, Math.floor(owed / 2));
    const base = Sums.run(owed, bp / 100, emi), with_ = Sums.run(owed, bp / 100, emi, { ...plan, cut: plan.cutBp / 100 });
    const a = ref(p, bp, n, k), b = ref(p, bp, n, k, plan), id = JSON.stringify({ p, bp, n, k, plan });
    near(emi, a.emi, id); near(owed, a.owed, id); near(base.interest, a.interest, id); near(with_.interest, b.interest, id);
    assert.equal(base.months, n - k, id);
    assert.equal(with_.months, b.months, id);
    near(emi * k - (p - owed) + base.interest, emi * n - p, `interest so far and to come add up, ${id}`);
    assert.ok(with_.interest <= base.interest + 0.01, id);
  }
});
test("the example in the docs", () => {
  const emi = Sums.emi(3500000, 8, 240), owed = Sums.owed(3500000, 8, 240, 60), paid = emi * 60;
  assert.equal(Math.round(emi), 29275);
  assert.equal(words(paid), "₹17.6 lakh");
  assert.equal(words(3500000 - owed), "₹4.4 lakh");
  assert.equal(Math.round(((paid - (3500000 - owed)) / paid) * 100), 75);
  const more = Sums.run(owed, 8, emi, { more: 3000 }), base = Sums.run(owed, 8, emi);
  assert.equal(words(base.interest - more.interest), "₹4 lakh");
  assert.equal(span(base.months - more.months), "2 years 5 months");
});
test("an EMI that never covers the interest has no end", () => assert.equal(Sums.run(3300000, 8, 20000), null));
test("no interest, and a loan paid off today", () => {
  assert.equal(Sums.emi(120000, 0, 12), 10000);
  assert.equal(Sums.run(50000, 8, 5000, { lump: 50000 }).months, 0);
});
test("numbers the way people type and read them", () => {
  assert.equal(num("35 lakh"), 3500000); assert.equal(num("35,00,000"), 3500000); assert.equal(num("1.2 cr"), 12000000); assert.ok(Number.isNaN(num("")));
  assert.equal(words(12000000), "₹1.2 crore"); assert.equal(words(100000), "₹1 lakh"); assert.equal(words(99990), "₹1 lakh"); assert.equal(words(9999999), "₹1 crore"); assert.equal(words(29275), "₹29,300"); assert.equal(words(3000), "₹3,000");
  assert.equal(span(12), "1 year"); assert.equal(span(25), "2 years 1 month"); assert.equal(span(0), "0 months");
});
