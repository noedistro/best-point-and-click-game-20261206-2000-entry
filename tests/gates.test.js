// Gate tests: the RULES gate rows, checked against the files on disk,
// plus a headless render smoke test that draws every staged frame.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createWorldState, moveToRoom } from '../game/src/world.js';
import { drawScene } from '../game/src/render.js';
import { stageShot } from '../game/src/shots.js';
import { verbSentenceFor } from '../game/src/input.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const gameDir = join(root, 'game');
const shotsDir = join(root, 'screenshots');

function walk(dir, rel = '') {
  const out = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = rel === '' ? e.name : `${rel}/${e.name}`;
    out.push({ path: p, entry: e });
    if (e.isDirectory()) out.push(...walk(join(dir, e.name), p));
  }
  return out;
}

function imageSize(buf) {
  if (buf[0] === 0x89 && buf[1] === 0x50) {
    return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
  }
  let i = 2;
  while (i < buf.length - 9) {
    if (buf[i] !== 0xff) { i += 1; continue; }
    const m = buf[i + 1];
    if (m >= 0xc0 && m <= 0xc3) return { h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7) };
    i += 2 + buf.readUInt16BE(i + 2);
  }
  return { w: 0, h: 0 };
}

test('game tree fits the gate caps and holds no links', () => {
  const entries = walk(gameDir);
  assert.ok(entries.length <= 993, `game entries ${entries.length}`);
  let total = 0;
  for (const { path, entry } of entries) {
    assert.ok(!entry.isSymbolicLink(), `symlink ${path}`);
    assert.ok(Buffer.byteLength(path) <= 1000, `path ${path}`);
    if (entry.isFile()) total += statSync(join(gameDir, path)).size;
  }
  assert.ok(total <= 50331648, `game bytes ${total}`);
  const index = statSync(join(gameDir, 'index.html'));
  assert.ok(index.isFile() && index.size <= 1048576, 'index.html size');
});

test('screenshots: the four v2 frames, each within gate and dossier-safe bytes', () => {
  const names = readdirSync(shotsDir).filter((n) => !n.startsWith('.')).sort();
  assert.deepEqual(names, ['1-cover.jpg', '2-store.jpg', '3-lamp.jpg', '4-ending.jpg']);
  for (const name of names) {
    assert.match(name, /^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/);
    const buf = readFileSync(join(shotsDir, name));
    assert.ok(buf.length <= 262144, `${name} gate bytes ${buf.length}`);
    assert.ok(buf.length <= 215040, `${name} dossier-safe bytes ${buf.length}`);
    const { w, h } = imageSize(buf);
    assert.ok(Math.max(w, h) <= 1280, `${name} long side ${w}x${h}`);
    assert.ok(Math.min(w, h) >= 480, `${name} short side ${w}x${h}`);
  }
});

test('source text stays under the dossier text cap', () => {
  let total = 0;
  for (const { path, entry } of walk(gameDir)) {
    if (entry.isFile() && /\.(html|js|mjs|css|json)$/.test(path)) total += statSync(join(gameDir, path)).size;
  }
  assert.ok(total < 163840, `source bytes ${total}`);
  assert.ok(total < 122880, `outline budget ${total}`);
});

test('main.ts never removes the output directory', () => {
  const src = readFileSync(join(root, 'main.ts'), 'utf8');
  assert.ok(!/rmSync|rmdirSync/.test(src), 'no rm of output');
  assert.match(src, /mkdirSync/);
  assert.match(src, /buildDossier/);
});

