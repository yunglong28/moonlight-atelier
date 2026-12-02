/* MOONLIGHT ATELIER — the vocabulary, declared once.
 *
 * The batch scripts only ever do four things: choose a body, do something to
 * it, put it through a press, and set the furniture around it. This file says
 * that out loud, for the moon and for the times NUOVE REF brought in.
 *
 *   PARAMS      every control, and nothing else
 *   buildPlate  a state → an SVG
 *   fromState   the same state → { bg, ink, trim, body }, the shape a batch
 *               script's plate() returns — so a plate pulled in the atelier is
 *               pasted into the next mk*.js and prints the same file
 *   emitPlate   the same state → that plate() block, as text
 *
 * Three presses: screened (the copier), flat (the field traced to an outline
 * and cut solid) and engraved (the graver: the same question answered by the
 * width of a line).
 *
 * No fs, no DOM — node requires it, mkbundle.js ships it to the browser.
 */
const M = require("./_core.js");
const Y = require("./_field.js");
const B = require("./_bodies.js");
const K = require("./_marks.js");
const FG = require("./_figures.js");
const E = require("./_engrave.js");
const RA = require("./_raster.js");
const { edition } = require("./_editions.js");
const { atlasParts } = require("./_layers.js");
const { stencil } = require("./_stencil.js");
const TR = require("./_trace.js");
const BK = require("./_bank.js");
const { REFS } = require("./_refs.js");
const { reg: stReg } = require("./_furniture.js");
const { INK, n, rng, swipe, trim, svg, svgOpen, SVG_CLOSE, G } = M;
const { screen, sDisc, sUnion, sSub, sShift, sGrow, sWobble, sShade, sCraters, sTide } = Y;
const { screenImage, imageCover, bbox } = RA;

const q4 = (v) => Number(v.toFixed(4));

/* ---- the formats ------------------------------------------------------- */
const SHEETS = [
  { id: "carre", label: "square 640", w: 640, h: 640 },
  { id: "carre760", label: "square 760", w: 760, h: 760 },
  { id: "affiche", label: "poster 820×1140", w: 820, h: 1140 },
  { id: "paysage", label: "landscape 900×640", w: 900, h: 640 },
  /* the note: the proportion of plates 07–12 */
  { id: "note", label: "note 1400×640", w: 1400, h: 640, roll: false },
  /* the receipt: 80 mm thermal paper is 576 dots across */
  { id: "ticket", label: "receipt 576×900", w: 576, h: 900 },
  { id: "cadre", label: "slide 1920×1080", w: 1920, h: 1080, roll: false },
  { id: "bande", label: "strip 1020×300", w: 1020, h: 300 },
  { id: "sceau", label: "seal 560×560", w: 560, h: 560 },
  { id: "libre", label: "custom", w: 0, h: 0 },
];
const INKS = ["night", "moon", "toner", "red", "acid", "silver", "grey"];
const HEXINK = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
const isInk = (v) => typeof v === "string" && HEXINK.test(v);
const inkOf = (v) => INK[v] || (isInk(v) ? v.toLowerCase() : INK.toner);
const wordInk = (s) => (s.tink === "same" ? s.ink : s.tink);

/* ---- the bodies -------------------------------------------------------- */
const BODIES = [
  ["figura", "mark · figura"], ["sigla", "mark · sigla"], ["segno", "mark · segno"], ["eclissi", "mark · eclipse"],
  ["luna", "moon · phase"], ["saldo", "moon · balance"], ["mese", "moon · the month"], ["orbita", "moon · orbit"],
  ["clessidra", "time · hourglass"], ["quadrante", "time · dial"],
  ["decimale", "ref · decimal dial, 1798"], ["cinque", "ref · five-day week, 1929"],
  ["otto", "ref · eight hours, 1912"], ["ecate", "ref · Hecate's three moons"], ["aion", "ref · Aion's hoop"],
  ["marea", "ref · tide clock"], ["astrolabio", "ref · astrolabe"], ["cartellino", "ref · time card"],
  ["none", "none"], ["image", "image"],
];
/* where each body came from, so the panel can say it */
const SOURCE = {
  decimale: "french-decimal-clock", cinque: "soviet-calendar", otto: "eight-hour-day", ecate: "hecate",
  aion: "aion", marea: "tide-clock", astrolabio: "astrolabe", cartellino: "punch-clock", figura: "clepsydra",
};
const LIT = ["luna", "ecate", "aion"];

/* ---- every control, in the order a plate is built ---------------------- */
const is = (k, ...v) => (s) => v.indexOf(s[k]) >= 0;
const isImage = (s) => s.sym === "image";
const notImage = (s) => s.sym !== "image";
const noBody = (s) => s.sym === "none";
const screened = (s) => s.sym === "image" || s.mode === "ecran";
const engraved = (s) => s.mode === "inciso";
const fielded = (s) => s.sym !== "image" && s.mode !== "plein";
const REFOPTS = [{ v: "", label: "your own file" }].concat(REFS.map((r) => ({
  v: r.slug, label: `${r.family} · ${r.title.length > 38 ? r.title.slice(0, 36) + "…" : r.title}` })));

