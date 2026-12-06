// Gate tests: the RULES gate rows, checked against the files on disk.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, lstatSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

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

test('screenshots: 3-4 files, each within gate and dossier-safe bytes', () => {
  const names = readdirSync(shotsDir).filter((n) => !n.startsWith('.')).sort();
  assert.ok(names.length >= 3 && names.length <= 4, `count ${names.length}`);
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

test('repo hand-in files exist', () => {
  for (const f of ['LICENSE', 'README.md', 'main.ts', 'serve.ts', 'shots.json', 'package.json', 'vendor/makefun-game.ts', '.makefun/owner.json']) {
    assert.ok(existsSync(join(root, f)), f);
  }
  const owner = JSON.parse(readFileSync(join(root, '.makefun/owner.json'), 'utf8'));
  assert.equal(typeof owner.wallet, 'string');
  const readme = readFileSync(join(root, 'README.md'), 'utf8');
  assert.match(readme, /make\.fun\/badge\/best-point-and-click-game-20261206-2000\.svg/);
  assert.ok(!readme.includes('{owner}'));
});
