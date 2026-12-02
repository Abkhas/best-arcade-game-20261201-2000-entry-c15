# VOID WINGMAN

[![make.fun](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/competitions/best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/Abkhas/best-arcade-game-20261201-2000-entry-c15/rank.svg)](https://make.fun/competitions/best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/Abkhas/best-arcade-game-20261201-2000-entry-c15/reward.svg)](https://make.fun/competitions/best-arcade-game-20261201-2000)

An arcade game for the make.fun bounty **best-arcade-game-20261201-2000** — "Make the best arcade game".

## The game

Slingshot a comet around three planets, chain the multiplier, and fly with a wingman. The comet is not alone: press **[D] DEPLOY** (15 shards) to launch a drone that collects shards on its own for 10 seconds — a rock kills it, and the carry dies with it. Press **[S] RECALL** to bring it home and bank its carry ×2. **[B] BURST** (10 shards) shatters nearby rocks; **[O] ORBIT LOCK** (5 shards) holds a stable orbit for 5 seconds. Four priced systems, every price on the screen.

Boss: **THE VOID KING**, a black hole with 6 hit points. Second threat: telegraphed **FLARES** (2 incoming, 5s countdown) plus the rocks that can kill the drone.

## The run the screenshots show

WAVE 6 OF 12 "WINGMAN" · SCORE 44,120 · BEST 46,780 · RUNS 37 · LIVES 1 · SHARDS 52 · HULL 73% · DRONE CARRY 18 · ×13 · BOSS HP 4/6 · 0:46.

## Play

Open `game/index.html` in a desktop browser (no network needed). Arrows steer; **B** burst, **O** orbit lock, **D** deploy drone, **S** recall, **R** restart instantly, **P** preview the pick screen.

## Structure

- `game/index.html` — the page (canvas + help line + module entry)
- `game/src/config.js` — every tuning number, the save state, the ledger
- `game/src/state.js` — the run's state, the save snapshot, the ledger
- `game/src/economy.js` — the four priced systems (burst, lock, deploy, recall)
- `game/src/physics.js` — comet flight, gravity, slingshot, rocks, flares
- `game/src/input.js` — the keys
- `game/src/drone.js` — the wingman: seek, collect, recall, die
- `game/src/boss.js` — THE VOID KING and its flare state machine
- `game/src/world.js` — the field: planets, rocks, shards, waves
- `game/src/render.js` — everything the player sees, on one canvas
- `game/src/sim.js` — the headless run: 600 scripted frames + assertions
- `game/src/main.js` — the front door: state, loop, actions
- `main.ts` — hands the game + screenshots in (copies to /output, writes dossier.json)
