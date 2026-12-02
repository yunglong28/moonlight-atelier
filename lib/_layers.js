/* The selected fragment uses the existing sheet controls. The others keep
 * their own placement and press settings, in drawing order. */
const keys = ["atlasPatch","px","py","size","imgProcess","cutLevel","cutSlip","cutInk","ink",
  "imgInvert","imgGamma","imgSoft","imgLo","imgHi","imgMin","pitch","angle","dspread","grain",
  "gclean","pseed","plate2","p2ink","p2dx","p2dy","p2grow","p2from","turnDegrees","mirrorX","atlasMask"];
function atlasParts(s) {
  if (!s.atlasPatch) return [];
  const active = {};
  for (const key of keys) if (s[key] !== undefined) active[key] = s[key];
  const parts = (s.otherParts || []).slice();
  parts.splice(s.partIndex || 0, 0, active);
  return parts;
}
function selectPart(s, parts, index, defaults) {
  if (!parts[index]) return;
  for (const key of keys) {
    if (key in defaults) s[key] = defaults[key];
    else delete s[key];
  }
  Object.assign(s, parts[index]);
  s.imgName=s.atlasPatch.source+".png";
  s.partIndex=index;
  s.otherParts=parts.filter((_,i)=>i!==index);
}
module.exports={atlasParts,selectPart};
