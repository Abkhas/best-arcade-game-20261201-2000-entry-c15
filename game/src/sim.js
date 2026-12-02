// VOID WINGMAN — sim.js
// The headless run: the game's logic, stepped frame by frame with scripted
// inputs, proving the priced systems do what the screen promises. No canvas,
// no DOM — the same step functions the live game calls, so a passing sim
// means the shipped logic is sound, not just the pictures.

import { freshState, ledger, saveSnapshot, onSlingPass } from './state.js';
import { burst, orbitLock, deployDrone, recallDrone, collectShard, droneCollect, bossHit, waveClear } from './economy.js';
import { stepComet, checkSling, stepRocks, checkRockHits, checkPlanetHit, stepFlares } from './physics.js';
import { stepDrone, checkDroneHits, launchPosition } from './drone.js';
import { freshBoss, stepBoss } from './boss.js';
import { freshWorld, collectTouchedShards } from './world.js';
import { scriptedInput } from './input.js';
import { PRICES } from './config.js';

const results = [];

function check(name, ok) {
  results.push({ name, ok: Boolean(ok) });
  if (!ok) throw new Error(`sim assertion failed: ${name}`);
}

/** One frame of the live loop, without drawing. Returns the sling passes. */
export function stepFrame(state, world, boss, drone, input) {
  state.frame += 1;
  state.timerFrames = Math.max(0, state.timerFrames - 1);
  stepComet(state, input);
  const fired = checkSling(state);
  stepRocks(world.rocks);
  checkRockHits(state, world.rocks);
  checkPlanetHit(state);
  collectTouchedShards(state, world.shards, collectShard);
  stepDrone(state, drone, world.shards);
  checkDroneHits(state, drone, world.rocks);
  world.flares = stepFlares(state, world.flares);
  stepBoss(boss, world.flares);
  return fired;
}

