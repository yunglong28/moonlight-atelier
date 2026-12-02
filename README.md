# MOONLIGHT ATELIER

The visual identity of **Moonlight Time Exchange**, the time bank of the
Solidarity Economies Lab (Lattice Labs, transmediale 2027). It is not a logo
with variations: it is a small machine that prints plates, and an atelier to
pull them by hand.

    open docs/index.html                  the atelier (or open index.html at the root)
    npm run atelier                       rebuild it after changing lib/ or site/
    npm run plates                        print every batch → plates/
    node batches/mkluna.js --only 4       just plate 04
    npm test                              every claim in this README, checked
    open plates/index.html                the contact sheet
    open wordmark/README.md               the mark, its colours and the posters: what, where, how
    https://yunglong28.github.io/moonlight-atelier/   the poster atelier online (wordmark/atelier/)
    open wordmark/PROCESS.md              how the identity was made, and how it differs from Minor Index

## How it works

A body is a distance field: asked about a point, it answers how far outside
the point is. That is what lets a week be a ring minus a day and a balance a
disc minus an ellipse, and it lets every body go through three presses:

* **screened** (`lib/_press.js`): how much ink a point would hold becomes a
  dot of that size, on a rotated screen; toner at 15°, the second plate at 75°;
* **flat** (`lib/_trace.js`): the field walked into closed outlines and cut in
  one colour;
* **engraved** (`lib/_engrave.js`): the same question answered by the width of
  a line, the way notes were pulled: Owen's labour notes (1832), the Ithaca
  HOURS, every central bank.

Every plate is code and reprints byte for byte from its seed. Nothing is drawn
in an editor and nothing is retouched: if a plate is wrong, change the number
that made it.

**It prints at night.** The default ground is the night, and the image is
what is knocked out of it: the moon's light is borrowed, and so is the plate's.

**The bodies** (`lib/_bodies.js`, `lib/_marks.js`, `lib/_figures.js`):

| body | from | what it carries |
|---|---|---|
| `moon` | moonlighting, the lunar calendar, Selene | a balance. Lit fraction = the member's hours on a zero-sum ledger: new owes, full has given |
| figura, sigla, segno | the mark family, with no head | two moons sharing one hour; one moon split between two members; the arc of an eclipse |
| `hourglass` | the Internet-hourglass block | the narrow neck every service passes through to become one hour |
| `dial` | *Smash your clocks* | the clock loosened: hands off their pivot, marks leaving the rim |
| `rosette` | Ithaca HOURS, Owen, the rose engine | the ground of a note, as guilloche |
| `orbit`, `tide`, `monthRing` | the speculative register, deep time, the lunar month | the ephemeris, the strata, 29.5 days each at its phase |
| `decimale` | Destigny's decimal clock, 1798–1805 | ten hours, a hundred minutes, one hand |
| `cinque` | Soviet calendar 1929–30, the *nepreryvka* | a five-day week; the rest day is the open sector |
| `otto` | IWW eight-hour day, 1912 | the disc in three; the third "for what we will" left open |
| `ecate` | Hecate | three moons: waxing, full, waning, backs to the middle |
| `aion` | Aion mosaic | the zodiac as a hoop cut in twelve, the moon inside at one sign |
| `marea` | tide clock | the water at the height the moon pulled it to |
| `astrolabio` | Iranian astrolabe | mater in degrees, throne, rete, alidade |
| `cartellino` | Simplex time recorder | a week of punch slots: stamped hours sold, empty frames kept |

The reference bodies borrow functions, not faces (research rule 2): each is
the working part of one NUOVE REF image, its count, its division, its pointer.

**What the night does to a body** (`lib/_field.js`): weight (spread and
choke), the **terminator** (any body printed only on the side a moon at that
phase would show), **craters**, the **tide** (everything under a moving water
line taken away), an unsteady hand, the eclipse.

**The bank's furniture** (`lib/_bank.js`): ring of hours, month ring, zodiac
hoop, a sky of stars, the eight phases in a row, the ruled page of a passbook,
the note's security frame, serials, the ephemeris. Trim and registration
marks are the only furniture of the press itself (`lib/_furniture.js`).

**The inks.** One table, six inks, taken from the board:

| ink | hex | role |
|---|---|---|
| night | `#0c0e13` | the default stock |
| moon | `#ece8dd` | what is knocked out of the night; the paper by day |
| toner | `#16151a` | first plate on day paper |
| red | `#e0261d` | *TIME BANK 60 MINUTES*, the flyer for the night at the bank; second plate, the member who is reading |
| acid | `#e3da2f` | *INTERESTED IN TIME TRAVEL?*: a marker and a sign, never a screen |
| silver | `#9aa1ad` | second plate on night: the moon's own grey |

Two plates, a marker, a stamp.

## The rules this identity runs on