const PARAMS = [
  { id: "sheet", label: "Sheet", fields: [
    { id:"edition", type:"select", label:"issued document", def:"none",options:[
      {v:"none",label:"Unprinted sheet"},{v:"notice",label:"Public notice"},{v:"bulletin",label:"Night Shift bulletin"},
      {v:"counterfoil",label:"Member counterfoil"}] },
    { id:"office", type:"text", label:"issuing office", def:"Berlin",when:s=>s.edition!=="none" },
    { id:"editionNo", type:"text", label:"issue or record no.", def:"01",when:s=>s.edition!=="none" },
    { id:"service", type:"text", label:"work or request", def:"Exhibition installation",when:s=>s.edition!=="none" },
    { id: "format", type: "select", label: "format", def: "carre",
      help: "Sizes taken from the plates: the note of 07–12, the 80 mm receipt, the slide. Custom frees the two sliders below.",
      options: SHEETS.map((f) => ({ v: f.id, label: f.label })) },
    { id: "w", type: "range", label: "width", unit: "px", min: 240, max: 1920, step: 1, def: 640, when: is("format", "libre") },
    { id: "h", type: "range", label: "height", unit: "px", min: 200, max: 1920, step: 1, def: 640, when: is("format", "libre") },
    { id: "bg", type: "ink", label: "ground", def: "night",
      help: "The stock. Night is the house ground: ink becomes the light knocked out of it. Moon is the paper by day. None leaves it transparent.",
      options: INKS.concat(["none"]) },
    { id: "trimMarks", type: "bool", label: "trim marks", def: true,
      help: "Crop crosses in the four corners, the way a press hands a sheet over." },
  ] },
  { id: "image", label: "Image", when: isImage, fields: [
    { id: "imgProcess", type: "select", label: "image process", def: "screen",
      options: [{v:"screen",label:"Halftone"},{v:"stencil",label:"Split stencil"}] },
    { id: "cutLevel", type: "range", label: "shadow cut", min:1,max:254,step:1,def:125,when:is("imgProcess","stencil") },
    { id: "cutSlip", type: "range", label: "registration shift", min:-12,max:12,step:1,def:3,when:is("imgProcess","stencil") },
    { id: "cutInk", type:"ink", label:"midtones",def:"red",options:INKS,when:is("imgProcess","stencil") },
    { id: "imgRef", type: "ref", label: "reference", def: "clepsydra", options: REFOPTS,
      help: "The library is NUOVE REF: thirty images of other times from Wikimedia Commons, each with its licence. Only public domain and CC0 go into public work; the rest are for research. Or drop a file of your own anywhere on the sheet." },
    { id: "imgName", type: "image", label: "file", def: "clepsydra.png",
      help: "It is never redrawn: it is only asked how much ink it would hold." },
    { id: "imgCrop", type: "bool", label: "crop to content", def: true,
      help: "Frame what the image actually occupies rather than the empty canvas around it. Only tells them apart where there is transparency." },
    { id: "imgLo", type: "range", label: "lights", min: 0, max: 0.6, step: 0.01, def: 0.12,
      help: "How much ink a place has to hold before it prints at all." },
    { id: "imgHi", type: "range", label: "darks", min: 0.2, max: 1, step: 0.01, def: 0.72,
      help: "The point at which a dot is solid." },
    { id: "imgGamma", type: "range", label: "midtones", min: 0.4, max: 2, step: 0.05, def: 0.95,
      help: "Everything between the two. Under 1 opens them up, over 1 closes them down." },
    { id: "imgSoft", type: "range", label: "softness", min: 0.3, max: 2, step: 0.05, def: 0.8,
      help: "How much of the image one dot reads." },
    { id: "imgMin", type: "range", label: "min dot", min: 0.005, max: 0.2, step: 0.005, def: 0.015,
      help: "The coverage a dot has to reach to be printed at all. Raise it to clear loose dots off the ground." },
    { id: "imgInvert", type: "bool", label: "negative", def: false,
      help: "Read the other way round: the light holds the ink. On a night ground this is how a photograph is knocked out." },
  ] },
  { id: "corps", label: "Body",
    alt: (s) => (s.sym === "image" ? { label: "Placement" } : null),
    fields: [
    { id: "sym", type: "select", label: "body", def: "figura", when: notImage,
      options: BODIES.map(([v, label]) => ({ v, label })),
      help: "Every body is a distance field: it answers how far outside you are, so anything can be cut into anything. The marks are the family with no head. The ref bodies are the working parts of the NUOVE REF images — their count, their division, their pointer — never their faces." },
    { id: "size", type: "range", label: "size", unit: "px", min: 60, max: 1920, step: 1, def: 440,
      when: (s) => !noBody(s),
      help: "The body's box. Push it past the sheet to make it bleed." },
    { id: "px", type: "range", label: "position", unit: "px", axis: "x", pair: "py", box: "body",
      min: -900, max: 1900, step: 1, def: 100, when: (s) => !noBody(s),
      help: "The top-left corner of the body's box. Drag the box on the sheet, type, or align." },
    { id: "py", type: "range", label: "y", unit: "px", axis: "y", pair: "px",
      min: -900, max: 1900, step: 1, def: 100, when: (s) => !noBody(s) },
    { id: "t", type: "range", label: "hour run", min: 0, max: 1, step: 0.01, def: 0.36, when: is("sym", "figura"),
      help: "How much of the hour has passed from the upper moon into the lower. The light is always one moon." },
    { id: "lit", type: "range", label: "lit", min: 0, max: 1, step: 0.01, def: 0.3, when: (s) => LIT.indexOf(s.sym) >= 0,
      help: "The lit fraction: the area of the moon that is light. 0.5 is a quarter moon." },
    { id: "side", type: "select", label: "side", def: "1", when: is("sym", "luna"),
      options: [{ v: "1", label: "waxing (lit on the right)" }, { v: "-1", label: "waning (lit on the left)" }],
      help: "Which side the light comes from." },
    { id: "hours", type: "range", label: "balance", unit: "h", min: -40, max: 40, step: 0.5, def: 3, when: is("sym", "saldo"),
      help: "A member's balance. Zero is a half moon; credit fills it, debt empties it. The ledger is zero-sum, so the light of every member added together is always the same." },
    { id: "cap", type: "range", label: "limit", unit: "h", min: 1, max: 40, step: 1, def: 8, when: is("sym", "saldo"),
      help: "The balance at which the moon is full — the credit limit, as light." },
    { id: "otilt", type: "range", label: "tilt", unit: "°", min: -90, max: 90, step: 1, def: -18, when: is("sym", "orbita") },
    { id: "ot", type: "range", label: "where", min: 0, max: 1, step: 0.01, def: 0.2, when: is("sym", "orbita"),
      help: "Where on the orbit the moon is." },
    { id: "sand", type: "range", label: "sand run", min: 0, max: 1, step: 0.01, def: 0.4, when: is("sym", "clessidra") },
    { id: "hour", type: "range", label: "hour", min: 0, max: 12, step: 0.05, def: 10.2, when: is("sym", "quadrante") },
    { id: "minute", type: "range", label: "minute", min: 0, max: 60, step: 1, def: 7, when: is("sym", "quadrante") },
    { id: "drift", type: "range", label: "drift", min: 0, max: 1, step: 0.01, def: 0, when: is("sym", "quadrante"),
      help: "Moves the pivot off the centre: a clock that has come loose." },
    { id: "scatter", type: "range", label: "scatter", min: 0, max: 1, step: 0.01, def: 0, when: is("sym", "quadrante"),
      help: "Lets the hour marks go." },
    { id: "dhour", type: "range", label: "decimal hour", min: 0, max: 10, step: 0.05, def: 3.3, when: is("sym", "decimale"),
      help: "Destigny's dial, 1798–1805: ten hours to the day, a hundred minutes to the hour. The hand reads a time the week never had." },
    { id: "rest", type: "range", label: "rest day", min: 0, max: 4, step: 1, def: 2, when: is("sym", "cinque"),
      help: "The nepreryvka, 1929–30: five days, each worker resting on a different one, so the plant never stops. The rest day is the open sector." },
    { id: "share", type: "range", label: "our eight", min: 0, max: 2, step: 1, def: 2, when: is("sym", "otto"),
      help: "IWW, 1912: eight hours work, eight hours rest, eight hours for what we will. The open third is the one the time bank lives in." },
    { id: "sign", type: "range", label: "sign", min: 0, max: 11, step: 1, def: 3, when: is("sym", "aion"),
      help: "Aion's hoop: the zodiac as twelve sectors, and the moon inside at one of them." },
    { id: "phase", type: "range", label: "tide", min: 0, max: 1, step: 0.01, def: 0.3, when: is("sym", "marea"),
      help: "The tide clock reads the moon's water: 0 low, 0.5 high, on a day of 24 hours 50 minutes." },
    { id: "turn", type: "range", label: "rete", min: 0, max: 1, step: 0.01, def: 0.12, when: is("sym", "astrolabio"),
      help: "The astrolabe's rete turned against the mater: the sky set to an hour." },
    { id: "worked", type: "range", label: "punched", min: 0, max: 28, step: 1, def: 17, when: is("sym", "cartellino"),
      help: "A week on the punch clock: seven days, four punches. The stamped slots are the hours sold; the empty frames are the ones kept." },
    { id: "seed", type: "seed", label: "body seed", def: 7, when: (s) => notImage(s) && !noBody(s),
      help: "Which particular card, dial, sky and craters. Same seed, same body." },
  ] },
  { id: "appetit", label: "Night", when: (s) => s.sym !== "image" && (!noBody(s)), fields: [
    { id: "grow", type: "range", label: "weight", unit: "px", min: -34, max: 44, step: 1, def: 0,
      help: "Spread and choke: right fattens the whole form, left eats it back." },
    { id: "shade", type: "bool", label: "terminator", def: false,
      help: "Lays a phase across the body: only the side a moon would show is printed. A week, a dial, a time card waxes and wanes." },
    { id: "shLit", type: "range", label: "lit", min: 0, max: 1, step: 0.01, def: 0.62, when: (s) => s.shade },
    { id: "shSide", type: "select", label: "light from", def: "1", when: (s) => s.shade,
      options: [{ v: "1", label: "the right (waxing)" }, { v: "-1", label: "the left (waning)" }] },
    { id: "craters", type: "range", label: "craters", min: 0, max: 40, step: 1, def: 0,
      help: "Discs taken out of the surface, placed by the body seed." },
    { id: "crSize", type: "range", label: "crater size", unit: "px", min: 4, max: 120, step: 1, def: 26, when: (s) => s.craters > 0 },
    { id: "tide", type: "bool", label: "tide", def: false,
      help: "A water line across the body; under it, nothing prints." },
    { id: "tLevel", type: "range", label: "water", min: 0, max: 1, step: 0.01, def: 0.7, when: (s) => s.tide,
      help: "0 drowns the body, 1 leaves it dry." },
    { id: "tAmp", type: "range", label: "swell", unit: "px", min: 0, max: 60, step: 1, def: 12, when: (s) => s.tide },
    { id: "wobAmp", type: "range", label: "unsteady", unit: "px", min: 0, max: 22, step: 0.5, def: 0,
      help: "Pushes the edge around with noise, so nothing is machine-true." },
    { id: "wobScale", type: "range", label: "unsteady scale", unit: "px", min: 8, max: 130, step: 1, def: 46, when: (s) => s.wobAmp > 0 },
    { id: "occ", type: "bool", label: "eclipse", def: false,
      help: "Another body passes in front. Borrowed light, taken back." },
    { id: "occX", type: "range", label: "eclipse at", unit: "px", axis: "x", pair: "occY",
      min: -500, max: 500, step: 1, def: 90, when: (s) => s.occ,
      help: "Where the eclipsing body sits, from the middle of the body it covers." },
    { id: "occY", type: "range", label: "eclipse y", unit: "px", axis: "y", pair: "occX",
      min: -500, max: 500, step: 1, def: -60, when: (s) => s.occ },
    { id: "occR", type: "range", label: "eclipse radius", unit: "px", min: 20, max: 520, step: 1, def: 150, when: (s) => s.occ },
  ] },
  { id: "presse", label: "Print", fields: [
    { id: "mode", type: "select", label: "press", def: "ecran", when: notImage,
      options: [{ v: "ecran", label: "screened" }, { v: "plein", label: "flat" }, { v: "inciso", label: "engraved" }],
      help: "Screened: how much ink a point would hold becomes a dot of that size. Flat: the field is traced to its outline and cut in one colour. Engraved: the same question answered by the width of a line, the way notes were pulled." },
    { id: "ink", type: "ink", label: "ink", def: "moon",
      help: "The colour of this pass." },
    { id: "pitch", type: "range", label: "dot spacing", unit: "px", min: 1.6, max: 13, step: 0.1, def: 4.4, when: screened,
      help: "Photocopy 4.4–7, device 3.2–4.4, riso 7–13. Halving it quadruples the dots." },
    { id: "angle", type: "range", label: "screen angle", unit: "°", min: 0, max: 90, step: 1, def: 15, when: screened,
      help: "Toner at 15°, the second plate at 75°: sixty degrees apart, no moiré." },
    { id: "dspread", type: "range", label: "dot size", min: 0.3, max: 0.82, step: 0.01, def: 0.54, when: screened,
      help: "Above 0.6 neighbouring dots touch and the form floods: over-inked." },
    { id: "falloff", type: "range", label: "fringe", unit: "px", min: 1, max: 60, step: 0.5, def: 6,
      when: (s) => fielded(s),
      help: "How far outside the form the ink keeps printing, thinning as it goes." },
    { id: "grain", type: "range", label: "grain", min: 0, max: 0.5, step: 0.01, def: 0.18, when: screened,
      help: "Dirt on the glass." },
    { id: "gclean", type: "bool", label: "grain on ink only", def: false, when: screened },
    { id: "pseed", type: "seed", label: "print seed", def: 5, when: screened,
      help: "Which run through the copier. Same number, same sheet." },
    { id: "guide", type: "select", label: "lines", def: "parallel", when: engraved,
      options: [{ v: "parallel", label: "parallel" }, { v: "wave", label: "wave (security ground)" }, { v: "concentric", label: "concentric" }],
      help: "What the graver follows. Concentric rings are centred on the body." },
    { id: "epitch", type: "range", label: "line spacing", unit: "px", min: 1.6, max: 16, step: 0.1, def: 4.6, when: engraved },
    { id: "eweight", type: "range", label: "line weight", unit: "px", min: 0.4, max: 12, step: 0.1, def: 3.6, when: engraved,
      help: "The widest a line gets where the ink is full." },
    { id: "eangle", type: "range", label: "line angle", unit: "°", min: 0, max: 180, step: 1, def: 30, when: (s) => engraved(s) && s.guide !== "concentric" },
    { id: "eamp", type: "range", label: "swell", unit: "px", min: 0, max: 20, step: 0.5, def: 3, when: (s) => engraved(s) && s.guide !== "parallel" },
    { id: "plate2", type: "select", label: "second plate", def: "aucune", options: [
      { v: "aucune", label: "none" },
      { v: "registre", label: "out of register" },
      { v: "grossi", label: "spread underneath" },
      { v: "separation", label: "separation", when: isImage } ],
      help: "A second colour under the first: the same form moved, the form let out as a rim, or — for a photograph — the whole picture under, with the top plate keeping only the shadows." },
    { id: "p2ink", type: "ink", label: "second ink", def: "red", when: (s) => s.plate2 !== "aucune",
      options: INKS.concat(["none"]) },
    { id: "p2dx", type: "range", label: "shift", unit: "px", axis: "x", pair: "p2dy",
      min: -30, max: 30, step: 1, def: -8, when: is("plate2", "registre") },
    { id: "p2dy", type: "range", label: "shift y", unit: "px", axis: "y", pair: "p2dx",
      min: -30, max: 30, step: 1, def: 6, when: is("plate2", "registre") },
    { id: "p2from", type: "range", label: "shadows from", min: 0.15, max: 0.85, step: 0.05, def: 0.45,
      when: (s) => s.plate2 === "separation" && isImage(s) },
    { id: "p2grow", type: "range", label: "spread by", unit: "px", min: 2, max: 30, step: 1, def: 9, when: is("plate2", "grossi") },
  ] },
  { id: "lettrage", label: "Text", fields: [
    { id: "tmode", type: "select", label: "mode", def: "none", options: [
      { v: "none", label: "none" }, { v: "cut", label: "cut" } ],
      help: "Cut lays the word over the plate in the house face. Printing a word through the press needs the outlines of the face: it comes with the Moonlight fonts." },
    { id: "text", type: "text", label: "word", def: "MOONLIGHT TIME EXCHANGE", when: (s) => s.tmode !== "none" },
    { id: "tface", type: "select", label: "face", def: "display", when: (s) => s.tmode !== "none",
      options: [{ v: "display", label: "Moonlight Display" }, { v: "text", label: "Moonlight Text" }],
      help: "The slot for Alessandro's faces (fonts/). Until they arrive the page falls back to Archivo." },
    { id: "tcap", type: "range", label: "font size", unit: "px", min: 8, max: 400, step: 1, def: 48, when: (s) => s.tmode !== "none" },
    { id: "tx", type: "range", label: "position", unit: "px", axis: "x", pair: "ty", box: "word",
      min: -400, max: 1900, step: 1, def: 40, when: (s) => s.tmode !== "none" },
    { id: "ty", type: "range", label: "y", unit: "px", axis: "y", pair: "tx",
      min: -400, max: 1900, step: 1, def: 560, when: (s) => s.tmode !== "none" },
    { id: "tink", type: "ink", label: "text ink", def: "same", options: ["same"].concat(INKS), when: (s) => s.tmode !== "none" },
    { id: "tweight", type: "range", label: "weight", min: 300, max: 900, step: 100, def: 700, when: (s) => s.tmode !== "none" },
    { id: "ttrack", type: "range", label: "letter spacing", min: -0.05, max: 0.4, step: 0.01, def: 0.04, when: (s) => s.tmode !== "none" },
    { id: "twidth", type: "range", label: "width", unit: "%", min: 62, max: 125, step: 1, def: 100, when: (s) => s.tmode !== "none",
      help: "font-stretch: how condensed. Only a face with a width axis answers it." },
  ] },
  { id: "mobilier", label: "Bank", fields: [
    { id: "fInk", type: "ink", label: "ink", def: "moon", options: INKS.concat(["none"]),
      help: "The ink of everything in this section, the trim marks too. None takes it all off the sheet." },
    { id: "fHours", type: "bool", label: "hour ring", def: false,
      help: "The twenty-four hours round the sheet, the six long." },
    { id: "fMonth", type: "bool", label: "month ring", def: false,
      help: "The lunar month round the sheet: thirty moons, each at its phase, cut flat." },
    { id: "fZodiac", type: "bool", label: "zodiac hoop", def: false,
      help: "The twelve signs as a band of hairlines: the long time round the short." },
    { id: "fStars", type: "range", label: "stars", min: 0, max: 600, step: 10, def: 0,
      help: "A sky placed by the body seed: points, and the brightest crossed." },
    { id: "fPhases", type: "bool", label: "eight phases", def: false,
      help: "The lunation in a row along the foot of the sheet, cut flat." },
    { id: "fLedger", type: "bool", label: "passbook rules", def: false,
      help: "The ruled page a balance is written on: a margin, a column, the lines." },
    { id: "fFrame", type: "bool", label: "security frame", def: false,
      help: "The note's border: two rules and a band of engraved waves between them." },
    { id: "fSwipe", type: "bool", label: "marker swipe", def: false,
      help: "One pull of a marker across the sheet. Acid is a marker, never a screen." },
    { id: "fSwipeInk", type: "ink", label: "marker ink", def: "acid", when: (s) => s.fSwipe },
    { id: "fReg", type: "bool", label: "register marks", def: false },
  ] },
];
for (const g of PARAMS) for (const f of g.fields) if (f.type === "ink" && !f.options) f.options = INKS.slice();

