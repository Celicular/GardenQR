/**
 * Web Audio Ambient Sound & FX Synthesizer
 * Generates procedural soothing nature soundscapes and interactive FX with zero audio file dependencies.
 */
export class SoundSynth {
  constructor() {
    this.ctx = null;
    this.isPlaying = false;
    this.season = 'spring';
    this.masterGain = null;
    this.ambientGain = null;
    this.timers = [];
  }

  init() {
    if (this.ctx) return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    this.ctx = new AudioContextClass();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.35, this.ctx.currentTime);
    this.masterGain.connect(this.ctx.destination);

    this.ambientGain = this.ctx.createGain();
    this.ambientGain.gain.setValueAtTime(0, this.ctx.currentTime);
    this.ambientGain.connect(this.masterGain);
  }

  toggle() {
    this.init();
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    this.isPlaying = !this.isPlaying;
    if (this.isPlaying) {
      this.ambientGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.ambientGain.gain.linearRampToValueAtTime(0.5, this.ctx.currentTime + 1.5);
      this.startAmbience();
      this.playChime(523.25, 0.4); // C5 chime
    } else {
      if (this.ctx) {
        this.ambientGain.gain.cancelScheduledValues(this.ctx.currentTime);
        this.ambientGain.gain.linearRampToValueAtTime(0.001, this.ctx.currentTime + 0.8);
      }
      this.stopAmbience();
    }
    return this.isPlaying;
  }

  setSeason(season) {
    this.season = season;
    if (this.isPlaying) {
      this.stopAmbience();
      this.startAmbience();
    }
  }

  startAmbience() {
    if (!this.ctx || !this.isPlaying) return;
    this.stopAmbience();

    // Constant background gentle wind / pink noise breeze
    this.createBreezeLayer();

    // Periodic organic seasonal cues
    if (this.season === 'spring') {
      this.scheduleBirdChirps();
    } else if (this.season === 'summer') {
      this.scheduleCicadas();
    } else if (this.season === 'autumn') {
      this.scheduleRainPatter();
    } else if (this.season === 'winter') {
      this.scheduleWinterWind();
    }
  }

  stopAmbience() {
    this.timers.forEach(t => clearTimeout(t));
    this.timers = [];
    if (this.breezeNode) {
      try { this.breezeNode.stop(); } catch (e) {}
      this.breezeNode = null;
    }
  }

  createBreezeLayer() {
    if (!this.ctx) return;
    const bufferSize = 2 * this.ctx.sampleRate;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;

    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.04;
      b6 = white * 0.115926;
    }

    const whiteNoise = this.ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;
    whiteNoise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(400, this.ctx.currentTime);

    whiteNoise.connect(filter);
    filter.connect(this.ambientGain);
    whiteNoise.start(0);
    this.breezeNode = whiteNoise;
  }

  scheduleBirdChirps() {
    const loop = () => {
      if (!this.isPlaying || this.season !== 'spring') return;
      this.playBirdSong();
      const nextInterval = 3000 + Math.random() * 5000;
      this.timers.push(setTimeout(loop, nextInterval));
    };
    loop();
  }

  playBirdSong() {
    if (!this.ctx || !this.isPlaying) return;
    const now = this.ctx.currentTime;
    const freqs = [1800, 2200, 2600, 3100, 2400];
    const baseFreq = freqs[Math.floor(Math.random() * freqs.length)];

    for (let i = 0; i < 3; i++) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      const startTime = now + i * 0.14 + Math.random() * 0.04;
      const duration = 0.12;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq + (i * 200), startTime);
      osc.frequency.exponentialRampToValueAtTime(baseFreq + (i * 300) + 400, startTime + duration * 0.7);

      gain.gain.setValueAtTime(0, startTime);
      gain.gain.linearRampToValueAtTime(0.08, startTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

      osc.connect(gain);
      gain.connect(this.ambientGain);

      osc.start(startTime);
      osc.stop(startTime + duration);
    }
  }

  scheduleCicadas() {
    const loop = () => {
      if (!this.isPlaying || this.season !== 'summer') return;
      this.playCicadaPulse();
      const nextInterval = 2000 + Math.random() * 3000;
      this.timers.push(setTimeout(loop, nextInterval));
    };
    loop();
  }

  playCicadaPulse() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(4500, now);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(4500, now);
    filter.Q.setValueAtTime(5, now);

    const duration = 1.2;
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.04, now + 0.3);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ambientGain);

    osc.start(now);
    osc.stop(now + duration);
  }

  scheduleRainPatter() {
    const loop = () => {
      if (!this.isPlaying || this.season !== 'autumn') return;
      this.playWaterDrop();
      const nextInterval = 400 + Math.random() * 900;
      this.timers.push(setTimeout(loop, nextInterval));
    };
    loop();
  }

  playWaterDrop() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    const freq = 600 + Math.random() * 800;
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.6, now + 0.08);

    gain.gain.setValueAtTime(0.04, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

    osc.connect(gain);
    gain.connect(this.ambientGain);

    osc.start(now);
    osc.stop(now + 0.1);
  }

  scheduleWinterWind() {
    const loop = () => {
      if (!this.isPlaying || this.season !== 'winter') return;
      this.playCrystalChime();
      const nextInterval = 4000 + Math.random() * 5000;
      this.timers.push(setTimeout(loop, nextInterval));
    };
    loop();
  }

  playCrystalChime() {
    const freqs = [1046.5, 1318.5, 1567.98, 2093.0];
    const f = freqs[Math.floor(Math.random() * freqs.length)];
    this.playChime(f, 1.8, 0.03);
  }

  playChime(freq = 523.25, duration = 0.8, volume = 0.1) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + duration);
  }

  playTreeRustle() {
    this.playChime(659.25, 0.5, 0.08); // E5 chime
    setTimeout(() => this.playChime(783.99, 0.6, 0.06), 80); // G5 chime
    setTimeout(() => this.playChime(1046.5, 0.7, 0.04), 160); // C6 chime
  }

  playMorphSound(toQR = true) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    if (toQR) {
      osc.frequency.setValueAtTime(300, now);
      osc.frequency.exponentialRampToValueAtTime(800, now + 0.4);
    } else {
      osc.frequency.setValueAtTime(800, now);
      osc.frequency.exponentialRampToValueAtTime(300, now + 0.4);
    }

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.5);
  }
}
