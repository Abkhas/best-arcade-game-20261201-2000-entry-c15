// VOID WINGMAN — boss.js
// THE VOID KING: the black hole at the top of the field. It pulls the
// comet, it telegraphs flares, and it is the only thing in the game with a
// health bar the player can lower. Six hit points; the save shows 4 left.
// A slingshot pass close to it is the riskiest score in the game.

import { BOSS, FLARES, CANVAS } from './config.js';

function randomIn(min, max) {
  return min + Math.random() * (max - min);
}

/** The boss as the field starts: full health, no flares out. */
export function freshBoss() {
  return {
    name: BOSS.name,
    x: BOSS.x,
    y: BOSS.y,
    radius: BOSS.radius,
    hp: BOSS.hpMax,
    hpMax: BOSS.hpMax,
    phase: 'WATCHING',
    phaseFrames: 0,
  };
}

/** The boss's state machine: WATCHING, then FLARE, then RECOVER, on loop. */
export function stepBoss(boss, flares) {
  boss.phaseFrames -= 1;
  if (boss.phase === 'WATCHING' && boss.phaseFrames <= 0) {
    boss.phase = 'FLARE';
    boss.phaseFrames = FLARES.countdownSeconds * 60;
    for (let i = 0; i < FLARES.incoming; i++) {
      flares.push({
        x: randomIn(200, CANVAS.width - 200),
        y: randomIn(180, CANVAS.height - 180),
        radius: FLARES.telegraphRadius,
        frames: FLARES.countdownSeconds * 60,
        spent: false,
      });
    }
  } else if (boss.phase === 'FLARE' && boss.phaseFrames <= 0) {
    boss.phase = 'RECOVER';
    boss.phaseFrames = 180;
  } else if (boss.phase === 'RECOVER' && boss.phaseFrames <= 0) {
    boss.phase = 'WATCHING';
    boss.phaseFrames = 300;
  }
  return boss.phase;
}

/** Seconds until the next flare lands, for the "FLARES 2 INCOMING · 5s" line. */
export function flareCountdown(boss) {
  if (boss.phase !== 'FLARE') return 0;
  return Math.max(0, Math.ceil(boss.phaseFrames / 60));
}

/** The boss's health as a 0–1 fraction for the top-centre bar. */
export function hpFraction(boss) {
  return Math.max(0, boss.hp / boss.hpMax);
}

/** Whether the boss is beaten — the run's second win condition. */
export function isBeaten(boss) {
  return boss.hp <= 0;
}
