// Render: the painted night. Four rooms in flat teal and lamp-amber with
// layered foregrounds, big readable silhouettes, permanent verb plates,
// and the fixed layout bands — scene, sentence line, dialogue panel with
// the two-column memory ledger, inventory strip — so the game reads
// clearly even shrunk to a contact sheet.

import { hotspotsInRoom, formatClock } from './world.js';
import { inventoryItems, notebookLines } from './inventory.js';
import { currentStepLabel, stepHint } from './puzzles.js';
import { endingStats, endingVerdict } from './dialogue.js';
import { brannLedgerLines, sellaLedgerLines, memoryToastText, endingVariant } from './memory.js';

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
  } else if (world.room === 'store') {
    drawChandlerStore(ctx, world);
    drawTam(ctx, world.tamX, 380, world.flags.lampLit);
  } else {
    drawTideMarket(ctx, world);
    drawTam(ctx, world.tamX, 380, world.flags.lampLit);
  }
  if (!world.flags.bellRung) drawHotspotPlates(ctx, world, view.hoverId);
  drawMemoryToast(ctx, world);
  drawSentenceLine(ctx, world, view);
  drawDialoguePanel(ctx, world);
  drawInventoryStrip(ctx, world);
  ctx.restore();
}

export function drawLampRoom(ctx, world) {
  drawLampRoomScene(ctx, world);
}

export function drawChandlerStore(ctx, world) {
  const f = world.flags;
  rect(ctx, 0, 0, 1280, 396, '#3d2c1e');
  rect(ctx, 0, 300, 1280, 96, '#2c1f16');
  // Back shelves of oil tins, two levels deep.
  for (const shelfY of [96, 156]) {
    rect(ctx, 120, shelfY + 30, 900, 10, '#241a14');
    for (let i = 0; i < 12; i += 1) {
      const x = 140 + i * 74;
      rect(ctx, x, shelfY, 30, 30, i % 3 === 0 ? AMBER_DARK : '#7d8b8f');
      rect(ctx, x, shelfY, 30, 7, '#241a14');
    }
  }
  // The street door, cold teal glass against the warm room.
  rect(ctx, 60, 120, 110, 210, '#241a14');
  rect(ctx, 80, 140, 70, 80, TEAL);
  rect(ctx, 80, 176, 70, 5, '#241a14');
  circle(ctx, 152, 240, 6, AMBER);
  // Hanging lamp and its cone of light over the counter.
  rect(ctx, 637, 0, 6, 70, '#10181d');
  ctx.fillStyle = 'rgba(255,179,71,0.10)';
  ctx.beginPath();
  ctx.moveTo(640, 92); ctx.lineTo(430, 320); ctx.lineTo(850, 320); ctx.fill();
  circle(ctx, 640, 84, 34, 'rgba(255,179,71,0.20)');
  circle(ctx, 640, 84, 16, AMBER);
  // Sella behind the counter, then the counter, then her open ledger.
  drawSella(ctx, 495, 380, 'book');
  rect(ctx, 360, 250, 560, 70, '#5e3d22');
  rect(ctx, 350, 242, 580, 12, '#7d5230');
  rect(ctx, 360, 320, 560, 16, '#4a3220');
  rect(ctx, 630, 230, 120, 52, PAPER);
  rect(ctx, 686, 230, 4, 52, '#8a2f1d');
  circle(ctx, 716, 266, 10, AMBER_DARK);
  text(ctx, 'OIL LEDGER', 690, 252, 17, INK, 'center');
  // The spare oil drum and its cat.
  rect(ctx, 820, 250, 170, 100, '#7d3b1d');
  rect(ctx, 820, 250, 170, 16, '#5e2b14');
  rect(ctx, 820, 292, 170, 10, '#5e2b14');
  text(ctx, 'SPARE OIL', 905, 316, 19, PAPER, 'center');
  text(ctx, 'FOR LAMP FOLK', 905, 338, 17, PAPER, 'center');
  if (!f.misoFed) drawMiso(ctx, 905, 240);
  else drawMiso(ctx, 1080, 340);
  // Dark side shelves frame the warm room.
  rect(ctx, 0, 0, 46, 396, '#1d130c');
  rect(ctx, 1234, 0, 46, 396, '#1d130c');
  rect(ctx, 10, 120, 26, 34, '#4a3220');
  rect(ctx, 1244, 120, 26, 34, '#4a3220');
  rect(ctx, 10, 210, 26, 34, '#4a3220');
  rect(ctx, 1244, 210, 26, 34, '#4a3220');
  text(ctx, "CHANDLER'S STORE — SELLA ROOK", 640, 34, 24, PAPER, 'center');
}

