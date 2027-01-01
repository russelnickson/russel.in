// What Loan check says, in words. The page and the email (functions/api/email.js) both use this, so they can't disagree.
import { Sums, words, span } from './sums.js';
export const LIM = { p: [10000, 5e8], n: [.5, 40], k: [0, 40], r: [.5, 40], e: [0, 5e7], o: [0, 5e8] };
const PLAN = { more: [0, 5e7], yearly: [0, 1], lump: [0, 5e8], cut: [0, 2] };
export const points = (x) => x.toFixed(2).replace(/0$/, '') + ' points';
const BANK = ['Will you keep my EMI the same and cut the years if I pay extra?', 'What do you charge if I pay some of it early?', 'Has my loan been made longer since I took it?', 'Can I have my latest statement, with the principal and interest paid till date?'];

// Where the loan stands. S is { p: borrowed, n: years, k: years paid, r: rate, e: exact EMI or 0, o: exact balance or 0 }.
export function stand(S) {
  const N = Math.round(S.n * 12), K = Math.round(S.k * 12), emi = S.e || Sums.emi(S.p, S.r, N), bal = S.o || Sums.owed(S.p, S.r, N, K);
  const paid = emi * K, off = S.p - bal, int = paid - off, base = Sums.run(bal, S.r, emi), L = { N, K, emi, bal, base, exact: !!(S.e || S.o), warn: '' };
  if (bal > S.p) L.warn = 'What you still owe is more than what you borrowed. Please check those two numbers.';
  else if (!base) L.warn = 'At this rate, an EMI of ' + words(emi) + ' doesn’t cover the interest on ' + words(bal) + '. The loan would never end. Please check the numbers, and if they’re right, call your bank.';
  else if (K && int < 0) L.warn = 'These numbers don’t add up. ' + span(K) + ' of this EMI comes to less than the amount that came off the loan. You may have paid some extra, or the EMI may have changed.';
  if (L.warn) return L;
  const whole = !K, all = whole ? base.interest + bal : paid;
  L.whole = whole;
  L.pct = Math.round((whole ? base.interest : int) / all * 100);
  L.head = (whole ? 'Out of every ₹100 you’ll pay, ' : 'Out of every ₹100 you’ve paid so far, ') + '<b>₹' + L.pct + ' ' + (whole ? 'is' : 'went to') + ' interest.</b>';
  L.facts = whole ? [['EMI', words(emi)], ['You’ll pay in all', words(all)]] : [['Interest paid so far', words(int)], ['Came off the loan', words(off)]];
  L.facts.push(['You still owe', words(bal)], ['Interest still to come', words(base.interest)]);
  if (!whole) L.facts.push(['EMI', words(emi)]);
  L.facts.push(['Time left', span(base.months)]);
  return L;
}
// What a plan changes. V is { more, yearly, lump, cut }, each left out or 0 if it isn't ticked.
export function change(S, L, V) {
  const x = Sums.run(L.bal, S.r, L.emi, { ...V, lump: Math.min(V.lump || 0, L.bal) }), saved = L.base.interest - x.interest, sooner = L.base.months - x.months;
  const list = [];
  if (V.more) list.push('Pay ' + words(V.more) + ' more every month');
  if (V.yearly) list.push('Pay one extra EMI every year');
  if (V.lump) list.push('Pay ' + words(Math.min(V.lump, L.bal)) + ' once, now');
  if (V.cut) list.push('Get the rate down by ' + points(V.cut));
  const says = !list.length ? '' : x.months ? 'You’d pay <b>' + words(saved) + ' less interest</b>' + (sooner ? ' and finish ' + span(sooner) + ' sooner.' : '.') : 'That clears the loan today.';
  return { x, saved, sooner, list, says };
}

const bare = (h) => h.replace(/<[^>]+>/g, '');
export function report(S, V, timeZone) {
  const L = stand(S);
  if (L.warn) return null;
  const c = change(S, L, V);
  return { title: 'My loan check', date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone }),
    loan: words(S.p) + ' over ' + span(L.N) + ', at ' + (+S.r.toFixed(2)) + '% a year. ' + (L.K ? 'Paying for ' + span(L.K) + ' so far.' : 'Not started paying yet.'),
    head: L.head, facts: L.facts, plan: c.list, says: bare(c.says), bank: BANK };
}
// The same report from numbers that came over the network. Anything that isn't a sensible number gives nothing back.
export function fromNumbers(d) {
  const take = (lim) => { const o = {}; for (const k in lim) { const v = d?.[k] ?? 0; if (typeof v !== 'number' || !(v >= lim[k][0] && v <= lim[k][1])) return null; o[k] = v; } return o; };
  const S = take(LIM), V = take(PLAN);
  return S && V && S.k < S.n && V.cut < S.r ? report(S, V, 'Asia/Kolkata') : null;
}
// As plain words, for WhatsApp (with *bold*) and email.
export function plain(R, bold) {
  const s = (t) => (bold ? '*' + t + '*' : t);
  return [s(R.title) + ', ' + R.date, R.loan, '', s(bare(R.head)), '', ...R.facts.map((f) => f[0] + ': ' + f[1]), ...(R.plan.length ? ['', s('What I could do'), ...R.plan.map((x) => '- ' + x), R.says] : []),
    '', s('What to ask the bank'), ...R.bank.map((x, i) => i + 1 + '. ' + x), '', 'Check yours at russel.in/loan. An estimate, not financial advice.'].join('\n');
}
// As an email. Every word comes from this file; only numbers come from outside.
export function html(R) {
  const h = (t) => `<h2 style="font-size:20px;line-height:1.3;margin:32px 0 8px">${t}</h2>`, li = (x) => `<li style="margin:0 0 6px">${x}</li>`;
  return `<h1 style="font-size:28px;line-height:1.2;margin:0">${R.title}</h1><p style="margin:4px 0 0;color:#6b5a57">${R.date}</p><p>${R.loan}</p>
<p style="font-size:24px;line-height:1.3">${R.head}</p>
<table style="width:100%;border-collapse:collapse" role="presentation">${R.facts.map((f) => `<tr><td style="padding:10px 0;border-bottom:1px solid #e3cdb9">${f[0]}</td><td style="padding:10px 0;border-bottom:1px solid #e3cdb9;text-align:right;font-weight:600">${f[1]}</td></tr>`).join('')}</table>
${R.plan.length ? `${h('What I could do')}<ul style="padding-left:20px;margin:0">${R.plan.map(li).join('')}</ul><p style="font-weight:600">${R.says}</p>` : ''}
${h('What to ask the bank')}<ol style="padding-left:20px;margin:0">${R.bank.map(li).join('')}</ol>
<p style="color:#6b5a57;font-size:15px;margin-top:32px">An estimate to help you ask better questions, not financial advice. Your bank’s statement is the one that counts.</p>`;
}
