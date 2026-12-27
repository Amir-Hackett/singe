// The screenshot scenes behind ?shot=title|play|over&seed=N. Each plays the real rules forward from a
// fresh seeded run, steered by a simple autopilot, so every picture is a true moment of the game and the
// same seed always gives the same frame.
import { STEP, newRun, stepRun } from './run.js';
import { MOTH } from './moth.js';
import { EMBER, SWAT, ZAPPER, dist, flameIsHot, zapperState } from './hazards.js';
import { makeRng } from './rng.js';

/**
 * Keys a simple pilot would hold. 'careful' basks until the heat is high, then backs off and dodges;
 * 'greedy' stays in the fire and dodges less; 'idle' holds nothing.
 */
export function autopilot(run, style = 'careful') {
  const keys = { left: false, right: false, up: false, down: false };
  if (style === 'idle') return keys;
  const m = run.moth;
  let fx = 0;
  let fy = 0;
  let flame = null;
  let near = Infinity;
  for (const f of run.hz.flames) {
    if (!flameIsHot(f)) continue;
    const d = dist(m.x, m.y, f.x, f.y);
    if (d < near) {
      near = d;
      flame = f;
    }
  }
  // Hysteresis: the careful pilot rides x5 to earn a glow, then stays out until it has cooled down.
  if (run.heat > (style === 'greedy' ? 0.99 : 0.84)) run.pilotCooling = true;
  if (run.heat < 0.45) run.pilotCooling = false;
  if (flame) {
    const want = run.pilotCooling ? flame.warm + 90 : flame.core + MOTH.hit + 44;
    const dx = m.x - flame.x;
    const dy = m.y - flame.y;
    const d = Math.hypot(dx, dy) || 1;
    // Aim for a point on the ring, a little around the flame so the moth circles it.
    const a = Math.atan2(dy, dx) + 0.35;
    const tx = flame.x + Math.cos(a) * want;
    const ty = flame.y + Math.sin(a) * want;
    const td = Math.hypot(tx - m.x, ty - m.y) || 1;
    fx += (tx - m.x) / td;
    fy += (ty - m.y) / td;
    // Brake: the moth drifts, so it pushes out early and against its own speed near the fire.
    const closing = -(m.vx * dx + m.vy * dy) / d;
    if (d < flame.core + MOTH.hit + 30 + Math.max(0, closing) * 0.12) {
      fx += (dx / d) * 4;
      fy += (dy / d) * 4;
    }
  } else {
    fx += (640 - m.x) / 400;
    fy += (400 - m.y) / 400;
  }
  if (run.pilotCooling) {
    // Cooling off: away from every flame's warm ring, and off the edges where it could be pinned.
    fx *= 0.3;
    fy *= 0.3;
    for (const f of run.hz.flames) {
      const dx = m.x - f.x;
      const dy = m.y - f.y;
      const d = Math.hypot(dx, dy) || 1;
      if (d < f.warm + 80) {
        fx += (dx / d) * 1.6;
        fy += (dy / d) * 1.6;
      }
    }
    fx += (640 - m.x) / 900;
    fy += (380 - m.y) / 500;
  }
  const caution = style === 'greedy' ? 0.6 : 1;
  const away = (x, y, reach, weight) => {
    const dx = m.x - x;
    const dy = m.y - y;
    const d = Math.hypot(dx, dy) || 1;
    if (d < reach) {
      const w = weight * caution * (1.4 - d / reach);
      fx += (dx / d) * w;
      fy += (dy / d) * w;
    }
  };
  for (const z of run.hz.zappers) {
    const s = zapperState(z);
    if (s.name !== 'idle' || s.p > 0.7) away(z.x, z.y, ZAPPER.range + MOTH.hit + 60, 4);
  }
  for (const s of run.hz.swats) if (s.t < SWAT.warn + SWAT.slam) away(s.x, s.y, SWAT.radius + MOTH.hit + 45, 4);
  for (const e of run.hz.embers) {
    if (e.y > m.y - 30 && e.y < m.y + 240 && Math.abs(e.x - m.x) < EMBER.radius + MOTH.hit + 30) fx += (m.x >= e.x ? 1 : -1) * 2.5 * caution;
  }
  keys.right = fx > 0.25;
  keys.left = fx < -0.25;
  keys.down = fy > 0.25;
  keys.up = fy < -0.25;
  return keys;
}

