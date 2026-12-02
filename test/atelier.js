/* MOONLIGHT ATELIER — the atelier and the batch scripts print the same plate.
 *
 * Every body in all three presses, both second plates, the appetite, the
 * word, the furniture, and the library through the copier: each state is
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
const syms = S.PARAMS.find((g) => g.id === "corps").fields[0].options.map((o) => o.v)
  .filter((v) => v !== "none" && v !== "image");
for (const sym of syms) for (const mode of ["ecran", "plein", "inciso"]) {
  cases.push({ sym, mode, size: 360, px: 140, py: 140 });
}
cases.push({ sym: "otto", plate2: "registre", p2ink: "red", bg: "moon", ink: "toner" });
cases.push({ sym: "cinque", mode: "plein", plate2: "grossi", p2grow: 6 });
cases.push({ sym: "luna", mode: "inciso", guide: "wave", plate2: "registre" });
cases.push({ sym: "figura", grow: 6, wobAmp: 5, craters: 8, shade: true, tide: true, occ: true });
cases.push({ sym: "cinque", mode: "plein", shade: true, shLit: 0.3, craters: 12 });
cases.push({ sym: "saldo", hours: -5, tmode: "cut", text: "MOONLIGHT", fHours: true, fMonth: true, fZodiac: true, fSwipe: true, fReg: true, fStars: 200 });
cases.push({ sym: "none", tmode: "cut", fPhases: true, fLedger: true, fFrame: true });
cases.push({ sym: "none", fInk: "none", fStars: 100 });
for (let i = 1; i <= 6; i++) cases.push(S.rollState(i * 101));
const images = [
  { sym: "image", imgRef: "clepsydra", bg: "moon", ink: "toner", pitch: 6 },
  { sym: "image", imgRef: "soviet-calendar", plate2: "separation", p2ink: "red", pitch: 6 },
  { sym: "image", imgRef: "hecate", imgInvert: true, plate2: "registre", pitch: 6 },
];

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
  const a = S.buildPlate(st).svg, b = viaCode(S.emitPlate(st), st);
  n++;
  if (a !== b) { bad++; console.log("DIFFERS", JSON.stringify(st).slice(0, 120)); }
}
for (const st of images) {
  S.useImage(readPNG(path.join(__dirname, "..", "refs", st.imgRef + ".png")));
  const a = S.buildPlate(st).svg, b = viaCode(S.emitPlate(st), st);
  n++;
  if (a !== b) { bad++; console.log("DIFFERS", JSON.stringify(st)); }
}
S.useImage(null);
console.log(bad ? `${bad} of ${n} plates differ` : `ok  ${n} plates: the atelier and the emitted code print the same file`);
process.exit(bad ? 1 : 0);
