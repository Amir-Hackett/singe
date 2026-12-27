export const HOOK = 'Fly close to the flame: heat multiplies your score, too much heat and you burn.';
export const CONTROLS = 'Arrow keys fly the moth. Enter (or an arrow) starts; Enter restarts. M mutes.';

import { STEP, newRun, stepRun } from './run.js';
import { drawWorld } from './render.js';
import { drawGameOver, drawHud, drawTitle } from './screens.js';
import { blip, playEvents, soundBus, startSound, toggleMute } from './sound.js';
import { autopilot, shotScene } from './shots.js';
import { makeRng } from './rng.js';
import { startMusic, steerMusic } from './music.js';

/** Starts a clean 60-second run: nothing carries over but the best score. */
function startRun() {
  game.runs++;
  const seed = baseSeed + game.runs - 1;
  game.run = newRun(seed, makeRng(seed), game.best);
  game.screen = 'play';
  keys.left = keys.right = keys.up = keys.down = false;
}

/** One fixed step: the title demo plays itself; a run plays the player's keys and ends on the game-over screen. */
function stepGame() {
  game.clock += STEP;
  if (game.screen === 'title') {
    stepRun(game.attract, autopilot(game.attract, 'careful'));
    if (game.attract.over) freshAttract();
  } else {
    stepRun(game.run, keys);
    playEvents(game.run.events);
    if (game.screen === 'play' && game.run.over) {
      game.best = game.run.best;
      game.screen = 'over';
    }
  }
  steerMusic(game);
}

function draw() {
  if (game.screen === 'title') drawTitle(ctx, game.attract, game.clock, game.best);
  else if (game.screen === 'play') {
    drawWorld(ctx, game.run, game.clock);
    drawHud(ctx, game.run, game.clock);
  } else drawGameOver(ctx, game.run, game.clock);
}

function freshAttract() {
  game.attract = newRun(9000 + game.runs, makeRng(9000 + game.runs));
}

const canvas = document.getElementById('singe');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const baseSeed = Number(params.get('seed')) || 7;
const keys = { left: false, right: false, up: false, down: false };
const ARROWS = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' };

/** The whole game: the title (with an autopilot demo behind it), the run, the game over. */
const game = { screen: 'title', run: null, attract: null, best: 0, runs: 0, clock: 0 };

addEventListener('keydown', (e) => {
  startSound();
  startMusic(soundBus());
  if (e.code === 'KeyM') {
    toggleMute();
    return;
  }
  const dir = ARROWS[e.code];
  if (dir || e.code === 'Space' || e.code === 'Enter') e.preventDefault();
  if (game.screen === 'title' && (dir || e.code === 'Enter' || e.code === 'Space')) {
    blip();
    startRun();
  } else if (game.screen === 'over' && (e.code === 'Enter' || e.code === 'Space') && game.run.overTime > 0.6) {
    blip();
    startRun();
  }
  if (dir && game.screen === 'play') keys[dir] = true;
});
addEventListener('keyup', (e) => {
  const dir = ARROWS[e.code];
  if (dir) keys[dir] = false;
});
addEventListener('blur', () => {
  keys.left = keys.right = keys.up = keys.down = false;
});

// A debug window onto the state, read by the play-test (never written by it).
globalThis.__singe = game;

const shot = params.get('shot');
if (shot) {
  // A screenshot scene: play the seeded run to its moment, draw it once, and hold still.
  const scene = shotScene(shot, baseSeed);
  game.screen = scene.screen;
  game.best = scene.best;
  if (scene.screen === 'title') game.attract = scene.run;
  else game.run = scene.run;
  game.clock = scene.run.t;
  draw();
  document.documentElement.dataset.ready = shot;
} else {
  freshAttract();
  let last = performance.now();
  let acc = 0;
  const frame = (now) => {
    acc += Math.min(0.1, (now - last) / 1000);
    last = now;
    while (acc >= STEP) {
      stepGame();
      acc -= STEP;
    }
    draw();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  document.documentElement.dataset.ready = 'live';
}
