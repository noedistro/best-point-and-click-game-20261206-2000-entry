// Logic tests: the eight-step story chain, three oil routes, NPC memory
// consequences, room guards, save migration and staged shots.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createWorldState, resetWorldState, moveToRoom, listHotspots, ROOMS,
  snapshotWorld, restoreWorld,
} from '../game/src/world.js';
import { applyPuzzleUse, currentStepIndex, currentStepLabel, PUZZLE_STEPS, stepHint } from '../game/src/puzzles.js';
import { inventoryItems, examineItem, notebookLines } from '../game/src/inventory.js';
import {
  brannDialogueFor, sellaDialogueFor, chooseDialogueOption, closeDialogue,
  endingVerdict, endingStats,
} from '../game/src/dialogue.js';
import { endingVariant } from '../game/src/memory.js';
import { hitTestHotspot, verbSentenceFor, cycleFocus, activateFocus, clientToLogical } from '../game/src/input.js';
import { stageShot } from '../game/src/shots.js';

function play(w, hotspot, item = null) {
  return applyPuzzleUse(w, hotspot, item);
}

function chooseAct(w, act) {
  const index = w.dialogue.options.findIndex((o) => o.act === act);
  assert.ok(index >= 0, `option ${act} offered`);
  return chooseDialogueOption(w, index);
}

function flagsJson(w) {
  return JSON.stringify(w.flags);
}

function askAndReturnPipe(w) {
  moveToRoom(w, 'dock'); play(w, 'brann');
  moveToRoom(w, 'market'); play(w, 'pipe');
  moveToRoom(w, 'dock'); play(w, 'brann', 'pipe');
}

function raiseAndFit(w) {
  moveToRoom(w, 'lamp'); play(w, 'winch', 'crank'); play(w, 'drawer');
}

function finishFromGrant(w) {
  moveToRoom(w, 'dock'); play(w, 'fish');
  moveToRoom(w, 'store'); play(w, 'miso', 'fish'); play(w, 'drum', 'oilcan');
  moveToRoom(w, 'lamp'); play(w, 'lamp', 'oilcan'); play(w, 'lamp', 'striker');
  moveToRoom(w, 'dock'); play(w, 'brann', 'chit'); play(w, 'bell');
}

test('world registers 20 verb hotspots across 4 rooms, title numbers hold', () => {
  const all = listHotspots();
  assert.equal(ROOMS.length, 4);
  assert.equal(all.length, 20);
  assert.equal(all.filter((h) => h.verb === 'Walk to').length, 5);
  assert.equal(all.filter((h) => h.verb === 'Enter').length, 1);
  assert.equal(PUZZLE_STEPS.length, 8);
  const store = all.filter((h) => h.room === 'store').map((h) => h.id);
  assert.deepEqual(store.sort(), ['drum', 'ledger-book', 'miso', 'sella', 'walk-market-from-store']);
  const market = all.filter((h) => h.room === 'market').map((h) => h.id);
  assert.ok(!market.includes('miso') && !market.includes('drum'));
  const door = all.find((h) => h.id === 'store-door');
  assert.equal(door.to, 'store');
});

test('inventory starts with three items; the chit appears only after the grant', () => {
  const w = createWorldState();
  assert.deepEqual(inventoryItems(w).map((i) => i.id), ['striker', 'notebook', 'oilcan']);
  assert.match(inventoryItems(w)[2].label, /empty/i);
  w.flags.chitHeld = true;
  assert.ok(inventoryItems(w).some((i) => i.id === 'chit'));
  assert.match(examineItem(w, 'chit'), /Sella Rook/);
  const lines = notebookLines(w);
  assert.equal(lines.length, 10);
  assert.match(lines[9], /oil first; show the chit; own your lies/);
});

