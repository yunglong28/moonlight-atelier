/* MOONLIGHT — QUADRANTE. Plates 13–18.
 *
 * The clock is the object the time bank argues with. The board's answer is
 * not to celebrate it but to loosen it: hands off their pivot, hour marks
 * leaving the rim, an hourglass that is a network's narrow neck. Every one
 * is a field, so it goes through the copier or the graver like the moon.
 *
 *   node batches/mkquadrante.js
 */
const S = require("../lib/_sheet.js");
const F = require("../lib/_field.js");
const B = require("../lib/_bodies.js");
const E = require("../lib/_engrave.js");
const K = require("../lib/_bank.js");
const { INK, n, G, place, run, reg, band, frame, print, swipe, ticks, polar } = S;
const { screen, sDisc, sSub, sGrow, sShift, sUnion } = F;
const { moon, hourglass, dial } = B;

const P = [];
const plate = (name, w, h, draw, seed) => P.push({ name, w, h, draw, seed });

/* 13 — the dial come loose. The pivot has slid off the centre and the hands
   point at an hour the rim does not have. */
plate("13-quadrante-sciolto", 720, 720, (r) => {
  const d = dial(360, 360, 270, { hour: 7.4, minute: 10.2, drift: 0.34, scatter: 0.06, rand: r });
  return { bg: INK.moon, body:
    print(d.all, 0, 0, 720, 720, { cell: 4.4, falloff: 8, spread: 0.56, grain: 0.18, angle: 15, seed: 13, color: INK.toner })
    + print(sGrow(d.hands, 3), 0, 0, 720, 720, { cell: 4.4, falloff: 6, spread: 0.6, grain: 0.18, stray: 0, angle: 75, seed: 14, color: INK.red }) };
}, 1313);

/* 14 — the hours leave. The marks have gone off the rim and keep going;
   only the hands stay, and they point at the gap. */
plate("14-ore-che-scappano", 720, 720, (r) => {
  const d = dial(360, 360, 220, { hour: 3, minute: 0, scatter: 0.5, rand: r, mark: 0.08 });
  return { bg: INK.night, ink: INK.moon, body:
    print(sUnion(d.rim, d.marks), 0, 0, 720, 720, { cell: 4, falloff: 7, spread: 0.55, grain: 0.18, angle: 15, seed: 15, color: INK.moon })
    + print(d.hands, 0, 0, 720, 720, { cell: 4, falloff: 6, spread: 0.6, grain: 0.15, angle: 75, seed: 16, color: INK.acid }) };
}, 1414);

/* 15 — the hourglass: half an hour run. Glass in toner, sand in red. */
plate("15-clessidra", 560, 760, () => {
  const h = hourglass(280, 380, 360, 640, { sand: 0.5 });
  return { bg: INK.moon, body:
    print(h.glass, 0, 0, 560, 760, { cell: 4, falloff: 5, spread: 0.55, grain: 0.16, angle: 15, seed: 17, color: INK.toner })
    + print(h.sand, 0, 0, 560, 760, { cell: 4.6, falloff: 6, spread: 0.58, grain: 0.18, stray: 0, angle: 75, seed: 18, color: INK.red }) };
});

/* 16 — the narrow neck. The hourglass engraved in horizontal lines that all
   pass through one point: every service, one unit. */
plate("16-collo", 560, 760, () => {
  const h = hourglass(280, 380, 400, 680, { sand: 0.3, neck: 0.03 });
  return { bg: INK.night, ink: INK.moon, body:
    E.engrave({ guides: E.parallel(0, 0, 560, 760, 5, 0, 2), cover: E.cut(h.glass, 6), weight: 3.6, color: INK.moon })
    + E.engrave({ guides: E.parallel(0, 2.5, 560, 760, 5, 0, 2), cover: E.cut(h.sand, 4), weight: 3.2, color: INK.red }) };
});

/* 17 — the night instrument. Twenty-four hours on the polar, the moon in the
   reticle at the hour of the exchange. */
plate("17-strumento", 760, 760, (r) => ({ bg: INK.night, ink: INK.moon, body:
  G(INK.silver, 0.7, polar(380, 380, 300, 5, 24, 0, r))
  + K.hourRing(380, 380, 318, INK.moon, { hours: 24, tick: 8 })
  + print(moon(380, 380, 104, 0.58), 0, 0, 760, 760, { cell: 3.6, falloff: 6, spread: 0.55, grain: 0.16, angle: 15, seed: 19, color: INK.moon })
  + reg(70, 70, 9, INK.silver) + reg(690, 690, 9, INK.silver)
  + swipe(250, 640, 260, 24, -2, r, INK.acid) }), 1717);

/* 18 — twelve dials, the hands drifting off a little more on each: a
   generation sheet: what is lost from one copy to the next */
plate("18-deriva", 1080, 820, (r) => {
  const out = [];
  for (let i = 0; i < 12; i++) {
    const cx = 135 + (i % 4) * 270, cy = 140 + Math.floor(i / 4) * 270;
    const d = dial(130, 130, 100, { hour: 2 + i * 0.7, minute: i * 1.9, drift: i * 0.05, scatter: i * 0.06, rand: r });
    out.push(place(cx - 130, cy - 130, screen({ x: 0, y: 0, w: 260, h: 260, sdf: d.all, cell: 2.8, falloff: 4, spread: 0.52, grain: 0.14, angle: 15, seed: 40 + i, color: i === 11 ? INK.red : INK.toner })));
  }
  return { bg: INK.moon, body: out.join("") };
}, 1818);

run(P, process.argv);
