// A one-page A4 report in the Curious Techi look, drawn here and saved as a PDF. Any app can use it.
// The browser's own print isn't used: phones add their own margins and paper size, and split the page.
const W = 595, H = 842, S = 2.8; // points, and pixels for each point (about 200 a inch)
export const INK = { night: "#0f1219", raised: "#fdeedd", paper: "#fff8ee", ink: "#1b1a21", muted: "#6a4f4b", line: "#ecd3bd", deep: "#94585a", glow: "#e39a7e", lamp: "#fff1dc", soft: "#c9b3a5", link: "#a63a24", spark: "#f0735a" };
const picture = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
let art;
// Fonts and drawings, once. Call it early, so that making the PDF later needs no waiting (phones only allow sharing right after a tap).
export const ready = () => (art ??= Promise.all([picture("/robot-night.svg"), picture("/word-night.svg"), document.fonts.load("600 20px Inter", "A₹"), document.fonts.load("400 20px Inter", "A₹")]).catch((e) => { art = null; throw e; }));

// Starts a page on a canvas: night band with the wordmark and the robot, warm paper, and the line at the foot.
export async function paper(canvas, { title, date, foot, band = 272 }) {
  const [robot, word] = await ready();
  canvas.width = W * S; canvas.height = H * S;
  const g = canvas.getContext("2d"), words = [];
  g.scale(S, S); g.textBaseline = "alphabetic";
  const p = {
    g, W, H, words,
    box(x, y, w, h, fill) { g.fillStyle = fill; g.fillRect(x, y, w, h); },
    rule(y, x = 40, w = W - 80, fill = INK.line) { g.fillStyle = fill; g.fillRect(x, y, w, 1); },
    dot(x, y, r, fill, line) { g.beginPath(); g.arc(x, y, r, 0, 7); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = 1.2; g.stroke(); } },
    // Text from x, with its baseline at y. Give w to wrap. Parts may be [words, colour] pairs. Returns the last baseline.
    text(t, x, y, { size = 12, bold, fill = INK.ink, w = 1e4, gap = 1.35, right } = {}) {
      g.font = `${bold ? 600 : 400} ${size}px Inter, sans-serif`;
      try { g.letterSpacing = `${(bold ? -0.03 : -0.01) * size}px`; } catch { /* older browsers space it normally */ }
      const parts = typeof t === "string" ? [[t, fill]] : t, space = g.measureText(" ").width;
      const bits = parts.flatMap(([s, c]) => s.split(" ").filter(Boolean).map((b) => [b, c || fill]));
      let line = [], wide = 0;
      const put = () => { let at = right ? x - wide : x; words.push([line.map((b) => b[0]).join(" "), at, y, size]); for (const [b, c] of line) { g.fillStyle = c; g.fillText(b, at, y); at += g.measureText(b).width + space; } };
      for (const b of bits) {
        const n = g.measureText(b[0]).width;
        if (line.length && wide + space + n > w) { put(); y += size * gap; line = []; wide = 0; }
        wide += (line.length ? space : 0) + n; line.push(b);
      }
      put();
      return y;
    },
    dots(pct, x, y, pitch, r, on, off) { for (let j = 0; j < 100; j++) p.dot(x + (j % 20) * pitch, y + Math.floor(j / 20) * pitch, r, j < pct ? on : off); },
  };
  p.box(0, 0, W, H, INK.paper); p.box(0, 0, W, band, INK.night);
  g.save(); g.beginPath(); g.rect(0, 0, W, band); g.clip(); g.drawImage(robot, W - 330, band - 292, 475, 329); g.restore();
  g.drawImage(word, 40, 30, 110, 110 * 100 / 569.19);
  p.text([[title, INK.lamp], [date, INK.soft]], 40, 74, { size: 11 });
  p.rule(H - 54);
  p.text(`russel.in${foot.path}`, 40, H - 32, { size: 12, bold: true });
  p.text(foot.says, W - 40, H - 32, { size: 9.5, fill: INK.muted, right: true });
  return p;
}

// One page, one picture, and the same words laid over it unseen, so the PDF can be searched, copied and read aloud.
export function pdf(canvas, p, title) {
  const enc = new TextEncoder(), jpg = Uint8Array.from(atob(canvas.toDataURL("image/jpeg", 0.92).split(",")[1]), (c) => c.charCodeAt(0));
  const safe = (t) => t.replace(/₹/g, "Rs ").replace(/[\u2018\u2019]/g, "'").replace(/[^\x20-\x7e]/g, " ").replace(/[\\()]/g, "\\$&");
  const over = `q ${W} 0 0 ${H} 0 0 cm /I Do Q\nBT 3 Tr\n${p.words.map(([t, x, y, s]) => `/F ${s} Tf 1 0 0 1 ${x.toFixed(1)} ${(H - y).toFixed(1)} Tm (${safe(t)}) Tj`).join("\n")}\nET`;
  const parts = [], at = [];
  let n = 0;
  const add = (x) => { const b = typeof x === "string" ? enc.encode(x) : x; parts.push(b); n += b.length; };
  const obj = (i, ...x) => { at[i] = n; add(`${i} 0 obj\n`); x.forEach(add); add("\nendobj\n"); };
  add("%PDF-1.4\n");
  obj(1, "<< /Type /Catalog /Pages 2 0 R /Lang (en-GB) /ViewerPreferences << /DisplayDocTitle true >> >>");
  obj(2, "<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
  obj(3, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Contents 4 0 R /Resources << /XObject << /I 5 0 R >> /Font << /F 6 0 R >> >> >>`);
  obj(4, `<< /Length ${over.length} >>\nstream\n${over}\nendstream`);
  obj(5, `<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`, jpg, "\nendstream");
  obj(6, "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
  obj(7, `<< /Title (${safe(title)}) /Creator (russel.in) >>`);
  const start = n;
  add(`xref\n0 8\n0000000000 65535 f \n${at.slice(1).map((x) => `${String(x).padStart(10, "0")} 00000 n \n`).join("")}trailer\n<< /Size 8 /Root 1 0 R /Info 7 0 R >>\nstartxref\n${start}\n%%EOF\n`);
  return new Blob(parts, { type: "application/pdf" });
}

// On a phone this opens the share sheet, where WhatsApp, Files and Mail are. On a laptop it downloads.
export async function save(blob, name) {
  const file = new File([blob], name, { type: "application/pdf" });
  if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return "shared"; } catch (e) { if (e.name === "AbortError") return ""; }
  }
  const a = document.createElement("a"), url = URL.createObjectURL(blob);
  a.href = url; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
  return "saved";
}
