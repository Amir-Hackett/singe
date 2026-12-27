export function drawHud(ctx, run, clock) {
  // The HUD: score and multiplier, seconds left, the phase by name, the heat gauge and the lives.
  const phase = PHASES[run.phase];
  ctx.save();
  const band = ctx.createLinearGradient(0, 0, 0, 120);
  band.addColorStop(0, 'rgba(16,0,32,0.78)');
  band.addColorStop(1, 'rgba(16,0,32,0)');
  ctx.fillStyle = band;
  ctx.fillRect(0, 0, SKY.w, 120);
  const low = ctx.createLinearGradient(0, SKY.h - 90, 0, SKY.h);
  low.addColorStop(0, 'rgba(16,0,32,0)');
  low.addColorStop(1, 'rgba(16,0,32,0.75)');
  ctx.fillStyle = low;
  ctx.fillRect(0, SKY.h - 90, SKY.w, 90);

  // Score and multiplier.
  label(ctx, 'SCORE', 34, 34, 'left', '#ffcf8a');
  const score = Math.floor(run.score).toLocaleString('en-US');
  big(ctx, score, 32, 90, 60, 'left', '#ffffff', '#ff8a1f');
  ctx.font = `900 60px ${FONT}`;
  const sw = ctx.measureText(score).width;
  const mult = multiplier(run.heat, run.glow);
  const bx0 = Math.max(200, 32 + sw + 52);
  badge(ctx, bx0, 70, 38, `x${mult}`, mult >= 4 ? '#ff5a1f' : mult >= 2 ? '#ff9a1f' : '#9a6bd6');
  // Glow earned: one small flame per glow, beside the multiplier it props up.
  for (let i = 0; i < run.glow; i++) {
    const gx = bx0 + 62 + i * 30;
    ctx.save();
    ctx.shadowColor = '#ffe35c';
    ctx.shadowBlur = 16;
    ctx.fillStyle = '#ffe35c';
    flamePath(ctx, { x: gx, y: 80, r: 11 }, { x: gx, y: 52, r: 3 });
    ctx.fill();
    ctx.restore();
  }

  // Seconds left.
  const left = Math.max(0, Math.ceil(RUN_SECONDS - run.t - 1e-9));
  const hurry = left <= 10 && !run.over;
  const pulse = hurry ? 1 + 0.12 * Math.max(0, Math.sin(clock * Math.PI * 2)) : 1;
  label(ctx, 'SECONDS', SKY.w / 2, 34, 'center', hurry ? '#ff9a9a' : '#ffcf8a');
  ctx.save();
  ctx.translate(SKY.w / 2, 70);
  ctx.scale(pulse, pulse);
  big(ctx, String(left), 0, 22, 66, 'center', hurry ? '#ff4d4d' : '#ffffff', hurry ? '#ff2020' : '#ff8a1f');
  ctx.restore();

  // Phase by name.
  label(ctx, `PHASE ${run.phase + 1} OF ${PHASES.length}`, SKY.w - 34, 34, 'right', '#ffcf8a');
  big(ctx, phase.name, SKY.w - 32, 84, 42, 'right', '#ffffff', phase.color);

  // Heat gauge: the multiplier and the fuse in one bar.
  const bw = 560;
  const bx = SKY.w / 2 - bw / 2;
  const by = SKY.h - 46;
  const heat = Math.min(1, run.heat);
  label(ctx, 'HEAT', bx - 16, by + 21, 'right', '#ffcf8a');
  ctx.fillStyle = 'rgba(20,4,36,0.85)';
  ctx.beginPath();
  ctx.roundRect(bx - 4, by - 4, bw + 8, 34, 17);
  ctx.fill();
  const fill = ctx.createLinearGradient(bx, 0, bx + bw, 0);
  fill.addColorStop(0, '#ffe066');
  fill.addColorStop(0.55, '#ff8a1f');
  fill.addColorStop(1, '#ff1f3d');
  ctx.fillStyle = fill;
  ctx.shadowColor = '#ff6a1f';
  ctx.shadowBlur = heat > 0.8 ? 26 : 12;
  ctx.beginPath();
  ctx.roundRect(bx, by, Math.max(26, bw * heat), 26, 13);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(20,4,36,0.9)';
  ctx.lineWidth = 3;
  for (let i = 1; i < MAX_MULT; i++) {
    ctx.beginPath();
    ctx.moveTo(bx + (bw * i) / MAX_MULT, by);
    ctx.lineTo(bx + (bw * i) / MAX_MULT, by + 26);
    ctx.stroke();
  }
  const warn = heat > 0.8;
  label(ctx, warn ? 'TOO HOT!' : 'BURN', bx + bw + 16, by + 21, 'left', warn && Math.floor(clock * 6) % 2 ? '#ffffff' : '#ff6a6a');

  // Lives: little moths.
  for (let i = 0; i < LIVES; i++) {
    drawMoth(ctx, 60 + i * 74, SKY.h - 36, 0.42, { flap: 1.2, mood: 'calm', alpha: i < run.lives ? 1 : 0.18, lookY: 0.4 });
  }

  // A phase change: its name, big, for a moment.
  if (run.banner && run.banner.t < 1.8 && !run.over) {
    const k = run.banner.t / 1.8;
    ctx.globalAlpha = k > 0.75 ? (1 - k) / 0.25 : 1;
    label(ctx, run.banner.sub, SKY.w / 2, 170, 'center', '#ffffff');
    big(ctx, run.banner.text, SKY.w / 2, 234, 64, 'center', '#ffffff', phase.color);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

import { SKY } from './moth.js';
import { HAZARD_KINDS } from './hazards.js';
import { GLOW, MAX_MULT, multiplier } from './scoring.js';
import { PHASES } from './phases.js';
import { LIVES, RUN_SECONDS } from './run.js';
import { drawFlame, drawMoth, drawNight, drawWorld, flamePath } from './render.js';

/** The title: the game running behind, the moth huge beside its flame, the name in fire, the hook and the one key. */
export function drawTitle(ctx, attract, clock, best) {
  // A clean, glowing night: the game's own sky, lifted with a wide violet-magenta glow out to the corners.
  drawNight(ctx, { t: 6 }, clock);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const sky = ctx.createRadialGradient(640, 300, 60, 640, 360, 900);
  sky.addColorStop(0, 'rgba(150,40,170,0.55)');
  sky.addColorStop(0.55, 'rgba(110,30,150,0.35)');
  sky.addColorStop(1, 'rgba(90,20,140,0.3)');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, SKY.w, SKY.h);
  ctx.globalCompositeOperation = 'source-over';

  // The hero moment: the moth, huge, basking at a candle.
  const hero = { kind: 'flame', x: 965, y: 470, big: false, core: 64, warm: 230, age: 5, life: 1e9, seed: 3 };
  const pool = ctx.createRadialGradient(hero.x, hero.y, 10, hero.x, hero.y, 520);
  pool.addColorStop(0, 'rgba(255,160,60,0.55)');
  pool.addColorStop(0.4, 'rgba(255,80,60,0.2)');
  pool.addColorStop(1, 'rgba(255,60,60,0)');
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = pool;
  ctx.fillRect(0, 0, SKY.w, SKY.h);
  ctx.globalCompositeOperation = 'source-over';
  ctx.strokeStyle = 'rgba(255,220,130,0.8)';
  ctx.lineWidth = 4;
  ctx.setLineDash([14, 14]);
  ctx.lineDashOffset = -clock * 20;
  ctx.beginPath();
  ctx.arc(hero.x, hero.y, hero.warm, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  drawFlame(ctx, hero, clock);
  // The trade, told without words: delighted and a little worried, the wing nearest the flame starting to singe.
  const bob = Math.sin(clock * 2.2) * 8;
  drawMoth(ctx, 515, 488 + bob, 3.7, { flap: 1.3, tilt: 0.1, mood: 'hot', heat: 0.5, lookX: 0.9, lookY: 0.1, hotSide: 1, singe: 0.75 });

  // Popup from the hero moment: the idea paying off.
  ctx.textAlign = 'center';
  ctx.font = `900 34px ${FONT}`;
  ctx.lineJoin = 'round';
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#1a0630';
  ctx.strokeText('+480 SCORCHING x4', 1040, 336 + bob * 0.3);
  ctx.fillStyle = '#ffd23f';
  ctx.shadowColor = '#ffd23f';
  ctx.shadowBlur = 16;
  ctx.fillText('+480 SCORCHING x4', 1040, 336 + bob * 0.3);
  ctx.shadowBlur = 0;

  // The name, in fire.
  fireTitle(ctx, 'SINGE', SKY.w / 2, 182, 160, clock);
  ctx.textAlign = 'center';
  ctx.font = `900 29px ${FONT}`;
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#1a0630';
  const hook = 'FLY CLOSE TO THE FLAME. HEAT MULTIPLIES YOUR SCORE.';
  ctx.strokeText(hook, SKY.w / 2, 234);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(hook, SKY.w / 2, 234);
  ctx.strokeText('TOO MUCH HEAT AND YOU BURN.', SKY.w / 2, 271);
  ctx.fillStyle = '#ff6a3d';
  ctx.fillText('TOO MUCH HEAT AND YOU BURN.', SKY.w / 2, 271);

  // The one key prompt.
  const on = Math.floor(clock * 2.2) % 2 === 0;
  keycaps(ctx, 300, 640, on);
  ctx.textAlign = 'left';
  ctx.font = `900 34px ${FONT}`;
  ctx.lineWidth = 8;
  ctx.strokeText('PRESS AN ARROW KEY TO FLY', 400, 652);
  ctx.fillStyle = on ? '#ffffff' : '#ffe0a0';
  ctx.fillText('PRESS AN ARROW KEY TO FLY', 400, 652);

  // A thin strip of true totals.
  ctx.fillStyle = 'rgba(16,0,32,0.7)';
  ctx.fillRect(0, SKY.h - 30, SKY.w, 30);
  ctx.font = `900 17px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffcf8a';
  ctx.fillText(`${PHASES.length} PHASES  ·  ${HAZARD_KINDS.length} HAZARDS  ·  HEAT x1 TO x${MAX_MULT}  ·  ${LIVES} LIVES  ·  ${RUN_SECONDS} SECONDS  ·  M MUTES${best > 0 ? `  ·  BEST ${best.toLocaleString('en-US')}` : ''}`, SKY.w / 2, SKY.h - 9);
  ctx.restore();
}

/** Game over: the frozen last moment, what ended it, this run's story in tiles, a rank and the restart key. */
export function drawGameOver(ctx, run, clock) {
  drawWorld(ctx, run, clock, { still: true, hidePopups: true, hideMoth: true });
  ctx.save();
  ctx.fillStyle = 'rgba(22,0,40,0.66)';
  ctx.fillRect(0, 0, SKY.w, SKY.h);
  const survived = run.lives > 0;
  const head = survived ? 'YOU SURVIVED THE NIGHT' : run.cause;
  big(ctx, head, SKY.w / 2, 120, survived ? 64 : 84, 'center', '#ffffff', survived ? '#7dffd8' : causeColor(run.cause));
  label(ctx, endLine(run), SKY.w / 2, 180, 'center', '#ffcf8a');

  const rank = rankOf(run.score);
  const tiles = [
    ['SCORE', Math.floor(run.score).toLocaleString('en-US'), '#ffd23f'],
    [run.newBest ? 'NEW BEST!' : 'BEST', run.best.toLocaleString('en-US'), run.newBest ? '#7dffd8' : '#ffffff'],
    ['RANK', rank.name, rank.color],
    ['GLOW EARNED', `${run.glow} OF ${GLOW.max}`, '#ffe35c'],
    ['LONGEST BASK', `${run.longestChain.toFixed(1)}s`, '#ffb35c'],
    ['CLOSE CALLS', String(run.closeCalls), '#7dffd8'],
  ];
  const tw = 300;
  const th = 118;
  const gap = 22;
  const x0 = SKY.w / 2 - (tw * 3 + gap * 2) / 2;
  tiles.forEach(([name, value, color], i) => {
    const x = x0 + (i % 3) * (tw + gap);
    const y = 228 + Math.floor(i / 3) * (th + gap);
    ctx.fillStyle = 'rgba(40,6,70,0.92)';
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.shadowColor = color;
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.roundRect(x, y, tw, th, 18);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;
    label(ctx, name, x + tw / 2, y + 36, 'center', '#ffcf8a');
    big(ctx, value, x + tw / 2, y + 96, value.length > 7 ? 44 : 52, 'center', '#ffffff', color);
  });
  stars(ctx, SKY.w / 2, 548, rank.stars);
  // The moth itself: singed and X-eyed if the fire won, beaming if it lasted the night.
  drawMoth(ctx, 215, 598, 1.45, { flap: 1.1, tilt: survived ? 0.08 : -0.18, mood: survived ? 'bask' : 'hurt', heat: survived ? 0.3 : 0.9, soot: survived ? 0 : 0.55, lookY: 0.3, fire: run.glow });
  label(ctx, `PHASE REACHED: ${PHASES[run.phase].name}`, SKY.w / 2, 600, 'center', '#ffffff');
  const on = Math.floor(clock * 2.2) % 2 === 0;
  big(ctx, 'PRESS ENTER TO FLY AGAIN', SKY.w / 2, 668, 40, 'center', on ? '#ffffff' : '#ffe0a0', '#ff8a1f');
  ctx.restore();
}

export const FONT = '"Arial Black", "Helvetica Neue", Arial, sans-serif';

export const RANKS = [
  { name: 'SPARK', from: 0, stars: 1, color: '#c9a6ff' },
  { name: 'CANDLE', from: 2500, stars: 2, color: '#ffe066' },
  { name: 'TORCH', from: 5000, stars: 3, color: '#ffb35c' },
  { name: 'BONFIRE', from: 8000, stars: 4, color: '#ff8a1f' },
  { name: 'INFERNO', from: 12000, stars: 5, color: '#ff3d3d' },
];

export function rankOf(score) {
  let r = RANKS[0];
  for (const k of RANKS) if (score >= k.from) r = k;
  return r;
}

/** What happened, said as a sentence about this run. */
function endLine(run) {
  const left = Math.max(0, RUN_SECONDS - run.t);
  const when = left < 1 ? `with just ${left.toFixed(1)} seconds to go` : `with ${Math.ceil(left)} seconds to go`;
  if (run.lives > 0) return `Your moth flew all ${RUN_SECONDS} seconds and lived to bask again.`;
  if (run.cause === 'BURST INTO FLAME') return `Too much heat: your moth went up in flames ${when}.`;
  if (run.cause === 'SCORCHED') return `Your moth flew straight into the fire ${when}.`;
  if (run.cause === 'ZAPPED') return `The bug zapper got your moth ${when}.`;
  if (run.cause === 'SWATTED') return `The swatter flattened your moth ${when}.`;
  return `A rising ember caught your moth ${when}.`;
}

function causeColor(cause) {
  if (cause === 'ZAPPED') return '#5cd0ff';
  if (cause === 'SWATTED') return '#ff3d8b';
  return '#ff6a1f';
}

function stars(ctx, cx, cy, n) {
  for (let i = 0; i < 5; i++) {
    const x = cx + (i - 2) * 56;
    ctx.beginPath();
    for (let k = 0; k < 10; k++) {
      const r = k % 2 === 0 ? 22 : 9;
      const a = -Math.PI / 2 + (k * Math.PI) / 5;
      ctx.lineTo(x + Math.cos(a) * r, cy + Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fillStyle = i < n ? '#ffd23f' : 'rgba(255,255,255,0.15)';
    ctx.shadowColor = '#ff8a1f';
    ctx.shadowBlur = i < n ? 16 : 0;
    ctx.fill();
  }
  ctx.shadowBlur = 0;
}

/** Thick letters in fire: a dark outline, a hot gradient, a white-hot core and flame licks on top. */
function fireTitle(ctx, text, x, y, size, clock) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = `900 ${size}px ${FONT}`;
  ctx.letterSpacing = '6px';
  const w = ctx.measureText(text).width;
  // Real flames burning along the tops of the letters, in the game's own flame shape.
  const top = y - size * 0.7;
  ctx.shadowColor = '#ff5a1f';
  ctx.shadowBlur = 24;
  for (let i = 0; i < 11; i++) {
    const fx = x - w / 2 + (w * (i + 0.5)) / 11 + Math.sin(i * 2.3) * 10;
    const r = 12 + 6 * Math.abs(Math.sin(i * 1.9 + 0.6));
    const lift = 0.8 + 0.3 * Math.abs(Math.sin(i * 1.3 + clock * 4));
    for (const [color, k] of [['#ff3d00', 1], ['#ff9a1f', 0.7], ['#ffe27a', 0.42]]) {
      ctx.fillStyle = color;
      flamePath(ctx, { x: fx, y: top + 6 + r * (1 - k) * 0.6, r: r * k }, { x: fx + Math.sin(clock * 3 + i) * 3, y: top + 6 - r * 2.1 * lift + r * (1 - k), r: r * k * 0.22 });
      ctx.fill();
      ctx.shadowBlur = 0;
    }
    ctx.shadowBlur = 24;
  }
  ctx.shadowBlur = 0;
  ctx.lineJoin = 'round';
  ctx.lineWidth = 22;
  ctx.strokeStyle = '#1a0630';
  ctx.strokeText(text, x, y);
  ctx.shadowColor = '#ff5a1f';
  ctx.shadowBlur = 40;
  const g = ctx.createLinearGradient(0, y - size * 0.75, 0, y);
  g.addColorStop(0, '#fff6c8');
  g.addColorStop(0.35, '#ffd23f');
  g.addColorStop(0.7, '#ff7a1f');
  g.addColorStop(1, '#ff2a4a');
  ctx.fillStyle = g;
  ctx.fillText(text, x, y);
  ctx.shadowBlur = 0;
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(255,255,230,0.8)';
  ctx.strokeText(text, x, y);
  ctx.restore();
}

/** The four arrow keys, drawn as keycaps. */
function keycaps(ctx, cx, cy, on) {
  const s = 40;
  const keys = [
    [0, -1, -Math.PI / 2],
    [-1, 0, Math.PI],
    [0, 0, Math.PI / 2],
    [1, 0, 0],
  ];
  for (const [kx, ky, a] of keys) {
    const x = cx + kx * (s + 6);
    const y = cy + ky * (s + 6) - 4;
    ctx.fillStyle = on ? '#fff3df' : '#ffd9a0';
    ctx.shadowColor = '#ff8a1f';
    ctx.shadowBlur = on ? 18 : 6;
    ctx.beginPath();
    ctx.roundRect(x - s / 2, y - s / 2, s, s, 8);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#2a0b4a';
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * 11, y + Math.sin(a) * 11);
    ctx.lineTo(x + Math.cos(a + 2.3) * 9, y + Math.sin(a + 2.3) * 9);
    ctx.lineTo(x + Math.cos(a - 2.3) * 9, y + Math.sin(a - 2.3) * 9);
    ctx.fill();
  }
}

function label(ctx, text, x, y, align, color) {
  ctx.save();
  ctx.font = `900 27px ${FONT}`;
  ctx.textAlign = align;
  ctx.letterSpacing = '1px';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 6;
  ctx.strokeStyle = 'rgba(16,0,32,0.9)';
  ctx.strokeText(text, x, y);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.restore();
}

function big(ctx, text, x, y, size, align, color, glow) {
  ctx.save();
  ctx.font = `900 ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.lineJoin = 'round';
  ctx.lineWidth = Math.max(6, size * 0.16);
  ctx.strokeStyle = '#1a0630';
  ctx.strokeText(text, x, y);
  ctx.shadowColor = glow;
  ctx.shadowBlur = 20;
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.restore();
}

function badge(ctx, x, y, r, text, color) {
  ctx.save();
  ctx.shadowColor = color;
  ctx.shadowBlur = 22;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#fff3df';
  ctx.stroke();
  ctx.font = `900 ${Math.round(r * 0.95)}px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#1a0630';
  ctx.strokeText(text, x, y + r * 0.34);
  ctx.fillText(text, x, y + r * 0.34);
  ctx.restore();
}
