// Gobble Dash simulation: a pure state machine with no drawing and no sound.
// The turkey runs on its own; the player jumps and slides. Obstacles scroll in
// from the right, the farmer chases from behind, and the run ends caught or
// escaped. step() returns an event bitmask the shell turns into sounds.

import {
  VIEW,
  STEP,
  ESCAPE_DISTANCE,
  TURKEY,
  RUN,
  LIVES,
  GRACE,
  FARMER_GAIN,
  FARMER_FALLBACK,
  FARMER_CATCH,
  OBSTACLE,
  PICKUP,
  STAGES,
} from './config.js';
import { makeRng, pick, range } from './random.js';

export const EVT = {
  JUMP: 1,
  LAND: 2,
  CORN: 4,
  PIE: 8,
  HIT: 16,
  SPOTTED: 32,
  CAUGHT: 64,
  ESCAPED: 128,
  STAGE: 256,
};

const OBSTACLE_DEFS = {
  fence: { width: 26, height: 64, minGap: 240 },
  bale: { width: 54, height: 78, minGap: 300 },
  knife: { width: 64, height: 26, minGap: 260 },
  oven: { width: 92, height: 112, minGap: 360 },
  branch: { width: 84, height: 30, low: 70, minGap: 320 },
};

const STAGE_OBSTACLES = {
  FARMYARD: ['fence', 'knife', 'bale'],
  BARN: ['fence', 'bale', 'knife'],
  KITCHEN: ['oven', 'knife', 'fence'],
  FOREST: ['branch', 'fence', 'bale'],
};

export function stageFor(distance) {
  for (let i = STAGES.length - 1; i >= 0; i--) {
    if (distance >= STAGES[i].from) return i;
  }
  return 0;
}

export function speedFor(distance) {
  return Math.min(
    RUN.maxSpeed,
    RUN.startSpeed + distance * RUN.speedPerMetre,
  );
}

export function createWorld(seed) {
  return {
    seed,
    rng: makeRng(seed),
    phase: 'title',
    time: 0,
    distance: 0,
    score: 0,
    scoreBonus: 0,
    combo: 0,
    comboTimer: 0,
    lives: LIVES,
    grace: 0,
    farmerGap: 100,
    turkeyY: 0,
    turkeyVy: 0,
    sliding: 0,
    onGround: true,
    obstacles: [],
    pickups: [],
    particles: [],
    popups: [],
    obstacleTimer: 1.0,
    pickupTimer: 0.6,
    stage: 0,
    best: 0,
    caughtReason: '',
    escaped: false,
  };
}

function turkeyBox(state) {
  const height = state.sliding > 0 ? TURKEY.height / 2 : TURKEY.height;
  return {
    x: TURKEY.x,
    y: VIEW.groundY - state.turkeyY - height,
    width: TURKEY.width,
    height,
  };
}

function obstacleBox(ob) {
  const def = OBSTACLE_DEFS[ob.type];
  const top = ob.low !== undefined ? VIEW.groundY - ob.low - def.height : VIEW.groundY - def.height;
  return { x: ob.x, y: top, width: def.width, height: def.height };
}