test('walkthrough route A: honest ask reaches the trusted dawn ending', () => {
  const w = createWorldState();
  assert.equal(currentStepIndex(w), 0);
  askAndReturnPipe(w);
  assert.equal(w.flags.pipeReturned, true);
  assert.equal(w.flags.crankHeld, true);
  assert.equal(currentStepIndex(w), 2);
  raiseAndFit(w);
  assert.equal(w.flags.housingRaised, true);
  assert.equal(w.flags.wickFitted, true);
  moveToRoom(w, 'store');
  sellaDialogueFor(w);
  assert.equal(w.flags.sellaMet, true);
  chooseAct(w, 'sella-honest');
  assert.equal(w.flags.oilGranted, true);
  assert.equal(w.flags.chitHeld, true);
  finishFromGrant(w);
  assert.equal(w.flags.bellRung, true);
  assert.equal(currentStepIndex(w), 8);
  assert.equal(currentStepLabel(w), 'STEP 8/8 · Dawn crossing');
  assert.equal(endingVariant(w), 'trusted');
  assert.match(endingVerdict(w), /tiller/i);
  const stats = endingStats(w);
  assert.equal(stats.stepsDone, 8);
  assert.equal(stats.memorySummary, 'Brann: trusts · Sella: trusts');
  assert.equal(stats.variant, 'trusted');
});

test('walkthrough route C: bluff, Brann vouches, grant, trusted ending', () => {
  const w = createWorldState();
  moveToRoom(w, 'dock'); play(w, 'brann');
  moveToRoom(w, 'store');
  sellaDialogueFor(w);
  chooseAct(w, 'sella-bluff');
  assert.equal(w.flags.sellaBluffed, true);
  assert.equal(w.flags.oilGranted, false);
  moveToRoom(w, 'market'); play(w, 'pipe');
  moveToRoom(w, 'dock'); play(w, 'brann', 'pipe');
  const node = brannDialogueFor(w);
  assert.ok(node.options.some((o) => o.act === 'vouch'), 'vouch offered');
  chooseAct(w, 'vouch');
  assert.equal(w.flags.sellaVouched, true);
  moveToRoom(w, 'store');
  sellaDialogueFor(w);
  chooseAct(w, 'sella-honest');
  assert.equal(w.flags.oilGranted, true);
  raiseAndFit(w);
  finishFromGrant(w);
  assert.equal(w.flags.bellRung, true);
  assert.equal(endingVariant(w), 'trusted');
});

test('bluff then confess grants the oil and ends confessed', () => {
  const w = createWorldState();
  askAndReturnPipe(w);
  moveToRoom(w, 'store');
  sellaDialogueFor(w);
  chooseAct(w, 'sella-bluff');
  assert.equal(w.flags.oilGranted, true);
  assert.equal(w.flags.sellaBluffed, true);
  sellaDialogueFor(w);
  assert.ok(w.dialogue.options.some((o) => o.act === 'sella-confess'), 'post-grant confess offered');
  chooseAct(w, 'sella-confess');
  assert.equal(w.flags.sellaConfessed, true);
  raiseAndFit(w);
  finishFromGrant(w);
  assert.equal(endingVariant(w), 'confessed');
  assert.match(endingVerdict(w), /owned it/i);
});

test('bluff after the pipe grants at once but ends cold until settled', () => {
  const w = createWorldState();
  askAndReturnPipe(w);
  raiseAndFit(w);
  moveToRoom(w, 'store');
  sellaDialogueFor(w);
  chooseAct(w, 'sella-bluff');
  assert.equal(w.flags.oilGranted, true);
  finishFromGrant(w);
  assert.equal(w.flags.bellRung, true);
  assert.equal(endingVariant(w), 'cold');
});

test('walkthrough route B: the notebook is proof before the pipe returns', () => {
  const w = createWorldState();
  moveToRoom(w, 'store');
  assert.equal(verbSentenceFor(w, 'sella', 'notebook'), "Show keeper's notebook to Sella Rook");
  const shown = play(w, 'sella', 'notebook');
  assert.equal(w.flags.sellaNotebookSeen, true);
  assert.equal(w.flags.sellaMet, true);
  assert.equal(shown.sound, 'ledger');
  assert.equal(w.flags.pipeReturned, false);
  sellaDialogueFor(w);
  chooseAct(w, 'sella-honest');
  assert.equal(w.flags.oilGranted, true);
  assert.equal(w.flags.chitHeld, true);
});

