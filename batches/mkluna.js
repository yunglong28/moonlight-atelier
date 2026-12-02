/* MOONLIGHT — LUNA. Plates 01–06.
 *
 * The moon is the first body because it is the oldest clock and because its
 * light is borrowed: everything it shows, it got from somewhere else. Printed
 * the Moonlight way, it is knocked out of the night — the stock is dark and
 * the light is what the toner leaves.
 *
 *   node batches/mkluna.js          all of them
 *   node batches/mkluna.js --only 4
 */
const S = require("../lib/_sheet.js");
const F = require("../lib/_field.js");
const B = require("../lib/_bodies.js");
const E = require("../lib/_engrave.js");
const K = require("../lib/_bank.js");
const { INK, n, G, place, run, ticks, reg, band, frame, print, swipe } = S;
const { screen, sDisc, sSub, sShift, sGrow, sUnion, noise2, sScatter } = F;
const { moon, litOf, monthRing } = B;

const P = [];
const plate = (name, w, h, draw, seed) => P.push({ name, w, h, draw, seed });

/* 01 — the emblem. A waxing moon knocked out of the night, the lunar month
   round it as twenty-nine and a half small moons. */
plate("01-luna", 720, 720, () => ({ bg: INK.night, ink: INK.moon, body:
  print(moon(360, 360, 196, 0.34), 0, 0, 720, 720,
    { cell: 4.4, falloff: 9, spread: 0.54, grain: 0.18, angle: 15, seed: 11, color: INK.moon })
  + print(monthRing(360, 360, 300, 9), 0, 0, 720, 720,
    { cell: 2.2, falloff: 2.5, spread: 0.55, grain: 0.1, angle: 15, seed: 12, color: INK.moon }) }));

/* 02 — the balance. Eight members of one exchange, each a phase: new owes,
   full has given. The light only moves between them; summed it never
   changes. The red is the member reading it. */
plate("02-saldo", 1200, 360, () => {
  const hours = [-6, -4, -2.5, -1, 0.5, 2, 4.5, 6.5];        /* a real zero-sum set: they add to 0 */
  const out = [];
  hours.forEach((h, i) => {
    const x = 36 + i * 144, s = 128, c = s / 2, me = i === 5;
    out.push(place(x, 56, screen({ x: 0, y: 0, w: s, h: s, sdf: moon(c, c, 56, litOf(h, 8)),
      cell: 3, falloff: 5.5, spread: 0.52, grain: 0.14, angle: me ? 75 : 15, seed: 20 + i,
      color: me ? INK.red : INK.toner })));
    out.push(K.caption(x, 222, (h > 0 ? "+" : "") + h.toFixed(1) + " H", me ? INK.red : INK.toner));
    out.push(band(x, 236, s * litOf(h, 8), 5, me ? INK.red : INK.toner));
  });
  out.push(G(INK.toner, 0.8, `<line x1="36" y1="292" x2="1164" y2="292"/>`));
  out.push(K.caption(36, 322, "Σ 0.0 H", INK.toner));
  out.push(K.caption(1164, 322, "8 members · 1 exchange", INK.toner, { anchor: "end" }));
  return { bg: INK.moon, body: out.join("") };
});

/* 03 — borrowed light. Two plates on the night: the moon's own silver let
   out, the moonlight pulled in and set off register by the width of a night. */
plate("03-luce-prestata", 720, 720, () => {
  const f = moon(360, 360, 236, 0.24);
  return { bg: INK.night, ink: INK.moon, body:
    print(sGrow(f, 9), 0, 0, 720, 720,
      { cell: 5.2, falloff: 11, spread: 0.6, grain: 0.22, angle: 75, seed: 31, color: INK.silver })
    + print(sShift(f, -11, 7), 0, 0, 720, 720,
      { cell: 5.2, falloff: 10, spread: 0.56, grain: 0.2, angle: 15, seed: 32, color: INK.moon })
    + reg(64, 64, 9, INK.silver) + reg(656, 656, 9, INK.moon) };
});

/* 04 — the moon engraved. No dots: rings round the centre, as thick as the
   light at that point, the maria laid in as a tone. Banknote, not copier. */
plate("04-luna-incisa", 720, 720, () => {
  const f = moon(360, 360, 250, 0.72, -1);
  const nz = noise2(404);
  const tone = (x, y) => 0.25 + 0.75 * Math.max(0, Math.min(1, 0.55 + 1.3 * nz((x - 200) / 70, (y - 220) / 70)));
  return { bg: INK.night, ink: INK.moon, body:
    E.engrave({ guides: E.concentric(360, 360, 3, 262, 4.4, { ripple: 0.8, lobes: 7 }),
      cover: E.cut(f, 7, tone), weight: 3.4, color: INK.moon })
    + G(INK.moon, 0.7, `<circle cx="360" cy="360" r="282"/>`) };
});

/* 05 — the night of members. Every member is a small moon at the phase of
   their balance, scattered over the dark the way the exchange actually is:
   most near the middle, a few far out. */
plate("05-notte-dei-soci", 1080, 720, (r) => {
  const out = [];
  let sum = 0;
  const pts = [];
  for (let i = 0; i < 46; i++) {
    const h = i === 45 ? -sum : Math.round((r() + r() + r() - 1.5) * 8) / 2;
    sum += h;
    pts.push({ x: 60 + r() * 960, y: 60 + r() * 600, s: 8 + r() * 26, h });
  }
  for (const p of pts) {
    const red = Math.abs(p.h) >= 4;
    out.push(print(moon(p.x, p.y, p.s, litOf(p.h, 8), p.h < 0 ? -1 : 1), 0, 0, 1080, 720,
      { cell: 2.6, falloff: 3.5, spread: 0.55, grain: 0.12, stray: 0, angle: red ? 75 : 15, seed: Math.round(p.x),
        color: red ? INK.red : INK.moon }));
  }
  return { bg: INK.night, ink: INK.moon, body: out.join("") };
}, 505);

/* 06 — the eclipse. The moon passing in front of the light it borrows, on
   two plates: the corona in red, the moon a disc of night. */
plate("06-eclissi", 720, 720, () => {
  const corona = sSub(sDisc(360, 360, 230), sDisc(378, 352, 214));
  return { bg: INK.night, ink: INK.moon, body:
    print(sGrow(corona, 4), 0, 0, 720, 720,
      { cell: 4.8, falloff: 26, spread: 0.6, grain: 0.24, angle: 75, seed: 61, color: INK.red })
    + print(corona, 0, 0, 720, 720,
      { cell: 4.8, falloff: 7, spread: 0.52, grain: 0.18, angle: 15, seed: 62, color: INK.moon })
    + ticks(360, 360, 300, 24, 5, INK.moon) };
});

run(P, process.argv);