export function drawMemoryLedger(ctx, world) {
  rect(ctx, 800, 440, 2, 144, AMBER_DARK);
  text(ctx, 'MEMORY LEDGER', 824, 460, 21, AMBER, 'left');
  text(ctx, 'BRANN REMEMBERS', 824, 486, 21, PAPER, 'left');
  text(ctx, 'SELLA REMEMBERS', 1056, 486, 21, PAPER, 'left');
  const columns = [
    { x: 824, lines: brannLedgerLines(world) },
    { x: 1056, lines: sellaLedgerLines(world) },
  ];
  for (const column of columns) {
    column.lines.forEach((line, i) => {
      const y = 510 + i * 24;
      const markColor = line.mark === '✓' ? AMBER : line.mark === '✗' ? '#e08a6d' : FOG;
      text(ctx, line.mark, column.x, y, 20, markColor, 'left');
      text(ctx, line.text, column.x + 26, y, 20, PAPER, 'left');
    });
  }
}

export function drawMemoryToast(ctx, world) {
  const toast = memoryToastText(world);
  if (!toast) return;
  const px = toast.length > 42 ? 20 : 22;
  font(ctx, px);
  const w = ctx.measureText(toast).width + 36;
  const x = Math.max(24, Math.min(780 - w, 480 - w / 2));
  rect(ctx, x, 350, w, 38, PLATE);
  ctx.strokeStyle = AMBER;
  ctx.lineWidth = 2;
  ctx.strokeRect(x, 350, w, 38);
  text(ctx, toast, x + w / 2, 369, px, AMBER, 'center');
}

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

function drawTam(ctx, x, feetY, lit, pose = 'stand') {
  const seated = pose === 'seated';
  const drop = seated ? 30 : 0;
  if (seated) {
    rect(ctx, x - 30, feetY - 18, 64, 14, '#10181d');
  } else {
    rect(ctx, x - 26, feetY - 30, 20, 30, '#10181d');
    rect(ctx, x + 6, feetY - 30, 20, 30, '#10181d');
  }
  rect(ctx, x - 34, feetY - 148 + drop, 68, 118 - drop, '#274b5c');
  rect(ctx, x - 34, feetY - 148 + drop, 68, 14, AMBER_DARK);
  ctx.fillStyle = AMBER;
  ctx.beginPath();
  ctx.moveTo(x - 20, feetY - 146 + drop);
  ctx.lineTo(x + 20, feetY - 146 + drop);
  ctx.lineTo(x, feetY - 118 + drop);
  ctx.fill();
  circle(ctx, x, feetY - 168 + drop, 26, '#e6c39a');
  rect(ctx, x - 22, feetY - 214 + drop, 44, 16, '#10181d');
  rect(ctx, x - 31, feetY - 200 + drop, 62, 8, '#10181d');
  if (pose === 'tiller') {
    ctx.strokeStyle = '#274b5c';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(x + 20, feetY - 120);
    ctx.lineTo(x + 52, feetY - 86);
    ctx.stroke();
  }
  const staffTop = pose === 'tiller' ? feetY - 205 : feetY - 190;
  ctx.strokeStyle = '#6b4a26';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x + 30, feetY - 40);
  ctx.lineTo(x + 58, staffTop);
  ctx.stroke();
  if (lit) circle(ctx, x + 58, staffTop - 6, 40, 'rgba(255,179,71,0.18)');
  circle(ctx, x + 58, staffTop - 6, 17, lit ? AMBER : '#5a6d72');
  rect(ctx, x + 46, staffTop - 26, 24, 6, '#10181d');
}

