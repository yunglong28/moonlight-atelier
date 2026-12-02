# engine/

A copy of the atelier's drawing code, taken from `lib/` on the branch
`reference-atelier` (commit e1c5b7a, files identical by md5). It is here so
that `wordmark/` runs from any branch: `main` has a different `lib/_studio.js`
without the contour treatment the mark needs.

Do not edit these files here. If the atelier's `lib/` changes and the mark
should follow, copy the files again:

    for f in _bank _bodies _core _engrave _field _press _raster _refs _studio _trace; do
      git show reference-atelier:lib/$f.js > wordmark/engine/$f.js
    done
