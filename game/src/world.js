// World: Vesskar's state in plain data — four rooms along the River Sorn,
// twenty-four verb hotspots with plate offsets, thirty story flags and the
// deed clock both ledgers stamp from. Nothing here touches the DOM, so the
// Node tests can play the whole night headless.

export function createWorldState() {
  return {
    room: 'lamp',
    flags: freshFlags(),
    selectedItem: null,
    focusId: null,
    dialogue: null,
    message: { speaker: 'TAM', text: 'The harbor lamp is dark, and Brann will not row in fog. Start at the dock.' },
    notebookOpen: false,
    notebookOpens: 0,
    clockSec: 0,
    tamX: 640,
    tamTargetX: 640,
    pendingUse: null,
    memoryToast: null,
    toastUntilSec: 0,
    memoryClock: {},
    seed: 1,
  };
}

export function listHotspots() {
  return HOTSPOTS.slice();
}

export const ROOMS = [
  { id: 'market', name: 'Tide Market' },
  { id: 'dock', name: 'Ferry Dock' },
  { id: 'lamp', name: 'Lamp Room' },
  { id: 'store', name: "Chandler's Store" },
];

export const ROOM_LAMP = 'lamp';
export const ROOM_DOCK = 'dock';
export const ROOM_MARKET = 'market';
export const ROOM_STORE = 'store';

// The twenty-four verb hotspots: nineteen story hotspots (one an Enter door)
// and five walk arrows. Rects are logical 1280x720; the scene band is
// y 0..400. plateDx/plateDy offset each plate centre from its rect centre so
// no two plates ever collide. Overlap order matters: the lamp glass stands
// before the lamp, and Miso stands before her drum.
const HOTSPOTS = [
  { id: 'lamp-glass', room: 'lamp', verb: 'Polish', noun: 'lamp glass', rect: [560, 120, 160, 150], standX: 640, plateDx: 205, plateDy: -87 },
  { id: 'lamp', room: 'lamp', verb: 'Use', noun: 'harbor lamp', rect: [520, 90, 240, 250], standX: 640, plateDx: 0, plateDy: -155 },
  { id: 'drawer', room: 'lamp', verb: 'Open', noun: 'wick drawer', rect: [150, 250, 190, 90], standX: 245, plateDx: 0, plateDy: -25 },
  { id: 'winch', room: 'lamp', verb: 'Use', noun: 'rope winch', rect: [880, 230, 170, 120], standX: 965, plateDx: 0, plateDy: -40 },
  { id: 'shelf', room: 'lamp', verb: 'Look at', noun: "keeper's shelf", rect: [120, 90, 230, 110], standX: 235, plateDx: 0, plateDy: -30 },
  { id: 'walk-dock-from-lamp', room: 'lamp', verb: 'Walk to', noun: 'Ferry Dock', rect: [0, 150, 64, 170], standX: 120, to: 'dock' },
  { id: 'brann', room: 'dock', verb: 'Talk to', noun: 'Old Brann', rect: [820, 70, 200, 322], standX: 780, plateDx: 42, plateDy: -191 },
  { id: 'board', room: 'dock', verb: 'Read', noun: 'notice board', rect: [120, 110, 210, 140], standX: 230, plateDx: 0, plateDy: -30 },
  { id: 'fish', room: 'dock', verb: 'Take', noun: 'dried fish', rect: [430, 280, 150, 80], standX: 500, plateDx: 0, plateDy: -35 },
  { id: 'bell', room: 'dock', verb: 'Use', noun: 'ferry bell', rect: [620, 120, 120, 150], standX: 660, plateDx: 0, plateDy: 35 },
  { id: 'ferry-rope', room: 'dock', verb: 'Mend', noun: 'ferry rope', rect: [120, 250, 170, 120], standX: 210, plateDx: 0, plateDy: -20 },
  { id: 'walk-lamp', room: 'dock', verb: 'Walk to', noun: 'Lamp Room', rect: [1216, 150, 64, 170], standX: 1160, to: 'lamp' },
  { id: 'walk-market', room: 'dock', verb: 'Walk to', noun: 'Tide Market', rect: [0, 150, 64, 170], standX: 120, to: 'market' },
  { id: 'pipe', room: 'market', verb: 'Take', noun: "Brann's pipe", rect: [300, 70, 150, 70], standX: 375, plateDx: 0, plateDy: -25 },
  { id: 'chart', room: 'market', verb: 'Read', noun: 'tide chart', rect: [120, 110, 190, 140], standX: 215, plateDx: 0, plateDy: -30 },
  { id: 'store-window', room: 'market', verb: 'Look in', noun: 'store window', rect: [760, 120, 200, 160], standX: 860, plateDx: 0, plateDy: -50 },
  { id: 'store-door', room: 'market', verb: 'Enter', noun: "Chandler's Store", rect: [1020, 130, 190, 210], standX: 1115, plateDx: 0, plateDy: -35, to: 'store' },
  { id: 'walk-dock-from-market', room: 'market', verb: 'Walk to', noun: 'Ferry Dock', rect: [1216, 150, 64, 170], standX: 1160, to: 'dock' },
  { id: 'sella', room: 'store', verb: 'Talk to', noun: 'Sella Rook', rect: [330, 80, 200, 320], standX: 540, plateDx: -20, plateDy: -200 },
  { id: 'ledger-book', room: 'store', verb: 'Read', noun: 'oil ledger', rect: [600, 230, 160, 80], standX: 680, plateDx: -20, plateDy: -30 },
  { id: 'shelf-tins', room: 'store', verb: 'Read', noun: 'shelf tins', rect: [150, 100, 170, 110], standX: 235, plateDx: 0, plateDy: -30 },
  { id: 'miso', room: 'store', verb: 'Use', noun: 'Miso the cat', rect: [820, 190, 170, 100], standX: 905, plateDx: 25, plateDy: -45 },
  { id: 'drum', room: 'store', verb: 'Use', noun: 'spare oil drum', rect: [800, 240, 210, 130], standX: 905, plateDx: 0, plateDy: 55 },
  { id: 'walk-market-from-store', room: 'store', verb: 'Walk to', noun: 'Tide Market', rect: [0, 150, 64, 170], standX: 120, to: 'market' },
];

