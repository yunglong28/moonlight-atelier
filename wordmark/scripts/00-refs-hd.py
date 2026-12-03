"""Step 0b. The reference images at full resolution.

The repo's refs/ holds the library as the first atelier needed it: 600 px on
the long side, 32 grey levels, small enough to travel inside one page. Fine
for a press that only asks how much ink a patch holds; too coarse for the
posters, where a face, a hand or a dial loses its detail and becomes a blot.

This step makes the same images again from the originals in NUOVE REF
(Wikimedia Commons, collected on 1 December 2026), in the same way as
make/mkrefs.py (a cut-out laid on white paper, then grey) but at the
resolution the original has (up to LONG px) and with all 256 grey levels.
The proportions are the originals', the same as refs/, so every poster keeps
its framing: only the detail inside it changes.

Usage:  python3 scripts/00-refs-hd.py         Needs: pillow; NUOVE REF/ at the repo root
Writes: sources/refs-hd/<slug>.png (read by 03-plates.js and the atelier
        before refs/, when present)"""
import os
from PIL import Image

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))   # the wordmark folder
ICON = os.path.join(HERE, "..", "NUOVE REF", "moonlight-time-exchange", "visual", "iconography", "images")
OUT = os.path.join(HERE, "sources", "refs-hd")
LONG = 2000   # long side, px, at most


def main():
    if not os.path.isdir(ICON):
        raise SystemExit("NUOVE REF/ not found: keeping sources/refs-hd/ as it is")
    os.makedirs(OUT, exist_ok=True)
    for f in sorted(os.listdir(ICON)):
        slug, ext = os.path.splitext(f)
        if ext.lower() not in (".jpg", ".jpeg", ".png", ".webp"):
            continue
        im = Image.open(os.path.join(ICON, f))
        if im.mode in ("RGBA", "LA", "P"):   # a cut-out goes on white paper first, as in mkrefs.py
            rgba = im.convert("RGBA")
            paper = Image.new("RGBA", rgba.size, (255, 255, 255, 255))
            im = Image.alpha_composite(paper, rgba)
        im = im.convert("L")
        k = LONG / max(im.size)
        if k < 1:
            im = im.resize((round(im.size[0] * k), round(im.size[1] * k)), Image.LANCZOS)
        im.save(os.path.join(OUT, slug + ".png"), optimize=True)
        print(f"sources/refs-hd/{slug}.png", im.size)


if __name__ == "__main__":
    main()
