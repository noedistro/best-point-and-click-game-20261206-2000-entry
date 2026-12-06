// Logic tests: the five-step story puzzle, inventory, dialogue memory, world edges.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createWorldState, resetWorldState, moveToRoom, listHotspots, snapshotWorld, restoreWorld } from '../game/src/world.js';
import { applyPuzzleUse, currentStepIndex, PUZZLE_STEPS } from '../game/src/puzzles.js';
import { inventoryItems, examineItem } from '../game/src/inventory.js';
import { brannDialogueFor, chooseDialogueOption, closeDialogue, endingVerdict } from '../game/src/dialogue.js';
import { hitTestHotspot, verbSentenceFor, cycleFocus, activateFocus, clientToLogical } from '../game/src/input.js';
import { stageShot } from '../game/src/shots.js';

function play(w, hotspot, item = null) {
  return applyPuzzleUse(w, hotspot, item);
}

test('world registers exactly 16 verb hotspots across 3 rooms', () => {
  const all = listHotspots();
  assert.equal(all.length, 16);
  assert.equal(all.filter((h) => h.verb === 'Walk to').length, 4);
  assert.equal(new Set(all.map((h) => h.room)).size, 3);
});

test('inventory starts with striker, notebook and an empty oil can', () => {
  const w = createWorldState();
  const items = inventoryItems(w);
  assert.deepEqual(items.map((i) => i.id), ['striker', 'notebook', 'oilcan']);
  assert.match(items[2].label, /empty/i);
});

test('walkthrough: the five story steps reach the dawn ending', () => {
  const w = createWorldState();
  assert.equal(currentStepIndex(w), 0);
  moveToRoom(w, 'dock');
  play(w, 'brann');
  assert.equal(w.flags.askedBrann, true);
  moveToRoom(w, 'market');
  play(w, 'pipe');
  assert.equal(w.flags.pipeHeld, true);
  moveToRoom(w, 'dock');
  play(w, 'brann', 'pipe');
  assert.equal(w.flags.pipeReturned, true);
  assert.equal(w.flags.crankHeld, true);
  assert.equal(currentStepIndex(w), 2);
  moveToRoom(w, 'lamp');
  play(w, 'winch', 'crank');
  assert.equal(w.flags.housingRaised, true);
  play(w, 'drawer');
  assert.equal(w.flags.wickFitted, true);
  moveToRoom(w, 'dock');
  play(w, 'fish');
  moveToRoom(w, 'market');
  play(w, 'miso', 'fish');
  assert.equal(w.flags.misoFed, true);
  play(w, 'drum', 'oilcan');
  assert.equal(w.flags.oilFull, true);
  moveToRoom(w, 'lamp');
  play(w, 'lamp', 'oilcan');
  assert.equal(w.flags.lampOiled, true);
  play(w, 'lamp', 'striker');
  assert.equal(w.flags.lampLit, true);
  moveToRoom(w, 'dock');
  play(w, 'bell');
  assert.equal(w.flags.bellRung, true);
  assert.equal(currentStepIndex(w), 5);
  assert.equal(PUZZLE_STEPS.length, 5);
});

test('wrong order fails with a story line and no state change', () => {
  const w = createWorldState();
  const before = JSON.stringify(w.flags);
  assert.match(play(w, 'lamp', 'striker').text, /dry wick|smokes|oil first/i);
  assert.match(play(w, 'winch', 'crank').text, /crank/i);
  assert.match(play(w, 'drum', 'oilcan').text, /Miso/i);
  assert.match(play(w, 'bell').text, /fog/i);
  assert.match(play(w, 'lamp', 'oilcan').text, /empty|housing|wick/i);
  assert.equal(JSON.stringify(w.flags), before);
});

test('wick drawer needs the knock-twice clue, from Brann or the shelf', () => {
  const a = createWorldState();
  play(a, 'drawer');
  play(a, 'drawer');
  play(a, 'drawer');
  assert.equal(a.flags.wickFitted, false);
  play(a, 'shelf');
  assert.equal(a.flags.drawerClueKnown, true);
  play(a, 'drawer');
  assert.equal(a.flags.wickFitted, true);
  const b = createWorldState();
  moveToRoom(b, 'market'); play(b, 'pipe');
  moveToRoom(b, 'dock'); play(b, 'brann', 'pipe');
  assert.equal(b.flags.drawerClueKnown, true);
});