function drawBrann(ctx, x, feetY, pipeReturned, smokeDense = false) {
  rect(ctx, x - 40, feetY - 30, 26, 30, '#10181d');
  rect(ctx, x + 14, feetY - 30, 26, 30, '#10181d');
  ctx.fillStyle = '#3d3428';
  ctx.beginPath();
  ctx.moveTo(x - 52, feetY - 30);
  ctx.lineTo(x + 52, feetY - 30);
  ctx.lineTo(x + 44, feetY - 150);
  ctx.lineTo(x - 44, feetY - 150);
  ctx.fill();
  circle(ctx, x, feetY - 176, 30, '#d9b48c');
  ctx.fillStyle = '#cfd6d2';
  ctx.beginPath();
  ctx.moveTo(x - 24, feetY - 164);
  ctx.lineTo(x + 24, feetY - 164);
  ctx.lineTo(x + 10, feetY - 96);
  ctx.lineTo(x - 10, feetY - 96);
  ctx.fill();
  rect(ctx, x - 26, feetY - 232, 52, 14, '#10181d');
  rect(ctx, x - 34, feetY - 220, 68, 10, '#10181d');
  if (pipeReturned) {
    rect(ctx, x + 20, feetY - 166, 26, 6, '#6b4a26');
    circle(ctx, x + 50, feetY - 168, 9, '#8a5a2b');
    circle(ctx, x + 56, feetY - 186, 6, 'rgba(220,230,226,0.7)');
    circle(ctx, x + 62, feetY - 202, 8, 'rgba(220,230,226,0.6)');
    if (smokeDense) {
      circle(ctx, x + 70, feetY - 218, 10, 'rgba(220,230,226,0.8)');
      circle(ctx, x + 80, feetY - 236, 12, 'rgba(220,230,226,0.7)');
    }
  }
}

function drawSella(ctx, x, feetY, prop = 'book') {
  ctx.fillStyle = '#2c2320';
  ctx.beginPath();
  ctx.moveTo(x - 38, feetY);
  ctx.lineTo(x + 38, feetY);
  ctx.lineTo(x + 26, feetY - 110);
  ctx.lineTo(x - 26, feetY - 110);
  ctx.fill();
  rect(ctx, x - 30, feetY - 170, 60, 70, '#4a3226');
  ctx.fillStyle = '#8a2f1d';
  ctx.beginPath();
  ctx.moveTo(x - 34, feetY - 168);
  ctx.lineTo(x + 34, feetY - 168);
  ctx.lineTo(x, feetY - 116);
  ctx.fill();
  circle(ctx, x, feetY - 192, 24, '#e0b48f');
  circle(ctx, x, feetY - 220, 12, '#241a14');
  if (prop === 'lantern') {
    ctx.strokeStyle = '#4a3226';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(x + 24, feetY - 140);
    ctx.lineTo(x + 44, feetY - 120);
    ctx.stroke();
    circle(ctx, x + 48, feetY - 116, 36, 'rgba(255,179,71,0.20)');
    circle(ctx, x + 48, feetY - 116, 16, AMBER);
    rect(ctx, x + 38, feetY - 136, 20, 6, '#10181d');
  } else {
    rect(ctx, x - 42, feetY - 168, 42, 56, PAPER);
    rect(ctx, x - 42, feetY - 168, 7, 56, '#8a2f1d');
    circle(ctx, x - 16, feetY - 128, 8, AMBER_DARK);
    rect(ctx, x - 32, feetY - 160, 24, 3, INK);
    rect(ctx, x - 32, feetY - 152, 24, 3, INK);
  }
}

