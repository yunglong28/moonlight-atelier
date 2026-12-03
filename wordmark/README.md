# wordmark/: the Moonlight Time Exchange mark and posters

Everything needed to look at, share and rebuild the mark (the lettering
MOONLIGHT TIME EXCHANGE with the Moon's orbit around it), its colourways, and
the posters that set it over images about time, work, money and the Moon.

## Start here

| I want to… | go to |
|---|---|
| use the logo | `out/logo/` (SVG) or `proofs/assets/` (PNG) |
| use a poster | `out/posters/` (SVG) or `proofs/img/` (JPEG) |
| see everything at once | `proofs/index.html`, or the PDF next to it |
| post the logo in motion | `out/motion/mte-mark-loop-…` (MP4 for video, GIF elsewhere) |
| work in Figma or Illustrator | `out/figma/` (drag the SVGs in), or the plugin in `figma/` |
| set text in the typeface | `type/` (OTF for Adobe apps, TTF, WOFF2 for the web) |
| make a new poster | the atelier: `atelier/`, online at https://yunglong28.github.io/moonlight-atelier/wordmark/atelier/ |
| change a poster for good | `posters.js`, then `sh make.sh` |
| understand how it was made | `PROCESS.md` |

## The folder

**What the identity is made of** (finished files, ready to use)

| folder | what it holds | made by |
|---|---|---|
| `out/logo/` | the mark in 5 colourways, SVG | `scripts/03-plates.js` |
| `out/mark/` | the mark alone on a transparent ground, in lilac, acid, night and paper, SVG | `scripts/03-plates.js` |
| `out/posters/` | the 12 posters, SVG | `scripts/03-plates.js` |
| `out/backgrounds/` | each poster's image without the mark, SVG | `scripts/03-plates.js` |
| `out/assets.json` | palette and each poster's title, source, licence, public or internal | `scripts/03-plates.js` |
| `out/figma/` | marks, backgrounds and posters as clean Bézier SVGs for Figma and Illustrator; layers named Ground, Ink …, Halo, Mark. `mark-lines/` keeps the mark's lines as strokes | `scripts/07-vectors.py` |
| `out/motion/` | the logo in motion (`mte-mark-loop-…`), and the redrawn sketch's loop (`mte-mark-…`), MP4 and GIF; **not in git**, rebuilt by the scripts | `scripts/11-mark-loop.py`, `scripts/10-motion-sketch.js` |
| `proofs/` | `index.html`, the page shared with the group (written by hand); the posters as JPEG in `img/`; separate PNG and JPEG assets in `assets/`; a contact sheet; the A4 PDF | `scripts/04-proofs.js`, `scripts/05-pdf.js` |
| `type/` | the typeface MTE Moonlight 0.2, Solid and Contour, with a specimen; `src/` holds the UFO sources for Glyphs, RoboFont or FontLab; `v0.1/` the first version | `scripts/08-typeface.py` |
| `atelier/` | the poster atelier, a web page to make posters live | `scripts/09-atelier.js` |
| `figma/` | a local Figma plugin that builds the assets as components; see `figma/README.md` | `figma/code.js` by hand, fed by `scripts/06-figma-bundle.js` |
| `motion/` | a redrawn variant of the mark in motion, a p5.js sketch that runs live in the browser; see `motion/README.md` | `motion/sketch.js` by hand, data from `scripts/10-motion-sketch.js` |

**What it is made from** (inputs)

| folder | what it holds |
|---|---|
| `posters.js` | the twelve posters and the palette as data: the one file to edit to change a poster |
| `sources/moon-orbit.png` | the diagram of the Moon's orbit precessing, inside the mark |
| `sources/refs-hd/` | the reference images at full resolution, grey: what the posters and the atelier read (`scripts/00-refs-hd.py`, from `../NUOVE REF/`) |
| `sources/arena/` | three images from the are.na board, cropped and grey; **not in git** (`scripts/00-arena-crops.py`) |
| `../refs/` | the reference library at 600 px, shared with the first atelier |
| `../fonts/` | ADAXI (**not in git** until its licence is checked) and Liberation Sans Bold |

**How it is made** (machinery)

| folder | what it holds |
|---|---|
| `scripts/` | the steps, numbered in the order they run, from `00-` to `11-`; each opens with a comment saying what it does and which numbers to change |
| `make.sh` | runs every step in order |
| `engine/` | the atelier's drawing code, copied and not edited (see `engine/README.md`) |
| `build/` | black-and-white masks between steps: the letters, and the finished mark |
| `archive/` | earlier rounds of exploration (see `archive/README.md`) |

## How the mark is made

The process is a chain of short scripts in `scripts/`, numbered `00-` to `11-`
in the order they run; each reads what the previous ones made. Every script
opens with a comment explaining what it does and which numbers to change.

0. **Board images** (`00-arena-crops.py`). Takes the posters' images from the
   are.na board (synced into `NUOVE REF/`, which stays off git), crops them
   and saves them grey in `sources/arena/`, the format the atelier reads.
   `00-refs-hd.py` does the same for the library: it rebuilds the reference
   images from the originals in `NUOVE REF/` at full resolution and with all
   256 grey levels, into `sources/refs-hd/`. The repo's `refs/` keeps the
   600 px, 32-level version the first atelier needs; the posters and the new
   atelier read the full one, same proportions, so the framing is the same
   and only the detail grows (faces, hands, dials, small lettering).
1. **Letters** (`01-letters.py`). Each letter is drawn twice, in ADAXI and in
   Arial Bold (Liberation Sans Bold on Linux, which has the same shapes). Both
   drawings are turned into distance fields, maps of how far every pixel is
   from the letter's edge, and the two maps are averaged: halfway between the
   two typefaces (`T = 0.5`). Four letters are replaced by signs drawn as
   geometry: a full moon for each **O**, an hourglass for the **I**, two
   crescents back to back for the **X** (the waxing and the waning moon), an
   eye inside the **A**. Output: `build/letters-stack.png`.
2. **Mark** (`02-mark.py`). The orbit diagram in `sources/moon-orbit.png` shows
   the precession of the Moon's orbit: the same orbit drawn over several
   turns, each one rotated a little. It is enlarged, reduced to black and
   white, and placed so that the Earth sits in the gap after TIME. Wherever an
   orbit line would come within 45 px of a letter it is cut, so the lettering
   stays readable. Output: `build/mark.png`.
3. **Plates** (`03-plates.js`). The atelier's studio traces the mark as a
   *contour*: three thin outlines following the edge of every shape. On a
   poster the image is first redrawn as a *stencil* (two or three flat inks
   cut at brightness thresholds) or *engraved* (concentric lines whose width
   follows the image's tone). Under the mark goes a *knockout*, the mark's
   shape grown by 22 px and filled with the ground colour, so the image never
   touches the letters. Colours, images, crops and positions are all in two
   tables at the top of the script. Output: `out/`.
4. **Proofs** (`04-proofs.js`). Headless Chrome opens every SVG and saves a
   JPEG, then a contact sheet, and exports the separate assets as images.
   Output: `proofs/`.
5. **PDF** (`05-pdf.js`). Prints `proofs/index.html` to an A4 PDF.
6. **Figma bundle** (`06-figma-bundle.js`). Packs the mark, the halo, the
   backgrounds, the posters and their metadata into `figma/mte-assets.json`,
   the one file the Figma plugin reads (see `figma/README.md`).
7. **Bézier vectors** (`07-vectors.py`). Each layer of each SVG of step 3
   (an ink, the halo, the mark) is drawn alone at three times its size and
   traced by potrace into cubic Bézier curves, then written back as one named
   path: the file a designer expects to open in Illustrator or Figma, lighter
   and without thousands of tiny segments. The mark's lines are expanded into
   filled shapes; `out/figma/mark-lines/` keeps them as strokes. Layers are
   traced in parallel; the engraved clock takes about two minutes per layer.
8. **Typeface** (`08-typeface.py`). MTE Moonlight 0.2, Solid and Contour,
   from the same letters as the mark, built as type designers build fonts:
   outlines traced into Bézier curves by potrace, spacing measured optically
   and calibrated on H, kerning from the profiles of each pair, UFO sources
   compiled by fontmake into OTF, TTF and WOFF2. Capitals, figures,
   punctuation, the accents of Italian, French, German and Spanish; the signs
   (moon O, hourglass I, crescents X, eye A) under stylistic set 1 (`ss01`,
   "Signs"). The grotesque half is always Liberation Sans Bold, kept in
   `../fonts/` with its licence (SIL OFL 1.1): its shapes are Arial's, but
   unlike Arial its licence allows a derived typeface.
9. **Atelier** (`09-atelier.js`). Builds `atelier/` around `09-atelier-page.html`:
   the engine for the browser, a worker that runs it, the fonts, every image,
   the twelve posters as presets. Serve the folder with any static server
   (`python3 -m http.server -d wordmark/atelier`) or publish it.
10. **Motion** (`10-motion-sketch.js`). Traces the letters as contour lines and
   their halo, as the posters do, into `motion/data.json`; the sketch in
   `motion/` draws the orbits itself, as ellipses with the Earth at a focus,
   and turns them. `node 10-motion-sketch.js render all` plays one loop frame by frame
   in headless Chrome and encodes it with ffmpeg into `out/motion/`.
11. **Mark loop** (`11-mark-loop.py`, with `11-mark-loop.js`). The logo in
   motion without redrawing it: each frame turns the source diagram of the
   orbit, goes through the same steps as the still mark (02-mark.py) and is
   traced by the same press with the same settings as the logo plates.
   Frame 0 is checked against `build/mark.png` pixel by pixel. About five
   minutes for 240 frames on two cores.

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

    pip install numpy scipy pillow scikit-image opencv-python fonttools matplotlib potracer ufoLib2 fontmake brotli cairosvg
    cd wordmark && npm install              # puppeteer-core, for steps 04, 05 and 10; steps 10 and 11 also need ffmpeg
    sh make.sh

`make.sh` runs the `00-` steps only where `NUOVE REF/` exists.

Without `fonts/ADAXI.ttf`, `make.sh` skips steps 01 and 02 and reuses the masks in
`build/`, which are committed for this reason. Steps 04, 05 and 10 look for Google Chrome
in the usual places; set `CHROME=/path/to/chrome` otherwise.

To change something, edit the numbers at the top of a script and rerun
`make.sh` (or only that script and the ones after it):
- the letters, or the mix between the two typefaces: `scripts/01-letters.py`;
- the orbit's size or position, or the gap around the letters: `scripts/02-mark.py`
  (`SCALE`, `EARTH_AT`, `HALO`);
- colours, images, crops, the mark's position: `posters.js` (`C`, `LOGOS`,
  `POSTERS`);
- the logo in motion (speed, tipping, grain of the fades): the constants at
  the top of `scripts/11-mark-loop.py`;
- the redrawn sketch: the constants at the top of `motion/sketch.js`.

The same inputs give the same files. The only chance is the grain of the
motion's fades, drawn from a fixed seed, so it too comes out the same every time
(the PDF differs only in its creation date).
