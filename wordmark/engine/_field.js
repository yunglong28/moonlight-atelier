/* MOONLIGHT ATELIER — fields, and what can be done to one.
 *
 * A body is a distance field: asked about a point, it answers how far
 * outside it the point is (negative inside). That is what lets a week be a
 * ring minus a day, a balance be a disc minus an ellipse, and any of them be
 * put through the copier, the graver or the cutter.
 *
 * Here: the primitives, the screen, and the things the night does to a body.
 * Spread and choke (`sGrow`), a hand that is not machine-true (`sWobble`),
 * and three of Moonlight's own: the terminator (`sShade`, the dark side of a
 * phase laid across any body), craters (`sCraters`, the surface the light
 * falls on) and the tide (`sTide`, everything under a moving water line
 * taken away).
 */
const { INK } = require("./_core.js");
const { halftone, fieldCover } = require("./_press.js");

/* ---- shapes as distance, so they can be cut into each other ------------ */
/* screen() only ever asks "how far outside am I", so a plate can be built
   the way a plate is: one form minus another, the dots stopping at the join.
   sSub(disc, disc) is an eclipse. */
const sDisc = (cx, cy, r) => (x, y) => Math.hypot(x - cx, y - cy) - r;
const sRing = (cx, cy, r, w) => (x, y) => Math.abs(Math.hypot(x - cx, y - cy) - r) - w / 2;
const sBox = (x0, y0, w, h) => (x, y) =>
  Math.max(Math.max(x0 - x, x - (x0 + w)), Math.max(y0 - y, y - (y0 + h)));
const sUnion = (...f) => (x, y) => { let d = 1e9; for (const fn of f) d = Math.min(d, fn(x, y)); return d; };
const sSub = (a, b) => (x, y) => Math.max(a(x, y), -b(x, y));
const sShift = (f, dx, dy) => (x, y) => f(x - dx, y - dy);

/* ---- the copier, for any shape ----------------------------------------- */
/* coverage → dot area, on a rotated screen. A big cell and a wide spread
   over-ink the form; moonlight on a night ground knocks it out. */
function screen(o) {
  const opt = Object.assign({ x: 0, y: 0, w: 240, h: 240, cell: 4.4, angle: 15,
    falloff: 9, grain: 0.2, spread: 0.5, stray: 0.35, color: INK.black, seed: 3, sdf: () => 1e9,
    bound: null, onBand: null }, o);
  return halftone({ x: opt.x, y: opt.y, w: opt.w, h: opt.h, cell: opt.cell,
    angle: opt.angle, grain: opt.grain, spread: opt.spread, stray: opt.stray, color: opt.color,
    seed: opt.seed, onBand: opt.onBand,
    cover: fieldCover(opt.sdf, opt.falloff, opt.bound) });
}

/* the nearest of many parts, binned so a query does not ask them all */
function nearest(items, measure) {
  if (!items.length) return () => 1e9;
  /* a handful is not worth binning */
  if (items.length < 12) {
    return (x, y) => {
      let best = 1e9;
      for (let i = 0; i < items.length; i++) {
        const v = measure(x, y, items[i]);
        if (v < best) best = v;
      }
      return best;
    };
  }
  let rMax = 0, x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const p of items) {
    if (p.R > rMax) rMax = p.R;
    if (p.x < x0) x0 = p.x; if (p.x > x1) x1 = p.x;
    if (p.y < y0) y0 = p.y; if (p.y > y1) y1 = p.y;
  }
  const cell = Math.max(2 * rMax, 10);
  const cols = Math.max(1, Math.ceil((x1 - x0) / cell) + 1);
  const rows = Math.max(1, Math.ceil((y1 - y0) / cell) + 1);
  const bins = new Array(cols * rows);
  for (const p of items) {
    const i = Math.min(cols - 1, Math.max(0, Math.floor((p.x - x0) / cell)));
    const j = Math.min(rows - 1, Math.max(0, Math.floor((p.y - y0) / cell)));
    (bins[j * cols + i] || (bins[j * cols + i] = [])).push(p);
  }
  return (x, y) => {
    const ci = Math.floor((x - x0) / cell), cj = Math.floor((y - y0) / cell);
    const first = Math.max(ci < 0 ? -ci : (ci > cols - 1 ? ci - (cols - 1) : 0),
                           cj < 0 ? -cj : (cj > rows - 1 ? cj - (rows - 1) : 0));
    const need = Math.max(Math.abs(ci), Math.abs(ci - (cols - 1)),
                          Math.abs(cj), Math.abs(cj - (rows - 1)));
    let best = 1e9;
    const scan = (i, j) => {
      const b = bins[j * cols + i];
      if (!b) return;
      for (let k = 0; k < b.length; k++) {
        const v = measure(x, y, b[k]);
        if (v < best) best = v;
      }
    };
    for (let ring = first; ring <= need; ring++) {
      if ((ring - 1) * cell - rMax > best) break;
      const i0 = ci - ring, i1 = ci + ring, j0 = cj - ring, j1 = cj + ring;
      const iA = Math.max(i0, 0), iB = Math.min(i1, cols - 1);
      for (let j = Math.max(j0, 0), jB = Math.min(j1, rows - 1); j <= jB; j++) {
        if (j === j0 || j === j1) { for (let i = iA; i <= iB; i++) scan(i, j); }
        else {
          if (i0 >= 0 && i0 < cols) scan(i0, j);
          if (i1 !== i0 && i1 >= 0 && i1 < cols) scan(i1, j);
        }
      }
    }
    return best;
  };
}

