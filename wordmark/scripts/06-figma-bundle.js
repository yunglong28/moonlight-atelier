/* Step 6. The bundle the Figma plugin reads: figma/mte-assets.json.

One file with everything the plugin needs, so in Figma you pick a single
file: the palette and the posters' metadata (out/assets.json), the mark in
four inks and its halo (out/mark/*.svg), the twelve backgrounds without the
mark (proofs/assets/mte-bg-*.jpg) and the twelve composed posters
(proofs/img/mte-poster-*.jpg), images as base64.

Usage:  node scripts/06-figma-bundle.js      Needs: steps 3 and 4 done. */
const fs = require("fs");
const path = require("path");
const HERE = path.join(__dirname, "..");   // the wordmark folder
const rd = (...p) => fs.readFileSync(path.join(HERE, ...p));
const assets = JSON.parse(rd("out", "assets.json"));
const bundle = {
  version: 1,
  inks: assets.inks,
  marks: Object.fromEntries(["lilac", "acid", "night", "paper", "halo"].map((k) => [k, rd("out", "mark", `mte-mark-${k}.svg`).toString("utf8")])),
  posters: assets.posters.map((p) => Object.assign({}, p, {
    background: rd("proofs", "assets", `mte-bg-${p.name}.jpg`).toString("base64"),
    composed: rd("proofs", "img", `mte-poster-${p.name}.jpg`).toString("base64"),
  })),
};
const out = path.join(HERE, "figma", "mte-assets.json");
fs.writeFileSync(out, JSON.stringify(bundle));
console.log("figma/mte-assets.json", (fs.statSync(out).size / 1048576).toFixed(1) + " MB");
