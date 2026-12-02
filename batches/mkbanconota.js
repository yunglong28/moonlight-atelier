/* MOONLIGHT — BANCONOTA. Plates 07–12.
 *
 * The hour has had a banknote for almost two hundred years: Owen's labour
 * notes (1832, "two hours"), the Ithaca HOURS, Weiner's hour note for e-flux.
 * This batch prints Moonlight's with the graver rather than the copier — the
 * rose engine for the ground, line weight for the image — so the note looks
 * like money from a bank that does not issue money.
 *
 *   node batches/mkbanconota.js
 */
const S = require("../lib/_sheet.js");
const F = require("../lib/_field.js");
const B = require("../lib/_bodies.js");
const E = require("../lib/_engrave.js");
const K = require("../lib/_bank.js");
const { INK, n, G, place, run, reg, band, frame, print, swipe } = S;
const { screen, sDisc, sRing, sSub, sGrow, sUnion, noise2 } = F;
const { moon, rosette, hourRing } = Object.assign({}, B, K);

const P = [];
const plate = (name, w, h, draw, seed) => P.push({ name, w, h, draw, seed });

/* the portrait every note needs. This one is the moon, engraved in rings,
   the maria laid in as tone */
const portrait = (cx, cy, R, lit, side, color, seed, weight) => {
  const nz = noise2(seed);
  const tone = (x, y) => 0.25 + 0.75 * Math.max(0, Math.min(1, 0.55 + 1.3 * nz((x - cx) / (R * 0.28), (y - cy) / (R * 0.28))));
  return E.engrave({ guides: E.concentric(cx, cy, 2, R + 4, Math.max(2.4, R / 60), { ripple: 0.6, lobes: 7 }),
    cover: E.cut(moon(cx, cy, R, lit, side), 5, tone), weight: weight || Math.max(1.6, R / 72), color });
};

/* 07 — the rosette. The rose engine alone: twenty-four epitrochoids, each
   turned a little, in the note red on the day paper. */
plate("07-rosetta", 720, 720, () => ({ bg: INK.moon, body:
  E.stroke(rosette(360, 360, { R: 175, r: 25, d: 70, count: 9, steps: 1400 }), INK.red, 0.8)
  + E.stroke(rosette(360, 360, { R: 60, r: 12, d: 28, count: 7, steps: 700 }), INK.toner, 0.6)
  + G(INK.toner, 0.8, `<circle cx="360" cy="360" r="300"/>`) }));

/* 08 — the hour note. One hour, on a note sized like money (2.35 : 1). */
plate("08-nota-ora", 1180, 500, () => {
  const out = [];
  out.push(K.noteFrame(30, 30, 1120, 440, { color: INK.toner, band: 20 }));
  out.push(E.stroke(rosette(900, 250, { R: 150, r: 25, d: 34, count: 8, steps: 1200, scale: 0.96 }), INK.red, 0.6));
  out.push(`<circle cx="900" cy="250" r="136" fill="${INK.moon}"/>`);
  out.push(portrait(900, 250, 128, 0.62, -1, INK.toner, 81));
  out.push(K.say(84, 160, "MOONLIGHT", { face: "display", size: 74, weight: 700, color: INK.toner }));
  out.push(K.caption(88, 196, "Time Exchange · Berlin", INK.toner, { size: 12 }));
  out.push(K.say(84, 360, "1", { face: "display", size: 170, weight: 700, color: INK.red }));
  out.push(K.say(196, 360, "HOUR", { face: "display", size: 82, weight: 700, color: INK.toner }));
  out.push(K.caption(88, 408, "Issued against an hour given · not transferable · no interest", INK.toner, { size: 10 }));
  out.push(K.serial(1110, 92, "MTE", 127, INK.red, { anchor: "end" }));
  out.push(K.serial(88, 448, "MTE", 127, INK.toner, { size: 12 }));
  return { bg: INK.moon, trim: false, body: out.join("") };
});

