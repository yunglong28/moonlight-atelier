/* draws the image layer off the page: wordmark/9-atelier.js */
importScripts("engine.js");
var IMG = {};
onmessage = function (e) {
  var d = e.data;
  if (d.img) IMG[d.key] = d.img;
  var t = Date.now();
  try { postMessage({ id: d.id, body: MOONLIGHT.fromState(d.st, IMG[d.key]).body, ms: Date.now() - t }); }
  catch (err) { postMessage({ id: d.id, error: String((err && err.message) || err) }); }
};
