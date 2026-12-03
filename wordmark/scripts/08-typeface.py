"""Step 8. The typeface MTE Moonlight, built the way type designers build fonts.

Two styles, Solid and Contour, with the shapes of version 0.1 (kept in
type/v0.1/ for comparison): every glyph is the mark's blend of ADAXI and
Liberation Sans Bold (the grotesque: Arial's shapes, under the SIL OFL), as a
distance field, the same function as 01-letters.py. What changed is how a
shape becomes a font:

  Outlines   potrace (the tracer inside Inkscape) turns each shape into cubic
             Bézier curves, keeping the pixel corners of ADAXI as corners,
             instead of chains of short straight segments.
  Spacing    measured optically: the white each side of a glyph holds in the
             cap zone, counted to a depth (the area method of tools such as
             HT Letterspacer). Calibrated so that H keeps its 0.1 sidebearing:
             the colour of the text stays, the letters even out.
  Kerning    from the profiles of each pair of neighbours (AV, TA, LT, Y.):
             where two glyphs leave more white between them than H H does,
             the pair is drawn closer, never tighter than half that gap.
  Sources    UFO files in type/src/: the open format Glyphs, RoboFont and
             FontLab open directly, for a type designer to keep refining.
  Files      compiled by fontmake (the compiler of the Google Fonts pipeline):
             OTF with PostScript curves (best in Illustrator and Photoshop),
             TTF, and WOFF2 for the web. A fixed build date makes the same
             sources give the same files.

Characters: A-Z, 0-9, punctuation, the accented capitals of Italian, French,
German and Spanish; ADAXI's missing glyphs come from the grotesque alone;
accents always come from the grotesque, laid on the blended letter. Signs
under the OpenType feature ss01 "Signs" (and salt): moon O, hourglass I,
crescents X, eye A. Illustrator: OpenType panel > Stylistic sets; Figma: Type
details > Stylistic sets > Set 1.

Usage:  python3 scripts/08-typeface.py
Needs:  numpy, scipy, pillow, matplotlib, potracer, ufoLib2, fontmake, brotli;
        fonts/ADAXI.ttf (not in git).
Writes: type/src/MTEMoonlight-{Solid,Contour}.ufo,
        type/MTEMoonlight-{Solid,Contour}.{otf,ttf,woff2}, type/specimen.png"""
import os, sys, importlib.util
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy.ndimage import gaussian_filter, binary_dilation, minimum_filter
from scipy.ndimage import zoom
import potrace                                   # pip: potracer (potrace, as in Inkscape)
import ufoLib2                                   # the UFO source format
from fontTools.pens.recordingPen import RecordingPen
from fontTools.pens.reverseContourPen import ReverseContourPen
from fontTools.agl import UV2AGL
from fontTools.ttLib import TTFont

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))   # the wordmark folder
spec = importlib.util.spec_from_file_location("letters", os.path.join(HERE, "scripts", "01-letters.py"))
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
UP = 3                      # the field is enlarged this many times before tracing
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



# ---- outlines: potrace on the enlarged field ---------------------------------
BASE_Y = (L.CELLH - L.CAP) / 2 + L.CAP     # baseline row in the field cell
TOP_Y = (L.CELLH - L.CAP) / 2              # cap-height row


def trace(field):
    """the shape (field < 0) as contours of cubic Béziers, in field pixels.
    Each contour is a list of segments: ("line", p) or ("curve", c1, c2, p),
    starting from contour["start"]."""
    g = zoom(gaussian_filter(field, SMOOTH), UP, order=1)
    g = np.pad(g, 2, constant_values=max(1.0, float(g.max())))
    plist = potrace.Bitmap(g >= 0).trace(   # potrace reads False as ink
        turdsize=4 * UP * UP, alphamax=1.0, opticurve=True, opttolerance=0.2)
    k = lambda p: ((p.x - 2) / UP, (p.y - 2) / UP)
    out = []
    for c in plist:
        segs = []
        for s in c.segments:
            if s.is_corner:
                segs += [("line", k(s.c)), ("line", k(s.end_point))]
            else:
                segs.append(("curve", k(s.c1), k(s.c2), k(s.end_point)))
        out.append({"start": k(c.start_point), "segs": segs})
    return out


