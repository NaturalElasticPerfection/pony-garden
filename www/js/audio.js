/* =====================================================================
   SOUNDS  (audio.js)
   ---------------------------------------------------------------------
   For now every sound is a tiny beep made by the browser itself, so the
   game needs no sound files. Later you can put real sound files in
   www/audio/ and play them from here.
   ===================================================================== */

const Sfx = {
  ctx: null, on: true,

  unlock() {
    try {
      if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (this.ctx.state === 'suspended') this.ctx.resume();
    } catch (e) { this.ctx = null; }
  },

  tone(f0, f1, dur, type = 'sine', vol = 0.15, delay = 0) {
    if (!this.on || !this.ctx) return;
    const c = this.ctx, t = c.currentTime + delay;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + 0.05);
  },

  noise(dur, vol = 0.12, freq = 1200, delay = 0) {
    if (!this.on || !this.ctx) return;
    const c = this.ctx, t = c.currentTime + delay;
    const len = Math.floor(c.sampleRate * dur), buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    src.buffer = buf; f.type = 'bandpass'; f.frequency.value = freq; g.gain.value = vol;
    src.connect(f).connect(g).connect(c.destination); src.start(t);
  },

  plant()   { this.tone(500, 900, 0.12, 'sine', 0.14); this.tone(900, 1300, 0.1, 'sine', 0.08, 0.06); },
  water()   { this.noise(0.45, 0.18, 2500); this.tone(1400, 900, 0.08, 'sine', 0.05, 0.05); },
  fill()    { this.noise(0.6, 0.18, 900); this.tone(300, 700, 0.35, 'sine', 0.08); },
  poop()    { this.tone(260, 110, 0.22, 'triangle', 0.18); },
  collect() { this.tone(880, 880, 0.08, 'sine', 0.1); this.tone(1320, 1320, 0.12, 'sine', 0.1, 0.08); },
  hoe()     { this.noise(0.18, 0.25, 500); this.tone(180, 90, 0.12, 'square', 0.05); },
  grown()   { this.tone(1200, 1800, 0.18, 'sine', 0.06); },
  gull()    { this.tone(1500, 900, 0.18, 'sawtooth', 0.03); this.tone(1400, 800, 0.22, 'sawtooth', 0.03, 0.22); },
  chomp()   { this.tone(140, 60, 0.18, 'square', 0.16); this.noise(0.12, 0.3, 300); this.tone(420, 200, 0.1, 'sine', 0.1, 0.25); },
  chat()    { this.tone(700, 900, 0.07, 'sine', 0.06); this.tone(900, 750, 0.08, 'sine', 0.06, 0.08); },
  click()   { this.tone(700, 600, 0.05, 'sine', 0.07); },
  nope()    { this.tone(300, 220, 0.15, 'triangle', 0.1); },
};
