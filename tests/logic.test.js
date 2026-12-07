// Logic tests: the nine-step story chain, three oil routes, witnessed
// memory, plate geometry, wrap budgets, save migration and staged shots.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createWorldState, resetWorldState, moveToRoom, listHotspots, ROOMS,
  snapshotWorld, restoreWorld,
} from '../game/src/world.js';
import {
  applyPuzzleUse, currentStepIndex, currentStepLabel, PUZZLE_STEPS, stepHint,
  stepPipStates, witnessLamp,
} from '../game/src/puzzles.js';
import { inventoryItems, examineItem, notebookLines } from '../game/src/inventory.js';
import {
  brannDialogueFor, sellaDialogueFor, chooseDialogueOption, closeDialogue,
  endingVerdict, endingStats,
} from '../game/src/dialogue.js';
import { endingVariant, MEMORY_EVENT_IDS } from '../game/src/memory.js';
import { hitTestHotspot, verbSentenceFor, cycleFocus, activateFocus, clientToLogical } from '../game/src/input.js';
import { stageShot } from '../game/src/shots.js';
import {
  plateRectFor, chipRectFor, bubbleRectFor, titleRectFor,
  dialogueBandRects, ledgerBandRects, optionCenterY,
  PLATE_FONT_PX, LEDGER_FONT_PX, STAMP_FONT_PX, DIALOGUE_FONT_PX, CHIP_FONT_PX, BUBBLE_FONT_PX,
  LEDGER_BRANN_W, LEDGER_SELLA_W, LEDGER_MARK_DX,
  PANEL_Y, PANEL_H, OPTION_FONT_PX, INVENTORY_TOP_Y,
} from '../game/src/render.js';
import { brannLedgerLines, sellaLedgerLines } from '../game/src/memory.js';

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

const stubMeasure = (text, px) => String(text).length * px * 0.62;

function wrapCount(text, px, maxWidth) {
  const words = String(text).split(' ');
  let lines = 1;
  let line = '';
  for (const word of words) {
    const trial = line === '' ? word : `${line} ${word}`;
    if (stubMeasure(trial, px) > maxWidth && line !== '') {
      lines += 1;
      line = word;
    } else {
      line = trial;
    }
  }
  return lines;
}

function intersects(a, b) {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
}

test('world registers 24 verb hotspots across 4 rooms; title numbers come from code', () => {
  const all = listHotspots();
  assert.equal(ROOMS.length, 4);
  assert.equal(all.length, 24);
  assert.equal(all.filter((h) => h.verb === 'Walk to').length, 5);
  assert.equal(all.filter((h) => h.verb === 'Enter').length, 1);
  assert.equal(all.filter((h) => h.verb !== 'Walk to').length, 19);
  assert.equal(PUZZLE_STEPS.length, 9);
  assert.equal(MEMORY_EVENT_IDS.length, 12);
  assert.equal('VESSKAR NIGHT FERRY v3: 4 rooms + dawn, 24 hotspots, 9-step lamp chain, 2 NPCs who remember 12 deeds'.length, 100);
  const byRoom = (room) => all.filter((h) => h.room === room).map((h) => h.id).sort();
  assert.deepEqual(byRoom('lamp'), ['drawer', 'lamp', 'lamp-glass', 'shelf', 'walk-dock-from-lamp', 'winch']);
  assert.deepEqual(byRoom('dock'), ['bell', 'board', 'brann', 'ferry-rope', 'fish', 'walk-lamp', 'walk-market']);
  assert.deepEqual(byRoom('market'), ['chart', 'pipe', 'store-door', 'store-window', 'walk-dock-from-market']);
  assert.deepEqual(byRoom('store'), ['drum', 'ledger-book', 'miso', 'sella', 'shelf-tins', 'walk-market-from-store']);
  const lampIds = all.filter((h) => h.room === 'lamp').map((h) => h.id);
  assert.ok(lampIds.indexOf('lamp-glass') < lampIds.indexOf('lamp'), 'glass wins its overlap with the lamp');
  const storeIds = all.filter((h) => h.room === 'store').map((h) => h.id);
  assert.ok(storeIds.indexOf('miso') < storeIds.indexOf('drum'), 'the cat wins her overlap with the drum');
  for (const h of all.filter((x) => x.verb !== 'Walk to')) {
    assert.ok(Number.isFinite(h.plateDx) && Number.isFinite(h.plateDy), `${h.id} carries plate offsets`);
  }
});

test('hit tests land on the new rects and the locked overlaps', () => {
  const w = createWorldState();
  moveToRoom(w, 'lamp');
  assert.equal(hitTestHotspot(w, 640, 180)?.id, 'lamp-glass');
  assert.equal(hitTestHotspot(w, 640, 320)?.id, 'lamp');
  moveToRoom(w, 'store');
  assert.equal(hitTestHotspot(w, 430, 200)?.id, 'sella');
  assert.equal(hitTestHotspot(w, 235, 155)?.id, 'shelf-tins');
  assert.equal(hitTestHotspot(w, 905, 260)?.id, 'miso');
  assert.equal(hitTestHotspot(w, 950, 350)?.id, 'drum');
  moveToRoom(w, 'dock');
  assert.equal(hitTestHotspot(w, 205, 310)?.id, 'ferry-rope');
  assert.equal(hitTestHotspot(w, 930, 390)?.id, 'brann');
  moveToRoom(w, 'market');
  assert.equal(hitTestHotspot(w, 860, 200)?.id, 'store-window');
});

