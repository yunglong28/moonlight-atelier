"""Step 11. The mark loop: the still logo, set in motion without redrawing it.

The orbit in the mark is a diagram of the Moon's orbit precessing: five turns
of the same ellipse around the Earth, each turned 35.4 degrees from the one
before, the newest drawn brightest. This step turns the diagram itself. In
every frame two copies of the source image are mixed: one turned back by a
fraction t of that step, one turned forward by the rest, (1 - t), weighted
1 - t and t. Each orbit of the first copy lands exactly on an orbit of the
second, so where they meet the line simply passes from the brightness of the
newer turn to that of the older one: every orbit drifts back and thins as it
ages. The orbit being born fades in grain by grain, and the oldest fades out
the same way (see NOISE0). At t = 0 the mix is the source itself, so the
first frame is the still logo; at t = 1 the pattern has moved by one step and
is again the source, so the loop has no seam. The Earth stays as it is.

Every frame then goes through the still mark's own steps: enlarged, cut at
the same threshold, the orbit lines stopped 45 px short of the letters
(02-mark.py), and traced as contour lines by the same press with the same
settings as the logo plates (03-plates.js, through 11-mark-loop.js).

Usage:  python3 scripts/11-mark-loop.py [frames]       (default 240: 8 s at 30 fps)
Needs:  numpy, scipy, pillow, cairosvg, node, ffmpeg; build/letters-stack.png
Writes: out/motion/mte-mark-loop-<format>-<colours>.mp4 and .gif
        for the formats and colourways in JOBS below."""
import importlib.util, json, math, os, shutil, subprocess, sys, tempfile
from multiprocessing import Pool, cpu_count
import numpy as np
from PIL import Image
from scipy.ndimage import affine_transform, binary_dilation, gaussian_filter

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))   # the wordmark folder
spec = importlib.util.spec_from_file_location("mark", os.path.join(HERE, "scripts", "02-mark.py"))
M = importlib.util.module_from_spec(spec); spec.loader.exec_module(M)

# ---- parameters ------------------------------------------------------------
STEP = 35.4        # degrees between two turns of the orbit in the source (measured)
SECONDS = 8        # one loop
FPS = 30
MARK_W = 820       # the mark's width on the plate, as on the logo plates (03-plates.js)
# the frame in plate px: the short side becomes 1080 video px. 1040 leaves a
# margin around the mark at its widest moment (884 px on the plate)
FORMATS = {"square": (1040, 1040), "story": (1040, 1849), "landscape": (1849, 1040)}
C = {"night": "#0c0e13", "paper": "#ece8dd", "lilac": "#bb80e7", "acid": "#a3e20b"}
JOBS = [("square", "lilac", "night"), ("square", "acid", "night"), ("square", "night", "lilac"),
        ("story", "lilac", "night"), ("landscape", "lilac", "night")]

# ---- the source, as 02-mark.py reads it -------------------------------------
src = Image.open(os.path.join(HERE, "sources", "moon-orbit.png")).convert("RGBA")
flat = Image.new("RGBA", src.size, (0, 0, 0, 255)); flat.alpha_composite(src)
rgb = np.array(flat.convert("RGB")).astype(float)
blue = (rgb[..., 2] > rgb[..., 0] + 40) & (rgb[..., 2] > 90)
ys, xs = np.nonzero(blue); EX, EY = xs.mean(), ys.mean()
K = M.UPSCALE * M.SCALE
SW, SH = src.size
PADS = 90          # source px of margin, so the turning orbits are not cut
L0 = np.pad(np.array(flat.convert("L")).astype(np.float32), PADS)
cy, cx = EY + PADS, EX + PADS
yy, xx = np.mgrid[:L0.shape[0], :L0.shape[1]]
EARTH = np.hypot(xx - cx, yy - cy) < 24          # the Earth and its glow: kept still


NOD = 0.12         # the second movement: the orbit's plane tips by up to acos(1 - NOD), about 28 degrees,
                   # around the horizontal line through the Earth, and back, once per loop


def nod(t):
    """the vertical scale of the orbits at phase t: 1 at the start and the end of the loop"""
    return 1 - NOD * (1 - math.cos(2 * math.pi * t)) / 2


