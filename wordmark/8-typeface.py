"""Step 8. The typeface: MTE Moonlight, two styles.

The letters are the mark's letters: every glyph is drawn in ADAXI and in
Liberation Sans Bold (the grotesque, Arial's shapes under the SIL OFL),
each turned into a distance field, and the two fields averaged (T = 0.5,
the same function as 1-letters.py). Then:
  Solid    the glyph filled;
  Contour  the glyph as the mark draws it: two concentric lines, one on the
           edge and one inside, the way the contour treatment traces shapes.
The outlines come straight from the distance field (sub-pixel contours),
simplified, at 1000 units per em.

Characters: A-Z, 0-9, punctuation, the accented capitals of Italian, French,
German and Spanish. Where ADAXI has no glyph (- / # % + = EUR $ and some
accents) the grotesque is used alone. Accents always come from the
grotesque, laid on the blended letter.

Signs, as alternates under the OpenType feature ss01 (and salt): O full
moon, I hourglass, X two crescents back to back, A with an eye. In Figma:
Type details > Stylistic sets > Set 1.

Usage:  python3 8-typeface.py
Needs:  numpy, scipy, pillow, scikit-image, fonttools; fonts/ADAXI.ttf.
Writes: type/MTEMoonlight-Solid.ttf, type/MTEMoonlight-Contour.ttf,
        type/specimen.png"""
import os, sys, importlib.util
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy.ndimage import gaussian_filter, binary_dilation, minimum_filter
from skimage.measure import find_contours
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("letters", os.path.join(HERE, "1-letters.py"))
L = importlib.util.module_from_spec(spec)
spec.loader.exec_module(L)
LIB = os.path.join(HERE, "..", "fonts", "LiberationSans-Bold.ttf")
if not os.path.exists(LIB):
    LIB = L.ARIAL
L.ARIAL = LIB  # the typeface is always derived from the OFL grotesque, never from Arial
OUT = os.path.join(HERE, "type")

UPM = 1000
CAPU = 700                  # cap height in font units
S = CAPU / L.CAP            # font units per pixel of the raster
TRACK = 0.07 * L.CAP        # extra space after each glyph, px
EPS = 0.35                  # outline simplification tolerance, px
SMOOTH = 1.6                # blur of the distance field before tracing, px
# Contour: lines centred at these field values (px; 0 = the edge, negative = inside), this wide
RINGS = (2.0, -15.0)
RING_W = 8.0

CAPS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
FIGS = "0123456789"
PUNCT = ".,:;!?'\"-()/&@#%+=*$·" + "–—€‘’“”«»"
ACCENTS = "ÀÁÂÄÈÉÊËÌÍÎÏÒÓÔÖÙÚÛÜÇÑ"
SIGNS = {"O": "O.ss01", "I": "I.ss01", "X": "X.ss01", "A": "A.ss01"}

from fontTools.ttLib import TTFont as _TT
ADAXI_HAS = set(_TT(L.ADAXI).getBestCmap())   # code points ADAXI draws


def field_for(ch):
    """distance field (<0 inside) in a cell of height CELLH, and the advance in px"""
    if ord(ch) in ADAXI_HAS and ch not in ACCENTS:
        return L.blend(ch, L.T)
    if ch in ACCENTS:
        base = {"À": "A", "Á": "A", "Â": "A", "Ä": "A", "È": "E", "É": "E", "Ê": "E", "Ë": "E",
                "Ì": "I", "Í": "I", "Î": "I", "Ï": "I", "Ò": "O", "Ó": "O", "Ô": "O", "Ö": "O",
                "Ù": "U", "Ú": "U", "Û": "U", "Ü": "U", "Ç": "C", "Ñ": "N"}[ch]
        f, adv = L.blend(base, L.T)
        acc_full, _ = L.glyph(LIB, ch)
        acc_base, _ = L.glyph(LIB, base)
        acc = acc_full & ~binary_dilation(acc_base, iterations=3)
        acc = L.pad_to(acc, max(acc.shape[1], f.shape[1]))
        w = max(f.shape[1], acc.shape[1])
        fb = L.sdf(L.pad_to(f < 0, w))
        fa = L.sdf(L.pad_to(acc, w))
        return np.minimum(fb, fa), adv
    m, adv = L.glyph(LIB, ch)   # the grotesque alone
    return L.sdf(m), adv