export function hotspotsInRoom(roomId) {
  return HOTSPOTS.filter((h) => h.room === roomId);
}

export function findHotspot(id) {
  return HOTSPOTS.find((h) => h.id === id) ?? null;
}

function freshFlags() {
  return {
    askedBrann: false,
    pipeHeld: false,
    pipeReturned: false,
    crankHeld: false,
    drawerClueKnown: false,
    housingRaised: false,
    wickFitted: false,
    fishHeld: false,
    fishTaken: false,
    misoFed: false,
    oilFull: false,
    lampOiled: false,
    lampLit: false,
    bellRung: false,
    tideChartRead: false,
    tideLie: false,
    tideConfessed: false,
    sellaMet: false,
    sellaNotebookSeen: false,
    sellaBluffed: false,
    sellaConfessed: false,
    sellaVouched: false,
    oilGranted: false,
    chitHeld: false,
    brannChitSeen: false,
    ropeMended: false,
    glassPolished: false,
    windowSeen: false,
    tinsRead: false,
    lampWitnessed: false,
  };
}

export function resetWorldState(world) {
  const fresh = createWorldState();
  world.room = fresh.room;
  world.flags = fresh.flags;
  world.selectedItem = null;
  world.focusId = null;
  world.dialogue = null;
  world.message = fresh.message;
  world.notebookOpen = false;
  world.notebookOpens = 0;
  world.clockSec = 0;
  world.tamX = fresh.tamX;
  world.tamTargetX = fresh.tamTargetX;
  world.pendingUse = null;
  world.memoryToast = null;
  world.toastUntilSec = 0;
  world.memoryClock = {};
  return world;
}

export function moveToRoom(world, roomId) {
  if (!ROOMS.some((r) => r.id === roomId)) return world;
  world.room = roomId;
  world.focusId = null;
  world.tamX = roomId === ROOM_DOCK ? 480 : 640;
  world.tamTargetX = world.tamX;
  return world;
}

export function roomName(roomId) {
  const room = ROOMS.find((r) => r.id === roomId);
  return room ? room.name : roomId;
}

export function snapshotWorld(world) {
  return JSON.stringify({
    v: 3,
    room: world.room,
    flags: world.flags,
    notebookOpens: world.notebookOpens,
    clockSec: world.clockSec,
    memoryClock: world.memoryClock ?? {},
  });
}

export function restoreWorld(raw) {
  const world = createWorldState();
  if (typeof raw !== 'string' || raw.length === 0) return world;
  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    return world;
  }
  if (data === null || typeof data !== 'object' || Array.isArray(data)) return world;
  if (data.v !== 1 && data.v !== 2 && data.v !== 3) return world;
  if (typeof data.room === 'string' && ROOMS.some((r) => r.id === data.room)) world.room = data.room;
  if (data.flags !== null && typeof data.flags === 'object' && !Array.isArray(data.flags)) {
    for (const key of Object.keys(world.flags)) {
      if (typeof data.flags[key] === 'boolean') world.flags[key] = data.flags[key];
    }
  }
  if (Number.isFinite(data.notebookOpens)) {
    world.notebookOpens = Math.min(9999, Math.max(0, Math.floor(data.notebookOpens)));
  }
  if (Number.isFinite(data.clockSec)) {
    world.clockSec = Math.min(604800, Math.max(0, Math.floor(data.clockSec)));
  }
  if (data.memoryClock !== null && typeof data.memoryClock === 'object' && !Array.isArray(data.memoryClock)) {
    for (const [eventId, sec] of Object.entries(data.memoryClock)) {
      if (/^[a-z-]+$/.test(eventId) && Number.isFinite(sec)) {
        world.memoryClock[eventId] = Math.min(604800, Math.max(0, Math.floor(sec)));
      }
    }
  }
  world.memoryToast = null;
  world.toastUntilSec = 0;
  return world;
}

export function formatClock(totalSec) {
  const sec = Math.max(0, Math.floor(totalSec));
  const hours = Math.floor(sec / 3600);
  const minutes = Math.floor((sec % 3600) / 60);
  const rest = sec % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return hours > 0 ? `${hours}:${pad(minutes)}:${pad(rest)}` : `${minutes}:${pad(rest)}`;
}
