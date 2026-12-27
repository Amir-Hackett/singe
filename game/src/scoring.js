export function baskInFlames(run, dt) {
  // Scoring: basking near a flame pays points times the heat multiplier, and the same basking raises the heat.
  let best = 0;
  for (const f of run.hz.flames) best = Math.max(best, closeness(f, run.moth));
  if (best <= 0) {
    run.chain = 0;
    payBank(run);
    return 0;
  }
  const mult = multiplier(run.heat);
  run.heat += HEAT.gain * (0.3 + 0.7 * best) * run.heatScale * dt;
  const points = BASK_POINTS * best * mult * dt;
  run.score += points;
  run.bank += points;
  run.bankTime += dt;
  run.bankHeat = Math.max(run.bankHeat, best);
  run.chain += dt;
  run.longestChain = Math.max(run.longestChain, run.chain);
  run.topMult = Math.max(run.topMult, mult);
  if (run.bankTime >= 0.75) payBank(run);
  return best;
}

/** Heat runs 0 to 1: it is the multiplier (x1 to x5) and, at 1, the moth bursts into flame. */
export const HEAT = { gain: 0.36, cool: 0.2, burst: 1, afterBurst: 0.2 };
export const MAX_MULT = 5;
/** Points a second at the flame's edge, before the multiplier. */
export const BASK_POINTS = 120;
export const CLOSE_CALL_POINTS = 250;

export function multiplier(heat) {
  return Math.min(MAX_MULT, 1 + Math.floor(Math.max(0, heat) * MAX_MULT));
}

import { MOTH } from './moth.js';
import { dist, flameIsHot } from './hazards.js';

/** 1 at the fire's edge, falling to 0 at the warm ring; 0 outside it or while the flame is not burning. */
export function closeness(f, m) {
  if (!flameIsHot(f)) return 0;
  const inner = f.core + MOTH.hit;
  const d = dist(m.x, m.y, f.x, f.y);
  if (d >= f.warm) return 0;
  return Math.max(0, Math.min(1, 1 - (d - inner) / (f.warm - inner)));
}

export function coolDown(run, dt) {
  run.heat = Math.max(0, run.heat - HEAT.cool * dt);
}

/** A close call: the hazard missed by less than CLOSE pixels. Pays more the hotter you are. */
export function closeCall(run, x, y, what) {
  const mult = multiplier(run.heat);
  const points = CLOSE_CALL_POINTS * mult;
  run.score += points;
  run.closeCalls++;
  run.events.push('close');
  popup(run, x, y - 70, `+${points} CLOSE CALL x${mult}`, '#7dffd8', 30);
  run.flash = Math.max(run.flash, 0.25);
  run.flashColor = '#7dffd8';
}

function payBank(run) {
  // Small change is scored but not announced: a popup only when the bask was worth reading about.
  if (run.bank >= 25) {
    const mult = multiplier(run.heat);
    const word = run.bankHeat > 0.75 ? 'SCORCHING' : run.bankHeat > 0.4 ? 'TOASTY' : 'WARM';
    popup(run, run.moth.x, run.moth.y - 58, `+${Math.round(run.bank)} ${word} x${mult}`, '#ffd23f', word === 'SCORCHING' ? 32 : 26);
    run.events.push('bask');
  }
  run.bank = 0;
  run.bankTime = 0;
  run.bankHeat = 0;
}

export function popup(run, x, y, text, color, size) {
  // Never over the moth: above it, or below it when it flies near the top; stacked clear of fresh popups.
  // Popups ride with the moth, at an offset `off` above (or below) it, so the moth never flies into one.
  const m = run.moth;
  const taken = (off) => run.popups.some((p) => p.t < 0.8 && Math.abs(p.off - off) < 38);
  let below = false;
  let off = -104;
  while (taken(off) && m.y + off > 170) off -= 40;
  if (m.y + off < 170 || taken(off)) {
    below = true;
    off = 112;
    while (taken(off) && off < 260) off += 40;
  }
  run.popups.push({ x, y: m.y + off, off, text, color, size, t: 0, life: 1.1, below });
  if (run.popups.length > 6) run.popups.shift();
}
