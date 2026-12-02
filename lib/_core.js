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
