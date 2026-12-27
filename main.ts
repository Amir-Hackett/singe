// SINGE: hands the game in. Copies game/ (static files, no build step) and screenshots/ beside this file to the
// output directory, then writes dossier.json with the vendored make.fun library, unchanged. Node 22, standard library.
// Locally: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DossierError, buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/** The gate's own caps: up to 4 screenshots of 256 KiB, 993 game files, 48 MiB, 160 KiB of source text. */
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // The grader keeps a run's output to itself, so a local run is where this is read: say what was refused.
  console.error(`main.ts: no dossier.json written: ${err.message}${err.limit ? ` (over the ${err.limit} cap)` : ''}`);
  process.exitCode = 1;
}
