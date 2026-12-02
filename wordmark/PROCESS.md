# Moonlight Time Exchange: how the identity was made

Moonlight Time Exchange is the time bank of the Solidarity Economies Lab, one of the Lattice Labs of transmediale 2027. Its identity was made in two days, on 1 and 2 December 2026. I set the direction and judged every round; Claude wrote the code, printed the proofs and kept the record. This file explains what we did, why the first day went nowhere and the second did, and how the whole thing works under the hood. Where the files are and how to rebuild them is in `README.md`.

The result, in short: a wordmark whose letters sit halfway between the pixel typeface ADAXI and a plain grotesque, with four letters turned into signs (a full moon for each O, an hourglass for the I, two crescents back to back for the X, an eye in the A), held inside the precession of the Moon's orbit. Around it, a palette of Lilac `#BB80E7` and Acid `#A3E20B` on Night `#0C0E13` or Paper `#ECE8DD`; twelve posters built on images of time, labour, money and the Moon; a typeface, MTE Moonlight, in two styles; a web atelier where the group prints new posters with the same press; vectors and a plugin for Figma.

## In the fog

The first atelier borrowed its logic from Minor Index, the identity I made for the film AUTOPHAGIE. There, every form is a body drawn as a distance field (a sun, a cell, a seed head) and pulled through a halftone press. We did the same here: a moon, some cells, rays, trim marks and registration crosses around the sheet. The references I had gathered for the Lab, a whole iconography of time (Hecate, Aion, the IWW eight-hour clock, the Soviet calendar of 1929, Owen's labour notes), were loaded next to the bodies. They never shaped them.

My verdict was blunt: it looked like Minor Index, it showed a moon and little else, and the references and the forms lived in two separate rooms. The problem was not technical. The machine had no subject. It generated geometry and then decorated it with the material that should have been its origin.

## Every plate is a reference worked over

The first real decision was to invert the flow. A plate now starts from an image, and the press only exists to rework it. The image is read (how dark is dark, how much each point is measured against its neighbours), redrawn by a treatment (stencil, contour, engraving, screen), optionally cut by a time document laid over it (the 1929 calendar with its rest day, the punch card, the decimal day of the Revolution, the three eights of the labour movement, the ledger), and printed in two inks. The distance-field bodies left, together with all the furniture around the sheet. This engine still prints everything that follows.

## Five rounds for one mark

The wordmark came out of five rounds. Each ended with a contact sheet; my answer became the brief of the next one.

I started by asking for MOONLIGHT TIME EXCHANGE in Arial, traced in the contour style of the Thoth plate, the one I liked. It worked as a style and said nothing as a sign. So I asked for something crazier: inspired by ADAXI, a pixel typeface I had found, but not identical to it, somewhere in between. Each letter became a fifty-fifty blend of ADAXI and the grotesque, and four letters were replaced by signs taken from the references. That was the turn. Then we laid the mark over the reference images, with and without an ellipse, and the clock and the gods emerged as the two directions. Then I asked for the clock, the clock cut into parts, the gods, and warned about legibility: the mark got fewer and thicker lines and a halo cut out of the image in the ground colour, so that no picture ever runs through the letters. Then I said there were too many plates and too much lettering in them: we cut to six, one image each, each explained, and the ellipse gave way to an image of the Moon's orbit precession, with the Earth in the gap after TIME and the orbits stopping short of the letters.

Two last decisions closed the mark. The red was too heavy for the group: Lilac and Acid replaced it, tested against every ground (they work on Night and on Paper, never on each other). And the first O of MOONLIGHT, a crescent until then, became a full moon like the second.

## From files to a system

Once the mark held, the work changed nature: it had to become usable by people who were not in the room. The scripts moved into the repository, with relative paths and a number each; `make.sh` runs them in order, and a rebuild gives the same files byte for byte, which we checked on two machines. The posters went from six to twelve, adding images that are not clocks: Thoth and Seshat, Owen's two-hour labour note, and three images from the Lab's are.na board (Chang'e holding the moon rabbit, the Six of Pentacles, the hourglass spider). Every image carries its source and licence, and the internal ones are marked as internal wherever they appear. Then came a PDF of the proofs, light vectors with named layers for Figma, a Figma plugin, the typeface, and the atelier rebuilt on the final style with the interface of the Minor Index atelier.

What made the difference fits in a few sentences. We started from the subject, so the code serves the images instead of replacing them. Each round produced few pieces, judged on sight, and my words turned into constraints ("too many", "careful with legibility", "this red is too heavy"). Legibility became a set of rules instead of a matter of taste. A decision is a number in a script, never a retouch: `posters.js` describes the twelve posters once, and the SVGs, the proofs, the Figma bundle and the atelier's presets all read that one file. And the licences were tracked from the start, so a poster can be published or kept internal knowingly.

## How it works

This part is technical. It describes each step in the order the scripts run it, with the reasoning behind each choice.

### A letter as a distance field

The letters are not drawn in a font editor. Each glyph is rendered twice as a black-and-white image, 300 pixels tall at cap height: once in ADAXI, once in Liberation Sans Bold (the grotesque: same shapes as Arial, but under a licence that allows derived work). Each image becomes a signed distance field: for every pixel, the distance to the nearest edge of the letter, negative inside, positive outside. A distance field is a better material than an outline because two of them can be averaged. The blended letter is simply

    field = (1 − T) · field_ADAXI + T · field_grotesque,   with T = 0.5

and its shape is wherever the result is below zero. With T = 0 you get ADAXI, with T = 1 the grotesque; at 0.5 the pixel steps of ADAXI survive, softened, and its epsilon-shaped E comes through.

The signs are distance fields too, built from geometry. The full moon is a disc. The hourglass is two triangles meeting at a neck. The crescents are two moon phases with 16% of the disc lit, set back to back. The eye is the blended A with a lens cut out of its counter and a pupil inside. Because everything is a field, a sign sits in a line of letters with the same weight and the same edges as its neighbours. (`1-letters.py`)

### The orbit around the mark

The orbit is the image of the Moon's orbit precession I provided, 330 by 287 pixels: several turns of the orbit, each rotated a little. It is enlarged ten times, blurred very slightly so the enlargement does not show its pixels, and cut into black and white at a brightness threshold. The Earth is found as the centre of the image's blue pixels and placed at a fixed point after the word TIME. Then the letters are grown by 45 pixels, and every orbit line inside that zone is erased: the orbits stop before they touch a letter. The result is one black-and-white mask of the whole mark. (`2-mark.py`)

### Reading an image

The press never sees colours, only how much ink each point should hold. To decide, it first guesses what the ground of the picture is, from the average of the pixels along its border: the figure is whatever differs from that ground, which lets a dark statue on a light wall and a light drawing on dark paper both come out as figures. Then each point is measured against its surroundings (a blur of a fourteenth of the picture's size is subtracted from it: this is the "local contrast" slider), so that an unevenly lit photograph still separates into figure and ground. Three settings shape the result: "lights" (how dark a point must be to take any ink), "darks" (how dark to take all of it) and "midtones" (a gamma curve in between). A last blur, "soften", trades detail for mass.

### Four ways to print

The stencil cuts the reading at a threshold and keeps what lies above it as flat shapes; with two tones, a second cut at 55% of the threshold prints underneath in the second ink, like the second drum of a risograph. The contour draws the reading's level lines, the same lines a map draws for altitude. The engraving lays guide lines (parallel, wavy, or concentric rings) and makes each line wider where the image is darker, the way a banknote is engraved. The screen does the same with dots on an angled grid, the way a photocopier does.

All four turn a grid of values into vector shapes with the same algorithm, marching squares: the picture is divided into small cells, and in each cell the algorithm decides where the threshold passes through and draws that segment; joined, the segments form closed outlines. This is why every poster is a true vector file and can be scaled to any size. (`engine/_studio.js`, `engine/_trace.js`)

### The mark on a poster

On a poster, the mark's mask is placed in a box and traced as contour lines: three levels, 2.8 pixels wide. Under it goes the halo: the same mask grown by 22 pixels, filled in the ground colour, so the image underneath stops at a clean edge around the letters. Positions, sizes, inks and crops of the twelve posters are numbers in `posters.js`. (`3-plates.js`)

### Sharper sources

The library of the first atelier was reduced to 600 pixels on the long side and 32 grey levels, small enough to travel inside one page. For the posters it was too coarse: Hecate's face, Saturn's eyes, the small lettering of Owen's note dissolved into blots. The posters now read the same images rebuilt from the originals at full resolution, with all 256 grey levels. The proportions are the originals', so every poster keeps its framing to the pixel: only the detail inside it grows. (`0-refs.py`)

### Bézier vectors for Figma and Illustrator

The traced outlines carry a point every pixel or two: exact, but heavy and made of thousands of short straight segments, which is not what a designer expects to find in a vector file. Each layer of each poster (an ink, the halo, the mark) is now drawn alone at three times its size and traced by potrace, the tracer inside Inkscape, into cubic Bézier curves that keep a corner only where the outline really turns; specks smaller than two square pixels go. The curves come back at the poster's size as one path per layer, named so that Figma and Illustrator show it: Ground, Ink Lilac, Ink Paper, Halo, Mark. The mark's lines are expanded into filled shapes, as Illustrator's Expand does, so they scale cleanly; a second version keeps them as strokes, for whoever wants to change their weight. The 25 MB of SVGs became 7.6 MB. (`7-vectors.py`)

The Figma plugin runs inside the Figma desktop app, so it needs no network and no account connection. It reads one bundle with every asset and builds pages, colour variables, a Mark component with two properties (ink and halo), twelve Background components with their licences in the description, and a Poster template whose background, format and texts are changed from the side panel. (`figma/`)

### The typeface

MTE Moonlight uses the same blended fields as the mark, for every capital, figure, punctuation mark and accent. Version 0.2 turns them into a font the way type designers build fonts. Each field is enlarged three times and traced by potrace, the tracer inside Inkscape, which returns cubic Bézier curves and keeps a corner where the outline really turns: the pixel steps of ADAXI stay sharp, the bowls become smooth curves instead of chains of short segments. Outer contours run counter-clockwise and holes clockwise, the PostScript convention; to know which is which, each contour is checked for how many others contain it. Accents come from the grotesque: the accented letter minus its base letter leaves the accent alone, which is then laid on the blended letter. Where ADAXI has no glyph (the slash, the euro sign, some accents), the grotesque is used alone.

Spacing is measured, not guessed. For each row of the cap zone, the white between the side of a glyph and its ink is counted up to a depth of 15% of the cap height: a flat side like H's holds none, a round or open side like O's or A's holds some, and gets a smaller sidebearing so that the white between letters looks even. It is the area method of tools such as HT Letterspacer, calibrated so that H keeps exactly the sidebearing it had in version 0.1: the colour of the text stays, the letters even out. Kerning comes from the same profiles. For each pair among the capitals, figures, the period, comma and hyphen, the white between the two neighbours is compared with the white between two H; where there is more (A V, T A, L T, Y .), the pair is drawn closer by about half the difference, never tighter than half the H gap at the tightest row. Accented capitals kern like their base letter through kerning groups; the signs keep the spacing they were drawn with.

The glyphs, metrics, kerning and features are written as UFO sources (`type/src/`), the open format that Glyphs, RoboFont and FontLab open directly, and compiled by fontmake, the compiler of the Google Fonts pipeline: OTF with PostScript curves for Illustrator, Photoshop and InDesign, TTF for everything else, WOFF2 for the web. A fixed build date makes the same sources give the same files. Version 0.1, the first trace, stays in `type/v0.1/` for comparison.

The Contour style draws the edge of each letter as a line, plus a second line inside: two bands of the field, one around zero and one around minus fifteen pixels. In a thin stem the inner band would merge into a blot, so it is kept only where the stem is deep enough to hold it, a depth measured by taking the minimum of the field in the neighbourhood. The signs live in the font as alternates, switched on by the OpenType feature `ss01`, named Signs: in Illustrator, the OpenType panel; in Figma, Type details, Stylistic sets, Set 1. (`8-typeface.py`)

### The atelier

The atelier is a static web page: no server computes anything. The engine, written for Node, is wrapped for the browser (each module in its own scope, with a small `require` that hands it the modules already loaded) and runs in a Web Worker, so the sliders stay responsive while a poster is redrawn, which takes between 0.07 and 0.4 seconds. The settings of a poster are kept as fractions of the sheet (the mark at 3% from the left, 71% of the width), so a layout survives a change of format. Text is set with the MTE Moonlight files through opentype.js, glyph by glyph and with the font's kerning, and exported as outlines, so an exported SVG shows the right letters on a machine without the font. The twelve presets are read from `posters.js`: the atelier and the poster files cannot drift apart. (`atelier-page.html`, `9-atelier.js`)

### The mark in motion

In the still mark the letters and the picture of the orbit are fused into one image, so it cannot move as it is. For the animation the two are pulled apart. The letters are traced as in the posters, contour lines from the letters mask, and saved as vector paths together with their halo, the band of ground colour that keeps every line 45 pixels away from them. The orbits are not taken from the picture any more: the sketch draws them itself, as ellipses with the Earth at one focus, because that is what the Moon's orbit is. Precession means the ellipse turns slowly around the Earth, so the sketch draws six orbits, each turned 22 degrees further than the one before. During one loop every orbit moves on by one step: the last fades out, a new first fades in, and the picture at the end of the loop is exactly the picture at the start. That is why the loop has no seam, and why the fan of orbits stays in the same place, above the letters on the right, instead of spinning all the way round over them. A small moon runs along each orbit, twice per loop.

It is written in p5.js, the library artists and designers use for this kind of sketch, so a friend who knows p5 can open `sketch.js` and change the constants at the top. The videos are made by playing the loop frame by frame in a headless browser and handing the frames to ffmpeg, which encodes the MP4 and the GIF. (`10-motion.js`, `motion/`)

### How we checked

Every change was rendered and looked at before I saw it: the contact sheets were the actual files, opened in a headless browser. Every rebuild was compared byte for byte with the previous one. The atelier was tested by a script that clicks through it in a browser and reports every error. What could not be tested is written down: the Figma plugin has run against a simulation of Figma's programming interface, not inside Figma.

## Minor Index and Moonlight

The two identities share a conviction: an identity is a small machine that prints plates, not a logo with variations. They share the atelier's interface (the bar with Presets, Nine, Roll and Export, the numbered sections on the right) and the rule that every file is rebuilt identically from its sources. They differ in where the forms come from. In Minor Index the forms are bodies invented as distance fields, and the press makes them look printed. In Moonlight the forms come from images that already carry meaning, and the press translates them; the distance field survives only in the letters, where it blends two typefaces into a third.

| | Minor Index | Moonlight Time Exchange |
|---|---|---|
| Project | identity of the film AUTOPHAGIE | identity of a time bank for artists |
| Origin of forms | bodies as distance fields: sun, cell, seed head, spiral | reference images read and redrawn by the press |
| Distance fields | every body and the lettering | the letters of the mark and the typeface |
| Mark | the eight-armed mark, retired; the cell or the sun | the wordmark with signs, inside the Moon's orbit |
| Press | halftone in two plates, toner at 15° and blu at 75°, plus a fluo swipe | stencil, contour, engraving or screen, in two inks |
| Palette | toner, blu, fluo | Lilac, Acid, Night, Paper |
| Typeface | drawn alphabet as a field; screened, over-inked and knocked-out cuts; a variable family | ADAXI and the grotesque blended; Solid and Contour; signs under `ss01` |
| Atelier sections | Sheet, Shape, Distortion, Print, Text, Marks | Sheet, Image, Treatment, Colour, Mark, Text |
| Source of truth | one seed per numbered plate | `posters.js` for the twelve posters |

## Still open

The licence of ADAXI, for a logo and for a derived typeface, is still to be checked. So are the source and licence of the orbit image inside the mark. Posters 2, 6, 7, 8 and 9 use share-alike images: published, they need their authors credited and the posters released under the same licence. The photograph of the hourglass spider, poster 12, has no known author. None of this blocks the work inside the Lab; all of it has to be settled before the identity speaks in public.
