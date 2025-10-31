import { applyGlow, clearGlow, createBurst, updateEffects } from './effects.js';

export function render(ctx, freqData, time, engine){
  const w = ctx.canvas.clientWidth;
  const h = ctx.canvas.clientHeight;
  const cx = w/2, cy = h/2;
  const base = Math.min(w,h) / 10;

  // split into bands and draw rings
  const bands = 6;
  const bandSize = Math.floor(freqData.length / bands) || 1;

  if(engine && engine.beat) applyGlow(ctx);

  for(let b=0;b<bands;b++){
    let sum = 0;
    const start = b * bandSize;
    const end = Math.min(freqData.length, start + bandSize);
    for(let i=start;i<end;i++) sum += freqData[i] || 0;
    const avg = sum / (end-start) / 255; // 0..1

    // use smoothed engine band if available
    const bandEnergy = (engine && engine.bands && engine.bands[b]) ? engine.bands[b] : avg;
    const radius = base * (1 + b*0.9) + bandEnergy * base * 6;
    const hue = Math.round(200 - (b / bands) * 160); // range 200..40
    const sat = 70;
    const light = Math.round(40 + avg * 40);

    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI*2);
    ctx.strokeStyle = `hsla(${hue}, ${sat}%, ${light}%, 0.9)`;
    ctx.lineWidth = 8 - b; // inner rings thicker
    ctx.stroke();

    // create particle bursts based on engine onsets
    if(engine && engine.onsets && engine.onsets[b]){
      // color as hsl string
      const colorStr = `hsla(${hue}, ${sat}%, ${light}%, 0.9)`;
      createBurst(cx + (Math.random()-0.5)*base, cy + (Math.random()-0.5)*base, colorStr, 6 + b*4);
    }
  }

  if(engine && engine.beat) clearGlow(ctx);

  // draw/update particles
  updateEffects(ctx, time);
}
