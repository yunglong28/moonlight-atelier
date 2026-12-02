# How the Moonlight Time Exchange identity was made

The identity of Moonlight Time Exchange, the time bank of the Solidarity
Economies Lab (transmediale 2027), was made in two days, 1 and 2 December
2026, by Ale (Alessandro Y. Longo) working with Claude. Ale set the direction
and judged every round; Claude wrote the code, printed the proofs and kept
the record. This file explains the method, what changed between the first
attempt and the result, and how the work relates to Minor Index, the identity
it grew out of. Where the files are and how to rebuild them is in
`README.md`.

## The result

- **The mark**: MOONLIGHT TIME EXCHANGE in letters halfway between ADAXI and a
  grotesque, four letters replaced by signs (a full moon for each O, an
  hourglass for the I, two crescents back to back for the X, an eye in the A),
  inside the precession of the Moon's orbit, all drawn as contour lines.
- **The palette**: Lilac `#BB80E7` and Acid `#A3E20B`, on Night `#0C0E13` or
  Paper `#ECE8DD`.
- **Twelve posters**: one image each, about time, work, money or the Moon,
  redrawn as stencil or engraving, with the mark on a cut-out halo.
- **The typeface MTE Moonlight**, Solid and Contour, with the signs as a
  stylistic set.
- **The atelier**: a web page where the group makes new posters with the same
  press, and exports them as SVG, PNG or vectors for Figma.
- **Figma**: light, named vectors of every asset, and a local plugin that
  builds components and a poster template.

## What changed since the first logo

The first day produced an atelier and nothing the group could use. The
second produced the identity. The difference is not more code: it is where
the forms come from, and how decisions were taken.

### Phase 0: a machine with no subject

The first atelier reused the logic of Minor Index: bodies drawn as distance
fields (a moon, cells, rays), a halftone press, trim and registration marks
around the sheet. The reference images Ale had gathered (esoteric and
communist iconography: Hecate, Aion, the IWW eight-hour clock, the 1929
Soviet calendar) were loaded beside the bodies but did not shape them.

Ale's verdict was direct: it looked too much like Minor Index, it showed
only a moon shape, and the references and the forms were "disconnected". The
diagnosis: the identity was being generated from geometry, and the subject of
the project (time as labour, ritual and orbit) only decorated it.

### Phase 1: the references become the forms

The atelier was rebuilt around one rule: **every plate is a reference worked
over**. An image passes through a reading (lights, darks, local contrast), a
treatment (stencil, contour, engraving, screen), optionally a time document
laid over it (the 1929 calendar, the punch card, the decimal day, the three
eights, the ledger) and two inks. The distance-field bodies and all the sheet
furniture were removed. This is the engine the posters and the atelier still
use.

### Phase 2: the wordmark, in five rounds

Each round was a contact sheet Ale looked at, and his answer set the next
round.

1. **Arial in the contour style of the Thoth plate**: Ale liked the style.
2. **"Crazier", inspired by ADAXI but not the same**: each letter became a
   50/50 blend of ADAXI and the grotesque, computed on distance fields, and
   four letters became signs from the references. This was the turn: "finally
   we are onto something".
3. **The mark over the reference images**, with and without an ellipse: the
   clock and the gods emerged as directions.
4. **The clock, the clock in parts, the gods, "careful with legibility"**:
   the mark got fewer, thicker contour lines and a knockout in the ground
   colour, so the image never runs through the letters.
5. **"Too many, too much lettering"**: six posters, one image each, explained
   one by one. The ellipse became Ale's own image of the Moon's orbit
   precession, with the Earth in the gap after TIME and the orbits stopping
   short of the letters.

Then two decisions closed the mark: the red was "too heavy" and gave way to
Lilac and Acid (tested against every ground: they never sit on each other),
and the first O of MOONLIGHT became a full moon like the second.

### Phase 3: from files to a system

Once the mark was fixed, the work turned to making it usable by others:

