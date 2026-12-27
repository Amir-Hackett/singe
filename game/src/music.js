// Original background music, made in code with Web Audio (no audio files): a warm summer-night lullaby that
// gathers, phase by phase, into a crackling, racing wildfire. Starts only after the first key press, sits low
// under the sound effects, and goes through the same master gain, so M mutes it too.
export const MUSIC_MOOD = 'a warm summer-night lullaby that gathers into a crackling, racing wildfire';

/** Starts the music on the sound bus (after the first key press). */
export function startMusic(bus) {
  if (m || !bus) return;
  const { audio, master } = bus;
  const out = audio.createGain();
  out.gain.value = 0;
  out.gain.setTargetAtTime(LEVEL, audio.currentTime, 0.8);
  const tone = audio.createBiquadFilter();
  tone.type = 'lowpass';
  tone.frequency.value = 1400;
  tone.Q.value = 0.7;
  tone.connect(out).connect(master);
  const n = Math.floor(audio.sampleRate * 0.25);
  const noise = audio.createBuffer(1, n, audio.sampleRate);
  const data = noise.getChannelData(0);
  let seed = 12345;
  for (let i = 0; i < n; i++) {
    seed = (seed * 1103515245 + 12345) >>> 0;
    data[i] = (seed / 4294967296) * 2 - 1;
  }
  m = { audio, out, tone, noise, step: 0, next: audio.currentTime + 0.1, mode: 'title', phase: 0, heat: 0, lastTen: false, cadence: false };
  m.timer = setInterval(schedule, 25);
}

/** Follows the play each step: the screen, the phase, the heat, the last ten seconds and the close calls. */
export function steerMusic(game) {
  if (!m) return;
  const run = game.screen === 'title' ? null : game.run;
  const mode = game.screen;
  if (mode !== m.mode) {
    if (mode === 'over') m.cadence = true;
    m.mode = mode;
  }
  m.phase = run ? run.phase : 0;
  m.heat = run ? Math.min(1, run.heat) : 0.2;
  m.lastTen = !!run && !run.over && run.t >= 50;
  m.tone.frequency.setTargetAtTime(mode === 'play' ? 900 + m.heat * 3200 : mode === 'over' ? 900 : 1300, m.audio.currentTime, 0.15);
  if (run && run.events.includes('close')) sparkle(m.audio.currentTime + 0.02);
  if (run && run.events.includes('phase')) m.step = Math.ceil(m.step / 16) * 16;
}

const LEVEL = 0.22;
const TEMPO = { title: 72, over: 62, play: [84, 92, 100, 118] };
/** Four bars, a chord each (MIDI notes): D minor add-9, B-flat major 7, G minor 7, A suspended then A major. */
const CHORDS = [
  [50, 57, 60, 64],
  [46, 53, 57, 62],
  [43, 50, 55, 58],
  [45, 52, 57, 61],
];
/** The arpeggio's walk through each chord, two octaves. */
const WALK = [0, 1, 2, 3, 4, 3, 2, 1, 0, 2, 4, 5, 4, 3, 1, 2];
let m = null;

function schedule() {
  const ac = m.audio;
  // After a hidden tab throttled the timer, pick the beat up from now rather than firing every missed note at once.
  if (m.next < ac.currentTime - 0.2) m.next = ac.currentTime + 0.05;
  while (m.next < ac.currentTime + 0.15) {
    playStep(m.step, m.next);
    const bpm = m.mode === 'play' ? TEMPO.play[m.phase] + (m.lastTen ? 8 : 0) : TEMPO[m.mode];
    m.next += 60 / bpm / 4;
    m.step++;
  }
}

function playStep(s, t) {
  const pos = s % 16;
  const chord = CHORDS[Math.floor(s / 16) % CHORDS.length];
  const bar = (60 / (m.mode === 'play' ? TEMPO.play[m.phase] : TEMPO[m.mode])) * 4;
  if (m.mode === 'over') {
    if (m.cadence) {
      // The game-over cue resolves: G minor, A, then home to D major, and then quiet.
      m.cadence = false;
      [[43, 50, 55, 58], [45, 52, 57, 61], [50, 54, 57, 62]].forEach((c, i) => c.forEach((note) => voice(note, t + i * 0.7, i === 2 ? 2.6 : 0.8, 'triangle', 0.06)));
      m.restUntil = t + 3.4;
    }
    if (t > (m.restUntil ?? 0) && pos === 0) chord.forEach((note) => voice(note, t, bar, 'sine', 0.025));
    return;
  }
  // The pad: always there, soft.
  if (pos === 0) chord.forEach((note) => voice(note, t, bar * 0.98, 'triangle', m.mode === 'title' ? 0.035 : 0.028));
  const notes = [...chord, chord[0] + 12, chord[1] + 12];
  if (m.mode === 'title') {
    // The lullaby: a slow arpeggio, one note a beat.
    if (pos % 4 === 0) voice(notes[WALK[pos] % notes.length] + 12, t, 0.9, 'sine', 0.05);
    return;
  }
  // Play: the arpeggio quickens with the phase; heat opens the filter.
  const every = m.phase >= 3 ? 1 : m.phase >= 1 ? 2 : 4;
  if (pos % every === 0) voice(notes[WALK[pos] % notes.length] + 12, t, 0.22, m.phase >= 2 ? 'square' : 'triangle', m.phase >= 2 ? 0.03 : 0.045);
  // A bass from the porch lights on.
  if (m.phase >= 1 && (pos === 0 || pos === 8 || (m.phase >= 3 && pos === 12))) voice(chord[0] - 12, t, 0.3, 'sawtooth', 0.05);
  // A heartbeat kick from the porch lights, every beat from the swatter on.
  if (m.phase >= 1 && pos % (m.phase >= 2 ? 4 : 8) === 0) kick(t);
  // Crackling hats from the swatter on, twice as many in the wildfire.
  if (m.phase >= 2 && pos % (m.phase >= 3 ? 2 : 4) === 2) hat(t, 0.05);
  if (m.phase >= 3 && pos % 2 === 1) hat(t, 0.025);
  // The last ten seconds: a high, rising alarm note at the top of every half bar.
  if (m.lastTen && pos % 8 === 0) voice(chord[0] + 24 + (pos === 8 ? 2 : 0), t, 0.35, 'square', 0.03);
}

function voice(note, t, dur, type, vol) {
  const ac = m.audio;
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = type;
  o.frequency.value = 440 * Math.pow(2, (note - 69) / 12);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.04, dur * 0.2));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(m.tone);
  o.start(t);
  o.stop(t + dur + 0.05);
}

function kick(t) {
  const ac = m.audio;
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.frequency.setValueAtTime(120, t);
  o.frequency.exponentialRampToValueAtTime(42, t + 0.14);
  g.gain.setValueAtTime(0.16, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
  o.connect(g).connect(m.out);
  o.start(t);
  o.stop(t + 0.2);
}

function hat(t, vol) {
  const ac = m.audio;
  const src = ac.createBufferSource();
  src.buffer = m.noise;
  const f = ac.createBiquadFilter();
  f.type = 'highpass';
  f.frequency.value = 7000;
  const g = ac.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
  src.connect(f).connect(g).connect(m.out);
  src.start(t, 0, 0.06);
}

/** A close call: two bright notes from the current chord, over the top. */
function sparkle(t) {
  const chord = CHORDS[Math.floor(m.step / 16) % CHORDS.length];
  voice(chord[2] + 24, t, 0.18, 'sine', 0.05);
  voice(chord[3] + 24, t + 0.08, 0.25, 'sine', 0.05);
}
