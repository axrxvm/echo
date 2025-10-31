import { applyGlow, clearGlow, updateEffects } from './effects.js';

export function render(ctx, freqData, timeData, time, engine){
  const w = ctx.canvas.clientWidth;
  const h = ctx.canvas.clientHeight;
  const cx = w/2, cy = h/2;

  // Create a radial spectrum analyzer
  const barCount = 128;
  const step = Math.floor(freqData.length / barCount) || 1;
  const maxRadius = Math.min(w, h) * 0.45;
  const minRadius = maxRadius * 0.15;

  if(engine && engine.beat) applyGlow(ctx);

  for(let i = 0; i < barCount; i++){
    const angle = (i / barCount) * Math.PI * 2;
    const v = freqData[i * step] / 255;
    const barLength = v * (maxRadius - minRadius);
    const startRadius = minRadius;
    const endRadius = startRadius + barLength;

    const hue = (i / barCount) * 360 + time * 0.05;
    const sat = 80 + v * 20;
    const light = 40 + v * 30;

    const x1 = cx + Math.cos(angle) * startRadius;
    const y1 = cy + Math.sin(angle) * startRadius;
    const x2 = cx + Math.cos(angle) * endRadius;
    const y2 = cy + Math.sin(angle) * endRadius;

    const gradient = ctx.createLinearGradient(x1, y1, x2, y2);
    gradient.addColorStop(0, `hsla(${hue}, ${sat}%, ${light}%, 0.8)`);
    gradient.addColorStop(1, `hsla(${hue + 30}, ${sat}%, ${light + 20}%, 1)`);

    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = gradient;
    ctx.lineWidth = Math.max(2, (w / barCount) * 1.5);
    ctx.stroke();
  }

  if(engine && engine.beat) clearGlow(ctx);
  updateEffects(ctx, time);
}
