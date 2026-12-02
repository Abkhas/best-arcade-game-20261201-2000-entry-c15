// VOID WINGMAN — main.ts (my own hand-in program, Node 22, standard library only)
//
// What it does, in plain words: it takes the game in game/ and the four
// screenshots in screenshots/ from beside this file, copies both into the
// output directory, and writes output/dossier.json — the summary the judge
// reads — with the vendored make.fun library. The grader runs this same
// program with cwd / and no MAKEFUN_OUTPUT_DIR, so every path here is built
// from import.meta.url, never from the working directory. A file is only
// ever written with mode 0644, and chmodSync runs after each write, because
// the umask on the grading machine is not mine to assume.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { chmodSync, cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The output directory first, then the two trees the dossier is built from.
mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's own caps: only text_max_bytes shapes the bytes; the others
// refuse an entry the scorer would refuse — more than 4 screenshots or one
// over 256 KiB; more than 993 files in game/ or 48 MiB of game files in
// all, or a path under game/ over 1000 bytes.
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossierPath = join(out, 'dossier.json');
  writeFileSync(dossierPath, buildDossier(out, caps), { mode: 0o644 });
  chmodSync(dossierPath, 0o644);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // buildDossier stops at its first refusal; print it plainly and fail, so
  // a local run is where the problem is read, not the grading run.
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}
