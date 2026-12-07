// The Last Lighthouse — zero-asset sound: every effect is a small Web
// Audio synthesis, no files, no network. The context is created lazily on
// the first user gesture (browsers require that), and `M` or the sound
// pill toggles the muted flag on the world.

let audioCtx = null;
let masterGain = null;

function ensureContext() {
  if (audioCtx) return audioCtx;
  const AC = window.AudioContext ?? window.webkitAudioContext;
  if (!AC) return null;
  audioCtx = new AC();
  masterGain = audioCtx.createGain();
  masterGain.gain.value = 0.5;
  masterGain.connect(audioCtx.destination);
  return audioCtx;
}

function tone({ freq = 440, freqEnd = null, type = 'sine', dur = 0.2, vol = 0.2, delay = 0 }) {
  const ctx = ensureContext();
  if (!ctx || !masterGain) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (freqEnd !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(1, freqEnd), t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain);
  gain.connect(masterGain);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

// A short burst of filtered noise: footsteps, drawer slides, oil pours.
function noise({ dur = 0.15, vol = 0.15, freq = 800, delay = 0, q = 1 }) {
  const ctx = ensureContext();
  if (!ctx || !masterGain) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  filter.Q.value = q;
  const gain = ctx.createGain();
  gain.gain.value = vol;
  source.connect(filter);
  filter.connect(gain);
  gain.connect(masterGain);
  source.start(t0);
}

// Unlock the audio context from a user gesture; call on pointer/key input.
export function unlockAudio() {
  const ctx = ensureContext();
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
}

export function setMuted(muted) {
  if (masterGain) masterGain.gain.value = muted ? 0 : 0.5;
}

export const sfx = {
  step() { noise({ dur: 0.07, vol: 0.10, freq: 320, q: 0.8 }); },
  pickup() { tone({ freq: 520, freqEnd: 780, type: 'triangle', dur: 0.16, vol: 0.18 }); },
  drawer() { noise({ dur: 0.35, vol: 0.16, freq: 500, q: 0.6 }); tone({ freq: 180, freqEnd: 120, type: 'triangle', dur: 0.3, vol: 0.08, delay: 0.05 }); },
  chirp() { tone({ freq: 880, freqEnd: 1320, type: 'sine', dur: 0.12, vol: 0.16 }); tone({ freq: 1320, freqEnd: 990, type: 'sine', dur: 0.14, vol: 0.12, delay: 0.12 }); },
  purr() { tone({ freq: 90, type: 'sawtooth', dur: 0.5, vol: 0.05 }); tone({ freq: 135, type: 'sine', dur: 0.5, vol: 0.06, delay: 0.02 }); },
  padlock() { tone({ freq: 240, type: 'square', dur: 0.06, vol: 0.14 }); tone({ freq: 620, freqEnd: 880, type: 'triangle', dur: 0.18, vol: 0.18, delay: 0.09 }); },
  door() { tone({ freq: 140, freqEnd: 90, type: 'sawtooth', dur: 0.5, vol: 0.05 }); noise({ dur: 0.4, vol: 0.06, freq: 300, q: 0.8, delay: 0.1 }); },
  pour() { noise({ dur: 0.6, vol: 0.12, freq: 1400, q: 2 }); },
  ignite() { noise({ dur: 0.4, vol: 0.14, freq: 2400, q: 0.7 }); tone({ freq: 220, freqEnd: 440, type: 'triangle', dur: 0.5, vol: 0.12, delay: 0.05 }); },
  win() {
    [523, 659, 784, 1047].forEach((f, i) => tone({ freq: f, type: 'triangle', dur: 0.6, vol: 0.16, delay: i * 0.14 }));
  },
  click() { tone({ freq: 700, dur: 0.05, vol: 0.08 }); },
};

// Play the sound that fits a world change, by name.
export function playEventSound(name) {
  if (typeof sfx[name] === 'function') sfx[name]();
}
