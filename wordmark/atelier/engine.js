/* Moonlight engine, built by wordmark/9-atelier.js from wordmark/engine/. Do not edit. */
(function (global) {
"use strict";
var __M__ = {};
__M__["_core.js"] = (function () {
var module = { exports: {} }, exports = module.exports;
var require = function (p) { return __M__[p.replace("./", "")]; };
/* MOONLIGHT ATELIER — the ink table and the instrument vocabulary. */

const INK = {
  night:  "#0c0e13",  /* the stock after dark: the default ground */
  moon:   "#ece8dd",  /* borrowed light — what is knocked out of the night, and the paper by day */
  toner:  "#16151a",
  red:    "#e0261d",  /* TIME BANK 60 MINUTES, the flyer for the night at the bank */
  acid:   "#e3da2f",  /* INTERESTED IN TIME TRAVEL? — a marker and a sign, never a screen */
  silver: "#9aa1ad",  /* the second plate on night: the moon's own grey */
};
/* the press and the old furniture ask for black and white; on this table
   those are toner and moonlight */
INK.black = INK.toner;
INK.white = INK.moon;
INK.grey = "#d9d5cb";

/* type is a slot: Alessandro supplies the faces (fonts/), the plates name them */
const DISPLAY = "'Moonlight Display', 'Archivo Narrow', 'Arial Narrow', sans-serif";
const TEXT = "'Moonlight Text', Archivo, 'Helvetica Neue', Arial, sans-serif";
const GROT = TEXT;
const MONO = TEXT;
const n = (v) => Number(v.toFixed(2));
const rng = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const pick = (r, a) => a[Math.floor(r() * a.length) % a.length];

const segDist = (px, py, s) => {
  const dx = s.x2 - s.x1, dy = s.y2 - s.y1;
  const L2 = dx * dx + dy * dy || 1;
  const t = Math.max(0, Math.min(1, ((px - s.x1) * dx + (py - s.y1) * dy) / L2));
  return Math.hypot(px - (s.x1 + dx * t), py - (s.y1 + dy * t)) - s.w / 2;
};

/* ---- instrument parts -------------------------------------------------- */
function L(x1, y1, x2, y2, hand, r) {
  if (!hand) return `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}"/>`;
  const N = 4, pts = [`M ${n(x1)} ${n(y1)}`];
  for (let i = 1; i <= N; i++) {
    const t = i / N;
    pts.push(`L ${n(x1 + (x2 - x1) * t + (r() - 0.5) * hand)} ${n(y1 + (y2 - y1) * t + (r() - 0.5) * hand)}`);
  }
  return `<path d="${pts.join(" ")}"/>`;
}
function axes(cx, cy, len, count, hand, r) {
  const out = [L(cx, cy - len, cx, cy + len, hand, r), L(cx - len, cy, cx + len, cy, hand, r)];
  for (let i = -count; i <= count; i++) {
    if (!i) continue;
    const t = (i / count) * len * 0.92;
    const s = len * 0.035;
    out.push(L(cx + t, cy - s, cx + t, cy + s, hand, r));
    out.push(L(cx - s, cy + t, cx + s, cy + t, hand, r));
  }
  return out.join("");
}
function brackets(x, y, w, h, br) {
  const c = (px, py, sx, sy) =>
    `<path d="M ${n(px + sx * br)} ${n(py)} L ${n(px)} ${n(py)} L ${n(px)} ${n(py + sy * br)}"/>`;
  return c(x, y, 1, 1) + c(x + w, y, -1, 1) + c(x, y + h, 1, -1) + c(x + w, y + h, -1, -1);
}
function dimension(x1, y1, x2, y2, label, off, stroke) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const ox = Math.cos(a + Math.PI / 2) * off, oy = Math.sin(a + Math.PI / 2) * off;
  const mx = (x1 + x2) / 2 + ox, my = (y1 + y2) / 2 + oy;
  const cap = (px, py) => `<line x1="${n(px + ox - Math.cos(a + Math.PI / 2) * 5)}" y1="${n(py + oy - Math.sin(a + Math.PI / 2) * 5)}" x2="${n(px + ox + Math.cos(a + Math.PI / 2) * 5)}" y2="${n(py + oy + Math.sin(a + Math.PI / 2) * 5)}"/>`;
  return `<line x1="${n(x1 + ox)}" y1="${n(y1 + oy)}" x2="${n(x2 + ox)}" y2="${n(y2 + oy)}"/>${cap(x1, y1)}${cap(x2, y2)}
    <text x="${n(mx)}" y="${n(my - 5)}" text-anchor="middle" font-family="${MONO}" font-size="10" fill="${stroke}" stroke="none">${label}</text>`;
}
function callout(x, y, tx, ty, label, stroke) {
  const w = label.length * 6.2 + 10;
  return `<line x1="${n(x)}" y1="${n(y)}" x2="${n(tx)}" y2="${n(ty)}"/>
    <line x1="${n(tx)}" y1="${n(ty)}" x2="${n(tx + (tx > x ? w : -w))}" y2="${n(ty)}"/>
    <circle cx="${n(x)}" cy="${n(y)}" r="2.4" fill="${stroke}"/>
    <text x="${n(tx + (tx > x ? 4 : -w + 4))}" y="${n(ty - 5)}" font-family="${MONO}" font-size="10" fill="${stroke}" stroke="none">${label}</text>`;
}
function trim(w, h, m, len) {
  const o = [];
  for (const [x, y] of [[m, m], [w - m, m], [m, h - m], [w - m, h - m]]) {
    o.push(`<line x1="${n(x - len)}" y1="${n(y)}" x2="${n(x + len)}" y2="${n(y)}"/>`);
    o.push(`<line x1="${n(x)}" y1="${n(y - len)}" x2="${n(x)}" y2="${n(y + len)}"/>`);
  }
  return o.join("");
}
function polar(cx, cy, r0, rings, spokes, hand, r) {
  const out = [];
  for (let i = 1; i <= rings; i++) out.push(`<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r0 * i / rings)}" fill="none"/>`);
  for (let i = 0; i < spokes; i++) {
    const a = (i / spokes) * Math.PI * 2;
    const inR = i % 3 === 0 ? r0 * 0.06 : r0 * 0.88;
    out.push(L(cx + Math.cos(a) * inR, cy + Math.sin(a) * inR,
               cx + Math.cos(a) * r0 * 1.04, cy + Math.sin(a) * r0 * 1.04, hand, r));
  }
  return out.join("");
}

/* a highlighter swipe: uneven ends, a hand pulling a marker across the page */
function swipe(x, y, len, h, ang, r, color) {
  const wob = (i) => (r() - 0.5) * h * 0.22;
  const pts = [];
  const N = 6;
  for (let i = 0; i <= N; i++) pts.push([x + (len * i) / N, y + wob(i)]);
  const back = [];
  for (let i = N; i >= 0; i--) back.push([x + (len * i) / N, y + h + wob(i)]);
  const d = [...pts, ...back].map((p, i) => `${i ? "L" : "M"} ${n(p[0])} ${n(p[1])}`).join(" ") + " Z";
  return `<path d="${d}" fill="${color}" transform="rotate(${n(ang)} ${n(x)} ${n(y)})"/>`;
}

/* a body cut solid, put down again underneath itself in another ink.
 *
 * This is the second plate for a pass that is not screened. A printer spreads
 * a plate by making it fatter, and the way to fatten an outline is a pen of
 * its own colour laid round the edge — so a filled body gets a stroke, and a
 * body that was already a line just gets a wider pen. Same geometry, one ink
 * lower and a little larger: the rim between the two is the whole of it.
 */
const under = (body, color, grow) => {
  const g = grow || 0;
  return String(body).replace(/<g ([^>]*?)(\/?)>/g, (m, attrs, close) => {
    if (!/fill="|stroke="/.test(attrs)) return m;          /* a transform, nothing to ink */
    if (/fill="none"/.test(attrs)) {
      const w = /stroke-width="([\d.]+)"/.exec(attrs);
      return `<g ${attrs.replace(/stroke="[^"]*"/, `stroke="${color}"`)
        .replace(/stroke-width="[\d.]+"/, `stroke-width="${n((w ? +w[1] : 1) + g * 2)}"`)}${close}>`;
    }
    return `<g ${attrs.replace(/fill="[^"]*"/, `fill="${color}"`)}`
      + (g ? ` stroke="${color}" stroke-width="${n(g * 2)}" stroke-linejoin="round" stroke-linecap="round"` : "")
      + `${close}>`;
  });
};

/* the sheet, in two halves — so a plate can be handed over as it prints and
   still be exactly the file it would have been if it had arrived at once */
const svgOpen = (w, h, bg) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">\n`
  + (bg ? `  <rect width="${w}" height="${h}" fill="${bg}"/>\n` : "")
  + "  ";
const SVG_CLOSE = "\n</svg>\n";
const svg = (w, h, body, bg) => svgOpen(w, h, bg) + body + SVG_CLOSE;
const G = (stroke, sw, body) => `<g stroke="${stroke}" stroke-width="${sw}" fill="none">${body}</g>`;

module.exports = {
  INK, DISPLAY, TEXT, GROT, MONO, n, rng, pick, segDist,
  L, axes, brackets, dimension, callout, trim, polar, swipe, under,
  svg, svgOpen, SVG_CLOSE, G,
};

return module.exports;
})();

__M__["_press.js"] = (function () {
var module = { exports: {} }, exports = module.exports;
var require = function (p) { return __M__[p.replace("./", "")]; };
/* MOONLIGHT ATELIER — the copier.
 *
 * Coverage becomes dot area on a rotated screen. The question it asks is
 * the only argument: how much ink is there at this point. Everything else —
 * the rotated lattice, the window, the grain, the dot radius, the shake in
 * the placement — is here, and is the same for a moon, a week and a face.
 */
const { INK, n, rng } = require("./_core.js");

/**
 * One pass through the press.
 *
 *   cover(x, y)  how much ink this point holds, 0..1, before the grain
 *   min          the coverage a dot has to reach to be printed at all
 *   stray        how much of the grain lands where there is no ink to
 *                roughen — dirt on the glass falls on the empty sheet too,
 *                and 0.35 of it is what every plate in this repository was
 *                printed with. Set it to 0 and the ground comes out clean
 *                while the form is untouched: the stream is drawn from
 *                either way, so the same speck still falls in the same
 *                place on the form.
 *   cap          clamp coverage at 1 before taking the root (an image can
 *                run over; a distance field was clamped on the way in)
 *   N            how far out the lattice goes, in cells; the default covers
 *                the sheet at any angle
 *   onBand       handed each strip of dots as it is laid down. Observational
 *                only: the dots, their order and the random stream are what
 *                they would have been with nobody watching.
 *   onDot        handed every dot as a place and a radius, for a caller that
 *                needs the geometry rather than the mark — a screened letter
 *                on its way into a font, which has outlines and no circles.
 *                Observational in the same way.
 */
function halftone(o) {
  const opt = Object.assign({ x: 0, y: 0, w: 240, h: 240, cell: 4.4, angle: 15,
    grain: 0.2, spread: 0.5, color: INK.black, seed: 3, min: 0.015, cap: false, stray: 0.35,
    N: 0, cover: () => 0, onBand: null, onDot: null }, o);
  const r = rng(opt.seed);
  const a = (opt.angle * Math.PI) / 180, ca = Math.cos(a), sa = Math.sin(a);
  const cx = opt.x + opt.w / 2, cy = opt.y + opt.h / 2;
  const N = opt.N || Math.ceil((Math.max(opt.w, opt.h) * 1.5) / (2 * opt.cell));
  const out = [];
  const band = opt.onBand ? Math.max(1, Math.ceil(N / 18)) : 0;
  let mark = 0, since = 0;
  for (let i = -N; i <= N; i++) {
    for (let j = -N; j <= N; j++) {
      const lx = i * opt.cell, ly = j * opt.cell;
      const x = cx + lx * ca - ly * sa, y = cy + lx * sa + ly * ca;
      if (x < opt.x - 4 || x > opt.x + opt.w + 4 || y < opt.y - 4 || y > opt.y + opt.h + 4) continue;
      let cov = opt.cover(x, y);
      cov += (r() - 0.5) * opt.grain * (cov > 0.02 ? 1 : opt.stray);
      if (cov <= opt.min) continue;
      const rr = opt.cell * opt.spread * Math.sqrt(opt.cap ? Math.min(1, cov) : cov);
      if (rr < 0.16) continue;
      const dx = n(x + (r() - 0.5) * 1.1), dy = n(y + (r() - 0.5) * 1.1), d = n(rr);
      if (opt.onDot) opt.onDot(dx, dy, d);
      out.push(`<circle cx="${dx}" cy="${dy}" r="${d}"/>`);
    }
    /* hand over what has printed so far, if anyone is watching */
    if (band && ++since >= band) {
      since = 0;
      if (out.length > mark) { opt.onBand(out.slice(mark).join("")); mark = out.length; }
    }
  }
  if (band && out.length > mark) opt.onBand(out.slice(mark).join(""));
  return `<g fill="${opt.color}">${out.join("")}</g>`;
}

/* a distance field, read as coverage: on the form, off it, and the fringe
   between. A body reaches only so far — past its bound plus the fringe the
   answer could not have printed a dot, so the field is not asked. The grain
   is still drawn, in the same order and off the same stream, because loose
   dots on the empty sheet are the point of it. */
const fieldCover = (sdf, falloff, bound) => {
  if (!bound) return (x, y) => Math.max(0, Math.min(1, 1 - sdf(x, y) / falloff));
  const far = bound.r + falloff, bx = bound.cx, by = bound.cy;
  return (x, y) => (Math.hypot(x - bx, y - by) > far
    ? 0 : Math.max(0, Math.min(1, 1 - sdf(x, y) / falloff)));
};

module.exports = { halftone, fieldCover };

return module.exports;
})();

__M__["_field.js"] = (function () {
var module = { exports: {} }, exports = module.exports;
var require = function (p) { return __M__[p.replace("./", "")]; };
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

return module.exports;
})();

__M__["_bodies.js"] = (function () {
var module = { exports: {} }, exports = module.exports;
var require = function (p) { return __M__[p.replace("./", "")]; };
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

return module.exports;
})();

__M__["_engrave.js"] = (function () {
var module = { exports: {} }, exports = module.exports;
var require = function (p) { return __M__[p.replace("./", "")]; };
/* MOONLIGHT ATELIER — the graver. The second press.
 *
 * The copier turns coverage into dot area. The graver is the other way
 * money was ever printed. A banknote is not
 * screened, it is engraved: the image lives in lines that swell where there
 * is ink and thin to nothing where there is none. Owen's labour notes, the
 * Ithaca HOURS and every central bank were pulled this way.
 *
 * So: the same question the copier asks — how much ink is there at this
 * point — answered by the width of a line instead of the area of a dot. The
 * lines are the guide (parallel, wave, concentric, or any curve handed in,
 * such as a rosette), the field is anything the copier could print.
 *
 *   engrave({ guides, cover, weight, min, color })  → one <g> of filled ribbons
 *   parallel / wave / concentric                      → guides over a window
 */
const { n } = require("./_core.js");
const { fieldCover } = require("./_press.js");

/* a run of points becomes ribbons: wherever there is ink the line is as wide
   as the ink, and where there is none the ribbon ends, so nothing is drawn
   that would only be a hairline nobody could print */
function ribbon(pts, cover, weight, min) {
  const out = [];
  let up = [], dn = [];
  const flush = () => {
    if (up.length > 1) out.push("M " + up.concat(dn.reverse()).map((p) => `${n(p[0])} ${n(p[1])}`).join(" L ") + " Z");
    up = []; dn = [];
  };
  for (let i = 0; i < pts.length; i++) {
    const [x, y] = pts[i];
    const c = cover(x, y);
    if (c <= min) { flush(); continue; }
    const p = pts[Math.max(0, i - 1)], q = pts[Math.min(pts.length - 1, i + 1)];
    let tx = q[0] - p[0], ty = q[1] - p[1];
    const L = Math.hypot(tx, ty) || 1;
    tx /= L; ty /= L;
    const w = (weight * Math.min(1, c)) / 2;
    up.push([x - ty * w, y + tx * w]);
    dn.push([x + ty * w, y - tx * w]);
  }
  flush();
  return out;
}

function engrave(o) {
  const opt = Object.assign({ guides: [], weight: 2.4, min: 0.04, color: "#000", cover: () => 0 }, o);
  const d = [];
  for (const g of opt.guides) d.push(...ribbon(g, opt.cover, opt.weight, opt.min));
  return `<path fill="${opt.color}" d="${d.join(" ")}"/>`;
}

/* a field read as coverage for the graver, the way the copier reads it,
   with an optional tone laid inside the form (a crater, a shadow) */
const cut = (sdf, falloff, tone) => {
  const base = fieldCover(sdf, falloff);
  return tone ? (x, y) => base(x, y) * tone(x, y) : base;
};

/* guides ------------------------------------------------------------------ */
const rot = (x, y, cx, cy, a) => {
  const c = Math.cos(a), s = Math.sin(a), dx = x - cx, dy = y - cy;
  return [cx + dx * c - dy * s, cy + dx * s + dy * c];
};

/* straight lines across a window, `pitch` apart, turned by `angle` degrees */
function parallel(x, y, w, h, pitch, angle, step) {
  const a = ((angle || 0) * Math.PI) / 180, cx = x + w / 2, cy = y + h / 2;
  const R = Math.hypot(w, h) / 2 + pitch, st = step || 2, out = [];
  for (let v = -R; v <= R; v += pitch) {
    const line = [];
    for (let u = -R; u <= R; u += st) line.push(rot(cx + u, cy + v, cx, cy, a));
    out.push(line.filter(([px, py]) => px >= x - 2 && px <= x + w + 2 && py >= y - 2 && py <= y + h + 2));
  }
  return out;
}
/* parallel lines that swell and fall: the security ground */
function wave(x, y, w, h, pitch, amp, length, o) {
  const opt = Object.assign({ step: 2, drift: 0.18, angle: 0 }, o);
  const a = (opt.angle * Math.PI) / 180, cx = x + w / 2, cy = y + h / 2, out = [];
  const R = Math.hypot(w, h) / 2 + pitch + amp;
  let k = 0;
  for (let v = -R; v <= R; v += pitch, k++) {
    const line = [];
    for (let u = -R; u <= R; u += opt.step) {
      const yy = v + amp * Math.sin((u / length) * Math.PI * 2 + k * opt.drift);
      line.push(rot(cx + u, cy + yy, cx, cy, a));
    }
    out.push(line.filter(([px, py]) => px >= x - 2 && px <= x + w + 2 && py >= y - 2 && py <= y + h + 2));
  }
  return out;
}
/* rings round a centre, `pitch` apart, optionally rippled */
function concentric(cx, cy, r0, r1, pitch, o) {
  const opt = Object.assign({ ripple: 0, lobes: 0, step: 2 }, o);
  const out = [];
  for (let r = r0; r <= r1; r += pitch) {
    const N = Math.max(24, Math.round((Math.PI * 2 * r) / opt.step)), line = [];
    for (let i = 0; i <= N; i++) {
      const a = (i / N) * Math.PI * 2;
      const rr = r + opt.ripple * Math.sin(a * opt.lobes + r * 0.05);
      line.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
    }
    out.push(line);
  }
  return out;
}
/* plain hairlines, for a rosette meant to be read as line rather than tone */
const stroke = (guides, color, w) => `<g fill="none" stroke="${color}" stroke-width="${w}" stroke-linejoin="round">`
  + guides.map((g) => `<path d="M ${g.map((p) => `${n(p[0])} ${n(p[1])}`).join(" L ")}"/>`).join("") + `</g>`;

module.exports = { engrave, cut, parallel, wave, concentric, stroke };

return module.exports;
})();

__M__["_trace.js"] = (function () {
var module = { exports: {} }, exports = module.exports;
var require = function (p) { return __M__[p.replace("./", "")]; };
/* MOONLIGHT ATELIER — the flat cut.
 *
 * Most Moonlight bodies are only fields — a moon is a disc
 * minus an ellipse, a week is a ring minus a day — and a field has no
 * outline until somebody walks along its edge. This does the walking.
 *
 * Marching squares over the window the body can reach: the field is sampled
 * every `step` units, the edge is found inside each square by interpolation,
 * and the pieces are joined into closed loops, so a flat cut is a handful of
 * paths and not a screen of dots so fine it pretends to be solid. Holes come
 * out as loops of their own and the even-odd rule makes them holes. Where a
 * body runs off the sheet the loop closes along the edge of the sheet.
 *
 *   trace(sdf, { x, y, w, h, step, bound })  → the d of one <path>
 */
const { n } = require("./_core.js");

function trace(sdf, o) {
  const opt = Object.assign({ x: 0, y: 0, w: 640, h: 640, step: 1.5, bound: null, pad: 0 }, o);
  let x0 = opt.x, y0 = opt.y, x1 = opt.x + opt.w, y1 = opt.y + opt.h;
  if (opt.bound) {
    const b = opt.bound, r = b.r + opt.pad + opt.step * 2;
    x0 = Math.max(x0, b.cx - r); y0 = Math.max(y0, b.cy - r);
    x1 = Math.min(x1, b.cx + r); y1 = Math.min(y1, b.cy + r);
  }
  if (x1 <= x0 || y1 <= y0) return "";
  const s = opt.step;
  const nx = Math.ceil((x1 - x0) / s), ny = Math.ceil((y1 - y0) / s);
  /* samples, with a ring of "outside" all round so every loop closes */
  const W = nx + 3, H = ny + 3, v = new Float64Array(W * H);
  const X = (i) => Math.min(x1, Math.max(x0, x0 + (i - 1) * s));
  const Y = (j) => Math.min(y1, Math.max(y0, y0 + (j - 1) * s));
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    v[j * W + i] = (i === 0 || j === 0 || i === W - 1 || j === H - 1) ? 1 : sdf(X(i), Y(j));
  }
  const at = (i, j) => v[j * W + i];
  /* a point on an edge, interpolated; edges are named so loops join exactly */
  const pt = {};
  const hEdge = (i, j) => {                       /* between (i,j) and (i+1,j) */
    const k = "h" + i + "," + j;
    if (!pt[k]) { const a = at(i, j), b = at(i + 1, j), t = a / (a - b); pt[k] = [X(i) + (X(i + 1) - X(i)) * t, Y(j)]; }
    return k;
  };
  const vEdge = (i, j) => {                       /* between (i,j) and (i,j+1) */
    const k = "v" + i + "," + j;
    if (!pt[k]) { const a = at(i, j), b = at(i, j + 1), t = a / (a - b); pt[k] = [X(i), Y(j) + (Y(j + 1) - Y(j)) * t]; }
    return k;
  };
  /* segments go from one edge to the next with the inside on the left */
  const next = new Map();
  const seg = (a, b) => next.set(a, b);
  for (let j = 0; j < H - 1; j++) for (let i = 0; i < W - 1; i++) {
    const tl = at(i, j) < 0, tr = at(i + 1, j) < 0, br = at(i + 1, j + 1) < 0, bl = at(i, j + 1) < 0;
    const c = (tl ? 8 : 0) | (tr ? 4 : 0) | (br ? 2 : 0) | (bl ? 1 : 0);
    if (c === 0 || c === 15) continue;
    const T = () => hEdge(i, j), B = () => hEdge(i, j + 1), L = () => vEdge(i, j), R = () => vEdge(i + 1, j);
    switch (c) {
      case 1: seg(B(), L()); break;
      case 2: seg(R(), B()); break;
      case 3: seg(R(), L()); break;
      case 4: seg(T(), R()); break;
      case 6: seg(T(), B()); break;
      case 7: seg(T(), L()); break;
      case 8: seg(L(), T()); break;
      case 9: seg(B(), T()); break;
      case 11: seg(R(), T()); break;
      case 12: seg(L(), R()); break;
      case 13: seg(B(), R()); break;
      case 14: seg(L(), B()); break;
      case 5: case 10: {
        const mid = (at(i, j) + at(i + 1, j) + at(i + 1, j + 1) + at(i, j + 1)) / 4 < 0;
        /* 5 is top-right and bottom-left, 10 the other diagonal. The middle
           decides whether the two inside corners are joined or apart. */
        if (c === 5) { if (mid) { seg(T(), L()); seg(B(), R()); } else { seg(T(), R()); seg(B(), L()); } }
        else { if (mid) { seg(R(), T()); seg(L(), B()); } else { seg(L(), T()); seg(R(), B()); } }
        break;
      }
    }
  }
  /* join the pieces into loops */
  const d = [];
  const seen = new Set();
  for (const start of next.keys()) {
    if (seen.has(start)) continue;
    const loop = [];
    let k = start;
    while (k && !seen.has(k)) { seen.add(k); loop.push(pt[k]); k = next.get(k); }
    if (loop.length < 3) continue;
    d.push("M" + loop.map((p) => `${n(p[0])} ${n(p[1])}`).join("L") + "Z");
  }
  return d.join("");
}

/* the cut, as an element: one path, filled, holes kept */
const cutPath = (sdf, o, color) => {
  const d = trace(sdf, o);
  return d ? `<path fill="${color}" fill-rule="evenodd" d="${d}"/>` : "";
};

module.exports = { trace, cutPath };

return module.exports;
})();

