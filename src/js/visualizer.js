import { CoreEngine } from '../engine/core.js';
import * as Bars from '../engine/visual-bars.js';
import * as Wave from '../engine/visual-wave.js';
import * as Spectrum from '../engine/visual-spectrum.js';
import * as Aurora from '../engine/visual-aurora.js';
import * as GlassLine from '../engine/visual-glass-line.js';
import * as DotMatrix from '../engine/visual-dot-matrix.js';
import * as Shockwave from '../engine/visual-shockwave.js';

export function createVisualizer(canvas, analyser){
  const engine = new CoreEngine(canvas, analyser);
  let mode = 'bars';
  function _applyMode(m){
    mode = m;
    engine.setRenderCallback((ctx, freqData, timeData, time)=>{
      switch(mode){
        case 'bars': return Bars.render(ctx, freqData, timeData, time, engine);
        case 'wave': return Wave.render(ctx, freqData, timeData, time, engine);
        case 'spectrum': return Spectrum.render(ctx, freqData, timeData, time, engine);
        case 'aurora': return Aurora.render(ctx, freqData, timeData, time, engine);
        case 'glassline': return GlassLine.render(ctx, freqData, timeData, time, engine);
        case 'dotmatrix': return DotMatrix.render(ctx, freqData, timeData, time, engine);
        case 'shockwave': return Shockwave.render(ctx, freqData, timeData, time, engine);
        default: return Bars.render(ctx, freqData, timeData, time, engine);
      }
    });
  }

  _applyMode(mode);

  return {
    start: ()=> engine.start(),
    stop: ()=> engine.stop(),
    setMode: _applyMode,
    _engine: engine
  };
}