test('verb plates never overlap each other, the chip, the bubble or the room title', () => {
  assert.equal(PLATE_FONT_PX, 27);
  assert.equal(LEDGER_FONT_PX, 20);
  assert.equal(STAMP_FONT_PX, 16);
  assert.equal(DIALOGUE_FONT_PX, 25);
  assert.equal(CHIP_FONT_PX, 20);
  assert.equal(BUBBLE_FONT_PX, 22);
  const all = listHotspots();
  for (const room of ['lamp', 'dock', 'market', 'store']) {
    const plates = all.filter((h) => h.room === room && h.verb !== 'Walk to')
      .map((h) => ({ id: h.id, rect: plateRectFor(h, stubMeasure) }));
    for (let i = 0; i < plates.length; i += 1) {
      for (let j = i + 1; j < plates.length; j += 1) {
        assert.ok(!intersects(plates[i].rect, plates[j].rect), `${room}: ${plates[i].id} overlaps ${plates[j].id}`);
      }
    }
    const title = titleRectFor(room, stubMeasure);
    for (const p of plates) assert.ok(!intersects(p.rect, title), `${room}: ${p.id} overlaps the title`);
  }
  for (const [room, npc] of [['dock', 'brann'], ['store', 'sella']]) {
    const plates = all.filter((h) => h.room === room && h.verb !== 'Walk to')
      .map((h) => ({ id: h.id, rect: plateRectFor(h, stubMeasure) }));
    const chip = chipRectFor(npc, stubMeasure);
    const bubble = bubbleRectFor(room);
    for (const p of plates) {
      assert.ok(!intersects(p.rect, chip), `${room}: ${p.id} overlaps the memory chip`);
      assert.ok(!intersects(p.rect, bubble), `${room}: ${p.id} overlaps the speech bubble`);
    }
    assert.ok(!intersects(chip, bubble), `${room}: chip overlaps the bubble`);
    assert.ok(!intersects(chip, titleRectFor(room, stubMeasure)), `${room}: chip overlaps the title`);
  }
});

test('ledger text plus stamp fits its column at the locked font sizes', () => {
  const states = [createWorldState(), stageShot('cover'), stageShot('store'), stageShot('ending')];
  const worst = createWorldState();
  Object.assign(worst.flags, {
    pipeReturned: true, tideLie: true, tideConfessed: true, brannChitSeen: true, lampWitnessed: true,
    sellaBluffed: true, sellaConfessed: true, oilGranted: true, chitHeld: true, misoFed: true,
  });
  worst.memoryClock = {
    'pipe-returned': 390, 'tide-confessed': 400, 'chit-shown': 700, 'lamp-witnessed': 640,
    'sella-confessed': 420, 'oil-granted': 430, 'miso-fed': 440,
  };
  states.push(worst);
  for (const w of states) {
    for (const [lines, width] of [[brannLedgerLines(w), LEDGER_BRANN_W], [sellaLedgerLines(w), LEDGER_SELLA_W]]) {
      for (const line of lines) {
        const used = LEDGER_MARK_DX + stubMeasure(line.text, LEDGER_FONT_PX)
          + (line.stamp ? 6 + stubMeasure(line.stamp, STAMP_FONT_PX) : 0);
        assert.ok(used <= width, `"${line.text}" needs ${used} of ${width}`);
      }
    }
  }
});