const DEFAULTS = (() => {
  const d = { name: "untitled", num: 32 };
  for (const g of PARAMS) for (const f of g.fields) d[f.id] = f.def;
  return d;
})();
const FIELDS = (() => { const m = {}; for (const g of PARAMS) for (const f of g.fields) m[f.id] = f; return m; })();
const visible = (f, s) => !f.when || f.when(s);
const sheetOf = (s) => {
  const p = SHEETS.find((x) => x.id === s.format) || SHEETS[0];
  return p.id === "libre" ? { w: s.w, h: s.h } : { w: p.w, h: p.h };
};
const refOf = (slug) => REFS.find((r) => r.slug === slug) || null;

/* ---- the body ---------------------------------------------------------- */
function stBody(s) {
  const size = s.size, cx = q4(s.px + size / 2), cy = q4(s.py + size / 2), R = size * 0.45;
  const rand = rng((s.seed | 0) * 13 + 7);
  let f = null;
  switch (s.sym) {
    case "figura": f = K.clessidra(cx, cy, R, s.t); break;
    case "sigla": f = K.meta(cx, cy, size / 2.3); break;
    case "segno": f = K.segno(cx, cy, R); break;
    case "eclissi": f = K.eclissi(cx, cy, R); break;
    case "luna": f = B.moon(cx, cy, R, s.lit, +s.side); break;
    case "saldo": f = B.moon(cx, cy, R, B.litOf(s.hours, s.cap), 1); break;
    case "mese": f = B.monthRing(cx, cy, R * 0.86, R * 0.085); break;
    case "orbita": {
      const o = B.orbit(cx, cy, R * 0.96, R * 0.42, { rot: (s.otilt * Math.PI) / 180, w: R * 0.035, t: s.ot });
      f = sUnion(o.ring, B.moon(o.at.x, o.at.y, R * 0.16, 0.62, 1), sDisc(cx, cy, R * 0.07));
      break;
    }
    case "clessidra": { const g = B.hourglass(cx, cy, size * 0.62, size * 0.92, { sand: s.sand }); f = sUnion(g.glass, g.sand); break; }
    case "quadrante": f = B.dial(cx, cy, R, { hour: s.hour, minute: s.minute / 5, drift: s.drift, scatter: s.scatter, rand }).all; break;
    case "decimale": f = FG.decimale(cx, cy, R, { hour: s.dhour }); break;
    case "cinque": f = FG.cinque(cx, cy, R, { rest: s.rest }); break;
    case "otto": f = FG.otto(cx, cy, R, { share: s.share }); break;
    case "ecate": f = FG.ecate(cx, cy, size * 0.5, { lit: s.lit }); break;
    case "aion": f = FG.aion(cx, cy, R, { sign: s.sign, lit: s.lit }); break;
    case "marea": f = FG.marea(cx, cy, R, { phase: s.phase }); break;
    case "astrolabio": f = FG.astrolabio(cx, cy, R * 0.95, { turn: s.turn }); break;
    case "cartellino": f = FG.cartellino(s.px + size * 0.2, s.py + size * 0.03, size * 0.6, size * 0.94, { worked: s.worked, seed: s.seed }); break;
    default: f = null;
  }
  return { f, cx, cy, bound: f ? { cx, cy, r: q4(size * 0.74) } : null };
}