def poly(contour, n=8):
    """a contour flattened to points, for areas and nesting"""
    pts = [contour["start"]]
    for s in contour["segs"]:
        if s[0] == "line":
            pts.append(s[1])
        else:
            p0 = np.array(pts[-1]); c1, c2, p3 = map(np.array, s[1:])
            for t in np.linspace(0, 1, n + 1)[1:]:
                pts.append(tuple((1 - t) ** 3 * p0 + 3 * (1 - t) ** 2 * t * c1 + 3 * (1 - t) * t * t * c2 + t ** 3 * p3))
    return np.array(pts)


def signed_area(p):
    x, y = p[:, 0], p[:, 1]
    return 0.5 * (np.dot(x, np.roll(y, -1)) - np.dot(y, np.roll(x, -1)))


def draw(contours, glyph, shift_px):
    """into a UFO glyph, in font units: y up, PostScript direction (outer
    contours counter-clockwise, holes clockwise), decided by nesting"""
    from matplotlib.path import Path as MPath
    to = lambda p: (round((p[0] - shift_px) * S), round((BASE_Y - p[1]) * S))
    polys = [np.array([to(p) for p in poly(c)], float) for c in contours]
    paths = [MPath(p) for p in polys]
    pen = glyph.getPen()
    for i, c in enumerate(contours):
        depth = sum(1 for j, q in enumerate(paths)
                    if j != i and abs(signed_area(polys[j])) > abs(signed_area(polys[i])) and q.contains_point(polys[i][0]))
        ccw = signed_area(polys[i]) > 0
        rec = RecordingPen()
        rec.moveTo(to(c["start"]))
        for s in c["segs"]:
            if s[0] == "line":
                if to(s[1]) != rec.value[-1][1][-1]:
                    rec.lineTo(to(s[1]))
            else:
                rec.curveTo(to(s[1]), to(s[2]), to(s[3]))
        rec.closePath()
        rec.replay(pen if ccw == (depth % 2 == 0) else ReverseContourPen(pen))


# ---- spacing: the white each side holds, measured -----------------------------
# Optical spacing by area (the method of tools such as HT Letterspacer): for each
# row of the cap zone, the white between the side of the glyph and its ink,
# counted up to a depth D. A flat side (H) holds no white of its own, a round or
# open side (O, A, T) holds some, so it gets less sidebearing. TARGET is set so
# that H keeps exactly the sidebearing it had in version 0.1: the text keeps
# its colour, the letters only even out.
D = 0.15 * L.CAP
MINSB = 0.012 * L.CAP


def zone_profile(mask):
    """per row of the cap zone: first and last ink column (nan where empty)"""
    rows = mask[int(round(TOP_Y)):int(round(BASE_Y))]
    has = rows.any(axis=1)
    first = np.where(has, rows.argmax(axis=1), np.nan)
    last = np.where(has, rows.shape[1] - 1 - rows[:, ::-1].argmax(axis=1), np.nan)
    return first, last


def white(depths):
    return float(np.nansum(np.minimum(np.nan_to_num(depths, nan=D), D)) + 0.0)


class Spacer:
    def __init__(self, ref_mask, ref_sb):
        f, l = zone_profile(ref_mask)
        self.n = len(f)
        self.target = ref_sb * self.n + white(f - np.nanmin(f))

    def sides(self, mask):
        f, l = zone_profile(mask)
        if np.all(np.isnan(f)):
            return None
        a_l = white(f - np.nanmin(f))
        a_r = white(np.nanmax(l) - l)
        return (max(MINSB, (self.target - a_l) / self.n), max(MINSB, (self.target - a_r) / self.n))