__M__["_refs.js"] = (function () {
var module = { exports: {} }, exports = module.exports;
var require = function (p) { return __M__[p.replace("./", "")]; };
/* MOONLIGHT ATELIER — the reference library. Generated by make/mkrefs.py:
   edit the script, not this file. Pixels are in refs/<slug>.png. */
const FAMILIES = [["clocks", 5], ["sky", 3], ["calendars", 7], ["labour", 4], ["spirits", 11]];
const REFS = [
 {
  "slug": "french-decimal-clock",
  "family": "clocks",
  "title": "Decimal Clock face by Pierre Daniel Destigny 1798-1805",
  "licence": "CC BY-SA 4.0",
  "artist": "DeFacto",
  "page": "https://commons.wikimedia.org/wiki/File%3ADecimal_Clock_face_by_Pierre_Daniel_Destigny_1798-1805.jpg",
  "w": 600,
  "h": 600,
  "public": false,
  "care": ""
 },
 {
  "slug": "tide-clock",
  "family": "clocks",
  "title": "Tide Clock (22395554755)",
  "licence": "CC BY-SA 2.0",
  "artist": "Ross Dunn",
  "page": "https://commons.wikimedia.org/wiki/File%3ATide_Clock_%2822395554755%29.jpg",
  "w": 600,
  "h": 450,
  "public": false,
  "care": ""
 },
 {
  "slug": "clepsydra",
  "family": "clocks",
  "title": "Clepsydra or water clock with squatting babooon MET 86.1.93 EGDP015559",
  "licence": "CC0",
  "artist": "",
  "page": "https://commons.wikimedia.org/wiki/File%3AClepsydra_or_water_clock_with_squatting_babooon_MET_86.1.93_EGDP015559.jpg",
  "w": 480,
  "h": 600,
  "public": true,
  "care": ""
 },
 {
  "slug": "punch-clock",
  "family": "clocks",
  "title": "Simplex-Time-Recorder-time-clock",
  "licence": "CC BY-SA 4.0",
  "artist": "Jonathan Mauer",
  "page": "https://commons.wikimedia.org/wiki/File%3ASimplex-Time-Recorder-time-clock.png",
  "w": 600,
  "h": 600,
  "public": false,
  "care": ""
 },
 {
  "slug": "prague-astronomical-clock",
  "family": "clocks",
  "title": "Czech-2013-Prague-Astronomical clock face",
  "licence": "CC BY-SA 4.0",
  "artist": "Godot13",
  "page": "https://commons.wikimedia.org/wiki/File%3ACzech-2013-Prague-Astronomical_clock_face.jpg",
  "w": 600,
  "h": 451,
  "public": false,
  "care": ""
 },
 {
  "slug": "astrolabe",
  "family": "sky",
  "title": "Iranian Astrolabe 14",
  "licence": "CC BY-SA 3.0",
  "artist": "Jacopo Koushan (User:Jacopo188) Photograph by Masoud Safarniya (User:M.safarniya)",
  "page": "https://commons.wikimedia.org/wiki/File%3AIranian_Astrolabe_14.jpg",
  "w": 473,
  "h": 600,
  "public": false,
  "care": ""
 },
 {
  "slug": "armillary-sphere",
  "family": "sky",
  "title": "The Armillary Sphere Sundial",
  "licence": "CC BY-SA 4.0",
  "artist": "Sumit Surai",
  "page": "https://commons.wikimedia.org/wiki/File%3AThe_Armillary_Sphere_Sundial.jpg",
  "w": 600,
  "h": 400,
  "public": false,
  "care": ""
 },
 {
  "slug": "sundial",
  "family": "sky",
  "title": "Sundial on the porch of St. Giles Church, Chesterton",
  "licence": "CC BY-SA 4.0",
  "artist": "DeFacto",
  "page": "https://commons.wikimedia.org/wiki/File%3ASundial_on_the_porch_of_St._Giles_Church%2C_Chesterton.jpg",
  "w": 600,
  "h": 422,
  "public": false,
  "care": ""
 },
 {
  "slug": "soviet-calendar",
  "family": "calendars",
  "title": "Calendar-1929-1930",
  "licence": "Public domain",
  "artist": "Unknown",
  "page": "https://commons.wikimedia.org/wiki/File%3ACalendar-1929-1930.jpg",
  "w": 600,
  "h": 431,
  "public": true,
  "care": ""
 },
 {
  "slug": "eight-hour-day",
  "family": "calendars",
  "title": "Poster promoting the iww campaign for the eight hour work day 1912",
  "licence": "Public domain",
  "artist": "Unknown author",
  "page": "https://commons.wikimedia.org/wiki/File%3APoster_promoting_the_iww_campaign_for_the_eight_hour_work_day_1912.png",
  "w": 600,
  "h": 576,
  "public": true,
  "care": ""
 },
 {
  "slug": "paris-commune",
  "family": "calendars",
  "title": "Hôtel Ville Paris burnt Commune 1871",
  "licence": "Public domain",
  "artist": "Charles Marville",
  "page": "https://commons.wikimedia.org/wiki/File%3AH%C3%B4tel_Ville_Paris_burnt_Commune_1871.jpg",
  "w": 600,
  "h": 349,
  "public": true,
  "care": ""
 },
 {
  "slug": "maya-calendar",
  "family": "calendars",
  "title": "Maya Calendar by Matthew Bisanz",
  "licence": "CC BY-SA 3.0",
  "artist": "MBisanz",
  "page": "https://commons.wikimedia.org/wiki/File%3AMaya_Calendar_by_Matthew_Bisanz.JPG",
  "w": 600,
  "h": 450,
  "public": false,
  "care": ""
 },
 {
  "slug": "aztec-sun-stone",
  "family": "calendars",
  "title": "Aztec Sun Stone Replica cropped",
  "licence": "CC BY-SA 2.5",
  "artist": "en:User:Ancheta Wis",
  "page": "https://commons.wikimedia.org/wiki/File%3AAztec_Sun_Stone_Replica_cropped.jpg",
  "w": 600,
  "h": 579,
  "public": false,
  "care": ""
 },
 {
  "slug": "chinese-calendar",
  "family": "calendars",
  "title": "The Chinese calendar of Jiawunian",
  "licence": "CC BY-SA 3.0",
  "artist": "Orienomesh-w",
  "page": "https://commons.wikimedia.org/wiki/File%3AThe_Chinese_calendar_of_Jiawunian.png",
  "w": 441,
  "h": 600,
  "public": false,
  "care": ""
 },
 {
  "slug": "book-of-hours",
  "family": "calendars",
  "title": "Book of hours - Huntington Library",
  "licence": "CC BY-SA 4.0",
  "artist": "Eric Polk",
  "page": "https://commons.wikimedia.org/wiki/File%3ABook_of_hours_-_Huntington_Library.png",
  "w": 600,
  "h": 443,
  "public": false,
  "care": ""
 },
 {
  "slug": "owen-labour-note",
  "family": "labour",
  "title": "Two hour note - National Equitable Labour Exchange, Birmingham 02",
  "licence": "CC BY-SA 3.0",
  "artist": "Andy Mabbett",
  "page": "https://commons.wikimedia.org/wiki/File%3ATwo_hour_note_-_National_Equitable_Labour_Exchange%2C_Birmingham_02.jpg",
  "w": 600,
  "h": 337,
  "public": false,
  "care": ""
 },
 {
  "slug": "guerrilla-girls",
  "family": "labour",
  "title": "Guerrilla Girls!",
  "licence": "CC BY-SA 2.0",
  "artist": "gaelx",
  "page": "https://commons.wikimedia.org/wiki/File%3AGuerrilla_Girls%21.jpg",
  "w": 401,
  "h": 600,
  "public": false,
  "care": ""
 },
 {
  "slug": "act-up",
  "family": "labour",
  "title": "Spring1991-KodakEktar125Film 0030 - June 3 1991 - The 1st annual Fresno Rainbow Pride - ACT UP CENTRAL VALLEY - George, , Christopher Hamm (9682622796)",
  "licence": "CC BY-SA 2.0",
  "artist": "niiicedave",
  "page": "https://commons.wikimedia.org/wiki/File%3ASpring1991-KodakEktar125Film_0030_-_June_3_1991_-_The_1st_annual_Fresno_Rainbow_Pride_-_ACT_UP_CENTRAL_VALLEY_-_George%2C_%2C_Christopher_Hamm_%289682622796%29.jpg",
  "w": 600,
  "h": 396,
  "public": false,
  "care": ""
 },
 {
  "slug": "museum-jurassic",
  "family": "labour",
  "title": "Outside Museum of Jurassic Technology Los Angeles",
  "licence": "CC BY-SA 4.0",
  "artist": "Tore Danielsson",
  "page": "https://commons.wikimedia.org/wiki/File%3AOutside_Museum_of_Jurassic_Technology_Los_Angeles.jpg",
  "w": 448,
  "h": 600,
  "public": false,
  "care": ""
 },
 {
  "slug": "aion",
  "family": "spirits",
  "title": "Aion mosaic Glyptothek Munich W504",
  "licence": "Public domain",
  "artist": "",
  "page": "https://commons.wikimedia.org/wiki/File%3AAion_mosaic_Glyptothek_Munich_W504.jpg",
  "w": 600,
  "h": 549,
  "public": true,
  "care": ""
 },
 {
  "slug": "chronos",
  "family": "spirits",
  "title": "Chronos,sleeping on Wolff grave-ME fec",
  "licence": "Attribution",
  "artist": "Mutter Erde",
  "page": "https://commons.wikimedia.org/wiki/File%3AChronos%2Csleeping_on_Wolff_grave-ME_fec.jpg",
  "w": 600,
  "h": 450,
  "public": false,
  "care": "funerary"
 },
 {
  "slug": "selene",
  "family": "spirits",
  "title": "Altare di selene, collez. borghese, II sec dc. 03",
  "licence": "CC BY 3.0",
  "artist": "Sailko",
  "page": "https://commons.wikimedia.org/wiki/File%3AAltare_di_selene%2C_collez._borghese%2C_II_sec_dc._03.JPG",
  "w": 381,
  "h": 600,
  "public": false,
  "care": ""
 },
 {
  "slug": "hecate",
  "family": "spirits",
  "title": "Hecate Chiaramonti Inv1922",
  "licence": "Public domain",
  "artist": "Unknown artist",
  "page": "https://commons.wikimedia.org/wiki/File%3AHecate_Chiaramonti_Inv1922.jpg",
  "w": 217,
  "h": 600,
  "public": true,
  "care": ""
 },
 {
  "slug": "saturn",
  "family": "spirits",
  "title": "Francisco de Goya, Saturno devorando a su hijo (1819-1823)",
  "licence": "Public domain",
  "artist": "Francisco Goya",
  "page": "https://commons.wikimedia.org/wiki/File%3AFrancisco_de_Goya%2C_Saturno_devorando_a_su_hijo_%281819-1823%29.jpg",
  "w": 327,
  "h": 600,
  "public": true,
  "care": "gruesome"
 },
 {
  "slug": "thoth",
  "family": "spirits",
  "title": "Thoth (God)",
  "licence": "CC BY-SA 4.0",
  "artist": "Eternal Space",
  "page": "https://commons.wikimedia.org/wiki/File%3AThoth_%28God%29.png",
  "w": 281,
  "h": 600,
  "public": false,
  "care": ""
 },
 {
  "slug": "seshat",
  "family": "spirits",
  "title": "Seshat (Goddess)",
  "licence": "CC BY-SA 4.0",
  "artist": "Eternal Space",
  "page": "https://commons.wikimedia.org/wiki/File%3ASeshat_%28Goddess%29.png",
  "w": 251,
  "h": 600,
  "public": false,
  "care": ""
 },
 {
  "slug": "yama",
  "family": "spirits",
  "title": "Yama deva",
  "licence": "Public domain",
  "artist": "E. A. Rodrigues",
  "page": "https://commons.wikimedia.org/wiki/File%3AYama_deva.JPG",
  "w": 476,
  "h": 600,
  "public": false,
  "care": "living tradition: internal reference only"
 },
 {
  "slug": "mahakala",
  "family": "spirits",
  "title": "The Cosmic Lotus Mahakala and the Ten Sikh Gurus",
  "licence": "Public domain",
  "artist": "anonymous",
  "page": "https://commons.wikimedia.org/wiki/File%3AThe_Cosmic_Lotus_Mahakala_and_the_Ten_Sikh_Gurus.jpg",
  "w": 597,
  "h": 600,
  "public": false,
  "care": "living tradition: internal reference only"
 },
 {
  "slug": "kalachakra",
  "family": "spirits",
  "title": "Kalachakra Mandala Samye Ling",
  "licence": "CC BY-SA 3.0",
  "artist": "Secretlondon",
  "page": "https://commons.wikimedia.org/wiki/File%3AKalachakra_Mandala_Samye_Ling.jpg",
  "w": 600,
  "h": 533,
  "public": false,
  "care": "living tradition: internal reference only"
 },
 {
  "slug": "sandman",
  "family": "spirits",
  "title": "The Sandman",
  "licence": "CC BY-SA 4.0",
  "artist": "Álvaro Fernández González",
  "page": "https://commons.wikimedia.org/wiki/File%3AThe_Sandman.jpg",
  "w": 301,
  "h": 600,
  "public": false,
  "care": "may show a copyrighted character: check before use"
 }
];
module.exports = { REFS, FAMILIES };

return module.exports;
})();

