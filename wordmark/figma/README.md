# figma/: put the identity into a Figma file

A local Figma plugin that builds the assets as components, so anyone in the
file can make a poster from the right-hand panel without touching layers. It
runs inside the Figma desktop app: no network, no upload, no account
connection.

## What it adds to the open file

- **Variables**, collection `MTE colour`: Lilac, Acid, Night, Paper.
- **Page MTE · Assets**
  - colour swatches bound to the variables;
  - component **Mark**: property `Ink` (Lilac, Acid, Night, Paper) and
    property `Halo` (a filled shape under the letters, for legibility over an
    image; Night by default, change its fill to the ground colour);
  - twelve components **Background/…**, one per poster image without the
    mark, all 1080×1350. Source and licence are in each description.
    `Background/Internal/…` may not be published (see `../README.md`);
  - the twelve composed posters, as reference images.
- **Page MTE · Templates**: component **Poster** with properties `Format`
  (4:5 1080×1350, 9:16 1080×1920, A3 842×1191), `Background` (swap between
  the twelve images), `Title`, `Details`; the Mark inside is exposed, so its
  `Ink` and `Halo` appear in the same panel.
- **Page MTE · Playground**: three posters made from the template.

If the three pages already exist, the plugin stops without changing the file.
To rebuild, delete the three pages first.

## Install and run (once per computer)

1. Figma **desktop app** (plugins in development do not run in the browser).
2. Open the target file, then menu **Plugins → Development → Import plugin
   from manifest…** and choose `wordmark/figma/manifest.json`.
3. **Plugins → Development → Moonlight Time Exchange · assets**.
4. In the plugin's window choose `wordmark/figma/mte-assets.json`. It takes
   up to a minute: the window lists each step.

`mte-assets.json` (about 15 MB, not in git) is made by step 6:
`node wordmark/6-figma-bundle.js`. Rebuild it after changing a poster.

## Using it

- Insert a poster: Assets panel (Alt+2) → Poster → drag it in. Choose
  Format, Background, Title, Details on the right; Mark → Ink, Halo below.
- Insert only the mark: Assets panel → Mark. Scale it with the Scale tool
  (K) so the line weight follows the size.
- To share the components with other Figma files the file must be published
  as a team library, which needs a paid Figma plan; within this file they
  work on every plan.

## Limits

- Landscape images (6 Prague Orloj, 9 Two hours) are cropped to 4:5 in their
  Background component. To move the crop, select the background inside a
  poster and edit its image fill (Crop).
- The plugin was checked against a simulation of the Figma API, not inside
  Figma: report the message in its window if a step stops.
