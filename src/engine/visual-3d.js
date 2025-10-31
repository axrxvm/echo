// Minimal 3D visual placeholder. For full 3D visuals, include Three.js and
// implement a renderer there. This file provides a fallback static render.
export function render(ctx, freqData, time){
  // draw a pseudo-3D rotating bar
  const w = ctx.canvas.clientWidth; const h = ctx.canvas.clientHeight;
  ctx.save();
  ctx.translate(w/2, h/2);
  const avg = freqData.reduce((a,b)=>a+b,0)/freqData.length/255;
  ctx.rotate(time * 0.0005);
  ctx.fillStyle = `rgba(120,160,255,0.8)`;
  ctx.fillRect(-50, -50, 100, 100 * (0.5 + avg));
  ctx.restore();
}
