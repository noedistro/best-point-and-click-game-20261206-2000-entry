// Memory: the two ledgers Vesskar keeps on Tam. Twelve deeds are written
// down — six in Old Brann's book, six in Sella Rook's — each stamped with
// the night-clock time it first happened. The chips, bubbles, ledger
// stamps and dawn verdict all read this one record.

export function recordMemory(world, eventId) {
  if (world === null || typeof world !== 'object') return null;
  const base = MEMORY_EVENT_TOASTS[eventId];
  if (typeof base !== 'string') return world.memoryToast ?? null;
  if (world.memoryClock === null || typeof world.memoryClock !== 'object' || Array.isArray(world.memoryClock)) {
    world.memoryClock = {};
  }
  const now = Number.isFinite(world.clockSec)
    ? Math.min(604800, Math.max(0, Math.floor(world.clockSec)))
    : 0;
  if (!Number.isFinite(world.memoryClock[eventId])) world.memoryClock[eventId] = now;
  const count = BRANN_EVENT_IDS.includes(eventId) ? brannMemoryCount(world) : sellaMemoryCount(world);
  world.memoryToast = `${base} (${count}/6)`;
  world.toastUntilSec = now + 4;
  return world.memoryToast;
}

export function brannLedgerLines(world) {
  const f = world?.flags ?? {};
  return [
    f.pipeReturned
      ? { mark: '✓', text: 'PIPE RETURNED', stamp: stampFor(world, 'pipe-returned') }
      : { mark: '—', text: 'PIPE: NOT YET', stamp: null },
    f.tideConfessed
      ? { mark: '✓', text: 'LIE CONFESSED', stamp: stampFor(world, 'tide-confessed') }
      : f.tideLie
        ? { mark: '✗', text: 'TIDE LIE', stamp: stampFor(world, 'tide-lie') }
        : { mark: '✓', text: 'TIDE: HONEST', stamp: null },
    f.brannChitSeen
      ? { mark: '✓', text: 'FARE CHIT SEEN', stamp: stampFor(world, 'chit-shown') }
      : { mark: '—', text: 'FARE: 3 COPPERS', stamp: null },
    f.lampWitnessed
      ? { mark: '✓', text: 'SAW THE LAMP', stamp: stampFor(world, 'lamp-witnessed') }
      : f.ropeMended
        ? { mark: '✓', text: 'ROPE MENDED', stamp: stampFor(world, 'rope-mended') }
        : { mark: '—', text: 'DOCK: UNMENDED', stamp: null },
  ];
}

export function brannMemoryCount(world) {
  return countDeeds(world, BRANN_EVENT_FLAGS);
}

export function sellaLedgerLines(world) {
  const f = world?.flags ?? {};
  const bluffOpen = f.sellaBluffed && !f.sellaConfessed && !f.sellaVouched;
  return [
    f.oilGranted
      ? { mark: '✓', text: 'OIL GRANTED', stamp: stampFor(world, 'oil-granted') }
      : bluffOpen
        ? { mark: '✗', text: 'BLUFFED HER', stamp: stampFor(world, 'sella-bluffed') }
        : f.sellaNotebookSeen
          ? { mark: '✓', text: 'NOTEBOOK SEEN', stamp: stampFor(world, 'notebook-shown') }
          : f.sellaMet
            ? { mark: '—', text: 'OIL: NOT YET', stamp: null }
            : { mark: '—', text: 'NOT MET', stamp: null },
    f.sellaVouched
      ? { mark: '✓', text: 'BRANN VOUCHED', stamp: stampFor(world, 'brann-vouched') }
      : f.sellaConfessed
        ? { mark: '✓', text: 'BLUFF CONFESSED', stamp: stampFor(world, 'sella-confessed') }
        : f.oilGranted
          ? { mark: '✓', text: 'ASKED HONEST', stamp: stampFor(world, 'oil-granted') }
          : f.sellaBluffed
            ? { mark: '✗', text: 'BLUFF UNSETTLED', stamp: stampFor(world, 'sella-bluffed') }
            : { mark: '—', text: 'NO VOUCH YET', stamp: null },
    f.chitHeld
      ? { mark: '✓', text: 'CHIT STAMPED', stamp: stampFor(world, 'oil-granted') }
      : { mark: '—', text: 'NO CHIT', stamp: null },
    f.misoFed
      ? { mark: '✓', text: 'MISO FED', stamp: stampFor(world, 'miso-fed') }
      : { mark: '—', text: 'MISO: HUNGRY', stamp: null },
  ];
}

