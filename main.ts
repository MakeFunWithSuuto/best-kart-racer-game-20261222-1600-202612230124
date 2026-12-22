// Hands in Bobbin Derby: copies the game and its screenshots to the output folder, then writes dossier.json there.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// To play it, run `node serve.ts` and open http://localhost:8080.

import { cpSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DossierError, buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const REPOSITORY = fileURLToPath(new URL('.', import.meta.url));
const OUTPUT = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const PARTS = ['game', 'screenshots'] as const;

/** The competition's own limits. Only text_max_bytes shapes the dossier, the rest refuse an oversized entry. */
const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

/** Every file under a folder with its size, biggest first: what to look at when a cap refuses the entry. */
function weigh(folder: string): { path: string; bytes: number }[] {
  return readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name))
    .map((path) => ({ path: relative(OUTPUT, path), bytes: statSync(path).size }))
    .sort((a, b) => b.bytes - a.bytes);
}

mkdirSync(OUTPUT, { recursive: true });
for (const part of PARTS) cpSync(join(REPOSITORY, part), join(OUTPUT, part), { recursive: true });

try {
  writeFileSync(join(OUTPUT, 'dossier.json'), buildDossier(OUTPUT, CAPS));
} catch (error) {
  if (!(error instanceof DossierError)) throw error;
  console.error(`No dossier written. ${error.message}`);
  for (const part of PARTS) {
    const files = weigh(join(OUTPUT, part));
    console.error(`${part}/ holds ${files.length} files. The largest:`);
    for (const { path, bytes } of files.slice(0, 4)) console.error(`  ${bytes} bytes  ${path}`);
  }
  process.exitCode = 1;
}
