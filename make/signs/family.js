const patches = require("./patches.json");
const { buildPlate } = require("../../lib/_studio.js");
const { selectPart } = require("../../lib/_layers.js");
const { DEFAULTS } = require("../../lib/_studio.js");

function part(id,x,y,size,options={}) {
  return {atlasPatch:patches[id],px:x,py:y,size,imgProcess:"stencil",
    cutLevel:115,cutSlip:0,cutInk:"red",ink:"toner",...options};
}
const masked=Buffer.alloc(patches["ink-stamp"].w*patches["ink-stamp"].h);
masked.fill(1,Math.floor(.77*patches["ink-stamp"].h)*patches["ink-stamp"].w);
const layouts = {
  offer:[part("open-palm",45,162,537),part("hour-slip",232,186,208,{turnDegrees:-12}),
    part("transfer-arrow",392,82,158,{turnDegrees:43,ink:"red"})],
  receive:[part("open-palm",50,162,537,{mirrorX:true}),part("hour-slip",216,184,208,{turnDegrees:8}),
    part("transfer-arrow",218,33,157,{turnDegrees:180,ink:"red"})],
  register:[part("hour-slip",123,304,395),part("ink-stamp",35,-60,570,
    {atlasMask:masked.toString("base64"),cutInk:"toner"})]
};
const labels={offer:"Offer an hour",receive:"Receive help",register:"Record an exchange"};
const examples={...labels,notice:"Public notice",bulletin:"Night Shift, issue 01",counterfoil:"Member counterfoil"};
const forms={
  notice:{sign:"offer",service:"Help with an exhibition install",scale:.49,x:205,y:433},
  bulletin:{sign:"receive",service:"A second pair of hands for load-out",scale:.61,x:200,y:327},
  counterfoil:{sign:"register",service:"Translation of wall labels",scale:.47,x:154,y:261}
};
function stateFor(id) {
  const state={name:id,sym:"image",bg:"moon",ink:"toner",imgRef:"",trimMarks:false,fInk:"none"};
  const form=forms[id];
  let parts=layouts[id];
  if(form){
    Object.assign(state,{format: id==="counterfoil"?"ticket":"affiche",edition:id,office:"Berlin",editionNo:"01",service:form.service});
    parts=layouts[form.sign].map(p=>({...p,px:form.x+form.scale*p.px,py:form.y+form.scale*p.py,
      size:form.scale*p.size,...(id==="counterfoil"?{cutInk:"toner",ink:p.atlasPatch.source==="cut-hour-slip"?"moon":"toner"}:{})}));
  }
  selectPart(state,parts,parts.length-1,DEFAULTS);
  return state;
}
function proof(identity) {
  function card(id) {
    const isDocument=Boolean(forms[id]);
    const art=buildPlate(stateFor(id)).svg;
    const small=size=>'<figure>'+art.replace('<svg ', '<svg style="width:'+size+'px;height:'+size+'px" ')+
      '<figcaption>'+size+' px</figcaption></figure>';
    return `<article><h3>${examples[id]}</h3><div class="sample">${art}</div>
      <footer>${isDocument?"":small(24)+small(48)}<a href="index.html#sign=${id}">${isDocument?"Edit document":"Edit layers"} ↗</a></footer></article>`;
  }
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Signs · Moonlight Atelier</title><style>
*{box-sizing:border-box}body{margin:0;background:#ece8dd;color:#16151a;font:15px/1.4 Archivo,"Helvetica Neue",Arial,sans-serif}
main{max-width:1520px;margin:auto;padding:28px clamp(16px,4vw,60px) 48px}
h1,h2{margin:12px 0 18px;font-size:clamp(34px,4vw,58px);letter-spacing:-.055em;line-height:1}
h2{margin-top:48px}h3{margin:0;padding:10px 0;font-size:18px;letter-spacing:-.025em}
.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(16px,2.4vw,40px)}
article{border-top:2px solid;display:flex;flex-direction:column;min-width:0}
.sample{display:grid;place-items:center;aspect-ratio:1;background:#e4e0d7}
.sample svg{display:block;width:94%;height:94%}.documents .sample{aspect-ratio:3/4}.documents .sample svg{width:90%;height:91%;object-fit:contain}
footer{display:flex;align-items:center;gap:14px;min-height:66px;border-bottom:1px solid #aaa59b}
figure{display:flex;align-items:center;gap:4px;margin:0}figcaption{font-size:11px;color:#55514c;white-space:nowrap}
footer a{color:inherit;margin-left:auto;text-underline-offset:3px}a:focus-visible{outline:2px solid #e0261d;outline-offset:3px}
@media(max-width:760px){.grid{grid-template-columns:repeat(auto-fit,minmax(min(240px,100%),1fr))}}
@media print{@page{size:80mm 200mm;margin:4mm}.ml-bar,footer a{display:none!important}body{background:white}main{padding:0}.grid{display:block}article{break-inside:avoid}
h1,h2{font-size:18px}.sample{height:28mm;aspect-ratio:auto}.documents article{break-before:page}.documents .sample{height:auto;aspect-ratio:auto}.documents .sample svg{width:100%;height:auto}footer{min-height:12mm}}
${identity}
</style><header class="ml-bar"><strong class="ml-brand">MOONLIGHT ATELIER</strong><nav aria-label="Workspace"><a href="index.html">Atelier</a><a href="atlas.html">Atlas</a><span aria-current="page">Signs</span></nav></header>
<main><h1>Exchange signs</h1><section class="grid">${Object.keys(layouts).map(card).join("")}</section>
<h2>Issued matter</h2><section class="grid documents">${Object.keys(forms).map(card).join("")}</section></main></html>`;
}
module.exports={stateFor,proof,examples};
