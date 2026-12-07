// Dialogue: two witnesses, two ledgers. Brann's node answers to Sella's
// book and her stamped chit; Sella's node answers to Brann's word, the
// keeper's notebook and the bluff she wrote down. Memory acts record a
// toast and carry the ledger chime, and the dawn verdict reads the
// settled variant of both books.

import { recordMemory, endingVariant, brannTrust, sellaTrust } from './memory.js';
import { PUZZLE_STEPS } from './puzzles.js';

export function brannDialogueFor(world) {
  const f = world.flags;
  const bluffOpen = f.sellaBluffed && !f.sellaConfessed && !f.sellaVouched;
  const canLie = f.tideChartRead && !f.tideLie && !f.tideConfessed;
  let node;
  if (!f.pipeReturned) {
    node = {
      speaker: 'BRANN',
      line: f.askedBrann
        ? 'Find my pipe first, lamp-kid. Market awning, last I saw it. Then the crank is yours.'
        : 'No lamp, no crossing. Fog eats boats. And my pipe is lost somewhere in the market.',
      options: [
        { text: 'What does the lamp need?', act: 'ask-lamp' },
        ...(canLie ? [{ text: "The tide's out, Brann. Row now.", act: 'tide-lie' }] : []),
        { text: 'Back to work, then.', act: 'leave' },
      ],
    };
  } else if (!f.lampLit) {
    const candidates = [];
    if (bluffOpen) candidates.push({ text: 'Ask Brann to vouch for me with Sella.', act: 'vouch' });
    if (f.tideLie && !f.tideConfessed) candidates.push({ text: 'I lied about the tide, Brann. Sorry.', act: 'confess-tide' });
    if (f.chitHeld && !f.brannChitSeen) candidates.push({ text: "Show Sella's fare chit.", act: 'show-chit' });
    candidates.push({ text: 'What comes after the wick?', act: 'ask-oil' });
    if (canLie) candidates.push({ text: "The tide's out, Brann. Row now.", act: 'tide-lie' });
    candidates.push({ text: 'Knock twice — got it.', act: 'leave' });
    node = {
      speaker: 'BRANN',
      line: 'You found my pipe, lamp-kid. Take the crank. Knock twice on that wick drawer — she sticks.',
      options: candidates.slice(0, 3),
    };
  } else {
    const candidates = [];
    if (f.tideLie && !f.tideConfessed) candidates.push({ text: 'I lied about the tide, Brann. Sorry.', act: 'confess-tide' });
    if (bluffOpen) candidates.push({ text: 'Ask Brann to vouch for me with Sella.', act: 'vouch' });
    if (f.chitHeld && !f.brannChitSeen) candidates.push({ text: "Show Sella's fare chit.", act: 'show-chit' });
    candidates.push({ text: 'You row well for a grumbler.', act: 'praise' });
    candidates.push({ text: 'Ring it now.', act: 'leave' });
    node = {
      speaker: 'BRANN',
      line: 'There she glows. Ring the bell, lamp-kid, and we meet the dawn. 3 coppers.',
      options: candidates.slice(0, 3),
    };
  }
  if (bluffOpen) {
    node.line = "Sella's ledger has your bluff in it, lamp-kid. Settle it, or I row with a long memory.";
  } else if (f.chitHeld && !f.brannChitSeen) {
    node.line = 'Sella stamped your fare, lamp-kid. Her ledger trusts you. So do I — mostly.';
  }
  world.dialogue = node;
  world.message = { speaker: node.speaker, text: node.line };
  return node;
}

