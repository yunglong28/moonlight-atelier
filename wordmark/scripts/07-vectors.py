"""Step 7. Clean Bézier vectors, for Figma and Illustrator.

The SVGs of step 3 trace every outline with a point every pixel or two:
exact, but heavy (up to 5 MB) and made of thousands of short straight
segments, which is not what a designer expects to find in Illustrator.

This step redraws every layer the way a designer's vector file is built:
  1. each layer (an ink, the halo, the mark) is drawn alone, black on white,
     at SCALE times the poster's size (cairosvg);
  2. potrace, the tracer inside Inkscape, traces it into cubic Bézier curves,
     keeping a corner where the outline really turns;
  3. the curves are written back at the poster's size, one path per layer,
     with the layer's name as id, which Figma and Illustrator show:
       Ground      the coloured rectangle behind everything
       Ink <name>  each flat colour of the image (Ink Lilac, Ink Paper, ...)
       Halo        the cut-out shape under the mark
       Mark        the mark, its lines expanded into filled shapes (as
                   Illustrator's Object > Expand does), so it scales cleanly
Layers are traced in parallel, one per processor; the engraved clock takes
the longest (about two minutes per layer).

It also writes out/figma/mark-lines/: the mark with its lines kept as
strokes (simplified with Douglas-Peucker), for whoever wants to change the
line weight in Figma, and for the atelier.

Usage:  python3 scripts/07-vectors.py
Needs:  cairosvg, potracer, pillow, numpy
Reads:  out/mark, out/backgrounds, out/posters   Writes: out/figma/<same>/, out/figma/mark-lines/"""
import os, re, io, glob
from multiprocessing import Pool, cpu_count
import numpy as np
from PIL import Image
import cairosvg
import potrace

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))   # the wordmark folder
SCALE = 3          # the layer is drawn this many times larger before tracing
SPECK = 2          # specks smaller than this (px², at poster size) are dropped
NAMES = {"#bb80e7": "Lilac", "#a3e20b": "Acid", "#0c0e13": "Night", "#ece8dd": "Paper",
         "#16151a": "Toner", "#9aa1ad": "Silver", "#000000": "Black"}
FILLED = re.compile(r'<path fill="(#[0-9a-fA-F]{6})"((?: fill-rule="evenodd")?) d="([^"]*)"\s*/>')
STROKED = re.compile(r'<g fill="none" stroke="(#[0-9a-fA-F]{6})"([^>]*)>(.*?)</g>', re.S)
NUM = re.compile(r"(-?\d+(?:\.\d+)?)[ ,]+(-?\d+(?:\.\d+)?)")


def fmt(v):
    s = f"{v:.1f}"
    return s[:-2] if s.endswith(".0") else s


def size_of(head):
    return int(float(re.search(r'width="([\d.]+)"', head).group(1))), int(float(re.search(r'height="([\d.]+)"', head).group(1)))


def bezier(job):
    """one layer, drawn black on white and traced: returns the path data"""
    (w, h), body = job
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w * SCALE}" height="{h * SCALE}">'
           f'<rect width="{w}" height="{h}" fill="#fff"/>{body}</svg>')
    g = np.array(Image.open(io.BytesIO(cairosvg.svg2png(bytestring=svg.encode()))).convert("L"))
    plist = potrace.Bitmap(g >= 128).trace(   # potrace reads False as ink
        turdsize=SPECK * SCALE * SCALE, alphamax=1.0, opticurve=True, opttolerance=0.2)
    k = lambda p: f"{fmt(p.x / SCALE)} {fmt(p.y / SCALE)}"
    out = []
    for c in plist:
        d = ["M" + k(c.start_point)]
        for s in c.segments:
            if s.is_corner:
                d.append("L" + k(s.c) + "L" + k(s.end_point))
            else:
                d.append("C" + k(s.c1) + " " + k(s.c2) + " " + k(s.end_point))
        out.append("".join(d) + "Z")
    return "".join(out)


def jobs_of(src):
    """the layers of one SVG of step 3, in drawing order"""
    s = open(src).read()
    head = re.match(r"<svg[^>]*>", s).group(0)
    wh = size_of(head)
    ground = re.search(r'<rect width="[\d.]+" height="[\d.]+" fill="(#[0-9a-fA-F]{6})"/>', s)
    gfill = ground.group(1).lower() if ground else None
    layers = []
    for m in FILLED.finditer(s):
        fill, rule, d = m.group(1).lower(), m.group(2), m.group(3)
        name = "Halo" if (fill == gfill or "mark-halo" in src) else "Ink " + NAMES.get(fill, fill)
        layers.append((name, fill, (wh, f'<path fill="#000"{rule} d="{d}"/>')))
    for m in STROKED.finditer(s):
        stroke, attrs, body = m.group(1), m.group(2), m.group(3)
        layers.append(("Mark", stroke, (wh, f'<g fill="none" stroke="#000"{attrs}>{body}</g>')))
    return head, ground.group(0) if ground else "", layers


