/* A disk-only edition with the research board. Keep it alongside the
 * local corpus so rebuilding docs/ never publishes its images. */
const fs = require("node:fs");
const path = require("node:path");
const { build } = require("./mkbundle.js");
const root = path.join(__dirname, "..");
const research = path.join(root, "NUOVE REF");
const visual = path.join(research, "moonlight-time-exchange", "visual");
const index = fs.readFileSync(path.join(visual, "image-index.md"), "utf8");
const sources = [];
const images = {};
for (const section of index.split(/^### /m).slice(1)) {
  const match = /^(\d+) — (.+)/.exec(section);
  if (!match) continue;
  const [, id, title] = match;
  const file = path.join(visual, "images", id + ".webp");
  const reading = /^- reading: (.+)/m.exec(section)?.[1];
  const slug = "arena-" + id;
  sources.push({ slug, title: reading || title, licence: "Internal board study",
    page: "https://www.are.na/block/" + id });
  images[slug] = "data:image/webp;base64," + fs.readFileSync(file).toString("base64");
}
const archive = path.join(visual, "references");
const descriptions = fs.readFileSync(path.join(archive,"index.md"),"utf8");
const files = fs.readdirSync(path.join(archive,"images"));
for(const match of descriptions.matchAll(/^\| (\d+) \| (.+?) \| (.+?) \|$/gm)){
  const [,id,title,reading]=match;
  const file=files.find(name=>name.endsWith("__"+id+".webp"));
  const slug="arena-"+id;
  if(!file || images[slug])continue;
  sources.push({slug,title:title+" · "+reading,licence:"Internal board study",page:"https://www.are.na/block/"+id});
  images[slug]="data:image/webp;base64,"+fs.readFileSync(path.join(archive,"images",file)).toString("base64");
}
for(const name of ["crest","committee","manifesto","inspectorate","bulletin"]){
  const slug="ins-"+name;
  sources.push({slug,title:"INS · "+name,licence:"Internal identity study",page:"https://www.necronauts.org/"});
  images[slug]="data:image/gif;base64,"+fs.readFileSync(path.join(archive,"ins",name+".gif")).toString("base64");
}
const js = value => JSON.stringify(value).replace(/</g, "\\u003c");
const page = build()["atlas.html"]
  .replace('<script src="refs.js"></script>', () =>
    '<script src="../docs/refs.js"></script><script>window.boardSources=' + js(sources)
    + ';Object.assign(window.MOONLIGHT_REFS,' + js(images) + ');</script>')
  ;
fs.writeFileSync(path.join(research, "atlas.html"), page);
const atelier=build();
fs.writeFileSync(path.join(research,"signs.html"),atelier["signs.html"]);
fs.writeFileSync(path.join(research,"index.html"),atelier["index.html"].replace('src="refs.js"','src="../docs/refs.js"'));
console.log("NUOVE REF/atlas.html · " + sources.length + " board images + the atelier catalogue");