/* ---- what is done to it ------------------------------------------------ */
function stAppetite(f, s, cx, cy) {
  const R = s.size / 2;
  if (s.grow) f = sGrow(f, s.grow);
  if (s.wobAmp > 0) f = sWobble(f, s.wobAmp, s.wobScale, s.seed | 0);
  if (s.craters > 0) f = sCraters(f, cx, cy, R * 0.9, s.craters, s.crSize, s.seed | 0);
  if (s.shade) f = sShade(f, cx, cy, R, s.shLit, +s.shSide);
  if (s.tide) f = sTide(f, cx, cy, R, s.tLevel, s.tAmp, s.size * 0.42, (s.seed | 0) * 0.7);
  if (s.occ) f = sSub(f, sDisc(cx + s.occX, cy + s.occY, s.occR));
  return f;
}
const bPad = (b, d) => (b ? { cx: b.cx, cy: b.cy, r: b.r + d } : null);

/* ---- a body that is not ours ------------------------------------------- */
let LOADED = null;
const useImage = (img) => { LOADED = img && img.px ? img : null; return LOADED; };
const theImage = () => LOADED;
const stCrop = (img) => (img.box || (img.box = bbox(img)));
function stImage(s, img) {
  const fragment = s.fragment;
  const crop = fragment && fragment.source === s.imgRef && fragment.rect;
  return { img, src: crop || (s.imgCrop ? stCrop(img) : [0, 0, img.w, img.h]),
    x: s.px, y: s.py, w: s.size, h: s.size,
    lo: s.imgLo, hi: s.imgHi, gamma: s.imgGamma, soft: s.imgSoft, invert: s.imgInvert, min: s.imgMin,
    cell: s.pitch, angle: s.angle, spread: s.dspread, grain: s.grain,
    stray: s.gclean ? 0 : 0.35, seed: s.pseed | 0 };
}
const stImage2 = (s) => s.plate2 === "registre"
  ? { x: q4(s.px + s.p2dx), y: q4(s.py + s.p2dy) }
  : s.plate2 === "separation" ? {}
  : { spread: q4(Math.min(0.82, s.dspread * (1 + s.p2grow / 40))), lo: q4(Math.max(0, s.imgLo - s.p2grow / 150)) };
