/* MOONLIGHT ATELIER — the vocabulary, declared once.
 *
 * A plate is made of a reference and what is done to it. Nothing is drawn
 * from nothing: every form on the sheet is one of the NUOVE REF images,
 * worked over three times.
 *
 *   the reference   one of the thirty images of other times (or a file of
 *                   one's own), read as a field of ink: how dark is it here
 *   the treatment   how that field becomes a print: screened (the copier),
 *                   stencil (cut at one or two thresholds, flat, the way a
 *                   riso or a spray stencil cuts), contour (the levels drawn
 *                   as lines, like a survey) or engraved (the width of a line,
 *                   the way notes were pulled)
 *   the document    the grid the time bank lays over it, taken from the
 *                   references too: the five-day calendar, the punch card,
 *                   the decimal day, the three eights, the passbook. A cell
 *                   is printed or left out according to what the document
 *                   says: the rest day, the punched hour, the hours past
 *
 *   PARAMS      every control, and nothing else
 *   buildPlate  a state → an SVG
 *   fromState   the same state → { bg, ink, trim, body }, the shape a batch
 *               plate() returns, so a plate pulled in the atelier prints the
 *               same file from the next mk*.js
 *   emitPlate   that plate() block, as text
 *
 * No fs, no DOM — node requires it, mkbundle.js ships it to the browser.
 */
const M = require("./_core.js");
const { halftone } = require("./_press.js");
const E = require("./_engrave.js");
const TR = require("./_trace.js");
const BK = require("./_bank.js");
const { REFS } = require("./_refs.js");
const { INK, n, rng, svg, svgOpen, SVG_CLOSE } = M;

const q4 = (v) => Number(v.toFixed(4));

/* ---- the formats ------------------------------------------------------- */
const SHEETS = [
  { id: "carre", label: "square 640", w: 640, h: 640 },
  { id: "carre760", label: "square 760", w: 760, h: 760 },
  { id: "affiche", label: "poster 820×1140", w: 820, h: 1140 },
  { id: "paysage", label: "landscape 900×640", w: 900, h: 640 },
  { id: "note", label: "note 1400×640", w: 1400, h: 640, roll: false },
  /* 80 mm thermal paper is 576 dots across */
  { id: "ticket", label: "receipt 576×900", w: 576, h: 900 },
  { id: "cadre", label: "slide 1920×1080", w: 1920, h: 1080, roll: false },
  { id: "bande", label: "strip 1020×300", w: 1020, h: 300, roll: false },
  { id: "libre", label: "custom", w: 0, h: 0 },
];
const INKS = ["night", "moon", "toner", "red", "acid", "silver", "grey"];
const HEXINK = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
const isInk = (v) => typeof v === "string" && HEXINK.test(v);
const inkOf = (v) => INK[v] || (isInk(v) ? v.toLowerCase() : INK.toner);
const refOf = (slug) => REFS.find((r) => r.slug === slug) || null;

/* ---- the documents ------------------------------------------------------
   Each is a grid that comes from a reference, and a rule for which of its
   cells are printed. */
const DOCS = [
  { v: "none", label: "none" },
  { v: "calendario", label: "five-day calendar, 1929" },
  { v: "cartellino", label: "punch card" },
  { v: "decimale", label: "decimal day, 1793" },
  { v: "otto", label: "three eights, 1912" },
  { v: "registro", label: "passbook" },
];

/* ---- every control, in the order a plate is made ------------------------ */
const is = (k, ...v) => (s) => v.indexOf(s[k]) >= 0;
const hasDoc = (s) => s.doc !== "none";
const REFOPTS = [{ v: "", label: "your own file" }].concat(REFS.map((r) => ({ v: r.slug, label: r.title })));

