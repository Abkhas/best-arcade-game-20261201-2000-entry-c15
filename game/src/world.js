// VOID WINGMAN — world.js
// The field itself: where the planets sit, how rocks and shards spawn, and
// how a wave is built. Waves escalate in readable ways — more rocks, more
// shards, faster flares — so wave 6 feels different from wave 1 at a glance.

import { CANVAS, PLANETS } from './config.js';

function randomIn(min, max) {
  return min + Math.random() * (max - min);
}

function pickPointAwayFrom(x, y, minDist) {
  for (let tries = 0; tries < 20; tries++) {
    const px = randomIn(80, CANVAS.width - 80);
    const py = randomIn(140, CANVAS.height - 80);
    if (Math.hypot(px - x, py - y) > minDist) return { x: px, y: py };
  }
  return { x: randomIn(80, CANVAS.width - 80), y: randomIn(140, CANVAS.height - 80) };
}

/** A fresh field for a wave: rocks scaled to the wave, shards in clusters. */
export function freshWorld(wave) {
  const rocks = [];
  const rockCount = 6 + wave * 2;
  for (let i = 0; i < rockCount; i++) {
    const p = pickPointAwayFrom(640, 360, 180);
    rocks.push({
      x: p.x,
      y: p.y,
      vx: randomIn(-1.2, 1.2),
      vy: randomIn(-0.9, 0.9),
      radius: randomIn(10, 22),
      spin: randomIn(0, Math.PI * 2),
      vspin: randomIn(-0.03, 0.03),
    });
  }
  const shards = [];
  const clusters = 3 + Math.floor(wave / 2);
  for (let c = 0; c < clusters; c++) {
    const centre = pickPointAwayFrom(640, 360, 120);
    const n = 3 + Math.floor(Math.random() * 4);
    for (let i = 0; i < n; i++) {
      shards.push({
        x: centre.x + randomIn(-70, 70),
        y: centre.y + randomIn(-50, 50),
        pulse: randomIn(0, Math.PI * 2),
      });
    }
  }
  return { rocks, shards, flares: [] };
}

/** The planets, as the renderer draws them, with their names and hues. */
export function planetList() {
  return PLANETS;
}

/** How many rocks a wave opens with — the readable escalation. */
export function rocksForWave(wave) {
  return 6 + wave * 2;
}

/** How many shard clusters a wave opens with. */
export function clustersForWave(wave) {
  return 3 + Math.floor(wave / 2);
}

/** A shard the comet touches is collected; returns how many were taken. */
export function collectTouchedShards(state, shards, collect) {
  let taken = 0;
  for (let i = shards.length - 1; i >= 0; i--) {
    const dx = shards[i].x - state.comet.x;
    const dy = shards[i].y - state.comet.y;
    if (dx * dx + dy * dy < 30 * 30) {
      shards.splice(i, 1);
      collect(state);
      taken += 1;
    }
  }
  return taken;
}
