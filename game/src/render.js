export function drawMoth(ctx, x, y, s, look) {
  // The player: a fat, fuzzy night moth with big eyes, drawn in code. Its head and thorax fill MOTH.bodyRadius.
  const { flap = 0, tilt = 0, mood = 'calm', heat = 0, lookX = 0, lookY = 0.3, alpha = 1, soot = 0, hotSide = 0, singe = 0, fire = 0 } = look;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(s, s);
  ctx.globalAlpha *= alpha;
  const beat = Math.sin(flap);
  const warm = Math.min(1, heat * 0.25);
  const wingIn = mix('#eafff6', '#fff0b8', warm);
  const wingOut = mix('#19c98e', '#ff8a1f', warm);
  const glow = mix('#5dffc4', '#ff8a1f', warm);
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side, 0.8 + 0.2 * beat);
    ctx.rotate(-0.12 * beat);
    ctx.shadowColor = glow;
    ctx.shadowBlur = 22;
    // Hind wing.
    ctx.beginPath();
    ctx.moveTo(6, 8);
    ctx.bezierCurveTo(30, 10, 54, 30, 44, 50);
    ctx.bezierCurveTo(34, 64, 12, 44, 4, 18);
    ctx.closePath();
    ctx.fillStyle = radial(ctx, 8, 10, 2, 56, wingIn, wingOut);
    ctx.fill();
    // Fore wing.
    ctx.beginPath();
    ctx.moveTo(6, -6);
    ctx.bezierCurveTo(24, -40, 62, -58, 80, -40);
    ctx.bezierCurveTo(92, -26, 78, 6, 54, 16);
    ctx.bezierCurveTo(36, 22, 16, 14, 6, 8);
    ctx.closePath();
    ctx.fillStyle = radial(ctx, 8, -4, 4, 86, wingIn, wingOut);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.stroke();
    if (side === hotSide && singe > 0) {
      // The wing nearest the flame singes: a hot glowing edge and scorch marks at its tip.
      ctx.save();
      ctx.shadowColor = '#ff6a1f';
      ctx.shadowBlur = 26 * singe;
      ctx.strokeStyle = `rgba(255,${Math.round(200 - 80 * singe)},60,${0.5 + 0.5 * singe})`;
      ctx.lineWidth = 3 + 3 * singe;
      ctx.stroke();
      ctx.clip();
      ctx.shadowBlur = 0;
      const burn = ctx.createRadialGradient(84, -32, 2, 84, -32, 40 * singe + 6);
      burn.addColorStop(0, `rgba(70,20,10,${0.85 * singe})`);
      burn.addColorStop(0.5, `rgba(255,110,30,${0.55 * singe})`);
      burn.addColorStop(1, 'rgba(255,150,40,0)');
      ctx.fillStyle = burn;
      ctx.fillRect(30, -70, 70, 90);
      ctx.restore();
    }
    if (fire > 0) {
      // Glow earned at the edge of bursting: golden fire at both wingtips, bigger with each glow.
      ctx.save();
      ctx.shadowColor = '#ffe35c';
      ctx.shadowBlur = 18 + 6 * fire;
      ctx.fillStyle = 'rgba(255,227,92,0.9)';
      const g = 5 + 3 * fire;
      flamePath(ctx, { x: 80, y: -40, r: g }, { x: 86, y: -40 - g * 2.6, r: g * 0.25 });
      ctx.fill();
      ctx.fillStyle = '#fffbe0';
      flamePath(ctx, { x: 80, y: -40, r: g * 0.5 }, { x: 84, y: -40 - g * 1.6, r: g * 0.15 });
      ctx.fill();
      ctx.restore();
    }
    // Vein lines and the eyespot.
    ctx.strokeStyle = 'rgba(10,90,70,0.35)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(10, -2);
    ctx.quadraticCurveTo(40, -24, 72, -38);
    ctx.moveTo(10, 4);
    ctx.quadraticCurveTo(44, 0, 70, -8);
    ctx.stroke();
    ctx.fillStyle = '#ff5fa8';
    ctx.beginPath();
    ctx.arc(52, -18, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2a0b4a';
    ctx.beginPath();
    ctx.arc(52.5, -18, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Antennae, feathered.
  ctx.strokeStyle = '#fff4d8';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * 7, -21);
    ctx.quadraticCurveTo(side * 14, -44, side * 31, -50);
    ctx.stroke();
    ctx.lineWidth = 1.4;
    for (let k = 0.25; k < 1; k += 0.15) {
      const px = side * (7 + 24 * k);
      const py = -21 - 29 * Math.sin(k * 1.4);
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + side * 5, py - 3);
      ctx.moveTo(px, py);
      ctx.lineTo(px - side * 1, py - 6);
      ctx.stroke();
    }
    ctx.lineWidth = 2.2;
  }
  // Fuzzy body: a small abdomen under a big round head (together they fill MOTH.bodyRadius, the hitbox).
  const fur = mix('#fff3df', '#5a4a52', soot);
  const furDark = mix('#e7c9ff', '#3a2a34', soot);
  ctx.shadowColor = glow;
  ctx.shadowBlur = 18;
  ctx.fillStyle = furDark;
  fuzz(ctx, 0, 14, 10, 10, 16, 2.6);
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(160,110,200,0.6)';
  ctx.lineWidth = 2;
  for (let k = 0; k < 2; k++) {
    ctx.beginPath();
    ctx.ellipse(0, 15 + k * 4.5, 8 - k * 2.5, 2.6, 0, 0.15, Math.PI - 0.15);
    ctx.stroke();
  }
  ctx.shadowColor = glow;
  ctx.shadowBlur = 16;
  ctx.fillStyle = fur;
  fuzz(ctx, 0, -6, 19, 17, 24, 3);
  ctx.shadowBlur = 0;
  drawFace(ctx, mood, lookX, lookY);
  ctx.restore();
}