export function sellaMemoryCount(world) {
  return countDeeds(world, SELLA_EVENT_FLAGS);
}

function countDeeds(world, eventFlags) {
  const f = world?.flags ?? {};
  return eventFlags.filter(([, flag]) => f[flag]).length;
}

export function memoryToastText(world) {
  if (world === null || typeof world !== 'object') return null;
  if (typeof world.memoryToast !== 'string') return null;
  const now = Number.isFinite(world.clockSec) ? world.clockSec : 0;
  return now < world.toastUntilSec ? world.memoryToast : null;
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

export function nightClockText(sec) {
  const elapsed = Number.isFinite(sec) ? Math.min(604800, Math.max(0, Math.floor(sec))) : 0;
  const total = 5 * 3600 + 57 * 60 + elapsed;
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(Math.floor(total / 3600) % 24)}:${pad(Math.floor((total % 3600) / 60))}`;
}

function stampFor(world, eventId) {
  const sec = world?.memoryClock?.[eventId];
  return Number.isFinite(sec) ? nightClockText(sec) : null;
}

const BRANN_EVENT_FLAGS = [
  ['pipe-returned', 'pipeReturned'],
  ['tide-lie', 'tideLie'],
  ['tide-confessed', 'tideConfessed'],
  ['chit-shown', 'brannChitSeen'],
  ['rope-mended', 'ropeMended'],
  ['lamp-witnessed', 'lampWitnessed'],
];

const SELLA_EVENT_FLAGS = [
  ['notebook-shown', 'sellaNotebookSeen'],
  ['sella-bluffed', 'sellaBluffed'],
  ['sella-confessed', 'sellaConfessed'],
  ['brann-vouched', 'sellaVouched'],
  ['oil-granted', 'oilGranted'],
  ['miso-fed', 'misoFed'],
];

export const BRANN_EVENT_IDS = BRANN_EVENT_FLAGS.map(([eventId]) => eventId);

export const SELLA_EVENT_IDS = SELLA_EVENT_FLAGS.map(([eventId]) => eventId);

export const MEMORY_EVENT_IDS = [...BRANN_EVENT_IDS, ...SELLA_EVENT_IDS];

const MEMORY_EVENT_TOASTS = {
  'pipe-returned': 'BRANN WILL REMEMBER — PIPE RETURNED',
  'tide-lie': 'BRANN WILL REMEMBER — THE TIDE LIE',
  'tide-confessed': 'BRANN WILL REMEMBER — YOU CONFESSED',
  'chit-shown': 'BRANN WILL REMEMBER — FARE CHIT SEEN',
  'rope-mended': 'BRANN WILL REMEMBER — ROPE MENDED',
  'lamp-witnessed': 'BRANN REMEMBERS — HE SAW THE LAMP',
  'notebook-shown': 'SELLA WILL REMEMBER — NOTEBOOK SHOWN',
  'sella-bluffed': 'SELLA WILL REMEMBER — THE BLUFF',
  'sella-confessed': 'SELLA WILL REMEMBER — YOU CONFESSED',
  'brann-vouched': 'SELLA WILL REMEMBER — BRANN VOUCHED',
  'oil-granted': 'SELLA REMEMBERS — OIL GRANTED · CHIT STAMPED',
  'miso-fed': 'SELLA REMEMBERS — MISO FED',
};
