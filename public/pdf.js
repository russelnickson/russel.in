// A one-page A4 report in the Curious Techi look, for any app. The same drawing makes the PDF, here or on the server, and the preview on the page (paper.js).
// It touches neither the page nor the network, and the same numbers always make the same file.
import { FONTS, ART } from './report-parts.js?v=9f7f32f1e7ae';
export { ART };
export const W = 595, H = 842;
export const INK = { night: '#0f1219', raised: '#fdeedd', paper: '#fff8ee', ink: '#1b1a21', muted: '#6a4f4b', line: '#ecd3bd', deep: '#94585a', glow: '#e39a7e', lamp: '#fff1dc', soft: '#c9b3a5', link: '#a63a24', spark: '#f0735a', unlit: '#57383f' };
const face = (bold) => FONTS[bold ? 'bold' : 'regular'];
const known = (t) => t.replace(/[^\x20-\x7e\u2018\u2019\u20b9]/g, '?');
const spacing = (size, bold) => (bold ? -.03 : -.01) * size;
const width = (t, size, bold) => [...t].reduce((n, c) => n + face(bold).glyphs[c][1] * size / 1000 + spacing(size, bold), 0);

// "out" draws four things: box, line (round ends, maybe dotted), run (words in one colour) and art. Everything else is made from those.
export function layout(out, { title, date, foot, band = 272 }) {
  const p = {
    W, H, INK, words: [], box: out.box,
    rule: (y, x = 40, w = W - 80, fill = INK.line) => out.box(x, y, w, 1, fill),
    dot: (x, y, r, fill) => out.line(x, y, 0, r * 2, fill),
    ring(x, y, r, fill, inside) { p.dot(x, y, r, fill); p.dot(x, y, r - 1.2, inside); },
    dotted: (x, y, w, fill) => out.line(x, y, w, 1.2, fill, 5),
    // Text from x, with its baseline at y. Give w to wrap. Parts may be [words, colour] pairs. Returns the last baseline.
    text(t, x, y, { size = 12, bold, fill = INK.ink, w = 1e4, gap = 1.35, right } = {}) {
      const space = width(' ', size, bold), bits = (typeof t === 'string' ? [[t, fill]] : t).flatMap(([s, c]) => known(s).split(' ').filter(Boolean).map((b) => [b, c || fill, width(b, size, bold)]));
      let line = [], wide = 0;
      const put = () => {
        let at = right ? x - wide : x;
        p.words.push([line.map((b) => b[0]).join(' '), at, y, size, wide]);
        for (let i = 0; i < line.length;) { let s = line[i][0], n = line[i][2], j = i + 1; for (; j < line.length && line[j][1] === line[i][1]; j++) { s += ' ' + line[j][0]; n += space + line[j][2]; } out.run(s, at, y, size, bold, line[i][1], n); at += n + space; i = j; }
      };
      for (const b of bits) { if (line.length && wide + space + b[2] > w) { put(); y += size * gap; line = []; wide = 0; } wide += (line.length ? space : 0) + b[2]; line.push(b); }
      put();
      return y;
    },
    // A hundred dots, in five rows of twenty.
    dots(pct, x, y, pitch, r, on, off) { for (let j = 0; j < 5; j++) { const n = Math.min(20, Math.max(0, pct - j * 20)); if (n) out.line(x, y + j * pitch, (n - 1) * pitch, r * 2, on, pitch); if (n < 20) out.line(x + n * pitch, y + j * pitch, (19 - n) * pitch, r * 2, off, pitch); } },
  };
  p.box(0, 0, W, H, INK.paper); p.box(0, 0, W, band, INK.night);
  out.art('robot', W - 257, band - 292, 475 / 1300, [0, 0, W, band]);
  out.art('word', 40, 45, 110 / 569.19, [0, 0, W, band]);
  p.text(title, 40, 74, { size: 11, bold: true, fill: INK.lamp }); p.text(date, 50 + width(title, 11, true), 74, { size: 11, fill: INK.soft });
  p.rule(H - 54);
  p.text('russel.in' + foot.path, 40, H - 32, { size: 12, bold: true });
  p.text(foot.says, W - 40, H - 32, { size: 9.5, fill: INK.muted, right: true });
  return p;
}

