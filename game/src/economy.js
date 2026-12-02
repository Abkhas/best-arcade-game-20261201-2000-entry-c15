// VOID WINGMAN — economy.js
// The four priced systems, and the only place money moves. Every price is a
// number on the screen, never a hidden rule: burst 10 shards, orbit lock 5,
// deploy 15, recall banks the carry doubled. A system that cannot pay says
// so and does nothing — it never goes into debt.

import { PRICES } from './config.js';
import { shardValue, recallValue } from './state.js';

/** Can the run afford this many shards right now? */
export function canAfford(state, shards) {
  return state.shards >= shards;
}

/**
 * BURST [B]: 10 shards to shatter every rock inside 200px of the comet.
 * Returns how many rocks it cleared, or 0 when it could not pay.
 */
export function burst(state, rocks) {
  if (!canAfford(state, PRICES.burstShards)) return 0;
  state.shards -= PRICES.burstShards;
  let cleared = 0;
  for (let i = rocks.length - 1; i >= 0; i--) {
    const dx = rocks[i].x - state.comet.x;
    const dy = rocks[i].y - state.comet.y;
    if (dx * dx + dy * dy < 200 * 200) {
      rocks.splice(i, 1);
      cleared += 1;
    }
  }
  state.score += cleared * 200 * state.multiplier;
  return cleared;
}

/**
 * ORBIT LOCK [O]: 5 shards to hold the comet on a stable orbit for 5
 * seconds — no gravity drift, no boss pull. Returns true when it paid.
 */
export function orbitLock(state) {
  if (!canAfford(state, PRICES.orbitLockShards)) return false;
  state.shards -= PRICES.orbitLockShards;
  state.comet.locked = 300;
  return true;
}

/**
 * DEPLOY [D]: 15 shards to launch the drone. It flies for 10 seconds,
 * collecting shards on its own. Returns false when the drone is already
 * out or the run cannot pay.
 */
export function deployDrone(state) {
  if (state.drone.active) return false;
  if (!canAfford(state, PRICES.deployDroneShards)) return false;
  state.shards -= PRICES.deployDroneShards;
  state.drone.active = true;
  state.drone.carry = 0;
  state.drone.lifetimeLeft = PRICES.droneLifetimeFrames;
  state.drone.deployed += 1;
  return true;
}

/**
 * RECALL [S]: bring the drone home and bank what it carries, doubled.
 * Returns the score banked, or 0 when no drone is out.
 */
export function recallDrone(state) {
  if (!state.drone.active) return 0;
  const banked = recallValue(state);
  state.score += banked;
  state.drone.recalled += 1;
  state.drone.active = false;
  state.drone.carry = 0;
  state.drone.lifetimeLeft = 0;
  return banked;
}

/** A shard the comet picks up itself: 100 × multiplier, straight to score. */
export function collectShard(state) {
  const value = shardValue(state);
  state.score += value;
  state.shards += 1;
  return value;
}

/** A shard the drone picks up: it rides in the carry, not the score. */
export function droneCollect(state) {
  if (!state.drone.active) return 0;
  if (state.drone.carry >= PRICES.droneCarryMax) return 0;
  state.drone.carry += 1;
  return 1;
}

/** A slingshot pass near the boss damages it and pays 400 × multiplier. */
export function bossHit(state) {
  state.bossHp = Math.max(0, state.bossHp - 1);
  state.bossDamage += 1;
  const value = 400 * state.multiplier;
  state.score += value;
  return value;
}

/** Clearing a wave pays 500 × the wave number. */
export function waveClear(state) {
  state.waveClears += 1;
  const value = 500 * state.wave;
  state.score += value;
  return value;
}
