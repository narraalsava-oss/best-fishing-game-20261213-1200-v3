// SUNLIT ARCHIPELAGO hand-in step.
//
// The grader runs this file once with plain Node 22. Our whole job is to
// stage the playable game plus its screenshots into the output folder and
// then ask the kit library to describe that staged tree as dossier.json.
// Nothing here talks to the network and nothing here builds the game:
// game/ is already static files that a browser can open offline.

import { cp, mkdir, readdir, stat, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { buildDossier } from './vendor/makefun-game.ts';

// Where the repository lives, derived from this file instead of the
// caller's working directory, so the script works from any cwd.
const repoRoot = dirname(fileURLToPath(import.meta.url));

// The grader mounts its collection point at /output. For a local rehearsal
// the kit lets MAKEFUN_OUTPUT_DIR point somewhere friendlier; an empty or
// whitespace-only value is treated as "not set" rather than as a path.
function pickOutputFolder(): string {
  const override = process.env.MAKEFUN_OUTPUT_DIR?.trim();
  return override ? resolve(override) : '/output';
}

// Fail loudly and early when a folder we are about to copy is missing or
// is not actually a directory, instead of letting cp produce a cryptic
// error halfway through staging.
async function requireFolder(path: string, label: string): Promise<void> {
  let info;
  try {
    info = await stat(path);
  } catch {
    throw new Error(`cannot hand in: ${label} folder is missing at ${path}`);
  }
  if (!info.isDirectory()) {
    throw new Error(`cannot hand in: ${label} at ${path} is not a directory`);
  }
}

// Copy one payload folder into the output tree, replacing whatever a
// previous rehearsal left behind so stale files never reach the dossier.
async function stageFolder(name: 'game' | 'screenshots', outDir: string): Promise<void> {
  const from = join(repoRoot, name);
  await requireFolder(from, name);
  await cp(from, join(outDir, name), { recursive: true, force: true });
  console.log(`[hand-in] staged ${name}/ -> ${join(outDir, name)}`);
}

// The bounty wants three or four screenshots, first by name the cover.
// Count the staged images ourselves so a missing or extra shot is caught
// here with a plain message instead of surfacing as a gate refusal.
async function checkScreenshotCount(outDir: string): Promise<string[]> {
  const names = (await readdir(join(outDir, 'screenshots')))
    .filter((name) => /\.(png|jpe?g)$/i.test(name))
    .sort();
  if (names.length < 3 || names.length > 4) {
    throw new Error(`cannot hand in: expected 3 or 4 screenshots, found ${names.length}`);
  }
  return names;
}

async function main(): Promise<void> {
  const outDir = pickOutputFolder();
  await mkdir(outDir, { recursive: true });
  console.log(`[hand-in] output folder: ${outDir}`);

  // Order matters: the dossier is built from the staged copies, so both
  // payload folders must be in place before buildDossier reads them.
  await stageFolder('game', outDir);
  await stageFolder('screenshots', outDir);

  // Caps mirror the bounty gate: the text budget shapes the dossier,
  // while the remaining numbers make this rehearsal refuse exactly the
  // inputs the scorer would refuse later.
  const dossier = buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
  });

  const shots = await checkScreenshotCount(outDir);

  const dossierPath = join(outDir, 'dossier.json');
  await writeFile(dossierPath, dossier);
  const kib = (dossier.length / 1024).toFixed(1);
  console.log(`[hand-in] wrote ${dossierPath} (${dossier.length} bytes, ${kib} KiB)`);
  console.log(`[hand-in] screenshots (${shots.length}): ${shots.join(', ')} — cover is ${shots[0]}`);
}

main().catch((err: unknown) => {
  console.error(`[hand-in] failed: ${err instanceof Error ? err.message : String(err)}`);
  process.exitCode = 1;
});