# ---- kerning: the gap between two neighbours, measured ------------------------
KD = 0.3 * L.CAP        # depth up to which white between two glyphs counts
KF = 0.55               # how much of the extra white a kern pair takes back
KMIN = 12               # pairs under this (font units) are not worth a kern


def kern_pairs(prof, names):
    """prof[name] = (left white per row, right white per row) in px, with the
    glyph placed at its sidebearings; returns {(left, right): units}"""
    ref = None
    pairs = {}
    gap = lambda a, b: np.minimum(np.nan_to_num(prof[a][1], nan=KD) + np.nan_to_num(prof[b][0], nan=KD), KD)
    ref = float(gap("H", "H").mean())
    for a in names:
        for b in names:
            g = gap(a, b)
            k = -KF * (float(g.mean()) - ref)
            # never closer than half the reference gap at the tightest row
            tight = float(np.nanmin(np.nan_to_num(prof[a][1], nan=1e9) + np.nan_to_num(prof[b][0], nan=1e9)))
            k = max(k, -(tight - ref * 0.5))
            k = min(k, 0.0) if k < 0 else min(k, 0.25 * ref)
            u = int(round(k * S / 5.0) * 5)
            if abs(u) >= KMIN:
                pairs[(a, b)] = u
    return pairs


# ---- the family -------------------------------------------------------------
def gname(ch):
    return UV2AGL.get(ord(ch), "uni%04X" % ord(ch))


BASE_OF = {"À": "A", "Á": "A", "Â": "A", "Ä": "A", "È": "E", "É": "E", "Ê": "E", "Ë": "E",
           "Ì": "I", "Í": "I", "Î": "I", "Ï": "I", "Ò": "O", "Ó": "O", "Ô": "O", "Ö": "O",
           "Ù": "U", "Ú": "U", "Û": "U", "Ü": "U", "Ç": "C", "Ñ": "N"}
VERSION = (0, 200)   # 0.2


def shapes():
    """every glyph once: name -> (field, advance in px, unicode or None)"""
    out = {}
    for ch in CAPS + FIGS + PUNCT + ACCENTS:
        f, adv = field_for(ch)
        out[gname(ch)] = (f, adv, ord(ch), ch)
    for ch, n in SIGNS.items():
        f, w = sign_field(n)
        out[n] = (f, field_for("A")[1] if ch == "A" else w, None, ch)
    return out


def metrics(sh):
    """sidebearings and advance of each glyph, from the Solid shapes"""
    masks = {n: gaussian_filter(v[0], SMOOTH) < 0 for n, v in sh.items()}
    # version 0.1 put each glyph in the middle of (advance + TRACK): H's sidebearing then was
    fH, advH = sh["H"][0], sh["H"][1]
    cols = np.where(masks["H"].any(axis=0))[0]
    old_sb = ((advH + TRACK) - (cols[-1] - cols[0] + 1)) / 2
    sp = Spacer(masks["H"], old_sb)
    out, prof = {}, {}
    letters = set(gname(c) for c in CAPS + FIGS) | set(SIGNS.values())
    for n, (f, adv, cp, ch) in sh.items():
        m = masks[n]
        cols = np.where(m.any(axis=0))[0]
        x0, x1 = cols[0], cols[-1] + 1
        if n in letters or ch in BASE_OF:
            base = masks[gname(BASE_OF[ch])] if ch in BASE_OF else m
            lsb, rsb = sp.sides(base)
            # an accent may stick out of its base letter: measure the base, place by the base
            bc = np.where(base.any(axis=0))[0]
            bx0, bx1 = bc[0], bc[-1] + 1
            shift = bx0 - lsb
            width = (bx1 - bx0) + lsb + rsb
        else:   # punctuation keeps the spacing of version 0.1: centred in advance + TRACK
            width = adv + TRACK
            shift = x0 - ((width - (x1 - x0)) / 2)
        out[n] = (shift, width)
        f_, l_ = zone_profile(m)
        prof[n] = (f_ - shift, (shift + width) - (l_ + 1))
    return out, prof


