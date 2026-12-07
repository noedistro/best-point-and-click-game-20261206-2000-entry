// Memory tests: twelve remembered deeds across two NPC ledgers — counts,
// stamped ledger lines, night-clock quotes, toasts and ending variants.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createWorldState } from '../game/src/world.js';
import {
  recordMemory, memoryToastText, brannLedgerLines, sellaLedgerLines,
  brannTrust, sellaTrust, endingVariant, brannMemoryCount, sellaMemoryCount,
  nightClockText, MEMORY_EVENT_IDS, BRANN_EVENT_IDS, SELLA_EVENT_IDS,
} from '../game/src/memory.js';
import { brannDialogueFor, sellaDialogueFor, memoryQuoteFor } from '../game/src/dialogue.js';
import { brannPoseFor, sellaPoseFor } from '../game/src/characters.js';

function joined(lines) {
  return lines.map((l) => `${l.mark} ${l.text}`);
}

function stamps(lines) {
  return lines.map((l) => l.stamp);
}

test('fresh ledgers read exactly four honest lines each, without stamps', () => {
  const w = createWorldState();
  assert.deepEqual(joined(brannLedgerLines(w)), [
    '— PIPE: NOT YET', '✓ TIDE: HONEST', '— FARE: 3 COPPERS', '— DOCK: UNMENDED',
  ]);
  assert.deepEqual(joined(sellaLedgerLines(w)), [
    '— NOT MET', '— NO VOUCH YET', '— NO CHIT', '— MISO: HUNGRY',
  ]);
  assert.deepEqual(stamps(brannLedgerLines(w)), [null, null, null, null]);
  assert.deepEqual(stamps(sellaLedgerLines(w)), [null, null, null, null]);
  for (const line of [...brannLedgerLines(w), ...sellaLedgerLines(w)]) {
    assert.ok(['✓', '✗', '—'].includes(line.mark), `mark ${line.mark}`);
  }
});

test('brann ledger follows pipe, lie, confession, chit, rope and lamp priority', () => {
  const w = createWorldState();
  w.flags.pipeReturned = true;
  assert.equal(joined(brannLedgerLines(w))[0], '✓ PIPE RETURNED');
  w.flags.tideLie = true;
  assert.equal(joined(brannLedgerLines(w))[1], '✗ TIDE LIE');
  w.flags.tideConfessed = true;
  assert.equal(joined(brannLedgerLines(w))[1], '✓ LIE CONFESSED');
  w.flags.brannChitSeen = true;
  assert.equal(joined(brannLedgerLines(w))[2], '✓ FARE CHIT SEEN');
  w.flags.ropeMended = true;
  assert.equal(joined(brannLedgerLines(w))[3], '✓ ROPE MENDED');
  w.flags.lampWitnessed = true;
  assert.equal(joined(brannLedgerLines(w))[3], '✓ SAW THE LAMP');
});

test('sella ledger follows bluff, vouch, notebook, grant and miso priority', () => {
  const w = createWorldState();
  w.flags.sellaMet = true;
  assert.deepEqual(joined(sellaLedgerLines(w)), ['— OIL: NOT YET', '— NO VOUCH YET', '— NO CHIT', '— MISO: HUNGRY']);
  w.flags.sellaBluffed = true;
  assert.deepEqual(joined(sellaLedgerLines(w)), ['✗ BLUFFED HER', '✗ BLUFF UNSETTLED', '— NO CHIT', '— MISO: HUNGRY']);
  w.flags.sellaVouched = true;
  assert.deepEqual(joined(sellaLedgerLines(w)), ['— OIL: NOT YET', '✓ BRANN VOUCHED', '— NO CHIT', '— MISO: HUNGRY']);
  const n = createWorldState();
  n.flags.sellaMet = true;
  n.flags.sellaNotebookSeen = true;
  assert.equal(joined(sellaLedgerLines(n))[0], '✓ NOTEBOOK SEEN');
  const g = createWorldState();
  g.flags.sellaMet = true;
  g.flags.oilGranted = true;
  g.flags.chitHeld = true;
  g.flags.misoFed = true;
  assert.deepEqual(joined(sellaLedgerLines(g)), ['✓ OIL GRANTED', '✓ ASKED HONEST', '✓ CHIT STAMPED', '✓ MISO FED']);
  const c = createWorldState();
  c.flags.sellaBluffed = true;
  c.flags.sellaConfessed = true;
  assert.equal(joined(sellaLedgerLines(c))[1], '✓ BLUFF CONFESSED');
});