__M__["_bank.js"] = (function () {
var module = { exports: {} }, exports = module.exports;
var require = function (p) { return __M__[p.replace("./", "")]; };
/* MOONLIGHT ATELIER — the furniture of a bank that issues time.
 *
 * A press leaves trim marks and registration crosses (_furniture.js). A
 * bank that issues time leaves its own: a frame with a security border, a
 * serial, an ephemeris, a ring of hours, the zodiac as a hoop, a sky of
 * stars, the eight phases in a row, the ruled page of a passbook, and the
 * type itself, which is a slot. The faces are Alessandro's (fonts/); a plate
 * only names them.
 */
const { INK, DISPLAY, TEXT, n, G } = require("./_core.js");
const { wave, stroke } = require("./_engrave.js");
const { moon } = require("./_bodies.js");
const { cutPath } = require("./_trace.js");

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");

/* a line of type. `face` is display or text; caps in small sizes are set
   wide and tracked */
function say(x, y, s, o) {
  const opt = Object.assign({ size: 14, color: INK.toner, face: "text", weight: 600, anchor: "start", track: 0, stretch: null }, o);
  const fam = opt.face === "display" ? DISPLAY : TEXT;
  return `<text x="${n(x)}" y="${n(y)}" font-family="${fam}" font-size="${opt.size}" font-weight="${opt.weight}"`
    + ` fill="${opt.color}" text-anchor="${opt.anchor}"`
    + (opt.track ? ` letter-spacing="${opt.track}em"` : "")
    + (opt.stretch ? ` font-stretch="${opt.stretch}"` : "")
    + `>${esc(s)}</text>`;
}
/* a caption: text face, capitals, tracked +0.13em */
const caption = (x, y, s, color, o) => say(x, y, String(s).toUpperCase(), Object.assign({ size: 11, color, track: 0.13 }, o));

/* the note's frame: an outer rule, an inner rule, and between them a band of
   engraved wave lines — the part of a banknote nobody reads and everybody
   recognises */
function noteFrame(x, y, w, h, o) {
  const opt = Object.assign({ color: INK.toner, band: 18, pitch: 2.6, amp: 2.2, length: 26, hair: 0.5 }, o);
  const b = opt.band;
  const lines = wave(x, y, w, h, opt.pitch, opt.amp, opt.length, { step: 2 })
    .map((l) => l.filter(([px, py]) => !(px > x + b && px < x + w - b && py > y + b && py < y + h - b)))
    .filter((l) => l.length > 1);
  /* split each guide where it crosses the window, so no stroke jumps the gap */
  const pieces = [];
  for (const l of lines) {
    let run = [l[0]];
    for (let i = 1; i < l.length; i++) {
      if (Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]) > 6) { if (run.length > 1) pieces.push(run); run = []; }
      run.push(l[i]);
    }
    if (run.length > 1) pieces.push(run);
  }
  return stroke(pieces, opt.color, opt.hair)
    + G(opt.color, 1.4, `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}"/>`)
    + G(opt.color, 0.9, `<rect x="${n(x + b)}" y="${n(y + b)}" width="${n(w - 2 * b)}" height="${n(h - 2 * b)}"/>`);
}