const PARAMS = [
  { id: "sheet", label: "Sheet", fields: [
    { id: "format", type: "select", label: "format", def: "carre",
      help: "The note's proportion, the 80 mm receipt, the slide. Custom frees the two sliders below.",
      options: SHEETS.map((f) => ({ v: f.id, label: f.label })) },
    { id: "w", type: "range", label: "width", unit: "px", min: 240, max: 1920, step: 1, def: 640, when: is("format", "libre") },
    { id: "h", type: "range", label: "height", unit: "px", min: 200, max: 1920, step: 1, def: 640, when: is("format", "libre") },
    { id: "bg", type: "ink", label: "ground", def: "night", options: INKS.concat(["none"]),
      help: "The stock. Night is the house ground: the print is the light knocked out of it." },
  ] },
  { id: "image", label: "Reference", fields: [
    { id: "imgRef", type: "ref", label: "reference", def: "hecate", options: REFOPTS,
      help: "NUOVE REF: thirty images of other times from Wikimedia Commons, each with its licence. A dot marks public domain and CC0, the only ones for public work. Or drop a file of your own on the sheet." },
    { id: "imgName", type: "image", label: "file", def: "hecate.png" },
    { id: "px", type: "range", label: "position", unit: "px", axis: "x", pair: "py", box: "body",
      min: -900, max: 1900, step: 1, def: 0,
      help: "The top-left corner of the box the reference is fitted into. Drag it on the sheet." },
    { id: "py", type: "range", label: "y", unit: "px", axis: "y", pair: "px", min: -900, max: 1900, step: 1, def: 0 },
    { id: "size", type: "range", label: "size", unit: "px", min: 60, max: 2400, step: 1, def: 640,
      help: "The box. Past the sheet, the reference bleeds." },
    { id: "imgLo", type: "range", label: "lights", min: 0, max: 0.8, step: 0.01, def: 0.18,
      help: "How dark a place has to be before it holds any ink." },
    { id: "imgHi", type: "range", label: "darks", min: 0.2, max: 1, step: 0.01, def: 0.78,
      help: "How dark it has to be to hold all of it." },
    { id: "imgGamma", type: "range", label: "midtones", min: 0.4, max: 2.4, step: 0.05, def: 1 },
    { id: "imgInvert", type: "bool", label: "negative", def: false,
      help: "The figure is read as whatever differs from the ground round the edge of the picture. Negative prints the ground instead." },
    { id: "local", type: "range", label: "local contrast", min: 0, max: 1, step: 0.05, def: 0.8,
      help: "Each point measured against its surroundings instead of the whole picture. Raise it for photographs: an unevenly lit statue still cuts into a figure." },
    { id: "smooth", type: "range", label: "soften", unit: "px", min: 0, max: 12, step: 0.5, def: 2.5,
      help: "How much of the picture one point reads before it decides. Higher, and the figure loses its detail and keeps its mass." },
  ] },
  { id: "corps", label: "Treatment", fields: [
    { id: "treat", type: "select", label: "treatment", def: "stencil", options: [
      { v: "stencil", label: "stencil (cut flat)" }, { v: "contour", label: "contour (levels as lines)" },
      { v: "engraved", label: "engraved (lines of ink)" }, { v: "screened", label: "screened (the copier)" }],
      help: "How the reference becomes a print. Stencil cuts it at a threshold into flat shapes. Contour draws its levels as lines, like a survey of a face. Engraved answers each point with the width of a line. Screened answers with the size of a dot." },
    { id: "thr", type: "range", label: "cut at", min: 0.05, max: 0.95, step: 0.01, def: 0.55, when: is("treat", "stencil"),
      help: "The level the stencil is cut at: under it, nothing; over it, ink." },
    { id: "tone", type: "bool", label: "two tones", def: true, when: is("treat", "stencil"),
      help: "A second, lower cut in the second ink, under the first: the half-tones of a two-drum riso." },
    { id: "levels", type: "range", label: "levels", min: 2, max: 40, step: 1, def: 7, when: is("treat", "contour") },
    { id: "lw", type: "range", label: "line", unit: "px", min: 0.3, max: 6, step: 0.1, def: 1.1, when: is("treat", "contour") },
    { id: "guide", type: "select", label: "lines", def: "parallel", when: is("treat", "engraved"),
      options: [{ v: "parallel", label: "parallel" }, { v: "wave", label: "wave (security ground)" }, { v: "concentric", label: "concentric" }] },
    { id: "epitch", type: "range", label: "line spacing", unit: "px", min: 1.6, max: 16, step: 0.1, def: 4.2, when: is("treat", "engraved") },
    { id: "eweight", type: "range", label: "line weight", unit: "px", min: 0.4, max: 12, step: 0.1, def: 3.4, when: is("treat", "engraved") },
    { id: "eangle", type: "range", label: "line angle", unit: "°", min: 0, max: 180, step: 1, def: 28,
      when: (s) => s.treat === "engraved" && s.guide !== "concentric" },
    { id: "eamp", type: "range", label: "swell", unit: "px", min: 0, max: 20, step: 0.5, def: 3,
      when: (s) => s.treat === "engraved" && s.guide !== "parallel" },
    { id: "pitch", type: "range", label: "dot spacing", unit: "px", min: 1.6, max: 13, step: 0.1, def: 4.8, when: is("treat", "screened"),
      help: "Photocopy 4.4–7, device 3.2–4.4, riso 7–13." },
    { id: "angle", type: "range", label: "screen angle", unit: "°", min: 0, max: 90, step: 1, def: 15, when: is("treat", "screened") },
    { id: "dspread", type: "range", label: "dot size", min: 0.3, max: 0.82, step: 0.01, def: 0.56, when: is("treat", "screened") },
    { id: "grain", type: "range", label: "grain", min: 0, max: 0.5, step: 0.01, def: 0.2, when: is("treat", "screened") },
    { id: "pseed", type: "seed", label: "print seed", def: 5, when: is("treat", "screened") },
  ] },
  { id: "appetit", label: "Document", fields: [
    { id: "doc", type: "select", label: "document", def: "calendario", options: DOCS,
      help: "The grid laid over the reference, each from a reference of its own. The calendar of 1929: five days, one group always resting. The punch card: four punches a day, seven days. The decimal day of 1793: ten hours. The IWW's three eights. The passbook's ruled page." },
    { id: "meet", type: "select", label: "the reference", def: "split", when: hasDoc, options: [
      { v: "split", label: "active cells in the ink, the rest in the second ink" },
      { v: "inside", label: "printed only in the active cells" },
      { v: "under", label: "whole, the grid over it" }],
      help: "How the document and the picture meet. Inside: the picture shows only where the document says the time is. Split: the rest of the time prints too, in the second ink." },
    { id: "rest", type: "range", label: "rest day", min: 0, max: 4, step: 1, def: 2, when: is("doc", "calendario"),
      help: "The column that rests. In 1929 every worker had a colour and a day off that was nobody else's." },
    { id: "worked", type: "range", label: "punched", min: 0, max: 28, step: 1, def: 17, when: is("doc", "cartellino"),
      help: "How many of the week's 28 punches were stamped. The stamped slots are the hours sold." },
    { id: "dhour", type: "range", label: "decimal hour", min: 0, max: 10, step: 0.05, def: 6.4, when: is("doc", "decimale"),
      help: "How much of the ten-hour day has passed. The hours that have gone print; the rest are still to come." },
    { id: "share", type: "range", label: "our eight", min: 0, max: 2, step: 1, def: 2, when: is("doc", "otto"),
      help: "Eight hours work, eight hours rest, eight hours for what we will. The third that is active." },
    { id: "rows", type: "range", label: "lines", min: 4, max: 40, step: 1, def: 14, when: is("doc", "registro") },
    { id: "margin", type: "range", label: "margin", unit: "px", min: 0, max: 200, step: 1, def: 36, when: hasDoc },
    { id: "gutter", type: "range", label: "gutter", unit: "px", min: 0, max: 40, step: 0.5, def: 4, when: hasDoc,
      help: "The space between cells, where nothing prints. Wide, and the picture breaks into tiles." },
    { id: "rules", type: "bool", label: "draw the grid", def: false, when: hasDoc },
    { id: "rw", type: "range", label: "grid line", unit: "px", min: 0.3, max: 6, step: 0.1, def: 0.8, when: (s) => hasDoc(s) && s.rules },
    { id: "seed", type: "seed", label: "card seed", def: 7, when: is("doc", "cartellino"),
      help: "Which punches. Same seed, same card." },
  ] },
  { id: "presse", label: "Ink", fields: [
    { id: "ink", type: "ink", label: "ink", def: "moon" },
    { id: "ink2", type: "ink", label: "second ink", def: "red", options: INKS.concat(["none"]),
      help: "The stencil's second tone, the split cells, the misregistered plate and the grid." },
    { id: "mis", type: "bool", label: "misregistered plate", def: false,
      help: "The whole print again, under the first, in the second ink and off by a few pixels." },
    { id: "misx", type: "range", label: "shift", unit: "px", axis: "x", pair: "misy", min: -30, max: 30, step: 1, def: -7, when: (s) => s.mis },
    { id: "misy", type: "range", label: "shift y", unit: "px", axis: "y", pair: "misx", min: -30, max: 30, step: 1, def: 5, when: (s) => s.mis },
  ] },
  { id: "lettrage", label: "Text", fields: [
    { id: "tmode", type: "select", label: "mode", def: "none", options: [{ v: "none", label: "none" }, { v: "cut", label: "cut" }],
      help: "Cut lays the word over the plate in the house face. Printing it through the press waits for the outlines of Alessandro's faces." },
    { id: "text", type: "text", label: "word", def: "MOONLIGHT TIME EXCHANGE", when: (s) => s.tmode !== "none" },
    { id: "tface", type: "select", label: "face", def: "display", when: (s) => s.tmode !== "none",
      options: [{ v: "display", label: "Moonlight Display" }, { v: "text", label: "Moonlight Text" }] },
    { id: "tcap", type: "range", label: "font size", unit: "px", min: 8, max: 400, step: 1, def: 48, when: (s) => s.tmode !== "none" },
    { id: "tx", type: "range", label: "position", unit: "px", axis: "x", pair: "ty", box: "word",
      min: -400, max: 1900, step: 1, def: 40, when: (s) => s.tmode !== "none" },
    { id: "ty", type: "range", label: "y", unit: "px", axis: "y", pair: "tx", min: -400, max: 1900, step: 1, def: 560, when: (s) => s.tmode !== "none" },
    { id: "tink", type: "ink", label: "text ink", def: "same", options: ["same"].concat(INKS), when: (s) => s.tmode !== "none" },
    { id: "tweight", type: "range", label: "weight", min: 300, max: 900, step: 100, def: 700, when: (s) => s.tmode !== "none" },
    { id: "ttrack", type: "range", label: "letter spacing", min: -0.05, max: 0.4, step: 0.01, def: 0.04, when: (s) => s.tmode !== "none" },
    { id: "twidth", type: "range", label: "width", unit: "%", min: 62, max: 125, step: 1, def: 100, when: (s) => s.tmode !== "none" },
  ] },
];
for (const g of PARAMS) for (const f of g.fields) if (f.type === "ink" && !f.options) f.options = INKS.slice();

