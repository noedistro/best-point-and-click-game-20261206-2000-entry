// Memory: the two ledgers Vesskar keeps on Tam. Old Brann remembers the
// pipe, the tide lie and the stamped fare chit; Sella Rook remembers the
// bluff, the confession, the vouch and the oil she granted. Every memory
// event raises a toast in the scene and rewrites a ledger line on screen,
// and the dawn ending reads the settled state of both books.

export function recordMemory(world, eventId) {
  if (world === null || typeof world !== 'object') return null;
  const text = MEMORY_EVENT_TOASTS[eventId];
  if (typeof text !== 'string') return world.memoryToast ?? null;
  world.memoryToast = text;
  const now = Number.isFinite(world.clockSec) ? world.clockSec : 0;
  world.toastUntilSec = now + 4;
  return text;
}

export function memoryToastText(world) {
  if (world === null || typeof world !== 'object') return null;
  if (typeof world.memoryToast !== 'string') return null;
  const now = Number.isFinite(world.clockSec) ? world.clockSec : 0;
  return now < world.toastUntilSec ? world.memoryToast : null;
}

export function brannLedgerLines(world) {
  const f = world?.flags ?? {};
  return [
    f.pipeReturned ? { mark: '✓', text: 'PIPE RETURNED' } : { mark: '—', text: 'PIPE: NOT YET' },
    f.tideConfessed
      ? { mark: '✓', text: 'LIE CONFESSED' }
      : f.tideLie
        ? { mark: '✗', text: 'TIDE LIE' }
        : { mark: '✓', text: 'TIDE: HONEST' },
    f.brannChitSeen ? { mark: '✓', text: 'FARE CHIT SEEN' } : { mark: '—', text: 'FARE: 3 COPPERS' },
  ];
}

export function sellaLedgerLines(world) {
  const f = world?.flags ?? {};
  const bluffOpen = f.sellaBluffed && !f.sellaConfessed && !f.sellaVouched;
  return [
    f.oilGranted
      ? { mark: '✓', text: 'OIL GRANTED' }
      : bluffOpen
        ? { mark: '✗', text: 'BLUFFED HER' }
        : f.sellaNotebookSeen
          ? { mark: '✓', text: 'NOTEBOOK SEEN' }
          : f.sellaMet
            ? { mark: '—', text: 'OIL: NOT YET' }
            : { mark: '—', text: 'NOT MET' },
    f.sellaVouched
      ? { mark: '✓', text: 'BRANN VOUCHED' }
      : f.sellaConfessed
        ? { mark: '✓', text: 'BLUFF CONFESSED' }
        : f.oilGranted
          ? { mark: '✓', text: 'ASKED HONEST' }
          : f.sellaBluffed
            ? { mark: '✗', text: 'BLUFF UNSETTLED' }
            : { mark: '—', text: 'NO VOUCH YET' },
    f.chitHeld ? { mark: '✓', text: 'CHIT STAMPED' } : { mark: '—', text: 'NO CHIT' },
  ];
}

export function brannTrust(world) {
  const f = world?.flags ?? {};
  if (f.tideLie && !f.tideConfessed) return 'cold';
  if (f.pipeReturned && f.brannChitSeen) return 'trusts';
  return 'wary';
}

export function sellaTrust(world) {
  const f = world?.flags ?? {};
  const bluffOpen = f.sellaBluffed && !f.sellaConfessed && !f.sellaVouched;
  if (bluffOpen) return 'cold';
  if (f.oilGranted && f.chitHeld) return 'trusts';
  return 'wary';
}

export function endingVariant(world) {
  const f = world?.flags ?? {};
  const unsettled = (f.tideLie && !f.tideConfessed)
    || (f.sellaBluffed && !f.sellaConfessed && !f.sellaVouched);
  if ((f.tideConfessed || f.sellaConfessed) && !unsettled) return 'confessed';
  if (f.pipeReturned && f.oilGranted && f.chitHeld && f.brannChitSeen && !unsettled) return 'trusted';
  return 'cold';
}

const MEMORY_EVENT_TOASTS = {
  'pipe-returned': 'BRANN WILL REMEMBER — PIPE RETURNED',
  'tide-lie': 'BRANN WILL REMEMBER — THE TIDE LIE',
  'tide-confessed': 'BRANN WILL REMEMBER — YOU CONFESSED',
  'sella-bluffed': 'SELLA WILL REMEMBER — THE BLUFF',
  'sella-confessed': 'SELLA WILL REMEMBER — YOU CONFESSED',
  'brann-vouched': 'SELLA WILL REMEMBER — BRANN VOUCHED',
  'oil-granted': 'SELLA REMEMBERS — OIL GRANTED · CHIT STAMPED',
  'chit-shown': 'BRANN WILL REMEMBER — FARE CHIT SEEN',
  'notebook-shown': 'SELLA WILL REMEMBER — NOTEBOOK SHOWN',
};