def build(style, sh, place, kerning, groups):
    ufo = ufoLib2.Font()
    i = ufo.info
    i.familyName = "MTE Moonlight"
    i.styleName = style
    i.styleMapFamilyName = f"MTE Moonlight {style}"
    i.styleMapStyleName = "regular"
    i.openTypeNamePreferredFamilyName = "MTE Moonlight"
    i.openTypeNamePreferredSubfamilyName = style
    i.postscriptFontName = f"MTEMoonlight-{style}"
    i.versionMajor, i.versionMinor = VERSION
    i.unitsPerEm = UPM
    i.capHeight = CAPU
    i.xHeight = CAPU
    i.ascender, i.descender = 900, -250
    i.openTypeHheaAscender, i.openTypeHheaDescender, i.openTypeHheaLineGap = 950, -300, 0
    i.openTypeOS2TypoAscender, i.openTypeOS2TypoDescender, i.openTypeOS2TypoLineGap = 900, -250, 100
    i.openTypeOS2WinAscent, i.openTypeOS2WinDescent = 1000, 320
    i.openTypeOS2Selection = [7]                      # use the typo metrics
    i.openTypeOS2WeightClass = 700 if style == "Solid" else 300
    i.openTypeOS2Type = []                            # installable, no restriction
    i.openTypeOS2VendorID = "MTEX"
    i.postscriptUnderlinePosition, i.postscriptUnderlineThickness = -120, 50
    i.copyright = ("Moonlight Time Exchange, Solidarity Economies Lab, 2026. Derived from ADAXI and from "
                   "Liberation Sans Bold (Copyright 2012 Red Hat, Inc.; SIL Open Font License 1.1).")
    i.openTypeNameDesigner = "Alessandro Y. Longo, with Claude"
    i.openTypeNameDescription = ("Display capitals for Moonlight Time Exchange. Stylistic set 1 (Signs): "
                                 "moon O, hourglass I, crescents X, eye A.")
    i.openTypeNameLicense = ("Internal use until the licence of ADAXI is confirmed. The parts from Liberation Sans "
                             "are under the SIL Open Font License 1.1.")
    shape = (lambda f: f) if style == "Solid" else ring
    order = [".notdef", "space"]
    nd = ufo.newGlyph(".notdef"); nd.width = 500
    p = nd.getPen()
    for box in (((50, 0), (450, 0), (450, 700), (50, 700)), ((100, 50), (100, 650), (400, 650), (400, 50))):
        p.moveTo(box[0]); [p.lineTo(q) for q in box[1:]]; p.closePath()
    sp = ufo.newGlyph("space"); sp.width = int(0.32 * UPM); sp.unicodes = [32]
    for n, (f, adv, cp, ch) in sh.items():
        g = ufo.newGlyph(n)
        if cp is not None:
            g.unicodes = [cp]
        shift, width = place[n]
        g.width = int(round(width * S))
        draw(trace(shape(f)), g, shift)
        order.append(n)
    ufo.lib["public.glyphOrder"] = order
    ufo.groups.update(groups)
    ufo.kerning.update(kerning)
    sub = " ".join(f"sub {gname(c)} by {n};" for c, n in SIGNS.items())
    ufo.features.text = (
        "languagesystem DFLT dflt;\nlanguagesystem latn dflt;\n"
        f'feature ss01 {{ featureNames {{ name "Signs"; }}; {sub} }} ss01;\n'
        f"feature salt {{ {sub} }} salt;\n")
    os.makedirs(os.path.join(OUT, "src"), exist_ok=True)
    path = os.path.join(OUT, "src", f"MTEMoonlight-{style}.ufo")
    ufo.save(path, overwrite=True)
    print(f"type/src/MTEMoonlight-{style}.ufo", len(order), "glyphs", len(kerning), "kerning pairs")
    return path