/* the page still speaks of a body: here it is always the reference */
const DEFAULTS = (() => {
  const d = { name: "untitled", num: 32, sym: "image", imgCrop: false, trimMarks: false };
  for (const g of PARAMS) for (const f of g.fields) d[f.id] = f.def;
  return d;
})();
const FIELDS = (() => { const m = {}; for (const g of PARAMS) for (const f of g.fields) m[f.id] = f; return m; })();
const visible = (f, s) => !f.when || f.when(s);
const sheetOf = (s) => {
  const p = SHEETS.find((x) => x.id === s.format) || SHEETS[0];
  return p.id === "libre" ? { w: s.w, h: s.h } : { w: p.w, h: p.h };
};

/* ---- a body that is not ours ------------------------------------------- */
let LOADED = null;
const useImage = (img) => { LOADED = img && img.px ? img : null; return LOADED; };
const theImage = () => LOADED;

/* ---- the reference, as a field of ink -----------------------------------
   Every pixel answers how much ink it would hold (its darkness through the
   lights, darks and midtones), the answers are softened by two passes of a
   box blur, and the sheet asks the result with a bilinear read. */
const TABLES = new Map();
function inkTable(img, s) {
  const key = [s.imgLo, s.imgHi, s.imgGamma, s.imgInvert, s.smooth, s.local].join("|");
  let per = TABLES.get(img);
  if (!per) { per = new Map(); TABLES.set(img, per); }
  if (per.has(key)) return per.get(key);
  const W = img.w, H = img.h, px = img.px, t = new Float32Array(W * H);
  const span = Math.max(1e-6, s.imgHi - s.imgLo);
  const lum = (i) => {
    const a = px[i * 4 + 3] / 255;
    return ((0.2126 * px[i * 4] + 0.7152 * px[i * 4 + 1] + 0.0722 * px[i * 4 + 2]) / 255) * a + (1 - a);
  };
  /* the figure is whatever is not the ground, and the ground is what runs
     round the edge: a statue photographed on white is printed from its
     darks, an icon on black from its lights. Negative prints the ground. */
  let edge = 0, ne = 0;
  for (let x = 0; x < W; x++) { edge += lum(x) + lum((H - 1) * W + x); ne += 2; }
  for (let y = 0; y < H; y++) { edge += lum(y * W) + lum(y * W + W - 1); ne += 2; }
  const darkGround = edge / ne < 0.5;
  for (let i = 0; i < W * H; i++) {
    const l = lum(i), far = darkGround ? l : 1 - l;
    let v = Math.max(0, Math.min(1, (far - s.imgLo) / span));
    if (s.imgGamma !== 1) v = Math.pow(v, s.imgGamma);
    t[i] = s.imgInvert ? 1 - v : v;
  }
  /* local contrast: each point measured against its neighbourhood rather
     than against the whole picture, so a photograph lit unevenly still cuts
     into a figure, the way a photocopier set to text makes one */
  if (s.local > 0) {
    const big = Float32Array.from(t), R = Math.max(2, Math.round(Math.max(W, H) / 14));
    for (let pass = 0; pass < 2; pass++) { blurRows(big, W, H, R); blurCols(big, W, H, R); }
    for (let i = 0; i < W * H; i++) {
      const hp = Math.max(0, Math.min(1, (t[i] - big[i]) * 2.2 + 0.5));
      t[i] = t[i] * (1 - s.local) + hp * s.local;
    }
  }
  const r = Math.round(s.smooth);
  if (r > 0) for (let pass = 0; pass < 2; pass++) { blurRows(t, W, H, r); blurCols(t, W, H, r); }
  per.set(key, t);
  return t;
}
function blurRows(t, W, H, r) {
  const row = new Float32Array(W);
  for (let y = 0; y < H; y++) {
    let acc = 0;
    for (let x = -r; x <= r; x++) acc += t[y * W + Math.min(W - 1, Math.max(0, x))];
    for (let x = 0; x < W; x++) {
      row[x] = acc / (2 * r + 1);
      acc += t[y * W + Math.min(W - 1, x + r + 1)] - t[y * W + Math.max(0, x - r)];
    }
    t.set(row, y * W);
  }
}
function blurCols(t, W, H, r) {
  const col = new Float32Array(H);
  for (let x = 0; x < W; x++) {
    let acc = 0;
    for (let y = -r; y <= r; y++) acc += t[Math.min(H - 1, Math.max(0, y)) * W + x];
    for (let y = 0; y < H; y++) {
      col[y] = acc / (2 * r + 1);
      acc += t[Math.min(H - 1, y + r + 1) * W + x] - t[Math.max(0, y - r) * W + x];
    }
    for (let y = 0; y < H; y++) t[y * W + x] = col[y];
  }
}
/* the reader: sheet coordinates → 0..1 of ink; nothing outside the picture */
function reader(img, s) {
  const t = inkTable(img, s), W = img.w, H = img.h;
  const k = Math.min(s.size / W, s.size / H);
  const ox = s.px + (s.size - W * k) / 2, oy = s.py + (s.size - H * k) / 2;
  const read = (x, y) => {
    const u = (x - ox) / k - 0.5, v = (y - oy) / k - 0.5;
    if (u < 0 || v < 0 || u > W - 1 || v > H - 1) return 0;
    const i = Math.floor(u), j = Math.floor(v), fx = u - i, fy = v - j;
    const i1 = Math.min(W - 1, i + 1), j1 = Math.min(H - 1, j + 1);
    const a = t[j * W + i], b = t[j * W + i1], c = t[j1 * W + i], d = t[j1 * W + i1];
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy;
  };
  read.box = { x: q4(ox), y: q4(oy), w: q4(W * k), h: q4(H * k) };
  return read;
}

