/* The wordmark over the references: each plate is a NUOVE REF image worked
   over by the atelier, with MOONLIGHT TIME EXCHANGE (ADAXI × Arial, contour)
   laid on it, with or without Aion's orbit. */
const fs = require("fs");
const S = require("/home/claude/moonlight-atelier/lib/_studio.js");
const { readPNG } = require("/home/claude/moonlight-atelier/lib/_raster.js");
const { svg } = require("/home/claude/moonlight-atelier/lib/_core.js");
const { INK } = require("/home/claude/moonlight-atelier/lib/_core.js");
const REF = (s) => readPNG(`/home/claude/moonlight-atelier/refs/${s}.png`);
const WM = { icons: readPNG("/tmp/wm/m-icons.png"), A: readPNG("/tmp/wm/m-orbitA.png"), B: readPNG("/tmp/wm/m-orbitB.png") };

/* a layer from the studio, positioned by the box its image is fitted into */
const layer = (W, H, st, img) => S.fromState(Object.assign({ format: "libre", w: W, h: H, doc: "none", bg: "none", imgRef: "" }, st), img).body;

/* the wordmark: a knockout in the ground colour (the mask grown), then the contour */
function mark(W, H, which, ink, box, o) {
  const opt = Object.assign({ knock: null, lw: 3, levels: 4, smooth: 10, grow: 22 }, o);
  const im = WM[which], M = box.w;
  const py = box.y + (box.h - M) / 2;
  const base = { px: box.x, py, size: M, imgLo: 0, imgHi: 1, local: 0 };
  let out = "";
  if (opt.knock) out += layer(W, H, Object.assign({}, base, { treat: "stencil", tone: false, thr: 0.04, smooth: opt.grow, ink: opt.knock }), im);
  out += layer(W, H, Object.assign({}, base, { treat: "contour", levels: opt.levels, lw: opt.lw, smooth: opt.smooth, ink }), im);
  return out;
}



const P = [];
const plate = (name, W, H, bg, draw) => P.push({ name, W, H, bg, draw });
/* the mark: wordmark + the new moon-orbit image, as one contour */
const A = (W, H, ink, x, y, w, knock) => mark(W, H, "A", ink, { x, y, w, h: w * 0.83 }, { knock, lw: 2.8, levels: 3, smooth: 8, grow: 22 });

plate("01-clock-iww", 900, 1140, "red", (W, H) =>
  layer(W, H, { treat: "stencil", thr: 0.4, smooth: 2, ink: "night", px: -200, py: -640, size: 2300 }, REF("eight-hour-day"))
  + A(W, H, "moon", 240, 570, 640, "red"));
plate("02-decimal-clock", 900, 1140, "night", (W, H) =>
  layer(W, H, { treat: "engraved", guide: "concentric", epitch: 4.2, eweight: 3.4, eamp: 0, local: 0.6, ink: "moon", px: -120, py: -60, size: 1140 }, REF("french-decimal-clock"))
  + A(W, H, "red", 240, 570, 640, "night"));
plate("03-aion", 900, 1140, "night", (W, H) =>
  layer(W, H, { treat: "stencil", tone: true, thr: 0.5, local: 0, smooth: 2.5, ink: "moon", ink2: "silver", px: -200, py: -20, size: 1240 }, REF("aion"))
  + A(W, H, "red", 20, 570, 640, "night"));
plate("04-hecate", 820, 1140, "moon", (W, H) =>
  layer(W, H, { treat: "stencil", tone: true, thr: 0.55, local: 0.8, smooth: 2.5, ink: "toner", ink2: "red", px: -300, py: -20, size: 1400 }, REF("hecate"))
  + A(W, H, "toner", 200, 610, 600, "moon"));
plate("05-saturn", 820, 1140, "red", (W, H) =>
  layer(W, H, { treat: "stencil", tone: true, thr: 0.5, local: 0.7, smooth: 3, ink: "night", ink2: "moon", px: -260, py: -40, size: 1340 }, REF("saturn"))
  + A(W, H, "moon", 10, 610, 600, "red"));
plate("06-prague-clock", 1140, 900, "night", (W, H) =>
  layer(W, H, { treat: "stencil", tone: true, thr: 0.5, local: 0.8, smooth: 2.5, ink: "silver", ink2: "red", px: -40, py: -160, size: 1220 }, REF("prague-astronomical-clock"))
  + A(W, H, "moon", 560, 380, 560, "night"));

fs.mkdirSync("/tmp/wm/combo3", { recursive: true });
let html = '<html><body style="margin:0;background:#3a3a3a;display:flex;flex-wrap:wrap;gap:8px;padding:8px;width:1900px">';
for (const p of P) {
  const s = svg(p.W, p.H, p.draw(p.W, p.H), INK[p.bg]);
  fs.writeFileSync(`/tmp/wm/combo3/${p.name}.svg`, s);
  html += `<img src="combo3/${p.name}.svg" style="height:600px">`;
}
fs.writeFileSync("/tmp/wm/combo3.html", html);
