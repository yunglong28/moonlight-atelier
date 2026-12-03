"""Step 0. Images from the are.na board, prepared for the posters.

The board https://www.are.na/reincantamento/solidarity-economies-lab is
synced into `NUOVE REF/` at the repo root (not in git: the images belong to
others). This step takes the few blocks the posters use, crops them, and
saves them as grey PNGs in sources/arena/, the format the atelier reads
(the same as refs/). sources/arena/ is not in git either: rerun this step on
a machine that has NUOVE REF/.

Usage:  python3 scripts/00-arena-crops.py
Needs:  pillow (with WebP support)."""
import os
from PIL import Image

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))   # the wordmark folder
BOARD = os.path.join(HERE, "..", "NUOVE REF", "moonlight-time-exchange", "visual")
OUT = os.path.join(HERE, "sources", "arena")

# slug: (file in the board, crop as fractions of width/height: left, top, right, bottom)
PICKS = {
    # Tang Yin (Ming dynasty), "Chang'e Holding the Moon Rabbit", right panel only
    "change-moon-rabbit": ("references/images/moon-rabbit__40231508.webp", (0.40, 0.0, 1.0, 0.94)),
    # Six of Pentacles, Smith-Waite deck (Pamela Colman Smith, 1909)
    "six-of-pentacles": ("references/images/six-of-pentacles__39456666.webp", (0.02, 0.02, 0.98, 0.98)),
    # Chinese hourglass spider (Cyclocosmia), photograph
    "hourglass-spider": ("images/47747836.webp", (0.0, 0.0, 1.0, 1.0)),
}


def main():
    os.makedirs(OUT, exist_ok=True)
    for slug, (name, (l, t, r, b)) in PICKS.items():
        src = os.path.join(BOARD, name)
        if not os.path.exists(src):
            print("missing", src); continue
        im = Image.open(src).convert("RGBA")
        flat = Image.new("RGBA", im.size, (255, 255, 255, 255))
        flat.alpha_composite(im)
        w, h = flat.size
        g = flat.convert("L").crop((round(l * w), round(t * h), round(r * w), round(b * h)))
        g.save(os.path.join(OUT, slug + ".png"))
        print("sources/arena/%s.png" % slug, g.size)


if __name__ == "__main__":
    main()
