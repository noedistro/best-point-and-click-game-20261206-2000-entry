// Input: turning pointer and keyboard into verbs. Hit-testing is pure math
// over the hotspot rects, the sentence line always names the verb and the
// object under the cursor — the crank mending the ferry rope included —
// and Tab focus walks the same list a mouse sees.

import { hotspotsInRoom, findHotspot } from './world.js';
import { inventoryItems, itemDef } from './inventory.js';

export function hitTestHotspot(world, x, y) {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
  for (const h of hotspotsInRoom(world.room)) {
    const [rx, ry, rw, rh] = h.rect;
    if (x >= rx && x < rx + rw && y >= ry && y < ry + rh) return h;
  }
  return null;
}

export function verbSentenceFor(world, hotspotId, itemId) {
  const hotspot = findHotspot(hotspotId);
  if (!hotspot) return itemId ? `Use ${itemDef(itemId)?.noun ?? 'item'} on ...` : 'Walk to ...';
  if (hotspot.to) return hotspot.verb === 'Enter' ? `Enter ${hotspot.noun}` : `Walk to ${hotspot.noun}`;
  if (itemId) {
    if (hotspot.id === 'brann' && itemId === 'pipe') return "Give Brann's pipe to Old Brann";
    if (hotspot.id === 'brann' && itemId === 'chit') return 'Show fare chit to Old Brann';
    if (hotspot.id === 'sella' && itemId === 'notebook') return "Show keeper's notebook to Sella Rook";
    if (hotspot.id === 'ferry-rope' && itemId === 'crank') return 'Mend ferry rope with winch crank';
    return `Use ${itemDef(itemId)?.noun ?? 'item'} on ${hotspot.noun}`;
  }
  if (hotspot.id === 'brann') return 'Talk to Old Brann';
  if (hotspot.id === 'sella') return 'Talk to Sella Rook';
  if (hotspot.id === 'miso') return 'Use dried fish on Miso the cat';
  return `${hotspot.verb} ${hotspot.noun}`;
}

export function focusList(world) {
  const ids = hotspotsInRoom(world.room).map((h) => `hotspot:${h.id}`);
  for (const item of inventoryItems(world)) ids.push(`item:${item.id}`);
  return ids;
}

export const LOGICAL_W = 1280;
export const LOGICAL_H = 720;
export const INVENTORY_Y = 600;
export const INVENTORY_SLOT_W = 150;

export function hitTestInventory(world, x, y) {
  if (y < INVENTORY_Y || y > LOGICAL_H || x < 0) return null;
  const items = inventoryItems(world);
  const index = Math.floor((x - 24) / INVENTORY_SLOT_W);
  if (index < 0 || index >= items.length) return null;
  return items[index].id;
}

export function cycleFocus(world, direction) {
  const list = focusList(world);
  if (list.length === 0) return null;
  const current = list.indexOf(world.focusId);
  const step = direction < 0 ? -1 : 1;
  const next = current === -1
    ? (step > 0 ? 0 : list.length - 1)
    : (current + step + list.length) % list.length;
  world.focusId = list[next];
  return world.focusId;
}

export function activateFocus(world) {
  if (!world.focusId) return null;
  const [kind, id] = world.focusId.split(':');
  if (kind === 'item') return { type: 'item', id };
  if (kind === 'hotspot') return { type: 'hotspot', id };
  return null;
}

export function clientToLogical(clientX, clientY, rect) {
  const scaleX = rect.width > 0 ? LOGICAL_W / rect.width : 1;
  const scaleY = rect.height > 0 ? LOGICAL_H / rect.height : 1;
  const x = (clientX - rect.left) * scaleX;
  const y = (clientY - rect.top) * scaleY;
  return {
    x: Number.isFinite(x) ? Math.min(LOGICAL_W, Math.max(0, x)) : 0,
    y: Number.isFinite(y) ? Math.min(LOGICAL_H, Math.max(0, y)) : 0,
  };
}

export function walkTargetFor(world, hotspotId, clickX) {
  const hotspot = findHotspot(hotspotId);
  if (hotspot) return hotspot.standX;
  if (Number.isFinite(clickX)) return Math.min(1200, Math.max(80, clickX));
  return world.tamX;
}
