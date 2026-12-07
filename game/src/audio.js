// Every sound is made here from oscillators and noise with the Web Audio API: no sound files. The
// harbour hush (filtered noise rising and falling like swell), and short effects for a struck match,
// a lamp catching, the singing step, the tide bell. A small tune on a reedy voice plays as a lamp lights.

let ctx = null;
let master = null;
let muted = false;
let noiseBuffer = null;

/** Browsers start audio only after a user gesture: the first click calls this. */
export function unlockAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return;
  }
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  ctx = new Ctx();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.55;
  master.connect(ctx.destination);
  noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const data = noiseBuffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
  startSwell();
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.setTargetAtTime(muted ? 0 : 0.55, ctx.currentTime, 0.05);
  return muted;
}

function noise(duration, filterType, freq, q, gainPeak, attack = 0.005) {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;
  const f = ctx.createBiquadFilter();
  f.type = filterType;
  f.frequency.value = freq;
  f.Q.value = q;
  const g = ctx.createGain();
  const now = ctx.currentTime;
  g.gain.setValueAtTime(0, now);
  g.gain.linearRampToValueAtTime(gainPeak, now + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  src.connect(f).connect(g).connect(master);
  src.start(now, Math.random());
  src.stop(now + duration + 0.05);
  return f;
}

function tone(freq, duration, type, gainPeak, when = 0, attack = 0.01) {
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.value = freq;
  const g = ctx.createGain();
  const now = ctx.currentTime + when;
  g.gain.setValueAtTime(0, now);
  g.gain.linearRampToValueAtTime(gainPeak, now + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  o.connect(g).connect(master);
  o.start(now);
  o.stop(now + duration + 0.05);
  return o;
}

/** The harbour: two bands of noise whose loudness rolls slowly, like swell against the wall. */
function startSwell() {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;
  src.loop = true;
  const f = ctx.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.value = 420;
  const g = ctx.createGain();
  g.gain.value = 0.05;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.12;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.035;
  lfo.connect(lfoGain).connect(g.gain);
  src.connect(f).connect(g).connect(master);
  src.start();
  lfo.start();
}

/** "The Lamplighter's Air": six notes in D dorian on a reedy voice, played as each lamp takes. */
function playAir() {
  const notes = [293.66, 349.23, 392.0, 440.0, 392.0, 523.25];
  notes.forEach((f, i) => {
    tone(f, 0.7, 'triangle', 0.08, i * 0.22);
    tone(f * 2, 0.4, 'sine', 0.02, i * 0.22);
  });
  tone(146.83, 1.8, 'sine', 0.06, 0);
}

const EFFECTS = {
  step: () => noise(0.08, 'bandpass', 900, 1.2, 0.08),
  strike: () => {
    noise(0.18, 'highpass', 2500, 0.7, 0.3);
    noise(0.5, 'bandpass', 1400, 0.8, 0.08, 0.05);
  },
  lit: () => {
    noise(0.6, 'lowpass', 600, 0.5, 0.12, 0.08);
    playAir();
  },
  roar: () => {
    noise(2.2, 'lowpass', 300, 0.6, 0.35, 0.3);
    playAir();
  },
  creak: () => {
    const o = tone(180, 0.9, 'sawtooth', 0.05, 0, 0.08);
    o.frequency.setValueAtTime(170, ctx.currentTime);
    o.frequency.linearRampToValueAtTime(240, ctx.currentTime + 0.35);
    o.frequency.linearRampToValueAtTime(205, ctx.currentTime + 0.85);
    tone(408, 0.9, 'sine', 0.03, 0, 0.1);
  },
  bell: () => {
    [196, 392.5, 588, 935].forEach((f, i) => tone(f, 3.2 - i * 0.5, 'sine', 0.12 / (i + 1), 0, 0.003));
  },
  pickup: () => {
    tone(587.33, 0.18, 'triangle', 0.08);
    tone(880, 0.28, 'triangle', 0.07, 0.09);
  },
  stone: () => noise(0.5, 'lowpass', 220, 0.8, 0.35, 0.02),
  pour: () => noise(1.1, 'bandpass', 700, 3, 0.1, 0.1),
  latch: () => {
    tone(1200, 0.08, 'square', 0.04);
    noise(0.8, 'bandpass', 2400, 8, 0.06, 0.2);
  },
  knock: () => {
    noise(0.07, 'lowpass', 300, 1, 0.4);
    setTimeout(() => ctx && noise(0.07, 'lowpass', 300, 1, 0.4), 180);
  },
  mew: () => {
    const o = tone(700, 0.4, 'sine', 0.05, 0, 0.05);
    o.frequency.linearRampToValueAtTime(950, ctx.currentTime + 0.15);
    o.frequency.linearRampToValueAtTime(600, ctx.currentTime + 0.4);
  },
  crunch: () => noise(0.25, 'bandpass', 1800, 1, 0.15),
  page: () => noise(0.3, 'highpass', 3000, 0.5, 0.05, 0.05),
  horn: () => {
    tone(110, 2.4, 'sawtooth', 0.06, 0, 0.3);
    tone(164.8, 2.4, 'sawtooth', 0.04, 0, 0.3);
  },
};

export function playSound(name) {
  if (!ctx || muted) return;
  const fx = EFFECTS[name];
  if (fx) fx();
}
