// Synthesised sound: every effect and the music loop are built with
// WebAudio oscillators and filtered noise. No audio files are shipped.

export class SoundBank {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.musicTimer = null;
    this.musicStep = 0;
  }

  // Call from a user gesture. Safe to call repeatedly; silent when audio
  // is unavailable (for example in a headless screenshot run).
  ensure() {
    if (!this.ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.45;
        this.master.connect(this.ctx.destination);
      } catch (e) {
        this.ctx = null;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  tone(freq, dur, type = 'sine', vol = 0.2, slideTo = null, delay = 0) {
    if (!this.ctx) return;
    try {
      const t0 = this.ctx.currentTime + delay;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, t0);
      if (slideTo !== null) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
      g.gain.setValueAtTime(vol, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      o.connect(g);
      g.connect(this.master);
      o.start(t0);
      o.stop(t0 + dur + 0.02);
    } catch (e) { /* audio is best-effort */ }
  }

  noise(dur, vol = 0.25, filterFreq = 1200, delay = 0) {
    if (!this.ctx) return;
    try {
      const t0 = this.ctx.currentTime + delay;
      const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const f = this.ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = filterFreq;
      f.Q.value = 0.8;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(vol, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      src.connect(f);
      f.connect(g);
      g.connect(this.master);
      src.start(t0);
    } catch (e) { /* audio is best-effort */ }
  }

  swing() { this.noise(0.09, 0.12, 2400); }
  hit(power = 1) {
    this.noise(0.08, 0.3 * power, 900);
    this.tone(140, 0.12, 'sine', 0.35 * power, 55);
  }
  block() {
    this.tone(620, 0.05, 'square', 0.1);
    this.noise(0.05, 0.1, 3200);
  }
  jump() { this.tone(280, 0.12, 'sine', 0.1, 520); }
  land() { this.noise(0.05, 0.08, 300); }
  ko() {
    this.tone(90, 0.5, 'sine', 0.5, 38);
    this.noise(0.4, 0.3, 500);
  }
  special() {
    this.tone(180, 0.35, 'sawtooth', 0.16, 900);
    this.noise(0.3, 0.22, 1400);
  }
  bell() {
    this.tone(880, 0.3, 'sine', 0.22);
    this.tone(1318, 0.45, 'sine', 0.13, null, 0.12);
  }
  // Meter-ready chime: two quick rising notes when a fighter crosses 50.
  ready() {
    this.tone(990, 0.07, 'sine', 0.14);
    this.tone(1320, 0.1, 'sine', 0.14, null, 0.08);
  }
  // Dash whoosh: a short filtered-noise rush.
  whoosh() { this.noise(0.15, 0.14, 2000); }
  click() { this.tone(700, 0.05, 'square', 0.08); }

  // A spare 16-step loop: low bass line plus a hat tick. Quiet on purpose.
  startMusic() {
    if (!this.ctx || this.musicTimer) return;
    const bass = [55, 0, 55, 0, 65.41, 0, 55, 0, 49, 0, 49, 0, 73.42, 0, 82.41, 0];
    this.musicStep = 0;
    this.musicTimer = window.setInterval(() => {
      if (!this.ctx) return;
      const s = this.musicStep % 16;
      const b = bass[s];
      if (b) this.tone(b, 0.22, 'triangle', 0.11);
      if (s % 2 === 1) this.noise(0.03, 0.035, 6000);
      if (s === 0) this.tone(220, 1.6, 'sine', 0.03, 219);
      this.musicStep++;
    }, 134);
  }

  stopMusic() {
    if (this.musicTimer) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}
