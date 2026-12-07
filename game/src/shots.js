// Shots: the four staged scenes behind ?shot=cover|store|lamp|ending.
// Each one plays the real puzzle rules forward from a fresh world — the
// same applyPuzzleUse, dialogue and room moves a player makes, room
// guard and lamp-witness included. The clock advances beat by beat so
// every ledger stamp lands on its own honest minute.

import { createWorldState, moveToRoom } from './world.js';
import { applyPuzzleUse } from './puzzles.js';
import { brannDialogueFor, sellaDialogueFor, chooseDialogueOption, endingVerdict } from './dialogue.js';

export function stageShot(name, seed = 1) {
  const world = createWorldState();
  world.seed = Number.isFinite(seed) ? Math.floor(seed) : 1;
  if (name === 'cover') {
    playCoverStory(world);
    world.tamX = 360;
    world.tamTargetX = 360;
    world.focusId = 'hotspot:brann';
    world.selectedItem = null;
    return world;
  }
  if (name === 'store') {
    world.clockSec = 360;
    askBrannAndReturnPipe(world);
    raiseLampAndFitWick(world);
    world.clockSec = 410;
    earnOilHonest(world);
    world.clockSec = 430;
    moveToRoom(world, 'dock');
    applyPuzzleUse(world, 'fish');
    moveToRoom(world, 'store');
    applyPuzzleUse(world, 'miso', 'fish');
    sellaDialogueFor(world);
    world.tamX = 780;
    world.tamTargetX = 780;
    world.focusId = 'hotspot:drum';
    world.selectedItem = 'oilcan';
    return world;
  }
  if (name === 'lamp') {
    world.clockSec = 380;
    askBrannAndReturnPipe(world);
    raiseLampAndFitWick(world);
    applyPuzzleUse(world, 'lamp-glass');
    world.clockSec = 460;
    earnOilHonest(world);
    world.clockSec = 520;
    fetchTheOil(world);
    moveToRoom(world, 'lamp');
    world.memoryToast = null;
    world.toastUntilSec = 0;
    world.selectedItem = 'oilcan';
    world.focusId = 'hotspot:lamp';
    world.tamX = 460;
    world.tamTargetX = 460;
    world.message = { speaker: 'TAM', text: 'Oil first. A dry wick only smokes.' };
    return world;
  }
  if (name === 'ending') {
    playCoverStory(world);
    world.clockSec = 700;
    moveToRoom(world, 'dock');
    applyPuzzleUse(world, 'brann', 'chit');
    world.clockSec = 760;
    applyPuzzleUse(world, 'bell');
    world.memoryToast = null;
    world.toastUntilSec = 0;
    world.message = { speaker: 'BRANN', text: endingVerdict(world) };
    world.notebookOpens = 2;
    return world;
  }
  return world;
}

function playCoverStory(world) {
  world.clockSec = 340;
  moveToRoom(world, 'dock');
  applyPuzzleUse(world, 'brann');
  moveToRoom(world, 'market');
  applyPuzzleUse(world, 'chart');
  applyPuzzleUse(world, 'pipe');
  moveToRoom(world, 'store');
  sellaDialogueFor(world);
  chooseAct(world, 'sella-bluff');
  world.clockSec = 390;
  moveToRoom(world, 'dock');
  applyPuzzleUse(world, 'brann', 'pipe');
  world.clockSec = 430;
  applyPuzzleUse(world, 'ferry-rope', 'crank');
  world.clockSec = 450;
  raiseLampAndFitWick(world);
  applyPuzzleUse(world, 'lamp-glass');
  world.clockSec = 480;
  moveToRoom(world, 'dock');
  brannDialogueFor(world);
  chooseAct(world, 'vouch');
  world.clockSec = 530;
  earnOilHonest(world);
  world.clockSec = 570;
  fetchTheOil(world);
  world.clockSec = 620;
  lightTheLamp(world);
  world.clockSec = 640;
  moveToRoom(world, 'dock');
  brannDialogueFor(world);
}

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

function lightTheLamp(world) {
  moveToRoom(world, 'lamp');
  applyPuzzleUse(world, 'lamp', 'oilcan');
  applyPuzzleUse(world, 'lamp', 'striker');
}
