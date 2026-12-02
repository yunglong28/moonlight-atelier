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