def move(A, deg, s, c, cval=0.0):
    """A turned by deg around c, then squeezed vertically by s around c: the
    orbit's plane seen tipped (bilinear)"""
    a = math.radians(deg)
    Mx = np.array([[math.cos(a), -math.sin(a)], [math.sin(a), math.cos(a)]]).T @ np.diag([1 / s, 1])
    c = np.array(c)
    return affine_transform(A, Mx, offset=c - Mx @ c, order=1, cval=cval)


def turned(deg, A=L0, s=1.0):
    """an array of the source grid turned by deg around the Earth"""
    return move(A, deg, s, (cy, cx))


# ---- the newest orbit, as geometry -----------------------------------------
# Its brightest pixels lie on an ellipse (fitted: mean error 0.2 source px) with
# its moon at the right end. From it: a band that covers that orbit and its moon,
# and, for every point, where it lies along the orbit, as the angle around the
# Earth measured from the moon. Turned with the source, they find any orbit.
import cv2
from scipy.ndimage import label
_lab, _ = label((L0 > 200) & ~EARTH)
_sz = np.bincount(_lab.ravel()); _sz[0] = 0
_moon = _lab == _sz.argmax()
_y, _x = np.nonzero((L0 > 200) & ~EARTH & ~_moon)
ELLIPSE = cv2.fitEllipse(np.c_[_x, _y].astype(np.float32))
MY, MX = [v.mean() for v in np.nonzero(_moon)]
_band = np.zeros(L0.shape, np.uint8)
cv2.ellipse(_band, ELLIPSE, 1, 7)                          # 3.5 px each side of the line
cv2.circle(_band, (round(MX), round(MY)), 7, 1, -1)        # and the moon
BAND = _band.astype(np.float32)
FADE = lambda t: t * t * (3 - 2 * t)                       # ease in and out


def orbit(deg, s=1.0):
    """the band of the newest orbit, turned by deg and tipped by s"""
    return turned(deg, BAND, s) > 0.5


def weights(t):
    """how frame t is made of the two turned copies A and B, at the source's
    resolution: m, the share of B (0 = all A, 1 = all B); where the orbit being
    born lies (only in B) and where the oldest lies (only in A); and the Earth,
    which stays as it is."""
    s = nod(t)
    others = np.zeros(L0.shape, bool)
    for j in range(-3, 1):
        others |= orbit(j * STEP - t * STEP, s)
    born = orbit((1 - t) * STEP, s) & ~others
    dying = orbit(-4 * STEP - t * STEP, s) & ~others
    m = np.full(L0.shape, t, np.float32)
    m[dying] = 0; m[born] = 1
    return m, born.astype(np.float32), dying.astype(np.float32), EARTH.astype(np.float32)


# ---- the canvas, in the letters' pixels ------------------------------------
letters = np.array(Image.open(os.path.join(HERE, "build", "letters-stack.png"))) < 128
# 02-mark.py enlarges the 330 x 287 source to round(w K) x round(h K); the margin
# is enlarged with exactly the same scale and grid, so frame 0 matches to the pixel
BW, BH = round(SW * K), round(SH * K)
SX, SY = SW / BW, SH / BH                         # source px per enlarged px
OX, OY = math.floor(PADS / SX), math.floor(PADS / SY)   # the margin, enlarged
big_w, big_h = BW + 2 * OX, BH + 2 * OY
BOX = (PADS - OX * SX, PADS - OY * SY, PADS - OX * SX + big_w * SX, PADS - OY * SY + big_h * SY)
ox = round(M.EARTH_AT[0] - EX * K) - OX
oy = round(M.EARTH_AT[1] - EY * K) - OY
X0, Y0 = min(0, ox), min(0, oy)
CW = max(letters.shape[1], ox + big_w) - X0
CH = max(letters.shape[0], oy + big_h) - Y0
LET = np.zeros((CH, CW), bool); LET[-Y0:-Y0 + letters.shape[0], -X0:-X0 + letters.shape[1]] = letters
KEEP_OUT = binary_dilation(LET, iterations=M.HALO)