test('dialogue band never overlaps: wrapped lines clear the options, ledger and inventory', () => {
  assert.equal(DIALOGUE_FONT_PX, 25, 'dialogue stays 15px effective on the 768 shrink');
  assert.equal(OPTION_FONT_PX, 23, 'options stay 13.8px effective on the 768 shrink');
  const panelBottom = PANEL_Y + PANEL_H;
  assert.equal(panelBottom, INVENTORY_TOP_Y, 'the panel ends where the inventory strip begins');
  const gap = (upper, lower) => lower.y - (upper.y + upper.h);
  const checkBand = (lineCount, optionCount, label) => {
    const band = dialogueBandRects(lineCount, optionCount);
    for (const rect of [band.speaker, ...band.dialogue, ...band.options]) {
      assert.ok(rect.y >= PANEL_Y, `${label}: text starts inside the panel`);
      assert.ok(rect.y + rect.h <= panelBottom, `${label}: text ends inside the panel`);
    }
    if (band.dialogue.length > 0) {
      assert.ok(gap(band.speaker, band.dialogue[0]) >= 2, `${label}: speaker clears dialogue line 1`);
    }
    for (let i = 1; i < band.dialogue.length; i += 1) {
      assert.ok(gap(band.dialogue[i - 1], band.dialogue[i]) >= 1, `${label}: dialogue lines stay apart`);
    }
    for (let i = 1; i < band.options.length; i += 1) {
      assert.ok(gap(band.options[i - 1], band.options[i]) >= 1, `${label}: options stay apart`);
    }
    if (band.dialogue.length > 0 && band.options.length > 0) {
      const last = band.dialogue[band.dialogue.length - 1];
      assert.ok(!intersects(last, band.options[0]), `${label}: option 1 must not touch the last dialogue line`);
      assert.ok(gap(last, band.options[0]) >= 4, `${label}: option 1 keeps a 4px gap under the dialogue`);
    }
    if (band.dialogue.length > 0) {
      const last = band.dialogue[band.dialogue.length - 1];
      assert.ok(gap(last, band.hint[0]) >= 4, `${label}: the goal hint clears a two-line message`);
      assert.ok(band.hint[1].y + band.hint[1].h <= panelBottom, `${label}: the hint stays inside the panel`);
    }
    band.options.forEach((rect, i) => {
      assert.equal(rect.y + rect.h / 2, optionCenterY(i), `${label}: option ${i + 1} rect matches its click centre`);
    });
  };
  checkBand(2, 3, 'worst case: two dialogue lines and three options');
  checkBand(1, 3, 'one dialogue line and three options');
  checkBand(2, 1, 'two dialogue lines and one option');
  checkBand(2, 0, 'two dialogue lines and no options');
  checkBand(1, 0, 'one dialogue line and no options');
  for (const shot of ['cover', 'store', 'lamp', 'ending']) {
    const w = stageShot(shot);
    if (w.dialogue) {
      checkBand(wrapCount(w.dialogue.line, DIALOGUE_FONT_PX, 672), w.dialogue.options.length, `shot ${shot}`);
    } else {
      checkBand(wrapCount(w.message.text, DIALOGUE_FONT_PX, 672), 0, `shot ${shot} message`);
    }
  }
  const combos = [
    {}, { pipeReturned: true }, { pipeReturned: true, lampLit: true },
    { sellaBluffed: true }, { oilGranted: true, misoFed: true },
    { oilGranted: true, oilFull: true }, { sellaVouched: true }, { sellaNotebookSeen: true },
    { chitHeld: true, pipeReturned: true },
    { pipeReturned: true, tideLie: true }, { pipeReturned: true, ropeMended: true },
    { pipeReturned: true, lampLit: true, chitHeld: true, lampWitnessed: true },
    { pipeReturned: true, tideLie: true, sellaBluffed: true, chitHeld: true, lampLit: true },
  ];
  for (const combo of combos) {
    const w = createWorldState();
    Object.assign(w.flags, combo);
    w.memoryClock = {
      'sella-bluffed': 340, 'lamp-witnessed': 640, 'oil-granted': 530, 'tide-lie': 370,
      'rope-mended': 430, 'brann-vouched': 480, 'notebook-shown': 370, 'miso-fed': 430,
    };
    for (const node of [brannDialogueFor(w), sellaDialogueFor(w)]) {
      checkBand(wrapCount(node.line, DIALOGUE_FONT_PX, 672), node.options.length, `node ${node.speaker}: ${node.line}`);
    }
  }
  const ledger = ledgerBandRects();
  const ledgerRows = [ledger.header, ledger.titles, ...ledger.lines];
  for (const rect of ledgerRows) {
    assert.ok(rect.y >= PANEL_Y && rect.y + rect.h <= panelBottom, 'ledger rows stay inside the panel');
  }
  for (let i = 1; i < ledgerRows.length; i += 1) {
    assert.ok(gap(ledgerRows[i - 1], ledgerRows[i]) >= 2, 'ledger rows stay apart');
  }
});

test('inventory starts with three items; the notebook lists nine steps', () => {
  const w = createWorldState();
  assert.deepEqual(inventoryItems(w).map((i) => i.id), ['striker', 'notebook', 'oilcan']);
  assert.match(inventoryItems(w)[2].label, /empty/i);
  w.flags.chitHeld = true;
  assert.ok(inventoryItems(w).some((i) => i.id === 'chit'));
  assert.match(examineItem(w, 'chit'), /Sella Rook/);
  const lines = notebookLines(w);
  assert.equal(lines.length, 11);
  assert.match(lines[8], /Settle the fare/);
  assert.match(lines[10], /oil first; show the chit; own your lies/);
});

