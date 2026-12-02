/* Moonlight Time Exchange · assets: a local Figma plugin.

Builds, in the open file, from figma/mte-assets.json (step 6):
  - a variable collection "MTE colour": Lilac, Acid, Night, Paper;
  - page "MTE · Assets": the colour swatches; the component set "Mark"
    (property Ink = Lilac | Acid | Night | Paper, property Halo on/off);
    twelve "Background/…" components, one per poster image without the mark,
    each with its source and licence in the description, the ones that may not
    be published grouped under Background/Internal; the twelve composed posters
    as reference images;
  - page "MTE · Templates": the component set "Poster" (property Format =
    4:5 | 9:16 | A3; Background swaps between the twelve images; Title and
    Details are text properties; the Mark inside is exposed, so its Ink and
    Halo can be changed from the poster);
  - page "MTE · Playground": three posters made from the template, to
    duplicate and edit.
It stops without changing anything if the three pages already exist. */

figma.showUI(__html__, { width: 380, height: 340, themeColors: false });
const say = (text, error) => figma.ui.postMessage({ text, error: !!error });

const PAGES = ["MTE · Assets", "MTE · Templates", "MTE · Playground"];
const INKS = ["Lilac", "Acid", "Night", "Paper"];
const FORMATS = [["4:5 · 1080×1350", 1080, 1350], ["9:16 · 1080×1920", 1080, 1920], ["A3 · 842×1191", 842, 1191]];
const BG = [1080, 1350]; // every background component has this size, so swapping never changes a poster's layout

const rgb = (hex) => ({ r: parseInt(hex.slice(1, 3), 16) / 255, g: parseInt(hex.slice(3, 5), 16) / 255, b: parseInt(hex.slice(5, 7), 16) / 255 });

figma.ui.onmessage = async (msg) => {
  if (!msg || msg.type !== "build") return;
  try {
    await build(msg.data);
    say("Done: see the pages MTE · Assets, Templates and Playground.");
  } catch (e) {
    say("Stopped: " + (e && e.message ? e.message : String(e)), true);
  }
};

