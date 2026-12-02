/* MOONLIGHT — EFFEMERIDE. Plates 19–22.
 *
 * The speculative register. Time is stretched both ways at once — the
 * nanosecond of the trading machine, the billion years of deep time — and
 * the exchange pins one hour in the middle of it and refuses to let it move.
 * The figures here are computed, not drawn: the lunar ephemeris is the
 * synodic month counted from the new moon of 6 January 2000.
 *
 *   node batches/mkeffemeride.js
 */
const S = require("../lib/_sheet.js");
const F = require("../lib/_field.js");
const B = require("../lib/_bodies.js");
const E = require("../lib/_engrave.js");
const K = require("../lib/_bank.js");
const { INK, n, G, place, run, reg, band, frame, print, swipe, ticks } = S;
const { screen, sDisc, sUnion, sGrow } = F;
const { moon, orbit, tide } = B;

const P = [];
const plate = (name, w, h, draw, seed) => P.push({ name, w, h, draw, seed });

/* the moon on a given day: age in days and the lit fraction */
const SYN = 29.530588853, REF = Date.UTC(2000, 0, 6, 18, 14) / 864e5;
const lunar = (y, m, d) => {
  const age = (((Date.UTC(y, m - 1, d, 0, 0) / 864e5 - REF) % SYN) + SYN) % SYN;
  return { age, lit: (1 - Math.cos((2 * Math.PI * age) / SYN)) / 2, waxing: age < SYN / 2 };
};

/* 19 — the ephemeris for transmediale: the nights of 22–31 January 2027,
   each night's moon beside its figures */
plate("19-effemeride", 900, 760, () => {
  const out = [], rows = [];
  for (let d = 22; d <= 31; d++) {
    const L = lunar(2027, 1, d);
    rows.push([`${d}.01.2027`, L.age.toFixed(1), (L.lit * 100).toFixed(0) + "%", L.waxing ? "waxing" : "waning"]);
    const y = 120 + (d - 22) * 58;
    out.push(place(700, y - 24, screen({ x: 0, y: 0, w: 48, h: 48, sdf: moon(24, 24, 20, L.lit, L.waxing ? 1 : -1),
      cell: 2, falloff: 2.5, spread: 0.55, grain: 0.1, stray: 0, angle: 15, seed: d, color: INK.moon })));
  }
  out.push(K.ephemeris(60, 70, [{ label: "Night", w: 200 }, { label: "Age (d)", w: 140, right: true },
    { label: "Lit", w: 140, right: true }, { label: "", w: 160 }], rows, INK.moon, { row: 58, size: 18 }));
  out.push(K.caption(60, 724, "Synodic month 29.5306 d · epoch new moon 06.01.2000 18:14 UTC", INK.silver));
  return { bg: INK.night, ink: INK.moon, body: out.join("") };
});

/* 20 — orbits. Five ellipses, five bodies at their own phase of the year,
   in silver on the night; the moon in red where the exchange opens */
plate("20-orbite", 760, 760, () => {
  const out = [];
  const set = [[300, 120, 0.2, 0.1], [260, 160, -0.5, 0.35], [220, 90, 1.1, 0.62], [180, 140, 0.7, 0.8], [120, 60, -1.2, 0.05]];
  set.forEach(([a, b, rot, t], i) => {
    const o = orbit(380, 380, a, b, { rot, w: 1.6, t, body: i === 2 ? 22 : 9 + i * 2 });
    out.push(print(o.ring, 0, 0, 760, 760, { cell: 2.4, falloff: 2.5, spread: 0.55, grain: 0.1, stray: 0, angle: 15, seed: 70 + i, color: INK.silver }));
    out.push(print(i === 2 ? moon(o.at.x, o.at.y, 22, 0.4) : o.body, 0, 0, 760, 760,
      { cell: 2.6, falloff: 3, spread: 0.55, grain: 0.1, stray: 0, angle: 75, seed: 80 + i, color: i === 2 ? INK.red : INK.moon }));
  });
  return { bg: INK.night, ink: INK.moon, body: out.join("") + reg(380, 380, 10, INK.silver) };
});

/* 21 — the tide. Twelve bands, the sea pulled once a lunar day: deep time
   laid down as strata, engraved */
plate("21-marea", 760, 760, () => {
  const out = [];
  for (let i = 0; i < 12; i++) {
    const f = tide(70 + i * 56, 10 + i * 1.2, 240 - i * 6, i * 0.7, { depth: 30, harm: 0.3 });
    out.push(E.engrave({ guides: E.parallel(0, 40 + i * 56, 760, 80, 3.2, 0, 2), cover: E.cut(f, 3), weight: 2.6, color: i === 7 ? INK.red : INK.toner }));
  }
  return { bg: INK.moon, body: out.join("") };
});

/* 22 — the scale. Time on a logarithm, from the nanosecond to the billion
   years; the exchange keeps one hour, and the hour does not move */
plate("22-scala", 1200, 420, () => {
  const T = [["1 ns", 1e-9], ["1 µs", 1e-6], ["1 ms", 1e-3], ["1 s", 1], ["1 h", 3600], ["1 d", 86400],
    ["1 yr", 3.156e7], ["1 kyr", 3.156e10], ["1 Myr", 3.156e13], ["1 Gyr", 3.156e16]];
  const x0 = 60, x1 = 1140, lo = -9, hi = Math.log10(3.156e16);
  const X = (v) => x0 + ((Math.log10(v) - lo) / (hi - lo)) * (x1 - x0);
  const out = [G(INK.moon, 1.4, `<line x1="${x0}" y1="250" x2="${x1}" y2="250"/>`)];
  for (const [label, v] of T) {
    const x = X(v);
    out.push(G(INK.moon, 1.2, `<line x1="${n(x)}" y1="238" x2="${n(x)}" y2="262"/>`));
    out.push(K.say(x, 296, label, { anchor: "middle", size: 13, weight: 600, track: 0.08, color: label === "1 h" ? INK.acid : INK.moon }));
  }
  /* minor ticks: every decade */
  const minor = [];
  for (let e = -9; e <= 16; e++) minor.push(`<line x1="${n(X(10 ** e))}" y1="244" x2="${n(X(10 ** e))}" y2="256"/>`);
  out.push(G(INK.silver, 0.7, minor.join("")));
  out.push(print(moon(X(3600), 150, 56, 0.5), 0, 0, 1200, 420, { cell: 3, falloff: 4, spread: 0.55, grain: 0.14, angle: 15, seed: 91, color: INK.moon }));
  out.push(G(INK.acid, 1.2, `<line x1="${n(X(3600))}" y1="210" x2="${n(X(3600))}" y2="238"/>`));
  out.push(K.caption(60, 380, "Trading machine", INK.silver));
  out.push(K.caption(1140, 380, "Deep time", INK.silver, { anchor: "end" }));
  return { bg: INK.night, ink: INK.moon, body: out.join("") };
});

run(P, process.argv);
