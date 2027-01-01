"""Makes src/report-parts.js: what a report needs to be drawn. Inter in two weights, cut to the characters reports use, and our drawings as paths.
Run it only if the font, the robot or the wordmark changes: python3 scripts/report-parts.py (needs fonttools and brotli)."""
import base64, io, json, re
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools import subset

CHARS = [*range(0x20, 0x7F), 0x2018, 0x2019, 0x20B9]
def font(weight, size):
    at = {"wght": weight, "opsz": size}
    main = instantiateVariableFont(TTFont("src/assets/fonts/inter-latin.woff2"), at)
    ext = instantiateVariableFont(TTFont("src/assets/fonts/inter-latin-ext.woff2"), at)
    rupee = ext.getBestCmap()[0x20B9]
    rec = DecomposingRecordingPen(ext.getGlyphSet()); ext.getGlyphSet()[rupee].draw(rec)
    pen = TTGlyphPen(None); rec.replay(pen)
    main.setGlyphOrder(main.getGlyphOrder() + ["rupee.ct"])
    main["glyf"].glyphs["rupee.ct"] = pen.glyph(); main["hmtx"]["rupee.ct"] = ext["hmtx"][rupee]
    for t in main["cmap"].tables:
        if t.isUnicode(): t.cmap[0x20B9] = "rupee.ct"
    o = subset.Options(); o.layout_features = []; o.hinting = False; o.notdef_outline = True; o.name_IDs = []; o.drop_tables += ["GSUB", "GPOS", "GDEF", "STAT", "DSIG", "gvar", "HVAR", "MVAR", "avar"]
    s = subset.Subsetter(o); s.populate(unicodes=CHARS); s.subset(main)
    main.flavor = None; b = io.BytesIO(); main.save(b)
    f = TTFont(io.BytesIO(b.getvalue())); cm = f.getBestCmap(); em = f["head"].unitsPerEm
    missing = [chr(c) for c in CHARS if c not in cm]; assert not missing, missing
    return {"glyphs": {chr(c): [f.getGlyphID(cm[c]), round(f["hmtx"][cm[c]][0] * 1000 / em)] for c in CHARS}, "up": round(f["hhea"].ascent * 1000 / em), "down": round(f["hhea"].descent * 1000 / em), "file": base64.b64encode(b.getvalue()).decode()}

def circle(x, y, r):
    k = r * .5523
    n = lambda *v: " ".join(f"{a:.1f}" for a in v)
    return f"M{n(x+r,y)}C{n(x+r,y+k,x+k,y+r,x,y+r)}C{n(x-k,y+r,x-r,y+k,x-r,y)}C{n(x-r,y-k,x-k,y-r,x,y-r)}C{n(x+k,y-r,x+r,y-k,x+r,y)}Z"
def art(file, classes={}):
    out = []
    for tag, attrs in re.findall(r"<(path|circle)\b([^>]*)>", open(file).read()):
        a = dict(re.findall(r'([\w-]+)="([^"]*)"', attrs))
        d = a["d"] if tag == "path" else circle(*(float(a[k]) for k in ("cx", "cy", "r")))
        fill = classes.get(a.get("class")) or a.get("fill")
        out.append([d, "", a["stroke"], float(a["stroke-width"])] if fill == "none" else [d, fill])
    return out

parts = {"regular": font(400, 14), "bold": font(600, 20)}
pics = {"robot": art("src/assets/robot.svg"), "word": art("src/assets/word-tinker.svg", {"l": "#fff1dc", "i": "#f0735a", "d": "#f0735a"})}
open("src/report-parts.js", "w").write("// Written by scripts/report-parts.py. Don't edit it here. Inter is under the SIL Open Font License.\n"
    f"export const FONTS = {json.dumps(parts, ensure_ascii=False, separators=(',', ':'))};\nexport const ART = {json.dumps(pics, separators=(',', ':'))};\n")
