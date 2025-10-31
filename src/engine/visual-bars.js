import { applyGlow, clearGlow } from './effects.js';
import { updateEffects } from './effects.js';

export function render(ctx, freqData, timeData, time, engine){
  const w = ctx.canvas.clientWidth;
  const h = ctx.canvas.clientHeight;
  // use many bars (one per frequency bin or subsampled) but cap for performance
  const maxBars = Math.min(160, freqData.length);
  const step = Math.floor(freqData.length / maxBars) || 1;
  const barCount = Math.floor(freqData.length / step);
  const barW = w / barCount;

  // simple smoothing buffer
  if(!render._smooth) render._smooth = new Float32Array(barCount);

  if(engine && engine.beat) applyGlow(ctx);
  for(let i=0;i<barCount;i++){
    const raw = freqData[i*step] / 255;
    // smoothing
    render._smooth[i] = render._smooth[i] * 0.7 + raw * 0.3;
    const v = render._smooth[i];
    // slight per-bar offset using timeData to create movement
    const tIdx = Math.floor((i/ barCount) * timeData.length);
    const wobble = (timeData[tIdx] - 128) / 512;
    const barH = Math.pow(v, 1.2) * h; // emphasize stronger lows
    const hue = Math.round((i/barCount) * 300); // spectrum hue
    const sat = 70;
    const light = Math.min(60, 30 + v*40);
    ctx.fillStyle = `hsl(${hue}, ${sat}%, ${light}%)`;
    ctx.fillRect(i*barW, h-barH + wobble*30, Math.max(1, barW*0.85), barH);
  }
  if(engine && engine.beat) clearGlow(ctx);
  // update particles
  updateEffects(ctx, time);
}