function drawMiso(ctx, x, y) {
  ctx.fillStyle = '#20262b';
  ctx.beginPath();
  ctx.ellipse(x, y, 30, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  circle(ctx, x + 34, y - 12, 20, '#20262b');
  ctx.beginPath();
  ctx.moveTo(x + 22, y - 24); ctx.lineTo(x + 28, y - 40); ctx.lineTo(x + 38, y - 26); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 40, y - 26); ctx.lineTo(x + 48, y - 40); ctx.lineTo(x + 52, y - 24); ctx.fill();
  ctx.strokeStyle = '#20262b';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(x - 28, y - 4);
  ctx.quadraticCurveTo(x - 56, y - 28, x - 40, y - 50);
  ctx.stroke();
  circle(ctx, x + 42, y - 14, 3.5, AMBER);
}

function drawLampRoomScene(ctx, world) {
  drawFogSky(ctx, world.seed);
  const f = world.flags;
  rect(ctx, 90, 60, 1100, 240, '#173644');
  rect(ctx, 90, 60, 1100, 18, '#0d222d');
  rect(ctx, 0, 300, 1280, 96, '#0d1e28');
  // A slanted shaft of moonlight from the high window.
  ctx.fillStyle = 'rgba(159,196,189,0.10)';
  ctx.beginPath();
  ctx.moveTo(110, 60); ctx.lineTo(310, 60); ctx.lineTo(530, 300); ctx.lineTo(270, 300); ctx.fill();
  rect(ctx, 120, 66, 90, 60, TEAL_DARK);
  rect(ctx, 160, 66, 5, 60, '#0d222d');
  // Keeper's shelf with tins and the pencil note.
  rect(ctx, 120, 120, 230, 12, '#6b4a26');
  rect(ctx, 140, 92, 26, 28, AMBER_DARK);
  rect(ctx, 178, 98, 20, 22, '#7d8b8f');
  rect(ctx, 262, 88, 62, 34, PAPER);
  text(ctx, 'KNOCK TWICE', 293, 105, 17, INK, 'center');
  // Wick drawer.
  rect(ctx, 150, 250, 190, 90, '#274b5c');
  rect(ctx, 162, 262, 166, 34, f.wickFitted ? '#35586a' : '#1d3a49');
  circle(ctx, 245, 279, 7, AMBER);
  text(ctx, f.wickFitted ? 'WICK FITTED' : 'WICK DRAWER', 245, 322, 17, PAPER, 'center');
  // The harbor lamp, the room's focal point, in its pool of amber.
  const housingY = f.housingRaised ? 96 : 140;
  if (f.lampLit) {
    circle(ctx, 640, 210, 190, 'rgba(255,179,71,0.12)');
    circle(ctx, 640, 210, 120, 'rgba(255,179,71,0.16)');
    circle(ctx, 640, 210, 60, 'rgba(255,179,71,0.22)');
  }
  rect(ctx, 612, 300, 56, 40, '#10181d');
  rect(ctx, 560, 250, 160, 54, '#8a5a2b');
  rect(ctx, 584, housingY + 40, 112, 116, f.lampLit ? AMBER : '#41545c');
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
  // Hanging chains darken both foreground edges.
  ctx.strokeStyle = '#08161d';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(44, 0); ctx.lineTo(44, 280); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(1236, 0); ctx.lineTo(1236, 280); ctx.stroke();
  circle(ctx, 44, 292, 10, '#08161d');
  circle(ctx, 1236, 292, 10, '#08161d');
  text(ctx, 'VESSKAR HARBOR LAMP', 640, 34, 24, PAPER, 'center');
}

