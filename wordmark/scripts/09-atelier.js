/* Step 9. The atelier: a web page to make posters, in atelier/.

09-atelier-page.html is the page as written; this step puts beside it what it
loads, so atelier/ is a folder any static host (or a Claude page) can serve:
  engine.js     the drawing engine (engine/*.js) wrapped for the browser,
                each module in its own scope, exposed as MOONLIGHT
  worker.js     runs the engine off the page, so the controls stay responsive
  opentype.min.js  reads the typeface, to set text as outlines
  fonts/        MTE Moonlight Solid and Contour (step 8)
  refs/         every image the page offers, grey PNG
  thumbs/       the twelve posters, small, for the Presets menu
  data.json     the images (title, source, licence, public or internal), the
                twelve posters as presets (posters.js), the mark's outlines

Usage:  node scripts/09-atelier.js      Needs: steps 0, 3, 4, 7, 8; npm install (opentype.js)
Open:   any static server on atelier/, e.g. python3 -m http.server -d atelier */
const fs = require("fs");
const path = require("path");
const zlib = require("zlib");
const { POSTERS, META, C } = require("../posters.js");
const { REFS } = require("../engine/_refs.js");

const HERE = path.join(__dirname, "..");   // the wordmark folder
const OUT = path.join(HERE, "atelier");
for (const d of ["", "fonts", "refs", "thumbs"]) fs.mkdirSync(path.join(OUT, d), { recursive: true });
const cp = (from, to) => fs.copyFileSync(from, path.join(OUT, to));

/* the engine, for the browser */
const ORDER = ["_core.js", "_press.js", "_field.js", "_bodies.js", "_engrave.js", "_trace.js", "_refs.js", "_bank.js", "_studio.js"];
const wrapped = ORDER.map((f) => `__M__[${JSON.stringify(f)}] = (function () {
var module = { exports: {} }, exports = module.exports;
var require = function (p) { return __M__[p.replace("./", "")]; };
${fs.readFileSync(path.join(HERE, "engine", f), "utf8")}
return module.exports;
})();`).join("\n\n");
fs.writeFileSync(path.join(OUT, "engine.js"), `/* Moonlight engine, built by wordmark/9-atelier.js from wordmark/engine/. Do not edit. */
(function (global) {
"use strict";
var __M__ = {};
${wrapped}
global.MOONLIGHT = { fromState: __M__["_studio.js"].fromState };
})(typeof self !== "undefined" ? self : window);
`);
fs.writeFileSync(path.join(OUT, "worker.js"), `/* draws the image layer off the page: wordmark/9-atelier.js */
importScripts("engine.js");
var IMG = {};
onmessage = function (e) {
  var d = e.data;
  if (d.img) IMG[d.key] = d.img;
  var t = Date.now();
  try { postMessage({ id: d.id, body: MOONLIGHT.fromState(d.st, IMG[d.key]).body, ms: Date.now() - t }); }
  catch (err) { postMessage({ id: d.id, error: String((err && err.message) || err) }); }
};
`);
cp(require.resolve("opentype.js/dist/opentype.min.js"), "opentype.min.js");
cp(path.join(path.dirname(require.resolve("opentype.js/package.json")), "LICENSE"), "opentype.LICENSE.txt");  /* MIT: the notice travels with the copy */
for (const s of ["Solid", "Contour"]) for (const x of ["ttf", "otf"]) cp(path.join(HERE, "type", `MTEMoonlight-${s}.${x}`), `fonts/MTEMoonlight-${s}.${x}`);

/* images: the twelve posters' first, then the library, then the board */
const refs = [];
const seen = new Set();
/* the same files 03-plates.js reads: full resolution when step 0b has run */
const fileOf = (img) => {
  if (img.startsWith("arena/")) return path.join(HERE, "sources", img + ".png");
  const hd = path.join(HERE, "sources", "refs-hd", img + ".png");
  return fs.existsSync(hd) ? hd : path.join(HERE, "..", "refs", img + ".png");
};
const slugOf = (img) => img.replace("arena/", "arena-");
for (const p of POSTERS) {
  const m = META[p.name], slug = slugOf(p.img);
  if (seen.has(slug)) continue;
  seen.add(slug);
  cp(fileOf(p.img), `refs/${slug}.png`);
  refs.push({ slug, group: "The twelve posters", title: m.title, source: m.source, licence: m.licence, public: m.public });
}
for (const r of REFS) {
  if (seen.has(r.slug) || !fs.existsSync(fileOf(r.slug))) continue;
  seen.add(r.slug);
  cp(fileOf(r.slug), `refs/${r.slug}.png`);
  refs.push({ slug: r.slug, group: "Library", title: r.title, source: r.artist || "", licence: r.licence, public: !!r.public });
}

/* presets: the twelve posters */
const presets = POSTERS.map((p) => {
  const thumb = `thumbs/${p.name}.jpg`;
  const src = path.join(HERE, "proofs", "img", `mte-poster-${p.name}.jpg`);
  if (fs.existsSync(src)) cp(src, thumb);
  const [ink, x, y, w] = p.mark;
  return { name: p.name, title: META[p.name].title, size: p.size, ref: slugOf(p.img), ground: C[p.ground],
    treat: p.treat, mark: [C[ink], x, y, w], thumb };
});

/* the mark, from the stroke version of step 7 (out/figma/mark-lines/), so its line weight stays adjustable: its contour and its halo, in the
   900x720 sheet where the mark's box is at x 60, y -20, 820 wide */
const dOf = (file) => [...fs.readFileSync(path.join(HERE, "out", "figma", "mark-lines", file), "utf8").matchAll(/ d="([^"]*)"/g)].map((m) => m[1]).join("");
const mark = { contour: dOf("mte-mark-lilac.svg"), halo: dOf("mte-mark-halo.svg"), box: { x: 60, y: -20 + (820 * 0.83 - 820) / 2, w: 820 } };

fs.writeFileSync(path.join(OUT, "data.json"), JSON.stringify({ refs, presets, mark }));
fs.copyFileSync(path.join(HERE, "scripts", "09-atelier-page.html"), path.join(OUT, "index.html"));
const size = (d) => fs.readdirSync(d, { withFileTypes: true }).reduce((a, e) => a + (e.isDirectory() ? size(path.join(d, e.name)) : fs.statSync(path.join(d, e.name)).size), 0);
console.log(`atelier/  ${refs.length} images, ${presets.length} presets, ${(size(OUT) / 1048576).toFixed(1)} MB`);
