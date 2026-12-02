/* MOONLIGHT ATELIER — the bodies.
 *
 * What the time bank keeps time with, each one taken from a thread of the Solidarity Economies Lab
 * board and the gather corpus:
 *
 *   moon       the oldest clock, and light that is only ever borrowed.
 *              Its phase is a number, so a balance can be printed as one.
 *   hourglass  the narrow neck every service passes through to become an
 *              hour (the Internet-hourglass block, #10)
 *   dial       a clock face with its hands come loose (Smash your clocks, #20)
 *   orbit      an ellipse and the body on it: the ephemeris, the speculative
 *   tide       the sea pulled by the moon; deep time as a band
 *
 * Every body is a distance field, so the copier (_press.js) and the graver
 * (_engrave.js) take it the same way, and any one can be cut into another.
 */
const { n, segDist } = require("./_core.js");
const { sDisc, sRing, sUnion, sSub } = require("./_field.js");

/* the moon: a disc lit up to its terminator, which is half an ellipse.
   lit is the lit fraction of the disc: 0 = new, 0.5 = half, 1 = full. Waxing, lit from the right;
   waning = the same body mirrored (side -1). */
function moon(cx, cy, R, lit, side) {
  const s = side || 1;
  const disc = sDisc(cx, cy, R);
  if (lit >= 0.999) return disc;
  if (lit <= 0.001) return () => 1e9;
  /* the lit area of a phase is (1 - cos θ) / 2, so θ is found from the
     fraction asked for: half the light is half the disc, exactly */
  const th = Math.acos(1 - 2 * lit), rx = Math.max(0.6, R * Math.abs(Math.cos(th)));
  const ell = (x, y) => (Math.hypot((x - cx) / rx, (y - cy) / R) - 1) * Math.min(rx, R);
  const lee = (x) => s * (cx - x);                         /* inside = the lit side of the axis */
  const half = (x, y) => Math.max(disc(x, y), lee(x));
  return lit < 0.5
    ? (x, y) => Math.max(half(x, y), -ell(x, y))           /* crescent: the half minus the ellipse */
    : (x, y) => Math.max(disc(x, y), Math.min(lee(x), ell(x, y)));  /* gibbous: the half plus it */
}

/* a balance, as light. The exchange is zero-sum, so a member's hours sit
   between -cap and +cap and the moon is that number: new when the member
   owes the most, full when they have given the most. */
const litOf = (hours, cap) => Math.max(0, Math.min(1, 0.5 + hours / (2 * (cap || 8))));

/* a convex or concave polygon, exactly (after Inigo Quilez) */
function sPoly(pts) {
  return (x, y) => {
    let d = 1e9, s = 1;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [ax, ay] = pts[j], [bx, by] = pts[i];
      const ex = bx - ax, ey = by - ay, wx = x - ax, wy = y - ay;
      const t = Math.max(0, Math.min(1, (wx * ex + wy * ey) / (ex * ex + ey * ey)));
      d = Math.min(d, Math.hypot(wx - ex * t, wy - ey * t));
      const c1 = y >= ay, c2 = y < by, c3 = ex * wy > ey * wx;
      if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
    }
    return s * d;
  };
}

/* the hourglass: two bulbs meeting at a neck, a cap on each end.
   `sand` 0..1 is how much of the hour has run into the lower bulb. */
function hourglass(cx, cy, w, h, o) {
  const opt = Object.assign({ neck: 0.06, cap: 0.07, glass: 0.035, sand: 0.5 }, o);
  const hw = w / 2, hh = h / 2, nk = w * opt.neck, cap = h * opt.cap, top = cy - hh + cap, bot = cy + hh - cap;
  const upper = sPoly([[cx - hw * 0.9, top], [cx + hw * 0.9, top], [cx + nk, cy], [cx - nk, cy]]);
  const lower = sPoly([[cx - nk, cy], [cx + nk, cy], [cx + hw * 0.9, bot], [cx - hw * 0.9, bot]]);
  const caps = sUnion(
    sPoly([[cx - hw, cy - hh], [cx + hw, cy - hh], [cx + hw, top], [cx - hw, top]]),
    sPoly([[cx - hw, bot], [cx + hw, bot], [cx + hw, cy + hh], [cx - hw, cy + hh]]));
  const g = w * opt.glass;
  const shell = (f) => (x, y) => Math.abs(f(x, y)) - g / 2;      /* the glass is a wall, not a fill */
  /* sand: what is left above sits at the bottom of the upper bulb; what ran sits as a heap below */
  const left = 1 - opt.sand, run = opt.sand;
  const sandTop = (x, y) => Math.max(upper(x, y) + g, (cy - (cy - top) * 0.92 * left) - y);
  const heapH = (bot - cy) * 0.9 * run;
  const heap = sPoly([[cx - hw * 0.86, bot - g], [cx + hw * 0.86, bot - g], [cx + nk * 2, bot - heapH], [cx - nk * 2, bot - heapH]]);
  const sandLow = (x, y) => Math.max(lower(x, y) + g, heap(x, y));
  const stream = (x, y) => segDist(x, y, { x1: cx, y1: cy, x2: cx, y2: bot - heapH, w: run > 0 && left > 0 ? g * 0.7 : 0 });
  return {
    glass: sUnion(shell(upper), shell(lower), caps),
    sand: sUnion(left > 0.01 ? sandTop : () => 1e9, run > 0.01 ? sandLow : () => 1e9, stream),
    all: null,
  };
}

