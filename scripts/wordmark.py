"""Draws the wordmarks from Poppins SemiBold: word-tinker.svg (one line), word-tinker-2.svg (two lines, for sharing pictures)
and word-address.svg (the site's address, for the footer; taken from "url" in src/site.json).
The t is as tall as the k, and a red leaf is the dot of one i. Only ever one leaf in a name (docs/decisions.md, D42).
Run it only if the name or the address changes. It needs fonttools, brotli and skia-pathops, and the font, which isn't on the site:
  npm pack @fontsource/poppins && tar xf fontsource-poppins-*.tgz
  python3 scripts/wordmark.py package/files/poppins-latin-600-normal.woff2
Then run report-parts.py and "npm run pictures". Poppins is under the SIL Open Font License."""
import json, sys
from fontTools.ttLib import TTFont
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from pathops import Path, PathOp, op

font = TTFont(sys.argv[1]); glyphs = font.getGlyphSet(); names = font.getBestCmap()
box = BoundsPen(glyphs); glyphs[names[ord("x")]].draw(box); k = 51.56 / box.bounds[3]  # the x is 51.56 tall, as in the first wordmark
GAP, SPACE = 6.2, 27

def move(p, x=0, y=0):
    o = Path(); p.draw(TransformPen(o.getPen(glyphSet=None), (1, 0, 0, 1, x, y))); return o
def raw(c):
    p = Path(); glyphs[names[ord(c)]].draw(TransformPen(p.getPen(glyphSet=glyphs), (k, 0, 0, -k, 0, 0))); p.simplify(); return p
def letter(c):
    p = raw(c)
    if c != "t": return p
    top, tall, o = p.bounds[1], raw("k").bounds[1], Path(); q = o.getPen()
    for verb, pts in p.segments: getattr(q, verb)(*[(x, tall if abs(y - top) < 1.2 else y) for x, y in pts])
    return o
def strips(p):  # where the letter starts and ends, every 2 units up, so the gaps look even rather than measure even
    out = []
    for y in range(0, 73, 2):
        s = Path(); q = s.getPen(); q.moveTo((-50, -y - .4)); q.lineTo((900, -y - .4)); q.lineTo((900, -y)); q.lineTo((-50, -y)); q.closePath()
        r = op(p, s, PathOp.INTERSECTION); out.append(r.bounds if list(r.segments) else None)
    return out
def word(text, x=0):
    out = []
    for c in text:
        p = letter(c)
        out.append(move(p, max(a[2] - b[0] for a, b in zip(strips(out[-1]), strips(p)) if a and b) + GAP) if out else move(p, x - p.bounds[0]))
    return out
def leaf(x, y, s):  # a square with two opposite corners fully round
    r, p = s / 2, Path(); c, q = .5523 * r, p.getPen()
    q.moveTo((x + r, y)); q.lineTo((x + s, y)); q.lineTo((x + s, y + r)); q.curveTo((x + s, y + r + c), (x + r + c, y + s), (x + r, y + s))
    q.lineTo((x, y + s)); q.lineTo((x, y + r)); q.curveTo((x, y + r - c), (x + r - c, y), (x + r, y)); q.closePath(); return p
def dotted(i):
    b = i.bounds; s = (b[2] - b[0]) * 1.72; return leaf(b[0], b[1] - 5.2 - s, s)
def union(ps):
    r = ps[0]
    for p in ps[1:]: r = op(r, p, PathOp.UNION)
    return r
def d(p):
    s = SVGPathPen(None, ntos=lambda v: f"{v:.2f}".rstrip("0").rstrip(".")); p.draw(s); return s.getCommands()
def save(file, label, parts, size=""):
    u = union([p for _, p in parts]).bounds
    open(f"src/assets/{file}.svg", "w").write(f'<svg class="ct-word" {size}viewBox="{u[0] - .4:.1f} {u[1] - .4:.1f} {u[2] - u[0] + .8:.1f} {u[3] - u[1] + .8:.1f}" role="img" aria-label="{label}">' + "".join(f'<path class="{c}" d="{d(p)}"/>' for c, p in parts) + "</svg>\n")

tinker = word("tınker"); start = tinker[-1].bounds[2] + SPACE; labs = word("labs", start)
save("word-tinker", "Tinker Labs", [("l", union(tinker + labs)), ("i", dotted(tinker[1]))], 'height="34px" ')
save("word-tinker-2", "Tinker Labs", [("l", union(tinker + [move(p, -start, 97) for p in labs])), ("i", dotted(tinker[1]))])
address = json.load(open("src/site.json"))["url"].split("//")[1]; at = address.index("i"); end = address.rindex(".")
a = word(address.replace("i", "ı", 1))
save("word-address", address, [("l", union(a[:end])), ("m", union(a[end:])), ("i", dotted(a[at]))])
