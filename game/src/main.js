// Main: boot the game, wire pointer and keyboard to the verb system, keep
// Tam walking briskly, and persist progress in a corruption-proof save.
// An NPC hotspot opens its dialogue only with empty hands; with an item
// selected the click always uses the item, so the notebook reaches Sella
// and the chit reaches Brann exactly as the sentence line promises.

import { createWorldState, restoreWorld, snapshotWorld, resetWorldState, findHotspot } from './world.js';
import { applyPuzzleUse } from './puzzles.js';
import { brannDialogueFor, sellaDialogueFor, misoDialogueFor, chooseDialogueOption, closeDialogue } from './dialogue.js';
import { examineItem } from './inventory.js';
import { drawScene, optionCenterY, OPTION_HIT_HALF } from './render.js';
import { hitTestHotspot, hitTestInventory, verbSentenceFor, cycleFocus, activateFocus, clientToLogical, walkTargetFor } from './input.js';
import { playSoundFor, setMuted, isMuted } from './sound.js';
import { stageShot } from './shots.js';

const SAVE_KEY = 'vesskar-night-ferry-save';
const WALK_SPEED = 900;

export function bootGame(canvas, statusEl) {
  const params = new URLSearchParams(globalThis.location?.search ?? '');
  const shotName = params.get('shot');
  const seed = Number(params.get('seed') ?? '1');
  let world;
  if (shotName) {
    world = stageShot(shotName, seed);
  } else {
    let saved = null;
    try {
      saved = globalThis.localStorage?.getItem(SAVE_KEY) ?? null;
    } catch {
      saved = null;
    }
    world = restoreWorld(saved);
  }
  const ctx = canvas.getContext('2d');
  const view = { hoverId: null, sentence: 'Walk to ...' };
  let lastTick = null;
  let clockCarry = 0;

  function persist() {
    if (shotName) return;
    try {
      globalThis.localStorage?.setItem(SAVE_KEY, snapshotWorld(world));
    } catch {
      // A full or blocked store never stops the game.
    }
  }

  function announce() {
    if (statusEl) statusEl.textContent = `${world.message.speaker}: ${world.message.text}`;
  }

  function refreshSentence() {
    if (world.flags.bellRung) {
      view.sentence = 'Dawn crossing — click anywhere to play again';
      return;
    }
    const target = view.hoverId ?? (world.focusId?.startsWith('hotspot:') ? world.focusId.slice(8) : null);
    view.sentence = verbSentenceFor(world, target, world.selectedItem);
  }

  function useHotspot(hotspotId) {
    const hotspot = findHotspot(hotspotId);
    if (!hotspot) return;
    world.tamTargetX = walkTargetFor(world, hotspotId, world.tamX);
    if (world.selectedItem === null) {
      if (hotspot.id === 'brann') { brannDialogueFor(world); announce(); persist(); return; }
      if (hotspot.id === 'sella') { sellaDialogueFor(world); announce(); persist(); return; }
      if (hotspot.id === 'miso') { misoDialogueFor(world); announce(); persist(); return; }
    }
    const result = applyPuzzleUse(world, hotspotId, world.selectedItem);
    if (result.sound) playSoundFor(result.sound);
    if (hotspot.to) world.tamTargetX = world.tamX;
    world.selectedItem = null;
    announce();
    persist();
  }

  function useItem(itemId) {
    if (world.selectedItem === itemId) {
      world.message = { speaker: 'TAM', text: examineItem(world, itemId) };
      world.selectedItem = null;
      if (itemId === 'notebook') {
        world.notebookOpen = true;
        world.notebookOpens += 1;
      }
      announce();
      persist();
      return;
    }
    world.selectedItem = itemId;
    playSoundFor('click');
  }

  function chooseAndAnnounce(index) {
    const result = chooseDialogueOption(world, index);
    if (result?.sound) playSoundFor(result.sound);
    announce();
    persist();
  }

  function handlePoint(x, y, instant) {
    if (world.flags.bellRung) {
      resetWorldState(world);
      try {
        globalThis.localStorage?.removeItem(SAVE_KEY);
      } catch {
        // Nothing to clear.
      }
      announce();
      return;
    }
    if (world.dialogue) {
      const options = world.dialogue.options;
      for (let i = 0; i < options.length; i += 1) {
        const oy = optionCenterY(i);
        if (y > oy - OPTION_HIT_HALF && y < oy + OPTION_HIT_HALF && x > 24 && x < 800) {
          chooseAndAnnounce(i);
          return;
        }
      }
      closeDialogue(world);
      return;
    }
    const itemId = hitTestInventory(world, x, y);
    if (itemId) {
      useItem(itemId);
      return;
    }
    const hotspot = hitTestHotspot(world, x, y);
    if (hotspot) {
      if (instant) world.tamX = hotspot.standX;
      useHotspot(hotspot.id);
      return;
    }
    if (y < 400) {
      world.tamTargetX = walkTargetFor(world, null, x);
      if (instant) world.tamX = world.tamTargetX;
    }
  }

  canvas.addEventListener('pointermove', (event) => {
    const p = clientToLogical(event.clientX, event.clientY, canvas.getBoundingClientRect());
    const hotspot = hitTestHotspot(world, p.x, p.y);
    view.hoverId = hotspot ? hotspot.id : null;
    refreshSentence();
  });

  canvas.addEventListener('pointerdown', (event) => {
    const p = clientToLogical(event.clientX, event.clientY, canvas.getBoundingClientRect());
    handlePoint(p.x, p.y, event.detail > 1);
    refreshSentence();
  });

  globalThis.addEventListener?.('keydown', (event) => {
    if (event.key === 'Tab') {
      event.preventDefault();
      cycleFocus(world, event.shiftKey ? -1 : 1);
      refreshSentence();
    } else if (event.key === 'Enter' || event.key === ' ') {
      const act = activateFocus(world);
      if (act?.type === 'hotspot') useHotspot(act.id);
      else if (act?.type === 'item') useItem(act.id);
      refreshSentence();
    } else if (event.key === 'Escape') {
      closeDialogue(world);
      world.notebookOpen = false;
      world.selectedItem = null;
    } else if (event.key >= '1' && event.key <= '3') {
      if (world.dialogue) chooseAndAnnounce(Number(event.key) - 1);
    } else if (event.key === 'm' || event.key === 'M') {
      setMuted(!isMuted());
    }
  });

  function frame(now) {
    if (lastTick === null) lastTick = now;
    const dt = Math.min(0.05, (now - lastTick) / 1000);
    lastTick = now;
    if (!shotName && !world.flags.bellRung) {
      clockCarry += dt;
      if (clockCarry >= 1) {
        world.clockSec += Math.floor(clockCarry);
        clockCarry %= 1;
      }
    }
    const dx = world.tamTargetX - world.tamX;
    if (Math.abs(dx) > 2) {
      world.tamX += Math.sign(dx) * Math.min(Math.abs(dx), WALK_SPEED * dt);
    } else {
      world.tamX = world.tamTargetX;
    }
    ctx.setTransform(canvas.width / 1280, 0, 0, canvas.height / 720, 0, 0);
    drawScene(ctx, world, view);
    globalThis.requestAnimationFrame?.(frame);
  }

  function resize() {
    canvas.width = 1280;
    canvas.height = 720;
  }

  resize();
  refreshSentence();
  announce();
  globalThis.requestAnimationFrame?.(frame);
  return { world, view };
}

if (typeof document !== 'undefined') {
  const canvas = document.getElementById('game');
  const status = document.getElementById('status');
  if (canvas) bootGame(canvas, status);
}