const stSep = (s) => (s.plate2 === "separation" ? { from: s.p2from } : null);

/* ---- the furniture ----------------------------------------------------- */
function stMetrics(W, H) {
  const m = Math.min(W, H), R = q4(m * 0.42);
  const k = { cx: W / 2, cy: H / 2, R, m,
    hrR: R * 1.04, moR: R * 1.1, moS: m * 0.016, zoR: R * 1.06, zoB: m * 0.026,
    phX: W * 0.08, phY: H - Math.max(26, m * 0.05) - m * 0.035, phW: W * 0.84, phS: Math.max(10, m * 0.035),
    lgX: W * 0.07, lgY: H * 0.12, lgW: W * 0.86, lgH: H * 0.76, lgP: Math.max(14, m * 0.034),
    frX: W * 0.035, frY: H * 0.035, frW: W * 0.93, frH: H * 0.93, frB: Math.max(10, m * 0.028),
    rgA: [W * 0.06, H * 0.06], rgB: [W * 0.94, H * 0.94],
    swX: W * 0.04, swY: H * 0.62, swW: W * 0.82, swH: Math.max(28, H * 0.055) };
  for (const key in k) if (typeof k[key] === "number") k[key] = q4(k[key]);
  k.rgA = k.rgA.map(q4); k.rgB = k.rgB.map(q4);
  return k;
}
function stFurniture(s, W, H) {
  const ink = inkOf(s.fInk), out = [], k = stMetrics(W, H);
  if (s.fStars > 0) out.push(BK.stars(W, H, s.fStars, ink, s.seed | 0));
  if (s.fLedger) out.push(BK.ledger(k.lgX, k.lgY, k.lgW, k.lgH, k.lgP, ink));
  if (s.fFrame) out.push(BK.noteFrame(k.frX, k.frY, k.frW, k.frH, { color: ink, band: k.frB }));
  if (s.fZodiac) out.push(BK.zodiac(k.cx, k.cy, k.zoR, ink, { band: k.zoB }));
  if (s.fHours) out.push(BK.hourRing(k.cx, k.cy, k.hrR, ink, { tick: k.m * 0.012, w: 1 }));
  if (s.fMonth) out.push(TR.cutPath(B.monthRing(k.cx, k.cy, k.moR, k.moS), { x: 0, y: 0, w: W, h: H, step: 0.8 }, ink));
  if (s.fPhases) out.push(BK.phaseStrip(k.phX, k.phY, k.phW, k.phS, ink));
  if (s.fReg) out.push(stReg(k.rgA[0], k.rgA[1], 10, ink) + stReg(k.rgB[0], k.rgB[1], 10, ink));
  return out.join("");
}