test('ledger stamps carry the night-clock time of their own event', () => {
  const w = createWorldState();
  w.clockSec = 390;
  w.flags.pipeReturned = true;
  recordMemory(w, 'pipe-returned');
  assert.equal(brannLedgerLines(w)[0].stamp, '06:03');
  assert.equal(brannLedgerLines(w)[1].stamp, null);
  w.clockSec = 480;
  w.flags.sellaBluffed = true;
  w.flags.sellaVouched = true;
  recordMemory(w, 'brann-vouched');
  assert.equal(sellaLedgerLines(w)[1].stamp, '06:05');
  w.clockSec = 530;
  w.flags.oilGranted = true;
  w.flags.chitHeld = true;
  recordMemory(w, 'oil-granted');
  assert.deepEqual(stamps(sellaLedgerLines(w)), ['06:05', '06:05', '06:05', null]);
  w.clockSec = 640;
  w.flags.lampWitnessed = true;
  recordMemory(w, 'lamp-witnessed');
  assert.equal(brannLedgerLines(w)[3].stamp, '06:07');
  const bare = createWorldState();
  bare.flags.pipeReturned = true;
  assert.equal(brannLedgerLines(bare)[0].stamp, null, 'flag without a clock keeps an honest blank stamp');
});

test('deed counts: twelve events, six per NPC, counted from the flags', () => {
  assert.equal(MEMORY_EVENT_IDS.length, 12);
  assert.equal(BRANN_EVENT_IDS.length, 6);
  assert.equal(SELLA_EVENT_IDS.length, 6);
  assert.equal(new Set(MEMORY_EVENT_IDS).size, 12);
  assert.deepEqual([...BRANN_EVENT_IDS, ...SELLA_EVENT_IDS].sort(), [...MEMORY_EVENT_IDS].sort());
  const w = createWorldState();
  assert.equal(brannMemoryCount(w), 0);
  assert.equal(sellaMemoryCount(w), 0);
  w.flags.pipeReturned = true;
  assert.equal(brannMemoryCount(w), 1);
  assert.equal(sellaMemoryCount(w), 0);
  w.flags.misoFed = true;
  assert.equal(sellaMemoryCount(w), 1);
  assert.equal(brannMemoryCount(w), 1);
  Object.assign(w.flags, {
    tideLie: true, tideConfessed: true, brannChitSeen: true, ropeMended: true, lampWitnessed: true,
    sellaNotebookSeen: true, sellaBluffed: true, sellaConfessed: true, sellaVouched: true, oilGranted: true,
  });
  assert.equal(brannMemoryCount(w), 6);
  assert.equal(sellaMemoryCount(w), 6);
});

test('nightClockText reads 05:57 plus elapsed seconds and survives junk', () => {
  assert.equal(nightClockText(0), '05:57');
  assert.equal(nightClockText(640), '06:07');
  assert.equal(nightClockText(760), '06:09');
  assert.equal(nightClockText(340), '06:02');
  assert.equal(nightClockText(-5), '05:57');
  assert.equal(nightClockText(NaN), '05:57');
  assert.equal(nightClockText('x'), '05:57');
  assert.equal(nightClockText(null), '05:57');
  assert.match(nightClockText(1e15), /^\d{2}:\d{2}$/);
});