const n = (x) => String(+x.toFixed(2));
const rgb = (c, op) => `${[1, 3, 5].map((i) => +(parseInt(c.slice(i, i + 2), 16) / 255).toFixed(3)).join(' ')} ${op}\n`;
// An SVG path (M L H V C S Q Z, in capitals) as PDF drawing steps.
function path(d) {
  let o = '', x = 0, y = 0, cx = 0, cy = 0;
  for (const [, k, rest] of d.matchAll(/([MLHVCSQZ])([^A-Z]*)/g)) {
    const v = (rest.match(/-?\d*\.?\d+/g) || []).map(Number), step = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, Z: 0 }[k];
    if (k === 'Z') { o += 'h\n'; continue; }
    for (let i = 0; i < v.length; i += step) {
      const a = v.slice(i, i + step);
      if (k === 'H') { x = a[0]; o += `${n(x)} ${n(y)} l\n`; }
      else if (k === 'V') { y = a[0]; o += `${n(x)} ${n(y)} l\n`; }
      else if (step === 2) { [x, y] = a; o += `${n(x)} ${n(y)} ${k === 'M' && !i ? 'm' : 'l'}\n`; }
      else {
        const c = k === 'C' ? a : k === 'S' ? [2 * x - cx, 2 * y - cy, ...a] : [x + (a[0] - x) * 2 / 3, y + (a[1] - y) * 2 / 3, a[2] + (a[0] - a[2]) * 2 / 3, a[3] + (a[1] - a[3]) * 2 / 3, a[2], a[3]];
        o += `${c.map(n).join(' ')} c\n`; [cx, cy, x, y] = c.slice(2); continue;
      }
      cx = x; cy = y;
    }
  }
  return o;
}

// The finished file, as a string with one character for each byte. draw(p) adds the app's part of the page.
export function pdf(about, draw) {
  let s = '';
  const hex = (x) => x.toString(16).padStart(4, '0');
  const p = layout({
    box(x, y, w, h, fill) { s += `${rgb(fill, 'rg')}${n(x)} ${n(H - y - h)} ${n(w)} ${n(h)} re f\n`; },
    line(x, y, w, thick, fill, every) { s += `${rgb(fill, 'RG')}1 J ${n(thick)} w [${every ? `0.01 ${n(every - .01)}` : ''}] 0 d ${n(x)} ${n(H - y)} m ${n(x + w + .02)} ${n(H - y)} l S\n`; },
    run(t, x, y, size, bold, fill) { s += `BT ${rgb(fill, 'rg')}/${bold ? 'B' : 'R'} ${n(size)} Tf ${n(spacing(size, bold))} Tc ${n(x)} ${n(H - y)} Td <${[...t].map((c) => hex(face(bold).glyphs[c][0])).join('')}> Tj ET\n`; },
    art(name, x, y, k, [a, b, c, d]) { s += `q ${a} ${H - b - d} ${c} ${d} re W n ${k.toFixed(5)} 0 0 ${(-k).toFixed(5)} ${n(x)} ${n(H - y)} cm [] 0 d 0 J\n${ART[name].map(([q, fill, stroke, w]) => (stroke ? `${rgb(stroke, 'RG')}${w} w ${path(q)}S\n` : `${rgb(fill, 'rg')}${path(q)}f\n`)).join('')}Q\n`; },
  }, about);
  draw(p);
  const at = []; let out = '%PDF-1.5\n%\u00e2\u00e3\u00cf\u00d3\n';
  const obj = (t) => { at.push(out.length); out += `${at.length} 0 obj\n${t}\nendobj\n`; }, stream = (t, more = '') => obj(`<< /Length ${t.length}${more} >>\nstream\n${t}\nendstream`);
  obj('<< /Type /Catalog /Pages 2 0 R /Lang (en-GB) /ViewerPreferences << /DisplayDocTitle true >> >>');
  obj('<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  obj(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Contents 4 0 R /Resources << /Font << /R 6 0 R /B 11 0 R >> >> >>`);
  stream(s);
  obj(`<< /Title (${about.title.replace(/[^\w ]/g, '')}) /Creator (russel.in) >>`);
  for (const [name, f] of [['CTSANS+Inter-Regular', FONTS.regular], ['CTSANS+Inter-SemiBold', FONTS.bold]]) {
    const i = at.length + 1, all = Object.entries(f.glyphs), file = atob(f.file);
    obj(`<< /Type /Font /Subtype /Type0 /BaseFont /${name} /Encoding /Identity-H /DescendantFonts [${i + 1} 0 R] /ToUnicode ${i + 4} 0 R >>`);
    obj(`<< /Type /Font /Subtype /CIDFontType2 /BaseFont /${name} /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /CIDToGIDMap /Identity /FontDescriptor ${i + 2} 0 R /W [${all.map(([, [g, w]]) => `${g} [${w}]`).join(' ')}] >>`);
    obj(`<< /Type /FontDescriptor /FontName /${name} /Flags 32 /FontBBox [-800 -300 2600 1100] /ItalicAngle 0 /Ascent ${f.up} /Descent ${f.down} /CapHeight 727 /StemV 80 /FontFile2 ${i + 3} 0 R >>`);
    stream(file, ` /Length1 ${file.length}`);
    stream(`/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CMapName /CT def\n/CMapType 2 def\n1 begincodespacerange\n<0000> <ffff>\nendcodespacerange\n${all.length} beginbfchar\n${all.map(([c, [g]]) => `<${hex(g)}> <${hex(c.charCodeAt(0))}>`).join('\n')}\nendbfchar\nendcmap\nend\nend`);
  }
  const start = out.length;
  out += `xref\n0 ${at.length + 1}\n0000000000 65535 f \n${at.map((x) => `${String(x).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<< /Size ${at.length + 1} /Root 1 0 R /Info 5 0 R >>\nstartxref\n${start}\n%%EOF\n`;
  return { file: out, words: p.words };
}
