/* MOONLIGHT — FAMIGLIA. Plates 28–31: the marks.
 *
 * A family with no head: four forms, none leading, each
 * chosen by where it is going. Built as fields, so each goes through the
 * same press as the bodies.
 *
 *   figura   the Clessidra — two moons, one hour. A square to fill.
 *   sigla    the Metà — one moon, two members. Small and repeated.
 *   segno    the arc of the eclipse. Crosses a layout and leaves the sheet.
 *   lockup   the Metà between the two halves of the name. Its type is
 *            Alessandro's face; until it arrives the words are blocks.
 *
 *   node batches/mkfamiglia.js
 */
const S = require("../lib/_sheet.js");
const F = require("../lib/_field.js");
const K = require("../lib/_bank.js");
const M = require("../lib/_marks.js");
const { INK, n, G, place, run } = S;
const { screen } = F;
const { FAMILY, clessidra, meta, segno } = M;

const P = [];
const plate = (name, w, h, draw, seed) => P.push({ name, w, h, draw, seed });

const FLAT = { cell: 1.3, falloff: 1.2, spread: 0.78, grain: 0, stray: 0 };
const PULLS = [
  { label: "Flat", bg: INK.moon, ink: INK.toner, o: FLAT },
  { label: "Screened", bg: INK.moon, ink: INK.toner, o: { cell: 4, falloff: 6, spread: 0.54, grain: 0.18 } },
  { label: "Over-inked", bg: INK.moon, ink: INK.toner, o: { cell: 6.4, falloff: 13, spread: 0.7, grain: 0.24 } },
  { label: "Knocked out", bg: INK.night, ink: INK.moon, o: { cell: 4, falloff: 6, spread: 0.54, grain: 0.18 } },
];
/* a mark field printed into a w×h window at (x, y) */
const pull = (x, y, w, h, sdf, o, color, seed) =>
  place(x, y, screen(Object.assign({ x: 0, y: 0, w, h, sdf, angle: 15, seed, color }, o)));

/* 28 — the family, each at work */
plate("28-famiglia", 1600, 620, () => {
  const o = [];
  /* figura: a square */
  o.push(`<rect x="40" y="60" width="360" height="360" fill="${INK.night}"/>`);
  o.push(pull(40, 60, 360, 360, FAMILY.figura.f(180, 180, 140), PULLS[3].o, INK.moon, 281));
  /* sigla: small, in a row, at the foot of a strip */
  o.push(`<rect x="440" y="60" width="300" height="360" fill="${INK.moon}"/>`);
  for (let i = 0; i < 5; i++) o.push(pull(460 + i * 54, 340, 48, 48, meta(24, 24, 16), FLAT, INK.toner, 282 + i));
  o.push(pull(470, 90, 240, 240, meta(120, 120, 96), FLAT, INK.toner, 288));
  /* segno: across a wide sheet, leaving it */
  o.push(`<rect x="780" y="60" width="780" height="360" fill="${INK.moon}"/>`);
  o.push(`<svg x="780" y="60" width="780" height="360" overflow="hidden">` + pull(0, 0, 780, 360, segno(260, 300, 470), PULLS[1].o, INK.red, 289) + `</svg>`);
  /* the four names */
  [["Figura", 40], ["Sigla", 440], ["Segno", 780]].forEach(([t, x]) => o.push(K.caption(x, 450, t, INK.toner, { size: 12 })));
  o.push(K.caption(40, 472, "avatar · sticker · stamp · icon", INK.toner, { size: 9 }));
  o.push(K.caption(440, 472, "receipts · margins · seals", INK.toner, { size: 9 }));
  o.push(K.caption(780, 472, "posters · slides · motion · bleeds", INK.toner, { size: 9 }));
  /* lockup: the construction, type as blocks until the face arrives */
  const ly = 520;
  o.push(`<rect x="40" y="${ly}" width="300" height="56" fill="${INK.grey}"/>`);
  o.push(pull(352, ly - 8, 72, 72, meta(36, 36, 30), FLAT, INK.toner, 290));
  o.push(`<rect x="436" y="${ly}" width="250" height="56" fill="${INK.grey}"/>`);
  o.push(K.caption(40, ly + 82, "Lockup · MOON | Sigla | LIGHT · proportions set when Moonlight Display arrives", INK.toner, { size: 9 }));
  return { bg: "#f3f1ea", body: o.join("") };
});

/* 29 — the hour running. The Figura is generative: t is how much of the
   hour has passed from the upper moon into the lower. The light is always
   one moon. */