test('recordMemory stamps the first clock and toasts the new deed count', () => {
  const cases = [
    [{ pipeReturned: true }, 'pipe-returned', 'BRANN WILL REMEMBER — PIPE RETURNED (1/6)'],
    [{ tideLie: true }, 'tide-lie', 'BRANN WILL REMEMBER — THE TIDE LIE (1/6)'],
    [{ tideLie: true, tideConfessed: true }, 'tide-confessed', 'BRANN WILL REMEMBER — YOU CONFESSED (2/6)'],
    [{ brannChitSeen: true }, 'chit-shown', 'BRANN WILL REMEMBER — FARE CHIT SEEN (1/6)'],
    [{ ropeMended: true }, 'rope-mended', 'BRANN WILL REMEMBER — ROPE MENDED (1/6)'],
    [{ lampWitnessed: true }, 'lamp-witnessed', 'BRANN REMEMBERS — HE SAW THE LAMP (1/6)'],
    [{ sellaNotebookSeen: true }, 'notebook-shown', 'SELLA WILL REMEMBER — NOTEBOOK SHOWN (1/6)'],
    [{ sellaBluffed: true }, 'sella-bluffed', 'SELLA WILL REMEMBER — THE BLUFF (1/6)'],
    [{ sellaBluffed: true, sellaConfessed: true }, 'sella-confessed', 'SELLA WILL REMEMBER — YOU CONFESSED (2/6)'],
    [{ sellaBluffed: true, sellaVouched: true }, 'brann-vouched', 'SELLA WILL REMEMBER — BRANN VOUCHED (2/6)'],
    [{ oilGranted: true }, 'oil-granted', 'SELLA REMEMBERS — OIL GRANTED · CHIT STAMPED (1/6)'],
    [{ misoFed: true }, 'miso-fed', 'SELLA REMEMBERS — MISO FED (1/6)'],
  ];
  for (const [flags, event, text] of cases) {
    const w = createWorldState();
    Object.assign(w.flags, flags);
    w.clockSec = 100;
    assert.equal(recordMemory(w, event), text, event);
    assert.equal(w.memoryClock[event], 100, event);
    assert.equal(memoryToastText(w), text, event);
  }
  const w = createWorldState();
  w.flags.pipeReturned = true;
  w.clockSec = 100;
  recordMemory(w, 'pipe-returned');
  w.clockSec = 103;
  assert.equal(memoryToastText(w), 'BRANN WILL REMEMBER — PIPE RETURNED (1/6)');
  w.clockSec = 104;
  assert.equal(memoryToastText(w), null);
  w.clockSec = 200;
  recordMemory(w, 'pipe-returned');
  assert.equal(w.memoryClock['pipe-returned'], 100, 'a repeated deed keeps its first clock');
  assert.equal(brannMemoryCount(w), 1, 'a repeated deed never double-counts');
});

test('unknown memory events never crash and change neither toast nor clock', () => {
  const w = createWorldState();
  w.flags.pipeReturned = true;
  recordMemory(w, 'pipe-returned');
  const toast = w.memoryToast;
  const clock = JSON.stringify(w.memoryClock);
  for (const bad of ['nope', 42, null, undefined, {}, [], '']) {
    recordMemory(w, bad);
    assert.equal(w.memoryToast, toast);
    assert.equal(JSON.stringify(w.memoryClock), clock);
  }
  assert.equal(recordMemory(null, 'pipe-returned'), null);
  assert.equal(memoryToastText(null), null);
});

test('trust levels follow the settled and unsettled memory rules', () => {
  const w = createWorldState();
  assert.equal(brannTrust(w), 'wary');
  assert.equal(sellaTrust(w), 'wary');
  w.flags.tideLie = true;
  assert.equal(brannTrust(w), 'cold');
  w.flags.tideConfessed = true;
  w.flags.pipeReturned = true;
  assert.equal(brannTrust(w), 'wary');
  w.flags.brannChitSeen = true;
  assert.equal(brannTrust(w), 'trusts');
  const s = createWorldState();
  s.flags.sellaBluffed = true;
  assert.equal(sellaTrust(s), 'cold');
  s.flags.sellaVouched = true;
  s.flags.oilGranted = true;
  s.flags.chitHeld = true;
  assert.equal(sellaTrust(s), 'trusts');
});

