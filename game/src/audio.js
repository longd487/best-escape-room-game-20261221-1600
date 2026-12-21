// Synthesised sound for The Clockmaker's Vault: WebAudio only, no audio files.
// Every click, clunk, chime and the music-box tune is generated from oscillators.

let ctx = null;
let master = null;
let muted = false;

function ensure() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
    return true;
  } catch { return false; }
}

export function setMuted(value) { muted = value; }

function tone(freq, at, dur, type = 'sine', vol = 0.2, slideTo = null) {
  if (muted || !ensure()) return;
  const t0 = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise(at, dur, vol = 0.15, freq = 900) {
  if (muted || !ensure()) return;
  const t0 = ctx.currentTime + at;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const gain = ctx.createGain();
  gain.gain.value = vol;
  src.connect(filter).connect(gain).connect(master);
  src.start(t0);
}

export const sfx = {
  click() { tone(660, 0, 0.07, 'triangle', 0.12); noise(0, 0.03, 0.05, 2400); },
  hover() { tone(990, 0, 0.04, 'sine', 0.03); },
  pickup() { tone(523, 0, 0.14, 'triangle', 0.16); tone(784, 0.08, 0.18, 'triangle', 0.16); tone(1046, 0.16, 0.24, 'sine', 0.14); },
  drawer() { noise(0, 0.28, 0.12, 420); tone(140, 0, 0.2, 'triangle', 0.08, 90); },
  screw() { for (let i = 0; i < 4; i++) noise(i * 0.11, 0.05, 0.1, 3200); tone(880, 0.45, 0.1, 'square', 0.05); },
  beep(digit) { tone(620 + digit * 45, 0, 0.11, 'square', 0.07); },
  dialTick() { noise(0, 0.025, 0.09, 1800); tone(1500, 0, 0.03, 'square', 0.03); },
  clunk() { tone(96, 0, 0.32, 'sine', 0.34, 52); noise(0, 0.12, 0.16, 300); },
  unlock() { tone(392, 0, 0.16, 'triangle', 0.18); tone(587, 0.1, 0.2, 'triangle', 0.18); tone(880, 0.22, 0.34, 'sine', 0.2); sfx.clunk(); },
  denied() { tone(196, 0, 0.22, 'sawtooth', 0.1); tone(185, 0.16, 0.3, 'sawtooth', 0.1); },
  ringTurn() { noise(0, 0.09, 0.12, 1100); tone(440, 0.02, 0.12, 'triangle', 0.1, 660); },
  chime() { for (let i = 0; i < 3; i++) { tone(659, i * 0.55, 1.1, 'sine', 0.2); tone(1318, i * 0.55, 0.7, 'sine', 0.06); } },
  moth() { tone(1568, 0, 0.2, 'sine', 0.12); tone(2093, 0.1, 0.3, 'sine', 0.1); },
  musicBox() {
    const tune = [1046, 1318, 1568, 1318, 1760, 1568, 1318, 1046, 1174, 1318, 1046, 0, 784, 1046];
    tune.forEach((f, i) => { if (f) { tone(f, i * 0.21, 0.5, 'sine', 0.16); tone(f * 2, i * 0.21, 0.25, 'sine', 0.04); } });
  },
  fanfare() {
    [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.16, 0.55, 'triangle', 0.2));
    tone(262, 0, 1.4, 'sine', 0.12);
  },
  tick() { noise(0, 0.02, 0.04, 2600); },
  paper() { noise(0, 0.16, 0.07, 1500); noise(0.09, 0.12, 0.05, 2100); },
  oilCan() { tone(320, 0, 0.18, 'sine', 0.1, 180); noise(0.05, 0.1, 0.05, 700); },
};
