// The browser's side of a report: the page drawn on a canvas, for the preview, and the PDF saved or shared. The drawing itself is in pdf.js.
import { layout, pdf, ART, W, H } from './pdf.js?v=021a8276ed5c';

// Call it early, so nothing has to load between a tap and the share menu. Phones only allow sharing right after a tap.
let fonts;
export const ready = () => (fonts ??= Promise.all([document.fonts.load('600 20px Inter', 'A₹'), document.fonts.load('400 20px Inter', 'A₹')]));

export async function preview(canvas, about, draw) {
  await ready();
  const S = 2.8, g = canvas.getContext('2d');
  canvas.width = W * S; canvas.height = H * S; g.scale(S, S); g.lineCap = 'round';
  draw(layout({
    box(x, y, w, h, fill) { g.fillStyle = fill; g.fillRect(x, y, w, h); },
    line(x, y, w, thick, fill, every) { g.strokeStyle = fill; g.lineWidth = thick; g.setLineDash(every ? [.01, every - .01] : []); g.beginPath(); g.moveTo(x, y); g.lineTo(x + w + .02, y); g.stroke(); },
    run(t, x, y, size, bold, fill, wide) { g.font = `${bold ? 600 : 400} ${size}px Inter, sans-serif`; g.fillStyle = fill;
      // Spaced to the same width as in the PDF, which has one cut of the font for every size.
      try { g.letterSpacing = '0px'; g.letterSpacing = `${(wide - g.measureText(t).width) / t.length}px`; } catch { /* older browsers space it normally */ } g.fillText(t, x, y); },
    art(name, x, y, k, clip) { g.save(); g.beginPath(); g.rect(...clip); g.clip(); g.translate(x, y); g.scale(k, k); g.lineCap = 'butt'; g.setLineDash([]); for (const [d, fill, stroke, w] of ART[name]) { const q = new Path2D(d); if (stroke) { g.strokeStyle = stroke; g.lineWidth = w; g.stroke(q); } else { g.fillStyle = fill; g.fill(q); } } g.restore(); },
  }, about));
}
export const file = (name, about, draw) => new File([Uint8Array.from(pdf(about, draw).file, (c) => c.charCodeAt(0))], name, { type: 'application/pdf' });

// Phones can hand a file to another app. Laptops mostly can't do it well, so there it's a download.
export const canShare = (f) => matchMedia('(pointer: coarse)').matches && !!navigator.canShare?.({ files: [f] });
// "shared", "closed" if they changed their mind, or "" if the phone said no.
export const share = (data) => navigator.share(data).then(() => 'shared', (e) => (e.name === 'AbortError' ? 'closed' : ''));
export function download(f) {
  const a = document.createElement('a'), url = URL.createObjectURL(f);
  a.href = url; a.download = f.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
}
