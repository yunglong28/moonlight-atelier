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