test('wrong orders answer with story lines and no progress change', () => {
  const cases = [
    ['lamp', 'striker', /dry wick|smokes|oil first/i],
    ['winch', 'crank', /crank/i],
    ['drum', 'oilcan', /ledger/i],
    ['bell', null, /fog/i],
    ['lamp', 'oilcan', /empty|housing|wick/i],
    ['drawer', null, /stuck|knock/i],
  ];
  for (const [hotspot, item, pattern] of cases) {
    const w = createWorldState();
    moveToRoom(w, { lamp: 'lamp', winch: 'lamp', drawer: 'lamp', drum: 'store', bell: 'dock' }[hotspot]);
    const before = { ...w.flags };
    const result = play(w, hotspot, item);
    assert.match(result.text, pattern, hotspot);
    const after = { ...w.flags };
    if (hotspot === 'drum') after.sellaMet = before.sellaMet;
    assert.deepEqual(after, before, hotspot);
  }
  const w = createWorldState();
  moveToRoom(w, 'store');
  w.flags.oilGranted = true;
  const before = flagsJson(w);
  assert.match(play(w, 'drum', 'oilcan').text, /Miso/i);
  assert.equal(flagsJson(w), before);
  const p = createWorldState();
  moveToRoom(p, 'market'); play(p, 'pipe');
  moveToRoom(p, 'store');
  const pipeBefore = flagsJson(p);
  assert.match(play(p, 'sella', 'pipe').text, /Brann's pipe/i);
  assert.equal(flagsJson(p), pipeBefore);
});

test('room guard: cross-room puzzle calls answer nothing and change nothing', () => {
  const w = createWorldState();
  moveToRoom(w, 'dock');
  const before = flagsJson(w);
  assert.equal(play(w, 'chart').text, 'Nothing answers there.');
  assert.equal(play(w, 'sella').text, 'Nothing answers there.');
  assert.equal(play(w, 'drum', 'oilcan').text, 'Nothing answers there.');
  assert.equal(flagsJson(w), before);
});

test('no dead end: the worst memory state still recovers to the bell', () => {
  const w = createWorldState();
  moveToRoom(w, 'market'); play(w, 'chart');
  moveToRoom(w, 'dock');
  brannDialogueFor(w);
  chooseAct(w, 'tide-lie');
  moveToRoom(w, 'store');
  sellaDialogueFor(w);
  chooseAct(w, 'sella-bluff');
  assert.equal(w.flags.tideLie, true);
  assert.equal(w.flags.sellaBluffed, true);
  moveToRoom(w, 'market'); play(w, 'pipe');
  moveToRoom(w, 'dock'); play(w, 'brann', 'pipe');
  brannDialogueFor(w);
  chooseAct(w, 'confess-tide');
  brannDialogueFor(w);
  chooseAct(w, 'vouch');
  moveToRoom(w, 'store');
  sellaDialogueFor(w);
  chooseAct(w, 'sella-honest');
  assert.equal(w.flags.oilGranted, true);
  raiseAndFit(w);
  finishFromGrant(w);
  assert.equal(w.flags.bellRung, true);
  assert.equal(endingVariant(w), 'confessed');
});

test('dialogue nodes never offer more than three options', () => {
  const combos = [
    {},
    { pipeReturned: true },
    { pipeReturned: true, tideChartRead: true },
    { pipeReturned: true, tideLie: true, sellaBluffed: true, chitHeld: true },
    { pipeReturned: true, lampLit: true, tideLie: true, sellaBluffed: true, chitHeld: true },
    { sellaBluffed: true },
    { oilGranted: true, chitHeld: true, sellaBluffed: true },
    { oilGranted: true, chitHeld: true },
    { sellaVouched: true },
    { sellaNotebookSeen: true },
  ];
  for (const combo of combos) {
    const w = createWorldState();
    Object.assign(w.flags, combo);
    assert.ok(brannDialogueFor(w).options.length <= 3, JSON.stringify(combo));
    assert.ok(sellaDialogueFor(w).options.length <= 3, JSON.stringify(combo));
  }
  const w = createWorldState();
  w.flags.pipeReturned = true;
  w.flags.sellaBluffed = true;
  w.flags.oilGranted = true;
  w.flags.chitHeld = true;
  assert.ok(brannDialogueFor(w).options.some((o) => o.act === 'vouch'), 'post-grant vouch offered');
});

test('dialogue edges: bad choices ignored, memory acts carry the ledger sound', () => {
  const w = createWorldState();
  brannDialogueFor(w);
  const before = flagsJson(w);
  for (const bad of [-1, 99, 'x', null, NaN]) assert.equal(chooseDialogueOption(w, bad), null);
  assert.equal(flagsJson(w), before);
  closeDialogue(w);
  assert.equal(w.dialogue, null);
  moveToRoom(w, 'market'); play(w, 'chart');
  brannDialogueFor(w);
  const result = chooseAct(w, 'tide-lie');
  assert.equal(w.flags.tideLie, true);
  assert.equal(result.sound, 'ledger');
  assert.match(result.text, /remember/i);
});

test('every dialogue and message line fits the two-line panel budget', () => {
  const combos = [
    {}, { pipeReturned: true }, { pipeReturned: true, lampLit: true },
    { sellaBluffed: true }, { oilGranted: true, misoFed: true },
    { oilGranted: true, oilFull: true }, { sellaVouched: true }, { sellaNotebookSeen: true },
    { chitHeld: true, pipeReturned: true },
  ];
  for (const combo of combos) {
    const w = createWorldState();
    Object.assign(w.flags, combo);
    assert.ok(brannDialogueFor(w).line.length <= 120, brannDialogueFor(w).line);
    assert.ok(sellaDialogueFor(w).line.length <= 120, sellaDialogueFor(w).line);
    for (const option of w.dialogue.options) assert.ok(option.text.length <= 120);
  }
  assert.ok(stepHint(createWorldState()).length <= 120);
});

test('input edges: store rects, overlap order, new sentences, keyboard reach', () => {
  const w = createWorldState();
  moveToRoom(w, 'store');
  assert.equal(hitTestHotspot(w, 500, 200)?.id, 'sella');
  assert.equal(hitTestHotspot(w, 905, 260)?.id, 'miso');
  assert.equal(hitTestHotspot(w, 950, 350)?.id, 'drum');
  assert.equal(hitTestHotspot(w, NaN, 10), null);
  assert.equal(hitTestHotspot(w, Infinity, 10), null);
  assert.equal(hitTestHotspot(w, -50, -50), null);
  assert.equal(hitTestHotspot(w, 99999, 99999), null);
  assert.equal(verbSentenceFor(w, 'sella', null), 'Talk to Sella Rook');
  assert.equal(verbSentenceFor(w, 'brann', 'chit'), 'Show fare chit to Old Brann');
  assert.equal(verbSentenceFor(w, 'store-door', null), "Enter Chandler's Store");
  assert.equal(verbSentenceFor(w, 'brann', 'pipe'), "Give Brann's pipe to Old Brann");
  w.flags.chitHeld = true;
  const seen = new Set();
  for (let i = 0; i < 20; i += 1) seen.add(cycleFocus(w, 1));
  assert.ok(seen.has('item:chit'));
  assert.ok(seen.has('hotspot:sella'));
  const act = activateFocus(w);
  assert.ok(act === null || act.type === 'hotspot' || act.type === 'item');
  const q = clientToLogical(1e9, -1e9, { left: 0, top: 0, width: 640, height: 360 });
  assert.ok(Number.isFinite(q.x) && Number.isFinite(q.y));
});

test('malformed puzzle input never crashes', () => {
  const w = createWorldState();
  for (const args of [[null, {}], ['lamp', 42], ['', null], [42, 'pipe'], ['sella', []]]) {
    const result = applyPuzzleUse(w, args[0], args[1]);
    assert.ok(typeof result.text === 'string' && result.text.length > 0);
  }
  assert.equal(stageShot(42).room, 'lamp');
  assert.equal(stageShot(null).room, 'lamp');
});

test('saves: v2 round-trips, v1 migrates, corrupt saves fall back safely', () => {
  const w = createWorldState();
  Object.assign(w.flags, { pipeReturned: true, sellaBluffed: true, oilGranted: true, chitHeld: true, tideConfessed: true });
  const saved = JSON.parse(snapshotWorld(w));
  assert.equal(saved.v, 2);
  const back = restoreWorld(snapshotWorld(w));
  assert.equal(back.flags.sellaBluffed, true);
  assert.equal(back.flags.chitHeld, true);
  assert.equal(back.memoryToast, null);
  const v1 = JSON.stringify({ v: 1, room: 'dock', flags: { pipeReturned: true, lampLit: true }, notebookOpens: 3, clockSec: 90 });
  const migrated = restoreWorld(v1);
  assert.equal(migrated.room, 'dock');
  assert.equal(migrated.flags.pipeReturned, true);
  assert.equal(migrated.flags.sellaMet, false);
  assert.equal(migrated.flags.oilGranted, false);
  for (const bad of ['{broken', '"text"', '[]', 'null', '42', '{"v":99}', '', null, 42]) {
    const restored = restoreWorld(bad);
    assert.equal(restored.flags.lampLit, false);
    assert.equal(restored.room, 'lamp');
  }
  const clamped = restoreWorld(JSON.stringify({ v: 2, room: 7, flags: { lampLit: 'yes', extraFlag: true }, notebookOpens: 1e15, clockSec: 1e15 }));
  assert.equal(clamped.flags.lampLit, false);
  assert.ok(clamped.clockSec <= 604800);
  assert.ok(clamped.notebookOpens <= 9999);
  assert.equal(clamped.room, 'lamp');
  const t = createWorldState();
  t.memoryToast = 'x';
  t.toastUntilSec = 9;
  resetWorldState(t);
  assert.equal(t.memoryToast, null);
  assert.equal(t.toastUntilSec, 0);
});

test('staged shots set the promised v2 frames deterministically', () => {
  const cover = stageShot('cover');
  assert.equal(cover.room, 'dock');
  assert.equal(cover.flags.pipeReturned, true);
  assert.equal(cover.flags.sellaBluffed, true);
  assert.equal(cover.flags.housingRaised, true);
  assert.equal(cover.flags.wickFitted, true);
  assert.equal(currentStepLabel(cover), 'STEP 5/8 · Earn the oil');
  assert.ok(cover.dialogue.options.some((o) => o.act === 'vouch'));
  assert.equal(cover.memoryToast, 'BRANN WILL REMEMBER — PIPE RETURNED');
  const store = stageShot('store');
  assert.equal(store.room, 'store');
  assert.equal(store.flags.oilGranted, true);
  assert.equal(store.flags.chitHeld, true);
  assert.equal(store.flags.misoFed, true);
  assert.equal(currentStepLabel(store), 'STEP 6/8 · Fetch the oil');
  assert.equal(store.memoryToast, 'SELLA REMEMBERS — OIL GRANTED · CHIT STAMPED');
  const lamp = stageShot('lamp');
  assert.equal(lamp.flags.oilFull, true);
  assert.equal(lamp.flags.lampOiled, false);
  assert.equal(lamp.selectedItem, 'oilcan');
  assert.equal(lamp.memoryToast, null);
  const ending = stageShot('ending');
  assert.equal(ending.flags.bellRung, true);
  assert.equal(endingVariant(ending), 'trusted');
  assert.match(endingVerdict(ending), /tiller/i);
  assert.equal(ending.memoryToast, null);
  const again = stageShot('cover');
  assert.deepEqual(again.flags, cover.flags);
  assert.equal(again.memoryToast, cover.memoryToast);
  assert.equal(stageShot('nonsense').room, 'lamp');
});
