// VOID WINGMAN — render.js
// Everything the player sees, drawn on one canvas. The look is a clean
// dark field with two bright trails: the comet's gold and the drone's cyan.
// Planets are painted, never flat — radial gradients, bands, halos and a
// crescent highlight — and the HUD is one line per system, no extra panels.

import { CANVAS, PLANETS, BOSS } from './config.js';
import { ledger, secondsLeft } from './state.js';
import { flareCountdown, hpFraction } from './boss.js';
import { secondsLeft as droneSecondsLeft } from './drone.js';

const STARS = Array.from({ length: 140 }, (_, i) => ({
  x: (i * 97.3) % CANVAS.width,
  y: (i * 57.7) % CANVAS.height,
  r: 0.6 + ((i * 13) % 10) / 10,
  a: 0.25 + ((i * 7) % 10) / 16,
}));

const CLOUDS = [
  { x: 220, y: 180, r: 190, c: 'rgba(88, 60, 160, 0.20)' },
  { x: 1050, y: 150, r: 160, c: 'rgba(40, 90, 160, 0.18)' },
  { x: 640, y: 620, r: 230, c: 'rgba(120, 50, 110, 0.14)' },
  { x: 900, y: 330, r: 130, c: 'rgba(60, 120, 140, 0.12)' },
];

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawBackground(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, CANVAS.height);
  g.addColorStop(0, '#0b1030');
  g.addColorStop(0.55, '#141a44');
  g.addColorStop(1, '#0a0d26');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS.width, CANVAS.height);
  for (const c of CLOUDS) {
    const cg = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, c.r);
    cg.addColorStop(0, c.c);
    cg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = cg;
    ctx.fillRect(c.x - c.r, c.y - c.r, c.r * 2, c.r * 2);
  }
  for (const s of STARS) {
    ctx.globalAlpha = s.a;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawPlanet(ctx, p) {
  const halo = ctx.createRadialGradient(p.x, p.y, p.radius * 0.7, p.x, p.y, p.radius * 1.7);
  halo.addColorStop(0, p.hue + '44');
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(p.x - p.radius * 1.7, p.y - p.radius * 1.7, p.radius * 3.4, p.radius * 3.4);
  const body = ctx.createRadialGradient(p.x - p.radius * 0.35, p.y - p.radius * 0.4, p.radius * 0.1, p.x, p.y, p.radius);
  body.addColorStop(0, '#ffffff');
  body.addColorStop(0.25, p.hue);
  body.addColorStop(1, '#1a1230');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
  ctx.clip();
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 5;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + i * p.radius * 0.42, p.radius * 1.05, p.radius * 0.2, -0.18, 0, Math.PI * 2);
    ctx.stroke();
  }
  const crescent = ctx.createRadialGradient(p.x - p.radius * 0.5, p.y - p.radius * 0.55, 0, p.x - p.radius * 0.5, p.y - p.radius * 0.55, p.radius * 0.9);
  crescent.addColorStop(0, 'rgba(255,255,255,0.55)');
  crescent.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = crescent;
  ctx.fillRect(p.x - p.radius, p.y - p.radius, p.radius * 2, p.radius * 2);
  ctx.restore();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(p.name, p.x, p.y + p.radius + 22);
}

