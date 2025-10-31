// Extra visual effects: particles, glow, gradients (stubs)
export function applyGlow(ctx){
  // stub: set shadow for glow
  ctx.shadowColor = 'rgba(100,160,255,0.6)';
  ctx.shadowBlur = 20;
}

export function clearGlow(ctx){
  ctx.shadowBlur = 0; ctx.shadowColor = 'transparent';
}

// Lightweight particle manager
const particles = [];

export function createBurst(x, y, color = '255,255,255', count = 24){
  for(let i=0;i<count;i++){
    particles.push({
      x, y,
      vx: (Math.random()-0.5) * 8,
      vy: (Math.random()-0.5) * 8 - 1,
      life: 600 + Math.random()*600,
      born: performance.now(),
      size: 2 + Math.random()*4,
      colorStr: color
    });
  }
}

export function updateEffects(ctx, time){
  const now = performance.now();
  for(let i=particles.length-1;i>=0;i--){
    const p = particles[i];
    const age = now - p.born;
    if(age > p.life){ particles.splice(i,1); continue; }
    // integrate
    p.vy += 0.08; // gravity
    p.x += p.vx;
    p.y += p.vy;
  const t = 1 - (age / p.life);
  ctx.save();
  ctx.globalAlpha = Math.max(0.02, t);
  // use provided color string directly (e.g. '#fff' or 'rgba(...)' or 'hsl(...)')
  ctx.fillStyle = p.colorStr || 'white';
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.size * t, 0, Math.PI*2);
  ctx.fill();
  ctx.restore();
  }
}