/* ---- the document: a grid, and which cells are the time ------------------ */
function docCells(s, W, H) {
  const m = s.margin, x0 = m, y0 = m, w = W - 2 * m, h = H - 2 * m;
  const cells = [];
  const grid = (cols, rows, on) => {
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      cells.push({ x: x0 + (i * w) / cols, y: y0 + (j * h) / rows, w: w / cols, h: h / rows, on: on(i, j) });
    }
  };
  switch (s.doc) {
    case "calendario": grid(5, 6, (i) => i !== (((s.rest | 0) % 5) + 5) % 5); break;
    case "cartellino": {
      let r = ((s.seed | 0) * 7919 + 1) % 2147483647 || 1;
      const order = [];
      for (let i = 0; i < 28; i++) order.push(i);
      for (let i = 27; i > 0; i--) { r = (r * 16807) % 2147483647; const j = r % (i + 1); [order[i], order[j]] = [order[j], order[i]]; }
      const punched = new Set(order.slice(0, Math.max(0, Math.min(28, s.worked | 0))));
      grid(4, 7, (i, j) => punched.has(j * 4 + i));
      break;
    }
    case "decimale": {
      /* ten hours across; the hour in progress is printed as far as it has run */
      for (let i = 0; i < 10; i++) {
        const run = Math.max(0, Math.min(1, s.dhour - i));
        cells.push({ x: x0 + (i * w) / 10, y: y0, w: w / 10, h, on: run >= 1, run });
      }
      break;
    }
    case "otto": grid(1, 3, (i, j) => j === (((s.share | 0) % 3) + 3) % 3); break;
    case "registro": {
      const cols = [0, 0.16, 0.8, 1];
      for (let j = 0; j < s.rows; j++) for (let c = 0; c < 3; c++) {
        cells.push({ x: x0 + cols[c] * w, y: y0 + (j * h) / s.rows, w: (cols[c + 1] - cols[c]) * w, h: h / s.rows, on: c === 1 });
      }
      break;
    }
    default: break;
  }
  for (const c of cells) { c.x = q4(c.x); c.y = q4(c.y); c.w = q4(c.w); c.h = q4(c.h); }
  return cells;
}
/* 1 inside the part of a cell that is the time (want) or is not (!want);
   the gutter belongs to neither. A cell's share is 1 or 0, or, for the hour
   of the decimal day still running, the fraction that has run. */
