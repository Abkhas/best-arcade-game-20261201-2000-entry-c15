// VOID WINGMAN — physics.js
// The comet's flight: thrust, gravity from the three planets and the boss,
// slingshot passes, and the rocks and flares that move through the field.
// Pure numbers in, pure numbers out — no drawing, no input, so the sim can
// run it headless frame by frame.

import { CANVAS, COMET, PLANETS, BOSS } from './config.js';
import { onSlingPass, onRockHit, applyHullDamage } from './state.js';

function distance(ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  return { dx, dy, d: Math.hypot(dx, dy) };
}

/** One step of the comet: thrust, gravity, drag, walls, lock. */
export function stepComet(state, input) {
  const c = state.comet;
  if (c.locked > 0) {
    c.locked -= 1;
    c.vx *= 0.98;
    c.vy *= 0.98;
  } else {
    if (input.left) c.vx -= COMET.thrust;
    if (input.right) c.vx += COMET.thrust;
    if (input.up) c.vy -= COMET.thrust;
    if (input.down) c.vy += COMET.thrust;
    for (const p of PLANETS) {
      const { dx, dy, d } = distance(c.x, c.y, p.x, p.y);
      if (d > p.radius) {
        const pull = p.mass / (d * d);
        c.vx += (dx / d) * pull;
        c.vy += (dy / d) * pull;
      }
    }
    const boss = distance(c.x, c.y, BOSS.x, BOSS.y);
    if (boss.d > BOSS.radius + 20) {
      c.vx += (boss.dx / boss.d) * BOSS.pull;
      c.vy += (boss.dy / boss.d) * BOSS.pull;
    }
  }
  const speed = Math.hypot(c.vx, c.vy);
  if (speed > COMET.maxSpeed) {
    c.vx = (c.vx / speed) * COMET.maxSpeed;
    c.vy = (c.vy / speed) * COMET.maxSpeed;
  }
  c.x += c.vx;
  c.y += c.vy;
  if (c.x < COMET.radius) { c.x = COMET.radius; c.vx = Math.abs(c.vx) * 0.6; }
  if (c.x > CANVAS.width - COMET.radius) { c.x = CANVAS.width - COMET.radius; c.vx = -Math.abs(c.vx) * 0.6; }
  if (c.y < COMET.radius) { c.y = COMET.radius; c.vy = Math.abs(c.vy) * 0.6; }
  if (c.y > CANVAS.height - COMET.radius) { c.y = CANVAS.height - COMET.radius; c.vy = -Math.abs(c.vy) * 0.6; }
}

/**
 * A slingshot pass: the comet crosses a planet's sling ring while moving.
 * Grows the multiplier and, near the boss, damages it. Returns what fired.
 */
export function checkSling(state) {
  const c = state.comet;
  const fired = [];
  for (const p of PLANETS) {
    const { d } = distance(c.x, c.y, p.x, p.y);
    if (d < p.radius + COMET.slingRadius && d > p.radius + 10) {
      if (!c['sling_' + p.name]) {
        c['sling_' + p.name] = true;
        onSlingPass(state);
        c.vx *= COMET.slingBoost;
        c.vy *= COMET.slingBoost;
        fired.push(p.name);
      }
    } else {
      c['sling_' + p.name] = false;
    }
  }
  const boss = distance(c.x, c.y, BOSS.x, BOSS.y);
  if (boss.d < BOSS.radius + COMET.slingRadius && boss.d > BOSS.radius + 10) {
    if (!c.sling_boss) {
      c.sling_boss = true;
      fired.push('BOSS');
    }
  } else {
    c.sling_boss = false;
  }
  return fired;
}

/** Rocks drift in straight lines and wrap around the field's edges. */
export function stepRocks(rocks) {
  for (const r of rocks) {
    r.x += r.vx;
    r.y += r.vy;
    if (r.x < -20) r.x = CANVAS.width + 20;
    if (r.x > CANVAS.width + 20) r.x = -20;
    if (r.y < -20) r.y = CANVAS.height + 20;
    if (r.y > CANVAS.height + 20) r.y = -20;
    r.spin += r.vspin;
  }
}

/** A rock touching the comet costs hull and resets the multiplier. */
export function checkRockHits(state, rocks) {
  const c = state.comet;
  for (let i = rocks.length - 1; i >= 0; i--) {
    const { d } = distance(c.x, c.y, rocks[i].x, rocks[i].y);
    if (d < COMET.radius + rocks[i].radius) {
      rocks.splice(i, 1);
      onRockHit(state);
      return true;
    }
  }
  return false;
}

/** A planet is solid: touching one ends the run on the spot. */
export function checkPlanetHit(state) {
  const c = state.comet;
  for (const p of PLANETS) {
    const { d } = distance(c.x, c.y, p.x, p.y);
    if (d < p.radius + COMET.radius) {
      applyHullDamage(state, COMET.planetHitHullLoss, 'PLANET HIT');
      return true;
    }
  }
  return false;
}

/** A flare's telegraph counts down; when it lands, anything inside burns. */
export function stepFlares(state, flares) {
  for (const f of flares) {
    f.frames -= 1;
    if (f.frames === 0) {
      const { d } = distance(state.comet.x, state.comet.y, f.x, f.y);
      if (d < f.radius + COMET.radius) {
        applyHullDamage(state, 20, 'FLARE HIT');
      } else {
        state.flaresDodged += 1;
        state.score += 150 * state.multiplier;
      }
      f.spent = true;
    }
  }
  return flares.filter((f) => !f.spent);
}