function drawFerryDock(ctx, world) {
  drawFogSky(ctx, world.seed);
  const f = world.flags;
  // The far cliff with five lit cottage windows.
  ctx.fillStyle = '#14333f';
  ctx.beginPath();
  ctx.moveTo(0, 170); ctx.lineTo(300, 120); ctx.lineTo(620, 150); ctx.lineTo(980, 110); ctx.lineTo(1280, 140); ctx.lineTo(1280, 290); ctx.lineTo(0, 290); ctx.fill();
  for (const wx of [180, 420, 700, 900, 1120]) rect(ctx, wx, 200, 14, 18, AMBER);
  rect(ctx, 0, 290, 1280, 106, '#0e2a33');
  ctx.fillStyle = 'rgba(159,196,189,0.25)';
  for (let i = 0; i < 6; i += 1) ctx.fillRect(40 + i * 210, 312 + (i % 3) * 22, 120, 5);
  if (f.lampLit) {
    circle(ctx, 1230, 120, 90, 'rgba(255,179,71,0.22)');
    ctx.fillStyle = 'rgba(255,179,71,0.30)';
    for (let i = 0; i < 4; i += 1) ctx.fillRect(1020 + i * 18, 300 + i * 20, 90, 5);
  }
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
  text(ctx, 'FERRY CAT — TAKE ONE', 505, 368, 17, PAPER, 'center');
  // Ferry bell post.
  rect(ctx, 672, 170, 14, 140, '#6b4a26');
  rect(ctx, 632, 160, 94, 12, '#6b4a26');
  ctx.fillStyle = AMBER;
  ctx.beginPath();
  ctx.moveTo(679, 176); ctx.lineTo(660, 214); ctx.lineTo(698, 214); ctx.fill();
  circle(ctx, 679, 220, 7, AMBER_DARK);
  text(ctx, 'FERRY BELL', 679, 340, 17, PAPER, 'center');
  // The ferry boat and its ferryman.
  ctx.fillStyle = '#274b5c';
  ctx.beginPath();
  ctx.moveTo(760, 300); ctx.lineTo(1180, 300); ctx.lineTo(1130, 344); ctx.lineTo(810, 344); ctx.fill();
  rect(ctx, 900, 252, 90, 48, '#173644');
  rect(ctx, 936, 216, 8, 36, '#6b4a26');
  circle(ctx, 940, 210, 9, f.lampLit ? AMBER : '#5a6d72');
  text(ctx, 'RIVER SORN', 970, 368, 17, FOG, 'center');
  drawBrann(ctx, 900, 300, f.pipeReturned);
  // Foreground dock posts and a sagging rope.
  rect(ctx, 26, 296, 28, 100, '#08161d');
  rect(ctx, 1226, 296, 28, 100, '#08161d');
  ctx.strokeStyle = '#08161d';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(40, 330);
  ctx.quadraticCurveTo(640, 388, 1240, 330);
  ctx.stroke();
  text(ctx, 'VESSKAR NIGHT FERRY', 640, 34, 26, PAPER, 'center');
}

