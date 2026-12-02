"""Step 7. Light, editable SVGs for Figma.

The SVGs from step 3 trace every outline with a point every pixel or two:
exact, but heavy to drag into Figma (up to 5 MB). This step redraws each
outline with as few points as keep its shape (Douglas-Peucker, tolerance EPS
px; at the size of the posters the difference is not visible) and gives every
part a layer name, which Figma reads from the SVG id:
  Ground        the coloured rectangle behind everything
  Ink <name>    each flat colour of the image (Ink Lilac, Ink Paper, ...)
  Halo          the cut-out shape under the mark (same colour as the ground)
  Mark          the contour lines of the lettering and the orbit
So in Figma each part can be selected, recoloured or deleted on its own.

Usage:  python3 7-vectors.py
Reads:  out/mark, out/backgrounds, out/posters   Writes: out/figma/<same>/"""
import os, re, glob

HERE = os.path.dirname(os.path.abspath(__file__))
EPS = {"mark": 0.45, "backgrounds": 0.6, "posters": 0.6}
NAMES = {"#bb80e7": "Lilac", "#a3e20b": "Acid", "#0c0e13": "Night", "#ece8dd": "Paper",
         "#16151a": "Toner", "#9aa1ad": "Silver", "#000000": "Black"}

NUM = re.compile(r"(-?\d+(?:\.\d+)?)[ ,]+(-?\d+(?:\.\d+)?)")


def dp(pts, eps):
    """Douglas-Peucker, iterative."""
    if len(pts) < 3:
        return pts
    keep = [False] * len(pts)
    keep[0] = keep[-1] = True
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


def fmt(v):
    s = f"{v:.1f}"
    return s[:-2] if s.endswith(".0") else s


def simplify(d, eps):
    out = []
    for sub in re.findall(r"M[^M]*", d):
        closed = "Z" in sub
        pts = [(float(a), float(b)) for a, b in NUM.findall(sub)]
        s = dp(pts, eps)
        if closed and len(s) < 3:
            continue  # a speck smaller than the tolerance
        if len(s) < 2:
            continue
        out.append("M" + "L".join(f"{fmt(x)} {fmt(y)}" for x, y in s) + ("Z" if closed else ""))
    return "".join(out)


def ink(hexv):
    return NAMES.get(hexv.lower(), hexv)


def convert(src, dst, eps):
    s = open(src).read()
    head = re.match(r"<svg[^>]*>", s).group(0)
    ground = re.search(r'<rect width="[\d.]+" height="[\d.]+" fill="(#[0-9a-fA-F]{6})"/>', s)
    parts = []
    if ground:
        parts.append(ground.group(0).replace("<rect ", '<rect id="Ground" '))
    gfill = ground.group(1).lower() if ground else None
    # filled paths: the image's inks, then (after them) the halo in the ground colour
    for m in re.finditer(r'<path fill="(#[0-9a-fA-F]{6})"((?: fill-rule="evenodd")?) d="([^"]*)"\s*/>', s):
        fill, rule, d = m.group(1).lower(), m.group(2), m.group(3)
        name = "Halo" if (fill == gfill or "mark-halo" in src) else "Ink " + ink(fill)
        parts.append(f'<path id="{name}" fill="{fill}"{rule} d="{simplify(d, eps)}"/>')
    # stroked groups: the mark's contour
    for m in re.finditer(r'<g fill="none" stroke="(#[0-9a-fA-F]{6})"([^>]*)>(.*?)</g>', s, re.S):
        stroke, attrs, body = m.group(1), m.group(2), m.group(3)
        paths = "".join(f'<path d="{simplify(d, eps)}"/>' for d in re.findall(r' d="([^"]*)"', body))
        parts.append(f'<g id="Mark" fill="none" stroke="{stroke}"{attrs}>{paths}</g>')
    out = head + "\n" + "\n".join(parts) + "\n</svg>\n"
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    open(dst, "w").write(out)
    return len(s), len(out)


def main():
    total = [0, 0]
    for kind, eps in EPS.items():
        for src in sorted(glob.glob(os.path.join(HERE, "out", kind, "*.svg"))):
            dst = os.path.join(HERE, "out", "figma", kind, os.path.basename(src))
            a, b = convert(src, dst, eps)
            total[0] += a; total[1] += b
            print(f"out/figma/{kind}/{os.path.basename(src)}  {a // 1024} KB -> {b // 1024} KB")
    print(f"total {total[0] // 1048576} MB -> {total[1] / 1048576:.1f} MB")


if __name__ == "__main__":
    main()
