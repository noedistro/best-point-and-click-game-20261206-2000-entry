// Render: the painted night. Three rooms in flat teal and lamp-amber, chunky
// silhouettes, permanent verb plates on every hotspot, and the fixed layout
// bands — scene, sentence line, dialogue panel, inventory strip — so the
// game reads clearly even shrunk to a contact sheet.

import { hotspotsInRoom } from './world.js';
import { inventoryItems, notebookLines } from './inventory.js';
import { currentStepLabel, PUZZLE_STEPS } from './puzzles.js';
import { endingStats } from './dialogue.js';
import { formatClock } from './world.js';

const INK = '#0d1f27';
const TEAL = '#16404e';
const TEAL_DARK = '#0f2c38';
const FOG = '#9fc4bd';
const AMBER = '#ffb347';
const AMBER_DARK = '#c47a1e';
const PAPER = '#f3e9cf';
const PLATE = '#0a1a21';
const FONT = 'bold %spx "Segoe UI", Arial, sans-serif';

function font(ctx, px) {
  ctx.font = FONT.replace('%s', String(px));
}

function rect(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function text(ctx, value, x, y, px, color, align = 'left') {
  font(ctx, px);
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
}

function wrapText(ctx, value, x, y, maxWidth, px, color, lineHeight) {
  font(ctx, px);
  ctx.fillStyle = color;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const words = value.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const trial = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(trial).width > maxWidth && line !== '') {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else {
      line = trial;
    }
  }
  if (line !== '') ctx.fillText(line, x, cy);
  return cy;
}