# ---- the mark with its lines kept as strokes (Douglas-Peucker) ---------------
def dp(pts, eps):
    if len(pts) < 3:
        return pts
    keep = [False] * len(pts); keep[0] = keep[-1] = True
    stack = [(0, len(pts) - 1)]
    while stack:
        a, b = stack.pop()
        (x1, y1), (x2, y2) = pts[a], pts[b]
        dx, dy = x2 - x1, y2 - y1
        L = (dx * dx + dy * dy) ** 0.5
        best, idx = -1.0, -1
        for i in range(a + 1, b):
            px, py = pts[i]
            d = abs(dy * px - dx * py + x2 * y1 - y2 * x1) / L if L else ((px - x1) ** 2 + (py - y1) ** 2) ** 0.5
            if d > best:
                best, idx = d, i
        if idx > 0 and best > eps:
            keep[idx] = True
            stack += [(a, idx), (idx, b)]
    return [p for p, k in zip(pts, keep) if k]


def simplify(d, eps=0.45):
    out = []
    for sub in re.findall(r"M[^M]*", d):
        pts = [(float(a), float(b)) for a, b in NUM.findall(sub)]
        s = dp(pts, eps)
        if len(s) >= 2:
            out.append("M" + "L".join(f"{fmt(x)} {fmt(y)}" for x, y in s) + ("Z" if "Z" in sub else ""))
    return "".join(out)


def mark_lines(src, dst):
    s = open(src).read()
    head = re.match(r"<svg[^>]*>", s).group(0)
    parts = []
    for m in FILLED.finditer(s):
        parts.append(f'<path id="Halo" fill="{m.group(1)}"{m.group(2)} d="{simplify(m.group(3))}"/>')
    for m in STROKED.finditer(s):
        paths = "".join(f'<path d="{simplify(d)}"/>' for d in re.findall(r' d="([^"]*)"', m.group(3)))
        parts.append(f'<g id="Mark" fill="none" stroke="{m.group(1)}"{m.group(2)}>{paths}</g>')
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    open(dst, "w").write(head + "\n" + "\n".join(parts) + "\n</svg>\n")


def main():
    files = []
    for kind in ("mark", "backgrounds", "posters"):
        files += sorted(glob.glob(os.path.join(HERE, "out", kind, "*.svg")))
    parsed = [(f, *jobs_of(f)) for f in files]
    flat = [(i, j, layer[2]) for i, (_, _, _, layers) in enumerate(parsed) for j, layer in enumerate(layers)]
    # the slowest layers first, so the processors finish together
    flat.sort(key=lambda t: -len(t[2][1]))
    with Pool(cpu_count()) as pool:
        traced = pool.map(bezier, [t[2] for t in flat])
    result = {(i, j): d for (i, j, _), d in zip(flat, traced)}
    total = [0, 0]
    for i, (src, head, ground, layers) in enumerate(parsed):
        parts = [ground.replace("<rect ", '<rect id="Ground" ')] if ground else []
        for j, (name, colour, _) in enumerate(layers):
            parts.append(f'<path id="{name}" fill="{colour}" fill-rule="evenodd" d="{result[(i, j)]}"/>')
        rel = os.path.relpath(src, os.path.join(HERE, "out"))
        dst = os.path.join(HERE, "out", "figma", rel)
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        out = head + "\n" + "\n".join(parts) + "\n</svg>\n"
        open(dst, "w").write(out)
        a, b = os.path.getsize(src), len(out)
        total[0] += a; total[1] += b
        print(f"out/figma/{rel}  {a // 1024} KB -> {b // 1024} KB")
    for src in sorted(glob.glob(os.path.join(HERE, "out", "mark", "*.svg"))):
        mark_lines(src, os.path.join(HERE, "out", "figma", "mark-lines", os.path.basename(src)))
    print(f"total {total[0] / 1048576:.1f} MB -> {total[1] / 1048576:.1f} MB; out/figma/mark-lines/ (strokes)")


if __name__ == "__main__":
    main()
