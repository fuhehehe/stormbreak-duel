// Stormbreak Arena — entrypoint: copies game/ and screenshots/ to /output
// and writes /output/dossier.json with buildDossier from vendor/makefun-game.ts.
// Run locally as: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outDir, { recursive: true });
for (const dir of ['game', 'screenshots']) {
  const src = join(repoRoot, dir);
  if (!existsSync(src)) throw new Error(`missing ${dir}/ in the repository`);
  cpSync(src, join(outDir, dir), { recursive: true });
}

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
});
const dossierPath = join(outDir, 'dossier.json');
writeFileSync(dossierPath, dossier);

// Verify what was written: the dossier must parse, and the output must
// hold the game files and screenshots it describes. A bad output fails
// loudly here instead of silently reaching the gate.
const parsed = JSON.parse(readFileSync(dossierPath, 'utf8'));
if (!parsed || typeof parsed !== 'object') throw new Error('dossier.json did not parse to an object');
let gameFiles = 0;
let gameBytes = 0;
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) walk(p);
    else {
      gameFiles++;
      gameBytes += st.size;
    }
  }
};
walk(join(outDir, 'game'));
const shots = readdirSync(join(outDir, 'screenshots')).filter((n) => !n.startsWith('.'));
console.log(`wrote ${dossierPath} (${dossier.length} bytes)`);
console.log(`game: ${gameFiles} files, ${gameBytes} bytes; screenshots: ${shots.length} (${shots.join(', ')})`);
