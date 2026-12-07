// Scenes: the painted night itself — four rooms in flat teal and
// lamp-amber, each with one focal light that changes with the story: the
// dock beacon wakes when the lamp lights, the store lamp cones over
// Sella's counter, the harbor lamp rises, fills and catches. Characters
// stand 290px tall so their silhouettes survive the contact sheet.

import { formatClock } from './world.js';
import { drawTam, drawBrann, drawSella, drawMiso, brannPoseFor, sellaPoseFor } from './characters.js';
import { endingStats } from './dialogue.js';
import { endingVariant } from './memory.js';

export function drawFerryDock(ctx, world) {
  const f = world.flags;
  drawFogSky(ctx, world.seed);
  poly(ctx, [[0, 170], [300, 120], [620, 150], [980, 110], [1280, 140], [1280, 330], [0, 330]], '#14333f');
  for (const wx of [300, 520, 760, 1010]) rect(ctx, wx, 210, 16, 20, AMBER);
  drawDockBeacon(ctx, world);
  rect(ctx, 0, 330, 1280, 70, '#0e2a33');
  ctx.fillStyle = 'rgba(159,196,189,0.25)';
  for (let i = 0; i < 6; i += 1) ctx.fillRect(40 + i * 210, 340 + (i % 3) * 16, 120, 5);
  if (f.lampLit) {
    ctx.fillStyle = 'rgba(255,179,71,0.35)';
    for (let i = 0; i < 4; i += 1) ctx.fillRect(60 + i * 22, 336 + i * 14, 110, 5);
    for (let i = 0; i < 3; i += 1) ctx.fillRect(900 + i * 20, 340 + i * 16, 90, 5);
  }
  poly(ctx, [[760, 300], [1180, 300], [1130, 352], [810, 352]], '#274b5c');
  rect(ctx, 880, 252, 110, 48, '#173644');
  rect(ctx, 932, 216, 8, 36, '#6b4a26');
  circle(ctx, 936, 210, 10, f.lampLit ? AMBER : '#5a6d72');
  drawHotspotProps(ctx, world);
  rect(ctx, 0, 368, 1280, 32, '#08161d');
  rect(ctx, 26, 318, 28, 82, '#08161d');
  rect(ctx, 1226, 318, 28, 82, '#08161d');
  drawBrann(ctx, 930, 392, f.pipeReturned, brannPoseFor(world));
  drawTam(ctx, world.tamX, 392, f.lampLit);
  text(ctx, 'VESSKAR NIGHT FERRY', 640, 22, 24, PAPER, 'center');
}

export function drawChandlerStore(ctx, world) {
  const f = world.flags;
  rect(ctx, 0, 0, 1280, 400, '#3d2c1e');
  rect(ctx, 0, 330, 1280, 70, '#2c1f16');
  rect(ctx, 120, 116, 900, 9, '#241a14');
  for (let i = 0; i < 11; i += 1) {
    const x = 140 + i * 82;
    rect(ctx, x, 88, 34, 28, i % 3 === 0 ? AMBER_DARK : '#7d8b8f');
    rect(ctx, x, 88, 34, 7, '#241a14');
  }
  rect(ctx, 56, 140, 120, 230, '#241a14');
  rect(ctx, 76, 160, 80, 90, TEAL);
  rect(ctx, 76, 202, 80, 5, '#241a14');
  circle(ctx, 158, 262, 7, AMBER);
  for (let i = 0; i < 3; i += 1) {
    const x = 162 + i * 56;
    rect(ctx, x, 150, 44, 55, i === 1 ? '#7d8b8f' : AMBER_DARK);
    rect(ctx, x, 150, 44, 9, '#241a14');
    text(ctx, 'OIL', x + 22, 182, 20, PAPER, 'center');
  }
  rect(ctx, 140, 205, 200, 10, '#241a14');
  text(ctx, 'LAMP OIL', 240, 228, 20, AMBER, 'center');
  rect(ctx, 697, 0, 6, 66, '#10181d');
  ctx.fillStyle = 'rgba(255,179,71,0.10)';
  ctx.beginPath();
  ctx.moveTo(700, 96); ctx.lineTo(520, 330); ctx.lineTo(880, 330); ctx.fill();
  circle(ctx, 700, 86, 40, 'rgba(255,179,71,0.20)');
  circle(ctx, 700, 86, 18, AMBER);
  drawSella(ctx, 430, 392, sellaPoseFor(world));
  rect(ctx, 560, 300, 450, 92, '#5e3d22');
  rect(ctx, 550, 292, 470, 12, '#7d5230');
  drawHotspotProps(ctx, world);
  rect(ctx, 0, 0, 46, 400, '#1d130c');
  rect(ctx, 1234, 0, 46, 400, '#1d130c');
  drawTam(ctx, world.tamX, 392, f.lampLit);
  text(ctx, "CHANDLER'S STORE", 700, 22, 24, PAPER, 'center');
}

