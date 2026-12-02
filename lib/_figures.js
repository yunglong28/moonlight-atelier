/* MOONLIGHT ATELIER — bodies taken from the references.
 *
 * NUOVE REF gathered thirty images of other times: clocks that count wrong,
 * calendars that are not weeks, the eight hours that belong to nobody's
 * employer, and the gods who kept the books. Research rule 2 applies here:
 * borrow functions, not faces. Each body below is the working part of one
 * reference — its count, its division, its pointer — drawn as a distance
 * field, so the press, the graver and the appetite take it like any moon.
 *
 *   decimale    Destigny's decimal dial, 1798–1805: ten hours, a hundred minutes
 *   cinque      the Soviet nepreryvka, 1929–30: a five-day week, one day missing
 *   otto        IWW, 1912: eight hours work, eight rest, eight for what we will
 *   ecate       Hecate's three moons: waxing, full, waning
 *   aion        Aion's hoop: the twelve signs, the moon riding inside them
 *   marea       the tide clock: a dial that reads the moon's water
 *   astrolabio  the astrolabe: mater, rete, alidade
 *   cartellino  the time card from a punch clock: a week of slots
 *
 * Every function takes a centre and a radius (the cartellino a box) and
 * returns a field. None of them draws a face.
 */
const { segDist } = require("./_core.js");
const { sDisc, sRing, sUnion, sSub, sBox } = require("./_field.js");
const { moon } = require("./_bodies.js");

const TAU = Math.PI * 2;
const angOf = (x, y, cx, cy) => Math.atan2(y - cy, x - cx);
/* a radial bar from r0 to r1 at angle a (0 = up, clockwise), w wide */
const spoke = (cx, cy, a, r0, r1, w) => {
  const t = a - Math.PI / 2, c = Math.cos(t), s = Math.sin(t);
  const seg = { x1: cx + c * r0, y1: cy + s * r0, x2: cx + c * r1, y2: cy + s * r1, w };
  return (x, y) => segDist(x, y, seg);
};
/* an annulus with straight gaps cut across it: `n` sectors, `gap` px wide */
function sectors(cx, cy, r0, r1, count, gap, turn) {
  const ring = sRing(cx, cy, (r0 + r1) / 2, r1 - r0);
  const cuts = [];
  for (let i = 0; i < count; i++) cuts.push(spoke(cx, cy, (i / count) * TAU + (turn || 0), r0 - 2, r1 + 2, gap));
  return sSub(ring, sUnion(...cuts));
}
/* is a point inside the sector that starts at a0 and spans `span` (0 = up, clockwise) */
const inSector = (x, y, cx, cy, a0, span) =>
  ((angOf(x, y, cx, cy) + Math.PI / 2 - a0) % TAU + TAU) % TAU <= span;
/* a filled body turned into its own outline, `t` wide, drawn just inside the edge */
const hollow = (f, t) => (x, y) => Math.abs(f(x, y) + t) - t;

/* Destigny's dial. Ten hours at the rim, a hundred minutes inside them, one
   hand. `hour` runs 0..10 and may carry its minutes as a fraction. */
function decimale(cx, cy, R, o) {
  const opt = Object.assign({ hour: 3.3 }, o);
  const rim = sRing(cx, cy, R * 0.97, R * 0.06);
  const hours = [], mins = [];
  for (let i = 0; i < 10; i++) hours.push(spoke(cx, cy, (i / 10) * TAU, R * 0.66, R * 0.88, R * 0.075));
  for (let i = 0; i < 100; i++) if (i % 10) mins.push(spoke(cx, cy, (i / 100) * TAU, R * 0.56, R * 0.62, R * 0.018));
  const hand = spoke(cx, cy, (opt.hour / 10) * TAU, -R * 0.1, R * 0.8, R * 0.05);
  return sUnion(rim, ...hours, ...mins, hand, sDisc(cx, cy, R * 0.07));
}

/* The continuous week. Five days round a ring, each group of workers resting
   on its own one, so the factory never stops. `rest` is the day that is not
   there: the gap in the ring is the only rest the calendar shows. */
function cinque(cx, cy, R, o) {
  const opt = Object.assign({ rest: 2 }, o);
  const ring = sectors(cx, cy, R * 0.56, R, 5, R * 0.07, 0);
  const open = hollow(ring, R * 0.022);                      /* the resting day keeps its outline */
  const a0 = ((((opt.rest | 0) % 5) + 5) % 5 / 5) * TAU;
  return (x, y) => (inSector(x, y, cx, cy, a0, TAU / 5) ? open(x, y) : ring(x, y));
}

/* Eight hours. The disc in three; the third that belongs to nobody's
   employer is left open — drawn, not filled. `share` picks which third. */
function otto(cx, cy, R, o) {
  const opt = Object.assign({ share: 2 }, o);
  const g = R * 0.06;
  const cuts = sUnion(spoke(cx, cy, 0, -1, R + 2, g), spoke(cx, cy, TAU / 3, -1, R + 2, g),
    spoke(cx, cy, (2 * TAU) / 3, -1, R + 2, g), sDisc(cx, cy, g * 1.2));
  const thirds = sSub(sDisc(cx, cy, R), cuts);
  const open = hollow(thirds, R * 0.024);
  const a0 = (((((opt.share | 0) % 3) + 3) % 3) / 3) * TAU;
  return (x, y) => (inSector(x, y, cx, cy, a0, TAU / 3) ? open(x, y) : thirds(x, y));
}

/* Hecate's moons, the threshold read three ways: waxing, full, waning. The
   crescents turn their backs on the full one. */
