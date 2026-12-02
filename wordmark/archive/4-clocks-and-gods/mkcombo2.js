/* The wordmark over the references: each plate is a NUOVE REF image worked
   over by the atelier, with MOONLIGHT TIME EXCHANGE (ADAXI × Arial, contour)
   laid on it, with or without Aion's orbit. */
const fs = require("fs");
const S = require("/home/claude/moonlight-atelier/lib/_studio.js");
const { readPNG } = require("/home/claude/moonlight-atelier/lib/_raster.js");
const { svg } = require("/home/claude/moonlight-atelier/lib/_core.js");
const { INK } = require("/home/claude/moonlight-atelier/lib/_core.js");
const REF = (s) => readPNG(`/home/claude/moonlight-atelier/refs/${s}.png`);
const WM = { icons: readPNG("/tmp/wm/m-icons.png"), orbit: readPNG("/tmp/wm/m-orbit.png"), line: readPNG("/tmp/wm/m-line.png") };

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
const IWW = REF("eight-hour-day");
const iww = (o) => Object.assign({ treat: "stencil", tone: false, thr: 0.4, smooth: 1, local: 0, ink: "night", ink2: "moon" }, o);

/* ---- the clock: IWW, 1912 (public domain) ---- */
plate("01-iww-poster", 900, 1140, "red", (W, H) =>
  layer(W, H, iww({ px: -40, py: -40, size: 980 }), IWW)
  + mark(W, H, "icons", "moon", { x: 40, y: 820, w: 820, h: 300 }, { knock: "red" }));
plate("02-iww-one-clock", 900, 900, "red", (W, H) =>
  layer(W, H, iww({ px: -180, py: -560, size: 2100, smooth: 2 }), IWW)
  + mark(W, H, "orbit", "moon", { x: 30, y: 520, w: 840, h: 360 }, { knock: "red" }));
plate("03-iww-three-eights", 900, 1140, "night", (W, H) =>
  layer(W, H, iww({ ink: "red", ink2: "moon", px: -40, py: 40, size: 980, doc: "otto", meet: "split", share: 2, margin: 0, gutter: 8 }), IWW)
  + mark(W, H, "icons", "moon", { x: 40, y: 830, w: 820, h: 290 }, { knock: "night" }));
plate("04-iww-calendar", 900, 1140, "moon", (W, H) =>
  layer(W, H, iww({ ink: "toner", ink2: "red", px: -40, py: 40, size: 980, doc: "calendario", meet: "split", rest: 2, margin: 20, gutter: 6 }), IWW)
  + mark(W, H, "icons", "red", { x: 40, y: 830, w: 820, h: 290 }, { knock: "moon" }));
plate("05-iww-decimal-day", 1140, 900, "night", (W, H) =>
  layer(W, H, iww({ ink: "moon", ink2: "red", px: 90, py: -70, size: 960, doc: "decimale", meet: "split", dhour: 6.4, margin: 0, gutter: 4 }), IWW)
  + mark(W, H, "orbit", "acid", { x: 120, y: 520, w: 900, h: 360 }, { knock: "night" }));
plate("06-iww-punch-card", 900, 1140, "moon", (W, H) =>
  layer(W, H, iww({ ink: "toner", ink2: "silver", px: -330, py: 0, size: 1560, smooth: 1.5, doc: "cartellino", meet: "split", worked: 17, margin: 30, gutter: 10 }), IWW)
  + mark(W, H, "icons", "red", { x: 40, y: 430, w: 820, h: 290 }, { knock: "moon" }));
plate("07-iww-contour", 900, 900, "night", (W, H) =>
  layer(W, H, iww({ treat: "contour", levels: 5, lw: 1.3, smooth: 3, ink: "silver", px: -40, py: -60, size: 980 }), IWW)
  + mark(W, H, "orbit", "red", { x: 30, y: 270, w: 840, h: 360 }, { knock: "night" }));

/* ---- the gods (public domain) ---- */
plate("08-hecate", 820, 1140, "night", (W, H) =>
  layer(W, H, { treat: "stencil", tone: true, thr: 0.55, local: 0.8, smooth: 2.5, ink: "moon", ink2: "red", px: -260, py: -40, size: 1340 }, REF("hecate"))
  + mark(W, H, "icons", "moon", { x: 20, y: 790, w: 780, h: 320 }, { knock: "night", grow: 28 }));
plate("09-hecate-calendar", 820, 1140, "night", (W, H) =>
  layer(W, H, { treat: "stencil", tone: true, thr: 0.55, local: 0.8, smooth: 2.5, ink: "moon", ink2: "red", px: -260, py: -40, size: 1340,
    doc: "calendario", meet: "split", rest: 2, gutter: 8, margin: 30 }, REF("hecate"))
  + mark(W, H, "orbit", "acid", { x: 0, y: 380, w: 820, h: 380 }, { knock: "night", grow: 28 }));
plate("10-aion", 900, 900, "night", (W, H) =>
  layer(W, H, { treat: "engraved", guide: "parallel", eangle: 28, epitch: 4.4, eweight: 3.2, local: 0.6, ink: "silver", px: -20, py: -20, size: 940 }, REF("aion"))
  + mark(W, H, "orbit", "red", { x: 30, y: 270, w: 840, h: 360 }, { knock: "night", grow: 26 }));
plate("11-aion-three-eights", 900, 900, "night", (W, H) =>
  layer(W, H, { treat: "stencil", tone: true, thr: 0.5, local: 0, smooth: 2.5, ink: "moon", ink2: "silver", px: -20, py: -20, size: 940,
    doc: "otto", meet: "split", share: 1, gutter: 6, margin: 0 }, REF("aion"))
  + mark(W, H, "icons", "red", { x: 40, y: 330, w: 820, h: 240 }, { knock: "night", grow: 28 }));
plate("12-saturn", 820, 1140, "red", (W, H) =>
  layer(W, H, { treat: "stencil", tone: true, thr: 0.5, local: 0.7, smooth: 3, ink: "night", ink2: "moon", px: -210, py: -40, size: 1240 }, REF("saturn"))
  + mark(W, H, "orbit", "moon", { x: -10, y: 700, w: 840, h: 420 }, { knock: "red", grow: 30 }));

fs.mkdirSync("/tmp/wm/combo2", { recursive: true });
let html = '<html><body style="margin:0;background:#3a3a3a;display:flex;flex-wrap:wrap;gap:8px;padding:8px;width:1900px">';
for (const p of P) {
  const s = svg(p.W, p.H, p.draw(p.W, p.H), INK[p.bg]);
  fs.writeFileSync(`/tmp/wm/combo2/${p.name}.svg`, s);
  html += `<img src="combo2/${p.name}.svg" style="height:440px">`;
}
fs.writeFileSync("/tmp/wm/combo2.html", html);