/**
 * The moth's face, big enough to read across a room: shiny eyes that follow the flame, and a face that reacts to
 * play: delighted while basking, delighted and worried (brows up, a bead of sweat) when hot, wide-eyed near danger,
 * X-eyed when hit.
 */
function drawFace(ctx, mood, lookX, lookY) {
  const ex = 8.2;
  const ey = -8;
  const ink = '#1a0630';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // Blush.
  ctx.fillStyle = mood === 'hot' ? 'rgba(255,70,60,0.8)' : 'rgba(255,110,170,0.6)';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(side * 13.5, 2, 3.6, 2.3, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (mood === 'hurt') {
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.8;
    for (const side of [-1, 1]) {
      const cx = side * ex;
      ctx.beginPath();
      ctx.moveTo(cx - 4.5, ey - 4.5);
      ctx.lineTo(cx + 4.5, ey + 4.5);
      ctx.moveTo(cx + 4.5, ey - 4.5);
      ctx.lineTo(cx - 4.5, ey + 4.5);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(-5, 5);
    ctx.quadraticCurveTo(-2.5, 2, 0, 5);
    ctx.quadraticCurveTo(2.5, 8, 5, 5);
    ctx.stroke();
    return;
  }
  // Big shiny eyes: a dark rim, white, a large pupil that looks toward the flame (or the danger), two highlights.
  const r = 7.6;
  const pr = mood === 'scared' ? 3 : 4.9;
  for (const side of [-1, 1]) {
    const cx = side * ex;
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.arc(cx, ey, r + 1.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx, ey, r, 0, Math.PI * 2);
    ctx.fill();
    const px = cx + lookX * (r - pr - 0.6);
    const py = ey + lookY * (r - pr - 0.6);
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(px - pr * 0.38, py - pr * 0.42, pr * 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(px + pr * 0.4, py + pr * 0.35, pr * 0.18, 0, Math.PI * 2);
    ctx.fill();
  }
  // Brows: raised and worried when hot or scared.
  if (mood === 'hot' || mood === 'scared') {
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.4;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(side * 3.5, ey - r - 3.5);
      ctx.quadraticCurveTo(side * 8, ey - r - 6.5, side * 13, ey - r - 3);
      ctx.stroke();
    }
  }
  // Mouth.
  ctx.strokeStyle = ink;
  ctx.fillStyle = ink;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  if (mood === 'scared') {
    ctx.ellipse(0, 5, 2.8, 3.4, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (mood === 'bask' || mood === 'hot') {
    // An open, delighted grin with a pink tongue.
    ctx.moveTo(-5.5, 2.5);
    ctx.quadraticCurveTo(0, 3.6, 5.5, 2.5);
    ctx.quadraticCurveTo(4.5, 9.5, 0, 9.5);
    ctx.quadraticCurveTo(-4.5, 9.5, -5.5, 2.5);
    ctx.fill();
    ctx.fillStyle = '#ff6f9c';
    ctx.beginPath();
    ctx.ellipse(0, 7.6, 2.8, 1.7, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.arc(0, 2.5, 4.2, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
  }
  if (mood === 'hot') {
    // A bead of sweat: loving the heat, a little worried about it.
    ctx.fillStyle = '#8fe9ff';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(19, -22);
    ctx.quadraticCurveTo(24.5, -14, 19, -12);
    ctx.quadraticCurveTo(13.5, -14, 19, -22);
    ctx.fill();
    ctx.stroke();
  }
}

import { MOTH, SKY } from './moth.js';
import { EMBER, SWAT, ZAPPER, flameCircles, flameGrowth, flameIsHot, swatSlamming, zapperState } from './hazards.js';
import { closeness } from './scoring.js';
import { PHASES } from './phases.js';

/** The world: the night, the light pools, every hazard, the moth and the score popups. */
export function drawWorld(ctx, run, clock, opts = {}) {
  ctx.save();
  if (run.shake > 0 && !opts.still) {
    const k = run.shake;
    ctx.translate(Math.sin(clock * 91) * k * 0.6, Math.cos(clock * 77) * k * 0.6);
  }
  drawNight(ctx, run, clock);
  for (const f of run.hz.flames) drawLightPool(ctx, f);
  for (const f of run.hz.flames) drawWarmRing(ctx, f, run.moth);
  for (const z of run.hz.zappers) drawZapperRange(ctx, z, clock);
  for (const s of run.hz.swats) if (!s.slammed) drawSwatTarget(ctx, s, clock);
  for (const f of run.hz.flames) drawFlame(ctx, f, clock);
  for (const z of run.hz.zappers) drawZapper(ctx, z, clock);
  for (const s of run.hz.swats) if (!s.slammed) drawSwatterFalling(ctx, s);
  for (const e of run.hz.embers) drawEmber(ctx, e);
  if (!opts.hideMoth) {
    const m = run.moth;
    const blink = m.safe > 0 && !run.over && Math.floor(m.safe * 12) % 2 === 0;
    const heat = Math.min(1, run.heat);
    drawMoth(ctx, m.x, m.y, MOTH.scale, { flap: m.flap, tilt: m.tilt, mood: run.over && run.lives <= 0 ? 'hurt' : m.mood, heat, lookX: m.lookX, lookY: m.lookY, alpha: blink ? 0.35 : 1, soot: run.over && run.lives <= 0 ? 0.6 : 0, hotSide: m.lookX >= 0 ? 1 : -1, singe: Math.max(0, (heat - 0.45) / 0.55), fire: run.glow });
  }
  for (const s of run.hz.swats) if (s.slammed) drawSwatter(ctx, s);
  drawGroundFire(ctx, run, clock);
  if (!opts.hidePopups) drawPopups(ctx, run);
  ctx.restore();
  if (run.flash > 0) {
    ctx.save();
    ctx.globalAlpha = Math.min(0.55, run.flash * 0.6);
    ctx.fillStyle = run.flashColor;
    ctx.fillRect(0, 0, SKY.w, SKY.h);
    ctx.restore();
  }
}

/** A saturated violet night that warms toward red as the phases go on, with drifting dust and fern silhouettes. */
export function drawNight(ctx, run, clock) {
  const p = Math.min(1, run.t / 60);
  const g = ctx.createLinearGradient(0, 0, 0, SKY.h);
  g.addColorStop(0, mix('#24054a', '#2c0434', p));
  g.addColorStop(0.55, mix('#4e0d6e', '#5a0a44', p));
  g.addColorStop(1, mix('#8a1866', '#9a1e2a', p));
  ctx.fillStyle = g;
  ctx.fillRect(-40, -40, SKY.w + 80, SKY.h + 80);
  // A pale moon: the light every moth really wants.
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const moon = ctx.createRadialGradient(1090, 96, 10, 1090, 96, 170);
  moon.addColorStop(0, 'rgba(255,220,255,0.55)');
  moon.addColorStop(0.25, 'rgba(255,170,240,0.18)');
  moon.addColorStop(1, 'rgba(255,120,220,0)');
  ctx.fillStyle = moon;
  ctx.fillRect(900, -80, 380, 360);
  // Dust motes.
  for (let i = 0; i < 46; i++) {
    const x = (i * 283.7 + clock * (8 + (i % 5) * 4)) % SKY.w;
    const y = (i * 131.3 + Math.sin(clock * 0.7 + i) * 14 + SKY.h) % SKY.h;
    ctx.fillStyle = `rgba(255,${200 + (i % 3) * 20},255,${0.12 + (i % 4) * 0.05})`;
    ctx.beginPath();
    ctx.arc(x, y, 1.2 + (i % 3) * 0.7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  // Fern silhouettes along the ground.
  ctx.fillStyle = mix('#1c0430', '#2a0614', p);
  ctx.beginPath();
  ctx.moveTo(0, SKY.h);
  for (let x = 0; x <= SKY.w; x += 32) {
    const h = 34 + 22 * Math.sin(x * 0.021) + 14 * Math.sin(x * 0.067 + 1);
    ctx.lineTo(x, SKY.h - h);
    ctx.lineTo(x + 16, SKY.h - h * 0.55);
  }
  ctx.lineTo(SKY.w, SKY.h);
  ctx.closePath();
  ctx.fill();
}

function drawLightPool(ctx, f) {
  const k = flameGrowth(f);
  if (k <= 0) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const r = f.warm * 1.35;
  const g = ctx.createRadialGradient(f.x, f.y, 4, f.x, f.y, r);
  g.addColorStop(0, `rgba(255,150,50,${0.36 * k})`);
  g.addColorStop(0.45, `rgba(255,80,40,${0.12 * k})`);
  g.addColorStop(1, 'rgba(255,60,40,0)');
  ctx.fillStyle = g;
  ctx.fillRect(f.x - r, f.y - r, r * 2, r * 2);
  ctx.restore();
}

/** The bask zone: a ring of warm dashes; brighter while the moth is in it. */
function drawWarmRing(ctx, f, m) {
  if (!flameIsHot(f)) return;
  const inside = closeness(f, m) > 0;
  ctx.save();
  // The zone that pays: a soft gold disc out to the warm ring, so the burning core reads as the danger inside it.
  const zone = ctx.createRadialGradient(f.x, f.y, f.core, f.x, f.y, f.warm);
  zone.addColorStop(0, `rgba(255,210,90,${inside ? 0.3 : 0.2})`);
  zone.addColorStop(1, `rgba(255,190,80,${inside ? 0.14 : 0.07})`);
  ctx.fillStyle = zone;
  ctx.beginPath();
  ctx.arc(f.x, f.y, f.warm, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = inside ? 'rgba(255,225,130,0.95)' : 'rgba(255,200,110,0.55)';
  ctx.lineWidth = inside ? 4.5 : 3;
  ctx.setLineDash([12, 10]);
  ctx.stroke();
  ctx.restore();
}

/** A candle flame (or, in the wildfire, a bonfire): its solid fire is exactly flameCircles. */
export function drawFlame(ctx, f, clock) {
  const k = flameGrowth(f);
  const [ball, tongue] = flameCircles(f);
  // The candle or the logs under it.
  ctx.save();
  if (f.big) {
    ctx.strokeStyle = '#3a1208';
    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(f.x - f.core * 1.2, f.y + f.core * 1.15);
    ctx.lineTo(f.x + f.core * 1.2, f.y + f.core * 0.75);
    ctx.moveTo(f.x + f.core * 1.2, f.y + f.core * 1.15);
    ctx.lineTo(f.x - f.core * 1.2, f.y + f.core * 0.75);
    ctx.stroke();
  } else {
    const w = f.core * 0.9;
    const top = f.y + f.core * 0.8;
    const wax = ctx.createLinearGradient(f.x - w, 0, f.x + w, 0);
    wax.addColorStop(0, '#ffc9a0');
    wax.addColorStop(0.5, '#fff3e0');
    wax.addColorStop(1, '#e89a8a');
    ctx.fillStyle = wax;
    ctx.beginPath();
    ctx.roundRect(f.x - w, top, w * 2, 60, [6, 6, 2, 2]);
    ctx.fill();
    ctx.fillStyle = '#fff8ee';
    ctx.beginPath();
    ctx.ellipse(f.x - w * 0.45, top + 8, 4, 9, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  if (f.age < FLAME_KINDLE_SHOW && k < 1 && f.age < f.life * 0.5) {
    // Kindling: a spark and a dashed circle where the fire is about to be.
    ctx.save();
    ctx.strokeStyle = 'rgba(255,220,120,0.8)';
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.core, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  if (k <= 0.02) return;
  ctx.save();
  // Decorative tip above the solid fire (a glow only, never solid).
  const flick = Math.sin(clock * 13 + f.seed) * 0.12 + Math.sin(clock * 7.3 + f.seed * 2) * 0.08;
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = 'rgba(255,120,30,0.35)';
  ctx.beginPath();
  ctx.moveTo(tongue.x - tongue.r, tongue.y);
  ctx.quadraticCurveTo(tongue.x - tongue.r * 0.3, tongue.y - tongue.r * (2.1 + flick), tongue.x + flick * 10, tongue.y - tongue.r * (2.6 + flick));
  ctx.quadraticCurveTo(tongue.x + tongue.r * 0.3, tongue.y - tongue.r * (2.1 - flick), tongue.x + tongue.r, tongue.y);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  // The solid fire: the rounded cone of the two circles, layered hot to white, each inner layer sitting low.
  ctx.shadowColor = '#ff6a00';
  ctx.shadowBlur = 34;
  const layers = [
    ['#ff3d00', 1],
    ['#ff8a00', 0.78],
    ['#ffd23f', 0.56],
    ['#fffbe6', 0.32],
  ];
  for (const [color, scale] of layers) {
    const drop = ball.r * (1 - scale) * 0.5;
    ctx.fillStyle = color;
    flamePath(ctx, { x: ball.x, y: ball.y + drop, r: ball.r * scale }, { x: tongue.x, y: tongue.y + drop * 1.6, r: tongue.r * scale });
    ctx.fill();
    ctx.shadowBlur = 0;
  }
  ctx.restore();
}

/** The hull of two circles, the lower one larger: the solid shape of a flame. */
export function flamePath(ctx, a, b) {
  const h = a.y - b.y;
  const s = Math.min(0.999, (a.r - b.r) / Math.max(h, 1e-6));
  const al = Math.asin(s);
  ctx.beginPath();
  ctx.arc(b.x, b.y, b.r, -al, al - Math.PI, true);
  ctx.arc(a.x, a.y, a.r, Math.PI + al, -al, true);
  ctx.closePath();
}

const FLAME_KINDLE_SHOW = 1.2;

function drawZapperRange(ctx, z, clock) {
  const st = zapperState(z);
  const R = ZAPPER.range;
  ctx.save();
  if (st.name === 'idle') {
    ctx.strokeStyle = 'rgba(92,208,255,0.28)';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 10]);
    ctx.beginPath();
    ctx.arc(z.x, z.y, R, 0, Math.PI * 2);
    ctx.stroke();
  } else if (st.name === 'charge') {
    // The warning: the ring fills clockwise as the zapper charges.
    ctx.fillStyle = `rgba(92,208,255,${0.08 + 0.14 * st.p})`;
    ctx.beginPath();
    ctx.arc(z.x, z.y, R, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(160,235,255,0.55)';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 8]);
    ctx.lineDashOffset = -clock * 60;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = '#bff3ff';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(z.x, z.y, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * st.p);
    ctx.stroke();
  } else {
    // The zap: the whole ring is deadly, lightning to its edge.
    ctx.shadowColor = '#5cd0ff';
    ctx.shadowBlur = 30;
    ctx.fillStyle = 'rgba(120,220,255,0.38)';
    ctx.beginPath();
    ctx.arc(z.x, z.y, R, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#e8fbff';
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.lineWidth = 3;
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + Math.floor(clock * 30) * 0.7;
      ctx.beginPath();
      ctx.moveTo(z.x, z.y);
      for (let k = 1; k <= 5; k++) {
        const r = (R * k) / 5;
        const j = Math.sin(i * 12.9 + k * 7.1 + Math.floor(clock * 30)) * 0.22;
        ctx.lineTo(z.x + Math.cos(a + j) * r, z.y + Math.sin(a + j) * r);
      }
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawZapper(ctx, z, clock) {
  const st = zapperState(z);
  const live = st.name !== 'idle';
  ctx.save();
  ctx.strokeStyle = 'rgba(20,6,40,0.9)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(z.x, 0);
  ctx.lineTo(z.x, z.y - 34);
  ctx.stroke();
  ctx.shadowColor = '#5cd0ff';
  ctx.shadowBlur = live ? 34 : 16;
  ctx.fillStyle = '#0a1f46';
  ctx.beginPath();
  ctx.roundRect(z.x - 22, z.y - 30, 44, 60, 8);
  ctx.fill();
  ctx.shadowBlur = 0;
  const tube = ctx.createLinearGradient(z.x - 12, 0, z.x + 12, 0);
  tube.addColorStop(0, '#5cd0ff');
  tube.addColorStop(0.5, live ? '#ffffff' : '#c8f4ff');
  tube.addColorStop(1, '#5cd0ff');
  ctx.fillStyle = tube;
  ctx.fillRect(z.x - 11, z.y - 22, 22, 44);
  ctx.strokeStyle = '#0a1f46';
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(z.x + i * 8, z.y - 26);
    ctx.lineTo(z.x + i * 8, z.y + 26);
    ctx.stroke();
  }
  ctx.strokeStyle = '#8fe4ff';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(z.x - 22, z.y - 30, 44, 60, 8);
  ctx.stroke();
  if (st.name === 'charge' && Math.floor(clock * 16) % 2 === 0) {
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 30px "Arial Black", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', z.x, z.y - 44);
  }
  ctx.restore();
}

function drawSwatTarget(ctx, s, clock) {
  // The swatter's shadow darkening where it will land, ringed where it will hit.
  const p = Math.min(1, s.t / SWAT.warn);
  const R = SWAT.radius;
  ctx.save();
  ctx.fillStyle = `rgba(20,0,20,${0.25 + 0.4 * p})`;
  ctx.beginPath();
  ctx.arc(s.x, s.y, R * (0.6 + 0.4 * p), 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ff3d8b';
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 8]);
  ctx.lineDashOffset = clock * 60;
  ctx.beginPath();
  ctx.arc(s.x, s.y, R, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

/** The swatter during its warning: dropping from above toward its shadow, growing solid as it comes. */
function drawSwatterFalling(ctx, s) {
  const p = Math.min(1, s.t / SWAT.warn);
  const lift = (1 - p) * (1 - p) * 170;
  swatterShape(ctx, s.x + Math.cos(s.angle) * lift * 0.3, s.y - lift, SWAT.radius * (1.3 - 0.3 * p), s.angle, 0.3 + 0.45 * p);
}

/** A fly swatter: a round pink mesh head on a long handle. */
function swatterShape(ctx, x, y, R, angle, alpha) {
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.strokeStyle = '#ff8cc0';
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + Math.cos(angle) * R * 0.9, y + Math.sin(angle) * R * 0.9);
  ctx.lineTo(x + Math.cos(angle) * (R + 130), y + Math.sin(angle) * (R + 130));
  ctx.stroke();
  ctx.shadowColor = '#ff3d8b';
  ctx.shadowBlur = 30;
  ctx.fillStyle = 'rgba(255,61,139,0.92)';
  ctx.beginPath();
  ctx.arc(x, y, R, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = 'rgba(80,0,40,0.55)';
  ctx.lineWidth = 3;
  for (let g = -R; g <= R; g += 15) {
    ctx.beginPath();
    ctx.moveTo(x + g, y - R);
    ctx.lineTo(x + g, y + R);
    ctx.moveTo(x - R, y + g);
    ctx.lineTo(x + R, y + g);
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = '#ffd6e8';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(x, y, R, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

/** The swatter coming down: its mesh head is exactly the SWAT.radius circle that hits. */
function drawSwatter(ctx, s) {
  const after = s.t - SWAT.warn;
  const R = SWAT.radius;
  ctx.save();
  if (swatSlamming(s)) {
    swatterShape(ctx, s.x, s.y, R, s.angle, 1);
  } else {
    // The impact ring after the slam.
    const k = (after - SWAT.slam) / SWAT.linger;
    ctx.strokeStyle = `rgba(255,140,192,${1 - k})`;
    ctx.lineWidth = 6 * (1 - k);
    ctx.beginPath();
    ctx.arc(s.x, s.y, R * (1 + k * 0.5), 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

/** A rising ember: a hot ball (the EMBER.radius circle that hits) trailing a flame tail below it. */
function drawEmber(ctx, e) {
  const r = EMBER.radius;
  ctx.save();
  ctx.translate(e.x, e.y);
  ctx.rotate(-Math.cos(e.wob) * 0.15);
  ctx.scale(1, -1);
  ctx.shadowColor = '#ff4d1f';
  ctx.shadowBlur = 20;
  ctx.fillStyle = 'rgba(255,90,30,0.85)';
  flamePath(ctx, { x: 0, y: 0, r }, { x: 0, y: -r * 3.4, r: r * 0.2 });
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#ffb02e';
  flamePath(ctx, { x: 0, y: 0, r: r * 0.75 }, { x: 0, y: -r * 2.2, r: r * 0.15 });
  ctx.fill();
  ctx.fillStyle = '#fff4c0';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** The wildfire's rising glow along the ground in the last phase. */
function drawGroundFire(ctx, run, clock) {
  const wild = PHASES[PHASES.length - 1];
  if (run.t < wild.from) return;
  const k = Math.min(1, (run.t - wild.from) / 3);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createLinearGradient(0, SKY.h - 120, 0, SKY.h);
  g.addColorStop(0, 'rgba(255,80,20,0)');
  g.addColorStop(1, `rgba(255,110,30,${0.55 * k})`);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, SKY.h);
  for (let x = 0; x <= SKY.w; x += 20) ctx.lineTo(x, SKY.h - 70 - 30 * Math.sin(x * 0.03 + clock * 6) * Math.sin(x * 0.011 - clock * 2));
  ctx.lineTo(SKY.w, SKY.h);
  ctx.fill();
  ctx.restore();
}

function drawPopups(ctx, run) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.lineJoin = 'round';
  for (const p of run.popups) {
    const k = p.t / p.life;
    const rise = (p.below ? -30 : 40) * Math.sqrt(k);
    const pop = k < 0.12 ? 0.7 + (k / 0.12) * 0.45 : 1.15 - Math.min(0.15, (k - 0.12) * 0.5);
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
    ctx.font = `900 ${Math.round(p.size * pop)}px "Arial Black", "Arial", sans-serif`;
    const x = Math.min(SKY.w - 190, Math.max(190, run.moth.x));
    const y = Math.max(150, Math.min(SKY.h - 70, run.moth.y + p.off)) - rise;
    ctx.lineWidth = 7;
    ctx.strokeStyle = '#1a0630';
    ctx.strokeText(p.text, x, y);
    ctx.shadowColor = p.color;
    ctx.shadowBlur = 14;
    ctx.fillStyle = p.color;
    ctx.fillText(p.text, x, y);
    ctx.shadowBlur = 0;
  }
  ctx.restore();
}

/** A fuzzy ellipse: a ring of little tufts around a filled core. */
function fuzz(ctx, cx, cy, rx, ry, tufts, tr) {
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < tufts; i++) {
    const a = (i / tufts) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, tr, 0, Math.PI * 2);
    ctx.fill();
  }
}

function radial(ctx, x, y, r0, r1, inner, outer) {
  const g = ctx.createRadialGradient(x, y, r0, x, y, r1);
  g.addColorStop(0, inner);
  g.addColorStop(1, outer);
  return g;
}

/** Mixes two #rrggbb colours. */
export function mix(a, b, t) {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (shift) => Math.round(((pa >> shift) & 255) * (1 - t) + ((pb >> shift) & 255) * t);
  return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
}