/* ---- the word ---------------------------------------------------------- */
/* a face that has not arrived cannot be measured, so the box is an honest
   estimate: Archivo's average advance, the stretch, the tracking */
function textBox(text, tx, ty, cap, o) {
  const opt = Object.assign({ track: 0.04, width: 100, face: "display" }, o);
  const adv = (opt.face === "display" ? 0.56 : 0.6) * (opt.width / 100) + opt.track;
  return { w: Math.max(1, String(text).length * cap * adv), h: cap * 0.74 };
}
const stWord = (s, color) => BK.say(s.tx, q4(s.ty + s.tcap * 0.72), s.text, {
  size: s.tcap, color, face: s.tface, weight: s.tweight, track: s.ttrack,
  stretch: s.twidth !== 100 ? s.twidth + "%" : null });

/* an ink of "none" is a pass that is not pulled */
function unpulled(s) {
  if (s.p2ink === "none") s.plate2 = "aucune";
  if (s.fInk === "none") {
    s.fHours = s.fMonth = s.fZodiac = s.fPhases = s.fLedger = s.fFrame = s.fReg = false;
    s.fStars = 0;
    s.trimMarks = false;
  }
  return s;
}

/* ---- one pass of a field through whichever press ------------------------ */
function pass(s, field, color, bound, W, H, o, watch) {
  const opt = Object.assign({ angle: s.angle, seed: s.pseed | 0 }, o);
  if (s.mode === "plein") {
    const step = Math.max(1, Math.min(2.4, s.size / 600));
    return TR.cutPath(field, { x: 0, y: 0, w: W, h: H, step, bound: bPad(bound, 2) }, color);
  }
  if (s.mode === "inciso") {
    const b = bPad(bound, s.falloff) || { cx: W / 2, cy: H / 2, r: Math.hypot(W, H) };
    const x = Math.max(0, b.cx - b.r), y = Math.max(0, b.cy - b.r);
    const w = Math.min(W, b.cx + b.r) - x, h = Math.min(H, b.cy + b.r) - y;
    if (w <= 0 || h <= 0) return "";
    const ang = s.eangle + (o && o.angle === 75 ? 60 : 0);
    const guides = s.guide === "concentric"
      ? E.concentric(b.cx, b.cy, s.epitch / 2, b.r, s.epitch, { ripple: s.eamp, lobes: 9 })
      : s.guide === "wave" ? E.wave(x, y, w, h, s.epitch, s.eamp, s.epitch * 9, { angle: ang })
      : E.parallel(x, y, w, h, s.epitch, ang);
    return E.engrave({ guides, cover: E.cut(field, s.falloff), weight: s.eweight, min: 0.04, color });
  }
  return screen(Object.assign({ x: 0, y: 0, w: W, h: H, sdf: field,
    cell: s.pitch, spread: s.dspread, falloff: s.falloff,
    grain: s.grain, stray: s.gclean ? 0 : 0.35, color, bound }, opt, watch || null));
}

/** state → { bg, ink, trim, body }: what a batch plate() returns. With hooks,
    the long pass is handed over in strips as it prints; the result is the
    same either way. */
function embeddedImage(f) {
  if (!f || !Number.isInteger(f.w) || !Number.isInteger(f.h) || f.w<1 || f.h<1 ||
      f.w>256 || f.h>256 || typeof f.gray!=="string" || f.gray.length!==4*Math.ceil(f.w*f.h/3)) return null;
  const raw=atob(f.gray);
  if(raw.length!==f.w*f.h) return null;
  const px=new Uint8Array(raw.length*4);
  for(let i=0;i<raw.length;i++){
    px.fill(raw.charCodeAt(i),4*i,4*i+3);
    px[4*i+3]=255;
  }
  return {w:f.w,h:f.h,px};
}
function stencilLayer(img, box, s) {
  const [x,y,w,h]=box.src, k=Math.min(1,192/Math.max(w,h));
  const cols=Math.max(1,Math.round(w*k)), rows=Math.max(1,Math.round(h*k));
  const gray=new Uint8Array(cols*rows);
  for(let j=0;j<rows;j++) for(let i=0;i<cols;i++){
    const p=4*((y+Math.floor((j+.5)*h/rows))*img.w+x+Math.floor((i+.5)*w/cols));
    const a=img.px[p+3]/255;
    const value=a*(.299*img.px[p]+.587*img.px[p+1]+.114*img.px[p+2])+(1-a)*255;
    gray[j*cols+i]=s.imgInvert?255-value:value;
  }
  const scale=s.size/Math.max(cols,rows);
  const left=s.px+(s.size-cols*scale)/2, top=s.py+(s.size-rows*scale)/2;
  return '<g transform="translate('+n(left)+' '+n(top)+') scale('+scale+')">'
    +stencil(gray,cols,rows,s.cutLevel,s.cutSlip,inkOf(s.ink),inkOf(s.cutInk))+'</g>';
}