function cellMask(cells, g, want) {
  const parts = [];
  for (const c of cells) {
    const f = c.run !== undefined ? c.run : c.on ? 1 : 0;
    const x0 = want ? c.x + g / 2 : c.x + c.w * f + (f > 0 ? g / 2 : g / 2);
    const x1 = want ? c.x + c.w * f - g / 2 : c.x + c.w - g / 2;
    if (x1 > x0) parts.push([x0, c.y + g / 2, x1, c.y + c.h - g / 2]);
  }
  return (x, y) => {
    for (const p of parts) if (x > p[0] && x < p[2] && y > p[1] && y < p[3]) return 1;
    return 0;
  };
}
function docRules(cells, color, w) {
  const out = cells.map((c) => `<rect x="${n(c.x)}" y="${n(c.y)}" width="${n(c.w)}" height="${n(c.h)}"/>`);
  return `<g fill="none" stroke="${color}" stroke-width="${n(w)}">${out.join("")}</g>`;
}

/* ---- one pass of the read picture through the chosen treatment ----------- */
function treat(s, read, color, color2, W, H, mask, hooks) {
  const ink = mask ? (x, y) => read(x, y) * mask(x, y) : read;
  const b = read.box;
  const x = Math.max(0, b.x), y = Math.max(0, b.y);
  const w = Math.min(W, b.x + b.w) - x, h = Math.min(H, b.y + b.h) - y;
  if (w <= 0 || h <= 0) return "";
  const step = Math.max(0.8, Math.min(2.4, Math.max(w, h) / 520));
  switch (s.treat) {
    case "stencil": {
      const cut = (t, c) => TR.cutPath((px, py) => (t - ink(px, py)) * 60, { x, y, w, h, step }, c);
      return (s.tone && color2 ? cut(s.thr * 0.55, color2) : "") + cut(s.thr, color);
    }
    case "contour": {
      const out = [];
      for (let k = 1; k <= s.levels; k++) {
        const t = k / (s.levels + 1);
        const d = TR.trace((px, py) => (t - ink(px, py)) * 60, { x, y, w, h, step });
        if (d) out.push(`<path d="${d}"/>`);
      }
      return out.length ? `<g fill="none" stroke="${color}" stroke-width="${n(s.lw)}" stroke-linejoin="round">${out.join("")}</g>` : "";
    }
    case "engraved": {
      const guides = s.guide === "concentric"
        ? E.concentric(q4(b.x + b.w / 2), q4(b.y + b.h / 2), s.epitch / 2, Math.hypot(w, h) / 2 + s.epitch, s.epitch, { ripple: s.eamp, lobes: 9 })
        : s.guide === "wave" ? E.wave(x, y, w, h, s.epitch, s.eamp, s.epitch * 9, { angle: s.eangle })
        : E.parallel(x, y, w, h, s.epitch, s.eangle);
      return E.engrave({ guides, cover: ink, weight: s.eweight, min: 0.04, color });
    }
    default:
      return halftone({ x, y, w, h, cell: s.pitch, angle: s.angle, spread: s.dspread, grain: s.grain,
        stray: 0.35, seed: s.pseed | 0, color, min: 0.015, cap: true, cover: ink, onBand: hooks ? hooks.band : null });
  }
}

