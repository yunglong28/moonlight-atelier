#!/bin/sh
# Rebuild everything, in order. Run from anywhere: sh wordmark/make.sh
# Steps 1 and 2 need Python (numpy, scipy, pillow) and fonts/ADAXI.ttf;
# without the font, skip them: build/ already holds their output.
set -e
cd "$(dirname "$0")"
if [ -d "../NUOVE REF" ]; then python3 0-arena.py; python3 0-refs.py; else echo "NUOVE REF/ missing: keeping sources/arena/ as it is"; fi
if [ -f ../fonts/ADAXI.ttf ]; then
  python3 1-letters.py
  python3 2-mark.py
  python3 8-typeface.py
else
  echo "fonts/ADAXI.ttf missing: keeping the masks already in build/"
fi
node 3-plates.js
python3 7-vectors.py
if [ -d node_modules/puppeteer-core ]; then node 4-proofs.js; node 5-pdf.js; node 6-figma-bundle.js; else echo "skip proofs: run npm install in wordmark/"; fi
node 9-atelier.js
node 10-motion.js
if [ -d node_modules/puppeteer-core ] && command -v ffmpeg >/dev/null; then node 10-motion.js render all; else echo "skip motion videos: needs npm install and ffmpeg"; fi