test('endingVariant matrix holds, and rope and glass never move the variant', () => {
  const trusted = createWorldState();
  Object.assign(trusted.flags, { pipeReturned: true, oilGranted: true, chitHeld: true, brannChitSeen: true });
  assert.equal(endingVariant(trusted), 'trusted');
  const vouched = createWorldState();
  Object.assign(vouched.flags, { pipeReturned: true, sellaBluffed: true, sellaVouched: true, oilGranted: true, chitHeld: true, brannChitSeen: true });
  assert.equal(endingVariant(vouched), 'trusted');
  const confessedLie = createWorldState();
  Object.assign(confessedLie.flags, { tideLie: true, tideConfessed: true });
  assert.equal(endingVariant(confessedLie), 'confessed');
  const confessedBluff = createWorldState();
  Object.assign(confessedBluff.flags, { sellaBluffed: true, sellaConfessed: true });
  assert.equal(endingVariant(confessedBluff), 'confessed');
  const coldLie = createWorldState();
  coldLie.flags.tideLie = true;
  assert.equal(endingVariant(coldLie), 'cold');
  const noChit = createWorldState();
  Object.assign(noChit.flags, { pipeReturned: true, oilGranted: true, chitHeld: true });
  assert.equal(endingVariant(noChit), 'cold');
  const mixed = createWorldState();
  Object.assign(mixed.flags, { tideLie: true, tideConfessed: true, sellaBluffed: true });
  assert.equal(endingVariant(mixed), 'cold');
  for (const base of [trusted, confessedLie, coldLie]) {
    const before = endingVariant(base);
    base.flags.ropeMended = true;
    base.flags.glassPolished = true;
    base.flags.windowSeen = true;
    base.flags.tinsRead = true;
    assert.equal(endingVariant(base), before, 'optional deeds enrich memory without moving the ending gate');
  }
});

test('memory quotes name the deed and its clock, in locked priority', () => {
  const bluff = createWorldState();
  bluff.flags.sellaBluffed = true;
  bluff.memoryClock['sella-bluffed'] = 340;
  assert.equal(memoryQuoteFor(bluff, 'brann'), 'You bluffed Sella at 06:02. Her ledger keeps it — so do I. Settle it, lamp-kid.');
  assert.equal(memoryQuoteFor(bluff, 'sella'), "You bluffed me at 06:02. I wrote it down. Confess, or bring Brann's word.");
  bluff.flags.lampLit = true;
  bluff.flags.chitHeld = true;
  bluff.memoryClock['lamp-witnessed'] = 640;
  assert.match(memoryQuoteFor(bluff, 'brann'), /^You bluffed Sella/, 'an open bluff outranks the lamp quote');
  const lamp = createWorldState();
  Object.assign(lamp.flags, { pipeReturned: true, lampLit: true, chitHeld: true, lampWitnessed: true });
  lamp.memoryClock['lamp-witnessed'] = 640;
  lamp.memoryClock['oil-granted'] = 530;
  assert.equal(memoryQuoteFor(lamp, 'brann'), "Saw your lamp at 06:07. Bright as a promise. Show me Sella's chit and we row.");
  const chit = createWorldState();
  Object.assign(chit.flags, { pipeReturned: true, chitHeld: true });
  chit.memoryClock['oil-granted'] = 530;
  assert.equal(memoryQuoteFor(chit, 'brann'), 'Sella stamped your fare at 06:05. Her ledger trusts you. So do I — mostly.');
  const lie = createWorldState();
  Object.assign(lie.flags, { pipeReturned: true, tideLie: true });
  lie.memoryClock['tide-lie'] = 370;
  assert.equal(memoryQuoteFor(lie, 'brann'), 'The tide chart said 06:10, lamp-kid. Your lie at 06:03 said otherwise.');
  const rope = createWorldState();
  Object.assign(rope.flags, { pipeReturned: true, ropeMended: true });
  rope.memoryClock['rope-mended'] = 430;
  assert.equal(memoryQuoteFor(rope, 'brann'), 'Rope mended at 06:04. Hands remember work. Mine will remember yours.');
  const vouched = createWorldState();
  vouched.flags.sellaVouched = true;
  vouched.memoryClock['brann-vouched'] = 480;
  assert.equal(memoryQuoteFor(vouched, 'sella'), 'Brann vouched for you at 06:05. His pipe came back — his word travels with it.');
  const book = createWorldState();
  book.flags.sellaNotebookSeen = true;
  book.memoryClock['notebook-shown'] = 370;
  assert.equal(memoryQuoteFor(book, 'sella'), "Your keeper's book at 06:03 — honest ink. Lamp folk take spare oil. Ask.");
  const granted = createWorldState();
  Object.assign(granted.flags, { oilGranted: true, chitHeld: true });
  granted.memoryClock['oil-granted'] = 410;
  assert.equal(memoryQuoteFor(granted, 'sella'), 'Oil granted at 06:03, chit stamped. Miso still guards my drum, lamp-kid.');
  granted.flags.misoFed = true;
  granted.memoryClock['miso-fed'] = 430;
  assert.equal(memoryQuoteFor(granted, 'sella'), 'Miso fed at 06:04, drum free. Fill your can. The ledger is settled.');
  granted.flags.oilFull = true;
  assert.equal(memoryQuoteFor(granted, 'sella'), null, 'a full can falls back to the plain v2 line');
  const noClock = createWorldState();
  noClock.flags.sellaBluffed = true;
  assert.equal(memoryQuoteFor(noClock, 'brann'), null, 'no recorded clock, no invented quote');
  assert.equal(memoryQuoteFor(createWorldState(), 'brann'), null);
  assert.equal(memoryQuoteFor(createWorldState(), 'nobody'), null);
});