export function sellaDialogueFor(world) {
  const f = world.flags;
  f.sellaMet = true;
  const bluffOpen = f.sellaBluffed && !f.sellaConfessed && !f.sellaVouched;
  let node;
  if (f.oilGranted) {
    const line = f.oilFull
      ? 'Can full, lamp waiting. Oil first, then strike. Dawn is coming, lamp-kid.'
      : f.misoFed
        ? 'Miso fed, drum free. Fill your can, lamp-kid. The ledger is settled.'
        : 'Oil is granted, chit stamped. Mind Miso on the drum lid — she taxes strangers.';
    node = {
      speaker: 'SELLA',
      line,
      options: [
        ...(f.sellaBluffed && !f.sellaConfessed ? [{ text: 'I bluffed. Sorry, Sella.', act: 'sella-confess' }] : []),
        { text: 'Will the river be kind by dawn?', act: 'sella-tide' },
        { text: 'Thank you, Sella.', act: 'leave' },
      ],
    };
  } else if (bluffOpen) {
    node = {
      speaker: 'SELLA',
      line: "My ledger heard a bluff, lamp-kid. Own it, or bring Brann's word. No oil till then.",
      options: [
        { text: 'I bluffed. Sorry, Sella.', act: 'sella-confess' },
        { text: 'The lamp is dark. Brann sent me for spare oil.', act: 'sella-honest' },
        { text: 'Back to the fog, then.', act: 'leave' },
      ],
    };
  } else {
    const line = f.sellaVouched
      ? "Brann vouches for you, lamp-kid. His pipe came back — his word travels. Ask, and the drum is yours."
      : f.sellaNotebookSeen
        ? "A keeper's notebook, kept honest. That is proof enough, lamp-kid. Ask for the oil."
        : 'I keep the oil ledger, lamp-kid. Lamp folk take spare oil — honest lamp folk.';
    node = {
      speaker: 'SELLA',
      line,
      options: [
        { text: 'The lamp is dark. Brann sent me for spare oil.', act: 'sella-honest' },
        { text: 'Brann said take a drum. No ledger needed.', act: 'sella-bluff' },
        { text: 'Back to the fog, then.', act: 'leave' },
      ],
    };
  }
  world.dialogue = node;
  world.message = { speaker: node.speaker, text: node.line };
  return node;
}

export function misoDialogueFor(world) {
  const node = world.flags.misoFed
    ? { speaker: 'MISO', line: 'Mrrp. (The drum lid is free. The fish is history.)', options: [{ text: 'Good cat.', act: 'leave' }] }
    : { speaker: 'MISO', line: 'Mrrp. (Miso owns this lid. A dried fish might renegotiate.)', options: [{ text: 'Negotiate later.', act: 'leave' }] };
  world.dialogue = node;
  world.message = { speaker: node.speaker, text: node.line };
  return node;
}

