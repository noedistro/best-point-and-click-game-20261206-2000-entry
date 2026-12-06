// Shots: the four staged scenes behind ?shot=cover|lamp|market|ending.
// Each one plays the real puzzle rules forward from a fresh world, so the
// frame is a moment the game itself can reach — never a painted fake.

import { createWorldState, moveToRoom } from './world.js';
import { applyPuzzleUse } from './puzzles.js';
import { brannDialogueFor, endingVerdict } from './dialogue.js';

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

function fetchTheOil(world) {
  moveToRoom(world, 'dock');
  applyPuzzleUse(world, 'fish');
  moveToRoom(world, 'market');
  applyPuzzleUse(world, 'miso', 'fish');
  applyPuzzleUse(world, 'drum', 'oilcan');
}

export function stageShot(name, seed = 1) {
  const world = createWorldState();
  world.seed = Number.isFinite(seed) ? Math.floor(seed) : 1;
  if (name === 'cover') {
    askBrannAndReturnPipe(world);
    world.tamX = 360;
    world.tamTargetX = 360;
    world.focusId = 'hotspot:brann';
    brannDialogueFor(world);
    world.clockSec = 185;
    return world;
  }
  if (name === 'lamp') {
    askBrannAndReturnPipe(world);
    raiseLampAndFitWick(world);
    fetchTheOil(world);
    moveToRoom(world, 'lamp');
    world.selectedItem = 'oilcan';
    world.focusId = 'hotspot:lamp';
    world.tamX = 470;
    world.tamTargetX = 470;
    world.message = { speaker: 'TAM', text: 'Oil first. A dry wick only smokes.' };
    world.clockSec = 420;
    return world;
  }
  if (name === 'market') {
    askBrannAndReturnPipe(world);
    moveToRoom(world, 'dock');
    applyPuzzleUse(world, 'fish');
    moveToRoom(world, 'market');
    applyPuzzleUse(world, 'miso', 'fish');
    world.selectedItem = 'oilcan';
    world.focusId = 'hotspot:drum';
    world.tamX = 905;
    world.tamTargetX = 905;
    world.clockSec = 340;
    return world;
  }
  if (name === 'ending') {
    askBrannAndReturnPipe(world);
    raiseLampAndFitWick(world);
    fetchTheOil(world);
    moveToRoom(world, 'lamp');
    applyPuzzleUse(world, 'lamp', 'oilcan');
    applyPuzzleUse(world, 'lamp', 'striker');
    moveToRoom(world, 'dock');
    applyPuzzleUse(world, 'bell');
    world.message = { speaker: 'BRANN', text: endingVerdict(world) };
    world.notebookOpens = 2;
    world.clockSec = 754;
    return world;
  }
  return world;
}