function drawTideMarket(ctx, world) {
  drawFogSky(ctx, world.seed);
  const f = world.flags;
  // Rooftop silhouettes behind the stalls.
  ctx.fillStyle = '#0a222e';
  ctx.beginPath();
  ctx.moveTo(0, 120); ctx.lineTo(160, 70); ctx.lineTo(320, 120); ctx.lineTo(520, 60); ctx.lineTo(720, 120); ctx.lineTo(1280, 90); ctx.lineTo(1280, 310); ctx.lineTo(0, 310); ctx.fill();
  rect(ctx, 0, 310, 1280, 86, '#12262f');
  // Tide chart board.
  rect(ctx, 120, 100, 190, 150, '#6b4a26');
  rect(ctx, 132, 112, 166, 126, PAPER);
  text(ctx, 'TIDE CHART', 215, 136, 18, INK, 'center');
  text(ctx, 'DAWN 06:10', 215, 164, 18, INK, 'center');
  text(ctx, 'LOW WATER', 215, 192, 17, TEAL, 'center');
  // Chandlery awning with a scalloped fringe.
  ctx.fillStyle = '#8a2f1d';
  ctx.beginPath();
  ctx.moveTo(300, 130); ctx.lineTo(640, 130); ctx.lineTo(600, 84); ctx.lineTo(340, 84); ctx.fill();
  for (let x = 310; x < 620; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 84); ctx.lineTo(x + 20, 64); ctx.lineTo(x + 40, 84); ctx.fill();
  }
  rect(ctx, 330, 130, 280, 170, '#173644');
  text(ctx, 'CHANDLERY', 470, 160, 22, PAPER, 'center');
  text(ctx, 'LAMP OIL 2c', 470, 192, 20, AMBER, 'center');
  text(ctx, 'SPARE OIL — FOR LAMP FOLK', 470, 272, 17, PAPER, 'center');
  if (!f.pipeHeld && !f.pipeReturned) {
    rect(ctx, 340, 96, 26, 6, '#6b4a26');
    circle(ctx, 372, 94, 8, '#8a5a2b');
    circle(ctx, 380, 80, 5, 'rgba(220,230,226,0.7)');
  }
  // A warm shop window against the cold night.
  rect(ctx, 700, 150, 220, 120, '#3d2c1e');
  rect(ctx, 714, 164, 192, 92, '#a86a24');
  rect(ctx, 730, 196, 160, 8, '#3d2c1e');
  rect(ctx, 750, 176, 22, 20, '#3d2c1e');
  rect(ctx, 800, 176, 22, 20, '#3d2c1e');
  rect(ctx, 850, 176, 22, 20, '#3d2c1e');
  rect(ctx, 770, 118, 80, 30, PLATE);
  text(ctx, 'OPEN', 810, 133, 18, AMBER, 'center');
  // Sella's store door, lamplight in its window.
  rect(ctx, 1020, 130, 190, 210, '#241a14');
  rect(ctx, 1040, 150, 150, 190, '#3d2c1e');
  rect(ctx, 1070, 170, 90, 60, '#c47a1e');
  rect(ctx, 1110, 170, 5, 60, '#241a14');
  circle(ctx, 1172, 252, 6, AMBER);
  text(ctx, 'CHANDLER', 1115, 310, 17, PAPER, 'center');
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
  text(ctx, 'HARBOR LAMP LIT', 120, 200, 17, PAPER, 'center');
  const variant = endingVariant(world);
  ctx.fillStyle = '#173644';
  ctx.beginPath();
  ctx.moveTo(430, 300); ctx.lineTo(860, 300); ctx.lineTo(810, 342); ctx.lineTo(480, 342); ctx.fill();
  if (variant !== 'cold') {
    rect(ctx, 180, 312, 240, 16, '#5e3d22');
    drawSella(ctx, 300, 312, 'lantern');
  }
  if (variant === 'trusted') {
    drawTam(ctx, 560, 312, true, 'tiller');
  } else if (variant === 'confessed') {
    drawTam(ctx, 560, 312, true, 'seated');
  } else {
    drawTam(ctx, 480, 312, true, 'seated');
  }
  drawBrann(ctx, 780, 312, true, variant === 'cold');
  rect(ctx, 390, 6, 500, 80, PLATE);
  text(ctx, 'THE END', 640, 30, 32, AMBER, 'center');
  const stats = endingStats(world);
  text(ctx, '1 crossing · lamp lit · dawn 06:10 met', 640, 56, 18, PAPER, 'center');
  text(ctx, `Steps ${stats.stepsDone}/8 · time ${formatClock(stats.clockSec)} · ${stats.memorySummary}`, 640, 76, 16, FOG, 'center');
}