/* a dial: the rim, twelve hour marks, two hands — and the hands may come
   loose. `drift` moves the pivot off the centre; `scatter` lets the marks go. */
function dial(cx, cy, R, o) {
  const opt = Object.assign({ rim: 0.05, hour: 3.2, minute: 1.5, mark: 0.06, drift: 0, scatter: 0, rand: Math.random }, o);
  const rim = sRing(cx, cy, R * (1 - opt.rim / 2), R * opt.rim);
  const marks = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const go = opt.scatter * (0.4 + opt.rand() * 1.4);
    const rr = R * (0.82 + go), aa = a + (opt.rand() - 0.5) * opt.scatter * 0.9;
    marks.push(sDisc(cx + Math.cos(aa) * rr, cy + Math.sin(aa) * rr, R * opt.mark * (i % 3 === 0 ? 1.25 : 0.8)));
  }
  const px = cx + R * opt.drift * 0.5, py = cy + R * opt.drift * 0.32;
  const hand = (turns, len, w) => {
    const a = turns * Math.PI * 2 - Math.PI / 2;
    return (x, y) => segDist(x, y, { x1: px, y1: py, x2: px + Math.cos(a) * len, y2: py + Math.sin(a) * len, w });
  };
  const hands = sUnion(hand(opt.hour / 12, R * 0.48, R * 0.07), hand(opt.minute / 12, R * 0.72, R * 0.045), sDisc(px, py, R * 0.06));
  return { rim, marks: sUnion(...marks), hands, all: sUnion(rim, ...marks, hands) };
}

/* an orbit: an ellipse drawn as a ring, and the body riding it at `t` */
function orbit(cx, cy, a, b, o) {
  const opt = Object.assign({ rot: 0, w: 2, t: 0, body: 0 }, o);
  const ca = Math.cos(opt.rot), sa = Math.sin(opt.rot);
  const ring = (x, y) => {
    const dx = x - cx, dy = y - cy, u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
    const k = Math.hypot(u / a, v / b);
    return Math.abs(k - 1) * Math.min(a, b) - opt.w / 2;
  };
  const th = opt.t * Math.PI * 2, ux = Math.cos(th) * a, uy = Math.sin(th) * b;
  const at = { x: cx + ux * ca - uy * sa, y: cy + ux * sa + uy * ca };
  return { ring, at, body: opt.body ? sDisc(at.x, at.y, opt.body) : () => 1e9 };
}

/* the tide: a band between two swells. Everything under the water line is in. */
function tide(y0, amp, wave, phase, o) {
  const opt = Object.assign({ depth: 1e9, harm: 0.35 }, o);
  const surf = (x) => y0 + amp * (Math.sin((x / wave) * Math.PI * 2 + phase)
    + opt.harm * Math.sin((x / wave) * Math.PI * 4.7 + phase * 1.9));
  return (x, y) => Math.max(surf(x) - y, y - (y0 + opt.depth));
}

/* guilloche: the rose engine. Each curve is an epitrochoid; a family of them,
   each turned a little, is the ground of a banknote. Returned as points, so
   the graver can run a line along each one and give it a weight. */
function rosette(cx, cy, o) {
  const opt = Object.assign({ R: 200, r: 37, d: 60, count: 24, steps: 900, scale: 1, petals: 0 }, o);
  const lines = [];
  for (let k = 0; k < opt.count; k++) {
    const turn = (k / opt.count) * Math.PI * 2 / Math.max(1, opt.R / opt.r);
    const s = opt.scale * (1 - (opt.petals ? (k % 2) * 0.04 : 0));
    const pts = [];
    const span = Math.PI * 2 * opt.r / gcd(Math.round(opt.R), Math.round(opt.r));
    for (let i = 0; i <= opt.steps; i++) {
      const t = (i / opt.steps) * span;
      const x = (opt.R + opt.r) * Math.cos(t) - opt.d * Math.cos(((opt.R + opt.r) / opt.r) * t);
      const y = (opt.R + opt.r) * Math.sin(t) - opt.d * Math.sin(((opt.R + opt.r) / opt.r) * t);
      const c = Math.cos(turn), sn = Math.sin(turn);
      pts.push([cx + (x * c - y * sn) * s, cy + (x * sn + y * c) * s]);
    }
    lines.push(pts);
  }
  return lines;
}
function gcd(a, b) { return b ? gcd(b, a % b) : a; }

/* a lunar month, laid round a ring: 29.5 days, one dot each, the phase
   drawn as how much of the dot is lit */
function monthRing(cx, cy, r, size) {
  const days = [];
  for (let i = 0; i < 30; i++) {
    const a = (i / 29.53) * Math.PI * 2 - Math.PI / 2;
    const age = i / 29.53;
    const lit = (1 - Math.cos(2 * Math.PI * age)) / 2;
    days.push(moon(cx + Math.cos(a) * r, cy + Math.sin(a) * r, size, lit, age < 0.5 ? 1 : -1));
  }
  return sUnion(...days);
}

module.exports = { moon, litOf, sPoly, hourglass, dial, orbit, tide, rosette, monthRing };