function ecate(cx, cy, R, o) {
  const opt = Object.assign({ lit: 0.3 }, o);
  const r = R * 0.36, gap = R * 0.06, off = r * 2 + gap;
  return sUnion(moon(cx - off, cy, r, opt.lit, 1), sDisc(cx, cy, r), moon(cx + off, cy, r, opt.lit, -1));
}

/* Aion's hoop. The zodiac as a band cut in twelve, and inside it the moon
   at one sign, at one phase — the long time and the short. */
function aion(cx, cy, R, o) {
  const opt = Object.assign({ sign: 3, lit: 0.6 }, o);
  const band = sectors(cx, cy, R * 0.82, R, 12, R * 0.035, 0);
  const a = ((opt.sign + 0.5) / 12) * TAU - Math.PI / 2, rr = R * 0.6;
  return sUnion(band, moon(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, R * 0.15, opt.lit, 1));
}

/* The tide clock: a rim, the water inside it at the height the moon has
   pulled it to, and the one hand. `phase` 0 is low water, 0.5 high. */
function marea(cx, cy, R, o) {
  const opt = Object.assign({ phase: 0.3, swell: 0.06 }, o);
  const rim = sRing(cx, cy, R * 0.96, R * 0.07);
  const inner = sDisc(cx, cy, R * 0.86);
  const level = cy + R * 0.7 * Math.cos(opt.phase * TAU);
  const water = (x, y) => level + R * opt.swell * Math.sin(((x - cx) / R) * 5.2 + opt.phase * 9) - y;
  const sea = (x, y) => Math.max(inner(x, y), water(x, y));
  const hand = spoke(cx, cy, opt.phase * TAU, -R * 0.08, R * 0.74, R * 0.045);
  return sUnion(rim, sea, hand, sDisc(cx, cy, R * 0.07));
}

/* The astrolabe: a mater graduated in degrees, a throne at the top, the rete
   (the ecliptic off-centre, and a few star pointers) and the alidade across
   it all. `turn` is the rete's turn, 0..1. */
function astrolabio(cx, cy, R, o) {
  const opt = Object.assign({ turn: 0.12, stars: 7 }, o);
  const r = R * 0.86;
  const mater = sRing(cx, cy, r * 0.97, R * 0.05);
  const deg = [];
  for (let i = 0; i < 72; i++) deg.push(spoke(cx, cy, (i / 72) * TAU, r * (i % 6 ? 0.86 : 0.8), r * 0.94, R * 0.012));
  const throne = sUnion(sDisc(cx, cy - r - R * 0.08, R * 0.08), spoke(cx, cy, 0, r * 0.95, r + R * 0.04, R * 0.1));
  const ta = opt.turn * TAU, ex = cx + Math.sin(ta) * r * 0.24, ey = cy - Math.cos(ta) * r * 0.24;
  const ecliptic = sRing(ex, ey, r * 0.6, R * 0.035);
  const pts = [];
  for (let i = 0; i < opt.stars; i++) {
    const a = ta + (i / opt.stars) * TAU + 0.4, rr = r * (0.42 + ((i * 37) % 5) * 0.08);
    const sx = cx + Math.sin(a) * rr, sy = cy - Math.cos(a) * rr;
    pts.push((x, y) => segDist(x, y, { x1: cx + Math.sin(a) * rr * 0.75, y1: cy - Math.cos(a) * rr * 0.75, x2: sx, y2: sy, w: R * 0.022 }));
    pts.push(sDisc(sx, sy, R * 0.028));
  }
  const alidade = (x, y) => segDist(x, y, { x1: cx - Math.cos(ta + 0.7) * r, y1: cy - Math.sin(ta + 0.7) * r,
    x2: cx + Math.cos(ta + 0.7) * r, y2: cy + Math.sin(ta + 0.7) * r, w: R * 0.05 });
  return sUnion(mater, ...deg, throne, ecliptic, ...pts, alidade, sDisc(cx, cy, R * 0.05));
}

/* The time card. Seven days down, four punches across (in, out, in, out);
   `worked` of the 28 slots are stamped, the rest are left as frames. The
   card is a box, not a disc: x, y, w, h. */
function cartellino(x0, y0, w, h, o) {
  const opt = Object.assign({ worked: 17, seed: 7 }, o);
  const cols = 4, rows = 7, mx = w * 0.12, my = h * 0.1;
  const cw = (w - 2 * mx) / cols, rh = (h - 2 * my) / rows;
  const edge = sBox(x0, y0, w, h), line = Math.min(w, h) * 0.012;
  const card = (x, y) => Math.abs(edge(x, y)) - line;
  /* which slots were punched: a fixed walk off the seed, never Math.random */
  let s = (opt.seed | 0) * 7919 + 1;
  const order = [];
  for (let i = 0; i < cols * rows; i++) order.push(i);
  for (let i = order.length - 1; i > 0; i--) {
    s = (s * 16807) % 2147483647;
    const j = s % (i + 1); [order[i], order[j]] = [order[j], order[i]];
  }
  const punched = new Set(order.slice(0, Math.max(0, Math.min(cols * rows, opt.worked | 0))));
  const slots = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const bx = x0 + mx + c * cw + cw * 0.12, by = y0 + my + r * rh + rh * 0.18;
    const b = sBox(bx, by, cw * 0.76, rh * 0.64);
    slots.push(punched.has(r * cols + c) ? b : (x, y) => Math.abs(b(x, y)) - line * 0.6);
  }
  const rule = (x, y) => segDist(x, y, { x1: x0 + mx, y1: y0 + my * 0.55, x2: x0 + w - mx, y2: y0 + my * 0.55, w: line * 2 });
  return sUnion(card, rule, ...slots);
}

module.exports = { decimale, cinque, otto, ecate, aion, marea, astrolabio, cartellino, sectors, spoke, hollow };
