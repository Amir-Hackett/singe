/**
 * A small seeded random generator (mulberry32): returns a function giving numbers in [0, 1). Every random choice
 * in a run (where flames kindle, where zappers hang, swatter angles, embers) comes from it, so the same seed and the
 * same keys always play the same run, and every screenshot can be made again exactly.
 */
export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
