/* A sheet is issued by a local office, collected into a run, or kept as
 * a counterfoil. The registration strip is shared across the three forms. */
const {say}=require("./_bank.js");
const {INK}=require("./_core.js");
function edition(s,w,h){
  const kinds={notice:["N","PUBLIC NOTICE"],bulletin:["B","MEMBERS’ BULLETIN"],counterfoil:["R","EXCHANGE RECORD"]};
  const kind=kinds[s.edition];
  if(!kind)return "";
  const receipt=s.edition==="counterfoil",black=INK.toner,accent=receipt?black:INK.red;
  const text=(x,y,value,size=18,weight=550,color=black)=>say(x,y,value,{size,weight,color});
  const rect=(x,y,width,height,fill)=>'<rect x="'+x+'" y="'+y+'" width="'+width+'" height="'+height+'" fill="'+fill+'"/>';
  const line=(y,dashed=false)=>'<path d="M24 '+y+'H616" fill="none" stroke="'+black+'" stroke-width="2"'+(dashed?' stroke-dasharray="7 6"':'')+'/>';
  const fit=(x,y,value,max,space,weight,color)=>text(x,y,value,Math.min(max,space/Math.max(1,Array.from(value).length*.65)),weight,color);
  const number=String(s.editionNo||"01"),office=s.office||"Berlin";
  const code=kind[0]+" / "+number;
  // The two notches repeat the cut of the one-hour slip on every issue.
  const ticket='<path fill="'+black+'" d="M24 22h104v11q-9 6 0 12v11H24V45q9-6 0-12Z"/>';
  const band=ticket+text(33,46,"M / T / E",19,800,INK.moon)+
    fit(142,46,"MOONLIGHT TIME EXCHANGE",20,313,750)+fit(476,46,office.toUpperCase(),18,138,700)+line(69);
  let body=band+text(24,96,kind[1],16,750)+fit(491,96,code,17,121,700,accent);
  if(s.edition==="notice"){
    body+=text(21,190,"One hour",97,800)+text(21,284,"on offer.",97,800,accent)+line(302)
      +text(24,615,"SERVICE OFFERED",15,750)+fit(24,667,s.service,45,590,700)
      +line(694,true)+text(24,725,"REPLY TO THE OFFER",16,750)+text(24,772,"Name",19)
      +rect(92,775,224,1,black)+text(342,772,"Contact",19)+rect(426,775,186,1,black);
  }else if(s.edition==="bulletin"){
    body+=rect(24,113,592,109,black)+text(30,198,"Night Shift",92,800,INK.moon)+rect(548,113,68,109,accent)+text(557,198,"/",78,800,INK.moon)
      +text(26,252,"A CIRCULAR FOR THE EXCHANGE OF TIME",17,750,accent)
      +text(24,604,"MEMBER REQUEST",15,750,accent)+fit(24,655,s.service,42,588,700)
      +line(682,true)+text(24,712,"FOR THE NEXT ISSUE",15,750)
      +text(24,748,"What could you offer someone here?",23)+rect(24,785,592,1,black);
  }else{
    body+=text(21,171,"Member copy",76,800)+line(195)
      +text(24,230,"TIME CREDIT",16,750)+text(441,232,"1 HOUR",30,800)
      +line(564)+text(24,596,"WORK RECOGNISED",16,750)+fit(24,637,s.service,35,587,700)
      +text(24,690,"Given by",19)+rect(120,693,496,1,black)+text(24,741,"Received by",19)+rect(156,744,460,1,black);
  }
  body+=line(808)+fit(24,837,office.toUpperCase()+" EXCHANGE DESK",15,356,700)
    +say(616,837,receipt?"NON-TRANSFERABLE":"MEMBER CIRCULATION",{size:14,weight:700,color:accent,anchor:"end"});
  return '<svg width="'+w+'" height="'+h+'" viewBox="0 0 640 860" preserveAspectRatio="none">'+body+'</svg>';
}
module.exports={edition};
