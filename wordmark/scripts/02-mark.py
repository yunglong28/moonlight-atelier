"""Step 2. The mark: the letters from step 1 plus the Moon's orbit.

The orbit comes from sources/moon-orbit.png, a small diagram of the
precession of the Moon's orbit around the Earth (several turns of the orbit,
each one rotated a little). It is enlarged, turned into a black-and-white
mask, and laid behind the letters so that the Earth sits in the empty space
after TIME. Where an orbit line would touch a letter it stops short, leaving a
gap of HALO pixels, so the letters stay readable.

Usage:  python3 scripts/02-mark.py
Needs:  numpy, scipy, pillow; build/letters-stack.png from step 1.
Writes: build/mark.png (ink = black), the mask used by step 3."""
import os, numpy as np
from PIL import Image
from scipy.ndimage import binary_dilation, gaussian_filter

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))   # the wordmark folder
BUILD = os.path.join(HERE, "build")

# ---- parameters: change these to move or resize the orbit ----------------
UPSCALE = 6       # the source is 330 x 287 px: enlarge it this many times first
THRESHOLD = 50    # luminance (0-255) above which a pixel of the source is a line
SMOOTH = 0.7      # blur (px, after enlarging) before thresholding: smoother lines
SCALE = 1.6       # orbit size relative to the enlarged source
EARTH_AT = (2135, 630)  # where the Earth's centre falls, in px from the top-left
                        # corner of the letters image (right of TIME)
HALO = 45         # gap between orbit lines and letters, px
PAD = 140         # white margin around the finished mark, px


def orbit_mask():
    src = Image.open(os.path.join(HERE, "sources", "moon-orbit.png")).convert("RGBA")
    flat = Image.new("RGBA", src.size, (0, 0, 0, 255))
    flat.alpha_composite(src)
    rgb = np.array(flat.convert("RGB")).astype(float)
    # the Earth's centre in the source: the centroid of its blue pixels
    blue = (rgb[..., 2] > rgb[..., 0] + 40) & (rgb[..., 2] > 90)
    ys, xs = np.nonzero(blue)
    earth = (xs.mean(), ys.mean())
    w, h = src.size
    k = UPSCALE * SCALE
    big = flat.convert("L").resize((round(w * k), round(h * k)), Image.BILINEAR)
    lum = gaussian_filter(np.array(big).astype(float), SMOOTH)
    return lum > THRESHOLD, (earth[0] * k, earth[1] * k)


def main():
    letters = np.array(Image.open(os.path.join(BUILD, "letters-stack.png"))) < 128
    orbit, (ex, ey) = orbit_mask()
    # place the orbit so the Earth lands on EARTH_AT (letters' coordinates)
    ox, oy = round(EARTH_AT[0] - ex), round(EARTH_AT[1] - ey)
    x0, y0 = min(0, ox), min(0, oy)
    W = max(letters.shape[1], ox + orbit.shape[1]) - x0
    H = max(letters.shape[0], oy + orbit.shape[0]) - y0
    canvas_l = np.zeros((H, W), bool)
    canvas_o = np.zeros((H, W), bool)
    canvas_l[-y0:-y0 + letters.shape[0], -x0:-x0 + letters.shape[1]] = letters
    canvas_o[oy - y0:oy - y0 + orbit.shape[0], ox - x0:ox - x0 + orbit.shape[1]] = orbit
    # the halo: no orbit line within HALO px of a letter
    keep_out = binary_dilation(canvas_l, iterations=HALO)
    mark = canvas_l | (canvas_o & ~keep_out)
    ys, xs = np.nonzero(mark)
    mark = mark[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    mark = np.pad(mark, PAD)
    Image.fromarray(np.where(mark, 0, 255).astype(np.uint8), "L").save(os.path.join(BUILD, "mark.png"))
    print("build/mark.png", mark.shape[::-1], " earth in source at", (round(ex / (UPSCALE * SCALE)), round(ey / (UPSCALE * SCALE))))


if __name__ == "__main__":
    main()