/* a serial: the issuing series, then the number, set in the display face */
const serial = (x, y, series, num, color, o) =>
  say(x, y, `${series} ${String(num).padStart(6, "0")}`, Object.assign({ size: 16, color, face: "display", weight: 700, track: 0.06 }, o));

/* the hours of the night round a ring, with the lunar month outside them */
function hourRing(cx, cy, r, color, o) {
  const opt = Object.assign({ hours: 24, tick: 7, w: 1 }, o);
  const out = [];
  for (let i = 0; i < opt.hours; i++) {
    const a = (i / opt.hours) * Math.PI * 2 - Math.PI / 2;
    const len = i % 6 === 0 ? opt.tick * 2 : opt.tick;
    out.push(`<line x1="${n(cx + Math.cos(a) * r)}" y1="${n(cy + Math.sin(a) * r)}" x2="${n(cx + Math.cos(a) * (r - len))}" y2="${n(cy + Math.sin(a) * (r - len))}"/>`);
  }
  return G(color, opt.w, out.join("") + `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}"/>`);
}

/* an ephemeris: columns of figures under hairlines. Real numbers or none:
   the caller passes rows it has computed */
function ephemeris(x, y, cols, rows, color, o) {
  const opt = Object.assign({ row: 22, size: 12 }, o);
  const out = [];
  let cx = x;
  cols.forEach((c, i) => {
    out.push(caption(cx, y, c.label, color, { size: 10 }));
    rows.forEach((r, j) => out.push(say(cx + (c.right ? c.w - 8 : 0), y + (j + 1) * opt.row + 6, r[i], { size: opt.size, color, weight: 500, anchor: c.right ? "end" : "start" })));
    cx += c.w;
  });
  const W = cols.reduce((s, c) => s + c.w, 0);
  out.push(G(color, 0.7, `<line x1="${n(x)}" y1="${n(y + 8)}" x2="${n(x + W)}" y2="${n(y + 8)}"/>`
    + rows.map((r, j) => `<line x1="${n(x)}" y1="${n(y + (j + 1) * opt.row + 13)}" x2="${n(x + W)}" y2="${n(y + (j + 1) * opt.row + 13)}" stroke-width="0.4"/>`).join("")));
  return out.join("");
}