plate("29-un-ora", 1600, 300, () => {
  const o = [];
  for (let i = 0; i < 9; i++) {
    const t = i / 8, x = 40 + i * 172;
    o.push(pull(x, 40, 160, 180, clessidra(80, 90, 70, t), PULLS[3].o, INK.moon, 291 + i));
    o.push(K.say(x + 80, 262, `${Math.round(t * 60)}′`, { anchor: "middle", size: 14, weight: 600, color: INK.silver }));
  }
  return { bg: INK.night, ink: INK.moon, body: o.join("") };
});

/* 30 — through the press. The three drawn forms, the four pulls. These are
   the only four. */
plate("30-stampa", 1100, 860, () => {
  const o = [];
  const forms = [["Figura", (c) => clessidra(c, c, 74)], ["Sigla", (c) => meta(c, c, 74)], ["Segno", (c) => segno(c - 120, c + 40, 210)]];
  PULLS.forEach((p, j) => o.push(K.caption(200 + j * 220, 50, p.label, INK.toner)));
  forms.forEach(([name, f], i) => {
    const y = 76 + i * 256;
    o.push(K.say(40, y + 110, name, { face: "display", size: 28, weight: 700 }));
    PULLS.forEach((p, j) => {
      const x = 200 + j * 220;
      o.push(`<rect x="${x}" y="${y}" width="200" height="200" fill="${p.bg}"/>`);
      o.push(`<svg x="${x}" y="${y}" width="200" height="200" overflow="hidden">` + pull(0, 0, 200, 200, f(100), p.o, p.ink, 300 + i * 4 + j) + `</svg>`);
    });
  });
  return { bg: "#f3f1ea", body: o.join("") };
});

/* 31 — clear space and the smallest sizes on screen. The unit x is a
   quarter of the mark's diameter; nothing enters it. Measured at 1×: the
   Figura's rim is 1/44 of its height, so under 44 px only the sand reads,
   and under 24 px the two moons merge. The Sigla's gap is 1/10 of its
   width and stays open down to 12 px. Print minimums depend on the press
   and are set per medium. */
plate("31-misure", 1400, 640, () => {
  const o = [];
  const unit = (cx, cy, R, label) => {
    const x = R * 0.5;                                         /* a quarter of the diameter */
    o.push(G(INK.red, 0.8, `<rect x="${n(cx - R - x)}" y="${n(cy - R - x)}" width="${n(2 * (R + x))}" height="${n(2 * (R + x))}" stroke-dasharray="4 4"/>`));
    o.push(G(INK.red, 0.8, `<line x1="${n(cx + R)}" y1="${n(cy - R - x / 2)}" x2="${n(cx + R + x)}" y2="${n(cy - R - x / 2)}"/>`));
    o.push(K.say(cx + R + x / 2, cy - R - x / 2 - 6, "x", { anchor: "middle", size: 13, weight: 600, color: INK.red }));
    o.push(K.caption(cx - R - x, cy + R + x + 26, label, INK.toner, { size: 10 }));
  };
  o.push(pull(60, 60, 240, 240, clessidra(120, 120, 96), FLAT, INK.toner, 311)); unit(180, 180, 96, "Figura · x = ¼ of the diameter");
  o.push(pull(440, 60, 240, 240, meta(120, 120, 96), FLAT, INK.toner, 312)); unit(560, 180, 96, "Sigla · x = ¼ of the diameter");
  /* smallest sizes, flat, at real pixels; red = below the minimum */
  const sizes = [64, 48, 32, 24, 16, 12];
  const base = (f) => screen(Object.assign({ x: 0, y: 0, w: 200, h: 200, sdf: f, angle: 15, seed: 313, color: INK.toner }, FLAT));
  const fig = base(clessidra(100, 100, 92)), sig = base(meta(100, 100, 92));
  let x = 820;
  sizes.forEach((s) => {
    const k = s / 184;
    o.push(place(x - 8 * k, 110 - 8 * k, `<g transform="scale(${n(k)})">${fig}</g>`));
    o.push(K.caption(x, 196, `${s}`, s < 24 ? INK.red : INK.toner, { size: 10 }));
    o.push(place(x - 8 * k, 250 - 8 * k, `<g transform="scale(${n(k)})">${sig}</g>`));
    o.push(K.caption(x, 336, `${s}`, s < 12 ? INK.red : INK.toner, { size: 10 }));
    x += s + 34;
  });
  o.push(K.caption(820, 380, "Screen, flat: Figura ≥ 24 px · Sigla ≥ 12 px", INK.toner, { size: 10 }));
  o.push(K.caption(820, 400, "Figura rim = 1/44 of the height · Sigla gap = 1/10 of the width", INK.toner, { size: 10 }));
  return { bg: "#f3f1ea", body: o.join("") };
});

run(P, process.argv);
