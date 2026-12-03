/* Step 4. JPEG proofs and the shareable proof page.

Opens every SVG from step 3 in headless Chrome and saves it as a JPEG in
proofs/img/ (1.5x, quality 88), plus proofs/contact-sheet.jpg with all of
them together, and the separate assets (transparent mark PNGs, backgrounds
without the mark) in proofs/assets/. proofs/index.html is the page shared with the group: it
reads the JPEGs from proofs/img/ by name, so rerunning this step updates it.

Usage:  node scripts/04-proofs.js
Needs:  npm install puppeteer-core (in wordmark/), and Google Chrome.
        Set CHROME=/path/to/chrome if it is not in the usual place. */
const fs = require("fs");
const path = require("path");
let puppeteer;
try { puppeteer = require("puppeteer-core"); }
catch (e) { console.error("run `npm install puppeteer-core` in wordmark/ first"); process.exit(1); }

const HERE = path.join(__dirname, "..");   // the wordmark folder
const CHROME = process.env.CHROME || [
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser",
].find((p) => fs.existsSync(p));
if (!CHROME) { console.error("Chrome not found: set CHROME=/path/to/chrome"); process.exit(1); }

(async () => {
  const b = await puppeteer.launch({ executablePath: CHROME, headless: "new", args: ["--no-sandbox", "--allow-file-access-from-files"] });
  const p = await b.newPage();
  const IMG = path.join(HERE, "proofs", "img");
  fs.mkdirSync(IMG, { recursive: true });
  const files = [];
  for (const dir of ["logo", "posters"]) {
    for (const f of fs.readdirSync(path.join(HERE, "out", dir)).filter((f) => f.endsWith(".svg")).sort((a, b) => a.localeCompare(b, "en", { numeric: true }))) {
      const file = path.join(HERE, "out", dir, f);
      const head = fs.readFileSync(file, "utf8").slice(0, 400);
      const m = head.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
      await p.setViewport({ width: Math.round(+m[1]), height: Math.round(+m[2]), deviceScaleFactor: 1.5 });
      await p.goto("file://" + file, { waitUntil: "load" });
      const out = path.join(IMG, f.replace(/\.svg$/, ".jpg"));
      await p.screenshot({ path: out, type: "jpeg", quality: 88 });
      files.push(out);
      console.log("proofs/img/" + path.basename(out));
    }
  }
  /* the separate assets as images too: the mark as transparent PNG (2x),
     the backgrounds as JPEG (2x), in proofs/assets/ */
  const AS = path.join(HERE, "proofs", "assets");
  fs.mkdirSync(AS, { recursive: true });
  for (const [dir, type] of [["mark", "png"], ["backgrounds", "jpeg"]]) {
    for (const f of fs.readdirSync(path.join(HERE, "out", dir)).filter((f) => f.endsWith(".svg")).sort((a, b) => a.localeCompare(b, "en", { numeric: true }))) {
      const file = path.join(HERE, "out", dir, f);
      const m = fs.readFileSync(file, "utf8").slice(0, 400).match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
      await p.setViewport({ width: Math.round(+m[1]), height: Math.round(+m[2]), deviceScaleFactor: 2 });
      await p.goto("file://" + file, { waitUntil: "load" });
      const out = path.join(AS, f.replace(/\.svg$/, type === "png" ? ".png" : ".jpg"));
      await p.screenshot(type === "png" ? { path: out, type: "png", omitBackground: true } : { path: out, type: "jpeg", quality: 92 });
      console.log("proofs/assets/" + path.basename(out));
    }
  }
  const html = '<body style="margin:0;background:#3a3a3a;display:flex;flex-wrap:wrap;gap:8px;padding:8px;width:1900px">' +
    files.map((f) => `<img src="file://${f}" style="height:${/poster/.test(f) ? 460 : 300}px">`).join("") + "</body>";
  const tmp = path.join(HERE, "proofs", ".contact.html");
  fs.writeFileSync(tmp, html);
  await p.setViewport({ width: 1916, height: 800, deviceScaleFactor: 1 });
  await p.goto("file://" + tmp, { waitUntil: "load" });
  await p.screenshot({ path: path.join(HERE, "proofs", "contact-sheet.jpg"), type: "jpeg", quality: 85, fullPage: true });
  fs.unlinkSync(tmp);
  console.log("proofs/contact-sheet.jpg");
  await b.close();
})();
