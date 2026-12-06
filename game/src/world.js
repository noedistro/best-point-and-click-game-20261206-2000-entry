// Vesskar Night Ferry — world state. Pure data and rules about where things
// are: three painted rooms along the River Sorn, sixteen verb hotspots, and
// the memory flags the ferryman and the cat carry between rooms. Nothing in
// this file touches the DOM, so Node tests can play the whole game headless.

export const ROOM_LAMP = 'lamp';
export const ROOM_DOCK = 'dock';
export const ROOM_MARKET = 'market';

export const ROOMS = [
  { id: ROOM_MARKET, name: 'Tide Market' },
  { id: ROOM_DOCK, name: 'Ferry Dock' },
  { id: ROOM_LAMP, name: 'Lamp Room' },
];

// The sixteen verb hotspots: twelve story hotspots plus four walk arrows.
// Rects are in logical 1280x720 space; the scene band is y 0..396.
const HOTSPOTS = [
  { id: 'lamp', room: 'lamp', verb: 'Use', noun: 'harbor lamp', rect: [520, 90, 240, 250], standX: 640 },
  { id: 'drawer', room: 'lamp', verb: 'Open', noun: 'wick drawer', rect: [150, 250, 190, 90], standX: 245 },
  { id: 'winch', room: 'lamp', verb: 'Use', noun: 'rope winch', rect: [880, 230, 170, 120], standX: 965 },
  { id: 'shelf', room: 'lamp', verb: 'Look at', noun: "keeper's shelf", rect: [120, 90, 230, 110], standX: 235 },
  { id: 'walk-dock-from-lamp', room: 'lamp', verb: 'Walk to', noun: 'Ferry Dock', rect: [0, 150, 64, 170], standX: 120, to: 'dock' },
  { id: 'brann', room: 'dock', verb: 'Talk to', noun: 'Old Brann', rect: [820, 130, 200, 230], standX: 800 },
  { id: 'board', room: 'dock', verb: 'Read', noun: 'notice board', rect: [120, 110, 210, 140], standX: 230 },
  { id: 'fish', room: 'dock', verb: 'Take', noun: 'dried fish', rect: [430, 280, 150, 80], standX: 500 },
  { id: 'bell', room: 'dock', verb: 'Use', noun: 'ferry bell', rect: [620, 120, 120, 150], standX: 660 },
  { id: 'walk-lamp', room: 'dock', verb: 'Walk to', noun: 'Lamp Room', rect: [1216, 150, 64, 170], standX: 1160, to: 'lamp' },
  { id: 'walk-market', room: 'dock', verb: 'Walk to', noun: 'Tide Market', rect: [0, 150, 64, 170], standX: 120, to: 'market' },
  { id: 'pipe', room: 'market', verb: 'Take', noun: "Brann's pipe", rect: [300, 70, 150, 70], standX: 375 },
  { id: 'miso', room: 'market', verb: 'Use', noun: 'Miso the cat', rect: [820, 190, 170, 100], standX: 900 },
  { id: 'drum', room: 'market', verb: 'Use', noun: 'spare oil drum', rect: [800, 240, 210, 130], standX: 905 },
  { id: 'chart', room: 'market', verb: 'Read', noun: 'tide chart', rect: [120, 110, 190, 140], standX: 215 },
  { id: 'walk-dock-from-market', room: 'market', verb: 'Walk to', noun: 'Ferry Dock', rect: [1216, 150, 64, 170], standX: 1160, to: 'dock' },
];

export function listHotspots() {
  return HOTSPOTS.slice();
}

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
  };
}

export function createWorldState() {
  return {
    room: ROOM_LAMP,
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
    seed: 1,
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
  return JSON.stringify({ v: 1, room: world.room, flags: world.flags, notebookOpens: world.notebookOpens, clockSec: world.clockSec });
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
  if (data === null || typeof data !== 'object' || Array.isArray(data) || data.v !== 1) return world;
  if (typeof data.room === 'string' && ROOMS.some((r) => r.id === data.room)) world.room = data.room;
  if (data.flags !== null && typeof data.flags === 'object' && !Array.isArray(data.flags)) {
    for (const key of Object.keys(world.flags)) {
      if (typeof data.flags[key] === 'boolean') world.flags[key] = data.flags[key];
    }
  }
  if (Number.isFinite(data.notebookOpens)) world.notebookOpens = Math.max(0, Math.floor(data.notebookOpens));
  if (Number.isFinite(data.clockSec)) world.clockSec = Math.max(0, Math.floor(data.clockSec));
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
