export const RUN_SECONDS = 60;
export const LIVES = 3;
export const STEP = 1 / 60;

import { MOTH, flyMoth, newMoth } from './moth.js';
import { ZAPPER, SWAT, dist, hitByHazard, newHazards, swatSlamming, updateHazards, zapperState } from './hazards.js';
import { HEAT, baskInFlames, closeCall, coolDown, multiplier, popup } from './scoring.js';
import { PHASES, phaseAt } from './phases.js';

/** A fresh 60-second run. Only `best` is carried in from the run before. */
export function newRun(seed, rng, best = 0) {
  return {
    seed,
    rng,
    best,
    t: 0,
    steps: 0,
    over: false,
    overTime: 0,
    cause: null,
    moth: newMoth(),
    hz: newHazards(),
    score: 0,
    heat: 0,
    heatScale: 1,
    lives: LIVES,
    phase: 0,
    chain: 0,
    longestChain: 0,
    topMult: 1,
    topHeat: 0,
    closeCalls: 0,
    hits: 0,
    bank: 0,
    bankTime: 0,
    bankHeat: 0,
    basking: 0,
    popups: [],
    banner: { text: PHASES[0].name, sub: 'PHASE 1', t: 0 },
    shake: 0,
    flash: 0,
    flashColor: '#ffffff',
    events: [],
  };
}

/** One fixed step of play (1/60 s): fly, move the hazards, bask or cool, take hits, and end the run at 60 s or 0 lives. */
export function stepRun(run, keys) {
  run.events.length = 0;
  fadeEffects(run);
  if (run.over) {
    run.overTime += STEP;
    return;
  }
  run.t += STEP;
  run.steps++;
  const phase = phaseAt(run.t);
  if (phase.index !== run.phase) {
    run.phase = phase.index;
    run.banner = { text: phase.name, sub: `PHASE ${phase.index + 1}`, t: 0 };
    run.events.push('phase');
  }
  run.heatScale = phase.heatScale;
  flyMoth(run.moth, keys, STEP);
  updateHazards(run, phase, STEP, (x, y, what) => closeCall(run, x, y, what));
  run.basking = baskInFlames(run, STEP);
  if (!run.basking) coolDown(run, STEP);
  run.topHeat = Math.max(run.topHeat, Math.min(1, run.heat));
  if (run.heat >= HEAT.burst) hurt(run, 'BURST INTO FLAME');
  else if (run.moth.safe <= 0) {
    const cause = hitByHazard(run);
    if (cause) hurt(run, cause);
  }
  run.moth.mood = moodOf(run);
  lookAtTrouble(run);
  if (!run.over && run.t >= RUN_SECONDS - 1e-9) endRun(run, "TIME'S UP");
}

function hurt(run, cause) {
  run.lives--;
  run.hits++;
  run.heat = HEAT.afterBurst;
  run.chain = 0;
  run.moth.safe = MOTH.safeAfterHit;
  run.shake = 18;
  run.flash = 0.7;
  run.flashColor = cause === 'ZAPPED' ? '#9fe8ff' : cause === 'SWATTED' ? '#ff3d8b' : '#ff8a1f';
  run.events.push('hurt');
  popup(run, run.moth.x, run.moth.y - 60, cause, '#ffffff', 34);
  run.lastHurt = cause;
  if (run.lives <= 0) endRun(run, cause);
}

/** The run ends: by time (60 s) or by the last life. The best score is the only thing a restart keeps. */
export function endRun(run, cause) {
  run.over = true;
  run.cause = cause;
  run.score = Math.floor(run.score);
  run.newBest = run.score > run.best;
  run.best = Math.max(run.best, run.score);
  run.events.push('over');
}

function fadeEffects(run) {
  for (const p of run.popups) p.t += STEP;
  run.popups = run.popups.filter((p) => p.t < p.life);
  run.banner.t += STEP;
  run.shake = Math.max(0, run.shake - 60 * STEP);
  run.flash = Math.max(0, run.flash - 2.2 * STEP);
}

function moodOf(run) {
  const m = run.moth;
  if (m.safe > MOTH.safeAfterHit - 0.6) return 'hurt';
  for (const z of run.hz.zappers) {
    const s = zapperState(z).name;
    if (s !== 'idle' && dist(m.x, m.y, z.x, z.y) < ZAPPER.range + MOTH.hit + 70) return 'scared';
  }
  for (const s of run.hz.swats) {
    if ((!s.slammed || swatSlamming(s)) && dist(m.x, m.y, s.x, s.y) < SWAT.radius + MOTH.hit + 50) return 'scared';
  }
  if (run.heat > 0.72) return 'hot';
  if (run.basking > 0) return 'bask';
  return 'calm';
}

/** The moth's eyes follow the nearest flame, or the nearest danger when one is close. */
function lookAtTrouble(run) {
  const m = run.moth;
  let tx = m.x;
  let ty = m.y + 40;
  let best = Infinity;
  for (const f of run.hz.flames) {
    const d = dist(m.x, m.y, f.x, f.y);
    if (d < best) {
      best = d;
      tx = f.x;
      ty = f.y;
    }
  }
  for (const s of run.hz.swats) if (!s.slammed) { tx = s.x; ty = s.y; }
  const d = Math.hypot(tx - m.x, ty - m.y) || 1;
  m.lookX = (tx - m.x) / d;
  m.lookY = (ty - m.y) / d;
}

export { multiplier };
