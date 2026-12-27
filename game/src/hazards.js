export const HAZARD_KINDS = ['candle flame', 'bug zapper', 'fly swatter', 'wildfire ember'];

export function hitByHazard(run) {
  // What kills the moth: each hazard's drawn solid shape is exactly the circle(s) tested here.
  const m = run.moth;
  for (const f of run.hz.flames) {
    if (flameIsHot(f) && inFlame(f, m.x, m.y, MOTH.hit)) return 'SCORCHED';
  }
  for (const z of run.hz.zappers) {
    if (zapperState(z).name === 'zap' && dist(m.x, m.y, z.x, z.y) < ZAPPER.range + MOTH.hit) return 'ZAPPED';
  }
  for (const s of run.hz.swats) {
    if (swatSlamming(s) && dist(m.x, m.y, s.x, s.y) < SWAT.radius + MOTH.hit) return 'SWATTED';
  }
  for (const e of run.hz.embers) {
    if (dist(m.x, m.y, e.x, e.y) < EMBER.radius + MOTH.hit) return 'EMBER BURN';
  }
  return null;
}

/** Candle flames: score by basking in the warm ring, die by touching the fire. Wildfire flames are bigger. */
export const FLAME = { core: 30, warm: 185, bigCore: 36, bigWarm: 195, life: 11, kindle: 1.2, fade: 0.8 };
/** Bug zappers: idle, then a charging ring that warns, then a zap that fills the ring. */
export const ZAPPER = { range: 100, idle: 2.0, charge: 1.0, zap: 0.45, drift: 38 };
/** Fly swatters: a target lands where the moth is heading, then the swatter slams down on it. */
export const SWAT = { radius: 78, warn: 1.15, slam: 0.22, linger: 0.4 };
/** Wildfire embers: rise from the ground in the last phase. */
export const EMBER = { radius: 12 };
/** How far past a hazard's edge still counts as a close call. */
export const CLOSE = 46;

import { MOTH, SKY } from './moth.js';

export function newHazards() {
  return { flames: [], zappers: [], swats: [], embers: [], swatClock: 1.2, emberClock: 0, spawned: { flame: 0, zapper: 0, swat: 0, ember: 0 } };
}

/** Moves every hazard one step and spawns what the current phase asks for. `onClose(x, y, what)` pays close calls. */
export function updateHazards(run, phase, dt, onClose) {
  const hz = run.hz;
  const m = run.moth;
  const rng = run.rng;

  // Flames burn for a while, fade out, and are replaced by new ones that kindle (harmless) before they burn.
  for (const f of hz.flames) f.age += dt;
  hz.flames = hz.flames.filter((f) => f.age < f.life);
  let lit = hz.flames.filter((f) => f.age < f.life - FLAME.fade).length;
  while (lit < phase.flames) {
    hz.flames.push(spawnFlame(run, phase));
    lit++;
  }

  // Zappers drift slowly and cycle idle, charge, zap.
  while (hz.zappers.length < phase.zappers) {
    const p = openSpot(run, 170, 70);
    hz.zappers.push({ kind: 'zapper', x: p.x, y: p.y, vx: (rng() < 0.5 ? -1 : 1) * ZAPPER.drift, clock: rng() * ZAPPER.idle * 0.5, last: 'idle' });
    hz.spawned.zapper++;
  }
  for (const z of hz.zappers) {
    z.clock += dt;
    z.x += z.vx * dt;
    if (z.x < 140 || z.x > SKY.w - 140) z.vx = -z.vx;
    const state = zapperState(z).name;
    if (state !== z.last) {
      if (state === 'charge') run.events.push('charge');
      if (state === 'zap') run.events.push('zap');
      if (z.last === 'zap') {
        const d = dist(m.x, m.y, z.x, z.y) - ZAPPER.range - MOTH.hit;
        if (d >= 0 && d < CLOSE) onClose(m.x, m.y, 'ZAP');
      }
      z.last = state;
    }
  }

  // Swatters aim where the moth is heading, warn, then slam.
  if (phase.swatEvery > 0) {
    hz.swatClock -= dt;
    if (hz.swatClock <= 0) {
      const x = clamp(m.x + m.vx * 0.45, SKY.left + 40, SKY.right - 40);
      const y = clamp(m.y + m.vy * 0.45, SKY.top + 30, SKY.bottom - 20);
      hz.swats.push({ kind: 'swat', x, y, t: 0, slammed: false, angle: rng() * Math.PI * 2 });
      hz.spawned.swat++;
      hz.swatClock = phase.swatEvery * (0.85 + rng() * 0.3);
      run.events.push('aim');
    }
  }
  for (const s of hz.swats) {
    s.t += dt;
    if (!s.slammed && s.t >= SWAT.warn) {
      s.slammed = true;
      run.events.push('swat');
      run.shake = Math.max(run.shake, 9);
    }
    if (s.slammed && !s.judged && s.t >= SWAT.warn + SWAT.slam) {
      s.judged = true;
      const d = dist(m.x, m.y, s.x, s.y) - SWAT.radius - MOTH.hit;
      if (d >= 0 && d < CLOSE) onClose(m.x, m.y, 'SWAT');
    }
  }
  hz.swats = hz.swats.filter((s) => s.t < SWAT.warn + SWAT.slam + SWAT.linger);

  // Embers rise from the ground in the wildfire.
  if (phase.embersPerSec > 0) {
    hz.emberClock += dt * phase.embersPerSec;
    while (hz.emberClock >= 1) {
      hz.emberClock -= 1;
      hz.embers.push({ kind: 'ember', x: 60 + rng() * (SKY.w - 120), y: SKY.h + 12, vy: -(210 + rng() * 150), wob: rng() * 6.28, passed: false });
      hz.spawned.ember++;
    }
  }
  for (const e of hz.embers) {
    e.y += e.vy * dt;
    e.wob += dt * 3;
    e.x += Math.sin(e.wob) * 40 * dt;
    if (!e.passed && e.y < m.y) {
      e.passed = true;
      const d = Math.abs(e.x - m.x) - EMBER.radius - MOTH.hit;
      if (d >= 0 && d < CLOSE * 0.6) onClose(m.x, m.y, 'EMBER');
    }
  }
  hz.embers = hz.embers.filter((e) => e.y > -30);
}

