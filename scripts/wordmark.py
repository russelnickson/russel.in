"""Draws src/assets/word-tinker.svg from Inter, with the dot of the i as its own shape so it can be lit.
Run it only if the name changes: python3 scripts/wordmark.py (needs fonttools, brotli and uharfbuzz). Then run report-parts.py and og.mjs."""
import io
import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

NAME, TIGHT, LAMP_ROOM = "Tinker Labs", -4, 5.5  # LAMP_ROOM keeps the bar of the T off the lit dot
f = instantiateVariableFont(TTFont("src/assets/fonts/inter-latin.woff2"), {"wght": 600, "opsz": 32}); f.flavor = None
b = io.BytesIO(); f.save(b)
font = hb.Font(hb.Face(b.getvalue())); glyphs = f.getGlyphSet(); order = f.getGlyphOrder(); k = 100 / f["head"].unitsPerEm
buf = hb.Buffer(); buf.add_str(NAME); buf.guess_segment_properties(); hb.shape(font, buf, {"kern": True, "calt": False})
x, body, dot, lit = 0, [], [], NAME.index("i")
for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
    if info.cluster == lit: x += LAMP_ROOM
    rec = DecomposingRecordingPen(glyphs); flat = DecomposingRecordingPen(glyphs)
    glyphs[order[info.codepoint]].draw(flat); flat.replay(TransformPen(rec, (k, 0, 0, -k, x + pos.x_offset * k, 0)))
    shape = []
    for op in rec.value:
        shape.append(op)
        if op[0] in ("closePath", "endPath"):
            pen = SVGPathPen(None, ntos=lambda v: f"{v:.2f}".rstrip("0").rstrip("."))
            for name, args in shape: getattr(pen, name)(*args)
            top = max(p[1] for _, args in shape for p in args if p)
            (dot if info.cluster == lit and top < -56 else body).append(pen.getCommands()); shape = []
    x += pos.x_advance * k + TIGHT
assert len(dot) == 1
open("src/assets/word-tinker.svg", "w").write(f'<svg class="ct-word" height="34px" viewBox="0 -78 {round(x + 4, 2)} 100" role="img" aria-label="{NAME}"><path class="l" d="{" ".join(body)}"/><path class="d" d="{dot[0]}"/></svg>\n')