function drawAtlasPart(part, defaults) {
  const s=Object.assign({},defaults,part,{fragment:null,imgCrop:false});
  const img=embeddedImage(s.atlasPatch);
  if (!img) return "";
  if (s.atlasMask) {
    const mask=atob(s.atlasMask);
    for(let i=0;i<mask.length && i<img.w*img.h;i++) {
      if(mask.charCodeAt(i)) {
        img.px.fill(s.imgInvert?0:255,4*i,4*i+3);
        if(s.imgProcess!=="stencil")img.px[4*i+3]=0;
      }
    }
  }
  const box=stImage(s,img);
  let body="";
  if (s.imgProcess==="stencil") body=stencilLayer(img,box,s);
  else {
    if(s.plate2!=="aucune" && s.p2ink!=="none") body+=screenImage(Object.assign({},box,
      {angle:75,seed:(s.pseed|0)+4,color:inkOf(s.p2ink)},stImage2(s)));
    body+=screenImage(Object.assign({},box,{color:inkOf(s.ink)},stSep(s)));
  }
  const cx=s.px+s.size/2, cy=s.py+s.size/2;
  return '<g transform="translate('+cx+' '+cy+') rotate('+(Number(s.turnDegrees)||0)+') scale('+
    (s.mirrorX?-1:1)+' 1) translate('+(-cx)+' '+(-cy)+')">'+body+'</g>';
}

function compose(state, img, hooks) {
  const s = unpulled(Object.assign({}, DEFAULTS, state));
  const { w: W, h: H } = sheetOf(s);
  const rand = rng((s.seed | 0) * 7 + 11);
  if (s.sym === "image" && s.atlasPatch) img = embeddedImage(s.atlasPatch) || img;
  if (s.sym === "image" && !img) throw new Error("no image yet");
  const B0 = img ? { f: null, cx: 0, cy: 0, bound: null } : stBody(s);
  const { cx, cy } = B0;
  const field = img || !B0.f ? null : stAppetite(B0.f, s, cx, cy);
  let bound = B0.bound;
  if (bound && field) {
    if (s.grow > 0) bound = bPad(bound, s.grow);
    if (s.wobAmp > 0) bound = bPad(bound, s.wobAmp);
  }
  const ink = inkOf(s.ink), k = stMetrics(W, H);
  const bg = s.bg === "none" ? null : inkOf(s.bg);
  const layers = [];
  let watched = -1;
  const openAt = (color) => {
    watched = layers.length;
    if (hooks) hooks.open(svgOpen(W, H, bg) + layers.join("") + `<g fill="${color}">`, W, H);
    return hooks ? { onBand: hooks.band } : null;
  };
  if (s.fSwipe) layers.push(swipe(k.swX, k.swY, k.swW, k.swH, -4, rand, inkOf(s.fSwipeInk)));
  if (s.sym==="image" && s.atlasPatch) {
    for (const part of atlasParts(s)) layers.push(drawAtlasPart(part,DEFAULTS));
  } else if (img && s.imgProcess === "stencil") {
    layers.push(stencilLayer(img, stImage(s,img), s));
  } else if (img) {
    const box = stImage(s, img);
    const pi = (o) => screenImage(Object.assign({}, box, o));
    if (s.plate2 !== "aucune") layers.push(pi(Object.assign({ angle: 75, seed: (s.pseed | 0) + 4, color: inkOf(s.p2ink) }, stImage2(s))));
    layers.push(pi(Object.assign({ color: ink }, stSep(s), openAt(ink))));
  } else if (field) {
    const p2 = { angle: 75, seed: (s.pseed | 0) + 4 };
    if (s.plate2 === "registre") {
      layers.push(pass(s, sShift(field, s.p2dx, s.p2dy), inkOf(s.p2ink),
        bound && { cx: bound.cx + s.p2dx, cy: bound.cy + s.p2dy, r: bound.r }, W, H, p2));
    } else if (s.plate2 === "grossi") {
      layers.push(pass(s, sGrow(field, s.p2grow), inkOf(s.p2ink), bPad(bound, s.p2grow), W, H, p2));
    }
    layers.push(pass(s, field, ink, bound, W, H, null, s.mode === "ecran" ? openAt(ink) : null));
  }
  if (s.tmode === "cut") layers.push(stWord(s, inkOf(wordInk(s))));
  layers.push(stFurniture(s, W, H));
  if(s.edition!=="none")layers.push(edition(s,W,H));
  const marks = s.trimMarks ? G(inkOf(s.fInk), 1.1, trim(W, H, 16, 8)) : "";
  if (hooks && watched >= 0) hooks.close("</g>" + layers.slice(watched + 1).join("") + marks + SVG_CLOSE);
  return { s, W, H, bg, layers, marks };
}

/** state → a finished plate */
function buildPlate(state, hooks, img) {
  const t0 = Date.now();
  const s0 = Object.assign({}, DEFAULTS, state);
  const c = compose(state, s0.sym === "image" ? (img || theImage()) : null, hooks);
  const out = svg(c.W, c.H, c.layers.join("") + c.marks, c.bg);
  return { svg: out, w: c.W, h: c.H,
    dots: (out.match(/<circle/g) || []).length + (out.match(/<path/g) || []).length,
    kb: Math.round(out.length / 1024), ms: Date.now() - t0 };
}

/** the same state, as a batch plate() returns it. `img` for an image plate. */
function fromState(state, img) {
  const c = compose(state, img || null, null);
  return { bg: c.bg, ink: inkOf(c.s.fInk), trim: !!c.s.trimMarks, body: c.layers.join("") };
}