export function chooseDialogueOption(world, index) {
  const node = world.dialogue;
  if (!node || !Number.isInteger(index) || index < 0 || index >= node.options.length) return null;
  const f = world.flags;
  const act = node.options[index].act;
  const bluffOpen = f.sellaBluffed && !f.sellaConfessed && !f.sellaVouched;
  const hasProof = f.pipeReturned || f.sellaNotebookSeen || f.sellaVouched;
  if (act === 'tide-lie') {
    f.tideLie = true;
    recordMemory(world, 'tide-lie');
    world.message = { speaker: 'BRANN', text: 'Out, is it? The chart says dawn, lamp-kid. I will remember that.', sound: 'ledger' };
  } else if (act === 'confess-tide') {
    f.tideConfessed = true;
    recordMemory(world, 'tide-confessed');
    world.message = { speaker: 'BRANN', text: 'Owned it. Dawn forgives faster than I do — but it forgives. Row we shall.', sound: 'ledger' };
  } else if (act === 'vouch') {
    f.sellaVouched = true;
    recordMemory(world, 'brann-vouched');
    world.message = { speaker: 'BRANN', text: 'Tell Sella Brann vouches. My pipe came back — my word travels with it.', sound: 'ledger' };
  } else if (act === 'show-chit') {
    f.brannChitSeen = true;
    recordMemory(world, 'chit-shown');
    world.message = { speaker: 'BRANN', text: "Sella's stamp. Paid in honesty, says she. Fair enough, lamp-kid — 3 coppers waived.", sound: 'ledger' };
  } else if (act === 'ask-lamp') {
    world.message = { speaker: 'BRANN', text: 'Housing up, wick in, oil, then flame. In that order, or it smokes. My crank does the first part.' };
  } else if (act === 'ask-oil') {
    world.message = { speaker: 'BRANN', text: "Oil from Sella's store drum — lamp folk's privilege. Mind Miso. She taxes the lid." };
  } else if (act === 'praise') {
    world.message = { speaker: 'BRANN', text: 'Hmph. Forty years on this river. Dawn 06:10, and we will be midstream for it.' };
  } else if (act === 'sella-honest') {
    if (bluffOpen) {
      world.message = { speaker: 'SELLA', text: "Not yet, lamp-kid. My ledger heard a bluff. Own it, or bring Brann's word." };
    } else if (hasProof) {
      f.oilGranted = true;
      f.chitHeld = true;
      recordMemory(world, 'oil-granted');
      const proof = f.sellaVouched ? "Brann's word" : f.sellaNotebookSeen ? 'Notebook shown' : 'Pipe returned';
      world.message = { speaker: 'SELLA', text: `${proof}, honest asking. Oil granted, chit stamped. Mind Miso on the drum.`, sound: 'ledger' };
    } else {
      world.message = { speaker: 'SELLA', text: "Lamp folk take spare oil, lamp-kid — with proof. Brann's pipe back, your notebook, or his word." };
    }
  } else if (act === 'sella-bluff') {
    f.sellaBluffed = true;
    recordMemory(world, 'sella-bluffed');
    if (f.pipeReturned) {
      f.oilGranted = true;
      f.chitHeld = true;
      world.message = { speaker: 'SELLA', text: "Brann's pipe came back — his word covers you. But I heard the bluff, lamp-kid.", sound: 'ledger' };
    } else {
      world.message = { speaker: 'SELLA', text: "No ledger needed? Then no oil, lamp-kid. Brann's word could change that — ask him.", sound: 'ledger' };
    }
  } else if (act === 'sella-confess') {
    f.sellaConfessed = true;
    recordMemory(world, 'sella-confessed');
    if (hasProof) {
      f.oilGranted = true;
      f.chitHeld = true;
      world.message = { speaker: 'SELLA', text: 'Owned it. That settles the ledger, lamp-kid. Oil granted, chit stamped.', sound: 'ledger' };
    } else {
      world.message = { speaker: 'SELLA', text: "Owned it. The ledger softens, lamp-kid. Bring proof — pipe, notebook, or Brann's word.", sound: 'ledger' };
    }
  } else if (act === 'sella-tide') {
    world.message = { speaker: 'SELLA', text: 'Low water near dawn, first light 06:10. The river will be kind by then, lamp-kid.' };
  } else {
    world.message = { speaker: 'TAM', text: 'Back to it, then. The fog is not getting thinner.' };
  }
  world.dialogue = null;
  return world.message;
}

export function closeDialogue(world) {
  world.dialogue = null;
  return null;
}

export function endingVerdict(world) {
  const variant = endingVariant(world);
  if (variant === 'trusted') return 'Pipe found, ledger settled, dawn met. Take the tiller, lamp-kid.';
  if (variant === 'confessed') return 'You lied, then owned it. Dawn forgives faster than I do — but it forgives.';
  return 'Lamp lit, dawn met. Cross anyway. Ledgers keep what mouths forget.';
}

export function endingStats(world) {
  return {
    stepsDone: PUZZLE_STEPS.filter((step) => step.done(world.flags)).length,
    clockSec: world.clockSec,
    notebookOpens: world.notebookOpens,
    verdict: endingVerdict(world),
    variant: endingVariant(world),
    memorySummary: `Brann: ${brannTrust(world)} · Sella: ${sellaTrust(world)}`,
  };
}