function drawBoss(ctx, boss) {
  const corona = ctx.createRadialGradient(boss.x, boss.y, boss.radius * 0.6, boss.x, boss.y, boss.radius * 2.1);
  corona.addColorStop(0, 'rgba(180, 140, 255, 0.55)');
  corona.addColorStop(0.5, 'rgba(120, 80, 220, 0.18)');
  corona.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = corona;
  ctx.fillRect(boss.x - boss.radius * 2.1, boss.y - boss.radius * 2.1, boss.radius * 4.2, boss.radius * 4.2);
  ctx.fillStyle = '#050208';
  ctx.beginPath();
  ctx.arc(boss.x, boss.y, boss.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b48cff';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(boss.x, boss.y, boss.radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#e8ddff';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(boss.name, boss.x, boss.y - boss.radius - 14);
  const barW = 150;
  const barX = boss.x - barW / 2;
  const barY = boss.y + boss.radius + 10;
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  roundRect(ctx, barX, barY, barW, 10, 5);
  ctx.fill();
  ctx.fillStyle = '#b48cff';
  roundRect(ctx, barX, barY, barW * hpFraction(boss), 10, 5);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText(`HP ${boss.hp}/${boss.hpMax}`, boss.x, barY + 26);
}

function drawTrail(ctx, trail, color, width) {
  if (trail.length < 2) return;
  for (let i = 1; i < trail.length; i++) {
    const a = (i / trail.length) * 0.8;
    ctx.strokeStyle = color.replace('A', String(a.toFixed(2)));
    ctx.lineWidth = width * (i / trail.length) + 1;
    ctx.beginPath();
    ctx.moveTo(trail[i - 1].x, trail[i - 1].y);
    ctx.lineTo(trail[i].x, trail[i].y);
    ctx.stroke();
  }
}

function drawComet(ctx, state, trail) {
  drawTrail(ctx, trail, 'rgba(255, 190, 80, A)', 7);
  const c = state.comet;
  const core = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, 26);
  core.addColorStop(0, '#ffffff');
  core.addColorStop(0.4, '#ffd76a');
  core.addColorStop(1, 'rgba(255, 140, 40, 0)');
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(c.x, c.y, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff7e0';
  ctx.beginPath();
  ctx.arc(c.x, c.y, 9, 0, Math.PI * 2);
  ctx.fill();
}

function drawDrone(ctx, drone, trail) {
  if (!drone) return;
  drawTrail(ctx, trail, 'rgba(80, 220, 255, A)', 3);
  ctx.save();
  ctx.translate(drone.x, drone.y);
  ctx.rotate(Math.atan2(drone.vy, drone.vx));
  ctx.fillStyle = '#8ef1ff';
  ctx.beginPath();
  ctx.moveTo(14, 0);
  ctx.lineTo(-10, -8);
  ctx.lineTo(-5, 0);
  ctx.lineTo(-10, 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(2, 0, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawRocks(ctx, rocks) {
  for (const r of rocks) {
    ctx.save();
    ctx.translate(r.x, r.y);
    ctx.rotate(r.spin);
    ctx.fillStyle = '#6b5a7a';
    ctx.strokeStyle = '#a08bb5';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const rad = r.radius * (0.85 + ((i * 37) % 10) / 40);
      if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
      else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

function drawShards(ctx, shards, frame) {
  for (const s of shards) {
    const pulse = 1 + Math.sin(frame / 12 + s.pulse) * 0.25;
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = '#ffe27a';
    ctx.shadowColor = '#ffbe50';
    ctx.shadowBlur = 12;
    const r = 7 * pulse;
    ctx.fillRect(-r / 1.4, -r / 1.4, r * 1.4, r * 1.4);
    ctx.restore();
  }
}

function drawFlares(ctx, flares) {
  for (const f of flares) {
    ctx.strokeStyle = 'rgba(255, 90, 90, 0.9)';
    ctx.lineWidth = 3;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(255, 90, 90, 0.12)';
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff7a7a';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('FLARE', f.x, f.y - f.radius - 8);
  }
}

function drawHud(ctx, state, boss) {
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('VOID WINGMAN', 28, 44);
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText(`SCORE ${state.score.toLocaleString('en-US')}`, 28, 84);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(`WAVE ${state.wave} OF 12 · ${state.waveName}`, CANVAS.width - 28, 44);
  ctx.fillStyle = '#9fd8ff';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText(`0:${String(secondsLeft(state)).padStart(2, '0')}`, CANVAS.width - 28, 78);
  const flare = flareCountdown(boss);
  if (flare > 0) {
    ctx.fillStyle = '#ff7a7a';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(`FLARES 2 INCOMING · ${flare}s`, CANVAS.width - 28, 112);
  }
  // One bottom rail, one line per system — the v14 LAMPLIGHT lesson.
  const railY = CANVAS.height - 26;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 21px sans-serif';
  const lives = `LIVES ${state.lives}`;
  let line = `${lives}   HULL ${state.hull}%   SHARDS ${state.shards}   ×${state.multiplier}`;
  if (state.drone.active) {
    line += `   DRONE CARRY ${state.drone.carry} · ${droneSecondsLeft(state)}s · [S] RECALL ×2`;
  } else {
    line += '   [D] DEPLOY 15';
  }
  line += '   [B] BURST 10   [O] LOCK 5';
  ctx.fillText(line, 28, railY);
}

export function drawGame(ctx, state, world, boss, drone, trails) {
  drawBackground(ctx);
  for (const p of PLANETS) drawPlanet(ctx, p);
  drawBoss(ctx, boss);
  drawShards(ctx, world.shards, state.frame);
  drawRocks(ctx, world.rocks);
  drawFlares(ctx, world.flares);
  drawDrone(ctx, drone, trails.drone);
  drawComet(ctx, state, trails.comet);
  drawHud(ctx, state, boss);
}

export function drawGameOver(ctx, state) {
  drawBackground(ctx);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ff7a7a';
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText('GAME OVER — DRONE DOWN', CANVAS.width / 2, 130);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText(`FINAL SCORE ${state.score.toLocaleString('en-US')}   ·   BEST ${state.best.toLocaleString('en-US')}`, CANVAS.width / 2, 180);
  ctx.fillStyle = '#ff9a9a';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('DRONE CARRY 18 LOST', CANVAS.width / 2, 220);
  const { rows, total } = ledger();
  const x = CANVAS.width / 2 - 260;
  let y = 270;
  ctx.textAlign = 'left';
  ctx.font = 'bold 24px sans-serif';
  for (const row of rows) {
    ctx.fillStyle = '#ffffff';
    ctx.fillText(row.label, x, y);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#ffd76a';
    ctx.fillText(row.value.toLocaleString('en-US'), x + 520, y);
    ctx.textAlign = 'left';
    y += 38;
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.4)';
  ctx.beginPath();
  ctx.moveTo(x, y - 12);
  ctx.lineTo(x + 520, y - 12);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.fillText('TOTAL', x, y + 24);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffd76a';
  ctx.fillText(total.toLocaleString('en-US'), x + 520, y + 24);
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('PRESS [R] TO FLY AGAIN', CANVAS.width / 2, y + 84);
}

const PICK_CARDS = [
  { title: 'SWIFT WING', desc: 'Drone flies 2× faster', cost: '20 SHARDS' },
  { title: 'SECOND DRONE', desc: '+1 drone slot', cost: '30 SHARDS' },
  { title: 'ARMORED HULL', desc: 'Drone survives one rock hit', cost: '25 SHARDS' },
];

export function drawPick(ctx, state) {
  drawBackground(ctx);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 46px sans-serif';
  ctx.fillText('PICK 1 OF 3 — CHOOSE YOUR WINGMAN', CANVAS.width / 2, 110);
  ctx.fillStyle = '#9fd8ff';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText(`WAVE ${state.wave} CLEARED · SCORE ${state.score.toLocaleString('en-US')} · SHARDS ${state.shards}`, CANVAS.width / 2, 152);
  const cardW = 340;
  const cardH = 300;
  const gap = 40;
  const totalW = cardW * 3 + gap * 2;
  const startX = (CANVAS.width - totalW) / 2;
  const y = 220;
  PICK_CARDS.forEach((card, i) => {
    const x = startX + i * (cardW + gap);
    ctx.fillStyle = 'rgba(20, 28, 70, 0.92)';
    roundRect(ctx, x, y, cardW, cardH, 18);
    ctx.fill();
    ctx.strokeStyle = i === 1 ? '#ffd76a' : 'rgba(140, 170, 255, 0.5)';
    ctx.lineWidth = i === 1 ? 4 : 2;
    roundRect(ctx, x, y, cardW, cardH, 18);
    ctx.stroke();
    ctx.fillStyle = '#8ef1ff';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText(card.title, x + cardW / 2, y + 70);
    ctx.fillStyle = '#ffffff';
    ctx.font = '22px sans-serif';
    ctx.fillText(card.desc, x + cardW / 2, y + 140);
    ctx.fillStyle = '#ffd76a';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText(card.cost, x + cardW / 2, y + 220);
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(`PRESS [${i + 1}]`, x + cardW / 2, y + 262);
  });
}
