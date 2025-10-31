import { applyGlow, clearGlow, updateEffects } from './effects.js';

export function render(ctx, freqData, timeData, time, engine){
  const w = ctx.canvas.clientWidth;
  const h = ctx.canvas.clientHeight;
  
  const maxBars = Math.min(120, freqData.length);
  const step = Math.floor(freqData.length / maxBars) || 1;
  const barCount = Math.floor(freqData.length / step);
  const barW = w / barCount;

  // Smooth easing buffer
  if(!render._smooth) render._smooth = new Float32Array(barCount);
  if(!render._velocity) render._velocity = new Float32Array(barCount);

  if(engine && engine.beat) applyGlow(ctx);

  for(let i = 0; i < barCount; i++){
    const raw = freqData[i * step] / 255;
    
    // Physics-based smooth easing with velocity
    const diff = raw - render._smooth[i];
    render._velocity[i] = render._velocity[i] * 0.85 + diff * 0.15;
    render._smooth[i] += render._velocity[i];
    
    const v = Math.max(0, Math.min(1, render._smooth[i]));
    const barH = Math.pow(v, 0.9) * h * 0.85;
    
    const hue = (i / barCount) * 280 + time * 0.02;
    const sat = 85;
    const light = 50 + v * 25;

    // Thin neon bar with glow
    const x = i * barW + barW / 2;
    
    // Glass/transparent gradient
    const gradient = ctx.createLinearGradient(x, h - barH, x, h);
    gradient.addColorStop(0, `hsla(${hue}, ${sat}%, ${light + 20}%, 0.9)`);
    gradient.addColorStop(0.5, `hsla(${hue}, ${sat}%, ${light}%, 0.6)`);
    gradient.addColorStop(1, `hsla(${hue}, ${sat}%, ${light - 10}%, 0.3)`);

    // Outer glow
    ctx.shadowBlur = 15 + v * 10;
    ctx.shadowColor = `hsla(${hue}, 100%, 70%, 0.8)`;
    
    ctx.strokeStyle = gradient;
    ctx.lineWidth = Math.max(1.5, barW * 0.3);
    ctx.lineCap = 'round';
    
    ctx.beginPath();
    ctx.moveTo(x, h);
    ctx.lineTo(x, h - barH);
    ctx.stroke();

    // Inner bright line
    ctx.shadowBlur = 5;
    ctx.strokeStyle = `hsla(${hue}, 100%, 80%, 0.9)`;
    ctx.lineWidth = 1;
    ctx.stroke();
    
    ctx.shadowBlur = 0;
  }

  if(engine && engine.beat) clearGlow(ctx);
  updateEffects(ctx, time);
}
