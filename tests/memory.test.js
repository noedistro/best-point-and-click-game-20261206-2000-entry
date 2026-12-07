// Memory tests: the two NPC ledgers, trust levels, toasts and ending variants.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createWorldState } from '../game/src/world.js';
import {
  recordMemory, memoryToastText, brannLedgerLines, sellaLedgerLines,
  brannTrust, sellaTrust, endingVariant,
} from '../game/src/memory.js';
import { brannDialogueFor, sellaDialogueFor } from '../game/src/dialogue.js';

function joined(lines) {
  return lines.map((l) => `${l.mark} ${l.text}`);
}

test('fresh ledgers read exactly three honest lines each', () => {
  const w = createWorldState();
  assert.deepEqual(joined(brannLedgerLines(w)), ['— PIPE: NOT YET', '✓ TIDE: HONEST', '— FARE: 3 COPPERS']);
  assert.deepEqual(joined(sellaLedgerLines(w)), ['— NOT MET', '— NO VOUCH YET', '— NO CHIT']);
  for (const line of [...brannLedgerLines(w), ...sellaLedgerLines(w)]) {
    assert.ok(['✓', '✗', '—'].includes(line.mark), `mark ${line.mark}`);
  }
});

test('brann ledger follows pipe, lie, confession and chit flags', () => {
  const w = createWorldState();
  w.flags.pipeReturned = true;
  assert.equal(joined(brannLedgerLines(w))[0], '✓ PIPE RETURNED');
  w.flags.tideLie = true;
  assert.equal(joined(brannLedgerLines(w))[1], '✗ TIDE LIE');
  w.flags.tideConfessed = true;
  assert.equal(joined(brannLedgerLines(w))[1], '✓ LIE CONFESSED');
  w.flags.brannChitSeen = true;
  assert.equal(joined(brannLedgerLines(w))[2], '✓ FARE CHIT SEEN');
});

test('sella ledger follows bluff, vouch, notebook and grant priority', () => {
  const w = createWorldState();
  w.flags.sellaMet = true;
  assert.deepEqual(joined(sellaLedgerLines(w)), ['— OIL: NOT YET', '— NO VOUCH YET', '— NO CHIT']);
  w.flags.sellaBluffed = true;
  assert.deepEqual(joined(sellaLedgerLines(w)), ['✗ BLUFFED HER', '✗ BLUFF UNSETTLED', '— NO CHIT']);
  w.flags.sellaVouched = true;
  assert.deepEqual(joined(sellaLedgerLines(w)), ['— OIL: NOT YET', '✓ BRANN VOUCHED', '— NO CHIT']);
  const n = createWorldState();
  n.flags.sellaMet = true;
  n.flags.sellaNotebookSeen = true;
  assert.equal(joined(sellaLedgerLines(n))[0], '✓ NOTEBOOK SEEN');
  const g = createWorldState();
  g.flags.sellaMet = true;
  g.flags.oilGranted = true;
  g.flags.chitHeld = true;
  assert.deepEqual(joined(sellaLedgerLines(g)), ['✓ OIL GRANTED', '✓ ASKED HONEST', '✓ CHIT STAMPED']);
  const c = createWorldState();
  c.flags.sellaBluffed = true;
  c.flags.sellaConfessed = true;
  assert.equal(joined(sellaLedgerLines(c))[1], '✓ BLUFF CONFESSED');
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
  const h = createWorldState();
  h.flags.oilGranted = true;
  h.flags.chitHeld = true;
  assert.equal(sellaTrust(h), 'trusts');
});

test('recordMemory sets exact toasts and expires them by the game clock', () => {
  const w = createWorldState();
  assert.equal(memoryToastText(w), null);
  w.clockSec = 100;
  assert.equal(recordMemory(w, 'pipe-returned'), 'BRANN WILL REMEMBER — PIPE RETURNED');
  assert.equal(memoryToastText(w), 'BRANN WILL REMEMBER — PIPE RETURNED');
  w.clockSec = 103;
  assert.equal(memoryToastText(w), 'BRANN WILL REMEMBER — PIPE RETURNED');
  w.clockSec = 104;
  assert.equal(memoryToastText(w), null);
  const cases = {
    'tide-lie': 'BRANN WILL REMEMBER — THE TIDE LIE',
    'tide-confessed': 'BRANN WILL REMEMBER — YOU CONFESSED',
    'sella-bluffed': 'SELLA WILL REMEMBER — THE BLUFF',
    'sella-confessed': 'SELLA WILL REMEMBER — YOU CONFESSED',
    'brann-vouched': 'SELLA WILL REMEMBER — BRANN VOUCHED',
    'oil-granted': 'SELLA REMEMBERS — OIL GRANTED · CHIT STAMPED',
    'chit-shown': 'BRANN WILL REMEMBER — FARE CHIT SEEN',
    'notebook-shown': 'SELLA WILL REMEMBER — NOTEBOOK SHOWN',
  };
  for (const [event, text] of Object.entries(cases)) {
    assert.equal(recordMemory(w, event), text, event);
  }
});

test('unknown memory events never crash and keep the old toast', () => {
  const w = createWorldState();
  recordMemory(w, 'pipe-returned');
  const before = w.memoryToast;
  for (const bad of ['nope', 42, null, undefined, {}, []]) {
    recordMemory(w, bad);
    assert.equal(w.memoryToast, before);
  }
});

test('endingVariant matrix: trusted, confessed and cold follow settled memory', () => {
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
  const coldBluff = createWorldState();
  coldBluff.flags.sellaBluffed = true;
  assert.equal(endingVariant(coldBluff), 'cold');
  const noChit = createWorldState();
  Object.assign(noChit.flags, { pipeReturned: true, oilGranted: true, chitHeld: true });
  assert.equal(endingVariant(noChit), 'cold');
  const mixed = createWorldState();
  Object.assign(mixed.flags, { tideLie: true, tideConfessed: true, sellaBluffed: true });
  assert.equal(endingVariant(mixed), 'cold');
});

test('cross-NPC memory changes both dialogue nodes', () => {
  const w = createWorldState();
  w.flags.pipeReturned = true;
  w.flags.chitHeld = true;
  assert.match(brannDialogueFor(w).line, /stamped your fare/i);
  w.flags.sellaBluffed = true;
  assert.match(brannDialogueFor(w).line, /ledger has your bluff/i);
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
