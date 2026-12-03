# The mark in motion, redrawn

The logo in motion, faithful to the still logo, is made by `../scripts/11-mark-loop.py`
(videos in `../out/motion/mte-mark-loop-*`). This folder holds a redrawn
variant: a p5.js sketch of the mark, live in the browser: the letters stay still, and the Moon's orbit turns
around the Earth after TIME, the way it precesses in the sky. Each orbit is an
ellipse with the Earth at one focus. Six of them are drawn at once, each turned
22° further than the one before; during one loop of 8 seconds every orbit moves
on by one step, the oldest fades out, a new one fades in, and each small moon
goes round twice. The last frame meets the first, so the loop has no seam.

## Open it

The page reads `data.json`, so it needs a static server, not a double click:

    python3 -m http.server -d wordmark/motion 8000
    # then open http://localhost:8000

Once the repo is on GitHub Pages it is also at
`https://yunglong28.github.io/moonlight-atelier/wordmark/motion/`.

Keys: `1` square (1080), `2` story (1080×1920), `3` landscape (1920×1080),
`C` next colourway, `G` save one loop as GIF, `S` save the frame as PNG,
space to pause. The address can set both: `index.html?format=story&palette=2`.

## Change it

Everything that shapes the motion is at the top of `sketch.js`:

| constant | what it does |
|---|---|
| `LOOP`, `FPS` | seconds per loop, frames per second |
| `N`, `STEP` | how many orbits are drawn, and the angle between two of them |
| `A`, `E` | size and eccentricity of the orbit (the letters are 1000 units wide) |
| `TILT` | where the fan of orbits points: −126° opens it above the letters, to the right |
| `GAP`, `LW` | the two lines of an orbit: their distance and weight |
| `EARTH_R`, `MOON_R` | the size of the Earth and of the moons |
| `PALETTES` | the six colourways, ink then ground |

## Files

| file | what it is |
|---|---|
| `sketch.js` | the sketch, by hand |
| `index.html` | the page: p5.js 1.11.3 from cdnjs, with the copy in this folder as fallback |
| `data.json` | the letters' contour lines and their halo as SVG paths, and where the Earth sits; written by `../scripts/10-motion-sketch.js` from `../build/letters-stack.png` |
| `p5.min.js`, `p5.LICENSE.txt` | p5.js, LGPL 2.1, kept here so the page works offline |

The videos are made by `node scripts/10-motion-sketch.js render all` (headless Chrome, then
ffmpeg) into `../out/motion/`: an MP4 for screens and social posts, and a GIF
(720 px, 15 frames a second) for places that take no video. They are not in
git, being rebuilt in a minute and a half.