/* the zodiac as a hoop of hairlines: two circles and twelve divisions */
function zodiac(cx, cy, r, color, o) {
  const opt = Object.assign({ band: 14, w: 0.9 }, o);
  const out = [`<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}"/>`, `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r - opt.band)}"/>`];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2, c = Math.cos(a), s = Math.sin(a);
    out.push(`<line x1="${n(cx + c * (r - opt.band))}" y1="${n(cy + s * (r - opt.band))}" x2="${n(cx + c * r)}" y2="${n(cy + s * r)}"/>`);
  }
  return G(color, opt.w, out.join(""));
}

/* a sky: stars placed by a seed, most of them points, a few with a cross */
function stars(W, H, count, color, seed) {
  let s = ((seed | 0) * 69621 + 7) % 2147483647 || 1;
  const r = () => (s = (s * 48271) % 2147483647) / 2147483647;
  const dots = [], crosses = [];
  for (let i = 0; i < count; i++) {
    const x = r() * W, y = r() * H, m = r();
    const rr = 0.5 + m * m * 1.8;
    dots.push(`<circle cx="${n(x)}" cy="${n(y)}" r="${n(rr)}"/>`);
    if (m > 0.93) crosses.push(`<line x1="${n(x - rr * 4)}" y1="${n(y)}" x2="${n(x + rr * 4)}" y2="${n(y)}"/>`
      + `<line x1="${n(x)}" y1="${n(y - rr * 4)}" x2="${n(x)}" y2="${n(y + rr * 4)}"/>`);
  }
  return `<g fill="${color}">${dots.join("")}</g>` + (crosses.length ? G(color, 0.6, crosses.join("")) : "");
}

/* the eight phases in a row, cut flat: new, crescent, quarter, gibbous,
   full, and back */
function phaseStrip(x, y, w, size, color) {
  const fields = [];
  for (let i = 0; i < 8; i++) {
    const age = i / 8, lit = (1 - Math.cos(2 * Math.PI * age)) / 2;
    const cx = x + size / 2 + (i * (w - size)) / 7, cy = y + size / 2;
    fields.push(lit < 0.01 ? (px, py) => Math.abs(Math.hypot(px - cx, py - cy) - size / 2 + 0.5) - 0.5
      : moon(cx, cy, size / 2, lit, age < 0.5 ? 1 : -1));
  }
  const f = (px, py) => { let d = 1e9; for (const g of fields) d = Math.min(d, g(px, py)); return d; };
  return cutPath(f, { x: x - 2, y: y - 2, w: w + 4, h: size + 4, step: Math.max(0.5, size / 40) }, color);
}

/* the ruled page of a passbook: a margin and the lines a balance is written on */
function ledger(x, y, w, h, pitch, color) {
  const out = [`<line x1="${n(x + w * 0.16)}" y1="${n(y)}" x2="${n(x + w * 0.16)}" y2="${n(y + h)}"/>`,
    `<line x1="${n(x + w * 0.8)}" y1="${n(y)}" x2="${n(x + w * 0.8)}" y2="${n(y + h)}"/>`];
  for (let v = y; v <= y + h + 0.01; v += pitch) out.push(`<line x1="${n(x)}" y1="${n(v)}" x2="${n(x + w)}" y2="${n(v)}"/>`);
  return G(color, 0.5, out.join(""));
}

module.exports = { say, caption, noteFrame, serial, hourRing, ephemeris, zodiac, stars, phaseStrip, ledger, esc };

return module.exports;
})();