function drawHotspotPlates(ctx, world, hoverId) {
  for (const h of hotspotsInRoom(world.room)) {
    const [rx, ry, rw] = h.rect;
    const active = h.id === hoverId || world.focusId === `hotspot:${h.id}`;
    if (h.verb === 'Walk to') {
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
    font(ctx, 22);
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
    text(ctx, label, x + w / 2, y, 22, active ? AMBER : PAPER, 'center');
  }
}

function drawSentenceLine(ctx, world, view) {
  rect(ctx, 0, 396, 1280, 44, '#08161d');
  text(ctx, view.sentence, 24, 418, 30, AMBER, 'left');
  text(ctx, currentStepLabel(world), 1256, 418, 24, PAPER, 'right');
}

function drawNotebook(ctx, world) {
  const lines = notebookLines(world);
  text(ctx, lines[0], 32, 458, 20, AMBER, 'left');
  text(ctx, 'Esc closes the notebook', 1256, 458, 18, FOG, 'right');
  const ys = [484, 506, 528, 550];
  ys.forEach((y, i) => {
    text(ctx, lines[1 + i], 32, y, 18, PAPER, 'left');
    text(ctx, lines[5 + i], 660, y, 18, PAPER, 'left');
  });
  text(ctx, lines[9], 32, 574, 18, AMBER, 'left');
}

function drawDialoguePanel(ctx, world) {
  rect(ctx, 0, 440, 1280, 144, '#0d2430');
  if (world.notebookOpen) {
    drawNotebook(ctx, world);
    return;
  }
  drawMemoryLedger(ctx, world);
  if (world.flags.bellRung) {
    text(ctx, 'BRANN', 32, 456, 20, AMBER, 'left');
    wrapText(ctx, endingVerdict(world), 32, 482, 736, 23, PAPER, 26);
    return;
  }
  const node = world.dialogue;
  if (node) {
    text(ctx, node.speaker, 32, 456, 20, AMBER, 'left');
    wrapText(ctx, node.line, 32, 482, 736, 23, PAPER, 26);
    node.options.forEach((option, i) => {
      text(ctx, `${i + 1}. ${option.text}`, 32, 534 + i * 21, 21, '#9fd8c9', 'left');
    });
    return;
  }
  const msg = world.message;
  text(ctx, msg.speaker, 32, 456, 20, AMBER, 'left');
  const lastY = wrapText(ctx, msg.text, 32, 482, 736, 23, PAPER, 26);
  if (lastY <= 508) text(ctx, stepHint(world), 32, 562, 19, FOG, 'left');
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
  } else if (id === 'chit') {
    rect(ctx, cx - 20, cy - 24, 40, 48, PAPER);
    rect(ctx, cx - 14, cy - 16, 28, 3, INK);
    rect(ctx, cx - 14, cy - 8, 28, 3, INK);
    circle(ctx, cx + 8, cy + 10, 9, AMBER_DARK);
    circle(ctx, cx + 8, cy + 10, 4, AMBER);
  }
}

function drawInventoryStrip(ctx, world) {
  rect(ctx, 0, 584, 1280, 136, '#08161d');
  text(ctx, 'INVENTORY', 24, 606, 18, FOG, 'left');
  const hint = world.flags.bellRung
    ? 'Play again — click anywhere'
    : 'Click a thing, then a place. Tab + Enter works too. M mutes.';
  text(ctx, hint, 1256, 606, 17, world.flags.bellRung ? AMBER : FOG, 'right');
  const items = inventoryItems(world);
  items.forEach((item, i) => {
    const x = 24 + i * 150;
    const selected = world.selectedItem === item.id;
    const focused = world.focusId === `item:${item.id}`;
    const slotY = selected ? 612 : 620;
    ctx.fillStyle = selected ? '#1d3a49' : '#0d2430';
    ctx.beginPath();
    ctx.roundRect(x, slotY, 138, 88, 10);
    ctx.fill();
    if (selected || focused) {
      ctx.strokeStyle = AMBER;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    drawItemIcon(ctx, item.id, x + 69, slotY + 28);
    text(ctx, item.short, x + 69, slotY + 62, 21, selected ? AMBER : PAPER, 'center');
    if (item.id === 'oilcan') text(ctx, world.flags.oilFull ? 'FULL' : 'EMPTY', x + 69, slotY + 80, 15, FOG, 'center');
  });
}
