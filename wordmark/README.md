# wordmark/: the Moonlight Time Exchange mark and posters

Everything needed to look at, share and rebuild the mark (the lettering
MOONLIGHT TIME EXCHANGE with the Moon's orbit around it), its colourways, and
the posters that set it over images about time, work, money and the Moon.

## Where things are

| folder | what it holds | made by hand or by a script |
|---|---|---|
| `out/logo/` | the mark in 5 colourways, SVG | `3-plates.js` |
| `out/posters/` | the 12 posters, SVG | `3-plates.js` |
| `out/mark/` | the mark alone on a transparent ground, in lilac, acid, night and paper, SVG | `3-plates.js` |
| `out/backgrounds/` | each poster's image without the mark, SVG | `3-plates.js` |
| `proofs/assets/` | the same separate assets as images: transparent PNG marks, JPEG backgrounds (2x) | `4-proofs.js` |
| `proofs/moonlight-time-exchange-proofs.pdf` | the proof page as an A4 PDF | `5-pdf.js` |
| `figma/` | a local Figma plugin that builds the assets as components (Mark, Background/…, Poster template) in a Figma file; see `figma/README.md` | `figma/code.js`, fed by `6-figma-bundle.js` |
| `out/figma/` | the marks, backgrounds and posters as clean Bézier SVGs for Figma and Illustrator (7.6 MB in all instead of 25): drag them in; layers are named Ground, Ink …, Halo, Mark | `7-vectors.py` |
| `out/figma/mark-lines/` | the mark with its lines kept as strokes, to change the line weight in Figma | `7-vectors.py` |
| `type/` | the typeface MTE Moonlight 0.2, Solid and Contour: OTF (for Adobe apps), TTF, WOFF2 (web), and a specimen comparing it with 0.1 | `8-typeface.py` |
| `type/src/` | the typeface's UFO sources: open them in Glyphs, RoboFont or FontLab to keep refining | `8-typeface.py` |
| `type/v0.1/` | the first version of the typeface, kept for comparison | |
| `atelier/` | the poster atelier: a web page to make posters live (image, treatment, colours, mark, text), exporting SVG, PNG or SVG for Figma | `9-atelier.js` from `atelier-page.html` |
| `motion/` | the mark in motion: a p5.js sketch where the Moon's orbit turns around the letters, in a seamless loop; see `motion/README.md` | `motion/sketch.js` by hand, `motion/data.json` from `10-motion.js` |
| `out/motion/` | the loop as MP4 and GIF, square, story and landscape; **not in git** | `10-motion.js render all` |
| `posters.js` | the twelve posters and the palette as data, read by `3-plates.js` and by the atelier's presets | by hand |
| `out/assets.json` | palette and each poster's title, source, licence, public or internal | `3-plates.js` |
| `proofs/` | the same as JPEG, a contact sheet, and `index.html`, the page shared with the group | `4-proofs.js` (the page itself is written by hand) |
| `build/` | black-and-white masks: the letters, and the finished mark | `1-letters.py`, `2-mark.py` |
| `sources/` | inputs drawn by others: the Moon's orbit diagram | supplied by Ale |
| `sources/refs-hd/` | the reference images at full resolution, grey, 256 levels: what the posters and the atelier read | `0-refs.py`, from `../NUOVE REF/` |
| `sources/arena/` | three images from the are.na board, cropped and grey; **not in git** | `0-arena.py`, from `../NUOVE REF/` |
| `engine/` | a copy of the atelier's drawing code (see `engine/README.md`) | copied, not edited |
| `archive/` | earlier rounds of exploration, kept for reference (see `archive/README.md`) | |
| `../refs/` | the images the posters are made from (repo root, shared with the atelier) | |
| `../fonts/ADAXI.ttf` | the typeface the letters start from; **not in git** until its licence is checked | supplied by Ale |

How the identity was made, and how it relates to Minor Index: `PROCESS.md`.
The atelier online: https://yunglong28.github.io/moonlight-atelier/wordmark/atelier/

If you only need the files: take the SVGs from `out/`, or the JPEGs from
`proofs/img/`. To work in Figma, drag the SVGs from `out/figma/` into the file, or use
the plugin in `figma/`.

## How the mark is made

The process is ten numbered steps (0 to 9, with 0 and 0b), each a short script that reads the previous
step's output. Every script opens with a comment explaining what it does and
which numbers to change.

0. **Board images** (`0-arena.py`). Takes the posters' images from the
   are.na board (synced into `NUOVE REF/`, which stays off git), crops them
   and saves them grey in `sources/arena/`, the format the atelier reads.
   `0-refs.py` does the same for the library: it rebuilds the reference
   images from the originals in `NUOVE REF/` at full resolution and with all
   256 grey levels, into `sources/refs-hd/`. The repo's `refs/` keeps the
   600 px, 32-level version the first atelier needs; the posters and the new
   atelier read the full one, same proportions, so the framing is the same
   and only the detail grows (faces, hands, dials, small lettering).
1. **Letters** (`1-letters.py`). Each letter is drawn twice, in ADAXI and in
   Arial Bold (Liberation Sans Bold on Linux, which has the same shapes). Both
   drawings are turned into distance fields, maps of how far every pixel is
   from the letter's edge, and the two maps are averaged: halfway between the
   two typefaces (`T = 0.5`). Four letters are replaced by signs drawn as
   geometry: a full moon for each **O**, an hourglass for the **I**, two
   crescents back to back for the **X** (the waxing and the waning moon), an
   eye inside the **A**. Output: `build/letters-stack.png`.
2. **Mark** (`2-mark.py`). The orbit diagram in `sources/moon-orbit.png` shows
   the precession of the Moon's orbit: the same orbit drawn over several
   turns, each one rotated a little. It is enlarged, reduced to black and
   white, and placed so that the Earth sits in the gap after TIME. Wherever an
   orbit line would come within 45 px of a letter it is cut, so the lettering
   stays readable. Output: `build/mark.png`.
3. **Plates** (`3-plates.js`). The atelier's studio traces the mark as a
   *contour*: three thin outlines following the edge of every shape. On a
   poster the image is first redrawn as a *stencil* (two or three flat inks
   cut at brightness thresholds) or *engraved* (concentric lines whose width
   follows the image's tone). Under the mark goes a *knockout*, the mark's
   shape grown by 22 px and filled with the ground colour, so the image never
   touches the letters. Colours, images, crops and positions are all in two
   tables at the top of the script. Output: `out/`.
4. **Proofs** (`4-proofs.js`). Headless Chrome opens every SVG and saves a
   JPEG, then a contact sheet, and exports the separate assets as images.
   Output: `proofs/`.
5. **PDF** (`5-pdf.js`). Prints `proofs/index.html` to an A4 PDF.
6. **Figma bundle** (`6-figma-bundle.js`). Packs the mark, the halo, the
   backgrounds, the posters and their metadata into `figma/mte-assets.json`,
   the one file the Figma plugin reads (see `figma/README.md`).
7. **Bézier vectors** (`7-vectors.py`). Each layer of each SVG of step 3
   (an ink, the halo, the mark) is drawn alone at three times its size and
   traced by potrace into cubic Bézier curves, then written back as one named
   path: the file a designer expects to open in Illustrator or Figma, lighter
   and without thousands of tiny segments. The mark's lines are expanded into
   filled shapes; `out/figma/mark-lines/` keeps them as strokes. Layers are
   traced in parallel; the engraved clock takes about two minutes per layer.
8. **Typeface** (`8-typeface.py`). MTE Moonlight 0.2, Solid and Contour,
   from the same letters as the mark, built as type designers build fonts:
   outlines traced into Bézier curves by potrace, spacing measured optically
   and calibrated on H, kerning from the profiles of each pair, UFO sources
   compiled by fontmake into OTF, TTF and WOFF2. Capitals, figures,
   punctuation, the accents of Italian, French, German and Spanish; the signs
   (moon O, hourglass I, crescents X, eye A) under stylistic set 1 (`ss01`,
   "Signs"). The grotesque half is always Liberation Sans Bold, kept in
   `../fonts/` with its licence (SIL OFL 1.1): its shapes are Arial's, but
   unlike Arial its licence allows a derived typeface.
9. **Atelier** (`9-atelier.js`). Builds `atelier/` around `atelier-page.html`:
   the engine for the browser, a worker that runs it, the fonts, every image,
   the twelve posters as presets. Serve the folder with any static server
   (`python3 -m http.server -d wordmark/atelier`) or publish it.
10. **Motion** (`10-motion.js`). Traces the letters as contour lines and
   their halo, as the posters do, into `motion/data.json`; the sketch in
   `motion/` draws the orbits itself, as ellipses with the Earth at a focus,
   and turns them. `node 10-motion.js render all` plays one loop frame by frame
   in headless Chrome and encodes it with ffmpeg into `out/motion/`.

## Colour

| name | hex | use |
|---|---|---|
| lilac | `#BB80E7` | ink or ground |
| acid | `#A3E20B` | ink or ground |
| night | `#0C0E13` | ground, or ink on lilac, acid and paper |
| paper | `#ECE8DD` | ground for one-colour print |

Lilac and acid are close in brightness: each works on night or paper, not on
the other. Red (`#E0261D`, the atelier's default) was dropped as too heavy.

## The posters

| file | image | licence | use |
|---|---|---|---|
| `1-eight-hour-clock` | IWW poster for the eight-hour day, 1912, one clock enlarged | public domain | free |
| `2-decimal-clock` | decimal clock by P. D. Destigny, Rouen, 1798–1805 | CC BY-SA 4.0, photo DeFacto | internal until we credit and share alike |
| `3-aion` | Aion mosaic from Sentinum, Glyptothek, Munich | public domain | free |
| `4-hecate` | Hecate Chiaramonti, Vatican Museums | public domain | free |
| `5-saturn` | Goya, *Saturn Devouring His Son*, 1819–1823, Prado | public domain | free |
| `6-prague-orloj` | Prague astronomical clock | CC BY-SA 4.0, photo Godot13 | internal until we credit and share alike |
| `7-thoth` | Thoth, god of writing, reckoning and the Moon; drawing by Eternal Space | CC BY-SA 4.0 | internal until we credit and share alike |
| `8-seshat` | Seshat, goddess of writing and measurement; drawing by Eternal Space | CC BY-SA 4.0 | internal until we credit and share alike |
| `9-two-hour-note` | labour note, National Equitable Labour Exchange (Owen), 1830s; photo Andy Mabbett | CC BY-SA 3.0 | internal until we credit and share alike |
| `10-change-moon-rabbit` | Tang Yin (Ming), Chang'e holding the moon rabbit; are.na board, National Palace Museum Open Data | public domain painting | free, crediting the museum |
| `11-six-of-pentacles` | Pamela Colman Smith, Six of Pentacles, Rider-Waite deck, 1909; are.na board | public domain | free |
| `12-hourglass-spider` | Chinese hourglass spider (Cyclocosmia), photograph; are.na board | rights unknown | internal only |

## To check before public use

- `sources/moon-orbit.png`: source and licence unknown.
- `../fonts/ADAXI.ttf`: licence for use in a logo, and for a derived typeface, unknown; kept out of git. Until it is checked, MTE Moonlight is internal.
- Posters 2, 6, 7, 8, 9 and 12: see the licences above.

## Rebuilding

From the repo root:

    pip install numpy scipy pillow scikit-image fonttools matplotlib potracer ufoLib2 fontmake brotli cairosvg   # steps 0b, 1, 2, 7, 8
    cd wordmark && npm install              # steps 4 and 10 (puppeteer-core); step 10 also needs ffmpeg
    sh make.sh

`make.sh` runs step 0 only where `NUOVE REF/` exists.

Without `fonts/ADAXI.ttf`, `make.sh` skips steps 1–2 and reuses the masks in
`build/`, which are committed for this reason. Step 4 looks for Google Chrome
in the usual places; set `CHROME=/path/to/chrome` otherwise.

To change something, edit the numbers at the top of a script and rerun
`make.sh`:
- the letters, or the mix between the two typefaces: `1-letters.py`;
- the orbit's size or position, or the gap around the letters: `2-mark.py`
  (`SCALE`, `EARTH_AT`, `HALO`);
- colours, images, crops, the mark's position: `3-plates.js` (`C`, `LOGOS`,
  `POSTERS`).
- the motion of the animated mark: the constants at the top of
  `motion/sketch.js`.

The same inputs give the same files: none of the steps uses chance.
