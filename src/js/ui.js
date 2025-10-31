// UI: buttons, file upload, control wiring
export function setupUI({ audioEngine, visualizer }){
  const fileInput = document.getElementById('fileInput');
  const playPauseBtn = document.getElementById('playPauseBtn');
  const micToggle = document.getElementById('micToggle');
  const fullscreenBtn = document.getElementById('fullscreenBtn');
  const volume = document.getElementById('volume');
  const seek = document.getElementById('seek');
  const themeSelect = document.getElementById('themeSelect');
  const recordBtn = document.getElementById('recordBtn');
  const visualMode = document.getElementById('visualMode');
  const savePreset = document.getElementById('savePreset');
  const loadPreset = document.getElementById('loadPreset');
  const volumeValue = document.getElementById('volumeValue');
  const seekValue = document.getElementById('seekValue');
  const nowPlaying = document.getElementById('nowPlaying');
  let recorder = null;
  let recording = false;
  const menuBtn = document.getElementById('menuBtn');
  const controlPanel = document.getElementById('controlPanel');

  // Update play/pause button state
  function updatePlayPauseButton(isPlaying) {
    const playIcon = playPauseBtn.querySelector('.play-icon');
    const pauseIcon = playPauseBtn.querySelector('.pause-icon');
    
    if (isPlaying) {
      playIcon.style.display = 'none';
      pauseIcon.style.display = 'block';
      playPauseBtn.setAttribute('title', 'Pause');
      playPauseBtn.setAttribute('data-state', 'playing');
    } else {
      playIcon.style.display = 'block';
      pauseIcon.style.display = 'none';
      playPauseBtn.setAttribute('title', 'Play');
      playPauseBtn.setAttribute('data-state', 'paused');
    }
  }

  fileInput.addEventListener('change', async (e)=>{
    const file = e.target.files && e.target.files[0];
    if(!file) return;
    
    // Update now playing info
    if(nowPlaying) {
      const trackTitle = nowPlaying.querySelector('.track-title');
      const trackArtist = nowPlaying.querySelector('.track-artist');
      if(trackTitle) trackTitle.textContent = file.name;
      if(trackArtist) trackArtist.textContent = 'Local File';
      nowPlaying.classList.add('active');
    }
    
    await audioEngine.loadFile(file);
    await audioEngine.play();
    updatePlayPauseButton(true);
  });

  playPauseBtn.addEventListener('click', async () => {
    const isPlaying = playPauseBtn.getAttribute('data-state') === 'playing';
    if (isPlaying) {
      await audioEngine.pause();
      updatePlayPauseButton(false);
    } else {
      await audioEngine.play();
      updatePlayPauseButton(true);
    }
  });

  visualMode.addEventListener('change', ()=>{
    visualizer.setMode(visualMode.value);
  });

  volume.addEventListener('input', ()=>{
    const vol = parseFloat(volume.value);
    audioEngine.setVolume(vol);
    if(volumeValue) volumeValue.textContent = Math.round(vol * 100) + '%';
  });

  // Seek UI: update audio position when user drags
  seek.addEventListener('input', ()=>{
    const pct = parseFloat(seek.value) / 100;
    audioEngine.seekTo(pct);
  });

  // Format time in MM:SS
  function formatTime(seconds) {
    if(!seconds || !isFinite(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return mins + ':' + (secs < 10 ? '0' : '') + secs;
  }

  // update seek bar periodically
  function updateSeek(){
    const dur = audioEngine.getDuration();
    if(dur){
      const cur = audioEngine.getCurrentTime();
      seek.value = Math.floor((cur/dur)*100);
      if(seekValue) seekValue.textContent = formatTime(cur) + ' / ' + formatTime(dur);
    }
    requestAnimationFrame(updateSeek);
  }
  updateSeek();

  micToggle.addEventListener('click', async ()=>{
    if(micToggle.classList.contains('on')){
      audioEngine.stopMic(); micToggle.classList.remove('on');
    } else { await audioEngine.startMic(); micToggle.classList.add('on'); }
  });

  fullscreenBtn.addEventListener('click', ()=>{
    const el = document.documentElement;
    if(!document.fullscreenElement) el.requestFullscreen(); else document.exitFullscreen();
  });

  themeSelect.addEventListener('change', ()=>{
    const theme = themeSelect.value;
    document.body.dataset.theme = theme;
    updateThemeButtons(theme);
  });

  // Theme button selectors
  const themeButtons = document.querySelectorAll('.theme-btn');
  
  function updateThemeButtons(activeTheme) {
    themeButtons.forEach(btn => {
      if(btn.dataset.theme === activeTheme) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });
  }
  
  themeButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const theme = btn.dataset.theme;
      document.body.dataset.theme = theme;
      themeSelect.value = theme;
      updateThemeButtons(theme);
    });
  });

  // Preset save/load
  function getPreset(){
    return {
      visualMode: visualMode.value,
      theme: themeSelect.value,
      volume: volume.value
    };
  }

  function applyPreset(p){
    if(!p) return;
    if(p.visualMode) { visualMode.value = p.visualMode; visualizer.setMode(p.visualMode); }
    if(p.theme) { themeSelect.value = p.theme; document.body.dataset.theme = p.theme; }
    if(p.volume) { volume.value = p.volume; audioEngine.setVolume(parseFloat(p.volume)); }
  }

  savePreset.addEventListener('click', ()=>{
    const p = getPreset();
    localStorage.setItem('echo:preset', JSON.stringify(p));
    const originalHTML = savePreset.innerHTML;
    savePreset.innerHTML = '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9 L7 13 L15 5"/></svg>Saved';
    setTimeout(()=> savePreset.innerHTML = originalHTML, 1200);
  });

  loadPreset.addEventListener('click', ()=>{
    const raw = localStorage.getItem('echo:preset');
    if(!raw) return;
    const p = JSON.parse(raw);
    applyPreset(p);
    const originalHTML = loadPreset.innerHTML;
    loadPreset.innerHTML = '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9 L7 13 L15 5"/></svg>Loaded';
    setTimeout(()=> loadPreset.innerHTML = originalHTML, 1200);
  });

  recordBtn.addEventListener('click', async ()=>{
    if(recording){
      recorder.stop();
      recording = false;
      recordBtn.innerHTML = '<svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor"><circle cx="9" cy="9" r="6"/></svg>Record';
      return;
    }

    // prepare a combined stream: canvas + audio output
    const canvas = document.getElementById('visualizerCanvas');
    const canvasStream = canvas.captureStream(30);
    // create destination for audio from AudioContext
  const dest = audioEngine.ctx.createMediaStreamDestination();
  // connect analyser output into the recording destination
  audioEngine.analyser.connect(dest);
  const combined = new MediaStream([...canvasStream.getVideoTracks(), ...dest.stream.getAudioTracks()]);

    recorder = new MediaRecorder(combined, { mimeType: 'video/webm' });
    const chunks = [];
    recorder.ondataavailable = e=> chunks.push(e.data);
    recorder.onstop = ()=>{
      const blob = new Blob(chunks, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = 'visualization.webm';
      a.click();
    };
    recorder.start(); recording = true; 
    recordBtn.innerHTML = '<svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor"><rect x="5" y="5" width="8" height="8" rx="1"/></svg>Stop';
  });

  // Menu toggle for mobile
  if(menuBtn && controlPanel){
    const panelClose = document.getElementById('panelClose');

    function openPanel(){
      controlPanel.classList.add('open');
      controlPanel.setAttribute('aria-hidden','false');
      // focus first focusable element in panel
      const focusable = controlPanel.querySelector('button, [href], input, select, textarea');
      if(focusable) focusable.focus();
    }
    function closePanel(){
      // Blur any focused element inside the panel before hiding
      if(controlPanel.contains(document.activeElement)){
        document.activeElement.blur();
      }
      controlPanel.classList.remove('open');
      controlPanel.setAttribute('aria-hidden','true');
      menuBtn.focus();
    }

    menuBtn.addEventListener('click', ()=>{
      if(controlPanel.classList.contains('open')) closePanel(); else openPanel();
    });

    // close panel on Escape
    document.addEventListener('keydown', (e)=>{
      if(e.key === 'Escape') closePanel();
    });

    // click outside to close (only when open)
    document.addEventListener('click', (e)=>{
      if(!controlPanel.classList.contains('open')) return;
      if(controlPanel.contains(e.target) || menuBtn.contains(e.target)) return;
      closePanel();
    });

    // panel close button
    if(panelClose) panelClose.addEventListener('click', ()=> closePanel());
  }
}
