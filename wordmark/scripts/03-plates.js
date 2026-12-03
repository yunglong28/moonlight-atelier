/* Step 3. Logo colourways and posters, as SVG.

Each output is drawn by the atelier's studio (engine/_studio.js):
  - the mark (build/mark.png) is traced as a CONTOUR: three outlines of the
    letters and orbits, 2.8 px wide; on a poster a KNOCKOUT goes under it first,
    the mark's own shape grown by 22 px and filled with the ground colour, so
    the image never runs into the letters;
  - each poster image (../refs/<slug>.png) is redrawn as a STENCIL (two or three
    flat inks cut at luminance thresholds) or ENGRAVED (concentric lines whose
    width follows the image's tone).
To change a colour, an image, a crop or a position, edit the tables below.

Usage:  node scripts/03-plates.js [name ...]   (names: only those posters)
Needs:  Node 18+, build/mark.png from step 2, the repo's refs/ folder,
        sources/arena/ from step 0.
Writes: out/logo/*.svg (mark on a coloured ground), out/posters/*.svg,
        and the separate assets: out/mark/*.svg (the mark alone, transparent
        ground, one per ink) and out/backgrounds/*.svg (each poster's image
        without the mark). */
const fs = require("fs");
const path = require("path");
const S = require("../engine/_studio.js");
const { readPNG } = require("../engine/_raster.js");
const { svg, INK } = require("../engine/_core.js");

const HERE = path.join(__dirname, "..");   // the wordmark folder
/* an image: "arena/slug" is sources/arena/slug.png (step 0); any other slug is
   sources/refs-hd/slug.png (step 0b, full resolution) or, without it, ../refs/slug.png */
const REF = (slug) => {
  if (slug.startsWith("arena/")) return readPNG(path.join(HERE, "sources", slug + ".png"));
  const hd = path.join(HERE, "sources", "refs-hd", slug + ".png");
  return readPNG(fs.existsSync(hd) ? hd : path.join(HERE, "..", "refs", slug + ".png"));
};
const MARK = readPNG(path.join(HERE, "build", "mark.png"));

const { C, LOGOS, POSTERS, META } = require("../posters.js");

/* one layer drawn by the studio; px, py, size place the image's box on the plate */
const layer = (W, H, st, img) =>
  S.fromState(Object.assign({ format: "libre", w: W, h: H, doc: "none", bg: "none", imgRef: "" }, st), img).body;

/* the mark at (x, y), w px wide; knock = ground colour for the knockout, or null */
function mark(W, H, ink, x, y, w, knock) {
  const base = { px: x, py: y + (w * 0.83 - w) / 2, size: w, imgLo: 0, imgHi: 1, local: 0 };
  let out = "";
  if (knock) out += layer(W, H, Object.assign({}, base, { treat: "stencil", tone: false, thr: 0.04, smooth: 22, ink: knock }), MARK);
  out += layer(W, H, Object.assign({}, base, { treat: "contour", levels: 3, lw: 2.8, smooth: 8, ink }), MARK);
  return out;
}


for (const d of ["logo", "posters", "mark", "backgrounds"]) fs.mkdirSync(path.join(HERE, "out", d), { recursive: true });

const ONLY = process.argv.slice(2);
for (const [name, ink, ground] of ONLY.length ? [] : LOGOS) {
  const W = 900, H = 720;
  const file = path.join(HERE, "out", "logo", `mte-${name}.svg`);
  fs.writeFileSync(file, svg(W, H, mark(W, H, C[ink], 60, -20, 820, null), C[ground]));
  console.log("out/logo/" + path.basename(file));
}
/* the mark alone on a transparent ground, cropped to its own box */
for (const ink of ONLY.length ? [] : ["lilac", "acid", "night", "paper"]) {
  const W = 900, H = 720;
  const file = path.join(HERE, "out", "mark", `mte-mark-${ink}.svg`);
  fs.writeFileSync(file, svg(W, H, mark(W, H, C[ink], 60, -20, 820, null), null));
  console.log("out/mark/" + path.basename(file));
}
/* the halo: the mark's shape grown by 22 px and filled, to lay under the mark
   on a busy image (in the posters it takes the ground colour) */
if (!ONLY.length) {
  const W = 900, H = 720, base = { px: 60, py: -20 + (820 * 0.83 - 820) / 2, size: 820, imgLo: 0, imgHi: 1, local: 0 };
  const halo = layer(W, H, Object.assign({}, base, { treat: "stencil", tone: false, thr: 0.04, smooth: 22, ink: "#000000" }), MARK);
  fs.writeFileSync(path.join(HERE, "out", "mark", "mte-mark-halo.svg"), svg(W, H, halo, null));
  console.log("out/mark/mte-mark-halo.svg");
  const assets = {
    inks: { Lilac: C.lilac, Acid: C.acid, Night: C.night, Paper: C.paper },
    posters: POSTERS.map((p) => Object.assign({ name: p.name, size: p.size, ground: C[p.ground] }, META[p.name])),
  };
  fs.writeFileSync(path.join(HERE, "out", "assets.json"), JSON.stringify(assets, null, 2) + "\n");
  console.log("out/assets.json");
}
for (const p of POSTERS.filter((p) => !ONLY.length || ONLY.includes(p.name))) {
  const [W, H] = p.size, [ink, x, y, w] = p.mark;
  const image = layer(W, H, p.treat, REF(p.img));
  const bgFile = path.join(HERE, "out", "backgrounds", `mte-bg-${p.name}.svg`);
  fs.writeFileSync(bgFile, svg(W, H, image, C[p.ground]));
  console.log("out/backgrounds/" + path.basename(bgFile));
  const body = image + mark(W, H, C[ink], x, y, w, C[p.ground]);
  const file = path.join(HERE, "out", "posters", `mte-poster-${p.name}.svg`);
  fs.writeFileSync(file, svg(W, H, body, C[p.ground]));
  console.log("out/posters/" + path.basename(file));
}
