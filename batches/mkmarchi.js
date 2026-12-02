/* MOONLIGHT — MARCHI. Plate 27: the mark candidates through the press.
 *
 * Five fields, each pulled the four ways the identity prints — flat, screened,
 * over-inked, knocked out of the night — and then shrunk to the sizes where a
 * mark either holds or closes up. Nothing here is the mark yet; this is the
 * sheet it is chosen from.
 *
 *   node batches/mkmarchi.js
 */
const S = require("../lib/_sheet.js");
const F = require("../lib/_field.js");
const K = require("../lib/_bank.js");
const { CANDIDATES } = require("../lib/_marks.js");
const { INK, n, G, place, run } = S;
const { screen } = F;

const P = [];
const plate = (name, w, h, draw, seed) => P.push({ name, w, h, draw, seed });

/* the four pulls, on a 200 px cell; the house settings for each */
const PULLS = [
  { id: "flat", label: "Flat", bg: INK.moon, ink: INK.toner, o: { cell: 1.3, falloff: 1.2, spread: 0.78, grain: 0, stray: 0 } },
  { id: "screen", label: "Screened", bg: INK.moon, ink: INK.toner, o: { cell: 4, falloff: 6, spread: 0.54, grain: 0.18 } },
  { id: "over", label: "Over-inked", bg: INK.moon, ink: INK.toner, o: { cell: 6.4, falloff: 13, spread: 0.7, grain: 0.24 } },
  { id: "night", label: "Knocked out", bg: INK.night, ink: INK.moon, o: { cell: 4, falloff: 6, spread: 0.54, grain: 0.18 } },
];
const C = 200, R = 74;

plate("27-marchi", 1400, 1290, () => {
  const out = [];
  const X0 = 190, Y0 = 92;
  PULLS.forEach((p, j) => out.push(K.caption(X0 + j * 220, 64, p.label, INK.toner)));
  out.push(K.caption(X0 + 4 * 220 + 10, 64, "48 · 24 · 16 px", INK.toner));
  CANDIDATES.forEach((m, i) => {
    const y = Y0 + i * 236;
    out.push(K.say(36, y + 96, m.name, { face: "display", size: 30, weight: 700 }));
    out.push(K.caption(36, y + 122, m.note, INK.toner, { size: 10 }));
    PULLS.forEach((p, j) => {
      const x = X0 + j * 220;
      out.push(`<rect x="${x}" y="${y}" width="${C}" height="${C}" fill="${p.bg}"/>`);
      out.push(place(x, y, screen(Object.assign({ x: 0, y: 0, w: C, h: C, sdf: m.f(C / 2, C / 2, R), angle: 15, seed: 270 + i * 4 + j, color: p.ink }, p.o))));
    });
    /* the minimum sizes: the flat cut, scaled */
    const flat = screen(Object.assign({ x: 0, y: 0, w: C, h: C, sdf: m.f(C / 2, C / 2, R), angle: 15, seed: 299 + i, color: INK.toner }, PULLS[0].o));
    const xs = X0 + 4 * 220 + 10;
    [[48, 0], [24, 66], [16, 104]].forEach(([s, dx]) => {
      const k = s / (2 * R);
      out.push(place(xs + dx - (C / 2 - R) * k, y + 76 - (C / 2 - R) * k, `<g transform="scale(${n(k)})">${flat}</g>`));
    });
  });
  return { bg: "#f3f1ea", body: out.join("") };
});

run(P, process.argv);