export function drawDawnCrossing(ctx, world) {
  const f = world.flags;
  const grad = ctx.createLinearGradient(0, 0, 0, 400);
  grad.addColorStop(0, '#3d5a6e');
  grad.addColorStop(0.55, '#c97e4a');
  grad.addColorStop(1, '#f0b269');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, 400);
  circle(ctx, 745, 190, 72, 'rgba(255,227,163,0.30)');
  circle(ctx, 745, 190, 40, '#ffe3a3');
  poly(ctx, [[0, 240], [200, 200], [240, 330], [0, 330]], '#27505f');
  circle(ctx, 120, 140, f.glassPolished ? 120 : 90, 'rgba(255,179,71,0.25)');
  rect(ctx, 108, 120, 24, 90, '#173644');
  rect(ctx, 102, 96, 36, 30, AMBER);
  rect(ctx, 0, 330, 1280, 70, '#27505f');
  ctx.fillStyle = 'rgba(255,227,163,0.35)';
  for (let i = 0; i < 5; i += 1) ctx.fillRect(660 + (i % 2) * 34, 338 + i * 12, 130, 5);
  ctx.fillStyle = 'rgba(255,179,71,0.30)';
  for (let i = 0; i < 4; i += 1) ctx.fillRect(60 + i * 20, 340 + i * 13, 100, 5);
  poly(ctx, [[340, 352], [940, 352], [890, 392], [390, 392]], '#173644');
  rect(ctx, 340, 344, 600, 10, '#5e3d22');
  rect(ctx, 636, 244, 8, 104, '#6b4a26');
  ctx.strokeStyle = '#6b4a26';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(884, 326);
  ctx.lineTo(966, 382);
  ctx.stroke();
  const variant = endingVariant(world);
  if (variant !== 'cold') drawSella(ctx, 430, 352, 'lantern', 280);
  drawTam(ctx, 640, 352, true, variant === 'trusted' ? 'tiller' : 'seated', 280);
  drawBrann(ctx, 850, 352, true, variant === 'cold' ? 'crossed' : 'stand', 280);
  const stats = endingStats(world);
  rect(ctx, 290, 4, 700, 66, PLATE);
  ctx.strokeStyle = AMBER;
  ctx.lineWidth = 2;
  ctx.strokeRect(290, 4, 700, 66);
  text(ctx, 'THE END', 640, 22, 28, AMBER, 'center');
  text(ctx, `1 crossing · lamp lit · dawn 06:10 met · Steps ${stats.stepsDone}/9 · time ${formatClock(stats.clockSec)}`, 640, 42, 17, PAPER, 'center');
  text(ctx, stats.memorySummary, 640, 60, 17, FOG, 'center');
}

