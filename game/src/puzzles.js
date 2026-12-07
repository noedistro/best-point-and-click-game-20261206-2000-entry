// Puzzles: the nine-step lamp chain, solved from the story — a lost pipe
// buys a crank, Sella's ledger guards the spare oil, a cat taxes the drum,
// the keeper's rule says oil before flame, and the fare is settled before
// the bell. Every wrong order answers with the right next step.

import { findHotspot, moveToRoom } from './world.js';
import { holdsItem } from './inventory.js';
import { recordMemory, sellaLedgerLines } from './memory.js';

export const PUZZLE_STEPS = [
  { n: 1, name: 'Ask Brann', done: (f) => f.askedBrann },
  { n: 2, name: 'Return the pipe', done: (f) => f.pipeReturned },
  { n: 3, name: 'Raise the lamp', done: (f) => f.housingRaised && f.wickFitted },
  { n: 4, name: 'Meet Sella', done: (f) => f.sellaMet },
  { n: 5, name: 'Earn the oil', done: (f) => f.oilGranted },
  { n: 6, name: 'Fetch the oil', done: (f) => f.oilFull },
  { n: 7, name: 'Light the lamp', done: (f) => f.lampLit },
  { n: 8, name: 'Settle the fare', done: (f) => f.brannChitSeen },
  { n: 9, name: 'Ring and cross', done: (f) => f.bellRung },
];