/* ---- the word ---------------------------------------------------------- */
function textBox(text, tx, ty, cap, o) {
  const opt = Object.assign({ track: 0.04, width: 100, face: "display" }, o);
  const adv = (opt.face === "display" ? 0.56 : 0.6) * (opt.width / 100) + opt.track;
  return { w: Math.max(1, String(text).length * cap * adv), h: cap * 0.74 };
}
const stWord = (s, color) => BK.say(s.tx, q4(s.ty + s.tcap * 0.72), s.text, {
  size: s.tcap, color, face: s.tface, weight: s.tweight, track: s.ttrack,
  stretch: s.twidth !== 100 ? s.twidth + "%" : null });

/** state → the layers of the plate. With hooks, the screened pass is handed
    over in strips as it prints; the file is the same either way. */
function compose(state, img, hooks) {
  const s = Object.assign({}, DEFAULTS, state, { sym: "image" });
  const { w: W, h: H } = sheetOf(s);
  if (!img) throw new Error("no image yet");
  const bg = s.bg === "none" ? null : inkOf(s.bg);
  const ink = inkOf(s.ink), ink2 = s.ink2 === "none" ? null : inkOf(s.ink2);
  const read = reader(img, s);
  const layers = [];
  const cells = s.doc !== "none" ? docCells(s, W, H) : [];
  const on = cells.length && s.meet !== "under" ? cellMask(cells, s.gutter, true) : null;
  const off = cells.length && s.meet === "split" ? cellMask(cells, s.gutter, false) : null;
  let watched = -1;
  const watch = () => {
    if (!hooks || s.treat !== "screened") return null;
    watched = layers.length;
    hooks.open(svgOpen(W, H, bg) + layers.join("") + `<g fill="${ink}">`, W, H);
    return hooks;
  };
  if (s.mis && ink2) {
    const sh = Object.assign({}, s, { px: s.px + s.misx, py: s.py + s.misy, tone: false });
    layers.push(treat(sh, reader(img, sh), ink2, null, W, H, on, null));
  }
  if (off && ink2) layers.push(treat(Object.assign({}, s, { tone: false }), read, ink2, null, W, H, off, null));
  layers.push(treat(s, read, ink, ink2, W, H, on, watch()));
  if (cells.length && s.rules) layers.push(docRules(cells, ink2 || ink, s.rw));
  if (s.tmode === "cut") layers.push(stWord(s, inkOf(s.tink === "same" ? s.ink : s.tink)));
  if (hooks && watched >= 0) hooks.close("</g>" + layers.slice(watched + 1).join("") + SVG_CLOSE);
  return { s, W, H, bg, layers };
}