__M__["_studio.js"] = (function () {
var module = { exports: {} }, exports = module.exports;
var require = function (p) { return __M__[p.replace("./", "")]; };
/* MOONLIGHT ATELIER — the vocabulary, declared once.
 *
 * A plate is made of a reference and what is done to it. Nothing is drawn
 * from nothing: every form on the sheet is one of the NUOVE REF images,
 * worked over three times.
 *
 *   the reference   one of the thirty images of other times (or a file of
 *                   one's own), read as a field of ink: how dark is it here
 *   the treatment   how that field becomes a print: screened (the copier),
 *                   stencil (cut at one or two thresholds, flat, the way a
 *                   riso or a spray stencil cuts), contour (the levels drawn
 *                   as lines, like a survey) or engraved (the width of a line,
 *                   the way notes were pulled)
 *   the document    the grid the time bank lays over it, taken from the
 *                   references too: the five-day calendar, the punch card,
 *                   the decimal day, the three eights, the passbook. A cell
 *                   is printed or left out according to what the document
 *                   says: the rest day, the punched hour, the hours past
 *
 *   PARAMS      every control, and nothing else
 *   buildPlate  a state → an SVG
 *   fromState   the same state → { bg, ink, trim, body }, the shape a batch
 *               plate() returns, so a plate pulled in the atelier prints the
 *               same file from the next mk*.js
 *   emitPlate   that plate() block, as text
 *
 * No fs, no DOM — node requires it, mkbundle.js ships it to the browser.
 */
const M = require("./_core.js");
const { halftone } = require("./_press.js");
const E = require("./_engrave.js");
const TR = require("./_trace.js");
const BK = require("./_bank.js");
const { REFS } = require("./_refs.js");
const { INK, n, rng, svg, svgOpen, SVG_CLOSE } = M;

const q4 = (v) => Number(v.toFixed(4));

/* ---- the formats ------------------------------------------------------- */
const SHEETS = [
  { id: "carre", label: "square 640", w: 640, h: 640 },
  { id: "carre760", label: "square 760", w: 760, h: 760 },
  { id: "affiche", label: "poster 820×1140", w: 820, h: 1140 },
  { id: "paysage", label: "landscape 900×640", w: 900, h: 640 },
  { id: "note", label: "note 1400×640", w: 1400, h: 640, roll: false },
  /* 80 mm thermal paper is 576 dots across */
  { id: "ticket", label: "receipt 576×900", w: 576, h: 900 },
  { id: "cadre", label: "slide 1920×1080", w: 1920, h: 1080, roll: false },
  { id: "bande", label: "strip 1020×300", w: 1020, h: 300, roll: false },
  { id: "libre", label: "custom", w: 0, h: 0 },
];
const INKS = ["night", "moon", "toner", "red", "acid", "silver", "grey"];
const HEXINK = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
const isInk = (v) => typeof v === "string" && HEXINK.test(v);
const inkOf = (v) => INK[v] || (isInk(v) ? v.toLowerCase() : INK.toner);
const refOf = (slug) => REFS.find((r) => r.slug === slug) || null;

/* ---- the documents ------------------------------------------------------
   Each is a grid that comes from a reference, and a rule for which of its
   cells are printed. */
const DOCS = [
  { v: "none", label: "none" },
  { v: "calendario", label: "five-day calendar, 1929" },
  { v: "cartellino", label: "punch card" },
  { v: "decimale", label: "decimal day, 1793" },
  { v: "otto", label: "three eights, 1912" },
  { v: "registro", label: "passbook" },
];

/* ---- every control, in the order a plate is made ------------------------ */
const is = (k, ...v) => (s) => v.indexOf(s[k]) >= 0;
const hasDoc = (s) => s.doc !== "none";
const REFOPTS = [{ v: "", label: "your own file" }].concat(REFS.map((r) => ({ v: r.slug, label: r.title })));

const PARAMS = [
  { id: "sheet", label: "Sheet", fields: [
    { id: "format", type: "select", label: "format", def: "carre",
      help: "The note's proportion, the 80 mm receipt, the slide. Custom frees the two sliders below.",
      options: SHEETS.map((f) => ({ v: f.id, label: f.label })) },
    { id: "w", type: "range", label: "width", unit: "px", min: 240, max: 1920, step: 1, def: 640, when: is("format", "libre") },
    { id: "h", type: "range", label: "height", unit: "px", min: 200, max: 1920, step: 1, def: 640, when: is("format", "libre") },
    { id: "bg", type: "ink", label: "ground", def: "night", options: INKS.concat(["none"]),
      help: "The stock. Night is the house ground: the print is the light knocked out of it." },
  ] },
  { id: "image", label: "Reference", fields: [
    { id: "imgRef", type: "ref", label: "reference", def: "hecate", options: REFOPTS,
      help: "NUOVE REF: thirty images of other times from Wikimedia Commons, each with its licence. A dot marks public domain and CC0, the only ones for public work. Or drop a file of your own on the sheet." },
    { id: "imgName", type: "image", label: "file", def: "hecate.png" },
    { id: "px", type: "range", label: "position", unit: "px", axis: "x", pair: "py", box: "body",
      min: -900, max: 1900, step: 1, def: 0,
      help: "The top-left corner of the box the reference is fitted into. Drag it on the sheet." },
    { id: "py", type: "range", label: "y", unit: "px", axis: "y", pair: "px", min: -900, max: 1900, step: 1, def: 0 },
    { id: "size", type: "range", label: "size", unit: "px", min: 60, max: 2400, step: 1, def: 640,
      help: "The box. Past the sheet, the reference bleeds." },
    { id: "imgLo", type: "range", label: "lights", min: 0, max: 0.8, step: 0.01, def: 0.18,
      help: "How dark a place has to be before it holds any ink." },
    { id: "imgHi", type: "range", label: "darks", min: 0.2, max: 1, step: 0.01, def: 0.78,
      help: "How dark it has to be to hold all of it." },
    { id: "imgGamma", type: "range", label: "midtones", min: 0.4, max: 2.4, step: 0.05, def: 1 },
    { id: "imgInvert", type: "bool", label: "negative", def: false,
      help: "The figure is read as whatever differs from the ground round the edge of the picture. Negative prints the ground instead." },
    { id: "local", type: "range", label: "local contrast", min: 0, max: 1, step: 0.05, def: 0.8,
      help: "Each point measured against its surroundings instead of the whole picture. Raise it for photographs: an unevenly lit statue still cuts into a figure." },
    { id: "smooth", type: "range", label: "soften", unit: "px", min: 0, max: 12, step: 0.5, def: 2.5,
      help: "How much of the picture one point reads before it decides. Higher, and the figure loses its detail and keeps its mass." },
  ] },
  { id: "corps", label: "Treatment", fields: [
    { id: "treat", type: "select", label: "treatment", def: "stencil", options: [
      { v: "stencil", label: "stencil (cut flat)" }, { v: "contour", label: "contour (levels as lines)" },
      { v: "engraved", label: "engraved (lines of ink)" }, { v: "screened", label: "screened (the copier)" }],
      help: "How the reference becomes a print. Stencil cuts it at a threshold into flat shapes. Contour draws its levels as lines, like a survey of a face. Engraved answers each point with the width of a line. Screened answers with the size of a dot." },
    { id: "thr", type: "range", label: "cut at", min: 0.05, max: 0.95, step: 0.01, def: 0.55, when: is("treat", "stencil"),
      help: "The level the stencil is cut at: under it, nothing; over it, ink." },
    { id: "tone", type: "bool", label: "two tones", def: true, when: is("treat", "stencil"),
      help: "A second, lower cut in the second ink, under the first: the half-tones of a two-drum riso." },
    { id: "levels", type: "range", label: "levels", min: 2, max: 40, step: 1, def: 7, when: is("treat", "contour") },
    { id: "lw", type: "range", label: "line", unit: "px", min: 0.3, max: 6, step: 0.1, def: 1.1, when: is("treat", "contour") },
    { id: "guide", type: "select", label: "lines", def: "parallel", when: is("treat", "engraved"),
      options: [{ v: "parallel", label: "parallel" }, { v: "wave", label: "wave (security ground)" }, { v: "concentric", label: "concentric" }] },
    { id: "epitch", type: "range", label: "line spacing", unit: "px", min: 1.6, max: 16, step: 0.1, def: 4.2, when: is("treat", "engraved") },
    { id: "eweight", type: "range", label: "line weight", unit: "px", min: 0.4, max: 12, step: 0.1, def: 3.4, when: is("treat", "engraved") },
    { id: "eangle", type: "range", label: "line angle", unit: "°", min: 0, max: 180, step: 1, def: 28,
      when: (s) => s.treat === "engraved" && s.guide !== "concentric" },
    { id: "eamp", type: "range", label: "swell", unit: "px", min: 0, max: 20, step: 0.5, def: 3,
      when: (s) => s.treat === "engraved" && s.guide !== "parallel" },
    { id: "pitch", type: "range", label: "dot spacing", unit: "px", min: 1.6, max: 13, step: 0.1, def: 4.8, when: is("treat", "screened"),
      help: "Photocopy 4.4–7, device 3.2–4.4, riso 7–13." },
    { id: "angle", type: "range", label: "screen angle", unit: "°", min: 0, max: 90, step: 1, def: 15, when: is("treat", "screened") },
    { id: "dspread", type: "range", label: "dot size", min: 0.3, max: 0.82, step: 0.01, def: 0.56, when: is("treat", "screened") },
    { id: "grain", type: "range", label: "grain", min: 0, max: 0.5, step: 0.01, def: 0.2, when: is("treat", "screened") },
    { id: "pseed", type: "seed", label: "print seed", def: 5, when: is("treat", "screened") },
  ] },
  { id: "appetit", label: "Document", fields: [
    { id: "doc", type: "select", label: "document", def: "calendario", options: DOCS,
      help: "The grid laid over the reference, each from a reference of its own. The calendar of 1929: five days, one group always resting. The punch card: four punches a day, seven days. The decimal day of 1793: ten hours. The IWW's three eights. The passbook's ruled page." },
    { id: "meet", type: "select", label: "the reference", def: "split", when: hasDoc, options: [
      { v: "split", label: "active cells in the ink, the rest in the second ink" },
      { v: "inside", label: "printed only in the active cells" },
      { v: "under", label: "whole, the grid over it" }],
      help: "How the document and the picture meet. Inside: the picture shows only where the document says the time is. Split: the rest of the time prints too, in the second ink." },
    { id: "rest", type: "range", label: "rest day", min: 0, max: 4, step: 1, def: 2, when: is("doc", "calendario"),
      help: "The column that rests. In 1929 every worker had a colour and a day off that was nobody else's." },
    { id: "worked", type: "range", label: "punched", min: 0, max: 28, step: 1, def: 17, when: is("doc", "cartellino"),
      help: "How many of the week's 28 punches were stamped. The stamped slots are the hours sold." },
    { id: "dhour", type: "range", label: "decimal hour", min: 0, max: 10, step: 0.05, def: 6.4, when: is("doc", "decimale"),
      help: "How much of the ten-hour day has passed. The hours that have gone print; the rest are still to come." },
    { id: "share", type: "range", label: "our eight", min: 0, max: 2, step: 1, def: 2, when: is("doc", "otto"),
      help: "Eight hours work, eight hours rest, eight hours for what we will. The third that is active." },
    { id: "rows", type: "range", label: "lines", min: 4, max: 40, step: 1, def: 14, when: is("doc", "registro") },
    { id: "margin", type: "range", label: "margin", unit: "px", min: 0, max: 200, step: 1, def: 36, when: hasDoc },
    { id: "gutter", type: "range", label: "gutter", unit: "px", min: 0, max: 40, step: 0.5, def: 4, when: hasDoc,
      help: "The space between cells, where nothing prints. Wide, and the picture breaks into tiles." },
    { id: "rules", type: "bool", label: "draw the grid", def: false, when: hasDoc },
    { id: "rw", type: "range", label: "grid line", unit: "px", min: 0.3, max: 6, step: 0.1, def: 0.8, when: (s) => hasDoc(s) && s.rules },
    { id: "seed", type: "seed", label: "card seed", def: 7, when: is("doc", "cartellino"),
      help: "Which punches. Same seed, same card." },
  ] },
  { id: "presse", label: "Ink", fields: [
    { id: "ink", type: "ink", label: "ink", def: "moon" },
    { id: "ink2", type: "ink", label: "second ink", def: "red", options: INKS.concat(["none"]),
      help: "The stencil's second tone, the split cells, the misregistered plate and the grid." },
    { id: "mis", type: "bool", label: "misregistered plate", def: false,
      help: "The whole print again, under the first, in the second ink and off by a few pixels." },
    { id: "misx", type: "range", label: "shift", unit: "px", axis: "x", pair: "misy", min: -30, max: 30, step: 1, def: -7, when: (s) => s.mis },
    { id: "misy", type: "range", label: "shift y", unit: "px", axis: "y", pair: "misx", min: -30, max: 30, step: 1, def: 5, when: (s) => s.mis },
  ] },
  { id: "lettrage", label: "Text", fields: [
    { id: "tmode", type: "select", label: "mode", def: "none", options: [{ v: "none", label: "none" }, { v: "cut", label: "cut" }],
      help: "Cut lays the word over the plate in the house face. Printing it through the press waits for the outlines of Alessandro's faces." },
    { id: "text", type: "text", label: "word", def: "MOONLIGHT TIME EXCHANGE", when: (s) => s.tmode !== "none" },
    { id: "tface", type: "select", label: "face", def: "display", when: (s) => s.tmode !== "none",
      options: [{ v: "display", label: "Moonlight Display" }, { v: "text", label: "Moonlight Text" }] },
    { id: "tcap", type: "range", label: "font size", unit: "px", min: 8, max: 400, step: 1, def: 48, when: (s) => s.tmode !== "none" },
    { id: "tx", type: "range", label: "position", unit: "px", axis: "x", pair: "ty", box: "word",
      min: -400, max: 1900, step: 1, def: 40, when: (s) => s.tmode !== "none" },
    { id: "ty", type: "range", label: "y", unit: "px", axis: "y", pair: "tx", min: -400, max: 1900, step: 1, def: 560, when: (s) => s.tmode !== "none" },
    { id: "tink", type: "ink", label: "text ink", def: "same", options: ["same"].concat(INKS), when: (s) => s.tmode !== "none" },
    { id: "tweight", type: "range", label: "weight", min: 300, max: 900, step: 100, def: 700, when: (s) => s.tmode !== "none" },
    { id: "ttrack", type: "range", label: "letter spacing", min: -0.05, max: 0.4, step: 0.01, def: 0.04, when: (s) => s.tmode !== "none" },
    { id: "twidth", type: "range", label: "width", unit: "%", min: 62, max: 125, step: 1, def: 100, when: (s) => s.tmode !== "none" },
  ] },
];
for (const g of PARAMS) for (const f of g.fields) if (f.type === "ink" && !f.options) f.options = INKS.slice();

/* the page still speaks of a body: here it is always the reference */
const DEFAULTS = (() => {
  const d = { name: "untitled", num: 32, sym: "image", imgCrop: false, trimMarks: false };
  for (const g of PARAMS) for (const f of g.fields) d[f.id] = f.def;
  return d;
})();
const FIELDS = (() => { const m = {}; for (const g of PARAMS) for (const f of g.fields) m[f.id] = f; return m; })();
const visible = (f, s) => !f.when || f.when(s);
const sheetOf = (s) => {
  const p = SHEETS.find((x) => x.id === s.format) || SHEETS[0];
  return p.id === "libre" ? { w: s.w, h: s.h } : { w: p.w, h: p.h };
};

/* ---- a body that is not ours ------------------------------------------- */
let LOADED = null;
const useImage = (img) => { LOADED = img && img.px ? img : null; return LOADED; };
const theImage = () => LOADED;

/* ---- the reference, as a field of ink -----------------------------------
   Every pixel answers how much ink it would hold (its darkness through the
   lights, darks and midtones), the answers are softened by two passes of a
   box blur, and the sheet asks the result with a bilinear read. */
const TABLES = new Map();
function inkTable(img, s) {
  const key = [s.imgLo, s.imgHi, s.imgGamma, s.imgInvert, s.smooth, s.local].join("|");
  let per = TABLES.get(img);
  if (!per) { per = new Map(); TABLES.set(img, per); }
  if (per.has(key)) return per.get(key);
  const W = img.w, H = img.h, px = img.px, t = new Float32Array(W * H);
  const span = Math.max(1e-6, s.imgHi - s.imgLo);
  const lum = (i) => {
    const a = px[i * 4 + 3] / 255;
    return ((0.2126 * px[i * 4] + 0.7152 * px[i * 4 + 1] + 0.0722 * px[i * 4 + 2]) / 255) * a + (1 - a);
  };
  /* the figure is whatever is not the ground, and the ground is what runs
     round the edge: a statue photographed on white is printed from its
     darks, an icon on black from its lights. Negative prints the ground. */
  let edge = 0, ne = 0;
  for (let x = 0; x < W; x++) { edge += lum(x) + lum((H - 1) * W + x); ne += 2; }
  for (let y = 0; y < H; y++) { edge += lum(y * W) + lum(y * W + W - 1); ne += 2; }
  const darkGround = edge / ne < 0.5;
  for (let i = 0; i < W * H; i++) {
    const l = lum(i), far = darkGround ? l : 1 - l;
    let v = Math.max(0, Math.min(1, (far - s.imgLo) / span));
    if (s.imgGamma !== 1) v = Math.pow(v, s.imgGamma);
    t[i] = s.imgInvert ? 1 - v : v;
  }
  /* local contrast: each point measured against its neighbourhood rather
     than against the whole picture, so a photograph lit unevenly still cuts
     into a figure, the way a photocopier set to text makes one */
  if (s.local > 0) {
    const big = Float32Array.from(t), R = Math.max(2, Math.round(Math.max(W, H) / 14));
    for (let pass = 0; pass < 2; pass++) { blurRows(big, W, H, R); blurCols(big, W, H, R); }
    for (let i = 0; i < W * H; i++) {
      const hp = Math.max(0, Math.min(1, (t[i] - big[i]) * 2.2 + 0.5));
      t[i] = t[i] * (1 - s.local) + hp * s.local;
    }
  }
  const r = Math.round(s.smooth);
  if (r > 0) for (let pass = 0; pass < 2; pass++) { blurRows(t, W, H, r); blurCols(t, W, H, r); }
  per.set(key, t);
  return t;
}
function blurRows(t, W, H, r) {
  const row = new Float32Array(W);
  for (let y = 0; y < H; y++) {
    let acc = 0;
    for (let x = -r; x <= r; x++) acc += t[y * W + Math.min(W - 1, Math.max(0, x))];
    for (let x = 0; x < W; x++) {
      row[x] = acc / (2 * r + 1);
      acc += t[y * W + Math.min(W - 1, x + r + 1)] - t[y * W + Math.max(0, x - r)];
    }
    t.set(row, y * W);
  }
}
function blurCols(t, W, H, r) {
  const col = new Float32Array(H);
  for (let x = 0; x < W; x++) {
    let acc = 0;
    for (let y = -r; y <= r; y++) acc += t[Math.min(H - 1, Math.max(0, y)) * W + x];
    for (let y = 0; y < H; y++) {
      col[y] = acc / (2 * r + 1);
      acc += t[Math.min(H - 1, y + r + 1) * W + x] - t[Math.max(0, y - r) * W + x];
    }
    for (let y = 0; y < H; y++) t[y * W + x] = col[y];
  }
}
/* the reader: sheet coordinates → 0..1 of ink; nothing outside the picture */
function reader(img, s) {
  const t = inkTable(img, s), W = img.w, H = img.h;
  const k = Math.min(s.size / W, s.size / H);
  const ox = s.px + (s.size - W * k) / 2, oy = s.py + (s.size - H * k) / 2;
  const read = (x, y) => {
    const u = (x - ox) / k - 0.5, v = (y - oy) / k - 0.5;
    if (u < 0 || v < 0 || u > W - 1 || v > H - 1) return 0;
    const i = Math.floor(u), j = Math.floor(v), fx = u - i, fy = v - j;
    const i1 = Math.min(W - 1, i + 1), j1 = Math.min(H - 1, j + 1);
    const a = t[j * W + i], b = t[j * W + i1], c = t[j1 * W + i], d = t[j1 * W + i1];
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy;
  };
  read.box = { x: q4(ox), y: q4(oy), w: q4(W * k), h: q4(H * k) };
  return read;
}

/* ---- the document: a grid, and which cells are the time ------------------ */
function docCells(s, W, H) {
  const m = s.margin, x0 = m, y0 = m, w = W - 2 * m, h = H - 2 * m;
  const cells = [];
  const grid = (cols, rows, on) => {
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      cells.push({ x: x0 + (i * w) / cols, y: y0 + (j * h) / rows, w: w / cols, h: h / rows, on: on(i, j) });
    }
  };
  switch (s.doc) {
    case "calendario": grid(5, 6, (i) => i !== (((s.rest | 0) % 5) + 5) % 5); break;
    case "cartellino": {
      let r = ((s.seed | 0) * 7919 + 1) % 2147483647 || 1;
      const order = [];
      for (let i = 0; i < 28; i++) order.push(i);
      for (let i = 27; i > 0; i--) { r = (r * 16807) % 2147483647; const j = r % (i + 1); [order[i], order[j]] = [order[j], order[i]]; }
      const punched = new Set(order.slice(0, Math.max(0, Math.min(28, s.worked | 0))));
      grid(4, 7, (i, j) => punched.has(j * 4 + i));
      break;
    }
    case "decimale": {
      /* ten hours across; the hour in progress is printed as far as it has run */
      for (let i = 0; i < 10; i++) {
        const run = Math.max(0, Math.min(1, s.dhour - i));
        cells.push({ x: x0 + (i * w) / 10, y: y0, w: w / 10, h, on: run >= 1, run });
      }
      break;
    }
    case "otto": grid(1, 3, (i, j) => j === (((s.share | 0) % 3) + 3) % 3); break;
    case "registro": {
      const cols = [0, 0.16, 0.8, 1];
      for (let j = 0; j < s.rows; j++) for (let c = 0; c < 3; c++) {
        cells.push({ x: x0 + cols[c] * w, y: y0 + (j * h) / s.rows, w: (cols[c + 1] - cols[c]) * w, h: h / s.rows, on: c === 1 });
      }
      break;
    }
    default: break;
  }
  for (const c of cells) { c.x = q4(c.x); c.y = q4(c.y); c.w = q4(c.w); c.h = q4(c.h); }
  return cells;
}
/* 1 inside the part of a cell that is the time (want) or is not (!want);
   the gutter belongs to neither. A cell's share is 1 or 0, or, for the hour
   of the decimal day still running, the fraction that has run. */
function cellMask(cells, g, want) {
  const parts = [];
  for (const c of cells) {
    const f = c.run !== undefined ? c.run : c.on ? 1 : 0;
    const x0 = want ? c.x + g / 2 : c.x + c.w * f + (f > 0 ? g / 2 : g / 2);
    const x1 = want ? c.x + c.w * f - g / 2 : c.x + c.w - g / 2;
    if (x1 > x0) parts.push([x0, c.y + g / 2, x1, c.y + c.h - g / 2]);
  }
  return (x, y) => {
    for (const p of parts) if (x > p[0] && x < p[2] && y > p[1] && y < p[3]) return 1;
    return 0;
  };
}
function docRules(cells, color, w) {
  const out = cells.map((c) => `<rect x="${n(c.x)}" y="${n(c.y)}" width="${n(c.w)}" height="${n(c.h)}"/>`);
  return `<g fill="none" stroke="${color}" stroke-width="${n(w)}">${out.join("")}</g>`;
}

/* ---- one pass of the read picture through the chosen treatment ----------- */
function treat(s, read, color, color2, W, H, mask, hooks) {
  const ink = mask ? (x, y) => read(x, y) * mask(x, y) : read;
  const b = read.box;
  const x = Math.max(0, b.x), y = Math.max(0, b.y);
  const w = Math.min(W, b.x + b.w) - x, h = Math.min(H, b.y + b.h) - y;
  if (w <= 0 || h <= 0) return "";
  const step = Math.max(0.8, Math.min(2.4, Math.max(w, h) / 520));
  switch (s.treat) {
    case "stencil": {
      const cut = (t, c) => TR.cutPath((px, py) => (t - ink(px, py)) * 60, { x, y, w, h, step }, c);
      return (s.tone && color2 ? cut(s.thr * 0.55, color2) : "") + cut(s.thr, color);
    }
    case "contour": {
      const out = [];
      for (let k = 1; k <= s.levels; k++) {
        const t = k / (s.levels + 1);
        const d = TR.trace((px, py) => (t - ink(px, py)) * 60, { x, y, w, h, step });
        if (d) out.push(`<path d="${d}"/>`);
      }
      return out.length ? `<g fill="none" stroke="${color}" stroke-width="${n(s.lw)}" stroke-linejoin="round">${out.join("")}</g>` : "";
    }
    case "engraved": {
      const guides = s.guide === "concentric"
        ? E.concentric(q4(b.x + b.w / 2), q4(b.y + b.h / 2), s.epitch / 2, Math.hypot(w, h) / 2 + s.epitch, s.epitch, { ripple: s.eamp, lobes: 9 })
        : s.guide === "wave" ? E.wave(x, y, w, h, s.epitch, s.eamp, s.epitch * 9, { angle: s.eangle })
        : E.parallel(x, y, w, h, s.epitch, s.eangle);
      return E.engrave({ guides, cover: ink, weight: s.eweight, min: 0.04, color });
    }
    default:
      return halftone({ x, y, w, h, cell: s.pitch, angle: s.angle, spread: s.dspread, grain: s.grain,
        stray: 0.35, seed: s.pseed | 0, color, min: 0.015, cap: true, cover: ink, onBand: hooks ? hooks.band : null });
  }
}

/* ---- the word ---------------------------------------------------------- */
function textBox(text, tx, ty, cap, o) {
  const opt = Object.assign({ track: 0.04, width: 100, face: "display" }, o);
  const adv = (opt.face === "display" ? 0.56 : 0.6) * (opt.width / 100) + opt.track;
  return { w: Math.max(1, String(text).length * cap * adv), h: cap * 0.74 };
}
const stWord = (s, color) => BK.say(s.tx, q4(s.ty + s.tcap * 0.72), s.text, {
  size: s.tcap, color, face: s.tface, weight: s.tweight, track: s.ttrack,
  stretch: s.twidth !== 100 ? s.twidth + "%" : null });

/** state → the layers of the plate. With hooks, the screened pass is handed
    over in strips as it prints; the file is the same either way. */
function compose(state, img, hooks) {
  const s = Object.assign({}, DEFAULTS, state, { sym: "image" });
  const { w: W, h: H } = sheetOf(s);
  if (!img) throw new Error("no image yet");
  const bg = s.bg === "none" ? null : inkOf(s.bg);
  const ink = inkOf(s.ink), ink2 = s.ink2 === "none" ? null : inkOf(s.ink2);
  const read = reader(img, s);
  const layers = [];
  const cells = s.doc !== "none" ? docCells(s, W, H) : [];
  const on = cells.length && s.meet !== "under" ? cellMask(cells, s.gutter, true) : null;
  const off = cells.length && s.meet === "split" ? cellMask(cells, s.gutter, false) : null;
  let watched = -1;
  const watch = () => {
    if (!hooks || s.treat !== "screened") return null;
    watched = layers.length;
    hooks.open(svgOpen(W, H, bg) + layers.join("") + `<g fill="${ink}">`, W, H);
    return hooks;
  };
  if (s.mis && ink2) {
    const sh = Object.assign({}, s, { px: s.px + s.misx, py: s.py + s.misy, tone: false });
    layers.push(treat(sh, reader(img, sh), ink2, null, W, H, on, null));
  }
  if (off && ink2) layers.push(treat(Object.assign({}, s, { tone: false }), read, ink2, null, W, H, off, null));
  layers.push(treat(s, read, ink, ink2, W, H, on, watch()));
  if (cells.length && s.rules) layers.push(docRules(cells, ink2 || ink, s.rw));
  if (s.tmode === "cut") layers.push(stWord(s, inkOf(s.tink === "same" ? s.ink : s.tink)));
  if (hooks && watched >= 0) hooks.close("</g>" + layers.slice(watched + 1).join("") + SVG_CLOSE);
  return { s, W, H, bg, layers };
}

function buildPlate(state, hooks, img) {
  const t0 = Date.now();
  const c = compose(state, img || theImage(), hooks);
  const out = svg(c.W, c.H, c.layers.join(""), c.bg);
  return { svg: out, w: c.W, h: c.H,
    dots: (out.match(/<circle/g) || []).length + (out.match(/<path/g) || []).length,
    kb: Math.round(out.length / 1024), ms: Date.now() - t0 };
}

/** the same state, as a batch plate() returns it */
function fromState(state, img) {
  const c = compose(state, img, null);
  return { bg: c.bg, ink: inkOf(c.s.ink), trim: false, body: c.layers.join("") };
}

/* ---- the same state, as the code a batch script would hold -------------- */
function emitPlate(state) {
  const s = Object.assign({}, DEFAULTS, state);
  const { w: W, h: H } = sheetOf(s);
  const diff = {};
  for (const g of PARAMS) for (const f of g.fields) {
    if (f.type === "image" || !visible(f, s)) continue;
    if (s[f.id] !== f.def) diff[f.id] = s[f.id];
  }
  if (s.seed !== DEFAULTS.seed) diff.seed = s.seed;
  const body = JSON.stringify(diff, null, 1).replace(/\n\s*/g, " ").replace(/"(\w+)":/g, "$1:");
  const name = `${String(s.num).padStart(2, "0")}-${s.name}`;
  const r = refOf(s.imgRef), L = [];
  if (r) {
    L.push(`/* ${r.title}: ${r.licence}${r.artist ? ", " + r.artist : ""}${r.public ? "" : " · not for public work"}`);
    L.push(`   ${r.page} */`);
    L.push(`const IMG = readPNG(path.join(__dirname, "..", "refs", ${JSON.stringify(r.slug + ".png")}));`);
  } else {
    L.push(`/* the image is not in this file: put ${s.imgName} beside the script, as a PNG */`);
    L.push(`const IMG = readPNG(path.join(__dirname, ${JSON.stringify(String(s.imgName).replace(/\.\w+$/, ".png"))}));`);
  }
  L.push(`plate("${name}", ${W}, ${H}, () => fromState(${body}, IMG));`);
  return "/* from _studio.js: fromState · from _raster.js: readPNG */\n" + L.join("\n");
}

/* ---- the same plate, cheap enough to look at ---------------------------- */
const DOT = /<circle cx="(-?[\d.]+)" cy="(-?[\d.]+)" r="([\d.]+)"\/>/g;
function compactDots(svgText, prec) {
  const q = (v) => Number(v.toFixed(prec === undefined ? 1 : prec));
  return svgText.replace(/<g fill="([^"]+)">((?:<circle [^>]*\/>)+)<\/g>/g, (m, fill, body) => {
    let d = "";
    body.replace(DOT, (mm, x, y, r) => {
      const R = q(+r), D = q(R * 2);
      d += `M${q(+x - R)} ${q(+y)}a${R} ${R} 0 1 0 ${D} 0a${R} ${R} 0 1 0 ${-D} 0`;
      return "";
    });
    return `<path fill="${fill}" d="${d}"/>`;
  });
}

