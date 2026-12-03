/* Step 5. proofs/index.html as a PDF (proofs/moonlight-time-exchange-proofs.pdf).

A4 portrait, dark background kept, the section links hidden.
Usage:  node scripts/05-pdf.js        Needs: what step 4 needs. */
const fs = require("fs");
const path = require("path");
const puppeteer = require("puppeteer-core");
const HERE = path.join(__dirname, "..");   // the wordmark folder
const CHROME = process.env.CHROME || [
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser",
].find((p) => fs.existsSync(p));
(async () => {
  const b = await puppeteer.launch({ executablePath: CHROME, headless: "new", args: ["--no-sandbox", "--allow-file-access-from-files"] });
  const p = await b.newPage();
  await p.setViewport({ width: 1100, height: 1400 });
  await p.goto("file://" + path.join(HERE, "proofs", "index.html"), { waitUntil: "load" });
  await p.addStyleTag({ content: `
    @page { size: A4; margin: 0 }
    html, body { background: #0c0e13 !important; -webkit-print-color-adjust: exact; print-color-adjust: exact }
    nav.scroll { display: none !important }
    .band { padding: 36px 40px !important }
    .posters { display: block !important; font-size: 0 }
    figure.poster { display: inline-block; width: 31.33%; margin: 0 1% 18px; vertical-align: top; font-size: 15px }
    .poster figcaption { font-size: 12.5px !important }
    .poster figcaption h3 { font-size: 16px }
    .hero, .sw div { break-inside: avoid }
    #posters { break-before: page }
    .posters { orphans: 1; widows: 1 }
    #notes { break-inside: avoid }` });
  await p.evaluate(() => document.fonts.ready);
  const out = path.join(HERE, "proofs", "moonlight-time-exchange-proofs.pdf");
  await p.pdf({ path: out, format: "A4", printBackground: true, preferCSSPageSize: true });
  console.log("proofs/" + path.basename(out));
  await b.close();
})();