test('game source has no banned runtime features', () => {
  for (const { path, entry } of walk(gameDir)) {
    if (!entry.isFile()) continue;
    const src = readFileSync(join(gameDir, path), 'utf8');
    for (const bad of ['eval(', 'new Function', 'document.cookie', 'serviceWorker', 'fetch(', 'Date.now', 'Math.random']) {
      assert.ok(!src.includes(bad), `${path} contains ${bad}`);
    }
    assert.ok(!/https?:\/\//.test(src), `${path} has a URL`);
  }
});

test('every relative import names a file that exists inside game/src', () => {
  const graph = {
    'world.js': [],
    'memory.js': [],
    'inventory.js': [],
    'puzzles.js': ['./world.js', './inventory.js', './memory.js'],
    'dialogue.js': ['./memory.js', './puzzles.js'],
    'input.js': ['./world.js', './inventory.js'],
    'render.js': ['./world.js', './inventory.js', './puzzles.js', './dialogue.js', './memory.js'],
    'sound.js': [],
    'shots.js': ['./world.js', './puzzles.js', './dialogue.js'],
    'main.js': ['./world.js', './puzzles.js', './dialogue.js', './inventory.js', './render.js', './input.js', './sound.js', './shots.js'],
  };
  for (const [file, imports] of Object.entries(graph)) {
    const src = readFileSync(join(gameDir, 'src', file), 'utf8');
    const found = [...src.matchAll(/from\s+'(\.[^']+)'/g)].map((m) => m[1]).sort();
    assert.deepEqual(found, [...imports].sort(), `${file} import graph`);
    for (const spec of found) assert.ok(existsSync(join(gameDir, 'src', spec.slice(2))), `${file} -> ${spec}`);
  }
  const index = readFileSync(join(gameDir, 'index.html'), 'utf8');
  assert.match(index, /src="\.\/src\/main\.js"/);
  assert.match(index, /href="data:,"/);
  assert.ok(!/https?:\/\//.test(index), 'index has no network reference');
  assert.match(index, /Sella Rook keeps the oil ledger/);
});

function stubCtx(record) {
  const ctx = {
    fillStyle: '', strokeStyle: '', font: '', textAlign: '', textBaseline: '', lineWidth: 1,
    save() {}, restore() {}, setTransform() {},
    fillRect() {}, strokeRect() {}, beginPath() {}, fill() {}, stroke() {},
    arc() {}, ellipse() {}, moveTo() {}, lineTo() {}, quadraticCurveTo() {}, roundRect() {},
    fillText(value) { record.push(String(value)); },
    measureText(value) {
      const px = Number(/(\d+)px/.exec(ctx.font)?.[1] ?? 16);
      return { width: String(value).length * px * 0.55 };
    },
    createLinearGradient() { return { addColorStop() {} }; },
  };
  return ctx;
}

function viewFor(world) {
  const target = world.focusId?.startsWith('hotspot:') ? world.focusId.slice(8) : null;
  return { hoverId: null, sentence: verbSentenceFor(world, target, world.selectedItem) };
}

test('render smoke: every room and staged frame draws without a human', () => {
  for (const room of ['lamp', 'dock', 'market', 'store']) {
    const world = createWorldState();
    moveToRoom(world, room);
    const record = [];
    drawScene(stubCtx(record), world, viewFor(world));
    assert.ok(record.includes('MEMORY LEDGER'), room);
    assert.ok(record.includes('BRANN REMEMBERS'), room);
    assert.ok(record.includes('SELLA REMEMBERS'), room);
    assert.ok(record.some((t) => /STEP \d\/8/.test(t)), room);
    assert.ok(record.includes('STRIKER'), room);
  }
  const coverRecord = [];
  const cover = stageShot('cover');
  drawScene(stubCtx(coverRecord), cover, viewFor(cover));
  assert.ok(coverRecord.includes('BRANN WILL REMEMBER — PIPE RETURNED'), 'cover toast drawn');
  assert.ok(coverRecord.some((t) => t.includes('Ask Brann to vouch')), 'cover vouch option drawn');
  for (const name of ['store', 'lamp', 'ending']) {
    const world = stageShot(name);
    const record = [];
    drawScene(stubCtx(record), world, viewFor(world));
    assert.ok(record.includes('MEMORY LEDGER'), name);
  }
  const endingRecord = [];
  drawScene(stubCtx(endingRecord), stageShot('ending'), viewFor(stageShot('ending')));
  assert.ok(endingRecord.includes('THE END'), 'ending plaque drawn');
  const notebook = createWorldState();
  notebook.notebookOpen = true;
  const notebookRecord = [];
  drawScene(stubCtx(notebookRecord), notebook, viewFor(notebook));
  assert.ok(notebookRecord.some((t) => t.includes("KEEPER'S NOTEBOOK")), 'notebook drawn');
  const dialogue = stageShot('store');
  const dialogueRecord = [];
  drawScene(stubCtx(dialogueRecord), dialogue, viewFor(dialogue));
  assert.ok(dialogueRecord.some((t) => t.includes('Will the river be kind')), 'store dialogue drawn');
});

test('repo hand-in files exist and the README title matches the artefact', () => {
  for (const f of ['LICENSE', 'README.md', 'main.ts', 'serve.ts', 'shots.json', 'package.json', 'vendor/makefun-game.ts', '.makefun/owner.json']) {
    assert.ok(existsSync(join(root, f)), f);
  }
  const owner = JSON.parse(readFileSync(join(root, '.makefun/owner.json'), 'utf8'));
  assert.equal(typeof owner.wallet, 'string');
  const readme = readFileSync(join(root, 'README.md'), 'utf8');
  assert.match(readme, /make\.fun\/badge\/best-point-and-click-game-20261206-2000\.svg/);
  assert.ok(!readme.includes('{owner}'));
  assert.ok(readme.includes('# VESSKAR NIGHT FERRY v2: 4 rooms + dawn, 20 verb hotspots, 8-step lamp chain, 2 NPC memory ledgers'), 'v2 title');
  assert.match(readme, /Sella Rook/);
  assert.match(readme, /ledger/i);
  const shots = JSON.parse(readFileSync(join(root, 'shots.json'), 'utf8'));
  assert.deepEqual(shots.map((s) => s.name), ['1-cover.jpg', '2-store.jpg', '3-lamp.jpg', '4-ending.jpg']);
  assert.deepEqual(shots.map((s) => s.query), ['?shot=cover&seed=1', '?shot=store&seed=1', '?shot=lamp&seed=1', '?shot=ending&seed=1']);
});