/* ---- a pull at random --------------------------------------------------- */
function rollState(seed) {
  const r = rng(seed || Math.floor(Math.random() * 99999) + 1);
  const pick = (a) => a[Math.floor(r() * a.length) % a.length];
  const fmt = pick(SHEETS.filter((f) => f.id !== "libre" && f.roll !== false));
  const ref = pick(REFS.filter((x) => !x.care || x.care.indexOf("living") < 0));
  const bg = pick(["night", "night", "night", "moon", "moon", "red"]);
  const ink = bg === "night" ? pick(["moon", "moon", "silver"]) : bg === "red" ? pick(["night", "moon"]) : pick(["toner", "toner", "red"]);
  const size = Math.round(Math.max(fmt.w, fmt.h) * (0.9 + r() * 0.5));
  return Object.assign({}, DEFAULTS, {
    format: fmt.id, bg, ink, ink2: bg === "red" ? "night" : pick(["red", "red", "acid", "silver"]),
    imgRef: ref.slug, imgName: ref.slug + ".png", imgInvert: r() > 0.85,
    size, px: Math.round((fmt.w - size) / 2 + (r() - 0.5) * size * 0.3), py: Math.round((fmt.h - size) / 2 + (r() - 0.5) * size * 0.3),
    imgLo: Number((0.1 + r() * 0.2).toFixed(2)), imgHi: Number((0.6 + r() * 0.3).toFixed(2)),
    smooth: pick([1, 1.5, 2, 3, 5]), local: pick([0, 0, 0.5, 0.7, 0.9]),
    treat: pick(["stencil", "stencil", "contour", "engraved", "screened"]),
    thr: Number((0.3 + r() * 0.35).toFixed(2)), tone: r() > 0.5,
    levels: 6 + Math.floor(r() * 18), lw: Number((0.6 + r() * 1.4).toFixed(1)),
    guide: pick(["parallel", "wave", "concentric"]), epitch: Number((3 + r() * 4).toFixed(1)),
    eweight: Number((2.4 + r() * 3).toFixed(1)), eangle: Math.round(r() * 180), eamp: Math.round(r() * 6),
    pitch: Number((3.6 + r() * 4).toFixed(1)), angle: pick([15, 75, 45]), dspread: Number((0.48 + r() * 0.2).toFixed(2)),
    pseed: Math.floor(r() * 60) + 3,
    doc: pick(["none", "calendario", "calendario", "cartellino", "decimale", "otto", "registro"]),
    meet: pick(["inside", "inside", "split", "under"]), rest: Math.floor(r() * 5), worked: Math.floor(r() * 29),
    dhour: Number((r() * 10).toFixed(2)), share: Math.floor(r() * 3), rows: 8 + Math.floor(r() * 16),
    margin: pick([0, 24, 36, 60]), gutter: pick([0, 2, 4, 8, 14]), rules: r() > 0.6, seed: Math.floor(r() * 900) + 3,
    mis: r() > 0.75,
  });
}

const text = { textBox };
module.exports = { PARAMS, FIELDS, DEFAULTS, SHEETS, INKS, INK, REFS, DOCS, inkOf, isInk, refOf,
  compactDots, buildPlate, fromState, emitPlate, rollState, sheetOf, visible, useImage, theImage, text,
  SOURCE: {}, stMetrics: (W, H) => ({ cx: W / 2, cy: H / 2 }) };

return module.exports;
})();
global.MOONLIGHT = { fromState: __M__["_studio.js"].fromState };
})(typeof self !== "undefined" ? self : window);
