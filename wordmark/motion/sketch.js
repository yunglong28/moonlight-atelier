/* Moonlight Time Exchange: the mark in motion (p5.js).

The letters stay still. Around the Earth, after TIME, the Moon's orbit turns:
an ellipse with the Earth at one focus, drawn N times, each turn rotated a
little further (the precession of the Moon's orbit, as in the still mark).
In one loop every orbit advances by one step and every moon goes round twice,
so the last frame meets the first: the loop has no seam.

Keys: 1 square · 2 story · 3 landscape · C colours · G save a GIF of one loop
      S save this frame as PNG · space pause
Everything that shapes the motion is in the constants below. */

const LOOP = 8;            // seconds per loop
const FPS = 30;
const N = 5;               // orbits drawn at once
const STEP = 22;           // degrees between two orbits (and the advance per loop)
const A = 430;             // orbit semi-major axis, design units (the letters are 1000 wide)
const E = 0.55;            // eccentricity, exaggerated as in the diagram
const GAP = 5;             // the two lines of an orbit are this far apart
const LW = 5.6;            // line weight, design units
const EARTH_R = 16;        // Earth radius
const MOON_R = 8;
const TILT = -126;          // orientation of the first orbit, degrees

const FORMATS = { square: [1080, 1080], story: [1080, 1920], landscape: [1920, 1080] };
const PALETTES = [
  ["Lilac on Night", "#bb80e7", "#0c0e13"], ["Acid on Night", "#a3e20b", "#0c0e13"],
  ["Night on Lilac", "#0c0e13", "#bb80e7"], ["Night on Acid", "#0c0e13", "#a3e20b"],
  ["Night on Paper", "#0c0e13", "#ece8dd"], ["Paper on Night", "#ece8dd", "#0c0e13"],
];

let D, LETTERS, HALO, BOX, format = "square", pal = 0, paused = false, t0 = 0, pausedAt = 0;
const q = new URLSearchParams(location.search);
if (FORMATS[q.get("format")]) format = q.get("format");
if (q.get("palette") !== null) pal = (+q.get("palette")) % PALETTES.length;

function preload() { D = loadJSON("data.json"); }

function setup() {
  const [w, h] = FORMATS[format];
  createCanvas(w, h).parent("stage");
  pixelDensity(1);
  frameRate(FPS);
  const m = new DOMMatrix().scale(1 / D.fine);
  LETTERS = new Path2D(); LETTERS.addPath(new Path2D(D.letters.contour), m);
  HALO = new Path2D(); HALO.addPath(new Path2D(D.letters.halo), m);
  BOX = sweepBox();
  if (q.get("still") !== null) noLoop();
  window.renderAt = (t) => { drawMark(t); return document.querySelector("canvas").toDataURL("image/png"); };
  window.loopFrames = LOOP * FPS;
  window.loopSeconds = LOOP;
  label();
}

function draw() {
  const ms = paused ? pausedAt : millis() - t0;
  drawMark(((ms / 1000) % LOOP) / LOOP);
}

/* the composition's box, in design units: the letters, and every point the
   orbits reach while they sweep their window of angles */
function sweepBox() {
  const b = A * Math.sqrt(1 - E * E), c = A * E, r = GAP + LW;
  let x0 = 0, y0 = 0, x1 = D.width, y1 = D.height;
  for (let d = TILT; d <= TILT + (N + 1) * STEP; d += 1) {
    const th = (d * Math.PI) / 180;
    for (let s = 0; s < 360; s += 2) {
      const u = (A + r) * Math.cos((s * Math.PI) / 180) + c, v = (b + r) * Math.sin((s * Math.PI) / 180);
      const x = D.earth.x + u * Math.cos(th) - v * Math.sin(th), y = D.earth.y + u * Math.sin(th) + v * Math.cos(th);
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
  }
  return [x0, y0, x1, y1];
}

/* the frame at loop phase t, 0 <= t < 1 */
function drawMark(t) {
  const [ink, ground] = PALETTES[pal].slice(1);
  const ctx = drawingContext;
  background(ground);
  const ex = D.earth.x, ey = D.earth.y;
  const [x0, y0, x1, y1] = BOX;
  const k = Math.min((width * 0.84) / (x1 - x0), (height * 0.84) / (y1 - y0));
  ctx.save();
  ctx.translate(width / 2 - ((x0 + x1) / 2) * k, height / 2 - ((y0 + y1) / 2) * k);
  ctx.scale(k, k);
  ctx.lineWidth = LW;
  ctx.lineJoin = "round";
  ctx.strokeStyle = ink;

  // the orbits: N + 1, the first fading in and the last fading out
  const b = A * Math.sqrt(1 - E * E), c = A * E;
  for (let j = 0; j <= N; j++) {
    const alpha = j === 0 ? t : j === N ? 1 - t : 1;
    const th = ((TILT + (j + t) * STEP) * Math.PI) / 180;
    ctx.globalAlpha = alpha;
    ctx.save();
    ctx.translate(ex, ey);
    ctx.rotate(th);
    ctx.translate(c, 0);                       // the Earth sits at a focus, not at the centre
    for (const g of [-GAP, GAP]) {
      ctx.beginPath();
      ctx.ellipse(0, 0, A + g, b + g, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    // its moon: two rounds per loop, each orbit's moon at its own place
    const ph = Math.PI * 2 * (2 * t + j / N);
    moon(ctx, A * Math.cos(ph), b * Math.sin(ph), MOON_R, ground);
    ctx.restore();
  }
  ctx.globalAlpha = 1;

  // the halo cuts the orbits short of the letters; the Earth gets its own
  ctx.fillStyle = ground;
  ctx.fill(HALO);
  ctx.beginPath(); ctx.arc(ex, ey, EARTH_R + 14, 0, Math.PI * 2); ctx.fill();
  moon(ctx, ex, ey, EARTH_R, ground);
  // the letters, as contour lines
  ctx.lineWidth = LW * 0.9;
  ctx.stroke(LETTERS);
  ctx.restore();
}

/* a disc drawn in the contour style: two rings and the ground inside */
function moon(ctx, x, y, r, ground) {
  ctx.save();
  ctx.fillStyle = ground;
  ctx.beginPath(); ctx.arc(x, y, r + GAP, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, Math.max(1, r - GAP), 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

function keyPressed() {
  const fmt = { 1: "square", 2: "story", 3: "landscape" }[key];
  if (fmt) { format = fmt; resizeCanvas(...FORMATS[fmt]); }
  else if (key === "c" || key === "C") pal = (pal + 1) % PALETTES.length;
  else if (key === "g" || key === "G") saveGif(`mte-mark-${format}-${pal}`, LOOP, { units: "seconds", delay: 0 });
  else if (key === "s" || key === "S") saveCanvas(`mte-mark-${format}-${pal}`, "png");
  else if (key === " ") { if (paused) { t0 += millis() - t0 - pausedAt; paused = false; } else { pausedAt = millis() - t0; paused = true; } }
  label();
}

function label() {
  const el = document.getElementById("label");
  if (el) el.textContent = `${format} · ${PALETTES[pal][0]} · keys: 1 2 3 format, C colours, G GIF, S PNG, space pause`;
}