/* a union of whole bodies, each with a circle that certainly contains it:
   a body further away than the best answer so far cannot improve it, so it
   is never asked. Same minimum as sUnion, a fraction of the work. */
const sScatter = (items) => (x, y) => {
  let d = 1e9;
  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    if (Math.hypot(x - it.cx, y - it.cy) - it.r >= d) continue;
    const v = it.f(x, y);
    if (v < d) d = v;
  }
  return d;
};

/* ---- what the night does to a body ------------------------------------ */
const sGrow = (f, d) => (x, y) => f(x, y) - d;
/* value noise, hashed rather than tabled, so nothing has to be stored */
function noise2(seed) {
  const h = (i, j) => {
    let s = (Math.imul(i, 374761393) + Math.imul(j, 668265263)) ^ seed;
    s = Math.imul(s ^ (s >>> 13), 1274126177);
    return ((s ^ (s >>> 16)) >>> 0) / 4294967295;
  };
  const sm = (t) => t * t * (3 - 2 * t);
  return (x, y) => {
    const i = Math.floor(x), j = Math.floor(y), fx = sm(x - i), fy = sm(y - j);
    const a = h(i, j), b = h(i + 1, j), c = h(i, j + 1), d = h(i + 1, j + 1);
    return (a + (b - a) * fx) * (1 - fy) + (c + (d - c) * fx) * fy;
  };
}
const sWobble = (f, amp, scale, seed) => {
  const nx = noise2(seed | 0), ny = noise2((seed | 0) + 977);
  return (x, y) => f(x + (nx(x / scale, y / scale) - 0.5) * 2 * amp,
                     y + (ny(x / scale, y / scale) - 0.5) * 2 * amp);
};


/* the terminator: the body keeps only the side a moon at `lit` would show.
   The phase is laid over the body's own circle (cx, cy, R), so a week, a
   dial or a time card waxes and wanes the way the moon does. */
function sShade(f, cx, cy, R, lit, side) {
  const s = side || 1, th = Math.acos(1 - 2 * Math.max(0, Math.min(1, lit)));
  const rx = Math.max(0.6, R * Math.abs(Math.cos(th)));
  const ell = (x, y) => (Math.hypot((x - cx) / rx, (y - cy) / R) - 1) * Math.min(rx, R);
  const lee = (x) => s * (cx - x);                   /* < 0 on the lit half */
  const light = lit < 0.5 ? (x, y) => Math.max(lee(x), -ell(x, y))
                          : (x, y) => Math.min(lee(x), ell(x, y));
  return (x, y) => Math.max(f(x, y), light(x, y));
}

/* craters: discs taken out of the surface, placed by a seed, never where the
   body is thinner than the crater itself would leave standing */
function sCraters(f, cx, cy, R, count, size, seed) {
  let s = ((seed | 0) * 48271 + 11) % 2147483647 || 1;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const pits = [];
  for (let i = 0; i < count; i++) {
    const a = r() * Math.PI * 2, d = Math.sqrt(r()) * R * 0.9;
    pits.push({ x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d, R: size * (0.35 + r() * 0.9) });
  }
  pits.forEach((p) => { p.r = p.R; });
  const holes = nearest(pits, (x, y, p) => Math.hypot(x - p.x, y - p.y) - p.r);
  return (x, y) => Math.max(f(x, y), -holes(x, y));
}

/* the tide: a water line `level` (0 the top of the circle, 1 the bottom) that
   swells by `amp` over a wave `wave` long; under it the body is gone */
function sTide(f, cx, cy, R, level, amp, wave, phase) {
  const y0 = cy - R + 2 * R * level;
  const surf = (x) => y0 + amp * Math.sin(((x - cx) / wave) * Math.PI * 2 + (phase || 0));
  return (x, y) => Math.max(f(x, y), surf(x) - y);
}

/* where a body ends: the outermost crossing along each ray out of a centre */
function contour(f, cx, cy, count, rMax, steps) {
  const N = steps || 200, out = [];
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a);
    let prev = f(cx, cy), hit = -1;
    for (let k = 1; k <= N; k++) {
      const r = (k / N) * rMax, v = f(cx + ca * r, cy + sa * r);
      if (prev < 0 && v >= 0) hit = r;
      prev = v;
    }
    if (hit > 0) out.push({ x: cx + ca * hit, y: cy + sa * hit, a, r: hit });
  }
  return out;
}

module.exports = { screen, sDisc, sRing, sBox, sUnion, sSub, sShift, sScatter, nearest,
  sGrow, noise2, sWobble, sShade, sCraters, sTide, contour };
