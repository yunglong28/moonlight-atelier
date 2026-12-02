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
  const opt = Object.assign({ knock: null, lw: 2.2, levels: 6, smooth: 13 }, o);
  const im = WM[which], M = box.w;
  const py = box.y + (box.h - M) / 2;
  const base = { px: box.x, py, size: M, imgLo: 0, imgHi: 1, local: 0 };
  let out = "";
  if (opt.knock) out += layer(W, H, Object.assign({}, base, { treat: "stencil", tone: false, thr: 0.06, smooth: 16, ink: opt.knock }), im);
  out += layer(W, H, Object.assign({}, base, { treat: "contour", levels: opt.levels, lw: opt.lw, smooth: opt.smooth, ink }), im);
  return out;
}

const P = [];
const plate = (name, W, H, bg, draw) => P.push({ name, W, H, bg, draw });

/* 1 — Hecate, two tones, the mark knocked out across her */
plate("hecate-mark", 820, 1140, "night", (W, H) =>
  layer(W, H, { treat: "stencil", tone: true, thr: 0.55, local: 0.8, smooth: 2.5, ink: "moon", ink2: "red", px: -260, py: -40, size: 1340 }, REF("hecate"))
  + mark(W, H, "icons", "moon", { x: 20, y: 740, w: 780, h: 360 }, { knock: "night", lw: 2.6 }));

/* 2 — Aion engraved, the orbit wordmark in red over the hoop */
plate("aion-orbit", 900, 900, "night", (W, H) =>
  layer(W, H, { treat: "engraved", guide: "parallel", eangle: 28, epitch: 4, eweight: 3.4, local: 0.6, ink: "silver", px: -20, py: -20, size: 940 }, REF("aion"))
  + mark(W, H, "orbit", "red", { x: 40, y: 280, w: 820, h: 340 }, { lw: 2.6 }));

/* 3 — IWW eight hours, poster red; the mark in moon in the open third */
plate("eight-hours-mark", 900, 900, "red", (W, H) =>
  layer(W, H, { treat: "stencil", tone: false, thr: 0.4, smooth: 1, ink: "night", px: -60, py: -110, size: 1020 }, REF("eight-hour-day"))
  + mark(W, H, "icons", "moon", { x: 30, y: 560, w: 840, h: 320 }, { knock: "red", lw: 2.6 }));

/* 4 — Saturn, red ground, the orbit mark in night over him */
plate("saturn-orbit", 820, 1140, "red", (W, H) =>
  layer(W, H, { treat: "stencil", tone: true, thr: 0.5, local: 0.7, smooth: 3, ink: "night", ink2: "moon", px: -210, py: -40, size: 1240 }, REF("saturn"))
  + mark(W, H, "orbit", "moon", { x: -20, y: 640, w: 860, h: 460 }, { knock: "red", lw: 2.8 }));

/* 5 — the calendar of 1929, engraved, split by the rest day; the mark in red */
plate("calendar-1929-mark", 900, 1140, "moon", (W, H) =>
  layer(W, H, { treat: "engraved", guide: "wave", epitch: 3.4, eweight: 3, eamp: 2, eangle: 0, smooth: 1.5, local: 0,
    ink: "toner", ink2: "silver", px: -120, py: 60, size: 1140, doc: "calendario", meet: "split", rest: 2, gutter: 3, margin: 24 }, REF("soviet-calendar"))
  + mark(W, H, "icons", "red", { x: 60, y: 820, w: 780, h: 300 }, { knock: "moon", lw: 2.6 }));

/* 6 — clepsydra (CC0) contour in silver, the mark large in moon */
plate("clepsydra-mark", 900, 900, "night", (W, H) =>
  layer(W, H, { treat: "stencil", tone: true, thr: 0.5, local: 0.8, smooth: 2.5, ink: "silver", ink2: "red", px: 110, py: 0, size: 900 }, REF("clepsydra"))
  + mark(W, H, "icons", "moon", { x: 50, y: 300, w: 800, h: 300 }, { knock: "night", lw: 2.4 }));

/* 7 — Thoth contour in red on paper, the line wordmark across his feet (research only) */
plate("thoth-orbit", 820, 1140, "moon", (W, H) =>
  layer(W, H, { treat: "contour", levels: 9, lw: 1.2, smooth: 2, local: 0.8, ink: "red", px: -150, py: 10, size: 1120 }, REF("thoth"))
  + mark(W, H, "orbit", "toner", { x: -10, y: 760, w: 840, h: 380 }, { knock: "moon", lw: 2.4 }));

/* 8 — the Commune, 1871, in calendar tiles; the orbit mark in acid */
plate("commune-orbit", 1140, 820, "night", (W, H) =>
  layer(W, H, { treat: "stencil", tone: true, thr: 0.5, local: 0.8, ink: "moon", ink2: "red", px: 0, py: -160, size: 1140,
    doc: "calendario", meet: "split", gutter: 10, margin: 40 }, REF("paris-commune"))
  + mark(W, H, "orbit", "acid", { x: 120, y: 190, w: 900, h: 440 }, { lw: 2.6 }));

/* 9 — Selene, three eights; the mark under her in red (research only) */
plate("selene-mark", 820, 1140, "night", (W, H) =>
  layer(W, H, { treat: "stencil", tone: false, thr: 0.5, local: 0.8, ink: "moon", ink2: "red", px: -160, py: 0, size: 1140,
    doc: "otto", meet: "split", share: 0, gutter: 6, margin: 20 }, REF("selene"))
  + mark(W, H, "icons", "moon", { x: 20, y: 760, w: 780, h: 340 }, { knock: "night", lw: 2.6 }));

/* 10 — the astrolabe screened, the orbit mark in moon */
plate("astrolabe-orbit", 900, 900, "night", (W, H) =>
  layer(W, H, { treat: "screened", pitch: 4.6, local: 0.5, ink: "silver", px: 0, py: 0, size: 900 }, REF("astrolabe"))
  + mark(W, H, "orbit", "moon", { x: 40, y: 250, w: 820, h: 400 }, { knock: "night", lw: 2.4 }));

fs.mkdirSync("/tmp/wm/combo", { recursive: true });
let html = '<html><body style="margin:0;background:#3a3a3a;display:flex;flex-wrap:wrap;gap:8px;padding:8px;width:1800px">';
for (const p of P) {
  const t = Date.now();
  const s = svg(p.W, p.H, p.draw(p.W, p.H), INK[p.bg]);
  fs.writeFileSync(`/tmp/wm/combo/${p.name}.svg`, s);
  console.log(p.name, Date.now() - t, "ms", Math.round(s.length / 1024), "kb");
  html += `<img src="combo/${p.name}.svg" style="height:420px">`;
}
fs.writeFileSync("/tmp/wm/combo.html", html);