export function applyPuzzleUse(world, hotspotId, itemId = null) {
  const hotspot = findHotspot(hotspotId);
  if (!hotspot) return say(world, 'TAM', 'Nothing answers there.');
  if (hotspot.room !== world.room) return say(world, 'TAM', 'Nothing answers there.');
  if (hotspot.room === 'dock') witnessLamp(world);
  if (hotspot.id === 'winch' && itemId === 'crank' && !world.flags.crankHeld) {
    return say(world, 'TAM', 'The winch wants its crank. Brann keeps it — a pipe might loosen his grip.');
  }
  if (hotspot.id === 'ferry-rope' && itemId === 'crank' && !world.flags.crankHeld) {
    return say(world, 'BRANN', "Crank first, lamp-kid. I keep it till my pipe's home.");
  }
  if (itemId !== null && !holdsItem(world, itemId)) {
    return say(world, 'TAM', 'I am not carrying that.');
  }
  const f = world.flags;
  if (hotspot.to) {
    moveToRoom(world, hotspot.to);
    if (hotspot.id === 'store-door') return say(world, 'TAM', "Into the Chandler's Store, then.");
    return say(world, 'TAM', `To the ${hotspot.noun}, then.`);
  }
  switch (hotspot.id) {
    case 'brann': {
      if (itemId === 'pipe' && f.pipeHeld && !f.pipeReturned) {
        f.pipeHeld = false;
        f.pipeReturned = true;
        f.crankHeld = true;
        f.drawerClueKnown = true;
        f.askedBrann = true;
        recordMemory(world, 'pipe-returned');
        return say(world, 'BRANN', 'You found my pipe, lamp-kid. Take the crank. Knock twice on the wick drawer.', 'ledger');
      }
      if (itemId === 'chit') {
        if (f.brannChitSeen) return say(world, 'BRANN', "Seen it, lamp-kid. Sella's stamp, paid in honesty. Ring when the lamp glows.");
        f.brannChitSeen = true;
        recordMemory(world, 'chit-shown');
        return say(world, 'BRANN', "Sella's stamp. Paid in honesty, says she. Fair enough, lamp-kid — 3 coppers waived.", 'ledger');
      }
      if (itemId !== null) return refuseItem(world, itemId, hotspot);
      if (!f.askedBrann) {
        f.askedBrann = true;
        return say(world, 'BRANN', 'No lamp, no crossing. Fog eats boats. My pipe is lost in the market.');
      }
      if (!f.pipeReturned) return say(world, 'BRANN', 'Find my pipe first, lamp-kid. Market awning. Then the crank is yours.');
      if (!f.lampLit) return say(world, 'BRANN', 'Crank is yours. Knock twice, light the lamp, and I row. 3 coppers.');
      return say(world, 'BRANN', 'Lamp is lit. Ring the bell, lamp-kid, and mind the fog on the way back.');
    }
    case 'sella': {
      if (itemId === 'notebook') {
        f.sellaMet = true;
        f.sellaNotebookSeen = true;
        recordMemory(world, 'notebook-shown');
        return say(world, 'SELLA', "A keeper's notebook, kept honest. Proof enough, lamp-kid. Ask for the oil.", 'ledger');
      }
      if (itemId === 'pipe') {
        return say(world, 'SELLA', "That's Brann's pipe, lamp-kid. He'll want it before I want anything.");
      }
      if (itemId !== null) return refuseItem(world, itemId, hotspot);
      f.sellaMet = true;
      if (f.sellaBluffed && !f.sellaConfessed && !f.sellaVouched && !f.oilGranted) {
        return say(world, 'SELLA', "My ledger heard a bluff, lamp-kid. Own it, or bring Brann's word.");
      }
      if (f.oilGranted) return say(world, 'SELLA', 'Oil granted, chit stamped. Mind Miso on the drum lid — she taxes strangers.');
      return say(world, 'SELLA', 'I keep the oil ledger, lamp-kid. Lamp folk take spare oil — honest lamp folk.');
    }
    case 'ledger-book': {
      if (itemId !== null) return refuseItem(world, itemId, hotspot);
      const oilLine = sellaLedgerLines(world)[0].text;
      return say(world, 'TAM', `Sella's ledger: "SPARE OIL — ASK HONEST." Oil: ${oilLine}.`);
    }
    case 'pipe': {
      if (itemId !== null) return refuseItem(world, itemId, hotspot);
      if (f.pipeHeld || f.pipeReturned) return say(world, 'TAM', 'The awning is bare now. The pipe did its work.');
      f.pipeHeld = true;
      return say(world, 'TAM', "Brann's pipe, caught on the awning edge. Still warm. He will want this back.", 'click');
    }
    case 'winch': {
      if (f.housingRaised) return say(world, 'TAM', 'The housing is up. The lamp can breathe now.');
      if (!f.crankHeld) return say(world, 'TAM', 'The winch wants its crank. Brann keeps it — a pipe might loosen his grip.');
      if (itemId !== null && itemId !== 'crank') return refuseItem(world, itemId, hotspot);
      f.housingRaised = true;
      return say(world, 'TAM', 'Crank, rope, creak — the brass housing rises. Now the wick can go in.', 'click');
    }
    case 'drawer': {
      if (itemId !== null) return refuseItem(world, itemId, hotspot);
      if (f.wickFitted) return say(world, 'TAM', 'Trimmed wick, seated and ready. Oil next, then flame.');
      if (!f.drawerClueKnown) {
        return say(world, 'TAM', "Stuck fast. Brann would know the trick — or the old keeper's shelf.");
      }
      f.wickFitted = true;
      return say(world, 'TAM', 'Knock, knock — the drawer sighs open. A trimmed wick, fitted.', 'click');
    }
    case 'shelf': {
      if (itemId !== null) return refuseItem(world, itemId, hotspot);
      if (!f.drawerClueKnown) {
        f.drawerClueKnown = true;
        return say(world, 'TAM', 'Pencil note: "Knock twice. She sticks. — E." Below: oil first, always.');
      }
      return say(world, 'TAM', "Oil tins, spare glass, E.'s notes. Oil first — a dry wick only smokes.");
    }
    case 'lamp-glass': {
      if (itemId !== null) return refuseItem(world, itemId, hotspot);
      if (f.glassPolished) return say(world, 'TAM', 'The glass is clear as river ice. The flame will show for miles.');
      if (!f.housingRaised) return say(world, 'TAM', 'The glass sits low. Raise the housing first, then polish.');
      f.glassPolished = true;
      return say(world, 'TAM', 'Polished till the fog looks back at itself. It will shine farther.', 'click');
    }
    case 'ferry-rope': {
      if (itemId !== null && itemId !== 'crank') return refuseItem(world, itemId, hotspot);
      if (f.ropeMended) return say(world, 'TAM', 'The ferry rope is spliced and coiled neat. Brann nods at honest work.');
      if (!f.crankHeld) return say(world, 'BRANN', "Crank first, lamp-kid. I keep it till my pipe's home.");
      f.ropeMended = true;
      recordMemory(world, 'rope-mended');
      return say(world, 'BRANN', 'Spliced and coiled, lamp-kid. Hands remember work.', 'ledger');
    }
    case 'store-window': {
      if (itemId !== null) return refuseItem(world, itemId, hotspot);
      f.windowSeen = true;
      return say(world, 'TAM', 'Through the glass: Sella, her tins, her ledger. Lamp folk ask honest.');
    }
    case 'shelf-tins': {
      if (itemId !== null) return refuseItem(world, itemId, hotspot);
      f.tinsRead = true;
      if (f.oilGranted) return say(world, 'TAM', "Tins of lamp oil. Sella's pencil: 'Chit stamped — paid in honesty.'");
      return say(world, 'TAM', "Tins of lamp oil. Sella's pencil: 'Spare oil — ask honest.'");
    }
    case 'fish': {
      if (itemId !== null) return refuseItem(world, itemId, hotspot);
      if (f.fishHeld) return say(world, 'TAM', 'One fish is plenty. The sign says take one, and Miso counts.');
      if (f.fishTaken) return say(world, 'TAM', 'The basket is empty. Miso has had her ferry-cat tax.');
      f.fishHeld = true;
      f.fishTaken = true;
      return say(world, 'TAM', 'One dried fish, as the sign allows. Miso has opinions about this.', 'click');
    }
    case 'miso': {
      if (f.misoFed) return say(world, 'MISO', 'Mrrp. (The drum lid is free. The fish is history.)');
      if (itemId === 'fish' && f.fishHeld) {
        f.fishHeld = false;
        f.misoFed = true;
        recordMemory(world, 'miso-fed');
        return say(world, 'MISO', 'Mrrp! (Miso takes the fish, and the drum lid, and her dignity, elsewhere.)', 'ledger');
      }
      if (itemId !== null) return refuseItem(world, itemId, hotspot);
      return say(world, 'TAM', 'Miso owns this lid. A dried fish might renegotiate.');
    }
    case 'drum': {
      if (f.oilFull) return say(world, 'TAM', 'The can is full. The drum keeps the rest for the next dark night.');
      if (!f.oilGranted) {
        f.sellaMet = true;
        return say(world, 'SELLA', "My ledger first, lamp-kid. Honest, or Brann's word.");
      }
      if (!f.misoFed) return say(world, 'TAM', 'Miso owns this lid. No cat negotiation, no oil.');
      if (itemId !== null && itemId !== 'oilcan') return refuseItem(world, itemId, hotspot);
      f.oilFull = true;
      return say(world, 'TAM', "Fill the can from Sella's drum. Lamp folk's privilege, ledger-stamped.", 'click');
    }
    case 'lamp': {
      if (itemId === 'oilcan') {
        if (f.lampOiled) return say(world, 'TAM', 'Oiled already. Now the striker earns its keep.');
        if (!f.oilFull) return say(world, 'TAM', "Empty. Sella keeps spare oil in her store — market door, mind the cat.");
        if (!f.housingRaised) return say(world, 'TAM', 'Housing still down. Raise it with the winch first.');
        if (!f.wickFitted) return say(world, 'TAM', 'No wick fitted yet. The wick drawer, knock twice, then oil.');
        f.lampOiled = true;
        return say(world, 'TAM', "Oil first — the keeper's rule. The wick drinks it in. Now strike.", 'click');
      }
      if (itemId === 'striker') {
        if (f.lampLit) return say(world, 'TAM', 'Lit and steady. Brann can see that from the dock.');
        if (!f.wickFitted) return say(world, 'TAM', 'Strike at what? No wick yet. Oil first when there is — dry wicks smoke.');
        if (!f.lampOiled) return say(world, 'TAM', "A dry wick only smokes. Oil first — keeper's rule.");
        f.lampLit = true;
        return say(world, 'TAM', 'Flint, spark, flame. The harbor lamp is lit — amber across the fog.', 'lamp');
      }
      if (itemId !== null) return refuseItem(world, itemId, hotspot);
      if (f.lampLit) return say(world, 'TAM', 'Lit and steady. Ring the ferry bell at the dock.');
      if (f.lampOiled) return say(world, 'TAM', 'Oiled and wicked. One strike of flint and Vesskar glows.');
      if (!f.housingRaised) return say(world, 'TAM', 'Dark, housing down, wick drawer shut. Crank first — and Brann holds the crank.');
      if (!f.wickFitted) return say(world, 'TAM', 'Housing up, but no wick. The drawer sticks; knock twice, if you know to.');
      return say(world, 'TAM', "Housing up, wick in. It wants oil now — Sella's store drum, mind the cat.");
    }
    case 'bell': {
      if (itemId !== null) return refuseItem(world, itemId, hotspot);
      if (f.bellRung) return say(world, 'BRANN', 'Heard it the first time, lamp-kid. Aboard.');
      if (!f.lampLit) return say(world, 'BRANN', 'Ring all night. Fog still eats boats. Light the lamp first.');
      f.bellRung = true;
      return say(world, 'BRANN', 'There she glows. Aboard, lamp-kid — 3 coppers, and we meet the dawn.', 'bell');
    }
    case 'board': {
      if (itemId !== null) return refuseItem(world, itemId, hotspot);
      return say(world, 'TAM', 'Notice board: "NIGHT FERRY — 3 COPPERS. NO LAMP, NO CROSSING. Dawn 06:10."');
    }
    case 'chart': {
      if (itemId !== null) return refuseItem(world, itemId, hotspot);
      f.tideChartRead = true;
      return say(world, 'TAM', 'Tide chart: low water near dawn, first light 06:10. Kind by then.');
    }
    default:
      return say(world, 'TAM', 'Nothing answers there.');
  }
}

