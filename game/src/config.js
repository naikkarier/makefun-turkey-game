// Gobble Dash: every tuning number and colour in one place. The playfield is a fixed
// 960x640 logical area; the renderer scales it to the window, so no rule below
// depends on the screen size.

export const VIEW = { width: 960, height: 640, groundY: 560 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** How far the turkey must run to reach the forest and escape, in metres. */
export const ESCAPE_DISTANCE = 1600;

export const TURKEY = {
  x: 170,
  width: 46,
  height: 52,
  jumpVelocity: -950,
  gravity: 2600,
  slideTime: 0.55,
};

export const RUN = {
  startSpeed: 300,
  maxSpeed: 620,
  /** Speed grows by this much per metre run. */
  speedPerMetre: 0.22,
  /** Metres covered per pixel of world travel. */
  metresPerPixel: 0.055,
};

export const LIVES = 3;

/** Seconds of grace after a hit before the turkey can be hurt again. */
export const GRACE = 1.6;

/** The farmer gains this many pixels on the turkey each time it stumbles. */
export const FARMER_GAIN = 22;
/** The farmer falls back this many pixels per second while the turkey runs clean. */
export const FARMER_FALLBACK = 18;
/** When the farmer is this close behind the turkey, the run ends caught. */
export const FARMER_CATCH = 26;

export const OBSTACLE = {
  /** Seconds between spawns at the start, shrinking as the run goes on. */
  firstGap: 1.7,
  lastGap: 1.0,
  /** A spawned obstacle appears this far ahead of the turkey, in pixels. */
  spawnAhead: 1020,
};

/** Corn and pie pickups. */
export const PICKUP = {
  cornPoints: 10,
  piePoints: 25,
  cornGap: 1.1,
};

/** The four stages of the escape, by distance in metres. */
export const STAGES = [
  { name: 'FARMYARD', from: 0, to: 400 },
  { name: 'BARN', from: 400, to: 900 },
  { name: 'KITCHEN', from: 900, to: 1400 },
  { name: 'FOREST', from: 1400, to: Infinity },
];

export const PALETTE = {
  skyFarm: '#f6c453',
  skyBarn: '#e8956d',
  skyKitchen: '#d97b5f',
  skyForest: '#7fb069',
  groundFarm: '#b5773a',
  groundBarn: '#8a5a30',
  groundKitchen: '#6e4a3a',
  groundForest: '#4e7a3a',
  turkeyBody: '#8a5230',
  turkeyWing: '#6e3f22',
  turkeyTail: ['#a0522d', '#d2691e', '#e8a33c', '#c0392b'],
  turkeyHead: '#e8e2d5',
  turkeyBeak: '#e8912d',
  turkeyWattle: '#e5534b',
  farmerShirt: '#3a6ea5',
  farmerPants: '#4a3728',
  farmerHat: '#d9b23a',
  farmerSkin: '#e8b98a',
  fence: '#7a5230',
  hay: '#e8c95a',
  knifeBlade: '#d7dde6',
  knifeHandle: '#5a3a22',
  oven: '#4a4a52',
  ovenDoor: '#2e2e34',
  branch: '#5a4028',
  corn: '#f2c94c',
  pie: '#c96f2e',
  panel: '#2b2118',
  text: '#fff7e6',
  muted: '#d8c9a8',
  danger: '#e5534b',
  gold: '#f2c94c',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'gobble-dash.best';
