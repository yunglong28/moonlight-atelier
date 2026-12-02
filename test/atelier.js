/* MOONLIGHT ATELIER — the atelier and the batch scripts print the same plate.
 *
 * Every treatment over every document, the second ink, the word, and the
 * pulls at random, on several references: each state is
 * built the way the atelier builds it (buildPlate) and the way a pasted
 * plate() block builds it (emitPlate → fromState → the sheet a batch writes),
 * and the two files are compared byte for byte.
 *
 *   node test/atelier.js
 */
const path = require("path");
const S = require("../lib/_studio.js");
const { sheet } = require("../lib/_furniture.js");
const { readPNG } = require("../lib/_raster.js");

const cases = [];
const refs = ["hecate", "aion", "soviet-calendar", "eight-hour-day", "thoth"];
for (const treat of ["stencil", "contour", "engraved", "screened"]) for (const doc of ["none", "calendario", "cartellino", "decimale", "otto", "registro"]) {
  cases.push({ imgRef: refs[cases.length % refs.length], treat, doc, meet: ["inside", "split", "under"][cases.length % 3],
    tone: cases.length % 2 === 0, rules: cases.length % 4 === 0, local: (cases.length % 3) * 0.4, pitch: 6, levels: 5 });
}
cases.push({ imgRef: "hecate", mis: true, tmode: "cut", text: "MOONLIGHT" });
cases.push({ imgRef: "saturn", imgInvert: true, treat: "engraved", guide: "concentric" });
for (let i = 1; i <= 6; i++) cases.push(S.rollState(i * 101));

/* run the emitted code the way a batch script runs it */
function viaCode(code, state) {
  let out = null;
  const plate = (name, w, h, draw) => { out = sheet(w, h, draw()); };
  const here = path.join(__dirname, "..", "batches");
  const fn = new Function("plate", "fromState", "readPNG", "path", "__dirname", code);
  fn(plate, S.fromState, readPNG, path, here);
  return out;
}

let bad = 0, n = 0;
for (const st of cases) {
  const img = readPNG(path.join(__dirname, "..", "refs", (st.imgRef || "hecate") + ".png"));
  S.useImage(img);
  const a = S.buildPlate(st).svg, b = viaCode(S.emitPlate(st), st);
  n++;
  if (a !== b) { bad++; console.log("DIFFERS", JSON.stringify(st).slice(0, 140)); }
}
S.useImage(null);
console.log(bad ? `${bad} of ${n} plates differ` : `ok  ${n} plates: the atelier and the emitted code print the same file`);
process.exit(bad ? 1 : 0);