def sign_field(name):
    ch = name[0]
    f, w = L.letter(ch, "moons", 0)
    return f, w


DEEP = 6.0                  # the inner line is drawn only where the stem goes this much deeper than it


def ring(f):
    """the edge line everywhere; each inner line only where the stem around it is
    deep enough to hold it, so thin stems keep one clean line instead of a blot"""
    f = gaussian_filter(f, SMOOTH)
    lines = [np.abs(f - RINGS[0]) - RING_W / 2]
    depth = minimum_filter(f, size=int(4 * abs(min(RINGS))) | 1)
    for c in RINGS[1:]:
        band = np.abs(f - c) - RING_W / 2
        ok = depth < c - RING_W / 2 - DEEP
        lines.append(np.where(ok, band, np.maximum(band, 1.0)))
    return np.min(lines, axis=0)


def dp(pts, eps):
    if len(pts) < 3:
        return pts
    keep = np.zeros(len(pts), bool); keep[0] = keep[-1] = True
    stack = [(0, len(pts) - 1)]
    while stack:
        a, b = stack.pop()
        if b <= a + 1:
            continue
        p1, p2 = pts[a], pts[b]
        seg = pts[a + 1:b]
        d = p2 - p1
        L2 = np.hypot(*d)
        dist = np.abs(d[1] * seg[:, 0] - d[0] * seg[:, 1] + p2[0] * p1[1] - p2[1] * p1[0]) / L2 if L2 else np.hypot(*(seg - p1).T)
        i = int(np.argmax(dist))
        if dist[i] > eps:
            keep[a + 1 + i] = True
            stack += [(a, a + 1 + i), (a + 1 + i, b)]
    return pts[keep]


def area(c):
    x, y = c[:, 0], c[:, 1]
    return 0.5 * (np.dot(x, np.roll(y, -1)) - np.dot(y, np.roll(x, -1)))


def outline(field, adv_px):
    """contours of field<0 in font units, with the cell centred on the advance"""
    f = gaussian_filter(field, SMOOTH)
    f = np.pad(f, 2, constant_values=f.max())          # closes contours at the cell edge
    h, w = f.shape
    base_y = (L.CELLH - L.CAP) / 2 + L.CAP + 2        # baseline row (+2 for the pad)
    shift_x = (w - 4) / 2 - adv_px / 2 + 2            # cell centre to advance centre
    polys = []
    for c in find_contours(f, 0.0):
        if len(c) < 4:
            continue
        pts = np.stack([(c[:, 1] - shift_x) * S, (base_y - c[:, 0]) * S], axis=1)
        pts = dp(pts, EPS * S)
        if len(pts) >= 3 and abs(area(pts)) > 30:
            polys.append(pts)
    # TrueType: outer contours clockwise, holes counter-clockwise (y up); decide by nesting
    from matplotlib.path import Path as MPath
    paths = [MPath(p) for p in polys]
    out = []
    for i, p in enumerate(polys):
        depth = sum(1 for j, q in enumerate(paths) if j != i and abs(area(polys[j])) > abs(area(p)) and q.contains_point(p[0]))
        cw = area(p) < 0
        want_cw = depth % 2 == 0
        out.append(p if cw == want_cw else p[::-1])
    return out


def draw_glyph(polys):
    pen = TTGlyphPen(None)
    for p in polys:
        pts = [(int(round(x)), int(round(y))) for x, y in p]
        dedup = [pts[0]] + [q for k, q in enumerate(pts[1:], 1) if q != pts[k - 1]]
        if len(dedup) < 3:
            continue
        pen.moveTo(dedup[0])
        for q in dedup[1:]:
            pen.lineTo(q)
        pen.closePath()
    return pen.glyph()


def gname(ch):
    from fontTools.agl import UV2AGL
    return UV2AGL.get(ord(ch), "uni%04X" % ord(ch))