def kerning_and_groups(sh, prof):
    """pairs between capitals, figures and . , -; accented capitals
    kern like their base letter, through UFO kerning groups"""
    names = [gname(c) for c in CAPS + FIGS + ".,-"]   # the signs keep the spacing they were drawn with
    pairs = kern_pairs(prof, names)
    fam = {}
    for ch, b in BASE_OF.items():
        fam.setdefault(gname(b), [gname(b)]).append(gname(ch))
    groups = {}
    for b, members in fam.items():
        groups[f"public.kern1.{b}"] = members
        groups[f"public.kern2.{b}"] = members
    side = lambda n, k: f"public.kern{k}.{n}" if n in fam else n
    kerning = {(side(a, 1), side(b, 2)): v for (a, b), v in pairs.items()}
    return kerning, groups


def compile_fonts(ufos):
    """fontmake, the compiler of the Google Fonts pipeline: OTF (CFF, for Adobe
    apps), TTF; then WOFF2 for the web. SOURCE_DATE_EPOCH fixes the build date,
    so the same sources give the same files."""
    import subprocess
    env = dict(os.environ, SOURCE_DATE_EPOCH="1764633600")   # 2 December 2025, 00:00 UTC: any fixed date
    subprocess.run(["fontmake", "-u", *ufos, "-o", "otf", "ttf", "--output-dir", OUT], check=True, env=env,
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for style in ("Solid", "Contour"):
        f = TTFont(os.path.join(OUT, f"MTEMoonlight-{style}.ttf"), recalcTimestamp=False)
        f.flavor = "woff2"
        f.save(os.path.join(OUT, f"MTEMoonlight-{style}.woff2"))
    print("type/MTEMoonlight-{Solid,Contour}.{otf,ttf,woff2}")


def specimen():
    W, H = 2400, 1640
    im = Image.new("RGB", (W, H), (12, 14, 19))
    d = ImageDraw.Draw(im)
    y = 50
    dim = (120, 118, 112)
    lines = [("v0.1", os.path.join(OUT, "v0.1", "MTEMoonlight-Solid.ttf"), (150, 146, 138), 110, "AVATAR LAVA TOWER · WAVY TAP"),
             ("0.2", os.path.join(OUT, "MTEMoonlight-Solid.otf"), (236, 232, 221), 110, "AVATAR LAVA TOWER · WAVY TAP"),
             ("0.2", os.path.join(OUT, "MTEMoonlight-Solid.otf"), (236, 232, 221), 150, "MOONLIGHT TIME EXCHANGE"),
             ("0.2", os.path.join(OUT, "MTEMoonlight-Solid.otf"), (236, 232, 221), 84, "ABCDEFGHIJKLMNOPQRSTUVWXYZ 0123456789"),
             ("v0.1", os.path.join(OUT, "v0.1", "MTEMoonlight-Contour.ttf"), (140, 110, 170), 110, "AVATAR LAVA TOWER · WAVY TAP"),
             ("0.2", os.path.join(OUT, "MTEMoonlight-Contour.otf"), (187, 128, 231), 110, "AVATAR LAVA TOWER · WAVY TAP"),
             ("0.2", os.path.join(OUT, "MTEMoonlight-Contour.otf"), (187, 128, 231), 150, "MOONLIGHT TIME EXCHANGE"),
             ("0.2 ss01", os.path.join(OUT, "MTEMoonlight-Contour.otf"), (163, 226, 11), 110, "MOONLIGHT TIME EXCHANGE")]
    for tag, p, col, size, text in lines:
        f = ImageFont.truetype(p, size)
        d.text((20, y + size * 0.3), tag, font=ImageFont.truetype(LIB, 26), fill=dim)
        d.text((220, y), text, font=f, fill=col, features=["kern", "ss01"] if "ss01" in tag else ["kern"])
        y += int(size * 1.3)
    im.save(os.path.join(OUT, "specimen.png"))
    print("type/specimen.png")


if __name__ == "__main__":
    sh = shapes()
    place, prof = metrics(sh)
    kerning, groups = kerning_and_groups(sh, prof)
    ufos = [build(s, sh, place, kerning, groups) for s in ("Solid", "Contour")]
    compile_fonts(ufos)
    specimen()
