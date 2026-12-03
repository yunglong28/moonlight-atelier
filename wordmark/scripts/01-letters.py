"""Step 1. The letters of MOONLIGHT TIME EXCHANGE.

Each letter is drawn twice, once in ADAXI and once in a plain grotesque
(Arial Bold, or Liberation Sans Bold, which has the same shapes), each turned
into a signed distance field, and the two fields are mixed: T = 0 is pure
ADAXI, T = 1 pure grotesque; the mark uses T = 0.5. Four letters are replaced
by signs drawn as geometry:
  O  a full moon (both Os of MOONLIGHT)
  I  an hourglass (the clepsydra)
  X  two crescents back to back (waxing and waning)
  A  an A with an eye in its counter (Thoth, Horus)

Usage:  python3 scripts/01-letters.py [T]
Needs:  numpy, scipy, pillow; fonts/ADAXI.ttf at the repo root (not in git).
Writes grey PNG masks to build/ (ink = black, paper = white)."""
import sys, os, math, numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy.ndimage import distance_transform_edt as edt

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))   # the wordmark folder
BUILD = os.path.join(HERE, "build")
ADAXI = os.path.join(HERE, "..", "fonts", "ADAXI.ttf")
# the grotesque: the first of these that exists on this machine
GROTESK = [
    os.path.join(HERE, "..", "fonts", "LiberationSans-Bold.ttf"),   # in the repo (SIL OFL): same on every machine
    "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",  # Linux
    "/System/Library/Fonts/Supplemental/Arial Bold.ttf",          # macOS
    "/Library/Fonts/Arial Bold.ttf",
    "C:/Windows/Fonts/arialbd.ttf",
    "/usr/share/fonts/truetype/liberation2/LiberationSans-Bold.ttf",
]
ARIAL = next((p for p in GROTESK if os.path.exists(p)), None)
if not os.path.exists(ADAXI): sys.exit("missing fonts/ADAXI.ttf (see wordmark/README.md)")
if ARIAL is None: sys.exit("no Arial Bold or Liberation Sans Bold found: add its path to GROTESK")
CAP = 300                      # cap height in px
CELLH = int(CAP * 1.7)

