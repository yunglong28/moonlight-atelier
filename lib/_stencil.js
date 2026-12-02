/* Two stencil plates cut from the same exposure. The lighter plate carries
 * the midtones and can slip independently of the shadow plate. */
const { trace } = require("./_trace.js");

function stencil(luma, w, h, threshold, slip, ink, accent) {
  function cut(level) {
    return trace((x, y) => luma[Math.min(h-1, Math.floor(y))*w + Math.min(w-1, Math.floor(x))] - level + 0.01,
      {w, h, step: 1});
  }
  const mid = Math.min(249, threshold + (255-threshold)*0.46);
  return '<g fill-rule="evenodd"><path fill="'+accent+'" transform="translate('+slip+' 0)" d="'+cut(mid)+'"/>'
    + '<path fill="'+ink+'" d="'+cut(threshold)+'"/></g>';
}
module.exports = { stencil };