test('walkthrough route A: honest ask, rope, glass, witnessed lamp, trusted dawn', () => {
  const w = createWorldState();
  assert.equal(currentStepIndex(w), 0);
  assert.equal(currentStepLabel(w), 'STEP 1/9 · Ask Brann');
  askAndReturnPipe(w);
  assert.equal(w.flags.pipeReturned, true);
  assert.equal(w.flags.crankHeld, true);
  assert.equal(currentStepIndex(w), 2);
  moveToRoom(w, 'dock');
  const rope = play(w, 'ferry-rope', 'crank');
  assert.equal(w.flags.ropeMended, true);
  assert.equal(rope.sound, 'ledger');
  assert.equal(w.memoryClock['rope-mended'], w.clockSec);
  raiseAndFit(w);
  assert.equal(w.flags.housingRaised, true);
  assert.equal(w.flags.wickFitted, true);
  play(w, 'lamp-glass');
  assert.equal(w.flags.glassPolished, true);
  moveToRoom(w, 'store');
  sellaDialogueFor(w);
  assert.equal(w.flags.sellaMet, true);
  chooseAct(w, 'sella-honest');
  assert.equal(w.flags.oilGranted, true);
  assert.equal(w.flags.chitHeld, true);
  finishFromGrant(w);
  assert.equal(w.flags.lampWitnessed, true, 'the dock interaction after lighting witnesses the lamp');
  assert.equal(w.flags.bellRung, true);
  assert.equal(currentStepIndex(w), 9);
  assert.equal(currentStepLabel(w), 'STEP 9/9 · Dawn crossing');
  assert.equal(endingVariant(w), 'trusted');
  assert.match(endingVerdict(w), /tiller/i);
  const stats = endingStats(w);
  assert.equal(stats.stepsDone, 9);
  assert.equal(stats.memorySummary, 'Brann remembers 4/6 · Sella remembers 2/6');
  assert.equal(stats.variant, 'trusted');
});