def glyph(font_path, ch):
    """one glyph scaled to CAP cap height, as a bool mask, plus its advance"""
    probe = ImageFont.truetype(font_path, 400)
    b = probe.getbbox("H")
    size = int(400 * CAP / (b[3] - b[1]))
    f = ImageFont.truetype(font_path, size)
    hb = f.getbbox("H")
    adv = f.getlength(ch)
    im = Image.new("L", (int(adv) + 200, CELLH), 0)
    ImageDraw.Draw(im).text((100, (CELLH - CAP) // 2 - hb[1]), ch, font=f, fill=255)
    return np.array(im) > 127, adv

def sdf(mask):
    return edt(~mask) - edt(mask)          # >0 outside, <0 inside

def pad_to(a, w):
    out = np.zeros((a.shape[0], w), bool)
    x = (w - a.shape[1]) // 2
    out[:, x:x + a.shape[1]] = a
    return out

def blend(ch, t):
    a, aa = glyph(ADAXI, ch)
    b, ab = glyph(ARIAL, ch)
    w = max(a.shape[1], b.shape[1])
    da, db = sdf(pad_to(a, w)), sdf(pad_to(b, w))
    return (1 - t) * da + t * db, (1 - t) * aa + t * ab

# ---- iconographic parts, as distance fields in a cell -------------------
def grid(w):
    y, x = np.mgrid[0:CELLH, 0:w].astype(float)
    return x, y

def moon(w, lit, side, cx=None, r=None):
    """a phase, the lit area = lit fraction (same geometry as _bodies.moon)"""
    x, y = grid(w)
    cx = w / 2 if cx is None else cx
    cy, r = CELLH / 2, (CAP * 0.52 if r is None else r)
    disc = np.hypot(x - cx, y - cy) - r
    if lit >= 0.999: return disc
    th = math.acos(1 - 2 * lit); rx = max(0.6, r * abs(math.cos(th)))
    ell = (np.hypot((x - cx) / rx, (y - cy) / r) - 1) * min(rx, r)
    lee = side * (cx - x)
    if lit < 0.5: return np.maximum(np.maximum(disc, lee), -ell)
    return np.maximum(disc, np.minimum(lee, ell))

def hourglass(w):
    """the clepsydra as an I: two triangles meeting at a neck"""
    x, y = grid(w)
    cx, cy, hw, hh = w / 2, CELLH / 2, CAP * 0.26, CAP / 2
    # distance-ish to |x-cx| <= hw*|y-cy|/hh, |y-cy| <= hh, with a neck
    k = np.abs(y - cy) / hh
    half = hw * np.maximum(k, 0.12)
    d1 = np.abs(x - cx) - half
    d2 = np.abs(y - cy) - hh
    return np.maximum(d1, d2)

def crescents(w):
    """the X as two crescents back to back: Hecate's waxing and waning"""
    r = CAP * 0.5
    a = moon(w, 0.16, 1, cx=w / 2 - r * 0.93, r=r)
    b = moon(w, 0.16, -1, cx=w / 2 + r * 0.93, r=r)
    return np.minimum(a, b)

def eye(w):
    """the A with an eye in its counter (Thoth's, Horus's): an A from the
    blend, minus a lens, plus a pupil"""
    f, _ = blend("A", T)
    x, y = grid(f.shape[1])
    cx, cy = f.shape[1] / 2, CELLH / 2 + CAP * 0.12
    lens = np.maximum(np.hypot(x - cx, y - cy + CAP * 0.5) - CAP * 0.62, np.hypot(x - cx, y - cy - CAP * 0.5) - CAP * 0.62)
    pupil = np.hypot(x - cx, y - cy) - CAP * 0.07
    return np.minimum(np.maximum(f, -lens + 0), pupil) if False else np.minimum(np.maximum(f, -(lens + 6)), pupil)

def letter(ch, sub, i):
    if sub == "moons" and ch == "O":
        w = int(CAP * 1.15)
        return moon(w, 1.0, 1), w
    if sub == "moons" and ch == "I":
        w = int(CAP * 0.62)
        return hourglass(w), w
    if sub == "moons" and ch == "X":
        w = int(CAP * 1.35)
        return crescents(w), w
    if sub == "moons" and ch == "A":
        f = eye(0)
        return f, f.shape[1] - 200 + 40
    f, adv = blend(ch, T)
    return f, adv

def word(lines, sub, track=0.06):
    rows = []
    for line in lines:
        fields, advs = [], []
        for i, ch in enumerate(line):
            if ch == " ":
                fields.append(None); advs.append(CAP * 0.35); continue
            f, adv = letter(ch, sub, i)
            fields.append(f); advs.append(adv)
        W = int(sum(advs) + CAP * track * len(line) + 400)
        row = np.full((CELLH, W), 1e3)
        x = 200
        for f, adv in zip(fields, advs):
            if f is not None:
                w = f.shape[1]
                cx = int(x + adv / 2 - w / 2)
                lo, hi = max(0, cx), min(W, cx + w)
                row[:, lo:hi] = np.minimum(row[:, lo:hi], f[:, lo - cx:hi - cx])
            x += adv + CAP * track
        rows.append(row)
    W = max(r.shape[1] for r in rows)
    out = np.full((int(CELLH * 0.62) * (len(rows) - 1) + CELLH, W), 1e3)
    for k, r in enumerate(rows):
        y = int(CELLH * 0.62) * k
        out[y:y + CELLH, :r.shape[1]] = np.minimum(out[y:y + CELLH, :r.shape[1]], r)
    return out

def orbit(field, tilt=-12, rx=0.45, ry=0.24, wpx=10):
    """Aion's hoop / an orbit through the whole word"""
    P = 260
    field = np.pad(field, P, constant_values=1e3)
    H, W = field.shape
    y, x = np.mgrid[0:H, 0:W].astype(float)
    a = math.radians(tilt); c, s = math.cos(a), math.sin(a)
    u = (x - W / 2) * c + (y - H / 2) * s; v = -(x - W / 2) * s + (y - H / 2) * c
    e = (np.hypot(u / (W * rx), v / (H * ry)) - 1) * min(W * rx, H * ry)
    return np.minimum(field, np.abs(e) - wpx)

def save(field, name):
    m = field < 0
    ys, xs = np.where(m)
    pad = 140
    y0, y1, x0, x1 = max(0, ys.min() - pad), ys.max() + pad, max(0, xs.min() - pad), xs.max() + pad
    img = np.where(m[y0:y1, x0:x1], 0, 255).astype(np.uint8)
    Image.fromarray(img, "L").save(name)
    print(name, img.shape)

T = 0.5  # 0 = pure ADAXI, 1 = pure grotesque; 08-typeface.py imports this file and uses the same value


def main():
    global T
    T = float(sys.argv[1]) if len(sys.argv) > 1 else 0.5
    os.makedirs(BUILD, exist_ok=True)
    print("grotesque:", ARIAL, " T =", T)
    stack = ["MOONLIGHT", "TIME", "EXCHANGE"]
    save(word(stack, "moons"), os.path.join(BUILD, "letters-stack.png"))    # used by step 2
    save(word(["MOONLIGHT TIME EXCHANGE"], "moons"), os.path.join(BUILD, "letters-line.png"))
    save(word(stack, "none"), os.path.join(BUILD, "letters-plain.png"))     # no signs, for comparison


if __name__ == "__main__":
    main()