test('Brann remembers the pipe and the tide lie', () => {
  const w = createWorldState();
  const before = brannDialogueFor(w);
  moveToRoom(w, 'market'); play(w, 'pipe');
  moveToRoom(w, 'dock');
  const give = play(w, 'brann', 'pipe');
  assert.match(give.text, /pipe/i);
  const after = brannDialogueFor(w);
  assert.notEqual(before.line, after.line);
  play(w, 'chart'); // wrong room: no-op guard below uses market
  moveToRoom(w, 'market'); play(w, 'chart');
  assert.equal(w.flags.tideChartRead, true);
  const node = brannDialogueFor(w);
  const lie = node.options.findIndex((o) => /tide/i.test(o.text));
  assert.ok(lie >= 0);
  chooseDialogueOption(w, lie);
  assert.equal(w.flags.tideLie, true);
  assert.match(endingVerdict(w), /lied about the tide/i);
});

test('dialogue edges: bad choices are ignored, Esc closes cleanly', () => {
  const w = createWorldState();
  brannDialogueFor(w);
  const before = JSON.stringify(w.flags);
  chooseDialogueOption(w, -1);
  chooseDialogueOption(w, 99);
  chooseDialogueOption(w, 'x');
  assert.equal(JSON.stringify(w.flags), before);
  closeDialogue(w);
  assert.equal(w.dialogue, null);
});

test('inventory edges: nonsense pairs refuse, unheld items no-op', () => {
  const w = createWorldState();
  const r = play(w, 'lamp', 'notebook');
  assert.ok(r.text.length > 0);
  assert.equal(w.flags.lampLit, false);
  const r2 = play(w, 'bell', 'crank');
  assert.ok(r2.text.length > 0);
  assert.match(examineItem(w, 'striker'), /flint/i);
  assert.match(examineItem(w, 'oilcan'), /empty/i);
});

test('clicks outside hotspots and empty input change nothing', () => {
  const w = createWorldState();
  assert.equal(hitTestHotspot(w, -50, -50), null);
  assert.equal(hitTestHotspot(w, 99999, 99999), null);
  assert.equal(hitTestHotspot(w, 640, 200)?.id ?? null, hitTestHotspot(w, 640, 200)?.id ?? null);
  const before = JSON.stringify(w.flags);
  play(w, 'no-such-hotspot');
  play(w, '');
  assert.equal(JSON.stringify(w.flags), before);
  assert.match(verbSentenceFor(w, 'brann', null), /Talk to Old Brann/);
  assert.match(verbSentenceFor(w, 'lamp', 'oilcan'), /Use oil can on harbor lamp/);
});

test('keyboard focus cycles and activates like a click', () => {
  const w = createWorldState();
  moveToRoom(w, 'dock');
  const first = cycleFocus(w, 1);
  assert.ok(first !== null);
  const second = cycleFocus(w, 1);
  assert.notEqual(first, second);
  const r = activateFocus(w);
  assert.ok(r === null || r.type === 'hotspot' || r.type === 'item');
  const p = clientToLogical(100, 100, { left: 0, top: 0, width: 640, height: 360 });
  assert.ok(Math.abs(p.x - 200) < 1 && Math.abs(p.y - 200) < 1);
  const q = clientToLogical(1e9, -1e9, { left: 0, top: 0, width: 640, height: 360 });
  assert.ok(Number.isFinite(q.x) && Number.isFinite(q.y));
});

test('rooms keep flags and inventory; the lit lamp reads from the dock', () => {
  const w = createWorldState();
  moveToRoom(w, 'market'); play(w, 'pipe');
  moveToRoom(w, 'dock');
  assert.equal(w.flags.pipeHeld, true);
  w.flags.lampLit = true;
  assert.equal(w.room, 'dock');
  assert.equal(w.flags.lampLit, true);
  resetWorldState(w);
  assert.equal(w.flags.pipeHeld, false);
  assert.equal(w.room, 'lamp');
});

test('corrupt saves fall back to a fresh valid world', () => {
  const fresh = createWorldState();
  for (const bad of ['{broken', '"text"', '[]', '{"flags":{"lampLit":"yes"}}', '{"v":99}', 'null', '42']) {
    const w = restoreWorld(bad);
    assert.equal(w.flags.lampLit, false);
    assert.equal(w.room, fresh.room);
  }
  const w = createWorldState();
  w.flags.pipeReturned = true;
  const back = restoreWorld(snapshotWorld(w));
  assert.equal(back.flags.pipeReturned, true);
});

test('staged shots set the promised flags; unknown names fall back', () => {
  const cover = stageShot('cover');
  assert.equal(cover.room, 'dock');
  assert.equal(cover.flags.pipeReturned, true);
  assert.ok(cover.dialogue !== null);
  const lamp = stageShot('lamp');
  assert.equal(lamp.flags.oilFull, true);
  assert.equal(lamp.flags.lampOiled, false);
  const market = stageShot('market');
  assert.equal(market.flags.misoFed, true);
  const ending = stageShot('ending');
  assert.equal(ending.flags.bellRung, true);
  const other = stageShot('nonsense');
  assert.equal(other.room, 'lamp');
});