export function witnessLamp(world) {
  if (world === null || typeof world !== 'object' || !world.flags) return false;
  if (!world.flags.lampLit || world.flags.lampWitnessed) return false;
  world.flags.lampWitnessed = true;
  recordMemory(world, 'lamp-witnessed');
  return true;
}

export function currentStepIndex(world) {
  let index = 0;
  for (const step of PUZZLE_STEPS) {
    if (!step.done(world.flags)) break;
    index += 1;
  }
  return index;
}

export function currentStepLabel(world) {
  const index = currentStepIndex(world);
  if (index >= PUZZLE_STEPS.length) return 'STEP 9/9 · Dawn crossing';
  const step = PUZZLE_STEPS[index];
  return `STEP ${step.n}/9 · ${step.name}`;
}

export function stepPipStates(world) {
  const current = currentStepIndex(world);
  return PUZZLE_STEPS.map((step, i) => {
    if (step.done(world.flags)) return 'filled';
    return i === current ? 'current' : 'empty';
  });
}

export function stepHint(world) {
  const hints = [
    'Goal: ask Old Brann at the Ferry Dock why the ferry waits.',
    "Goal: find Brann's pipe in the Tide Market and return it.",
    'Goal: raise the lamp housing and fit a wick. The drawer knocks twice.',
    "Goal: enter the Chandler's Store in the Tide Market and meet Sella Rook.",
    "Goal: earn Sella's oil — ask honest, show the notebook, or bring Brann's word.",
    "Goal: feed Miso a dock fish, then fill the oil can at Sella's drum.",
    'Goal: oil the lamp, then strike. Oil first — a dry wick only smokes.',
    "Goal: show Sella's chit to Brann and own any lies before you ring.",
    'Goal: ring the ferry bell and cross at dawn, 06:10.',
  ];
  const index = currentStepIndex(world);
  if (index >= hints.length) return 'Goal complete. Dawn, 06:10, and the river is kind.';
  return hints[index];
}

function say(world, speaker, text, sound = null) {
  world.message = { speaker, text };
  return { speaker, text, sound };
}

function refuseItem(world, itemId, hotspot) {
  const names = {
    striker: 'The striker', notebook: 'The notebook', oilcan: 'The oil can',
    pipe: 'The pipe', crank: 'The crank', fish: 'The fish', chit: 'The chit',
  };
  const who = names[itemId] ?? 'That';
  return say(world, 'TAM', `${who} does nothing for the ${hotspot.noun}. Think, Tam.`);
}
