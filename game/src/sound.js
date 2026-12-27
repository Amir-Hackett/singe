// Sound effects, made in code with Web Audio: nothing starts until the first key press, and M mutes.
export const SOUND_EFFECTS = ['bask crackle', 'close-call chirp', 'hit crunch', 'zapper charge', 'zap', 'swatter aim', 'swat', 'phase fanfare', 'game over', 'glow chime'];

/** Starts the audio on the first key press (browsers allow sound only after one). */
export function startSound() {
  if (audio) return audio;
  const Ctx = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!Ctx) return null;
  audio = new Ctx();
  master = audio.createGain();
  master.gain.value = muted ? 0 : 0.5;
  master.connect(audio.destination);
  return audio;
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.setTargetAtTime(muted ? 0 : 0.5, audio.currentTime, 0.02);
  return muted;
}

export function isMuted() {
  return muted;
}

/** The bus music plugs into, so M mutes everything. */
export function soundBus() {
  return audio ? { audio, master } : null;
}

/** Plays the sound for each game event of this step. */
export function playEvents(events) {
  if (!audio || muted) return;
  for (const e of events) {
    if (e === 'bask') tone(520 + Math.random() * 60, 0.07, 'triangle', 0.12, 900);
    else if (e === 'close') {
      tone(660, 0.09, 'square', 0.12, 1320);
      later(0.07, () => tone(990, 0.12, 'square', 0.1, 1980));
    } else if (e === 'hurt') {
      noise(0.45, 0.4, 1400);
      tone(140, 0.4, 'sawtooth', 0.25, 50);
    } else if (e === 'charge') tone(220, 0.9, 'sawtooth', 0.05, 880);
    else if (e === 'zap') noise(0.35, 0.25, 6000);
    else if (e === 'glow') {
      tone(784, 0.14, 'triangle', 0.14, 1568);
      later(0.1, () => tone(1175, 0.3, 'triangle', 0.12, 2350));
    }
    else if (e === 'aim') tone(880, 0.08, 'sine', 0.08, 700);
    else if (e === 'swat') {
      noise(0.12, 0.45, 900);
      tone(90, 0.18, 'square', 0.25, 45);
    } else if (e === 'phase') {
      tone(392, 0.16, 'triangle', 0.14, 392);
      later(0.12, () => tone(523, 0.16, 'triangle', 0.14, 523));
      later(0.24, () => tone(784, 0.3, 'triangle', 0.14, 784));
    } else if (e === 'over') {
      tone(523, 0.25, 'triangle', 0.16, 392);
      later(0.22, () => tone(392, 0.5, 'triangle', 0.16, 262));
    }
  }
}

let audio = null;
let master = null;
let muted = false;

/** A short beep in the menus. */
export function blip() {
  if (audio && !muted) tone(700, 0.06, 'square', 0.08, 1050);
}

function tone(freq, dur, type, vol, toFreq) {
  const t = audio.currentTime;
  const o = audio.createOscillator();
  const g = audio.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, toFreq), t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + dur + 0.02);
}

function noise(dur, vol, cutoff) {
  const t = audio.currentTime;
  const n = Math.floor(audio.sampleRate * dur);
  const buf = audio.createBuffer(1, n, audio.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < n; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const src = audio.createBufferSource();
  src.buffer = buf;
  const f = audio.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.value = cutoff;
  const g = audio.createGain();
  g.gain.value = vol;
  src.connect(f).connect(g).connect(master);
  src.start(t);
}

function later(sec, fn) {
  setTimeout(() => {
    if (audio && !muted) fn();
  }, sec * 1000);
}