BIG0 = np.array(Image.fromarray(L0.astype(np.uint8)).resize((big_w, big_h), Image.BILINEAR, box=BOX)).astype(np.float32)
BCY, BCX = (cy + 0.5 - BOX[1]) / SY - 0.5, (cx + 0.5 - BOX[0]) / SX - 0.5   # the Earth, enlarged
up = lambda w: np.array(Image.fromarray(w, "F").resize((big_w, big_h), Image.BILINEAR, box=BOX))


# The still orbit as a signed distance field: for every enlarged pixel, how far
# it is from the edge of the ink, negative inside. Frames are blended as
# distances, not as brightness: blending brightness, the faint dashed orbits sat
# on the threshold and their dashes flickered on and off; blending distances, a
# line passing from one turn to the next thins, and its gaps open, continuously.
from scipy.ndimage import distance_transform_edt
MASK0 = gaussian_filter(BIG0.astype(float), M.SMOOTH) > M.THRESHOLD
FAR = 60.0                                       # distances are clipped here
SDF0 = np.clip(distance_transform_edt(~MASK0) - distance_transform_edt(MASK0), -FAR, FAR).astype(np.float32)
HOLD = 30.0        # enlarged px by which a grain not yet shown (or already gone) is pushed out of sight

# The grain of the fades. A field of random values, blurred to grains about
# GRAIN enlarged px across (a few px on screen), then ranked so its values are
# spread evenly between 0 and 1. An orbit fading in shows the grains whose value
# is below its opacity, an orbit fading out keeps those above: so at 30% about
# 30% of the line is there, in grains, like toner settling on a drum. The grain
# turns with its orbit, so the grains do not crawl along the line.
GRAIN = 9.0
_rng = np.random.default_rng(1929)                         # fixed: the same grains on every run
_g = gaussian_filter(_rng.random((big_h, big_w), dtype=np.float32), GRAIN / 2.5)
_r = np.empty(_g.size, np.float32); _r[np.argsort(_g, axis=None)] = np.linspace(0, 1, _g.size, dtype=np.float32)
NOISE0 = _r.reshape(_g.shape); del _g, _r
SOFT = 0.04        # how soft the edge of a grain is, in opacity

def turned_big(deg, s=1.0, A=None, cval=FAR):
    """the still orbit's distance field (or the grain), turned by deg around the
    Earth and tipped by s. Turned at full size, its edges move rigidly: turning
    the small source and enlarging after made the steps of its pixels crawl
    along the lines."""
    return move(SDF0 if A is None else A, deg, s, (BCY, BCX), cval=cval)


def mark_mask(t):
    """the mark at phase t, on the whole canvas: 02-mark.py's steps"""
    if t == 0:
        orbit = MASK0
    else:
        m, born, dying, earth = (up(w) for w in weights(t))
        s = nod(t)
        a, b = -t * STEP, (1 - t) * STEP
        field = (1 - m) * turned_big(a, s) + m * turned_big(b, s)
        # the orbit being born fades in grain by grain, the oldest fades out the same way
        hide_b = np.clip((turned_big(b, s, NOISE0, 1.0) - FADE(t)) / SOFT + 0.5, 0, 1)
        hide_d = np.clip((FADE(t) - turned_big(a, s, NOISE0, 0.0)) / SOFT + 0.5, 0, 1)
        field = field + HOLD * (born * hide_b + dying * hide_d)
        field = np.where(earth > 0.5, SDF0, field)
        orbit = field < 0
    canvas = np.zeros((CH, CW), bool)
    canvas[oy - Y0:oy - Y0 + big_h, ox - X0:ox - X0 + big_w] = orbit
    return LET | (canvas & ~KEEP_OUT)


def bbox(m):
    ys, xs = np.nonzero(m)
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1


def write_mask(args):
    i, n, box, d = args
    x0, y0, x1, y1 = box
    m = mark_mask(i / n)[y0:y1, x0:x1]
    Image.fromarray(np.where(m, 0, 255).astype(np.uint8), "L").save(os.path.join(d, f"f{i:04d}.png"))


def raster(args):
    i, d, w = args
    import cairosvg
    f = os.path.join(d, f"f{i:04d}")
    cairosvg.svg2png(url=f + ".svg", write_to=f + "-a.png", output_width=w)


