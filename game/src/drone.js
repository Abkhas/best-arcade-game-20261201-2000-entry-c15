// VOID WINGMAN — drone.js
// The wingman: a second agent on the field. It launches for 15 shards,
// chases the nearest shard cluster on its own for 10 seconds, and banks
// what it carries when recalled — doubled when it comes home intact. A rock
// kills it, and the carry dies with it. That is the whole gamble, priced
// on the screen: DEPLOY 15, CARRY 18, RECALL ×2.

import { PRICES } from './config.js';
import { droneCollect } from './economy.js';

function distance(ax, ay, bx, by) {
  return Math.hypot(bx - ax, by - ay);
}

/** Where the drone starts: just off the comet's nose, ready to fly. */
export function launchPosition(state) {
  return { x: state.comet.x + 40, y: state.comet.y - 20, vx: 0, vy: 0 };
}

/**
 * One step of the drone: it steers toward the nearest shard, or drifts
 * back toward the comet when the field is empty. Its lifetime ticks down;
 * at zero it flies home on its own and banks nothing — recall in time.
 */
export function stepDrone(state, drone, shards) {
  if (!state.drone.active) return;
  state.drone.lifetimeLeft -= 1;
  if (state.drone.lifetimeLeft <= 0) {
    state.drone.active = false;
    state.drone.lost += 1;
    state.drone.carry = 0;
    return;
  }
  let target = null;
  let best = Infinity;
  for (const s of shards) {
    const d = distance(drone.x, drone.y, s.x, s.y);
    if (d < best) {
      best = d;
      target = s;
    }
  }
  const tx = target ? target.x : state.comet.x;
  const ty = target ? target.y : state.comet.y;
  const dx = tx - drone.x;
  const dy = ty - drone.y;
  const d = Math.hypot(dx, dy) || 1;
  const speed = 5.2;
  drone.vx += (dx / d) * 0.5;
  drone.vy += (dy / d) * 0.5;
  const v = Math.hypot(drone.vx, drone.vy);
  if (v > speed) {
    drone.vx = (drone.vx / v) * speed;
    drone.vy = (drone.vy / v) * speed;
  }
  drone.x += drone.vx;
  drone.y += drone.vy;
  for (let i = shards.length - 1; i >= 0; i--) {
    if (distance(drone.x, drone.y, shards[i].x, shards[i].y) < 26) {
      shards.splice(i, 1);
      droneCollect(state);
    }
  }
}

/** A rock touching the drone destroys it — the carry is lost with it. */
export function checkDroneHits(state, drone, rocks) {
  if (!state.drone.active) return false;
  for (let i = rocks.length - 1; i >= 0; i--) {
    if (distance(drone.x, drone.y, rocks[i].x, rocks[i].y) < rocks[i].radius + 10) {
      rocks.splice(i, 1);
      state.drone.active = false;
      state.drone.lost += 1;
      state.drone.carry = 0;
      state.drone.lifetimeLeft = 0;
      return true;
    }
  }
  return false;
}

/** How full the drone's hold is, as a 0–1 fraction for the HUD bar. */
export function carryFraction(state) {
  return Math.min(1, state.drone.carry / PRICES.droneCarryMax);
}

/** Seconds of flight left, for the "DRONE 7s" readout. */
export function secondsLeft(state) {
  return Math.max(0, Math.ceil(state.drone.lifetimeLeft / 60));
}