function spawnFlame(run, phase) {
  const big = !!phase.big;
  const p = openSpot(run, 230, 150);
  run.hz.spawned.flame++;
  return {
    kind: 'flame',
    x: p.x,
    y: p.y,
    big,
    core: big ? FLAME.bigCore : FLAME.core,
    warm: big ? FLAME.bigWarm : FLAME.warm,
    age: 0,
    life: FLAME.life + run.rng() * 3,
    seed: run.rng() * 100,
  };
}

/** A spot away from the moth (by `fromMoth`) and from every other flame and zapper (by `apart`). */
function openSpot(run, fromMoth, apart) {
  const m = run.moth;
  let best = null;
  let bestScore = -Infinity;
  for (let i = 0; i < 24; i++) {
    const x = 110 + run.rng() * (SKY.w - 220);
    const y = 190 + run.rng() * (SKY.bottom - 230);
    let score = Math.min(dist(x, y, m.x, m.y) - fromMoth, 400);
    for (const f of run.hz.flames) score = Math.min(score, dist(x, y, f.x, f.y) - apart - 150);
    for (const z of run.hz.zappers) score = Math.min(score, dist(x, y, z.x, z.y) - apart - 120);
    if (score > bestScore) {
      bestScore = score;
      best = { x, y };
    }
    if (score > 0) break;
  }
  return best;
}

/** 0 while a flame kindles, 1 while it burns, back to 0 as it fades. */
export function flameGrowth(f) {
  if (f.age < FLAME.kindle) return f.age / FLAME.kindle;
  if (f.age > f.life - FLAME.fade) return Math.max(0, (f.life - f.age) / FLAME.fade);
  return 1;
}

export function flameIsHot(f) {
  return f.age >= FLAME.kindle && f.age <= f.life - FLAME.fade;
}

/**
 * The flame's solid shape: a rounded cone, the hull of a ball of fire and a smaller circle above it. It is drawn
 * from these two circles (render.js flamePath) and hit-tested against the same hull (inFlame).
 */
export function flameCircles(f) {
  const r = f.core * flameGrowth(f);
  return [
    { x: f.x, y: f.y, r },
    { x: f.x, y: f.y - r * 1.25, r: r * 0.42 },
  ];
}

/**
 * True when a circle of radius `pad` at (x, y) touches the flame's rounded cone. The hull of two discs is the union
 * of the discs between them with the radius blended in step, so the test walks that line.
 */
export function inFlame(f, x, y, pad) {
  const [a, b] = flameCircles(f);
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    const cx = a.x + (b.x - a.x) * t;
    const cy = a.y + (b.y - a.y) * t;
    const r = a.r + (b.r - a.r) * t;
    if (dist(x, y, cx, cy) < r + pad) return true;
  }
  return false;
}

export function zapperState(z) {
  const cycle = ZAPPER.idle + ZAPPER.charge + ZAPPER.zap;
  const c = z.clock % cycle;
  if (c < ZAPPER.idle) return { name: 'idle', p: c / ZAPPER.idle };
  if (c < ZAPPER.idle + ZAPPER.charge) return { name: 'charge', p: (c - ZAPPER.idle) / ZAPPER.charge };
  return { name: 'zap', p: (c - ZAPPER.idle - ZAPPER.charge) / ZAPPER.zap };
}

export function swatSlamming(s) {
  return s.t >= SWAT.warn && s.t < SWAT.warn + SWAT.slam;
}

export function dist(ax, ay, bx, by) {
  return Math.hypot(ax - bx, ay - by);
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}
