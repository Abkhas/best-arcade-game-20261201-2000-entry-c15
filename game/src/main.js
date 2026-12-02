// VOID WINGMAN — main.js
// The game's front door: it builds the state, the world and the boss, wires
// the keys to the four priced systems, and runs the loop — step the logic,
// draw the frame, repeat at 60fps. Nothing here knows how a planet is
// painted or what a drone costs; it only asks the modules that do.

import { freshState, saveSnapshot } from './state.js';
import { burst, orbitLock, deployDrone, recallDrone, bossHit } from './economy.js';
import { stepFrame } from './sim.js';
import { freshBoss } from './boss.js';
import { freshWorld } from './world.js';
import { launchPosition } from './drone.js';
import { freshInput, bindInput } from './input.js';
import { drawGame, drawGameOver, drawPick } from './render.js';
import { CANVAS } from './config.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CANVAS.width;
canvas.height = CANVAS.height;

let state = freshState();
let boss = freshBoss();
let world = freshWorld(state.wave);
let dronePos = launchPosition(state);
let screen = 'game';
let trails = { comet: [], drone: [] };
const input = freshInput();

function pushTrail(trail, x, y) {
  trail.push({ x, y });
  if (trail.length > 26) trail.shift();
}

function reset() {
  state = freshState();
  boss = freshBoss();
  world = freshWorld(state.wave);
  dronePos = launchPosition(state);
  trails = { comet: [], drone: [] };
  screen = 'game';
}

function onAction(action) {
  if (action === 'restart') {
    reset();
    return;
  }
  if (screen !== 'game' || state.over) return;
  if (action === 'burst') burst(state, world.rocks);
  if (action === 'orbitLock') orbitLock(state);
  if (action === 'deploy') {
    if (deployDrone(state)) dronePos = launchPosition(state);
  }
  if (action === 'recall') recallDrone(state);
}

bindInput(input, onAction);

function frame() {
  if (screen === 'game' && !state.over) {
    const fired = stepFrame(state, world, boss, dronePos, input);
    if (fired && fired.includes('BOSS')) {
      bossHit(state);
      boss.hp = state.bossHp;
    }
    pushTrail(trails.comet, state.comet.x, state.comet.y);
    if (state.drone.active) pushTrail(trails.drone, dronePos.x, dronePos.y);
    else trails.drone.length = 0;
    if (state.over) screen = 'over';
    drawGame(ctx, state, world, boss, state.drone.active ? dronePos : null, trails);
  } else if (screen === 'over') {
    drawGameOver(ctx, state);
  } else {
    drawPick(ctx, state);
  }
  requestAnimationFrame(frame);
}

// The wave-clear screen is reached from the HUD's wave counter in the live
// game; here it is exposed so a player can preview the pick screen.
window.addEventListener('keydown', (event) => {
  if (event.key === 'p' || event.key === 'P') {
    screen = screen === 'pick' ? 'game' : 'pick';
  }
  if (screen === 'pick' && ['1', '2', '3'].includes(event.key)) {
    screen = 'game';
  }
});

document.getElementById('save').textContent = JSON.stringify(saveSnapshot());
requestAnimationFrame(frame);