def main():
    n = int(sys.argv[1]) if len(sys.argv) > 1 else SECONDS * FPS
    # the still mark's box (as build/mark.png), and a box that holds every frame
    still = bbox(mark_mask(0))
    boxes = [bbox(mark_mask(t)) for t in np.arange(1, 16) / 16] + [still]
    P = M.PAD
    U = (min(b[0] for b in boxes) - P, min(b[1] for b in boxes) - P,
         max(b[2] for b in boxes) + P, max(b[3] for b in boxes) + P)
    U = (max(U[0], 0), max(U[1], 0), min(U[2], CW), min(U[3], CH))
    S = (still[0] - P, still[1] - P, still[2] + P, still[3] + P)
    # check: frame 0, cut to the still box, is build/mark.png
    ref = np.array(Image.open(os.path.join(HERE, "build", "mark.png"))) < 128
    f0 = np.pad(mark_mask(0)[still[1]:still[3], still[0]:still[2]], P)
    print("frame 0 = build/mark.png:", f0.shape == ref.shape and bool((f0 == ref).all()))

    s = MARK_W / (S[2] - S[0])                      # plate px per mask px
    plate = {"w": math.ceil((U[2] - U[0]) * s), "h": math.ceil((U[3] - U[1]) * s),
             "x": 0, "y": 0, "size": (U[2] - U[0]) * s}
    tmp = tempfile.mkdtemp(prefix="mte-loop-")
    json.dump(plate, open(os.path.join(tmp, "box.json"), "w"))
    workers = max(1, cpu_count())
    with Pool(workers) as pool:
        pool.map(write_mask, [(i, n, U, tmp) for i in range(n)])
    print(f"{n} masks, plate {plate['w']}x{plate['h']}")
    # trace them with the press: node in batches of 16 frames (a long run grows
    # past node's memory), as many at once as there are cores
    from multiprocessing.pool import ThreadPool
    trace = lambda a: subprocess.run(["node", os.path.join(HERE, "scripts", "11-mark-loop.js"), tmp, os.path.join(tmp, "box.json"),
                                      str(a), str(min(a + 16, n))]).returncode
    with ThreadPool(workers) as pool:
        if any(pool.map(trace, range(0, n, 16))):
            sys.exit("tracing failed")
    with Pool(workers) as pool:
        R = 1080 / min(FORMATS["square"])            # plate px -> video px (the same for every format)
        pool.map(raster, [(i, tmp, round(plate["w"] * R)) for i in range(n)])
    print("traced and rastered")

    out = os.path.join(HERE, "out", "motion"); os.makedirs(out, exist_ok=True)
    hexrgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
    for fmt, ink, ground in JOBS:
        FW, FH = FORMATS[fmt]
        # the plate, which holds every moment of the loop, centred on the frame
        px = round((FW - plate["w"]) / 2 * R)
        py = round((FH - plate["h"]) / 2 * R)
        d = tempfile.mkdtemp(prefix="mte-fmt-")
        for i in range(n):
            a = Image.open(os.path.join(tmp, f"f{i:04d}-a.png")).getchannel("A")
            fr = Image.new("RGB", (round(FW * R), round(FH * R)), hexrgb(C[ground]))
            fr.paste(Image.new("RGB", a.size, hexrgb(C[ink])), (px, py), a)
            fr.save(os.path.join(d, f"f{i:04d}.png"))
        name = f"mte-mark-loop-{fmt}-{ink}-{ground}"
        src_args = ["-framerate", str(n / SECONDS), "-i", os.path.join(d, "f%04d.png")]
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *src_args, "-c:v", "libx264", "-preset", "veryfast",
                        "-crf", "18", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
                        os.path.join(out, name + ".mp4")], check=True)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *src_args, "-vf",
                        "fps=15,scale='if(gt(iw,ih),720,-2)':'if(gt(iw,ih),-2,720)':flags=lanczos,split[a][b];"
                        "[a]palettegen=max_colors=32:stats_mode=full[p];[b][p]paletteuse=dither=none",
                        "-loop", "0", os.path.join(out, name + ".gif")], check=True)
        shutil.rmtree(d)
        kb = lambda e: os.path.getsize(os.path.join(out, name + e)) // 1024
        print(f"out/motion/{name}  mp4 {kb('.mp4')} KB, gif {kb('.gif')} KB")
    shutil.rmtree(tmp)


if __name__ == "__main__":
    main()