export function drawLampRoomScene(ctx, world) {
  const f = world.flags;
  drawFogSky(ctx, world.seed);
  rect(ctx, 90, 60, 1100, 250, '#173644');
  rect(ctx, 90, 60, 1100, 18, '#0d222d');
  rect(ctx, 0, 310, 1280, 90, '#0d1e28');
  ctx.fillStyle = 'rgba(159,196,189,0.10)';
  ctx.beginPath();
  ctx.moveTo(110, 60); ctx.lineTo(310, 60); ctx.lineTo(530, 310); ctx.lineTo(270, 310); ctx.fill();
  rect(ctx, 120, 66, 90, 60, TEAL_DARK);
  rect(ctx, 160, 66, 5, 60, '#0d222d');
  rect(ctx, 140, 120, 26, 30, AMBER_DARK);
  rect(ctx, 178, 126, 20, 24, '#7d8b8f');
  rect(ctx, 120, 150, 230, 12, '#6b4a26');
  rect(ctx, 248, 162, 96, 40, PAPER);
  text(ctx, 'KNOCK TWICE', 296, 182, 20, INK, 'center');
  rect(ctx, 150, 250, 190, 90, '#274b5c');
  rect(ctx, 162, 262, 166, 34, f.wickFitted ? '#35586a' : '#1d3a49');
  circle(ctx, 245, 304, 7, AMBER);
  text(ctx, f.wickFitted ? 'WICK FITTED' : 'WICK DRAWER', 245, 326, 20, PAPER, 'center');
  drawHarborLampStates(ctx, world, 640);
  circle(ctx, 965, 270, 36, '#8a5a2b');
  circle(ctx, 965, 270, 13, '#10181d');
  rect(ctx, 928, 302, 74, 16, '#10181d');
  if (f.crankHeld) {
    rect(ctx, 994, 240, 9, 34, AMBER_DARK);
    circle(ctx, 998, 238, 8, AMBER);
  }
  text(ctx, 'WINCH', 965, 344, 20, PAPER, 'center');
  ctx.strokeStyle = '#08161d';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(44, 0); ctx.lineTo(44, 280); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(1236, 0); ctx.lineTo(1236, 280); ctx.stroke();
  circle(ctx, 44, 292, 10, '#08161d');
  circle(ctx, 1236, 292, 10, '#08161d');
  drawTam(ctx, world.tamX, 392, f.lampLit);
  text(ctx, 'VESSKAR HARBOR LAMP', 640, 22, 24, PAPER, 'center');
}

export function drawTideMarket(ctx, world) {
  const f = world.flags;
  drawFogSky(ctx, world.seed);
  poly(ctx, [[0, 120], [160, 70], [320, 120], [520, 60], [720, 120], [1280, 90], [1280, 310], [0, 310]], '#0a222e');
  rect(ctx, 0, 310, 1280, 90, '#12262f');
  rect(ctx, 120, 130, 190, 150, '#6b4a26');
  rect(ctx, 132, 142, 166, 126, PAPER);
  text(ctx, 'TIDE CHART', 215, 184, 20, INK, 'center');
  text(ctx, 'DAWN 06:10', 215, 212, 20, INK, 'center');
  text(ctx, 'LOW WATER', 215, 240, 20, TEAL, 'center');
  poly(ctx, [[300, 130], [640, 130], [600, 84], [340, 84]], '#8a2f1d');
  ctx.fillStyle = '#8a2f1d';
  for (let x = 310; x < 620; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 84); ctx.lineTo(x + 20, 64); ctx.lineTo(x + 40, 84); ctx.fill();
  }
  rect(ctx, 330, 130, 280, 180, '#173644');
  text(ctx, 'CHANDLERY', 470, 162, 22, PAPER, 'center');
  text(ctx, 'LAMP OIL 2c', 470, 194, 20, AMBER, 'center');
  text(ctx, 'SPARE OIL — LAMP FOLK', 470, 272, 20, PAPER, 'center');
  if (!f.pipeHeld && !f.pipeReturned) {
    rect(ctx, 356, 100, 26, 6, '#6b4a26');
    circle(ctx, 388, 98, 9, '#8a5a2b');
    circle(ctx, 396, 84, 5, 'rgba(220,230,226,0.7)');
  }
  rect(ctx, 760, 120, 200, 160, '#3d2c1e');
  rect(ctx, 772, 132, 176, 136, f.windowSeen ? '#c47a1e' : '#a86a24');
  circle(ctx, 830, 196, 20, '#2c1f16');
  circle(ctx, 830, 172, 9, '#2c1f16');
  poly(ctx, [[802, 268], [858, 268], [846, 216], [814, 216]], '#2c1f16');
  rect(ctx, 786, 236, 148, 7, '#3d2c1e');
  rect(ctx, 884, 212, 20, 24, '#3d2c1e');
  rect(ctx, 912, 212, 20, 24, '#3d2c1e');
  rect(ctx, 856, 132, 6, 136, '#3d2c1e');
  rect(ctx, 1020, 130, 190, 210, '#241a14');
  rect(ctx, 1040, 150, 150, 190, '#3d2c1e');
  rect(ctx, 1070, 152, 90, 34, '#c47a1e');
  circle(ctx, 1172, 252, 6, AMBER);
  text(ctx, 'CHANDLER', 1115, 312, 20, PAPER, 'center');
  drawTam(ctx, world.tamX, 392, f.lampLit);
  text(ctx, 'TIDE MARKET', 640, 22, 24, PAPER, 'center');
}