* **The moon is a number before it is a picture.** `litOf(hours, cap)` is the
  only way a balance becomes a phase, and the lit area of `moon(…, lit)` is
  exactly that fraction (tested). A zero-sum ledger is therefore always the
  same amount of light, however it is shared out.
* **A thanks is the transaction.** The till prints a thank-you note (plate 23);
  there is no other receipt.
* **Notes are not transferable.** Every note and card says so. A note that
  circulates is a currency, and a currency issued without hours behind it is
  promise-washing.
* **No figure is invented.** The ephemeris (plate 19) is computed from the
  synodic month; the ledgers on plates 02, 23, 24 and 25 add up to what they
  say. Member numbers and services are examples, not people.
* **Type is a slot.** The plates name two faces, `Moonlight Display` and
  `Moonlight Text`, and fall back to Archivo Narrow and Archivo. The faces
  come from Alessandro (`fonts/`); once their outlines are here the atelier
  puts them through the press (screened, over-inked, knocked out) as
  variations of the files supplied.

## The plates

| batch | plates | |
|---|---|---|
| `mkluna` | 01–06 | the moon: emblem, balance, borrowed light, engraved, the night of members, eclipse |
| `mkbanconota` | 07–12 | the note: rosette, the hour note by day and by night, security ground, seal, the rose engine's table |
| `mkquadrante` | 13–18 | the clock loosened: dial, hours leaving, hourglass, the narrow neck, night instrument, drift |
| `mkeffemeride` | 19–22 | the speculative: ephemeris for transmediale, orbits, tide, the log scale from nanosecond to deep time |
| `mkricevuta` | 23–26 | where it touches a hand: thank-you note on 80 mm thermal, member card, passbook page, the name |
| `mkmarchi` | 27 | the mark candidates through the four pulls |
| `mkfamiglia` | 28–31 | the family with no head, the hour running, the press, clear space and minimum sizes |

A batch is a table of plates: `plate(name, w, h, draw, seed)`, `draw`
returning `{ bg, ink, body }`, and `lib/_sheet.js` does the rest.

## The atelier

`docs/index.html`, one file with the press inside it: open it off the disk or
serve `docs/` as a site. The sheet on the left, the panel on the right, the
plate redrawn as you pull anything. Presets; **Pull** (one plate at random)
and **Lunation** (eight pulls, one per phase, pick one); undo; boxes on the
sheet to drag and resize; every number typed or dragged; export to SVG and
PNG. The header shows tonight's moon (the Brown lunation number and the
phase); clicking it lays tonight's phase on the body.

What comes out of **Code** is a `plate(...)` line for the next `mk*.js`,
calling `fromState`, that prints the plate on screen **byte for byte**:
`npm run test:atelier` builds 71 plates both ways and compares the files.

**The library** (Reference). The thirty NUOVE REF images from Wikimedia
Commons, grey, 600 px (`make/mkrefs.py` → `refs/`), each with title, author,
licence and source in `lib/_refs.js`. A dot marks the seven that can go into
public work: public domain or CC0, and never a living tradition (Kalachakra,
Mahakala and Yama stay internal research). `npm run atelier -- --public`
writes a `docs/refs.js` with those seven only.

The page as written is `site/atelier.html`; it is not the atelier until
`npm run atelier` has built it.

## The repository

```
lib/
  _core.js       the ink table, the type slot, the instrument parts
  _press.js      the copier
  _field.js      fields, and what the night does to one
  _furniture.js  trim and registration marks, bands, frames, the sheet
  _sheet.js      the CLI, the writer, the contact sheet
  _bodies.js     the moon, the hourglass, the dial, orbit, tide, rosette
  _marks.js      the family with no head (+ the candidates)
  _figures.js    the bodies taken from the references
  _engrave.js    the graver
  _trace.js      the flat cut
  _bank.js       the bank's furniture and the type helpers
  _raster.js     a photograph through the copier
  _refs.js       the library's licences (generated by make/mkrefs.py)
  _studio.js     the atelier's vocabulary: PARAMS, buildPlate, fromState, emitPlate
batches/         one script per batch → plates/
make/            mkbundle.js (the atelier → docs/), mkrefs.py (NUOVE REF → refs/)
site/            the atelier page and its press worker, as written
docs/            the atelier, built. Never edited by hand.
refs/            the library, grey PNGs
test/            all.js: the claims above · atelier.js: the atelier prints what the code prints
fonts/           where the faces go
wordmark/        the mark (lettering + Moon's orbit), its colourways, the posters; self-contained, see wordmark/README.md
plates/          printed. Never edited by hand.
```

## Working on it

* **Preview with a real browser engine**: ImageMagick drops strokes and masks. `qlmanage -t -s 1400 -o /tmp/out plates/*.svg` works.
* **`npm test` before a commit.** It prints every batch twice in a scratch
  folder and compares the bytes, checks `plates/` is current, pins the ink
  table, and measures the moon.

Made with Claude Code.
