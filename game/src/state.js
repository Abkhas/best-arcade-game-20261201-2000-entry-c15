// VOID WINGMAN — state.js
// The run's state, and nothing else: score, hull, shards, lives, the
// multiplier, the wave clock, and the drone's slot. Every system reads and
// writes through here, so the HUD, the sim and the renderer can never drift
// apart about what the run is.

import { SAVE, LEDGER, PRICES, BOSS } from './config.js';

export function freshState() {
  return {
    wave: SAVE.wave,
    waveName: SAVE.waveName,
    score: 0,
    best: SAVE.best,
    runs: SAVE.runs,
    lives: SAVE.lives,
    shards: 0,
    hull: 100,
    multiplier: 1,
    bossHp: BOSS.hpMax,
    timerFrames: SAVE.timerSeconds * 60,
    frame: 0,
    over: false,
    overReason: '',
    flaresDodged: 0,
    slingPasses: 0,
    bossDamage: 0,
    waveClears: 0,
    orbitHarvests: 0,
    drone: {
      active: false,
      carry: 0,
      lifetimeLeft: 0,
      deployed: 0,
      recalled: 0,
      lost: 0,
    },
    comet: { x: 640, y: 360, vx: 0, vy: 0, locked: 0 },
    rocksHit: 0,
  };
}

/** The exact save the screenshots show, for the HUD and the render script. */
export function saveSnapshot() {
  return { ...SAVE };
}

/** The ledger rows, with their sum — the game-over proof. */
export function ledger() {
  const total = LEDGER.reduce((sum, row) => sum + row.value, 0);
  return { rows: LEDGER, total };
}

/** A shard is worth 100 score, times the live multiplier. */
export function shardValue(state) {
  return 100 * state.multiplier;
}

/** The drone's recall banks its carry, doubled when it comes home intact. */
export function recallValue(state) {
  return state.drone.carry * 100 * PRICES.recallBonus;
}

/** Hull as a 0–100 clamp; a run ends at 0. */
export function applyHullDamage(state, amount, reason) {
  state.hull = Math.max(0, state.hull - amount);
  if (state.hull === 0 && !state.over) {
    state.over = true;
    state.overReason = reason;
  }
  return state.hull;
}

/** A rock hit costs hull and resets the multiplier — the run's real risk. */
export function onRockHit(state) {
  state.rocksHit += 1;
  state.multiplier = 1;
  return applyHullDamage(state, 15, 'ROCK HIT');
}

/** A slingshot pass near a planet grows the multiplier, capped at ×20. */
export function onSlingPass(state) {
  state.slingPasses += 1;
  state.multiplier = Math.min(20, state.multiplier + 1);
  return state.multiplier;
}

/** The run's clock, in seconds, from frames at 60fps. */
export function secondsLeft(state) {
  return Math.max(0, Math.ceil(state.timerFrames / 60));
}
