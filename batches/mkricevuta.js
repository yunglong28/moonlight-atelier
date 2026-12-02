/* MOONLIGHT — RICEVUTA. Plates 23–26.
 *
 * Where the exchange touches a hand: the thank-you note from the till, the
 * member's card, a page of the passbook, the name. The note is the
 * transaction — a thanks is what records an hour — so the till prints it on
 * 80 mm thermal paper, toner only, grain off the empty paper because the head
 * adds its own (the house setting for thermal).
 *
 *   node batches/mkricevuta.js
 */
const S = require("../lib/_sheet.js");
const F = require("../lib/_field.js");
const B = require("../lib/_bodies.js");
const E = require("../lib/_engrave.js");
const K = require("../lib/_bank.js");
const { INK, n, G, place, run, reg, band, frame, print } = S;
const { screen } = F;
const { moon, litOf, rosette } = B;

const P = [];
const plate = (name, w, h, draw, seed) => P.push({ name, w, h, draw, seed });
const thermal = (s, sdf, seed) => screen({ x: 0, y: 0, w: s, h: s, sdf, cell: 5, falloff: 5, spread: 0.62, grain: 0.1, stray: 0, angle: 15, seed, color: INK.toner });

/* 23 — the thank-you note. 576 px is 72 mm of print at 203 dpi */
plate("23-grazie-80mm", 576, 1120, () => {
  const o = [];
  o.push(place(48, 48, thermal(120, moon(60, 60, 52, 0.36), 231)));
  o.push(K.say(188, 108, "MOONLIGHT", { face: "display", size: 52, weight: 700 }));
  o.push(K.caption(190, 140, "Time Exchange · Berlin", INK.toner, { size: 13 }));
  o.push(G(INK.toner, 3, `<line x1="48" y1="200" x2="528" y2="200"/>`));
  [["Note", "MTE 000127"], ["Night", "28.01.2027 · 23:08"], ["Thanks from", "M.0007"], ["Thanks to", "M.0041"], ["For", "Installation"], ["Hours", "1.50"]]
    .forEach(([k, v], i) => {
      o.push(K.caption(48, 252 + i * 46, k, INK.toner, { size: 13 }));
      o.push(K.say(528, 254 + i * 46, v, { size: 22, weight: 500, anchor: "end" }));
    });
  o.push(G(INK.toner, 1, `<line x1="48" y1="528" x2="528" y2="528"/>`));
  o.push(K.say(48, 584, "You stayed until the last", { size: 28, weight: 400 }));
  o.push(K.say(48, 622, "cable was taped down.", { size: 28, weight: 400 }));
  /* after the note: the two balances as two moons. The light moved; the sum did not */
  o.push(place(58, 680, thermal(200, moon(100, 100, 88, litOf(4.5, 8)), 232)));
  o.push(place(318, 680, thermal(200, moon(100, 100, 88, litOf(-2, 8), -1), 233)));
  o.push(K.caption(158, 916, "M.0041 +4.50", INK.toner, { anchor: "middle", size: 13 }));
  o.push(K.caption(418, 916, "M.0007 −2.00", INK.toner, { anchor: "middle", size: 13 }));
  o.push(G(INK.toner, 1.4, `<line x1="48" y1="972" x2="528" y2="972" stroke-dasharray="8 6"/>`));
  o.push(K.caption(48, 1022, "Not transferable · no interest", INK.toner, { size: 12 }));
  o.push(K.caption(48, 1048, "Σ ledger 0.00 h", INK.toner, { size: 12 }));
  return { bg: "#ffffff", trim: false, body: o.join("") };
});

/* 24 — the member's card. 85.6 × 54 mm at ten pixels a millimetre; the
   member's moon is their balance on the day the card was printed */
plate("24-tessera", 856, 540, () => ({ bg: INK.night, ink: INK.moon, trim: false, body:
  E.stroke(rosette(640, 270, { R: 150, r: 25, d: 34, count: 8, steps: 1200, scale: 0.95 }), INK.silver, 0.5)
  + `<circle cx="640" cy="270" r="140" fill="${INK.night}"/>`
  + print(moon(640, 270, 128, litOf(4.5, 8)), 0, 0, 856, 540, { cell: 3.6, falloff: 5, spread: 0.55, grain: 0.14, angle: 15, seed: 241, color: INK.moon })
  + K.say(48, 110, "MOONLIGHT", { face: "display", size: 58, weight: 700, color: INK.moon })
  + K.caption(50, 142, "Time Exchange · member", INK.silver, { size: 12 })
  + K.say(48, 440, "M.0041", { face: "display", size: 44, weight: 700, color: INK.moon })
  + K.caption(50, 476, "Since 28.01.2027", INK.silver, { size: 12 })
  + K.say(48, 300, "+4.50 H", { face: "display", size: 30, weight: 700, color: INK.acid }) }));

/* 25 — a page of the passbook: each row one note, its moon the balance after it */
plate("25-libretto", 760, 1000, () => {
  const o = [];
  const rows = [["22.01", "Translation DE–EN", "+2.00"], ["24.01", "Childcare · opening", "−1.50"], ["26.01", "Van to the venue", "+3.00"],
    ["27.01", "Proofreading", "−0.50"], ["28.01", "Installation", "+1.50"], ["29.01", "Sound check", "−1.00"], ["31.01", "Documentation", "+1.00"]];
  let bal = 0;
  o.push(K.say(60, 92, "PASSBOOK", { face: "display", size: 44, weight: 700 }));
  o.push(K.caption(62, 124, "M.0041 · page 1", INK.toner));
  o.push(G(INK.toner, 2, `<line x1="60" y1="160" x2="700" y2="160"/>`));
  rows.forEach(([d, what, h], i) => {
    bal += parseFloat(h.replace("−", "-"));
    const y = 220 + i * 104;
    o.push(K.caption(60, y, d, INK.toner));
    o.push(K.say(160, y, what, { size: 20, weight: 500 }));
    o.push(K.say(520, y, h, { size: 20, weight: 600, anchor: "end", color: h[0] === "−" ? INK.red : INK.toner }));
    o.push(place(600, y - 44, screen({ x: 0, y: 0, w: 80, h: 80, sdf: moon(40, 40, 34, litOf(bal, 8)),
      cell: 2.4, falloff: 3, spread: 0.55, grain: 0.1, stray: 0, angle: 15, seed: 250 + i, color: INK.toner })));
    o.push(G(INK.toner, 0.6, `<line x1="60" y1="${y + 40}" x2="700" y2="${y + 40}"/>`));
  });
  o.push(K.caption(60, 960, `Balance +${bal.toFixed(2)} h`, INK.toner, { size: 13 }));
  return { bg: INK.moon, body: o.join("") };
});

/* 26 — the name, set. The faces are a slot until Alessandro's arrive:
   this plate shows where the display face and the text face sit, and the
   moon that stands for the name when there is no room for it */
plate("26-nome", 1200, 520, () => ({ bg: INK.night, ink: INK.moon, body:
  print(moon(190, 260, 140, 0.3), 0, 0, 1200, 520, { cell: 4.2, falloff: 8, spread: 0.55, grain: 0.18, angle: 15, seed: 261, color: INK.moon })
  + K.say(380, 290, "MOONLIGHT", { face: "display", size: 116, weight: 700, color: INK.moon })
  + G(INK.moon, 1.2, `<line x1="384" y1="330" x2="1140" y2="330"/>`)
  + K.caption(386, 372, "Time Exchange", INK.moon, { size: 22 })
  + K.caption(1140, 372, "Berlin · 2027", INK.silver, { size: 14, anchor: "end" }) }));

run(P, process.argv);
