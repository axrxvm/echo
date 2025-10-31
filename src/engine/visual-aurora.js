import { applyGlow, clearGlow, updateEffects } from './effects.js';

export function render(ctx, freqData, timeData, time, engine){
  const w = ctx.canvas.clientWidth;
  const h = ctx.canvas.clientHeight;

  // Gentle fade for aurora effect
  ctx.fillStyle = 'rgba(5, 6, 10, 0.08)';
  ctx.fillRect(0, 0, w, h);

  const waves = 4;
  const points = 100;

  if(engine && engine.beat) applyGlow(ctx);

  for(let wave = 0; wave < waves; wave++){
    const yBase = (wave / waves) * h;
    const amplitude = 60 + wave * 20;
    const frequency = 0.01 + wave * 0.002;
    const timeOffset = time * 0.0003 * (wave + 1);

    ctx.beginPath();
    let firstPoint = true;

    for(let i = 0; i <= points; i++){
      const x = (i / points) * w;
      const idx = Math.floor((i / points) * freqData.length);
      const v = freqData[idx] / 255;
      
      const y = yBase + 
                Math.sin(x * frequency + timeOffset) * amplitude * (0.5 + v) +
                Math.sin(x * frequency * 2 - timeOffset * 0.7) * amplitude * 0.3 * v;
      
      if(firstPoint){
        ctx.moveTo(x, y);
        firstPoint = false;
      } else {
        ctx.lineTo(x, y);
      }
    }

    // Complete the shape to fill
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();

    const gradient = ctx.createLinearGradient(0, yBase - amplitude, 0, yBase + amplitude);
    const hue1 = 180 + wave * 40 + time * 0.02;
    const hue2 = 280 + wave * 20 + time * 0.02;
    gradient.addColorStop(0, `hsla(${hue1}, 70%, 50%, 0.15)`);
    gradient.addColorStop(0.5, `hsla(${hue2}, 80%, 60%, 0.25)`);
    gradient.addColorStop(1, `hsla(${hue1}, 70%, 50%, 0.1)`);

    ctx.fillStyle = gradient;
    ctx.fill();

    // Stroke for definition
    ctx.strokeStyle = `hsla(${hue2}, 90%, 70%, 0.4)`;
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  if(engine && engine.beat) clearGlow(ctx);
  updateEffects(ctx, time);
}
