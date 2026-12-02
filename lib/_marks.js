/* MOONLIGHT ATELIER — mark candidates.
 *
 * The marks are built as fields from the start, so each can be cut flat,
 * screened, over-inked or knocked out by the same press as everything else.
 * Every candidate is a function of (cx, cy, R) → a distance field; none of
 * them is final until one is chosen.
 *
 *   fase       the moon at a phase: the balance itself
 *   eclissi    the moon passing in front of the light it borrows
 *   quadrante  the moon as the hand of a night dial
 *   clessidra  two moons stacked: an hourglass whose sand is light
 *   meta       the full moon cut in two and passed between two members
 */
const { segDist } = require("./_core.js");
const { sDisc, sUnion, sSub, sShift } = require("./_field.js");
const { moon } = require("./_bodies.js");

/* a field turned about a point */
const turn = (f, cx, cy, deg) => {
  const a = (-deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  return (x, y) => { const dx = x - cx, dy = y - cy; return f(cx + dx * c - dy * s, cy + dx * s + dy * c); };
};

const fase = (cx, cy, R) => moon(cx, cy, R, 0.3);

const eclissi = (cx, cy, R) => sSub(sDisc(cx, cy, R), sDisc(cx - R * 0.16, cy - R * 0.06, R * 0.9));

function quadrante(cx, cy, R) {
  const ticks = [];
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2 - Math.PI / 2, long = i % 6 === 0;
    const r0 = R * (long ? 0.8 : 0.87), r1 = R;
    ticks.push((x, y) => segDist(x, y, { x1: cx + Math.cos(a) * r0, y1: cy + Math.sin(a) * r0, x2: cx + Math.cos(a) * r1, y2: cy + Math.sin(a) * r1, w: R * (long ? 0.07 : 0.04) }));
  }
  return sUnion(moon(cx, cy, R * 0.5, 0.42), ...ticks);
}

/* two moons that touch at a neck. The light runs from the upper into the
   lower; their lit fractions always add to one moon — one hour, shared.
   `t` is how much of the hour has run (0 = all above, 1 = all below). */
function clessidra(cx, cy, R, t) {
  const run = t === undefined ? 0.36 : t;
  const r = R * 0.5, w = R * 0.045;
  const ct = cy - r, cb = cy + r;                                 /* two moons, touching at the neck */
  const rim = (c) => (x, y) => Math.abs(Math.hypot(x - cx, y - c) - (r - w / 2)) - w / 2;
  const top = turn(moon(cx, ct, r, 1 - run), cx, ct, 90);         /* lit from below */
  const bot = turn(moon(cx, cb, r, run), cx, cb, 90);
  const parts = [rim(ct), rim(cb)];
  if (run < 0.999) parts.push(top);
  if (run > 0.001) parts.push(bot);
  return sUnion(...parts);
}

/* the full moon in two halves, pulled apart and set out of step */
const meta = (cx, cy, R) => sUnion(
  sShift(moon(cx, cy, R, 0.5, -1), -R * 0.1, -R * 0.06),
  sShift(moon(cx, cy, R, 0.5, 1), R * 0.1, R * 0.06));

/* the stroke: the thin crescent of an eclipse, drawn big enough to cross a
   layout and leave the sheet */
const segno = (cx, cy, R) => sSub(sDisc(cx, cy, R), sDisc(cx - R * 0.09, cy - R * 0.03, R * 0.95));

/* the family. No head: each is chosen by where it is going */
const FAMILY = {
  figura: { name: "Figura", f: (cx, cy, R) => clessidra(cx, cy, R), use: "a square to fill: avatar, sticker, stamp, app icon" },
  sigla: { name: "Sigla", f: meta, use: "small and repeated: receipts, margins, seals, footers" },
  segno: { name: "Segno", f: segno, use: "crosses a layout, bleeds off the sheet: posters, slides, motion" },
  lockup: { name: "Lockup", f: meta, use: "when the name has to be read: covers, signage, credits" },
};

const CANDIDATES = [
  { id: "fase", name: "Fase", f: fase, note: "the balance itself" },
  { id: "eclissi", name: "Eclissi", f: eclissi, note: "borrowed light" },
  { id: "quadrante", name: "Quadrante", f: quadrante, note: "the moon as the hand" },
  { id: "clessidra", name: "Clessidra", f: clessidra, note: "two moons, one hour" },
  { id: "meta", name: "Metà", f: meta, note: "one moon, two members" },
];

module.exports = { turn, fase, eclissi, quadrante, clessidra, meta, segno, FAMILY, CANDIDATES };