export function drawHarborLampStates(ctx, world, cx) {
  const f = world.flags;
  const housingTop = f.housingRaised ? 96 : 166;
  const glassTop = housingTop + 36;
  const glassBottom = glassTop + 120;
  if (f.lampLit) {
    const radii = f.glassPolished ? [240, 160, 80] : [190, 120, 60];
    const alphas = ['rgba(255,179,71,0.10)', 'rgba(255,179,71,0.15)', 'rgba(255,179,71,0.22)'];
    radii.forEach((r, i) => circle(ctx, cx, glassTop + 60, r, alphas[i]));
    ctx.fillStyle = 'rgba(255,179,71,0.08)';
    ctx.beginPath();
    ctx.moveTo(cx, glassTop + 60); ctx.lineTo(cx + 430, 400); ctx.lineTo(cx + 170, 400); ctx.fill();
  }
  rect(ctx, cx - 10, 40, 20, housingTop - 36, '#6b4a26');
  rect(ctx, cx - 80, housingTop, 160, 36, '#8a5a2b');
  rect(ctx, cx - 56, glassTop, 112, 120, f.lampLit ? '#ffd98a' : '#41545c');
  if (f.lampOiled && !f.lampLit) rect(ctx, cx - 56, glassBottom - 34, 112, 34, 'rgba(255,179,71,0.55)');
  if (f.wickFitted) {
    rect(ctx, cx - 8, glassBottom - 52, 16, 52, PAPER);
    if (f.lampLit) {
      circle(ctx, cx, glassBottom - 64, 22, '#ffe3a3');
      circle(ctx, cx, glassBottom - 60, 11, '#fff6d8');
    }
  }
  if (f.glassPolished) {
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(cx - 38, glassTop + 92);
    ctx.lineTo(cx + 30, glassTop + 22);
    ctx.stroke();
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx - 14, glassTop + 100);
    ctx.lineTo(cx + 38, glassTop + 48);
    ctx.stroke();
  }
  ctx.strokeStyle = '#10181d';
  ctx.lineWidth = 6;
  ctx.strokeRect(cx - 56, glassTop, 112, 120);
  rect(ctx, cx - 80, 306, 160, 18, '#8a5a2b');
  rect(ctx, cx - 60, 320, 120, 72, '#10181d');
  text(ctx, 'HARBOR LAMP', cx, 356, 20, PAPER, 'center');
}