/* ---- the same state, as the code a batch script would hold -------------- */
function emitPlate(state) {
  const s = Object.assign({}, DEFAULTS, state);
  const { w: W, h: H } = sheetOf(s);
  /* only what differs from the defaults, in the order of the panel */
  const diff = {};
  for (const g of PARAMS) for (const f of g.fields) {
    if (!visible(g, s) || !visible(f, s)) continue;
    if (f.type === "image") continue;
    if (s[f.id] !== f.def) diff[f.id] = s[f.id];
  }
  /* the hand that places the furniture and the swipe is the body seed's,
     whether or not there is a body to show it */
  if (s.seed !== DEFAULTS.seed) diff.seed = s.seed;
  if (s.sym !== DEFAULTS.sym) diff.sym = s.sym;
  if (s.sym === "image" && s.fragment && s.fragment.source === s.imgRef) diff.fragment = s.fragment;
  if (s.sym === "image" && s.atlasPatch) {
    Object.assign(diff, atlasParts(s)[s.partIndex || 0], {otherParts:s.otherParts || [],partIndex:s.partIndex || 0});
  }
  const body = JSON.stringify(diff); /* keep arbitrary fragment labels verbatim */
  const L = [];
  const name = `${String(s.num).padStart(2, "0")}-${s.name}`;
  if (s.sym === "image" && s.atlasPatch) return `plate(${JSON.stringify(name)}, ${W}, ${H}, () => fromState(${body}));`;
  if (s.sym === "image") {
    const r = refOf(s.imgRef);
    if (r) {
      L.push(`/* ${r.title} — ${r.licence}${r.artist ? ", " + r.artist : ""}${r.public ? "" : " · not for public work"}`);
      L.push(`   ${r.page} */`);
      L.push(`const IMG = readPNG(path.join(__dirname, "..", "refs", ${JSON.stringify(r.slug + ".png")}));`);
    } else {
      L.push(`/* the image is not in this file — put ${s.imgName} beside the script, as a PNG */`);
      L.push(`const IMG = readPNG(path.join(__dirname, ${JSON.stringify(String(s.imgName).replace(/\.\w+$/, ".png"))}));`);
    }
    L.push(`plate(${JSON.stringify(name)}, ${W}, ${H}, () => fromState(${body}, IMG));`);
    return "/* from _studio.js: fromState · from _raster.js: readPNG */\n" + L.join("\n");
  }
  L.push(`plate(${JSON.stringify(name)}, ${W}, ${H}, () => fromState(${body}));`);
  return "/* from _studio.js: fromState */\n" + L.join("\n");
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

/* ---- the roll ---------------------------------------------------------- */
function rollState(seed) {
  const r = rng(seed || Math.floor(Math.random() * 99999) + 1);
  const pick2 = (a) => a[Math.floor(r() * a.length) % a.length];
  const fmt = pick2(SHEETS.filter((f) => f.id !== "libre" && f.roll !== false)).id;
  const dims = SHEETS.find((f) => f.id === fmt);
  const sym = pick2(["figura", "sigla", "segno", "eclissi", "luna", "luna", "saldo", "mese", "orbita",
    "clessidra", "quadrante", "decimale", "cinque", "otto", "ecate", "aion", "marea", "astrolabio", "cartellino"]);
  const bg = pick2(["night", "night", "night", "moon", "moon", "red"]);
  const ink = bg === "night" ? pick2(["moon", "moon", "silver"]) : bg === "red" ? pick2(["night", "moon"]) : pick2(["toner", "toner", "red"]);
  const size = Math.round(Math.min(dims.w, dims.h) * (0.55 + r() * 0.75));
  return Object.assign({}, DEFAULTS, {
    format: fmt, bg, ink, sym, size, seed: Math.floor(r() * 900) + 3,
    px: Math.round((dims.w - size) * (0.2 + r() * 0.6)), py: Math.round((dims.h - size) * (0.2 + r() * 0.6)),
    t: Number(r().toFixed(2)), lit: Number(r().toFixed(2)), side: r() > 0.5 ? "1" : "-1",
    hours: Math.round((r() - 0.5) * 16), cap: 8, ot: Number(r().toFixed(2)), otilt: Math.round((r() - 0.5) * 60),
    sand: Number(r().toFixed(2)), hour: Number((r() * 12).toFixed(2)), minute: Math.floor(r() * 60),
    drift: r() > 0.7 ? Number((r() * 0.6).toFixed(2)) : 0, scatter: r() > 0.7 ? Number((r() * 0.5).toFixed(2)) : 0,
    dhour: Number((r() * 10).toFixed(2)), rest: Math.floor(r() * 5), share: Math.floor(r() * 3),
    sign: Math.floor(r() * 12), phase: Number(r().toFixed(2)), turn: Number(r().toFixed(2)), worked: Math.floor(r() * 29),
    grow: r() > 0.7 ? Math.round(-6 + r() * 20) : 0,
    shade: r() > 0.75, shLit: Number(r().toFixed(2)), shSide: r() > 0.5 ? "1" : "-1",
    craters: r() > 0.75 ? 3 + Math.floor(r() * 14) : 0, crSize: 10 + Math.round(r() * 40),
    tide: r() > 0.85, tLevel: Number((0.4 + r() * 0.5).toFixed(2)), tAmp: Math.round(r() * 24),
    wobAmp: r() > 0.8 ? Math.round(r() * 8) : 0, wobScale: 20 + Math.round(r() * 70),
    occ: r() > 0.85,
    mode: pick2(["ecran", "ecran", "ecran", "plein", "inciso"]),
    guide: pick2(["parallel", "wave", "concentric"]), epitch: Number((3 + r() * 5).toFixed(1)),
    eweight: Number((2 + r() * 4).toFixed(1)), eangle: Math.round(r() * 180), eamp: Math.round(r() * 6),
    pitch: Number((3.2 + r() * 4.4).toFixed(1)), angle: pick2([15, 15, 75, 45]),
    dspread: Number((0.46 + r() * 0.24).toFixed(2)), falloff: Number((3 + r() * 10).toFixed(1)),
    grain: Number((0.1 + r() * 0.2).toFixed(2)), pseed: Math.floor(r() * 60) + 3,
    plate2: r() > 0.75 ? pick2(["registre", "grossi"]) : "aucune",
    p2ink: bg === "red" ? "night" : "red",
    fInk: ink, fHours: r() > 0.7, fMonth: r() > 0.8, fZodiac: r() > 0.8,
    fStars: bg === "night" && r() > 0.5 ? 60 + Math.round(r() * 300) : 0, fPhases: r() > 0.8,
    fLedger: bg === "moon" && r() > 0.8, fFrame: r() > 0.85,
    fSwipe: r() > 0.85, fSwipeInk: "acid", fReg: r() > 0.8,
  });
}

const text = { textBox };
module.exports = { PARAMS, FIELDS, DEFAULTS, SHEETS, INKS, INK, REFS, SOURCE, inkOf, isInk, stMetrics, refOf,
  compactDots, buildPlate, fromState, emitPlate, rollState, sheetOf, visible, useImage, theImage, text };
