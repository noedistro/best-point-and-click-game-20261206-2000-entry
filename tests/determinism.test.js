// Determinism: main.ts twice gives identical bytes; the dossier outline
// opens each of the twelve files with the declarations that name its job.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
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

test('outline simulation: the first three declarations name each file job', () => {
  const want = {
    'world.js': ['createWorldState', 'listHotspots', 'ROOMS'],
    'memory.js': ['recordMemory', 'brannLedgerLines', 'brannMemoryCount'],
    'puzzles.js': ['PUZZLE_STEPS', 'applyPuzzleUse', 'witnessLamp'],
    'dialogue.js': ['brannDialogueFor', 'sellaDialogueFor', 'memoryQuoteFor'],
    'inventory.js': ['inventoryItems', 'examineItem', 'notebookLines'],
    'input.js': ['hitTestHotspot', 'verbSentenceFor', 'focusList'],
    'render.js': ['drawScene', 'drawMemoryLedgerPanel', 'drawProgressRibbon'],
    'scenes.js': ['drawFerryDock', 'drawChandlerStore', 'drawDawnCrossing'],
    'characters.js': ['drawTam', 'drawBrann', 'drawSella'],
    'sound.js': ['playLedgerTone', 'playBellTone', 'playSoundFor'],
    'shots.js': ['stageShot'],
    'main.js': ['bootGame'],
  };
  for (const [file, names] of Object.entries(want)) {
    const path = join(root, 'game/src', file);
    assert.ok(existsSync(path), `${file} exists (v3 module)`);
    const src = readFileSync(path, 'utf8');
    assert.ok(src.startsWith('//'), `${file} opens with its job comment`);
    const firstThree = src.split('\n')
      .filter((line) => /^(export|function|const|let|class)\b/.test(line))
      .slice(0, 3)
      .join('\n');
    for (const n of names) {
      assert.ok(firstThree.includes(n), `${file} first declarations name ${n}`);
    }
  }
});
