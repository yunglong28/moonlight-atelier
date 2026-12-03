/* Step 10. The animated mark: data for the p5.js sketch in motion/.

The still mark (step 2) fuses the letters and the image of the orbit's
precession into one picture. To animate it, the two are separated: the
letters stay still, drawn as in the posters (contour lines, three levels,
from build/letters-stack.png), and the orbits are redrawn by the sketch as
ellipses with the Earth at one focus, each turn rotated a little further, the
way the Moon's orbit precesses. Around the letters a halo, in the ground
colour, cuts the orbits short, as in the still mark.

This step writes motion/data.json: the letters' contour lines and their halo
as SVG path data, in a space 1000 units wide, and where the Earth sits.

Usage:  node scripts/10-motion-sketch.js                     writes motion/data.json
        node scripts/10-motion-sketch.js render [format] [palette]
            renders one loop of the sketch frame by frame in headless Chrome
            and encodes it with ffmpeg into out/motion/: an MP4 (H.264) and a
            GIF. format: square | story | landscape (default square);
            palette: 0-5, as in the sketch (default 0, Lilac on Night).
            "render all" renders the set listed in SETS below.
Needs:  build/letters-stack.png (step 1); for render, Chrome and ffmpeg. */
const fs = require("fs");
const http = require("http");
const { execFileSync } = require("child_process");
const path = require("path");
const S = require("../engine/_studio.js");
const { readPNG } = require("../engine/_raster.js");

const HERE = path.join(__dirname, "..");   // the wordmark folder
if (process.argv[2] === "render") { render(process.argv.slice(3)); return; }
const LETTERS = readPNG(path.join(HERE, "build", "letters-stack.png"));
const UNIT = 1000 / LETTERS.w;                 // design units per letters pixel
const FINE = 3;                                // traced at 3x the design size, for smooth outlines
const W = 1000 * FINE, H = Math.round(LETTERS.h * UNIT * FINE);

/* the same call 03-plates.js makes, on the letters alone */
const layer = (st) => S.fromState(Object.assign({ format: "libre", w: W, h: H, doc: "none", bg: "none", imgRef: "",
  px: 0, py: -(W - H) / 2, size: W, imgLo: 0, imgHi: 1, local: 0 }, st), LETTERS).body;
const ds = (svg) => [...svg.matchAll(/ d="([^"]*)"/g)].map((m) => m[1]).join("");

const contour = ds(layer({ treat: "contour", levels: 3, lw: FINE, smooth: 4 * FINE, ink: "#000000" }));
/* the gap of the still mark: 45 letters pixels, here in design units */
const haloAll = ds(layer({ treat: "stencil", tone: false, thr: 0.04, smooth: 45 * UNIT * FINE, ink: "#000000" }));
/* the halo is solid: the counters of the letters (inside O, A, C) are filled,
   as the dilation of 02-mark.py fills them. Outer outlines and holes run in
   opposite directions; keep the direction of the largest outline. */
const area = (p) => p.reduce((a, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return a + x * v - u * y; }, 0) / 2;
const subs = haloAll.match(/M[^M]*/g).map((d) => ({ d, a: area([...d.matchAll(/(-?[\d.]+)[ ,](-?[\d.]+)/g)].map((m) => [+m[1], +m[2]])) }));
const big = subs.reduce((m, s) => (Math.abs(s.a) > Math.abs(m.a) ? s : m));
const halo = subs.filter((s) => Math.sign(s.a) === Math.sign(big.a)).map((s) => s.d).join("");

const data = {
  width: W / FINE, height: H / FINE, fine: FINE,     // paths are in units x FINE: the sketch scales them down
  letters: { contour, halo },
  earth: { x: +(2135 * UNIT).toFixed(1), y: +(630 * UNIT).toFixed(1) },   // EARTH_AT of 02-mark.py
};
fs.mkdirSync(path.join(HERE, "motion"), { recursive: true });
fs.writeFileSync(path.join(HERE, "motion", "data.json"), JSON.stringify(data));
console.log(`motion/data.json  ${W}x${H}, contour ${(contour.length / 1024) | 0} KB, halo ${(halo.length / 1024) | 0} KB`);

/* ---- render: one loop, frame by frame, then ffmpeg ---- */
function render(args) {
  const SETS = [["square", 0], ["square", 1], ["square", 2], ["story", 0], ["landscape", 0]];
  const jobs = args[0] === "all" ? SETS : [[args[0] || "square", +(args[1] || 0)]];
  const puppeteer = require("puppeteer-core");
  const CHROME = process.env.CHROME || [
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser",
  ].find((p) => fs.existsSync(p));
  const TYPES = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json" };
  const server = http.createServer((req, res) => {
    const f = path.join(HERE, "motion", decodeURIComponent(req.url.split("?")[0]));
    if (!f.startsWith(path.join(HERE, "motion")) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream" });
    fs.createReadStream(f).pipe(res);
  }).listen(0);
  const port = server.address().port;
  const OUT = path.join(HERE, "out", "motion");
  fs.mkdirSync(OUT, { recursive: true });
  (async () => {
    const b = await puppeteer.launch({ executablePath: CHROME, headless: "new", args: ["--no-sandbox"] });
    const page = await b.newPage();
    /* cdnjs may be out of reach: the page falls back to its local p5.min.js */
    await page.setRequestInterception(true);
    page.on("request", (r) => (r.url().startsWith("http://localhost") ? r.continue() : r.abort()));
    for (const [format, pal] of jobs) {
      const name = `mte-mark-${format}-${["lilac-night", "acid-night", "night-lilac", "night-acid", "night-paper", "paper-night"][pal]}`;
      const tmp = fs.mkdtempSync(path.join(require("os").tmpdir(), "mte-frames-"));
      await page.goto(`http://localhost:${port}/index.html?still&format=${format}&palette=${pal}`, { waitUntil: "load" });
      await page.waitForFunction("window.renderAt && window.loopFrames", { timeout: 60000 });
      const [n, secs] = await page.evaluate("[window.loopFrames, window.loopSeconds]");
      for (let i = 0; i < n; i++) {
        const d = await page.evaluate((t) => window.renderAt(t), i / n);
        fs.writeFileSync(path.join(tmp, `f${String(i).padStart(4, "0")}.png`), Buffer.from(d.split(",")[1], "base64"));
      }
      const fps = String(n / secs), src = ["-framerate", fps, "-i", path.join(tmp, "f%04d.png")];
      execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...src, "-c:v", "libx264", "-preset", "veryfast", "-crf", "18",
        "-pix_fmt", "yuv420p", "-movflags", "+faststart", path.join(OUT, name + ".mp4")]);
      /* the GIF: 15 frames a second, 720 px on the long side, one palette for the whole loop */
      execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...src, "-vf",
        "fps=15,scale='if(gt(iw,ih),720,-2)':'if(gt(iw,ih),-2,720)':flags=lanczos,split[a][b];[a]palettegen=max_colors=32:stats_mode=full[p];[b][p]paletteuse=dither=none",
        "-loop", "0", path.join(OUT, name + ".gif")]);
      fs.rmSync(tmp, { recursive: true });
      const kb = (f) => (fs.statSync(path.join(OUT, f)).size / 1024) | 0;
      console.log(`out/motion/${name}  mp4 ${kb(name + ".mp4")} KB, gif ${kb(name + ".gif")} KB`);
    }
    await b.close();
    server.close();
  })();
}
