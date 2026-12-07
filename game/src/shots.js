// Shots: the four staged scenes behind ?shot=cover|store|lamp|ending.
// Each one plays the real puzzle rules forward from a fresh world — the
// same applyPuzzleUse, dialogue and room moves a player makes, room
// guard included — so every frame is a moment the game itself can reach.

import { createWorldState, moveToRoom } from './world.js';
import { applyPuzzleUse } from './puzzles.js';
import { brannDialogueFor, sellaDialogueFor, chooseDialogueOption, endingVerdict } from './dialogue.js';

function chooseAct(world, act) {
  const index = world.dialogue.options.findIndex((option) => option.act === act);
  if (index >= 0) chooseDialogueOption(world, index);
}

function askBrannAndReturnPipe(world) {
  moveToRoom(world, 'dock');
  applyPuzzleUse(world, 'brann');
  moveToRoom(world, 'market');
  applyPuzzleUse(world, 'pipe');
  moveToRoom(world, 'dock');
  applyPuzzleUse(world, 'brann', 'pipe');
}

function raiseLampAndFitWick(world) {
  moveToRoom(world, 'lamp');
  applyPuzzleUse(world, 'winch', 'crank');
  applyPuzzleUse(world, 'drawer');
}

function earnOilHonest(world) {
  moveToRoom(world, 'store');
  sellaDialogueFor(world);
  chooseAct(world, 'sella-honest');
}

function fetchTheOil(world) {
  moveToRoom(world, 'dock');
  applyPuzzleUse(world, 'fish');
  moveToRoom(world, 'store');
  applyPuzzleUse(world, 'miso', 'fish');
  applyPuzzleUse(world, 'drum', 'oilcan');
}

export function stageShot(name, seed = 1) {
  const world = createWorldState();
  world.seed = Number.isFinite(seed) ? Math.floor(seed) : 1;
  if (name === 'cover') {
    world.clockSec = 185;
    moveToRoom(world, 'dock');
    applyPuzzleUse(world, 'brann');
    moveToRoom(world, 'market');
    applyPuzzleUse(world, 'chart');
    applyPuzzleUse(world, 'pipe');
    moveToRoom(world, 'store');
    sellaDialogueFor(world);
    chooseAct(world, 'sella-bluff');
    moveToRoom(world, 'dock');
    applyPuzzleUse(world, 'brann', 'pipe');
    raiseLampAndFitWick(world);
    moveToRoom(world, 'dock');
    brannDialogueFor(world);
    world.tamX = 360;
    world.tamTargetX = 360;
    world.focusId = 'hotspot:brann';
    world.selectedItem = null;
    return world;
  }
  if (name === 'store') {
    world.clockSec = 340;
    askBrannAndReturnPipe(world);
    raiseLampAndFitWick(world);
    earnOilHonest(world);
    moveToRoom(world, 'dock');
    applyPuzzleUse(world, 'fish');
    moveToRoom(world, 'store');
    applyPuzzleUse(world, 'miso', 'fish');
    sellaDialogueFor(world);
    world.tamX = 740;
    world.tamTargetX = 740;
    world.focusId = 'hotspot:drum';
    world.selectedItem = 'oilcan';
    return world;
  }
  if (name === 'lamp') {
    world.clockSec = 420;
    askBrannAndReturnPipe(world);
    raiseLampAndFitWick(world);
    earnOilHonest(world);
    fetchTheOil(world);
    moveToRoom(world, 'lamp');
    world.memoryToast = null;
    world.toastUntilSec = 0;
    world.selectedItem = 'oilcan';
    world.focusId = 'hotspot:lamp';
    world.tamX = 470;
    world.tamTargetX = 470;
    world.message = { speaker: 'TAM', text: 'Oil first. A dry wick only smokes.' };
    return world;
  }
  if (name === 'ending') {
    world.clockSec = 754;
    askBrannAndReturnPipe(world);
    raiseLampAndFitWick(world);
    earnOilHonest(world);
    moveToRoom(world, 'dock');
    applyPuzzleUse(world, 'brann', 'chit');
    fetchTheOil(world);
    moveToRoom(world, 'lamp');
    applyPuzzleUse(world, 'lamp', 'oilcan');
    applyPuzzleUse(world, 'lamp', 'striker');
    moveToRoom(world, 'dock');
    applyPuzzleUse(world, 'bell');
    world.memoryToast = null;
    world.toastUntilSec = 0;
    world.message = { speaker: 'BRANN', text: endingVerdict(world) };
    world.notebookOpens = 2;
    return world;
  }
  return world;
}
