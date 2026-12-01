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
  shoot()   { this.noise(0.05, 0.12, 3000); this.tone(220, 120, 0.04, 'square', 0.04); },
  rocket()  { this.noise(0.5, 0.15, 700); this.tone(200, 500, 0.4, 'sawtooth', 0.04); },
  boom()    { this.noise(0.9, 0.5, 180); this.tone(90, 30, 0.7, 'sine', 0.35); },
  hit()     { this.tone(500, 300, 0.05, 'square', 0.04); },
  bonk()    { this.tone(600, 150, 0.3, 'triangle', 0.15); this.tone(900, 700, 0.12, 'sine', 0.06, 0.25); },
  poof()    { this.noise(0.3, 0.2, 400); this.tone(180, 90, 0.35, 'triangle', 0.15, 0.05); },
  siren()   { for (let i = 0; i < 3; i++) { this.tone(700, 950, 0.25, 'square', 0.035, i * 0.5); this.tone(950, 700, 0.25, 'square', 0.035, i * 0.5 + 0.25); } },
  buy()     { [660, 880, 1100, 1320].forEach((f, i) => this.tone(f, f, 0.09, 'sine', 0.09, i * 0.06)); },
  jump()    { this.tone(300, 700, 0.15, 'sine', 0.1); },
  twang()   { this.tone(900, 300, 0.12, 'triangle', 0.12); this.noise(0.05, 0.1, 2000); },
  jet()     { this.noise(1.2, 0.18, 900); this.tone(600, 200, 1.0, 'sawtooth', 0.03); },
  glug()    { for (let i = 0; i < 3; i++) this.tone(220, 140, 0.12, 'sine', 0.15, i * 0.18); },
  hic()     { this.tone(500, 900, 0.08, 'square', 0.06); },
  slap(m, v) {
    if (!this.on || !this.ctx) return;
    const c = this.ctx, t = c.currentTime, o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain();
    o.type = 'sawtooth'; o.frequency.value = 440 * Math.pow(2, (m - 69) / 12);
    f.type = 'lowpass'; f.frequency.setValueAtTime(2400, t); f.frequency.exponentialRampToValueAtTime(300, t + 0.15);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
    o.connect(f).connect(g).connect(c.destination); o.start(t); o.stop(t + 0.3);
  },
  party()   { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => this.tone(f, f, 0.1, 'square', 0.05, i * 0.08)); },
};

/* ---------------------------------------------------------------------
   ACTION MUSIC: an original, heroic 80s action-movie style loop made by
   the browser (drums, bass and a brassy lead). Plays while the police
   are after you. 8 bars in D minor, 152 beats per minute.
   --------------------------------------------------------------------- */