test('progress pips fill per step, independently of the prefix label', () => {
  const w = createWorldState();
  askAndReturnPipe(w);
  raiseAndFit(w);
  moveToRoom(w, 'store');
  sellaDialogueFor(w);
  chooseAct(w, 'sella-honest');
  moveToRoom(w, 'dock'); play(w, 'fish');
  moveToRoom(w, 'store'); play(w, 'miso', 'fish'); play(w, 'drum', 'oilcan');
  assert.equal(currentStepLabel(w), 'STEP 7/9 · Light the lamp');
  moveToRoom(w, 'dock');
  play(w, 'brann', 'chit');
  assert.equal(w.flags.brannChitSeen, true);
  assert.equal(w.flags.lampLit, false);
  const pips = stepPipStates(w);
  assert.equal(pips.length, 9);
  assert.equal(pips[7], 'filled', 'step 8 pip fills before the lamp is lit');
  assert.equal(pips[6], 'current', 'step 7 stays the prefix step');
  assert.equal(pips[8], 'empty');
  assert.equal(currentStepLabel(w), 'STEP 7/9 · Light the lamp');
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

test('step 8 never locks: the bell rings without the chit and ends cold', () => {
  const w = createWorldState();
  askAndReturnPipe(w);
  raiseAndFit(w);
  moveToRoom(w, 'store');
  sellaDialogueFor(w);
  chooseAct(w, 'sella-honest');
  moveToRoom(w, 'dock'); play(w, 'fish');
  moveToRoom(w, 'store'); play(w, 'miso', 'fish'); play(w, 'drum', 'oilcan');
  moveToRoom(w, 'lamp'); play(w, 'lamp', 'oilcan'); play(w, 'lamp', 'striker');
  moveToRoom(w, 'dock');
  play(w, 'bell');
  assert.equal(w.flags.bellRung, true);
  assert.equal(w.flags.brannChitSeen, false);
  assert.equal(PUZZLE_STEPS[7].done(w.flags), false, 'step 8 stays open');
  assert.equal(endingStats(w).stepsDone, 8);
  assert.equal(endingVariant(w), 'cold');
});

test('new hotspots teach and remember without ever gating the chain', () => {
  const w = createWorldState();
  moveToRoom(w, 'market');
  const win = play(w, 'store-window');
  assert.equal(w.flags.windowSeen, true);
  assert.equal(w.flags.sellaMet, false, 'the window previews Sella without meeting her');
  assert.match(win.text, /Sella/);
  moveToRoom(w, 'store');
  const tins = play(w, 'shelf-tins');
  assert.equal(w.flags.tinsRead, true);
  assert.match(tins.text, /honest/i);
  moveToRoom(w, 'dock');
  const before = flagsJson(w);
  assert.match(play(w, 'ferry-rope').text, /crank/i);
  assert.equal(flagsJson(w), before, 'rope without the crank changes nothing');
  moveToRoom(w, 'lamp');
  const beforeGlass = flagsJson(w);
  assert.match(play(w, 'lamp-glass').text, /raise|housing/i);
  assert.equal(flagsJson(w), beforeGlass, 'glass before the housing changes nothing');
  askAndReturnPipe(w);
  raiseAndFit(w);
  play(w, 'lamp-glass');
  assert.equal(w.flags.glassPolished, true);
  const polished = flagsJson(w);
  assert.match(play(w, 'lamp-glass').text, /clear|shine|fog/i);
  assert.equal(flagsJson(w), polished, 're-polishing is lore, not progress');
  moveToRoom(w, 'store');
  sellaDialogueFor(w);
  chooseAct(w, 'sella-honest');
  assert.match(play(w, 'shelf-tins').text, /chit/i, 'tins mention the stamped chit after the grant');
});

test('witnessLamp fires on the first dock interaction after lighting, once', () => {
  const w = createWorldState();
  moveToRoom(w, 'dock');
  assert.equal(witnessLamp(w), false);
  assert.equal(w.flags.lampWitnessed, false);
  w.flags.lampLit = true;
  w.clockSec = 640;
  play(w, 'board');
  assert.equal(w.flags.lampWitnessed, true);
  assert.equal(w.memoryToast, 'BRANN REMEMBERS — HE SAW THE LAMP (1/6)');
  assert.equal(w.memoryClock['lamp-witnessed'], 640);
  w.clockSec = 700;
  play(w, 'board');
  assert.equal(w.memoryClock['lamp-witnessed'], 640, 'second dock interaction is idempotent');
  const d = createWorldState();
  d.flags.lampLit = true;
  d.clockSec = 640;
  moveToRoom(d, 'dock');
  brannDialogueFor(d);
  assert.equal(d.flags.lampWitnessed, true, 'opening Brann dialogue witnesses too');
});

test('wrong orders answer with story lines and no progress change', () => {
  const cases = [
    ['lamp', 'striker', 'lamp', /dry wick|smokes|oil first/i],
    ['winch', 'crank', 'lamp', /crank/i],
    ['drum', 'oilcan', 'store', /ledger/i],
    ['bell', null, 'dock', /fog/i],
    ['lamp', 'oilcan', 'lamp', /empty|housing|wick/i],
    ['drawer', null, 'lamp', /stuck|knock/i],
    ['ferry-rope', 'crank', 'dock', /crank/i],
    ['lamp-glass', null, 'lamp', /raise|housing/i],
  ];
  for (const [hotspot, item, room, pattern] of cases) {
    const w = createWorldState();
    moveToRoom(w, room);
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
  const reuse = createWorldState();
  askAndReturnPipe(reuse);
  raiseAndFit(reuse);
  moveToRoom(reuse, 'store');
  sellaDialogueFor(reuse);
  chooseAct(reuse, 'sella-honest');
  moveToRoom(reuse, 'dock'); play(reuse, 'fish');
  moveToRoom(reuse, 'store'); play(reuse, 'miso', 'fish'); play(reuse, 'drum', 'oilcan');
  moveToRoom(reuse, 'lamp'); play(reuse, 'lamp', 'oilcan');
  const oiled = flagsJson(reuse);
  assert.match(play(reuse, 'lamp', 'oilcan').text, /Oiled already/i);
  assert.equal(flagsJson(reuse), oiled, 'oil twice is a story line, not a change');
  moveToRoom(reuse, 'market');
  assert.match(play(reuse, 'pipe').text, /bare|work/i);
  assert.equal(flagsJson(reuse), oiled, 'the pipe spot stays lore after the return');
});

test('room guard: cross-room puzzle calls answer nothing and change nothing', () => {
  const w = createWorldState();
  moveToRoom(w, 'market');
  const before = flagsJson(w);
  assert.equal(play(w, 'drum', 'oilcan').text, 'Nothing answers there.');
  assert.equal(play(w, 'lamp-glass').text, 'Nothing answers there.');
  assert.equal(play(w, 'ferry-rope', 'crank').text, 'Nothing answers there.');
  assert.equal(flagsJson(w), before);
});

test('no dead end: the worst memory state still recovers to a confessed dawn', () => {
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
    { pipeReturned: true, lampLit: true, chitHeld: true, ropeMended: true, lampWitnessed: true },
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
  const coverLike = createWorldState();
  Object.assign(coverLike.flags, { pipeReturned: true, lampLit: true, chitHeld: true, sellaVouched: true });
  assert.equal(brannDialogueFor(coverLike).options[0].act, 'show-chit', 'show-chit leads the lit-lamp node');
});

test('dialogue edges: bad choices ignored, memory acts carry the ledger sound', () => {
  const w = createWorldState();
  assert.equal(chooseDialogueOption(w, 0), null, 'no dialogue open yet');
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

test('every dialogue, quote and message line fits its measured wrap budget', () => {
  const combos = [
    {}, { pipeReturned: true }, { pipeReturned: true, lampLit: true },
    { sellaBluffed: true }, { oilGranted: true, misoFed: true },
    { oilGranted: true, oilFull: true }, { sellaVouched: true }, { sellaNotebookSeen: true },
    { chitHeld: true, pipeReturned: true },
    { pipeReturned: true, tideLie: true }, { pipeReturned: true, ropeMended: true },
    { pipeReturned: true, lampLit: true, chitHeld: true, lampWitnessed: true },
  ];
  for (const combo of combos) {
    const w = createWorldState();
    Object.assign(w.flags, combo);
    w.memoryClock = {
      'sella-bluffed': 340, 'lamp-witnessed': 640, 'oil-granted': 530, 'tide-lie': 370,
      'rope-mended': 430, 'brann-vouched': 480, 'notebook-shown': 370, 'miso-fed': 430,
    };
    for (const node of [brannDialogueFor(w), sellaDialogueFor(w)]) {
      assert.ok(node.line.length <= 100, node.line);
      assert.ok(wrapCount(node.line, DIALOGUE_FONT_PX, 672) <= 2, `panel wrap: ${node.line}`);
      for (const option of node.options) {
        assert.ok(stubMeasure(`${option.text}`, 23) <= 672, `option width: ${option.text}`);
      }
    }
  }
  const quoteCases = [
    [{ sellaBluffed: true }, { 'sella-bluffed': 340 }, 'brann', 342],
    [{ pipeReturned: true, lampLit: true, chitHeld: true, lampWitnessed: true }, { 'lamp-witnessed': 640 }, 'brann', 342],
    [{ pipeReturned: true, chitHeld: true }, { 'oil-granted': 530 }, 'brann', 342],
    [{ pipeReturned: true, tideLie: true }, { 'tide-lie': 370 }, 'brann', 342],
    [{ pipeReturned: true, ropeMended: true }, { 'rope-mended': 430 }, 'brann', 342],
    [{ sellaBluffed: true }, { 'sella-bluffed': 340 }, 'sella', 312],
    [{ sellaVouched: true }, { 'brann-vouched': 480 }, 'sella', 312],
    [{ sellaNotebookSeen: true }, { 'notebook-shown': 370 }, 'sella', 312],
    [{ oilGranted: true, chitHeld: true }, { 'oil-granted': 410 }, 'sella', 312],
    [{ oilGranted: true, chitHeld: true, misoFed: true }, { 'oil-granted': 410, 'miso-fed': 430 }, 'sella', 312],
  ];
  for (const [flags, clock, npc, inner] of quoteCases) {
    const w = createWorldState();
    Object.assign(w.flags, flags);
    w.memoryClock = clock;
    const node = npc === 'brann' ? brannDialogueFor(w) : sellaDialogueFor(w);
    assert.ok(node.line.length <= 84, `quote length: ${node.line}`);
    assert.ok(wrapCount(node.line, BUBBLE_FONT_PX, inner) <= 4, `bubble wrap: ${node.line}`);
  }
  const messages = [];
  const w = createWorldState();
  const collect = (r) => { if (r?.text) messages.push(r.text); };
  moveToRoom(w, 'dock'); collect(play(w, 'brann')); collect(play(w, 'board')); collect(play(w, 'bell')); collect(play(w, 'ferry-rope'));
  moveToRoom(w, 'market'); collect(play(w, 'chart')); collect(play(w, 'pipe')); collect(play(w, 'store-window'));
  moveToRoom(w, 'dock'); collect(play(w, 'brann', 'pipe')); collect(play(w, 'ferry-rope', 'crank')); collect(play(w, 'fish'));
  moveToRoom(w, 'lamp'); collect(play(w, 'lamp-glass')); collect(play(w, 'winch', 'crank')); collect(play(w, 'drawer')); collect(play(w, 'shelf'));
  collect(play(w, 'lamp', 'striker')); collect(play(w, 'lamp', 'oilcan'));
  moveToRoom(w, 'store'); collect(play(w, 'shelf-tins')); collect(play(w, 'ledger-book')); collect(play(w, 'drum', 'oilcan'));
  sellaDialogueFor(w); collect(chooseAct(w, 'sella-honest'));
  collect(play(w, 'miso', 'fish')); collect(play(w, 'drum', 'oilcan')); collect(play(w, 'shelf-tins'));
  moveToRoom(w, 'lamp'); collect(play(w, 'lamp', 'oilcan')); collect(play(w, 'lamp', 'striker'));
  moveToRoom(w, 'dock'); collect(play(w, 'brann', 'chit')); collect(play(w, 'bell'));
  for (const text of messages) {
    assert.ok(text.length <= 100, `message length: ${text}`);
    assert.ok(wrapCount(text, DIALOGUE_FONT_PX, 672) <= 2, `message wrap: ${text}`);
  }
  for (let i = 0; i < 10; i += 1) {
    const hintWorld = createWorldState();
    Object.assign(hintWorld.flags, {
      askedBrann: i > 0, pipeReturned: i > 1, housingRaised: i > 2, wickFitted: i > 2,
      sellaMet: i > 3, oilGranted: i > 4, oilFull: i > 5, lampLit: i > 6,
      brannChitSeen: i > 7, bellRung: i > 8,
    });
    assert.ok(stepHint(hintWorld).length <= 100, stepHint(hintWorld));
  }
});

test('input edges: new sentences, keyboard reach, malformed input survives', () => {
  const w = createWorldState();
  moveToRoom(w, 'store');
  assert.equal(hitTestHotspot(w, NaN, 10), null);
  assert.equal(hitTestHotspot(w, Infinity, 10), null);
  assert.equal(hitTestHotspot(w, -50, -50), null);
  assert.equal(hitTestHotspot(w, 99999, 99999), null);
  assert.equal(verbSentenceFor(w, 'sella', null), 'Talk to Sella Rook');
  assert.equal(verbSentenceFor(w, 'brann', 'chit'), 'Show fare chit to Old Brann');
  assert.equal(verbSentenceFor(w, 'store-door', null), "Enter Chandler's Store");
  assert.equal(verbSentenceFor(w, 'brann', 'pipe'), "Give Brann's pipe to Old Brann");
  assert.equal(verbSentenceFor(w, 'ferry-rope', 'crank'), 'Mend ferry rope with winch crank');
  assert.equal(verbSentenceFor(w, 'ferry-rope', null), 'Mend ferry rope');
  assert.equal(verbSentenceFor(w, 'lamp-glass', null), 'Polish lamp glass');
  assert.equal(verbSentenceFor(w, 'store-window', null), 'Look in store window');
  assert.equal(verbSentenceFor(w, 'shelf-tins', null), 'Read shelf tins');
  w.flags.chitHeld = true;
  const seen = new Set();
  for (let i = 0; i < 24; i += 1) seen.add(cycleFocus(w, 1));
  assert.ok(seen.has('item:chit'));
  assert.ok(seen.has('hotspot:sella'));
  assert.ok(seen.has('hotspot:shelf-tins'));
  const act = activateFocus(w);
  assert.ok(act === null || act.type === 'hotspot' || act.type === 'item');
  const q = clientToLogical(1e9, -1e9, { left: 0, top: 0, width: 640, height: 360 });
  assert.ok(Number.isFinite(q.x) && Number.isFinite(q.y));
  for (const args of [[null, {}], ['lamp', 42], ['', null], [42, 'pipe'], ['sella', []], ['ferry-rope', undefined]]) {
    const result = applyPuzzleUse(w, args[0], args[1]);
    assert.ok(typeof result.text === 'string' && result.text.length > 0);
  }
  assert.equal(stageShot(42).room, 'lamp');
  assert.equal(stageShot(null).room, 'lamp');
  assert.equal(stageShot('COVER').room, 'lamp');
});

test('saves: v3 round-trips deeds and clocks, v1 and v2 migrate, junk falls back', () => {
  const w = createWorldState();
  Object.assign(w.flags, { pipeReturned: true, sellaBluffed: true, oilGranted: true, chitHeld: true, ropeMended: true });
  w.memoryClock = { 'pipe-returned': 390, 'sella-bluffed': 340 };
  const saved = JSON.parse(snapshotWorld(w));
  assert.equal(saved.v, 3);
  assert.equal(Object.keys(saved.flags).length, 30);
  const back = restoreWorld(snapshotWorld(w));
  assert.equal(back.flags.ropeMended, true);
  assert.equal(back.memoryClock['pipe-returned'], 390);
  assert.equal(back.memoryToast, null);
  const v2 = JSON.stringify({ v: 2, room: 'dock', flags: { pipeReturned: true, lampLit: true }, notebookOpens: 3, clockSec: 90 });
  const migrated = restoreWorld(v2);
  assert.equal(migrated.room, 'dock');
  assert.equal(migrated.flags.pipeReturned, true);
  assert.equal(migrated.flags.ropeMended, false);
  assert.deepEqual(migrated.memoryClock, {});
  const v1 = JSON.stringify({ v: 1, room: 'store', flags: { sellaMet: true }, notebookOpens: 1, clockSec: 5 });
  assert.equal(restoreWorld(v1).flags.sellaMet, true);
  for (const bad of ['{broken', '"text"', '[]', 'null', '42', '{"v":99}', '', null, 42]) {
    const restored = restoreWorld(bad);
    assert.equal(restored.flags.lampLit, false);
    assert.equal(restored.room, 'lamp');
    assert.deepEqual(restored.memoryClock, {});
  }
  const clamped = restoreWorld(JSON.stringify({
    v: 3, room: 7,
    flags: { lampLit: 'yes', extraFlag: true },
    notebookOpens: 1e15, clockSec: 1e15,
    memoryClock: { 'pipe-returned': 1e15, 'tide-lie': -5, 'chit-shown': 'x', 'rope-mended': 430.9 },
  }));
  assert.equal(clamped.flags.lampLit, false);
  assert.ok(clamped.clockSec <= 604800);
  assert.ok(clamped.notebookOpens <= 9999);
  assert.equal(clamped.room, 'lamp');
  assert.equal(clamped.memoryClock['pipe-returned'], 604800);
  assert.equal(clamped.memoryClock['tide-lie'], 0);
  assert.equal(clamped.memoryClock['chit-shown'], undefined);
  assert.equal(clamped.memoryClock['rope-mended'], 430);
  for (const junkClock of [[1, 2], 'text', 42]) {
    const restored = restoreWorld(JSON.stringify({ v: 3, room: 'dock', flags: {}, memoryClock: junkClock }));
    assert.deepEqual(restored.memoryClock, {});
  }
  const t = createWorldState();
  t.memoryToast = 'x';
  t.toastUntilSec = 9;
  t.memoryClock = { 'pipe-returned': 5 };
  resetWorldState(t);
  assert.equal(t.memoryToast, null);
  assert.equal(t.toastUntilSec, 0);
  assert.deepEqual(t.memoryClock, {});
});

test('staged shots set the promised v3 frames deterministically', () => {
  const cover = stageShot('cover');
  assert.equal(cover.room, 'dock');
  for (const flag of ['pipeReturned', 'sellaBluffed', 'sellaVouched', 'oilGranted', 'chitHeld', 'misoFed', 'ropeMended', 'glassPolished', 'lampLit', 'lampWitnessed']) {
    assert.equal(cover.flags[flag], true, `cover ${flag}`);
  }
  assert.equal(cover.flags.brannChitSeen, false);
  assert.equal(cover.clockSec, 640);
  assert.equal(currentStepLabel(cover), 'STEP 8/9 · Settle the fare');
  assert.equal(cover.dialogue.options[0].act, 'show-chit');
  assert.equal(cover.dialogue.line, "Saw your lamp at 06:07. Bright as a promise. Show me Sella's chit and we row.");
  assert.equal(cover.memoryToast, 'BRANN REMEMBERS — HE SAW THE LAMP (3/6)');
  assert.deepEqual(brannLedgerLines(cover).map((l) => `${l.mark} ${l.text}`), ['✓ PIPE RETURNED', '✓ TIDE: HONEST', '— FARE: 3 COPPERS', '✓ SAW THE LAMP']);
  assert.deepEqual(brannLedgerLines(cover).map((l) => l.stamp), ['06:03', null, null, '06:07']);
  assert.deepEqual(sellaLedgerLines(cover).map((l) => `${l.mark} ${l.text}`), ['✓ OIL GRANTED', '✓ BRANN VOUCHED', '✓ CHIT STAMPED', '✓ MISO FED']);
  assert.deepEqual(sellaLedgerLines(cover).map((l) => l.stamp), ['06:05', '06:05', '06:05', '06:06']);
  const mc = cover.memoryClock;
  assert.ok(mc['sella-bluffed'] < mc['pipe-returned'], 'bluff before pipe');
  assert.ok(mc['pipe-returned'] < mc['brann-vouched'], 'pipe before vouch');
  assert.ok(mc['brann-vouched'] <= mc['oil-granted'], 'vouch before grant');
  assert.ok(mc['oil-granted'] < mc['miso-fed'], 'grant before miso');
  assert.ok(mc['miso-fed'] < mc['lamp-witnessed'], 'miso before lamp');
  const store = stageShot('store');
  assert.equal(store.room, 'store');
  assert.equal(store.flags.oilGranted, true);
  assert.equal(store.flags.misoFed, true);
  assert.equal(store.flags.oilFull, false);
  assert.equal(currentStepLabel(store), 'STEP 6/9 · Fetch the oil');
  assert.equal(store.memoryToast, 'SELLA REMEMBERS — MISO FED (2/6)');
  assert.equal(store.dialogue.line, 'Miso fed at 06:04, drum free. Fill your can. The ledger is settled.');
  assert.deepEqual(sellaLedgerLines(store).map((l) => l.stamp), ['06:03', '06:03', '06:03', '06:04']);
  assert.deepEqual(brannLedgerLines(store).map((l) => `${l.mark} ${l.text}`), ['✓ PIPE RETURNED', '✓ TIDE: HONEST', '— FARE: 3 COPPERS', '— DOCK: UNMENDED']);
  const lamp = stageShot('lamp');
  assert.equal(lamp.flags.oilFull, true);
  assert.equal(lamp.flags.lampOiled, false);
  assert.equal(lamp.flags.lampLit, false);
  assert.equal(lamp.flags.glassPolished, true);
  assert.equal(lamp.selectedItem, 'oilcan');
  assert.equal(lamp.memoryToast, null);
  assert.equal(currentStepLabel(lamp), 'STEP 7/9 · Light the lamp');
  const ending = stageShot('ending');
  assert.equal(ending.flags.bellRung, true);
  assert.equal(endingVariant(ending), 'trusted');
  assert.match(endingVerdict(ending), /tiller/i);
  assert.equal(ending.memoryToast, null);
  assert.equal(ending.clockSec, 760);
  assert.equal(endingStats(ending).stepsDone, 9);
  assert.equal(endingStats(ending).memorySummary, 'Brann remembers 4/6 · Sella remembers 4/6');
  const again = stageShot('cover');
  assert.deepEqual(again.flags, cover.flags);
  assert.deepEqual(again.memoryClock, cover.memoryClock);
  assert.equal(again.memoryToast, cover.memoryToast);
  assert.deepEqual(brannLedgerLines(again), brannLedgerLines(cover));
  assert.equal(stageShot('nonsense').room, 'lamp');
});
