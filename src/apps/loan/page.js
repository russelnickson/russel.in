// The loan report as one page, for the PDF, the preview and the email. p is the sheet from pdf.js, R is from report.js.
const bits = (h, on, off) => h.split(/<\/?b>/).map((t, i) => [t, i % 2 ? on : off]).filter((b) => b[0]);
export const about = (R) => ({ title: R.title, date: R.date, foot: { path: '/loan', says: 'An estimate, not financial advice. Your bank’s statement is the one that counts.' } });

export function page(p, R) {
  const I = p.INK;
  p.text(bits(R.head, I.glow, I.lamp), 40, 108, { size: 27, bold: true, w: 335, gap: 1.1 });
  p.dots(R.pct, 46, 192, 14.6, 5.4, I.glow, I.unlit);
  p.text(R.loan, 40, 302, { size: 13, w: 515 });
  R.facts.forEach((f, i) => {
    const x = 40 + (i % 3) * 175, y = 322 + Math.floor(i / 3) * 54;
    if (i % 3 === 0) p.rule(y);
    p.text(f[0], x, y + 19, { size: 10.5, fill: I.muted }); p.text(f[1], x, y + 41, { size: 18, bold: true });
  });
  p.box(40, 446, 515, 152, I.raised);
  p.text('What I could do', 58, 474, { size: 16, bold: true });
  if (!R.plan.length) {
    p.text('I haven’t picked anything yet. Even a little extra a month makes the loan shorter.', 58, 497, { size: 11.5, w: 479 });
    for (const y of [526, 553, 580]) p.dotted(58, y, 479, I.deep);
  } else {
    R.plan.forEach((t, i) => { p.dot(61, 493 + i * 19, 2.6, I.spark); p.text(t, 72, 497 + i * 19, { size: 11.5, w: 210 }); });
    const end = p.text(R.says, 300, 474, { size: 13.5, bold: true, fill: I.link, w: 238, gap: 1.3 }), top = Math.max(end + 20, 512);
    R.bars.forEach(([t, says, share], i) => {
      const y = top + i * 36;
      p.text(t, 300, y, { size: 9.5, fill: I.muted }); p.text(says, 537, y, { size: 9.5, bold: true, right: true });
      p.box(300, y + 6, Math.max(2, 2.37 * share), 11, i ? I.glow : I.deep);
    });
  }
  p.text('What to ask the bank', 40, 630, { size: 16, bold: true });
  R.bank.forEach((t, i) => { const y = 654 + i * 34; p.ring(46, y - 4, 5.5, I.deep, I.paper); p.text(t, 62, y, { size: 11.5 }); p.dotted(62, y + 15, 491, I.deep); });
}