export function drawHotspotProps(ctx, world) {
  const f = world.flags;
  if (world.room === 'dock') {
    rect(ctx, 130, 140, 190, 140, '#6b4a26');
    rect(ctx, 142, 152, 166, 116, PAPER);
    text(ctx, 'NIGHT FERRY', 225, 184, 20, INK, 'center');
    text(ctx, '3 COPPERS', 225, 208, 20, INK, 'center');
    text(ctx, 'NO LAMP,', 225, 232, 20, '#8a2f1d', 'center');
    text(ctx, 'NO CROSSING', 225, 256, 20, '#8a2f1d', 'center');
    rect(ctx, 140, 250, 22, 120, '#6b4a26');
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(215, 338, 30, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(215, 338, 19, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    if (f.ropeMended) {
      ctx.moveTo(151, 262);
      ctx.lineTo(800, 318);
    } else {
      ctx.moveTo(151, 262);
      ctx.quadraticCurveTo(460, 360, 800, 318);
    }
    ctx.stroke();
    poly(ctx, [[440, 314], [580, 314], [565, 362], [455, 362]], '#8a5a2b');
    ctx.strokeStyle = '#5e3d22';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(448, 330); ctx.lineTo(572, 330);
    ctx.moveTo(452, 346); ctx.lineTo(568, 346);
    ctx.stroke();
    if (!f.fishTaken) {
      for (const fx of [472, 510, 548]) {
        ctx.fillStyle = '#c9d4d1';
        ctx.beginPath();
        ctx.ellipse(fx, 308, 24, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        poly(ctx, [[fx + 22, 308], [fx + 36, 300], [fx + 36, 316]], '#c9d4d1');
      }
    }
    rect(ctx, 380, 360, 232, 30, PLATE);
    text(ctx, 'DRIED FISH — TAKE ONE', 496, 375, 20, PAPER, 'center');
    rect(ctx, 672, 140, 14, 200, '#6b4a26');
    rect(ctx, 632, 132, 94, 12, '#6b4a26');
    poly(ctx, [[679, 148], [654, 200], [704, 200]], AMBER);
    circle(ctx, 679, 206, 8, AMBER_DARK);
    text(ctx, 'FERRY BELL', 679, 336, 20, PAPER, 'center');
  }
  if (world.room === 'store') {
    rect(ctx, 590, 252, 150, 56, PAPER);
    rect(ctx, 662, 252, 5, 56, '#8a2f1d');
    circle(ctx, 712, 292, 10, AMBER_DARK);
    text(ctx, 'OIL LEDGER', 665, 282, 20, INK, 'center');
    rect(ctx, 800, 250, 170, 120, '#7d3b1d');
    rect(ctx, 800, 292, 170, 10, '#5e2b14');
    text(ctx, 'SPARE OIL', 885, 306, 20, PAPER, 'center');
    text(ctx, 'LAMP FOLK', 885, 328, 20, PAPER, 'center');
    if (!f.misoFed) {
      rect(ctx, 800, 238, 170, 14, '#5e2b14');
      drawMiso(ctx, 900, 236);
    } else {
      ctx.fillStyle = '#2c1a0e';
      ctx.beginPath();
      ctx.ellipse(885, 250, 80, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      rect(ctx, 972, 300, 14, 70, '#5e2b14');
      drawMiso(ctx, 1075, 355);
    }
  }
}

function drawDockBeacon(ctx, world) {
  const f = world.flags;
  poly(ctx, [[30, 330], [60, 200], [170, 200], [200, 330]], '#14333f');
  rect(ctx, 108, 128, 14, 74, '#6b4a26');
  if (f.lampLit) {
    circle(ctx, 115, 106, f.glassPolished ? 120 : 90, 'rgba(255,179,71,0.22)');
    ctx.fillStyle = 'rgba(255,179,71,0.10)';
    ctx.beginPath();
    ctx.moveTo(115, 106); ctx.lineTo(430, 360); ctx.lineTo(230, 380); ctx.fill();
  }
  rect(ctx, 92, 84, 46, 44, f.lampLit ? AMBER : '#41545c');
  ctx.strokeStyle = '#10181d';
  ctx.lineWidth = 4;
  ctx.strokeRect(92, 84, 46, 44);
  rect(ctx, 86, 74, 58, 10, '#8a5a2b');
}

function drawFogSky(ctx, seed) {
  rect(ctx, 0, 0, 1280, 400, TEAL_DARK);
  rect(ctx, 0, 0, 1280, 120, '#0a222e');
  circle(ctx, 1210, 58, 24, '#e8e2c8');
  circle(ctx, 1220, 52, 20, '#0a222e');
  ctx.fillStyle = 'rgba(159,196,189,0.16)';
  for (let i = 0; i < 5; i += 1) {
    const y = 60 + i * 52 + ((seed * (i + 3)) % 13);
    ctx.beginPath();
    ctx.ellipse(180 + i * 230, y, 190, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

const INK = '#0d1f27';
const TEAL = '#16404e';
const TEAL_DARK = '#0f2c38';
const FOG = '#9fc4bd';
const AMBER = '#ffb347';
const AMBER_DARK = '#c47a1e';
const PAPER = '#f3e9cf';
const PLATE = '#0a1a21';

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

function poly(ctx, points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i][0], points[i][1]);
  ctx.fill();
}

function text(ctx, value, x, y, px, color, align = 'left') {
  ctx.font = `bold ${px}px "Segoe UI", Arial, sans-serif`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
}