- the scripts were moved into the repo with relative paths and numbered
  steps, each opening with a comment that says what it does and which numbers
  to change; `make.sh` runs them in order, and a rebuild gives the same files
  byte for byte, checked on two machines;
- the posters went from 6 to 12, with images that are not clocks, including
  Thoth, Seshat, Owen's labour note and three images from the are.na board;
- every image carries its source and licence, and the internal ones are
  marked as such everywhere they appear;
- a PDF of the proofs, light vectors for Figma with named layers, and a
  Figma plugin;
- the typeface, and the atelier rebuilt on the last style with the interface
  of the Minor Index atelier.

### What made the difference

- **Start from the subject.** The forms come from the iconography of time,
  labour and the Moon; the code serves the images instead of replacing them.
- **Few pieces, judged on sight.** Every round ended in a contact sheet, and
  Ale's words became constraints: "too many", "careful with legibility",
  "this red is too heavy".
- **Legibility as rules, not taste**: a halo under the mark, fewer and
  thicker lines, a table of which colour may sit on which.
- **A decision is a number in a script**, never a retouch: `posters.js` holds
  the twelve posters once, and the SVGs, proofs, Figma bundle and atelier
  presets all read it.
- **Licences from the start**, so a poster can be published or kept internal
  knowingly.

## Similar to Minor Index, and different

| | Minor Index | Moonlight Time Exchange |
|---|---|---|
| Project | visual identity of the film AUTOPHAGIE | visual identity of a time bank for artists |
| Principle | "a small machine that prints plates" | the same machine, aimed at images |
| Where forms come from | bodies as distance fields: the sun, the cell, the seed head, the spiral | reference images (gods, clocks, labour notes, the Moon) read and redrawn by the press |
| Distance fields used for | every body and the lettering | the letters of the mark and the typeface, blending two fonts |
| The mark | the eight-armed mark, retired; the cell or the sun in its place | the wordmark with signs, inside the Moon's orbit |
| Press | halftone in two plates (toner at 15°, blu at 75°) plus a fluo swipe | stencil, contour, engraving or screen, in two inks |
| Palette | toner, blu, fluo | Lilac, Acid, Night, Paper |
| Typeface | drawn alphabet as a distance field; screened, over-inked and knocked-out versions as fonts; a variable family | ADAXI and Liberation Sans blended; Solid and Contour; signs under `ss01` |
| Output | numbered plates, each reproducible from its seed | posters, assets and vectors for Figma, each reproducible from `posters.js` |
| Atelier | Sheet, Shape, Distortion, Print, Text, Marks | Sheet, Image, Treatment, Colour, Mark, Text |
| Shared by both | the bar with Presets, Nine, Roll, Export; numbered sections; byte-for-byte rebuilds; one source for code and page | |

## How the work was done

1. **Read before writing.** Existing files, the other session's work in the
   same repo, the are.na board synced in `NUOVE REF/`.
2. **Build, render, look.** Every change was rendered in headless Chrome and
   looked at before it was shown; the proofs Ale saw were the files.
3. **Verify, then report.** Rebuilds were compared byte for byte; the atelier
   was tested in a browser; what could not be tested (the Figma plugin inside
   Figma, saving files from claude.ai) is said in the README.
4. **Ask before deciding scope.** Branches, what goes public, the typeface's
   style and coverage were Ale's calls.
5. **Never overwrite others' work.** When the redesign overwrote the other
   session's atlas, it was recovered byte for byte and the redesign moved to
   its own branch.

## Open questions

- The licence of ADAXI, for a logo and for a derived typeface.
- The source and licence of the Moon's orbit image in the mark.
- The share-alike images (posters 2, 6, 7, 8, 9): credit their authors and
  release those posters under the same licence, or keep them internal.
- The hourglass spider photo (poster 12): rights unknown.
- The Figma plugin has been run against a simulation of the Figma API, not
  inside Figma.