test('dialogue nodes speak the quote when its clock exists, else the plain line', () => {
  const w = createWorldState();
  w.flags.pipeReturned = true;
  w.flags.chitHeld = true;
  assert.match(brannDialogueFor(w).line, /stamped your fare/i);
  w.memoryClock['oil-granted'] = 530;
  assert.equal(brannDialogueFor(w).line, memoryQuoteFor(w, 'brann'));
  w.flags.sellaBluffed = true;
  assert.match(brannDialogueFor(w).line, /ledger has your bluff/i, 'clockless bluff keeps the plain warning');
  w.memoryClock['sella-bluffed'] = 340;
  assert.match(brannDialogueFor(w).line, /You bluffed Sella at 06:02/);
  const s = createWorldState();
  assert.match(sellaDialogueFor(s).line, /oil ledger/i);
  assert.equal(s.flags.sellaMet, true);
  const v = createWorldState();
  v.flags.sellaVouched = true;
  assert.match(sellaDialogueFor(v).line, /vouches/i);
  const n = createWorldState();
  n.flags.sellaNotebookSeen = true;
  assert.match(sellaDialogueFor(n).line, /notebook/i);
});

test('NPC posture follows trust: crossed arms and a closed book read cold', () => {
  const w = createWorldState();
  assert.equal(brannPoseFor(w), 'stand');
  assert.equal(sellaPoseFor(w), 'book');
  w.flags.tideLie = true;
  assert.equal(brannPoseFor(w), 'crossed');
  w.flags.tideConfessed = true;
  w.flags.pipeReturned = true;
  w.flags.brannChitSeen = true;
  assert.equal(brannPoseFor(w), 'open');
  const s = createWorldState();
  s.flags.sellaBluffed = true;
  assert.equal(sellaPoseFor(s), 'closed-book');
  s.flags.sellaVouched = true;
  assert.equal(sellaPoseFor(s), 'book');
  assert.equal(brannPoseFor(null), 'stand');
  assert.equal(sellaPoseFor(null), 'book');
});
