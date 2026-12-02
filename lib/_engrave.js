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
