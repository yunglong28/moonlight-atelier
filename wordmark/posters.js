/* The posters as data: palette, logo colourways, the twelve posters and what
   their images are. Read by 03-plates.js (the SVGs) and 09-atelier.js (the
   atelier's presets), so a change here reaches both. */
const { INK } = require("./engine/_core.js");

/* the palette: two named inks of the engine, plus lilac and acid */
const C = { night: INK.night, paper: INK.moon, toner: INK.toner, silver: INK.silver, lilac: "#bb80e7", acid: "#a3e20b" };

/* ---- logo colourways: [name, ink, ground] ---- */
const LOGOS = [
  ["lilac-on-night", "lilac", "night"],
  ["night-on-lilac", "night", "lilac"],
  ["acid-on-night", "acid", "night"],
  ["night-on-acid", "night", "acid"],
  ["night-on-paper", "night", "paper"],
];

/* ---- posters: image, how it is redrawn, ground, and where the mark goes ----
   img: slug in ../refs; treat: studio settings for the image layer;
   mark: [ink, x, y, width]; size: [W, H] */
const POSTERS = [
  { name: "1-eight-hour-clock", img: "eight-hour-day", size: [900, 1140], ground: "lilac",
    treat: { treat: "stencil", tone: false, thr: 0.4, smooth: 2, ink: C.night, px: -200, py: -640, size: 2300 },
    mark: ["night", 240, 570, 640] },
  { name: "2-decimal-clock", img: "french-decimal-clock", size: [900, 1140], ground: "night",
    treat: { treat: "engraved", guide: "concentric", epitch: 4.2, eweight: 3.4, eamp: 0, local: 0.6, ink: C.paper, px: -120, py: -60, size: 1140 },
    mark: ["acid", 240, 570, 640] },
  { name: "3-aion", img: "aion", size: [900, 1140], ground: "night",
    treat: { treat: "stencil", tone: true, thr: 0.5, local: 0, smooth: 2.5, ink: C.paper, ink2: C.lilac, px: -200, py: -20, size: 1240 },
    mark: ["acid", 20, 570, 640] },
  { name: "4-hecate", img: "hecate", size: [820, 1140], ground: "paper",
    treat: { treat: "stencil", tone: true, thr: 0.55, local: 0.8, smooth: 2.5, ink: C.toner, ink2: C.lilac, px: -300, py: -20, size: 1400 },
    mark: ["toner", 200, 610, 600] },
  { name: "5-saturn", img: "saturn", size: [820, 1140], ground: "acid",
    treat: { treat: "stencil", tone: true, thr: 0.5, local: 0.7, smooth: 3, ink: C.night, ink2: C.paper, px: -260, py: -40, size: 1340 },
    mark: ["night", 10, 610, 600] },
  { name: "6-prague-orloj", img: "prague-astronomical-clock", size: [1140, 900], ground: "night",
    treat: { treat: "stencil", tone: true, thr: 0.5, local: 0.8, smooth: 2.5, ink: C.silver, ink2: C.acid, px: -40, py: -160, size: 1220 },
    mark: ["lilac", 560, 380, 560] },
  { name: "7-thoth", img: "thoth", size: [900, 1140], ground: "night",
    treat: { treat: "stencil", tone: true, thr: 0.75, local: 0, smooth: 0.8, ink: C.paper, ink2: C.lilac, px: -90, py: 20, size: 1080 },
    mark: ["acid", 260, 640, 620] },
  { name: "8-seshat", img: "seshat", size: [820, 1140], ground: "lilac",
    treat: { treat: "stencil", tone: true, thr: 0.75, local: 0, smooth: 0.8, ink: C.night, ink2: C.paper, px: -140, py: 20, size: 1080 },
    mark: ["night", 220, 640, 580] },
  { name: "9-two-hour-note", img: "owen-labour-note", size: [1140, 900], ground: "paper",
    treat: { treat: "stencil", tone: true, imgInvert: true, thr: 0.5, local: 0.8, smooth: 1.5, ink: C.night, ink2: C.lilac, px: -80, py: -300, size: 1300 },
    mark: ["night", 560, 380, 560] },
  { name: "10-change-moon-rabbit", img: "arena/change-moon-rabbit", size: [820, 1140], ground: "paper",
    treat: { treat: "stencil", tone: true, imgLo: 0.26, imgHi: 0.8, thr: 0.45, local: 0.3, smooth: 1, ink: C.night, ink2: C.lilac, px: -80, py: -20, size: 1180 },
    mark: ["night", 0, 10, 440] },
  { name: "11-six-of-pentacles", img: "arena/six-of-pentacles", size: [820, 1140], ground: "acid",
    treat: { treat: "stencil", tone: true, thr: 0.5, local: 0.6, smooth: 2, ink: C.night, ink2: C.paper, px: -180, py: -20, size: 1180 },
    mark: ["night", 200, 610, 600] },
  { name: "12-hourglass-spider", img: "arena/hourglass-spider", size: [900, 1140], ground: "lilac",
    treat: { treat: "stencil", tone: true, thr: 0.5, local: 0.6, smooth: 2.5, ink: C.night, ink2: C.paper, px: -250, py: -60, size: 1400 },
    mark: ["night", 240, 600, 640] },
];

/* what each poster's image is, and whether it may be used in public.
   Read by the proof page captions (by hand) and written to out/assets.json
   for the Figma plugin (figma/). public: false = internal use only. */
const META = {
  "1-eight-hour-clock": { title: "The eight-hour clock", source: "IWW poster for the eight-hour day, 1912", licence: "Public domain", public: true },
  "2-decimal-clock": { title: "Ten hours a day", source: "Decimal clock by P. D. Destigny, Rouen, 1798-1805; photo DeFacto", licence: "CC BY-SA 4.0", public: false },
  "3-aion": { title: "Aion", source: "Mosaic from Sentinum, Glyptothek, Munich", licence: "Public domain", public: true },
  "4-hecate": { title: "Hecate", source: "Hecate Chiaramonti, Vatican Museums", licence: "Public domain", public: true },
  "5-saturn": { title: "Saturn", source: "Goya, Saturn Devouring His Son, 1819-1823, Prado", licence: "Public domain", public: true },
  "6-prague-orloj": { title: "The Prague Orloj", source: "Prague astronomical clock; photo Godot13", licence: "CC BY-SA 4.0", public: false },
  "7-thoth": { title: "Thoth", source: "Drawing by Eternal Space, Wikimedia Commons", licence: "CC BY-SA 4.0", public: false },
  "8-seshat": { title: "Seshat", source: "Drawing by Eternal Space, Wikimedia Commons", licence: "CC BY-SA 4.0", public: false },
  "9-two-hour-note": { title: "Two hours", source: "Labour note, National Equitable Labour Exchange (Robert Owen), 1830s; photo Andy Mabbett", licence: "CC BY-SA 3.0", public: false },
  "10-change-moon-rabbit": { title: "Chang'e and the moon rabbit", source: "Tang Yin (Ming dynasty); are.na board; National Palace Museum Open Data", licence: "Public domain painting, credit the museum", public: true },
  "11-six-of-pentacles": { title: "Six of Pentacles", source: "Pamela Colman Smith, Rider-Waite deck, 1909; are.na board", licence: "Public domain", public: true },
  "12-hourglass-spider": { title: "The hourglass spider", source: "Cyclocosmia, photograph; are.na board", licence: "Rights unknown", public: false },
};

module.exports = { C, LOGOS, POSTERS, META };
