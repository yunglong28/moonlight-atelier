#!/bin/sh
# Rebuild everything, in order. Run from anywhere: sh wordmark/make.sh
# Steps 1 and 2 need Python (numpy, scipy, pillow) and fonts/ADAXI.ttf;
# without the font, skip them: build/ already holds their output.
set -e
cd "$(dirname "$0")"
if [ -d "../NUOVE REF" ]; then python3 scripts/00-arena-crops.py; python3 scripts/00-refs-hd.py; else echo "NUOVE REF/ missing: keeping sources/arena/ as it is"; fi
if [ -f ../fonts/ADAXI.ttf ]; then
  python3 scripts/01-letters.py
  python3 scripts/02-mark.py
  python3 scripts/08-typeface.py
else
  echo "fonts/ADAXI.ttf missing: keeping the masks already in build/"
fi
node scripts/03-plates.js
python3 scripts/07-vectors.py
if [ -d node_modules/puppeteer-core ]; then node scripts/04-proofs.js; node scripts/05-pdf.js; node scripts/06-figma-bundle.js; else echo "skip proofs: run npm install in wordmark/"; fi
node scripts/09-atelier.js
node scripts/10-motion-sketch.js
if [ -d node_modules/puppeteer-core ] && command -v ffmpeg >/dev/null; then node scripts/10-motion-sketch.js render all; else echo "skip motion videos: needs npm install and ffmpeg"; fi
if command -v ffmpeg >/dev/null; then python3 scripts/11-mark-loop.py; else echo "skip the mark loop: needs ffmpeg"; fi
