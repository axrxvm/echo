import { applyGlow, clearGlow, updateEffects } from './effects.js';

export function render(ctx, freqData, timeData, time, engine){
  const w = ctx.canvas.clientWidth;
  const h = ctx.canvas.clientHeight;
  
  const cols = 60;
  const rows = 30;
  const cellW = w / cols;
  const cellH = h / rows;

  // Animation phase
  const phase = time * 0.001;

  if(engine && engine.beat) applyGlow(ctx);

  for(let row = 0; row < rows; row++){
    for(let col = 0; col < cols; col++){
      const x = col * cellW + cellW / 2;
      const y = row * cellH + cellH / 2;
      
      // Map to frequency data
      const idx = Math.floor((col / cols) * freqData.length);
      const rawV = freqData[idx] / 255;
      
      // Height mapping
      const heightProgress = 1 - (row / rows);
      const threshold = Math.pow(rawV, 0.7);
      
      // Animated wave effect
      const wave = Math.sin(col * 0.2 + row * 0.15 + phase) * 0.5 + 0.5;
      const isActive = heightProgress < threshold;
      
      if(isActive){
        const intensity = 1 - Math.abs(heightProgress - threshold) / threshold;
        const size = (cellW * 0.25) + (intensity * cellW * 0.35) + (wave * 2);
        
        const hue = (col / cols) * 360 + time * 0.03;
        const sat = 80 + intensity * 20;
        const light = 50 + intensity * 30;
        const alpha = 0.6 + intensity * 0.4;

        // Glow
        ctx.shadowBlur = 8 + intensity * 12;
        ctx.shadowColor = `hsla(${hue}, 100%, 70%, ${alpha})`;
        
        // Draw dot
        ctx.fillStyle = `hsla(${hue}, ${sat}%, ${light}%, ${alpha})`;
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();

        // Inner bright core
        ctx.shadowBlur = 3;
        ctx.fillStyle = `hsla(${hue}, 100%, 85%, ${alpha})`;
        ctx.beginPath();
        ctx.arc(x, y, size * 0.4, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.shadowBlur = 0;
      } else {
        // Dim inactive dots
        ctx.fillStyle = `hsla(200, 20%, 30%, ${0.1 + wave * 0.05})`;
        ctx.beginPath();
        ctx.arc(x, y, cellW * 0.1, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  if(engine && engine.beat) clearGlow(ctx);
  updateEffects(ctx, time);
}