function buildPlate(state, hooks, img) {
  const t0 = Date.now();
  const c = compose(state, img || theImage(), hooks);
  const out = svg(c.W, c.H, c.layers.join(""), c.bg);
  return { svg: out, w: c.W, h: c.H,
    dots: (out.match(/<circle/g) || []).length + (out.match(/<path/g) || []).length,
    kb: Math.round(out.length / 1024), ms: Date.now() - t0 };
}

/** the same state, as a batch plate() returns it */
function fromState(state, img) {
  const c = compose(state, img, null);
  return { bg: c.bg, ink: inkOf(c.s.ink), trim: false, body: c.layers.join("") };
}

/* ---- the same state, as the code a batch script would hold -------------- */
function emitPlate(state) {
  const s = Object.assign({}, DEFAULTS, state);
  const { w: W, h: H } = sheetOf(s);
  const diff = {};
  for (const g of PARAMS) for (const f of g.fields) {
    if (f.type === "image" || !visible(f, s)) continue;
    if (s[f.id] !== f.def) diff[f.id] = s[f.id];
  }
  if (s.seed !== DEFAULTS.seed) diff.seed = s.seed;
  const body = JSON.stringify(diff, null, 1).replace(/\n\s*/g, " ").replace(/"(\w+)":/g, "$1:");
  const name = `${String(s.num).padStart(2, "0")}-${s.name}`;
  const r = refOf(s.imgRef), L = [];
  if (r) {
    L.push(`/* ${r.title}: ${r.licence}${r.artist ? ", " + r.artist : ""}${r.public ? "" : " · not for public work"}`);
    L.push(`   ${r.page} */`);
    L.push(`const IMG = readPNG(path.join(__dirname, "..", "refs", ${JSON.stringify(r.slug + ".png")}));`);
  } else {
    L.push(`/* the image is not in this file: put ${s.imgName} beside the script, as a PNG */`);
    L.push(`const IMG = readPNG(path.join(__dirname, ${JSON.stringify(String(s.imgName).replace(/\.\w+$/, ".png"))}));`);
  }
  L.push(`plate("${name}", ${W}, ${H}, () => fromState(${body}, IMG));`);
  return "/* from _studio.js: fromState · from _raster.js: readPNG */\n" + L.join("\n");
}

