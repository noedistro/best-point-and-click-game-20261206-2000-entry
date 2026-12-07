// Determinism: main.ts twice gives identical bytes; the dossier outline
// opens each file with the declarations that name its one clear job.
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

test('outline simulation: each source file exports its descriptive names', () => {
  const want = {
    'world.js': ['createWorldState', 'listHotspots'],
    'memory.js': ['brannLedgerLines', 'sellaLedgerLines', 'recordMemory'],
    'puzzles.js': ['applyPuzzleUse', 'PUZZLE_STEPS', 'stepHint'],
    'inventory.js': ['inventoryItems', 'examineItem'],
    'dialogue.js': ['brannDialogueFor', 'sellaDialogueFor', 'endingVerdict'],
    'render.js': ['drawScene', 'drawChandlerStore', 'drawMemoryLedger'],
    'input.js': ['hitTestHotspot', 'verbSentenceFor'],
    'sound.js': ['playBellTone', 'playLedgerTone'],
    'shots.js': ['stageShot'],
    'main.js': ['bootGame'],
  };
  for (const [file, names] of Object.entries(want)) {
    const src = readFileSync(join(root, 'game/src', file), 'utf8');
    for (const n of names) assert.ok(src.includes(`export`) && src.includes(n), `${file} exports ${n}`);
  }
});

test('outline simulation: key declarations open their files', () => {
  const firstDeclarations = (file) => readFileSync(join(root, 'game/src', file), 'utf8')
    .split('\n')
    .filter((line) => /^(export|function|const|let|class)\b/.test(line))
    .slice(0, 8)
    .join('\n');
  const memory = firstDeclarations('memory.js');
  assert.ok(memory.includes('recordMemory'), 'memory opens with recordMemory');
  assert.ok(memory.includes('brannLedgerLines'), 'memory opens with brannLedgerLines');
  const render = firstDeclarations('render.js');
  assert.ok(render.includes('drawScene'), 'render opens with drawScene');
  assert.ok(render.includes('drawMemoryLedger'), 'render opens with drawMemoryLedger');
  const dialogue = firstDeclarations('dialogue.js');
  assert.ok(dialogue.includes('brannDialogueFor'), 'dialogue opens with brannDialogueFor');
  assert.ok(dialogue.includes('sellaDialogueFor'), 'dialogue opens with sellaDialogueFor');
  const puzzles = firstDeclarations('puzzles.js');
  assert.ok(puzzles.includes('PUZZLE_STEPS'), 'puzzles opens with PUZZLE_STEPS');
  assert.ok(puzzles.includes('applyPuzzleUse'), 'puzzles opens with applyPuzzleUse');
});
