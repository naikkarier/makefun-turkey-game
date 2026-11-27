// Gobble Dash boot and loop. One fixed-step loop (60 updates a second), the
// actions read once per frame and shared between the menu and the simulation,
// sounds from the world's events, and a ?shot= mode that paints one scene
// twice and sets window.__shotReady for the screenshot taker.

import { VIEW, STEP, BEST_KEY } from './config.js';
import { makeAudio } from './audio.js';
import { makeInput } from './input.js';
import { createWorld, step, EVT, stageFor } from './world.js';
import { draw } from './render.js';
import { stageShot, bestForShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');

const params = new URLSearchParams(location.search);
const shotScene = params.get('shot');
const seed = Number(params.get('seed') || 1);

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.width = Math.round(VIEW.width * scale);
  canvas.height = Math.round(VIEW.height * scale);
  canvas.style.width = canvas.width + 'px';
  canvas.style.height = canvas.height + 'px';
}

function drawScaled(state, time) {
  ctx.save();
  ctx.scale(canvas.width / VIEW.width, canvas.height / VIEW.height);
  draw(ctx, state, time);
  ctx.restore();
}

function announce(text) {
  if (statusLine) statusLine.textContent = text;
}

function loadBest() {
  try {
    return Number(localStorage.getItem(BEST_KEY) || 0) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Private mode or no storage: the best score simply does not persist.
  }
}

if (shotScene) {
  // Screenshot mode: paint the staged scene twice and signal readiness.
  fitCanvas();
  const { world } = stageShot(shotScene, seed);
  world.best = bestForShot();
  drawScaled(world, 2.0);
  drawScaled(world, 2.0);
  window.__shotReady = true;
} else {
  const audio = makeAudio();
  const input = makeInput(canvas);
  let state = createWorld(1);
  state.best = loadBest();
  let paused = false;
  let last = performance.now();
  let accumulator = 0;

  fitCanvas();
  window.addEventListener('resize', fitCanvas);

  function handleEvents(events) {
    if (events & EVT.JUMP) audio.jump();
    if (events & EVT.LAND) audio.land();
    if (events & EVT.CORN) audio.corn();
    if (events & EVT.PIE) audio.pie();
    if (events & EVT.HIT) audio.hit();
    if (events & EVT.SPOTTED) audio.spotted();
    if (events & EVT.CAUGHT) {
      audio.caught();
      if (state.score > state.best) {
        state.best = state.score;
        saveBest(state.best);
      }
      announce('Caught! Score ' + state.score + '. Press R to run again.');
    }
    if (events & EVT.ESCAPED) {
      audio.escaped();
      if (state.score > state.best) {
        state.best = state.score;
        saveBest(state.best);
      }
      announce('Escaped! Score ' + state.score + '. Press R to run again.');
    }
    if (events & EVT.STAGE) {
      announce('Stage ' + (stageFor(state.distance) + 1) + '.');
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const intent = input.take();
    if (intent.mute) {
      const muted = audio.toggleMute();
      announce(muted ? 'Sound off.' : 'Sound on.');
    }
    if (intent.pause && state.phase === 'playing') {
      paused = !paused;
      state.phase = paused ? 'paused' : 'playing';
      announce(paused ? 'Paused.' : 'Running.');
    }
    if (intent.start && state.phase === 'title') {
      audio.unlock();
      audio.click();
      state = createWorld((Math.random() * 1e9) | 0);
      state.best = loadBest();
      state.phase = 'playing';
      announce('Run! Jump the fences, dodge the knives.');
    }
    if (intent.restart && (state.phase === 'caught' || state.phase === 'escaped')) {
      audio.unlock();
      audio.click();
      state = createWorld((Math.random() * 1e9) | 0);
      state.best = loadBest();
      state.phase = 'playing';
      announce('Run! Jump the fences, dodge the knives.');
    }

    let delta = (now - last) / 1000;
    last = now;
    if (delta > 0.25) delta = 0.25;
    if (!paused && state.phase === 'playing') {
      accumulator += delta;
      while (accumulator >= STEP) {
        const events = step(state, STEP, intent, false);
        handleEvents(events);
        accumulator -= STEP;
        intent.jump = false;
        intent.slide = false;
      }
    } else if (state.phase === 'title') {
      accumulator += delta;
      while (accumulator >= STEP) {
        step(state, STEP, {}, true);
        accumulator -= STEP;
      }
    }

    drawScaled(state, state.time);
    if (document.hidden) paused = true;
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state.phase === 'playing') {
      paused = true;
      state.phase = 'paused';
    }
  });

  requestAnimationFrame(frame);
}