async function build(data) {
  if (figma.root.children.some((p) => PAGES.includes(p.name))) {
    say("The MTE pages are already in this file. Delete them to build again.", true);
    return;
  }
  await figma.loadFontAsync({ family: "Inter", style: "Regular" });
  await figma.loadFontAsync({ family: "Inter", style: "Semi Bold" });

  /* ---- colour variables ---- */
  say("Colour variables …");
  const collections = await figma.variables.getLocalVariableCollectionsAsync();
  let col = collections.find((c) => c.name === "MTE colour");
  if (!col) col = figma.variables.createVariableCollection("MTE colour");
  const mode = col.modes[0].modeId;
  const existing = (await figma.variables.getLocalVariablesAsync("COLOR")).filter((v) => v.variableCollectionId === col.id);
  const V = {};
  for (const ink of INKS) {
    let v = existing.find((x) => x.name === ink);
    if (!v) v = figma.variables.createVariable(ink, col, "COLOR");
    const c = rgb(data.inks[ink]);
    v.setValueForMode(mode, { r: c.r, g: c.g, b: c.b, a: 1 });
    v.scopes = ["ALL_FILLS", "STROKE_COLOR"];
    V[ink] = v;
  }
  const paint = (ink) => figma.variables.setBoundVariableForPaint({ type: "SOLID", color: { r: 0, g: 0, b: 0 } }, "color", V[ink]);
  const inkOfHex = (hex) => INKS.find((k) => data.inks[k].toLowerCase() === String(hex).toLowerCase());

  /* ---- helpers ---- */
  const auto = (dir, name, spacing) => {
    const f = figma.createFrame();
    f.name = name;
    f.layoutMode = dir;
    f.itemSpacing = spacing;
    f.primaryAxisSizingMode = "AUTO";
    f.counterAxisSizingMode = "AUTO";
    f.clipsContent = false;
    return f;
  };
  const text = (str, size, style, ink, width) => {
    const t = figma.createText();
    t.fontName = { family: "Inter", style };
    t.characters = str;
    t.fontSize = size;
    t.fills = [ink.startsWith("#") ? { type: "SOLID", color: rgb(ink) } : paint(ink)];
    if (width) { t.resize(width, t.height); t.textAutoResize = "HEIGHT"; }
    return t;
  };
  const column = (parent, name, spacing) => {
    const f = auto("VERTICAL", name, spacing);
    f.fills = [];
    parent.appendChild(f);
    return f;
  };
  const grid = (parent, name, width) => {
    const g = auto("HORIZONTAL", name, 48);
    g.layoutWrap = "WRAP";
    g.counterAxisSpacing = 64;
    g.fills = [];
    parent.appendChild(g);
    g.resize(width, 100);
    g.primaryAxisSizingMode = "FIXED";
    g.counterAxisSizingMode = "AUTO";
    return g;
  };
  const heading = (parent, title, note) => {
    parent.appendChild(text(title, 48, "Semi Bold", "Paper"));
    if (note) parent.appendChild(text(note, 22, "Regular", "#a7a59e", 1800));
  };
  const scaleAll = (node) => {
    for (const n of node.findAll(() => true)) if ("constraints" in n) n.constraints = { horizontal: "SCALE", vertical: "SCALE" };
  };

  /* ---- pages ---- */
  const [pAssets, pTemplates, pPlay] = PAGES.map((name) => { const p = figma.createPage(); p.name = name; return p; });

  const root = auto("VERTICAL", "Moonlight Time Exchange · assets", 120);
  root.paddingLeft = root.paddingRight = root.paddingTop = root.paddingBottom = 120;
  root.fills = [paint("Night")];
  pAssets.appendChild(root);
  root.appendChild(text("Moonlight Time Exchange · assets", 80, "Semi Bold", "Paper"));
  root.appendChild(text("Components for layouts. Insert them from the Assets panel. Colours are variables in the collection MTE colour. Licences are in each background's description: Background/Internal may not be published.", 26, "Regular", "#a7a59e", 2000));

  /* colour */
  const sColour = column(root, "Colour", 32);
  heading(sColour, "Colour", "Lilac and Acid work on Night or Paper, not on each other.");
  const gColour = grid(sColour, "Swatches", 4600);
  for (const ink of INKS) {
    const c = column(gColour, "Swatch " + ink, 12);
    const r = figma.createRectangle();
    r.name = ink; r.resize(320, 320); r.fills = [paint(ink)];
    r.strokes = [{ type: "SOLID", color: rgb("#262a33") }]; r.strokeWeight = 2;
    c.appendChild(r);
    c.appendChild(text(ink, 26, "Semi Bold", "Paper"));
    c.appendChild(text(data.inks[ink].toUpperCase(), 20, "Regular", "#a7a59e"));
  }

  /* mark */
  say("Mark …");
  const sMark = column(root, "Mark", 32);
  heading(sMark, "Mark", "Component Mark. Ink changes the colour of the contour. Halo shows a filled shape under the letters (Night by default): turn it on over a busy image and give it the ground colour.");
  const markComps = [];
  for (const ink of INKS) {
    const c = figma.createComponent();
    c.name = "Ink=" + ink;
    c.resize(900, 720);
    c.fills = [];
    c.clipsContent = false;
    const halo = figma.createNodeFromSvg(data.marks.halo);
    halo.name = "Halo";
    c.appendChild(halo);
    halo.x = 0; halo.y = 0;
    for (const n of halo.findAll((n) => "fills" in n && Array.isArray(n.fills) && n.fills.length > 0)) n.fills = [paint("Night")];
    halo.fills = [];
    const line = figma.createNodeFromSvg(data.marks[ink.toLowerCase()]);
    line.name = "Contour";
    c.appendChild(line);
    line.x = 0; line.y = 0;
    line.fills = [];
    for (const n of line.findAll((n) => "strokes" in n && Array.isArray(n.strokes) && n.strokes.length > 0)) n.strokes = [paint(ink)];
    scaleAll(c);
    sMark.appendChild(c);
    markComps.push(c);
  }
  const markSet = figma.combineAsVariants(markComps, sMark);
  markSet.name = "Mark";
  markSet.layoutMode = "HORIZONTAL";
  markSet.itemSpacing = 40;
  markSet.paddingLeft = markSet.paddingRight = markSet.paddingTop = markSet.paddingBottom = 40;
  markSet.primaryAxisSizingMode = "AUTO";
  markSet.counterAxisSizingMode = "AUTO";
  markSet.fills = [{ type: "SOLID", color: rgb("#3a3a3a") }];
  markSet.description = "Moonlight Time Exchange wordmark: the lettering (ADAXI and a grotesque, halfway) with the precession of the Moon's orbit. Ink: contour colour. Halo: filled shape under the mark, for legibility over images. Scale it with the Scale tool (K) to keep the line weight in proportion.";
  const haloKey = markSet.addComponentProperty("Halo", "BOOLEAN", false);
  for (const c of markComps) {
    const h = c.findChild((n) => n.name === "Halo");
    if (h) h.componentPropertyReferences = { visible: haloKey };
  }

  /* backgrounds */
  say("Backgrounds …");
  const sBg = column(root, "Backgrounds", 32);
  heading(sBg, "Backgrounds", "Each poster's image without the mark, as a component Background/…, all " + BG.join("×") + " so they swap inside a poster without moving anything. Source and licence are in each component's description.");
  const gBg = grid(sBg, "Background components", 4600);
  const bgComps = [];
  for (const p of data.posters) {
    const num = p.name.split("-")[0].padStart(2, "0");
    const card = column(gBg, "Card " + p.name, 14);
    const c = figma.createComponent();
    c.name = `Background/${p.public ? "Public" : "Internal"}/${num} ${p.title}`;
    c.resize(BG[0], BG[1]);
    const img = figma.createImage(p.background);
    c.fills = [{ type: "SOLID", color: rgb(p.ground) }, { type: "IMAGE", imageHash: img.hash, scaleMode: "FILL" }];
    c.description = `${p.title}. ${p.source}. Licence: ${p.licence}.` + (p.public ? "" : " Internal use only: do not publish.");
    card.appendChild(c);
    card.appendChild(text(`${num} ${p.title}`, 28, "Semi Bold", "Paper", BG[0]));
    card.appendChild(text(p.source, 20, "Regular", "#a7a59e", BG[0]));
    card.appendChild(text(p.licence + (p.public ? "" : " · internal only"), 20, "Regular", p.public ? "Acid" : "Lilac", BG[0]));
    bgComps.push({ comp: c, p });
  }

  /* composed posters, as reference */
  say("Reference posters …");
  const sRef = column(root, "Composed posters", 32);
  heading(sRef, "Composed posters", "The twelve posters as designed, for reference: images, not components.");
  const gRef = grid(sRef, "Posters", 4600);
  for (const p of data.posters) {
    const card = column(gRef, "Poster " + p.name, 14);
    const r = figma.createRectangle();
    r.name = "Poster " + p.name;
    r.resize(p.size[0], p.size[1]);
    const img = figma.createImage(p.composed);
    r.fills = [{ type: "IMAGE", imageHash: img.hash, scaleMode: "FILL" }];
    card.appendChild(r);
    card.appendChild(text(p.title, 24, "Semi Bold", "Paper", p.size[0]));
  }

  /* ---- the template ---- */
  say("Poster template …");
  const firstPublic = bgComps.find((b) => b.p.public) || bgComps[0];
  const defaultMark = markComps[0]; // Ink=Lilac
  const variants = [];
  for (const [label, W, H] of FORMATS) {
    const v = figma.createComponent();
    v.name = "Format=" + label;
    v.resize(W, H);
    v.clipsContent = true;
    v.fills = [paint("Night")];
    const bg = firstPublic.comp.createInstance();
    bg.name = "Background";
    v.appendChild(bg);
    bg.resize(W, H); bg.x = 0; bg.y = 0;
    bg.constraints = { horizontal: "STRETCH", vertical: "STRETCH" };
    const pad = Math.round(W * 0.06);
    const title = text("Title", Math.round(W * 0.075), "Semi Bold", "Paper", W - 2 * pad);
    title.name = "Title"; v.appendChild(title); title.x = pad; title.y = pad;
    const details = text("Date · Place", Math.round(W * 0.032), "Regular", "Paper", W - 2 * pad);
    details.name = "Details"; v.appendChild(details); details.x = pad; details.y = pad + title.height + Math.round(W * 0.02);
    const mk = defaultMark.createInstance();
    mk.name = "Mark";
    v.appendChild(mk);
    const s = (W * 0.84) / 900;
    if (typeof mk.rescale === "function") mk.rescale(s); else mk.resize(900 * s, 720 * s);
    mk.x = Math.round((W - mk.width) / 2);
    mk.y = Math.round(H - mk.height - H * 0.03);
    mk.constraints = { horizontal: "CENTER", vertical: "MAX" };
    pTemplates.appendChild(v);
    variants.push({ v, bg, title, details, mk });
  }
  const posterSet = figma.combineAsVariants(variants.map((x) => x.v), pTemplates);
  posterSet.name = "Poster";
  posterSet.layoutMode = "HORIZONTAL";
  posterSet.itemSpacing = 80;
  posterSet.counterAxisAlignItems = "MIN";
  posterSet.paddingLeft = posterSet.paddingRight = posterSet.paddingTop = posterSet.paddingBottom = 80;
  posterSet.primaryAxisSizingMode = "AUTO";
  posterSet.counterAxisSizingMode = "AUTO";
  posterSet.fills = [{ type: "SOLID", color: rgb("#3a3a3a") }];
  posterSet.description = "Moonlight Time Exchange poster. Format: size. Background: one of the twelve images (check its licence before publishing). Title, Details: text. Select the Mark inside to change its Ink and Halo.";
  const bgKey = posterSet.addComponentProperty("Background", "INSTANCE_SWAP", firstPublic.comp.id, {
    preferredValues: bgComps.map((b) => ({ type: "COMPONENT", key: b.comp.key })),
  });
  const titleKey = posterSet.addComponentProperty("Title", "TEXT", "Title");
  const detailsKey = posterSet.addComponentProperty("Details", "TEXT", "Date · Place");
  for (const x of variants) {
    x.bg.componentPropertyReferences = { mainComponent: bgKey };
    x.title.componentPropertyReferences = { characters: titleKey };
    x.details.componentPropertyReferences = { characters: detailsKey };
    x.mk.isExposedInstance = true;
  }
  posterSet.x = 0; posterSet.y = 200;
  const tNote = text("Poster template. Insert an instance (Assets panel → Poster), then pick Format, Background, Title and Details in the right panel; Mark → Ink and Halo are just below. The default mark is Lilac with its halo off.", 30, "Regular", "Paper", 2400);
  pTemplates.appendChild(tNote);
  tNote.x = 0; tNote.y = 0;

  /* ---- playground: three examples ---- */
  say("Examples …");
  const byNum = (n) => bgComps.find((b) => b.p.name.startsWith(n + "-")) || firstPublic;
  const examples = [
    [0, "10", "Night", true, "Moonlight Time Exchange", "Time bank for art workers · transmediale 2027"],
    [0, "11", "Night", true, "Six of Pentacles", "What is given, weighed, not sold"],
    [1, "3", "Acid", true, "Aion", "Hours in common"],
  ];
  let x = 0;
  for (const [fi, num, ink, halo, title, details] of examples) {
    const inst = variants[fi].v.createInstance();
    pPlay.appendChild(inst);
    inst.x = x; inst.y = 0;
    const b = byNum(num);
    inst.setProperties({ [bgKey]: b.comp.id, [titleKey]: title, [detailsKey]: details });
    const mk = inst.findOne((n) => n.type === "INSTANCE" && n.name === "Mark");
    if (mk) {
      const props = { Ink: ink };
      props[haloKey] = halo;
      mk.setProperties(props);
      const h = mk.findOne((n) => n.name === "Halo");
      const g = inkOfHex(b.p.ground);
      if (h && g) for (const n of h.findAll((n) => "fills" in n && Array.isArray(n.fills) && n.fills.length > 0)) n.fills = [paint(g)];
    }
    x += inst.width + 120;
  }

  await figma.setCurrentPageAsync(pAssets);
  figma.viewport.scrollAndZoomIntoView([root]);
}