def build(style):
    shape = (lambda f: f) if style == "Solid" else ring
    order = [".notdef", "space"]
    glyphs, metrics, cmap = {}, {}, {}
    glyphs[".notdef"] = TTGlyphPen(None).glyph(); metrics[".notdef"] = (500, 0)
    glyphs["space"] = TTGlyphPen(None).glyph(); metrics["space"] = (int(0.32 * UPM), 0); cmap[32] = "space"
    for ch in CAPS + FIGS + PUNCT + ACCENTS:
        f, adv = field_for(ch)
        adv += TRACK
        g = draw_glyph(outline(shape(f), adv))
        n = gname(ch)
        order.append(n); glyphs[n] = g; cmap[ord(ch)] = n
        metrics[n] = (int(round(adv * S)), 0)
    for ch, n in SIGNS.items():
        f, w = sign_field(n)
        adv = (field_for("A")[1] if ch == "A" else w) + TRACK
        g = draw_glyph(outline(shape(f), adv))
        order.append(n); glyphs[n] = g; metrics[n] = (int(round(adv * S)), 0)
    fb = FontBuilder(UPM, isTTF=True)
    fb.setupGlyphOrder(order)
    fb.setupCharacterMap(cmap)
    fb.setupGlyf(glyphs)
    glyf = fb.font["glyf"]
    hmtx = {}
    for n in order:
        g = glyf[n]
        g.recalcBounds(glyf)
        lsb = getattr(g, "xMin", 0) if g.numberOfContours else 0
        hmtx[n] = (metrics[n][0], lsb)
    fb.setupHorizontalMetrics(hmtx)
    fb.setupHorizontalHeader(ascent=900, descent=-250)
    family = "MTE Moonlight"
    fb.setupNameTable({
        "familyName": family, "styleName": style,
        "uniqueFontIdentifier": f"MTEMoonlight-{style}",
        "fullName": f"{family} {style}", "psName": f"MTEMoonlight-{style}",
        "version": "Version 0.1",
        "copyright": "Moonlight Time Exchange, Solidarity Economies Lab, 2026. Derived from ADAXI and from Liberation Sans Bold (Copyright 2012 Red Hat, Inc.; SIL Open Font License 1.1).",
        "description": "Display capitals for Moonlight Time Exchange. Stylistic set 1: signs (moon O, hourglass I, crescents X, eye A).",
        "licenseDescription": "Internal use until the licence of ADAXI is confirmed. The parts from Liberation Sans are under the SIL Open Font License 1.1.",
    })
    fb.setupOS2(sTypoAscender=900, sTypoDescender=-250, sTypoLineGap=100, usWinAscent=1000, usWinDescent=300,
                sCapHeight=CAPU, sxHeight=CAPU, fsType=0, achVendID="MTEX", usWeightClass=700 if style == "Solid" else 400)
    fb.setupPost()
    fb.setupHead(unitsPerEm=UPM)
    fea = "languagesystem DFLT dflt;\nlanguagesystem latn dflt;\n" + "".join(
        f"feature {tag} {{ {' '.join(f'sub {gname(c)} by {n};' for c, n in SIGNS.items())} }} {tag};\n" for tag in ("ss01", "salt"))
    addOpenTypeFeaturesFromString(fb.font, fea)
    os.makedirs(OUT, exist_ok=True)
    path = os.path.join(OUT, f"MTEMoonlight-{style}.ttf")
    fb.save(path)
    print(f"type/MTEMoonlight-{style}.ttf", len(order), "glyphs")
    return path


def specimen(paths):
    W, H = 2400, 1500
    im = Image.new("RGB", (W, H), (12, 14, 19))
    d = ImageDraw.Draw(im)
    y = 60
    for p, col in zip(paths, [(236, 232, 221), (187, 128, 231)]):
        for size, text in [(150, "MOONLIGHT TIME EXCHANGE"), (90, "ABCDEFGHIJKLMNOPQRSTUVWXYZ"), (90, "0123456789 .,:;!? -/&@#%+=€$"),
                           (90, "ÀÈÉÌÒÙ ÄÖÜ ÇÑ «ORE» “TEMPO”")]:
            f = ImageFont.truetype(p, size)
            d.text((60, y), text, font=f, fill=col)
            y += int(size * 1.15)
        y += 30
    out = os.path.join(OUT, "specimen.png")
    im.save(out)
    print("type/specimen.png")


if __name__ == "__main__":
    specimen([build("Solid"), build("Contour")])