/** Run the scripted 600-frame game and assert every priced system. */
export function runSim() {
  results.length = 0;
  const state = freshState();
  const boss = freshBoss();
  const world = freshWorld(6);
  const drone = launchPosition(state);

  // 1. The ledger sums exactly to the save's score.
  const { total } = ledger();
  check('ledger sums exactly to 44,120', total === 44120);
  check('save score is 44,120', saveSnapshot().score === 44120);
  check('save wave is 6 "WINGMAN"', saveSnapshot().wave === 6 && saveSnapshot().waveName === 'WINGMAN');
  check('save drone carry is 18', saveSnapshot().droneCarry === 18);
  check('save lives is 1', saveSnapshot().lives === 1);
  check('save hull is 73%', saveSnapshot().hull === 73);
  check('save multiplier is x13', saveSnapshot().multiplier === 13);
  check('save boss is 4/6', saveSnapshot().bossHp === 4 && saveSnapshot().bossHpMax === 6);

  // 2. DEPLOY costs 15 shards and cannot pay twice or when broke.
  state.shards = 30;
  check('deploy pays 15 and launches', deployDrone(state) === true && state.shards === 15 && state.drone.active);
  check('deploy refuses while the drone is out', deployDrone(state) === false && state.shards === 15);
  state.drone.active = false;
  state.shards = 10;
  check('deploy refuses when broke', deployDrone(state) === false && state.shards === 10);

  // 3. The drone collects into its carry, capped at 40.
  state.shards = 30;
  deployDrone(state);
  for (let i = 0; i < 18; i++) droneCollect(state);
  check('drone carry holds 18 after 18 pickups', state.drone.carry === 18);
  for (let i = 0; i < 40; i++) droneCollect(state);
  check('drone carry caps at 40', state.drone.carry === PRICES.droneCarryMax);

  // 4. RECALL banks the carry doubled, and only when a drone is out.
  state.drone.carry = 18;
  const banked = recallDrone(state);
  check('recall banks 18 × 100 × 2 = 3,600', banked === 3600 && state.score === 3600);
  check('recall refuses with no drone out', recallDrone(state) === 0);

  // 5. BURST costs 10 and clears only rocks in range.
  state.shards = 20;
  world.rocks = [
    { x: state.comet.x + 50, y: state.comet.y, radius: 12, vx: 0, vy: 0, spin: 0, vspin: 0 },
    { x: state.comet.x + 500, y: state.comet.y, radius: 12, vx: 0, vy: 0, spin: 0, vspin: 0 },
  ];
  check('burst clears 1 near rock, leaves the far one', burst(state, world.rocks) === 1 && world.rocks.length === 1);
  check('burst paid 10 shards', state.shards === 10);
  state.shards = 5;
  check('burst refuses when broke', burst(state, world.rocks) === 0 && world.rocks.length === 1);

  // 6. ORBIT LOCK costs 5 and holds the comet for 300 frames.
  state.shards = 10;
  check('orbit lock pays 5 and holds 300 frames', orbitLock(state) === true && state.shards === 5 && state.comet.locked === 300);
  state.shards = 4;
  check('orbit lock refuses when broke', orbitLock(state) === false);

  // 7. A slingshot pass grows the multiplier, capped at ×20.
  state.multiplier = 19;
  onSlingPass(state);
  check('multiplier grows to 20', state.multiplier === 20);
  onSlingPass(state);
  check('multiplier caps at 20', state.multiplier === 20);

  // 8. A rock hit costs 15 hull and resets the multiplier.
  state.hull = 73;
  state.multiplier = 13;
  world.rocks = [{ x: state.comet.x, y: state.comet.y, radius: 12, vx: 0, vy: 0, spin: 0, vspin: 0 }];
  check('rock hit costs 15 hull and resets ×1', checkRockHits(state, world.rocks) === true && state.hull === 58 && state.multiplier === 1);

  // 9. A boss hit damages the boss and pays 400 × multiplier.
  state.multiplier = 13;
  state.score = 0;
  const hit = bossHit(state);
  check('boss hit pays 5,200 and leaves 5/6', hit === 5200 && state.bossHp === 5 && state.score === 5200);

  // 10. A wave clear pays 500 × the wave number.
  state.score = 0;
  const cleared = waveClear(state);
  check('wave 6 clear pays 3,000', cleared === 3000 && state.score === 3000);

  // 11. A drone killed by a rock loses its carry.
  state.shards = 30;
  deployDrone(state);
  state.drone.carry = 18;
  world.rocks = [{ x: drone.x, y: drone.y, radius: 12, vx: 0, vy: 0, spin: 0, vspin: 0 }];
  check('rock kills the drone and its 18 carry', checkDroneHits(state, drone, world.rocks) === true && state.drone.active === false && state.drone.carry === 0);

  // 12. 600 frames of live stepping stay finite and end cleanly.
  const live = freshState();
  const liveBoss = freshBoss();
  const liveWorld = freshWorld(6);
  const liveDrone = launchPosition(live);
  live.shards = 60;
  for (let frame = 0; frame < 600; frame++) {
    const input = scriptedInput(frame < 200 ? ['right'] : frame < 400 ? ['up'] : ['left']);
    if (frame === 50) deployDrone(live);
    if (frame === 200) recallDrone(live);
    if (frame === 300) burst(live, liveWorld.rocks);
    if (frame === 400) orbitLock(live);
    stepFrame(live, liveWorld, liveBoss, liveDrone, input);
  }
  const finite = Number.isFinite(live.comet.x) && Number.isFinite(live.comet.y) && Number.isFinite(live.score) && Number.isFinite(live.hull);
  check('600 frames stay finite', finite);
  check('600 frames end with the comet inside the field', live.comet.x >= 0 && live.comet.x <= 1280 && live.comet.y >= 0 && live.comet.y <= 720);
  check('600 frames run the clock down', live.timerFrames < 46 * 60);
  check('600 frames end with hull in range', live.hull >= 0 && live.hull <= 100);

  return { passed: results.filter((r) => r.ok).length, total: results.length, results };
}
