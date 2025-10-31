import { setupUI } from './ui.js';
import { createAudioEngine } from './audio.js';
import { createVisualizer } from './visualizer.js';

window.addEventListener('DOMContentLoaded', async () => {
  const canvas = document.getElementById('visualizerCanvas');
  const audioEngine = await createAudioEngine();
  const visualizer = createVisualizer(canvas, audioEngine.analyser);
  setupUI({ audioEngine, visualizer });

  // Start render loop
  visualizer.start();
});