const Music = {
  playing: false, timer: null, step: 0, nextT: 0, out: null, noiseBuf: null,
  BPM: 152,
  CHORDS: [38, 38, 34, 36, 38, 38, 34, 33],           // bass root note of each bar (D D Bb C D D Bb A)
  LEAD: [                                             // [step, note, length in 16ths] for each bar
    [[0, 62, 6], [6, 69, 2], [8, 74, 6], [14, 72, 2]],
    [[0, 69, 4], [4, 65, 4], [8, 67, 4], [12, 69, 4]],
    [[0, 70, 6], [6, 69, 2], [8, 67, 4], [12, 65, 4]],
    [[0, 67, 8], [8, 64, 4], [12, 72, 4]],
    [[0, 74, 6], [6, 72, 2], [8, 69, 6], [14, 65, 2]],
    [[0, 67, 4], [4, 69, 4], [8, 74, 8]],
    [[0, 77, 6], [6, 76, 2], [8, 74, 4], [12, 70, 4]],
    [[0, 69, 6], [6, 73, 2], [8, 76, 8]],
  ],

  start() {
    if (this.playing || !Sfx.ctx || !Sfx.on) return;
    const c = Sfx.ctx;
    this.playing = true;
    this.out = c.createGain(); this.out.gain.setValueAtTime(0.0001, c.currentTime);
    this.out.gain.exponentialRampToValueAtTime(0.55, c.currentTime + 0.4);
    this.out.connect(c.destination);
    if (!this.noiseBuf) {
      this.noiseBuf = c.createBuffer(1, c.sampleRate * 0.5, c.sampleRate);
      const d = this.noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    this.step = 0; this.nextT = c.currentTime + 0.05;
    this.timer = setInterval(() => this.tick(), 40);
  },
  stop() {
    if (!this.playing) return;
    this.playing = false; clearInterval(this.timer);
    const c = Sfx.ctx, g = this.out;
    g.gain.cancelScheduledValues(c.currentTime); g.gain.setValueAtTime(Math.max(0.0001, g.gain.value), c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 1.5);
    setTimeout(() => g.disconnect(), 1800);
  },
  tick() {
    const c = Sfx.ctx, dt = 60 / this.BPM / 4;
    if (this.nextT < c.currentTime - 0.1) this.nextT = c.currentTime + 0.02; // the tab was asleep
    while (this.nextT < c.currentTime + 0.2) {
      this.play(this.step, this.nextT, dt);
      this.nextT += dt; this.step = (this.step + 1) % 128;
    }
  },
  hz(m) { return 440 * Math.pow(2, (m - 69) / 12); },
  play(step, t, dt) {
    const bar = step >> 4, s = step & 15;
    if (s === 0 || s === 6 || s === 8 || s === 10) this.kick(t);
    if (s === 4 || s === 12) this.snare(t);
    if (s % 2 === 0) this.hat(t, s % 4 === 2 ? 0.12 : 0.06);
    if (bar === 7 && s >= 12) this.snare(t, 0.25);   // drum fill
    if (s % 2 === 0) {
      const root = this.CHORDS[bar] + ([6, 14].includes(s) ? 12 : 0);
      this.bass(t, root, dt * 1.8);
    }
    for (const [st, n, len] of this.LEAD[bar]) if (st === s) this.lead(t, n, len * dt);
  },
  env(t, peak, dur) {
    const g = Sfx.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    g.connect(this.out); return g;
  },
  kick(t) {
    const c = Sfx.ctx, o = c.createOscillator();
    o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.14);
    o.connect(this.env(t, 0.9, 0.18)); o.start(t); o.stop(t + 0.2);
  },
  noiseHit(t, type, freq, vol, dur) {
    const c = Sfx.ctx, src = c.createBufferSource(), f = c.createBiquadFilter();
    src.buffer = this.noiseBuf; f.type = type; f.frequency.value = freq;
    src.connect(f).connect(this.env(t, vol, dur)); src.start(t); src.stop(t + dur + 0.02);
  },
  snare(t, v = 0.45) { this.noiseHit(t, 'bandpass', 1900, v, 0.14); const o = Sfx.ctx.createOscillator(); o.frequency.value = 190; o.connect(this.env(t, v * 0.4, 0.08)); o.start(t); o.stop(t + 0.1); },
  hat(t, v) { this.noiseHit(t, 'highpass', 7000, v, 0.03); },
  bass(t, m, dur) {
    const c = Sfx.ctx, o = c.createOscillator(), f = c.createBiquadFilter();
    o.type = 'sawtooth'; o.frequency.value = this.hz(m); f.type = 'lowpass'; f.frequency.value = 420;
    o.connect(f).connect(this.env(t, 0.32, dur)); o.start(t); o.stop(t + dur + 0.05);
  },
  lead(t, m, dur) {
    const c = Sfx.ctx, f = c.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.setValueAtTime(1200, t); f.frequency.linearRampToValueAtTime(2800, t + 0.08);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 0.03);
    g.gain.setValueAtTime(0.16, t + Math.max(0.04, dur - 0.05)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    f.connect(g).connect(this.out);
    for (const det of [-7, 7]) {
      const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = this.hz(m); o.detune.value = det;
      o.connect(f); o.start(t); o.stop(t + dur + 0.05);
    }
  },
};
