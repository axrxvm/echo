// Core engine: handles canvas, animation loop and exposes render callback
export class CoreEngine{
  constructor(canvas, analyser){
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.analyser = analyser;
    this.raf = null;
    this.running = false;
    this.renderCb = ()=>{};
    this.beat = false;
    this._resize();
    window.addEventListener('resize', ()=> this._resize());
    this._beatHistory = [];
    this._lastBeatTime = 0;
    // multi-band onset detector
    this.bands = [];
    this.onsets = [];
    this._bandHistory = [];
  }

  _resize(){
    const dpr = window.devicePixelRatio || 1;
    // set drawing buffer size but keep logical CSS size
    this.canvas.width = Math.floor(this.canvas.clientWidth * dpr);
    this.canvas.height = Math.floor(this.canvas.clientHeight * dpr);
    this.ctx.setTransform(dpr,0,0,dpr,0,0);
  }

  setRenderCallback(cb){ this.renderCb = cb }

  start(){
    if(this.running) return;
    this.running = true;
    const bufferLength = this.analyser.frequencyBinCount;
    const freqData = new Uint8Array(bufferLength);
    const timeData = new Uint8Array(this.analyser.fftSize);

    // prepare band arrays (e.g., 6 bands)
    const bandCount = 6;
    if(!this.bands || this.bands.length !== bandCount){
      this.bands = new Array(bandCount).fill(0);
      this.onsets = new Array(bandCount).fill(false);
      this._bandHistory = Array.from({length: bandCount}, ()=>[]);
    }

    const loop = (time)=>{
      this.analyser.getByteFrequencyData(freqData);
      this.analyser.getByteTimeDomainData(timeData);
      // simple beat detection: average low-frequency energy
      const lowCount = Math.floor(bufferLength * 0.1) || 1;
      let sum = 0;
      for(let i=0;i<lowCount;i++) sum += freqData[i] || 0;
      const avg = sum / lowCount;
      this._beatHistory.push(avg);
      if(this._beatHistory.length > 60) this._beatHistory.shift();
      const histAvg = this._beatHistory.reduce((a,b)=>a+b,0)/this._beatHistory.length;
      const isBeat = avg > histAvg * 1.6 && (time - this._lastBeatTime) > 150;
      if(isBeat){ this.beat = true; this._lastBeatTime = time; } else { this.beat = false; }

      // Multi-band energy and onset detection
      const bandSize = Math.floor(bufferLength / bandCount) || 1;
      for(let b=0;b<bandCount;b++){
        let s = 0;
        const start = b * bandSize;
        const end = Math.min(bufferLength, start + bandSize);
        for(let i=start;i<end;i++) s += freqData[i] || 0;
        let energy = (s / ((end-start) || 1)) / 255; // 0..1
        // smooth the band energy
        const prev = this.bands[b] || 0;
        energy = prev * 0.6 + energy * 0.4;
        this.bands[b] = energy;

        // history and onset detection
        const h = this._bandHistory[b];
        h.push(energy);
        if(h.length > 50) h.shift();
        const histAvgBand = h.reduce((a,c)=>a+c,0) / h.length || 0.0001;
        const onset = energy > histAvgBand * 1.8 && (time - (this._bandLastTime && this._bandLastTime[b] || 0) > 120);
        if(onset){ this.onsets[b] = true; this._bandLastTime = this._bandLastTime || []; this._bandLastTime[b] = time; } else { this.onsets[b] = false; }
      }

      this.ctx.clearRect(0,0,this.canvas.clientWidth,this.canvas.clientHeight);
      // render callback signature: (ctx, freqData, timeData, time)
      this.renderCb(this.ctx, freqData, timeData, time);
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  stop(){
    this.running = false;
    if(this.raf) cancelAnimationFrame(this.raf);
  }
}