/* 09 — the same note after dark: knocked out, the portrait in silver */
plate("09-nota-ora-notte", 1180, 500, () => {
  const out = [];
  out.push(K.noteFrame(30, 30, 1120, 440, { color: INK.moon, band: 20 }));
  out.push(E.stroke(rosette(900, 250, { R: 150, r: 25, d: 34, count: 8, steps: 1200, scale: 0.96 }), INK.silver, 0.6));
  out.push(`<circle cx="900" cy="250" r="136" fill="${INK.night}"/>`);
  out.push(portrait(900, 250, 128, 0.62, -1, INK.moon, 81));
  out.push(K.say(84, 160, "MOONLIGHT", { face: "display", size: 74, weight: 700, color: INK.moon }));
  out.push(K.caption(88, 196, "Time Exchange · Berlin", INK.moon, { size: 12 }));
  out.push(K.say(84, 360, "1", { face: "display", size: 170, weight: 700, color: INK.acid }));
  out.push(K.say(196, 360, "HOUR", { face: "display", size: 82, weight: 700, color: INK.moon }));
  out.push(K.serial(1110, 92, "MTE", 127, INK.silver, { anchor: "end" }));
  return { bg: INK.night, ink: INK.moon, trim: false, body: out.join("") };
});

/* 10 — the security ground. Wave lines across the sheet, and the moon taken
   out of them: the image is only where the lines are not. */
plate("10-fondo", 720, 720, () => {
  const m = moon(360, 360, 220, 0.4);
  const ground = (x, y) => (m(x, y) < 0 ? 0 : 1);
  return { bg: INK.moon, body:
    E.engrave({ guides: E.wave(0, 0, 720, 720, 5, 6, 90, { drift: 0.22, angle: -8 }), cover: ground, weight: 2.6, color: INK.toner })
    + E.engrave({ guides: E.wave(0, 0, 720, 720, 5, 5, 70, { drift: 0.3, angle: 82 }), cover: (x, y) => (m(x, y) < 0 ? 0.55 : 0), weight: 2.2, color: INK.red }) };
});

/* 11 — the seal. A rosette in a ring of hours; stamped across the note's
   signature the way a bank stamps it, in red. */
plate("11-sigillo", 640, 640, () => ({ bg: INK.moon, body:
  E.stroke(rosette(320, 320, { R: 120, r: 20, d: 52, count: 8, steps: 1000 }), INK.red, 0.8)
  + K.hourRing(320, 320, 236, INK.red, { hours: 24, tick: 8, w: 1.4 })
  + G(INK.red, 2.4, `<circle cx="320" cy="320" r="268"/>`)
  + G(INK.red, 1, `<circle cx="320" cy="320" r="252"/>`)
  + `<defs><path id="arc11" d="M 320 320 m -252 0 a 252 252 0 1 1 504 0 a 252 252 0 1 1 -504 0"/></defs>`
  + `<text font-family="'Moonlight Display', 'Archivo Narrow', sans-serif" font-weight="700" font-size="26" letter-spacing="0.12em" fill="${INK.red}"><textPath href="#arc11" startOffset="2%">MOONLIGHT TIME EXCHANGE · BERLIN · MMXXVII ·</textPath></text>`
  + `<text x="320" y="337" text-anchor="middle" font-family="'Moonlight Display', 'Archivo Narrow', sans-serif" font-weight="700" font-size="40" fill="${INK.toner}">1 H</text>` }));

/* 12 — the rose engine's sheet: nine settings of the same machine, so a new
   note picks its ground from the table and not from taste */
plate("12-matrice", 960, 960, () => {
  const out = [];
  const set = [[175, 25, 70], [150, 25, 34], [120, 20, 52], [160, 32, 90], [140, 20, 20], [126, 18, 64], [180, 30, 110], [100, 25, 60], [168, 24, 40]];
  set.forEach(([R, r, d], i) => {
    const cx = 160 + (i % 3) * 320, cy = 160 + Math.floor(i / 3) * 320;
    const k = 120 / (R + r + d);
    out.push(E.stroke(rosette(cx, cy, { R, r, d, count: 8, steps: 1000, scale: k }), i === 4 ? INK.red : INK.toner, 0.5));
    out.push(frame(cx - 150, cy - 150, 300, 300, INK.toner, 0.6));
    out.push(K.caption(cx - 140, cy + 140, `R ${R} · r ${r} · d ${d}`, INK.toner, { size: 9 }));
  });
  return { bg: INK.moon, body: out.join("") };
});

run(P, process.argv);
