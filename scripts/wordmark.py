"""Draws the Tinker Labs wordmark from Inter: word-tinker.svg on one line, and word-tinker-2.svg on two, for the home page.
The i is ours: short enough to stand under the arm of the T, and red from foot to lamp.
Run it only if the name changes: python3 scripts/wordmark.py (needs fonttools, brotli and uharfbuzz). Then run report-parts.py and og.mjs."""
import io
import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

TIGHT = -4
f = instantiateVariableFont(TTFont("src/assets/fonts/inter-latin.woff2"), {"wght": 600, "opsz": 32}); f.flavor = None
b = io.BytesIO(); f.save(b)
font = hb.Font(hb.Face(b.getvalue())); glyphs = f.getGlyphSet(); order = f.getGlyphOrder(); k = 100 / f["head"].unitsPerEm
n = lambda v: f"{v:.2f}".rstrip("0").rstrip(".")
def word(text, x, y):
    buf = hb.Buffer(); buf.add_str(text); buf.guess_segment_properties(); hb.shape(font, buf, {"kern": True, "calt": False})
    pen = SVGPathPen(None, ntos=n)
    for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
        flat = DecomposingRecordingPen(glyphs); glyphs[order[info.codepoint]].draw(flat); flat.replay(TransformPen(pen, (k, 0, 0, -k, x + pos.x_offset * k, y)))
        x += pos.x_advance * k + TIGHT
    return pen.getCommands(), x
# Measured from the font: the T's stem ends at 37.84, its arm ends at 60.42, and the arm's underside is at -61.57.
STEM, WIDE, TOP, DOT, R = 45.2, 12.35, -36.5, -48.6, 7.3
T, _ = word("T", 0, 0)
rest = STEM + WIDE  # the n brings its own side space
nker, end = word("nker", rest, 0)
i = f"M{n(STEM)} 0V{TOP}H{n(STEM + WIDE)}V0Z"; cx = STEM + WIDE / 2
dot = f"M{n(cx - R)} {DOT}a{R} {R} 0 1 1 {n(2 * R)} 0a{R} {R} 0 1 1 {n(-2 * R)} 0Z"
def save(file, labs, w, top, h, size):
    open(f"src/assets/{file}.svg", "w").write(f'<svg class="ct-word" {size}viewBox="0 {top} {n(w)} {h}" role="img" aria-label="Tinker Labs"><path class="l" d="{T} {nker} {labs}"/><path class="i" d="{i}"/><path class="d" d="{dot}"/></svg>\n')
labs, w = word(" Labs", end, 0); save("word-tinker", labs, w + 4, -78, 100, 'height="34px" ')
labs, _ = word("Labs", -3.4, 100); save("word-tinker-2", labs, end + 4, -75, 178, "")
