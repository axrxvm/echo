import { applyGlow, clearGlow, updateEffects } from './effects.js';

let ripples = [];
const MAX_RIPPLES = 15;

class Ripple {
  constructor(x, y, energy, hue) {
    this.x = x;
    this.y = y;
    this.radius = 0;
    this.maxRadius = 150 + energy * 250;
    this.speed = 3 + energy * 5;
    this.hue = hue;
    this.life = 1.0;
    this.energy = energy;
  }

  update() {
    this.radius += this.speed;
    this.life = 1 - (this.radius / this.maxRadius);
    this.speed *= 0.96;
  }

  draw(ctx) {
    if(this.life <= 0) return;
    
    const alpha = this.life * (0.6 + this.energy * 0.4);
    
    // Ripple ring
    ctx.shadowBlur = 15 + this.energy * 20;
    ctx.shadowColor = `hsla(${this.hue}, 100%, 70%, ${alpha})`;
    
    ctx.strokeStyle = `hsla(${this.hue}, 90%, 65%, ${alpha})`;
    ctx.lineWidth = 2 + this.energy * 3;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.stroke();
    
    ctx.shadowBlur = 0;
  }

  isDead() {
    return this.radius >= this.maxRadius;
  }
}

export function render(ctx, freqData, timeData, time, engine){
  const w = ctx.canvas.clientWidth;
  const h = ctx.canvas.clientHeight;

  // Very subtle fade to show ripple trails
  ctx.fillStyle = 'rgba(5, 6, 10, 0.15)';
  ctx.fillRect(0, 0, w, h);

  // Draw reactive grid
  const gridSize = 40;
  const cols = Math.ceil(w / gridSize);
  const rows = Math.ceil(h / gridSize);

  if(engine && engine.beat) applyGlow(ctx);

  // Calculate grid displacement based on ripples
  for(let row = 0; row <= rows; row++){
    for(let col = 0; col <= cols; col++){
      const x = col * gridSize;
      const y = row * gridSize;
      
      // Base displacement from frequency
      const idx = Math.floor((col / cols) * freqData.length);
      const freq = freqData[idx] / 255;
      
      // Calculate ripple influence
      let rippleDisplacement = 0;
      let rippleHue = 200;
      
      ripples.forEach(ripple => {
        const dx = x - ripple.x;
        const dy = y - ripple.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const rippleDist = Math.abs(dist - ripple.radius);
        
        if(rippleDist < 30){
          const influence = (1 - rippleDist / 30) * ripple.life * ripple.energy;
          rippleDisplacement += influence * 15;
          rippleHue = ripple.hue;
        }
      });

      const totalDisplace = freq * 8 + rippleDisplacement;
      const brightness = Math.min(1, (freq + rippleDisplacement / 20));
      
      if(brightness > 0.1){
        const hue = rippleHue + (col / cols) * 60;
        const alpha = brightness * 0.6;
        
        ctx.fillStyle = `hsla(${hue}, 80%, 60%, ${alpha})`;
        ctx.shadowBlur = 5 + totalDisplace;
        ctx.shadowColor = `hsla(${hue}, 100%, 70%, ${alpha})`;
        
        ctx.beginPath();
        ctx.arc(x, y, 2 + totalDisplace * 0.3, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.shadowBlur = 0;
      } else {
        // Dim grid points
        ctx.fillStyle = 'rgba(100, 120, 150, 0.15)';
        ctx.beginPath();
        ctx.arc(x, y, 1, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Draw grid lines with ripple influence
  ctx.strokeStyle = 'rgba(100, 120, 150, 0.1)';
  ctx.lineWidth = 1;
  
  for(let row = 0; row <= rows; row++){
    ctx.beginPath();
    for(let col = 0; col <= cols; col++){
      const x = col * gridSize;
      const y = row * gridSize;
      if(col === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  
  for(let col = 0; col <= cols; col++){
    ctx.beginPath();
    for(let row = 0; row <= rows; row++){
      const x = col * gridSize;
      const y = row * gridSize;
      if(row === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Create ripples on beats
  const bands = 6;
  const bandSize = Math.floor(freqData.length / bands);
  
  for(let b = 0; b < bands; b++){
    let sum = 0;
    for(let i = b * bandSize; i < (b + 1) * bandSize && i < freqData.length; i++){
      sum += freqData[i] || 0;
    }
    const energy = sum / bandSize / 255;
    
    if(energy > 0.5 && ripples.length < MAX_RIPPLES && Math.random() < 0.08){
      const x = Math.random() * w;
      const y = Math.random() * h;
      const hue = (b / bands) * 360 + time * 0.05;
      ripples.push(new Ripple(x, y, energy, hue));
    }
  }

  // Update and draw ripples
  ripples = ripples.filter(ripple => {
    ripple.update();
    ripple.draw(ctx);
    return !ripple.isDead();
  });

  if(engine && engine.beat) clearGlow(ctx);
  updateEffects(ctx, time);
}