function drawFogSky(ctx, seed) {
  rect(ctx, 0, 0, 1280, 396, TEAL_DARK);
  rect(ctx, 0, 0, 1280, 120, '#0a222e');
  circle(ctx, 1140, 62, 30, '#e8e2c8');
  circle(ctx, 1152, 56, 26, '#0a222e');
  ctx.fillStyle = 'rgba(159,196,189,0.16)';
  for (let i = 0; i < 5; i += 1) {
    const y = 60 + i * 52 + ((seed * (i + 3)) % 13);
    ctx.beginPath();
    ctx.ellipse(180 + i * 230, y, 190, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawTam(ctx, x, feetY, lit) {
  rect(ctx, x - 26, feetY - 120, 52, 92, '#274b5c');
  rect(ctx, x - 26, feetY - 120, 52, 14, AMBER_DARK);
  circle(ctx, x, feetY - 138, 20, '#e6c39a');
  rect(ctx, x - 24, feetY - 158, 48, 10, '#10181d');
  rect(ctx, x - 24, feetY - 150, 48, 5, '#10181d');
  rect(ctx, x - 22, feetY - 28, 16, 28, '#10181d');
  rect(ctx, x + 6, feetY - 28, 16, 28, '#10181d');
  rect(ctx, x + 34, feetY - 176, 6, 150, '#6b4a26');
  circle(ctx, x + 37, feetY - 186, 13, lit ? AMBER : '#5a6d72');
  rect(ctx, x + 26, feetY - 196, 22, 6, '#10181d');
  if (lit) circle(ctx, x + 37, feetY - 186, 34, 'rgba(255,179,71,0.18)');
}

function drawBrann(ctx, x, feetY, pipeReturned) {
  rect(ctx, x - 38, feetY - 118, 76, 90, '#3d3428');
  circle(ctx, x, feetY - 140, 24, '#d9b48c');
  ctx.fillStyle = '#cfd6d2';
  ctx.beginPath();
  ctx.moveTo(x - 18, feetY - 128);
  ctx.lineTo(x + 18, feetY - 128);
  ctx.lineTo(x + 8, feetY - 84);
  ctx.lineTo(x - 8, feetY - 84);
  ctx.fill();
  rect(ctx, x - 26, feetY - 168, 52, 12, '#10181d');
  rect(ctx, x - 30, feetY - 28, 20, 28, '#10181d');
  rect(ctx, x + 10, feetY - 28, 20, 28, '#10181d');
  if (pipeReturned) {
    rect(ctx, x + 16, feetY - 128, 22, 5, '#6b4a26');
    circle(ctx, x + 42, feetY - 130, 7, '#8a5a2b');
    circle(ctx, x + 48, feetY - 146, 5, 'rgba(220,230,226,0.7)');
  }
}

function drawMiso(ctx, x, y) {
  ctx.fillStyle = '#20262b';
  ctx.beginPath();
  ctx.ellipse(x, y, 44, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  circle(ctx, x + 40, y - 12, 15, '#20262b');
  ctx.beginPath();
  ctx.moveTo(x + 30, y - 22); ctx.lineTo(x + 36, y - 36); ctx.lineTo(x + 44, y - 24); ctx.fill();
  ctx.strokeStyle = '#20262b';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x - 42, y - 4);
  ctx.quadraticCurveTo(x - 66, y - 26, x - 52, y - 44);
  ctx.stroke();
  circle(ctx, x + 46, y - 14, 3, AMBER);
}

function drawLampRoomScene(ctx, world) {
  drawFogSky(ctx, world.seed);
  rect(ctx, 0, 300, 1280, 96, '#12262f');
  rect(ctx, 90, 60, 1100, 240, '#173644');
  rect(ctx, 90, 60, 1100, 18, '#0d222d');
  const f = world.flags;
  // Keeper's shelf with tins and the pencil note.
  rect(ctx, 120, 120, 230, 12, '#6b4a26');
  rect(ctx, 140, 92, 26, 28, AMBER_DARK);
  rect(ctx, 178, 98, 20, 22, '#7d8b8f');
  rect(ctx, 262, 88, 62, 34, PAPER);
  text(ctx, 'knock twice', 293, 105, 15, INK, 'center');
  // Wick drawer.
  rect(ctx, 150, 250, 190, 90, '#274b5c');
  rect(ctx, 162, 262, 166, 34, f.wickFitted ? '#35586a' : '#1d3a49');
  circle(ctx, 245, 279, 7, AMBER);
  text(ctx, f.wickFitted ? 'WICK FITTED' : 'WICK DRAWER', 245, 322, 17, PAPER, 'center');
  // The harbor lamp, the room's focal point.
  const housingY = f.housingRaised ? 96 : 140;
  if (f.lampLit) circle(ctx, 640, 210, 190, 'rgba(255,179,71,0.20)');
  rect(ctx, 612, 300, 56, 40, '#10181d');
  rect(ctx, 560, 250, 160, 54, '#8a5a2b');
  rect(ctx, 584, housingY + 40, 112, 116, f.lampLit ? AMBER : '#41545c');
  rect(ctx, 584, housingY + 40, 112, 116, 'rgba(0,0,0,0)');
  ctx.strokeStyle = '#10181d';
  ctx.lineWidth = 6;
  ctx.strokeRect(584, housingY + 40, 112, 116);
  rect(ctx, 560, housingY, 160, 40, '#8a5a2b');
  rect(ctx, 630, 60, 20, housingY - 56, '#6b4a26');
  if (f.lampLit) circle(ctx, 640, housingY + 98, 26, '#ffe3a3');
  text(ctx, 'HARBOR LAMP', 640, 356, 20, PAPER, 'center');
  // Rope winch.
  circle(ctx, 965, 270, 34, '#8a5a2b');
  circle(ctx, 965, 270, 12, '#10181d');
  rect(ctx, 930, 300, 70, 14, '#10181d');
  if (f.crankHeld) rect(ctx, 992, 244, 8, 30, AMBER_DARK);
  text(ctx, 'WINCH', 965, 340, 17, PAPER, 'center');
  text(ctx, 'VESSKAR HARBOR LAMP', 640, 34, 24, PAPER, 'center');
}

function drawFerryDock(ctx, world) {
  drawFogSky(ctx, world.seed);
  const f = world.flags;
  rect(ctx, 0, 290, 1280, 106, '#0e2a33');
  ctx.fillStyle = 'rgba(159,196,189,0.25)';
  for (let i = 0; i < 6; i += 1) ctx.fillRect(40 + i * 210, 312 + (i % 3) * 22, 120, 5);
  if (f.lampLit) circle(ctx, 1230, 120, 90, 'rgba(255,179,71,0.22)');
  // Notice board.
  rect(ctx, 130, 110, 190, 130, '#6b4a26');
  rect(ctx, 142, 122, 166, 106, PAPER);
  text(ctx, 'NIGHT FERRY', 225, 142, 19, INK, 'center');
  text(ctx, '3 COPPERS', 225, 166, 19, INK, 'center');
  text(ctx, 'NO LAMP,', 225, 192, 17, '#8a2f1d', 'center');
  text(ctx, 'NO CROSSING', 225, 212, 17, '#8a2f1d', 'center');
  // Fish basket.
  rect(ctx, 440, 300, 130, 44, '#8a5a2b');
  if (!f.fishTaken) {
    ctx.fillStyle = '#c9d4d1';
    ctx.beginPath();
    ctx.ellipse(505, 298, 34, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  text(ctx, 'FERRY CAT — TAKE ONE', 505, 368, 15, PAPER, 'center');
  // Ferry bell post.
  rect(ctx, 672, 170, 14, 140, '#6b4a26');
  rect(ctx, 632, 160, 94, 12, '#6b4a26');
  ctx.fillStyle = AMBER;
  ctx.beginPath();
  ctx.moveTo(679, 176); ctx.lineTo(660, 214); ctx.lineTo(698, 214); ctx.fill();
  circle(ctx, 679, 220, 7, AMBER_DARK);
  text(ctx, 'FERRY BELL', 679, 340, 16, PAPER, 'center');
  // The ferry boat.
  ctx.fillStyle = '#274b5c';
  ctx.beginPath();
  ctx.moveTo(760, 300); ctx.lineTo(1180, 300); ctx.lineTo(1130, 344); ctx.lineTo(810, 344); ctx.fill();
  rect(ctx, 900, 252, 90, 48, '#173644');
  rect(ctx, 936, 216, 8, 36, '#6b4a26');
  circle(ctx, 940, 210, 9, f.lampLit ? AMBER : '#5a6d72');
  text(ctx, 'RIVER SORN', 970, 368, 16, FOG, 'center');
  drawBrann(ctx, 900, 300, f.pipeReturned);
  text(ctx, 'VESSKAR NIGHT FERRY', 640, 34, 26, PAPER, 'center');
}

function drawTideMarket(ctx, world) {
  drawFogSky(ctx, world.seed);
  const f = world.flags;
  rect(ctx, 0, 310, 1280, 86, '#12262f');
  // Tide chart board.
  rect(ctx, 130, 110, 170, 130, '#6b4a26');
  rect(ctx, 142, 122, 146, 106, PAPER);
  text(ctx, 'TIDE CHART', 215, 142, 18, INK, 'center');
  text(ctx, 'DAWN 06:10', 215, 168, 18, INK, 'center');
  text(ctx, 'LOW WATER', 215, 194, 16, TEAL, 'center');
  // Chandlery awning.
  ctx.fillStyle = '#8a2f1d';
  ctx.beginPath();
  ctx.moveTo(300, 130); ctx.lineTo(640, 130); ctx.lineTo(600, 84); ctx.lineTo(340, 84); ctx.fill();
  rect(ctx, 330, 130, 280, 170, '#173644');
  text(ctx, 'CHANDLERY', 470, 160, 22, PAPER, 'center');
  text(ctx, 'LAMP OIL 2c', 470, 192, 20, AMBER, 'center');
  text(ctx, 'SPARE OIL — FOR LAMP FOLK', 470, 272, 16, PAPER, 'center');
  if (!f.pipeHeld && !f.pipeReturned) {
    rect(ctx, 340, 96, 26, 6, '#6b4a26');
    circle(ctx, 372, 94, 8, '#8a5a2b');
    circle(ctx, 380, 80, 5, 'rgba(220,230,226,0.7)');
  }
  // Spare oil drum, with or without its cat.
  rect(ctx, 820, 250, 170, 100, '#7d3b1d');
  rect(ctx, 820, 250, 170, 16, '#5e2b14');
  rect(ctx, 820, 292, 170, 10, '#5e2b14');
  text(ctx, 'SPARE OIL', 905, 322, 19, PAPER, 'center');
  if (!f.misoFed) drawMiso(ctx, 905, 240);
  else drawMiso(ctx, 1080, 340);
  text(ctx, 'TIDE MARKET', 640, 34, 26, PAPER, 'center');
}

function drawEnding(ctx, world) {
  const grad = ctx.createLinearGradient(0, 0, 0, 396);
  grad.addColorStop(0, '#3d5a6e');
  grad.addColorStop(0.55, '#c97e4a');
  grad.addColorStop(1, '#f0b269');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, 396);
  circle(ctx, 640, 250, 52, '#ffe3a3');
  rect(ctx, 0, 290, 1280, 106, '#27505f');
  ctx.fillStyle = 'rgba(255,227,163,0.35)';
  for (let i = 0; i < 5; i += 1) ctx.fillRect(560 + (i % 2) * 30, 300 + i * 18, 130, 5);
  circle(ctx, 120, 170, 70, 'rgba(255,179,71,0.25)');
  rect(ctx, 108, 120, 24, 60, AMBER);
  text(ctx, 'HARBOR LAMP LIT', 120, 200, 15, PAPER, 'center');
  ctx.fillStyle = '#173644';
  ctx.beginPath();
  ctx.moveTo(430, 300); ctx.lineTo(860, 300); ctx.lineTo(810, 342); ctx.lineTo(480, 342); ctx.fill();
  drawBrann(ctx, 780, 300, true);
  drawTam(ctx, 560, 300, true);
  rect(ctx, 390, 26, 500, 104, PLATE);
  text(ctx, 'THE END', 640, 56, 36, AMBER, 'center');
  const stats = endingStats(world);
  text(ctx, `1 crossing · lamp lit · dawn 06:10 met`, 640, 88, 20, PAPER, 'center');
  text(ctx, `Steps ${stats.stepsDone}/5 · time ${formatClock(stats.clockSec)} · notebook opened ${stats.notebookOpens}x`, 640, 114, 18, FOG, 'center');
}

function drawHotspotPlates(ctx, world, hoverId) {
  for (const h of hotspotsInRoom(world.room)) {
    const [rx, ry, rw] = h.rect;
    const active = h.id === hoverId || world.focusId === `hotspot:${h.id}`;
    if (h.to) {
      const left = rx === 0;
      ctx.fillStyle = active ? AMBER : 'rgba(255,179,71,0.55)';
      ctx.beginPath();
      if (left) { ctx.moveTo(14, 235); ctx.lineTo(52, 210); ctx.lineTo(52, 260); }
      else { ctx.moveTo(1266, 235); ctx.lineTo(1228, 210); ctx.lineTo(1228, 260); }
      ctx.fill();
      if (active) text(ctx, `Walk to ${h.noun}`, left ? 120 : 1160, 235, 22, AMBER, left ? 'left' : 'right');
      continue;
    }
    const label = `${h.verb} ${h.noun}`;
    font(ctx, 21);
    const w = ctx.measureText(label).width + 22;
    const x = Math.min(1270 - w, Math.max(10, rx + rw / 2 - w / 2));
    const y = Math.max(44, ry - 20);
    ctx.fillStyle = PLATE;
    ctx.beginPath();
    ctx.roundRect(x, y - 17, w, 34, 8);
    ctx.fill();
    if (active) {
      ctx.strokeStyle = AMBER;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    text(ctx, label, x + w / 2, y, 21, active ? AMBER : PAPER, 'center');
  }
}

function drawSentenceLine(ctx, world, view) {
  rect(ctx, 0, 396, 1280, 44, '#08161d');
  text(ctx, view.sentence, 24, 418, 30, AMBER, 'left');
  text(ctx, currentStepLabel(world), 1256, 418, 24, PAPER, 'right');
}

function drawDialoguePanel(ctx, world) {
  rect(ctx, 0, 440, 1280, 144, '#0d2430');
  if (world.notebookOpen) {
    const lines = notebookLines(world);
    lines.forEach((line, i) => text(ctx, line, 32, 462 + i * 17, i === 0 ? 20 : 18, i === 0 ? AMBER : PAPER, 'left'));
    text(ctx, 'Esc closes the notebook', 1256, 462, 18, FOG, 'right');
    return;
  }
  const node = world.dialogue;
  if (node) {
    text(ctx, node.speaker, 32, 462, 22, AMBER, 'left');
    wrapText(ctx, node.line, 32, 490, 1216, 27, PAPER, 30);
    node.options.forEach((option, i) => {
      text(ctx, `${i + 1}. ${option.text}`, 32, 530 + i * 26, 24, '#9fd8c9', 'left');
    });
    return;
  }
  const msg = world.message;
  text(ctx, msg.speaker, 32, 462, 22, AMBER, 'left');
  wrapText(ctx, msg.text, 32, 492, 1216, 27, PAPER, 30);
  const index = PUZZLE_STEPS.findIndex((s) => !s.done(world.flags));
  if (index >= 0) {
    const hints = [
      'Goal: ask Old Brann at the Ferry Dock why the ferry waits.',
      'Goal: find Brann\'s pipe in the Tide Market and return it.',
      'Goal: raise the lamp housing and fit a wick. The drawer knocks twice.',
      'Goal: fill the oil can at the market drum. Mind Miso.',
      'Goal: oil, strike, then ring the ferry bell at the dock.',
    ];
    text(ctx, hints[index], 32, 556, 21, FOG, 'left');
  } else {
    text(ctx, 'Goal complete. Dawn, 06:10, and the river is kind.', 32, 556, 21, FOG, 'left');
  }
}

function drawItemIcon(ctx, id, cx, cy) {
  if (id === 'striker') {
    rect(ctx, cx - 22, cy - 8, 44, 16, '#7d8b8f');
    circle(ctx, cx + 16, cy - 16, 5, AMBER);
  } else if (id === 'notebook') {
    rect(ctx, cx - 20, cy - 26, 40, 52, PAPER);
    rect(ctx, cx - 20, cy - 26, 8, 52, '#8a2f1d');
  } else if (id === 'oilcan') {
    rect(ctx, cx - 16, cy - 20, 32, 42, AMBER_DARK);
    rect(ctx, cx - 6, cy - 30, 12, 10, '#10181d');
  } else if (id === 'pipe') {
    rect(ctx, cx - 24, cy + 2, 36, 7, '#6b4a26');
    circle(ctx, cx + 18, cy, 10, '#8a5a2b');
  } else if (id === 'crank') {
    circle(ctx, cx, cy, 16, '#7d8b8f');
    rect(ctx, cx + 8, cy - 24, 8, 22, AMBER_DARK);
  } else if (id === 'fish') {
    ctx.fillStyle = '#c9d4d1';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 26, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx + 24, cy); ctx.lineTo(cx + 38, cy - 10); ctx.lineTo(cx + 38, cy + 10); ctx.fill();
  }
}

function drawInventoryStrip(ctx, world) {
  rect(ctx, 0, 584, 1280, 136, '#08161d');
  text(ctx, 'INVENTORY', 24, 606, 18, FOG, 'left');
  const items = inventoryItems(world);
  items.forEach((item, i) => {
    const x = 24 + i * 150;
    const selected = world.selectedItem === item.id;
    const focused = world.focusId === `item:${item.id}`;
    ctx.fillStyle = selected ? '#1d3a49' : '#0d2430';
    ctx.beginPath();
    ctx.roundRect(x, selected ? 612 : 620, 138, 88, 10);
    ctx.fill();
    if (selected || focused) {
      ctx.strokeStyle = AMBER;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    drawItemIcon(ctx, item.id, x + 69, (selected ? 612 : 620) + 30);
    text(ctx, item.short, x + 69, (selected ? 612 : 620) + 66, 21, selected ? AMBER : PAPER, 'center');
    if (item.id === 'oilcan') text(ctx, world.flags.oilFull ? 'FULL' : 'EMPTY', x + 69, (selected ? 612 : 620) + 84, 14, FOG, 'center');
  });
  text(ctx, 'Click a thing, then a place. Tab + Enter works too. M mutes.', 1256, 700, 17, FOG, 'right');
}

export function drawLampRoom(ctx, world) {
  drawLampRoomScene(ctx, world);
}

export function drawScene(ctx, world, view) {
  ctx.save();
  if (world.flags.bellRung) {
    drawEnding(ctx, world);
  } else if (world.room === 'lamp') {
    drawLampRoomScene(ctx, world);
    drawTam(ctx, world.tamX, 380, world.flags.lampLit);
  } else if (world.room === 'dock') {
    drawFerryDock(ctx, world);
    drawTam(ctx, world.tamX, 380, world.flags.lampLit);
  } else {
    drawTideMarket(ctx, world);
    drawTam(ctx, world.tamX, 380, world.flags.lampLit);
  }
  if (!world.flags.bellRung) drawHotspotPlates(ctx, world, view.hoverId);
  drawSentenceLine(ctx, world, view);
  drawDialoguePanel(ctx, world);
  drawInventoryStrip(ctx, world);
  if (world.flags.bellRung) {
    text(ctx, 'Play again — click anywhere', 1256, 556, 22, AMBER, 'right');
  }
  ctx.restore();
}
