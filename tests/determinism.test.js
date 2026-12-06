// Determinism: main.ts twice gives identical bytes; a mounted output dir works.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));

function digestTree(dir, rel = '') {
  const hash = createHash('sha256');
  for (const e of readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const p = rel === '' ? e.name : `${rel}/${e.name}`;
    if (e.isDirectory()) hash.update(digestTree(join(dir, e.name), p));
    else hash.update(p).update(readFileSync(join(dir, e.name)));
  }
  return hash.digest('hex');
}

function runMain(out) {
  execFileSync(process.execPath, [join(root, 'main.ts')], {
    env: { ...process.env, MAKEFUN_OUTPUT_DIR: out },
    stdio: 'pipe',
  });
}

test('two main.ts runs write byte-identical output', () => {
  const a = mkdtempSync(join(tmpdir(), 'vesskar-a-'));
  const b = mkdtempSync(join(tmpdir(), 'vesskar-b-'));
  runMain(a);
  runMain(b);
  assert.equal(digestTree(a), digestTree(b));
  const dossier = readFileSync(join(a, 'dossier.json'));
  assert.ok(dossier.length <= 1572864, `dossier ${dossier.length}`);
  assert.ok(statSync(join(a, 'game/index.html')).isFile());
});

test('outline simulation: each source file opens with descriptive exports', () => {
  const want = {
    'world.js': ['createWorldState', 'listHotspots'],
    'puzzles.js': ['applyPuzzleUse', 'PUZZLE_STEPS'],
    'inventory.js': ['inventoryItems', 'examineItem'],
    'dialogue.js': ['brannDialogueFor', 'endingVerdict'],
    'render.js': ['drawScene', 'drawLampRoom'],
    'input.js': ['hitTestHotspot', 'verbSentenceFor'],
    'sound.js': ['playBellTone', 'playClickTone'],
    'shots.js': ['stageShot'],
    'main.js': ['bootGame'],
  };
  for (const [file, names] of Object.entries(want)) {
    const src = readFileSync(join(root, 'game/src', file), 'utf8');
    for (const n of names) assert.ok(src.includes(`export`) && src.includes(n), `${file} exports ${n}`);
  }
});
