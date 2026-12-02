// VOID WINGMAN — config.js
// Every number the game is tuned by lives here, in one place, so a balance
// change never means hunting through the physics or the renderer. The save
// state below is the run the screenshots show: wave 6 of 12, "WINGMAN".

export const CANVAS = { width: 1280, height: 720 };

export const SAVE = Object.freeze({
  wave: 6,
  wavesTotal: 12,
  waveName: 'WINGMAN',
  score: 44120,
  best: 46780,
  runs: 37,
  lives: 1,
  shards: 52,
  hull: 73,
  droneCarry: 18,
  multiplier: 13,
  bossHp: 4,
  bossHpMax: 6,
  timerSeconds: 46,
});

// The game-over ledger. It must sum exactly to SAVE.score; the sim checks
// that, and the render script draws the same rows on shot 3.
export const LEDGER = Object.freeze([
  { label: 'SLINGSHOT CHAIN', value: 12800 },
  { label: 'STAR SHARDS', value: 9400 },
  { label: 'DRONE HAUL', value: 7600 },
  { label: 'WAVE CLEARS', value: 5300 },
  { label: 'BOSS DAMAGE', value: 4200 },
  { label: 'FLARE DODGES', value: 2900 },
  { label: 'ORBIT HARVESTS', value: 1920 },
]);

export const PRICES = Object.freeze({
  deployDroneShards: 15,
  burstShards: 10,
  orbitLockShards: 5,
  recallBonus: 2,
  droneLifetimeFrames: 600,
  droneCarryMax: 40,
});

export const COMET = Object.freeze({
  radius: 14,
  thrust: 0.22,
  maxSpeed: 9,
  slingRadius: 150,
  slingBoost: 1.35,
  rockHitHullLoss: 15,
  planetHitHullLoss: 100,
});

export const BOSS = Object.freeze({
  name: 'THE VOID KING',
  x: 640,
  y: 92,
  radius: 54,
  pull: 0.05,
  hpMax: 6,
  damagePerSlingPass: 1,
});

// Three planets the comet slingshots around. Each has its own colour, mass
// and orbit band, so the field reads as three different places, not one.
export const PLANETS = Object.freeze([
  { name: 'GUMDROP', x: 300, y: 500, radius: 74, mass: 2600, hue: '#e8638c' },
  { name: 'LOLLIPOP', x: 980, y: 470, radius: 62, mass: 2100, hue: '#f2a541' },
  { name: 'JAWBREAKER', x: 640, y: 590, radius: 88, mass: 3200, hue: '#7fb069' },
]);

export const FLARES = Object.freeze({
  incoming: 2,
  countdownSeconds: 5,
  telegraphRadius: 90,
  damage: 20,
});

export const WAVES = Object.freeze([
  'FIRST LIGHT', 'DOUBLE DRIFT', 'SHARD STORM', 'ROCKFALL', 'DEAD ORBIT',
  'WINGMAN', 'FLARE LINE', 'KING TIDE', 'LONG NIGHT', 'GOLD RUSH',
  'LAST LIGHT', 'FINAL ORBIT',
]);
