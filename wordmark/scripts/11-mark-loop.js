/* Step 11, Node half: trace the frames of the mark loop.

11-mark-loop.py writes one black-and-white mask per frame (the same kind of
mask as build/mark.png, larger by the margin the turning orbits need). This
script draws each mask exactly as 03-plates.js draws the mark on the logo
plates: contour lines, three levels, 2.8 px wide, smoothing 8, the mark 820 px
wide. Same press, same settings, so frame 0 is the still logo.

Usage (called by 11-mark-loop.py):  node scripts/11-mark-loop.js <frames dir> <box.json> <i0> <i1>
Writes <frames dir>/fNNNN.svg for frames i0 to i1 - 1. */
const fs = require("fs");
const path = require("path");
const S = require("../engine/_studio.js");
const { readPNG } = require("../engine/_raster.js");
const { svg } = require("../engine/_core.js");

const [dir, boxFile, i0, i1] = process.argv.slice(2);
const B = JSON.parse(fs.readFileSync(boxFile, "utf8"));   // { w, h, x, y }: the plate and the mask's place on it

for (let i = +i0; i < +i1; i++) {
  const f = path.join(dir, `f${String(i).padStart(4, "0")}`);
  const img = readPNG(f + ".png");
  const asp = img.h / img.w;
  // the studio fits the image in a square box of side `size`, centred: undo the centring
  const st = { format: "libre", w: B.w, h: B.h, doc: "none", bg: "none", imgRef: "",
    px: B.x, py: B.y - (B.size - B.size * asp) / 2, size: B.size, imgLo: 0, imgHi: 1, local: 0,
    treat: "contour", levels: 3, lw: 2.8, smooth: 8, ink: "#000000" };
  fs.writeFileSync(f + ".svg", svg(B.w, B.h, S.fromState(st, img).body, null));
}
