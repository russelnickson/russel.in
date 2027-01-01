// What Loan check says, in words. The page and the email (functions/api/email.js) both use this, so they can't disagree.
import { Sums, words, span } from './sums.js?v=021a8276ed5c';
export { page, about } from './page.js?v=021a8276ed5c';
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
    head: L.head, pct: L.pct, whole: L.whole, owe: words(L.bal), facts: L.facts, plan: c.list, says: bare(c.says), bank: BANK,
    // Interest left, before and after: label, words, and length out of 100.
    bars: [['Interest left as it is', L.base, 100], ['With this plan', c.x, L.base.interest ? c.x.interest / L.base.interest * 100 : 0]].map(([t, x, share]) => [t, words(x.interest) + ', ' + span(x.months), share]) };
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
// The short message that goes with the PDF, or with a link that opens this report. In the sender's own voice, since they send it.
export function note(R, link, attached) {
  const list = R.plan.map((x) => x[0].toLowerCase() + x.slice(1)), ticks = list.length > 1 ? list.slice(0, -1).join(', ') + ' and ' + list.at(-1) : list[0];
  return ['*₹' + R.pct + ' of every ₹100 ' + (R.whole ? 'I’ll pay on my loan is' : 'I’ve paid on my loan went to') + ' interest.*', '',
    'I still owe ' + R.owe + '.' + (ticks ? ' If I ' + ticks + ', ' + (R.says.startsWith('You’d') ? R.says.replace('You’d', 'I’d') : 'that clears it today.') : ''), '',
    attached ? 'My one-page report is attached. Check your own loan:' : 'My full report is here, and you can put in your own numbers:', link].join('\n');
}
// A link that opens the page with these numbers. They sit after the #, which browsers never send to a server.
export const toLink = (S, V) => '#' + new URLSearchParams(Object.entries({ ...Object.fromEntries(Object.keys(LIM).map((k) => [k, S[k]])), ...V }).filter(([, v]) => v).map(([k, v]) => [k, String(+(+v).toFixed(2))]));
export function fromLink(hash) {
  if (!/^#p=/.test(hash)) return null;
  const d = Object.fromEntries([...new URLSearchParams(hash.slice(1))].map(([k, v]) => [k, Number(v)]));
  return fromNumbers(d) && { S: Object.fromEntries(Object.keys(LIM).map((k) => [k, d[k] || 0])), V: Object.fromEntries(Object.keys(PLAN).map((k) => [k, d[k] || 0])) };
}
// As an email, under the wordmark. Every word comes from this file; only numbers come from outside. Tables and plain styles, because that's what email apps understand.
export function html(R, site) {
  const box = (bg, inner, pad = '28px 28px') => `<tr><td style="background:${bg};padding:${pad}">${inner}</td></tr>`, h = (t) => `<h2 style="font-size:20px;line-height:1.3;margin:0 0 12px;color:#1b1a21">${t}</h2>`;
  const dots = [0, 1, 2, 3, 4].map((r) => { const on = Math.min(20, Math.max(0, R.pct - r * 20)); return `<span style="color:#e39a7e">${'&#9679;'.repeat(on)}</span><span style="color:#57383f">${'&#9679;'.repeat(20 - on)}</span>`; }).join('<br>');
  const fact = (f) => `<td width="50%" valign="top" style="padding:14px 12px 14px 0;border-top:1px solid #ecd3bd"><span style="font-size:14px;color:#6a4f4b">${f[0]}</span><br><b style="font-size:22px;line-height:1.35;color:#1b1a21">${f[1]}</b></td>`;
  const pairs = []; for (let i = 0; i < R.facts.length; i += 2) pairs.push(`<tr>${fact(R.facts[i])}${R.facts[i + 1] ? fact(R.facts[i + 1]) : '<td style="border-top:1px solid #ecd3bd"></td>'}</tr>`);
  const bar = ([t, says, share], i) => `<p style="margin:14px 0 6px;font-size:14px;color:#6a4f4b">${t}: <b style="color:#1b1a21">${says}</b></p><table role="presentation" width="${Math.max(1, Math.round(share))}%" cellpadding="0" cellspacing="0"><tr><td height="14" style="height:14px;line-height:14px;font-size:0;background:${i ? '#e39a7e' : '#94585a'}">&nbsp;</td></tr></table>`;
  return box('#0f1219', `<p style="margin:0 0 10px;font-size:14px;color:#c9b3a5">${R.title}, ${R.date}</p><h1 style="margin:0 0 18px;font-size:30px;line-height:1.15;letter-spacing:-.5px;color:#fff1dc">${R.head.replace('<b>', '<span style="color:#e39a7e">').replace('</b>', '</span>')}</h1><div aria-hidden="true" style="font-size:15px;line-height:16px;letter-spacing:1px;white-space:nowrap">${dots}</div>`, '14px 28px 4px')
    + `<tr><td style="background:#0f1219;font-size:0"><img src="${site}/mail.png" width="600" alt="" style="display:block;width:100%;height:auto;border:0"></td></tr>`
    + box('#fff8ee', `<p style="margin:0 0 18px">${R.loan}</p><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${pairs.join('')}</table>`, '26px 28px 18px')
    + (R.plan.length ? box('#fdeedd', `${h('What I could do')}<ul style="margin:0 0 14px;padding-left:20px">${R.plan.map((x) => `<li style="margin:0 0 4px">${x}</li>`).join('')}</ul><p style="margin:0;font-size:19px;line-height:1.35;font-weight:600;color:#a63a24">${R.says}</p>${R.bars.map(bar).join('')}`) : '')
    + box('#fff8ee', `${h('What to ask the bank')}<ol style="margin:0;padding-left:22px">${R.bank.map((x) => `<li style="margin:0 0 8px">${x}</li>`).join('')}</ol><p style="margin:22px 0 0">Your one-page PDF is attached, with space to write down what the bank says.</p><p style="margin:22px 0 0"><a href="${site}/loan/?from=email" style="display:inline-block;background:#1b1a21;color:#fff1dc;padding:13px 22px;font-weight:600;text-decoration:none">Try other numbers</a></p><p style="margin:24px 0 0;font-size:14px;color:#6a4f4b">An estimate to help you ask better questions, not financial advice. Your bank’s statement is the one that counts.</p>`);
}
