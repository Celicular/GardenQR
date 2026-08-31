import './style.css';
import { ThemeManager } from './theme/SeasonManager.js';
import { SoundSynth } from './audio/SoundSynth.js';
import { SceneManager } from './scene/SceneManager.js';
import { UIManager } from './ui/UIManager.js';

/**
 * BetterQR Application Bootstrap
 */
window.addEventListener('DOMContentLoaded', async () => {
  try {
    const canvasContainer = document.getElementById('webgl-container');
    
    // 1. Initialize Theme Manager
    const themeManager = new ThemeManager('spring');

    // 2. Initialize Audio Synthesizer
    const soundSynth = new SoundSynth();

    // 3. Initialize Three.js 3D Scene
    const sceneManager = new SceneManager(canvasContainer, themeManager, soundSynth);

    // 4. Initialize UI Manager
    const uiManager = new UIManager(sceneManager, themeManager, soundSynth);

    console.log('🌸 BetterQR 3D Voxel QR Engine initialized successfully.');
  } catch (err) {
    console.error('Failed to initialize BetterQR:', err);
  }
});