function overlaps(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

function addPopup(state, x, y, text, color) {
  state.popups.push({ x, y, text, color: color || '#fff7e6', age: 0 });
}

function addBurst(state, x, y, color, count) {
  for (let i = 0; i < count; i++) {
    state.particles.push({
      x,
      y,
      vx: (state.rng() - 0.5) * 320,
      vy: -state.rng() * 260 - 40,
      age: 0,
      life: 0.5 + state.rng() * 0.4,
      color,
      size: 3 + state.rng() * 4,
    });
  }
}

function spawnObstacle(state) {
  const stageName = STAGES[state.stage].name;
  const type = pick(state.rng, STAGE_OBSTACLES[stageName]);
  const def = OBSTACLE_DEFS[type];
  state.obstacles.push({
    type,
    x: VIEW.width + 60,
    width: def.width,
    height: def.height,
    low: def.low,
    passed: false,
  });
  const progress = Math.min(1, state.distance / ESCAPE_DISTANCE);
  const gap = OBSTACLE.firstGap + (OBSTACLE.lastGap - OBSTACLE.firstGap) * progress;
  state.obstacleTimer = gap * range(state.rng, 0.85, 1.2);
}

function spawnPickup(state) {
  const kind = state.rng() < 0.22 ? 'pie' : 'corn';
  const high = state.rng() < 0.5;
  state.pickups.push({
    kind,
    x: VIEW.width + 60,
    y: high ? (kind === 'pie' ? 105 : 85) : 28,
    taken: false,
  });
  state.pickupTimer = PICKUP.cornGap * range(state.rng, 0.8, 1.5);
}

export function step(state, dt, intent, attract) {
  let events = 0;
  state.time += dt;

  // Particles and popups age on every phase.
  for (const p of state.particles) {
    p.age += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 900 * dt;
  }
  state.particles = state.particles.filter((p) => p.age < p.life);
  for (const p of state.popups) p.age += dt;
  state.popups = state.popups.filter((p) => p.age < 1.1);

  if (state.phase === 'title' || attract) {
    // Attract mode: the turkey runs in place, the world scrolls, nobody gets hurt.
    // The distance drifts slowly and loops inside the farmyard so the title
    // screen always shows the opening scene.
    state.distance += 6 * dt;
    if (state.distance > 350) state.distance = 0;
    state.stage = 0;
    return events;
  }
  if (state.phase !== 'playing') return events;

  const speed = speedFor(state.distance);
  const wasOnGround = state.onGround;

  // Jump and slide from the player's intent.
  if (intent.jump && state.onGround && state.sliding <= 0) {
    state.turkeyVy = TURKEY.jumpVelocity;
    state.onGround = false;
    events |= EVT.JUMP;
    addBurst(state, TURKEY.x + 20, VIEW.groundY, '#d8c9a8', 5);
  }
  if (intent.slide && state.onGround) {
    state.sliding = TURKEY.slideTime;
  }

  // Vertical physics.
  if (!state.onGround) {
    state.turkeyVy += TURKEY.gravity * dt;
    state.turkeyY += -state.turkeyVy * dt;
    if (state.turkeyY <= 0) {
      state.turkeyY = 0;
      state.turkeyVy = 0;
      state.onGround = true;
      if (!wasOnGround) {
        events |= EVT.LAND;
      }
    }
  }
  if (state.sliding > 0) state.sliding -= dt;

  // Forward motion.
  const travelled = speed * dt;
  state.distance += travelled * RUN.metresPerPixel;
  state.score = Math.floor(state.distance) + state.scoreBonus;

  // Stage changes.
  const nextStage = stageFor(state.distance);
  if (nextStage !== state.stage) {
    state.stage = nextStage;
    events |= EVT.STAGE;
    addPopup(state, VIEW.width / 2, 150, STAGES[nextStage].name + '!', '#f2c94c');
  }

  // The farmer: gains on every stumble, falls back while the run is clean.
  if (state.grace <= 0) {
    state.farmerGap = Math.min(120, state.farmerGap + FARMER_FALLBACK * dt);
  }
  if (state.farmerGap <= FARMER_CATCH + 14 && state.farmerGap > FARMER_CATCH) {
    events |= EVT.SPOTTED;
  }
  if (state.grace > 0) state.grace -= dt;
  if (state.comboTimer > 0) {
    state.comboTimer -= dt;
    if (state.comboTimer <= 0) state.combo = 0;
  }

  // Spawn and move obstacles.
  state.obstacleTimer -= dt;
  if (state.obstacleTimer <= 0) spawnObstacle(state);
  const box = turkeyBox(state);
  for (const ob of state.obstacles) {
    ob.x -= travelled;
    if (!ob.passed && ob.x + ob.width < TURKEY.x) {
      ob.passed = true;
      state.scoreBonus += 2;
    }
    if (state.grace <= 0 && overlaps(box, obstacleBox(ob))) {
      state.lives -= 1;
      state.grace = GRACE;
      state.farmerGap -= FARMER_GAIN;
      state.combo = 0;
      events |= EVT.HIT;
      addBurst(state, TURKEY.x + 23, VIEW.groundY - 30, '#e5534b', 12);
      addPopup(state, TURKEY.x + 10, VIEW.groundY - 120, 'OUCH!', '#e5534b');
      if (state.lives <= 0 || state.farmerGap <= FARMER_CATCH) {
        state.phase = 'caught';
        state.caughtReason = state.lives <= 0 ? 'out of lives' : 'farmer caught up';
        events |= EVT.CAUGHT;
      }
    }
  }
  state.obstacles = state.obstacles.filter((ob) => ob.x + ob.width > -80);

  // Spawn and move pickups.
  state.pickupTimer -= dt;
  if (state.pickupTimer <= 0) spawnPickup(state);
  for (const pk of state.pickups) {
    pk.x -= travelled;
    if (pk.taken) continue;
    const px = pk.x;
    const py = VIEW.groundY - pk.y;
    const cx = TURKEY.x + TURKEY.width / 2;
    const cy = VIEW.groundY - state.turkeyY - TURKEY.height / 2;
    const dx = px - cx;
    const dy = py - cy;
    if (dx * dx + dy * dy < 34 * 34) {
      pk.taken = true;
      state.combo = Math.min(5, state.combo + 1);
      state.comboTimer = 2.0;
      const points = pk.kind === 'pie'
        ? PICKUP.piePoints
        : PICKUP.cornPoints + 2 * state.combo;
      state.scoreBonus += points;
      events |= pk.kind === 'pie' ? EVT.PIE : EVT.CORN;
      addPopup(state, px, py - 24, '+' + points, pk.kind === 'pie' ? '#f2c94c' : '#fff7e6');
      addBurst(state, px, py, pk.kind === 'pie' ? '#f2c94c' : '#f2c94c', 8);
    }
  }
  state.pickups = state.pickups.filter((pk) => !pk.taken && pk.x > -40);

  // Escape!
  if (state.distance >= ESCAPE_DISTANCE && state.phase === 'playing') {
    state.phase = 'escaped';
    state.escaped = true;
    events |= EVT.ESCAPED;
  }

  return events;
}
