export const PHASES = [
  // Rising difficulty, in kind and not only speed: each phase adds a new hazard that changes how you move.
  { name: 'CANDLELIGHT', from: 0, flames: 3, zappers: 0, swatEvery: 0, embersPerSec: 0, heatScale: 1, color: '#ffd23f' },
  { name: 'PORCH LIGHTS', from: 15, flames: 3, zappers: 1, swatEvery: 0, embersPerSec: 0, heatScale: 1.1, color: '#5cd0ff' },
  { name: 'THE SWATTER', from: 30, flames: 3, zappers: 2, swatEvery: 2.3, embersPerSec: 0, heatScale: 1.2, color: '#ff3d8b' },
  { name: 'WILDFIRE', from: 50, flames: 4, zappers: 2, swatEvery: 1.6, embersPerSec: 3.5, heatScale: 1.45, big: true, color: '#ff6a1f' },
];

import { ZAPPER } from './hazards.js';

export function phaseAt(t) {
  let index = 0;
  for (let i = 0; i < PHASES.length; i++) if (t >= PHASES[i].from) index = i;
  return { index, ...PHASES[index] };
}

/**
 * The difficulty measure the tests hold the game to: hazard events per 10 seconds that can end a life
 * (zaps, swats and embers; flames are always there).
 */
export function dangerPer10s(phase) {
  const zapCycle = ZAPPER.idle + ZAPPER.charge + ZAPPER.zap;
  return phase.zappers * (10 / zapCycle) + (phase.swatEvery > 0 ? 10 / phase.swatEvery : 0) + phase.embersPerSec * 10;
}
