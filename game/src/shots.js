// Deterministic screenshot scenes for Gobble Dash. Each scene builds a world
// with a fixed seed and fast-forwards it with a greedy autopilot, so the same
// seed always paints the same frame. ?shot=start|play|kitchen|end&seed=N.

import { VIEW, STEP, TURKEY, ESCAPE_DISTANCE } from './config.js';
import { createWorld, step, EVT } from './world.js';

/** The autopilot: jump over what must be jumped, slide under low branches. */
function autopilot(state) {
  const intent = { jump: false, slide: false };
  if (state.phase !== 'playing' || !state.onGround) return intent;

  let nearest = null;
  let nearestDist = Infinity;
  for (const ob of state.obstacles) {
    const d = ob.x - TURKEY.x;
    if (d > -20 && d < nearestDist) {
      nearest = ob;
      nearestDist = d;
    }
  }
  if (!nearest) return intent;

  if (nearest.type === 'branch') {
    if (nearestDist < 170 && state.sliding <= 0) intent.slide = true;
  } else if (nearestDist < 140) {
    intent.jump = true;
  }
  return intent;
}

/** Run the world forward with the autopilot until `until(state)` is true. */
function runUntil(state, until, maxSteps) {
  let steps = 0;
  while (!until(state) && steps < maxSteps) {
    step(state, STEP, autopilot(state), false);
    steps++;
  }
  return state;
}

function startScene(seed) {
  const state = createWorld(seed);
  state.phase = 'title';
  for (let i = 0; i < 120; i++) step(state, STEP, {}, true);
  return { world: state, best: 0 };
}

function playScene(seed) {
  const state = createWorld(seed);
  state.phase = 'playing';
  runUntil(state, (s) => s.distance >= 120, 60 * 20);
  // Let the turkey settle mid-jump for a lively frame.
  for (let i = 0; i < 14; i++) step(state, STEP, autopilot(state), false);
  return { world: state, best: 0 };
}

function kitchenScene(seed) {
  const state = createWorld(seed);
  state.phase = 'playing';
  runUntil(state, (s) => s.distance >= 1000, 60 * 120);
  // Keep running until an oven is on screen, so the shot shows the kitchen's
  // signature hazard; fall back to the current frame after a bounded wait.
  let waited = 0;
  while (waited < 60 * 12) {
    const ovenVisible = state.obstacles.some((ob) => ob.type === 'oven' && ob.x > 220 && ob.x < 880);
    if (ovenVisible) break;
    step(state, STEP, autopilot(state), false);
    waited++;
    if (state.phase !== 'playing') break;
  }
  for (let i = 0; i < 12; i++) step(state, STEP, autopilot(state), false);
  return { world: state, best: 0 };
}

function endScene(seed) {
  // Try the autopilot first; if it gets caught, stage the escape directly so
  // the end screen always shows the turkey free in the forest.
  let state = createWorld(seed);
  state.phase = 'playing';
  runUntil(state, (s) => s.phase !== 'playing', 60 * 180);
  if (state.phase === 'escaped') return { world: state, best: 0 };

  const staged = createWorld(seed + 7);
  staged.phase = 'escaped';
  staged.escaped = true;
  staged.distance = ESCAPE_DISTANCE;
  staged.score = Math.floor(ESCAPE_DISTANCE) + 340;
  staged.scoreBonus = 340;
  staged.lives = 2;
  staged.stage = 3;
  staged.farmerGap = 120;
  staged.best = staged.score;
  return { world: staged, best: 0 };
}

export function stageShot(scene, seed) {
  switch (scene) {
    case 'start':
      return startScene(seed);
    case 'play':
      return playScene(seed);
    case 'kitchen':
      return kitchenScene(seed);
    case 'end':
      return endScene(seed);
    default:
      return startScene(seed);
  }
}

// The HUD shows no fake "best" score on staged shots.
export function bestForShot() {
  return 0;
}