/* ---- the same plate, cheap enough to look at ---------------------------- */
const DOT = /<circle cx="(-?[\d.]+)" cy="(-?[\d.]+)" r="([\d.]+)"\/>/g;
function compactDots(svgText, prec) {
  const q = (v) => Number(v.toFixed(prec === undefined ? 1 : prec));
  return svgText.replace(/<g fill="([^"]+)">((?:<circle [^>]*\/>)+)<\/g>/g, (m, fill, body) => {
    let d = "";
    body.replace(DOT, (mm, x, y, r) => {
      const R = q(+r), D = q(R * 2);
      d += `M${q(+x - R)} ${q(+y)}a${R} ${R} 0 1 0 ${D} 0a${R} ${R} 0 1 0 ${-D} 0`;
      return "";
    });
    return `<path fill="${fill}" d="${d}"/>`;
  });
}

/* ---- a pull at random --------------------------------------------------- */
function rollState(seed) {
  const r = rng(seed || Math.floor(Math.random() * 99999) + 1);
  const pick = (a) => a[Math.floor(r() * a.length) % a.length];
  const fmt = pick(SHEETS.filter((f) => f.id !== "libre" && f.roll !== false));
  const ref = pick(REFS.filter((x) => !x.care || x.care.indexOf("living") < 0));
  const bg = pick(["night", "night", "night", "moon", "moon", "red"]);
  const ink = bg === "night" ? pick(["moon", "moon", "silver"]) : bg === "red" ? pick(["night", "moon"]) : pick(["toner", "toner", "red"]);
  const size = Math.round(Math.max(fmt.w, fmt.h) * (0.9 + r() * 0.5));
  return Object.assign({}, DEFAULTS, {
    format: fmt.id, bg, ink, ink2: bg === "red" ? "night" : pick(["red", "red", "acid", "silver"]),
    imgRef: ref.slug, imgName: ref.slug + ".png", imgInvert: r() > 0.85,
    size, px: Math.round((fmt.w - size) / 2 + (r() - 0.5) * size * 0.3), py: Math.round((fmt.h - size) / 2 + (r() - 0.5) * size * 0.3),
    imgLo: Number((0.1 + r() * 0.2).toFixed(2)), imgHi: Number((0.6 + r() * 0.3).toFixed(2)),
    smooth: pick([1, 1.5, 2, 3, 5]), local: pick([0, 0, 0.5, 0.7, 0.9]),
    treat: pick(["stencil", "stencil", "contour", "engraved", "screened"]),
    thr: Number((0.3 + r() * 0.35).toFixed(2)), tone: r() > 0.5,
    levels: 6 + Math.floor(r() * 18), lw: Number((0.6 + r() * 1.4).toFixed(1)),
    guide: pick(["parallel", "wave", "concentric"]), epitch: Number((3 + r() * 4).toFixed(1)),
    eweight: Number((2.4 + r() * 3).toFixed(1)), eangle: Math.round(r() * 180), eamp: Math.round(r() * 6),
    pitch: Number((3.6 + r() * 4).toFixed(1)), angle: pick([15, 75, 45]), dspread: Number((0.48 + r() * 0.2).toFixed(2)),
    pseed: Math.floor(r() * 60) + 3,
    doc: pick(["none", "calendario", "calendario", "cartellino", "decimale", "otto", "registro"]),
    meet: pick(["inside", "inside", "split", "under"]), rest: Math.floor(r() * 5), worked: Math.floor(r() * 29),
    dhour: Number((r() * 10).toFixed(2)), share: Math.floor(r() * 3), rows: 8 + Math.floor(r() * 16),
    margin: pick([0, 24, 36, 60]), gutter: pick([0, 2, 4, 8, 14]), rules: r() > 0.6, seed: Math.floor(r() * 900) + 3,
    mis: r() > 0.75,
  });
}

const text = { textBox };
module.exports = { PARAMS, FIELDS, DEFAULTS, SHEETS, INKS, INK, REFS, DOCS, inkOf, isInk, refOf,
  compactDots, buildPlate, fromState, emitPlate, rollState, sheetOf, visible, useImage, theImage, text,
  SOURCE: {}, stMetrics: (W, H) => ({ cx: W / 2, cy: H / 2 }) };
