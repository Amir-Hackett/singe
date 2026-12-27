export function flyMoth(moth, keys, dt) {
  // The player's one action: arrow keys steer a fluttering moth, with a little drift so it feels like flight.
  const ax = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
  const ay = (keys.down ? 1 : 0) - (keys.up ? 1 : 0);
  const len = Math.hypot(ax, ay) || 1;
  moth.vx += (ax / len) * MOTH.accel * dt;
  moth.vy += (ay / len) * MOTH.accel * dt;
  const keep = Math.max(0, 1 - MOTH.drag * dt);
  if (ax === 0) moth.vx *= keep;
  if (ay === 0) moth.vy *= keep;
  const speed = Math.hypot(moth.vx, moth.vy);
  if (speed > MOTH.maxSpeed) {
    moth.vx *= MOTH.maxSpeed / speed;
    moth.vy *= MOTH.maxSpeed / speed;
  }
  moth.x = clamp(moth.x + moth.vx * dt, SKY.left, SKY.right);
  moth.y = clamp(moth.y + moth.vy * dt, SKY.top, SKY.bottom);
  if (moth.x === SKY.left || moth.x === SKY.right) moth.vx = 0;
  if (moth.y === SKY.top || moth.y === SKY.bottom) moth.vy = 0;
  moth.flap += dt * (13 + Math.hypot(moth.vx, moth.vy) * 0.025);
  moth.tilt = (moth.vx / MOTH.maxSpeed) * 0.28;
  moth.safe = Math.max(0, moth.safe - dt);
}

/** The moth: drawn at `scale`, its body (head and fuzzy thorax) fills a circle of `hit` pixels, which is its hitbox. */
export const MOTH = { scale: 1.6, bodyRadius: 27, hit: 43.2, accel: 2700, maxSpeed: 440, drag: 7, safeAfterHit: 1.6 };

/** The night sky the moth flies in: the whole 1280 x 720 frame, kept clear of the HUD bands. */
export const SKY = { w: 1280, h: 720, left: 50, right: 1230, top: 128, bottom: 566 };

export function newMoth() {
  return { x: SKY.w / 2, y: 430, vx: 0, vy: 0, flap: 0, tilt: 0, safe: 0, mood: 'calm', lookX: 0, lookY: 0 };
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}
