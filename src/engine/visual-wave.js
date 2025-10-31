import { applyGlow, clearGlow, updateEffects } from './effects.js';

export function render(ctx, freqData, timeData, time, engine){
  const w = ctx.canvas.clientWidth;
  const h = ctx.canvas.clientHeight;
  const mid = h/2;

  const len = timeData.length;
  const step = Math.max(1, Math.floor(len / w));

  // gradient stroke
  const grad = ctx.createLinearGradient(0,0,w,0);
  grad.addColorStop(0, 'rgba(80,160,255,0.9)');
  grad.addColorStop(0.5, 'rgba(255,220,120,0.9)');
  grad.addColorStop(1, 'rgba(200,120,255,0.9)');

  ctx.lineWidth = 2.5;
  ctx.strokeStyle = grad;
  ctx.fillStyle = 'rgba(20,30,40,0.12)';

  ctx.beginPath();
  let first = true;
  for(let x=0, i=0; x<w && i < len; x++, i += step){
    const v = timeData[i] / 128; // around 1
    const y = mid + (v - 1) * mid * 0.9;
    if(first){ ctx.moveTo(x,y); first = false; } else ctx.lineTo(x,y);
  }

  // stroke and fill area under curve
  ctx.stroke();
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  // subtle fill, stronger on beat
  if(engine && engine.beat){ applyGlow(ctx); ctx.fillStyle = 'rgba(80,160,255,0.14)'; }
  ctx.fill();
  if(engine && engine.beat) clearGlow(ctx);
  updateEffects(ctx, time);
}