/** Plays `seconds` of a seeded run with the autopilot. */
export function playFor(run, seconds, style) {
  const steps = Math.round(seconds / STEP);
  for (let i = 0; i < steps && !run.over; i++) stepRun(run, autopilot(run, style));
  return run;
}

/** How much of the game a frame shows at once: the picker for the gameplay screenshot. */
function frameValue(run) {
  const fresh = run.popups.filter((p) => p.t > 0.15 && p.t < 0.55).reduce((n, p) => n + (/CLOSE|SCORCHING/.test(p.text) ? 3 : /TOASTY/.test(p.text) ? 1 : 0.2), 0);
  const slam = run.hz.swats.some((s) => !s.slammed && s.t > 0.5) ? 1 : 0;
  const zap = run.hz.zappers.some((z) => zapperState(z).name !== 'idle') ? 1 : 0;
  const embers = Math.min(4, run.hz.embers.filter((e) => e.y > 130 && e.y < 640).length);
  const onEdge = run.moth.y > 180 && run.moth.y < 600 && run.moth.x > 200 && run.moth.x < 1080 ? 1 : 0;
  return fresh * 3 + (run.basking > 0.4 ? 2 : 0) + slam * 2 + zap + embers * 0.5 + onEdge * 3 + Math.min(1, run.heat) * 2 + (run.lives >= 2 ? 1 : 0);
}

/** The scene a screenshot shows: which screen, the run behind it and the clock to draw it at. */
export function shotScene(name, seed) {
  if (name === 'title') {
    // The demo behind the title, in its first phase (candles only), at the moment its flames keep clearest of the
    // hero moth, the hero flame and the title.
    const room = (r) => Math.min(...r.hz.flames.map((f) => Math.min(Math.hypot(f.x - 905, f.y - 452) - 300, Math.hypot(f.x - 560, f.y - 470) - 280, f.y - 300 + Math.abs(f.x - 640) * 0.3)));
    const scout = playFor(newRun(seed, makeRng(seed)), 4, 'careful');
    let bestStep = scout.steps;
    let bestRoom = -Infinity;
    while (scout.t < 14.5 && !scout.over) {
      stepRun(scout, autopilot(scout, 'careful'));
      const r = room(scout);
      if (r > bestRoom) {
        bestRoom = r;
        bestStep = scout.steps;
      }
    }
    const attract = newRun(seed, makeRng(seed));
    while (attract.steps < bestStep && !attract.over) stepRun(attract, autopilot(attract, 'careful'));
    return { screen: 'title', run: attract, best: 0 };
  }
  if (name === 'play') {
    // A late moment of a careful run in the wildfire: the step that shows the most of the game at once
    // (a fresh popup, basking, a swatter or zap live, embers), with the moth whole and not blinking.
    const scout = newRun(seed, makeRng(seed));
    playFor(scout, 51, 'careful');
    let bestStep = scout.steps;
    let bestValue = -1;
    while (!scout.over && scout.t < 59) {
      stepRun(scout, autopilot(scout, 'careful'));
      const m = scout.moth;
      if (scout.over || m.safe > 0 || scout.flash > 0 || scout.banner.t < 2 || m.y < 300 || m.y > 560 || m.x < 260 || m.x > 1020) continue;
      const value = frameValue(scout);
      if (value > bestValue) {
        bestValue = value;
        bestStep = scout.steps;
      }
    }
    const run = newRun(seed, makeRng(seed));
    while (run.steps < bestStep && !run.over) stepRun(run, autopilot(run, 'careful'));
    return { screen: 'play', run, best: 0 };
  }
  // The end: an honest best from an earlier run (the next seed), then this seed's careful run to its end.
  const earlier = playFor(newRun(seed + 1, makeRng(seed + 1)), 60, 'careful');
  const run = newRun(seed, makeRng(seed), earlier.best);
  playFor(run, 60, 'careful');
  for (let i = 0; i < 40; i++) stepRun(run, autopilot(run, 'idle'));
  return { screen: 'over', run, best: run.best };
}
