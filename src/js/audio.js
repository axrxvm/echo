// Basic Web Audio setup and analyser
export async function createAudioContext(){
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  return new AudioContext();
}

export async function createAudioEngine(){
  const ctx = await createAudioContext();
  const analyser = ctx.createAnalyser();
  analyser.fftSize = 2048;

  const gain = ctx.createGain();
  gain.connect(analyser);
  analyser.connect(ctx.destination);

  let sourceNode = null;
  let audioEl = null;
  let mediaStream = null;

  // Use an HTMLAudioElement so we can record output and control currentTime
  function _ensureAudioElement(){
    if(!audioEl){
      audioEl = new Audio();
      audioEl.crossOrigin = 'anonymous';
      const elSource = ctx.createMediaElementSource(audioEl);
      elSource.connect(gain);
      sourceNode = elSource;
    }
  }

  async function loadFile(file){
    _ensureAudioElement();
    const url = URL.createObjectURL(file);
    audioEl.src = url;
    await audioEl.play();
  }

  function setVolume(v){
    gain.gain.value = v;
  }

  async function play(){
    if(ctx.state === 'suspended') await ctx.resume();
    if(audioEl) await audioEl.play();
  }
  async function pause(){
    if(audioEl) audioEl.pause();
    if(ctx.state === 'running') await ctx.suspend();
  }

  function seekTo(percent){
    if(!audioEl || !audioEl.duration) return;
    audioEl.currentTime = audioEl.duration * percent;
  }

  function getCurrentTime(){ return audioEl ? audioEl.currentTime : 0 }
  function getDuration(){ return audioEl ? audioEl.duration || 0 : 0 }

  async function startMic(){
    if(mediaStream) return;
    mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const micSource = ctx.createMediaStreamSource(mediaStream);
    micSource.connect(gain);
  }

  function stopMic(){
    if(!mediaStream) return;
    mediaStream.getTracks().forEach(t=>t.stop());
    mediaStream = null;
  }

  return { ctx, analyser, loadFile, play, pause, setVolume, seekTo, getCurrentTime, getDuration, startMic, stopMic, audioEl };
}

export { createAudioEngine as default };
