// Render: frame orchestration and the fixed layout bands — scene, sentence
// line with the nine-pip progress ribbon, dialogue panel beside the
// stamped memory ledger, inventory strip. The scene itself is painted by
// scenes.js; this file owns every panel, plate, chip and speech bubble so
// the memory evidence reads even shrunk to a contact sheet.

import { hotspotsInRoom, findHotspot } from './world.js';
import { inventoryItems, notebookLines } from './inventory.js';
import { currentStepLabel, stepHint, stepPipStates } from './puzzles.js';
import { endingVerdict } from './dialogue.js';
import {
  brannLedgerLines, sellaLedgerLines, memoryToastText, brannMemoryCount, sellaMemoryCount,
} from './memory.js';
import {
  drawLampRoomScene, drawFerryDock, drawTideMarket, drawChandlerStore, drawDawnCrossing,
} from './scenes.js';

export function drawScene(ctx, world, view) {
  ctx.save();
  if (world.flags.bellRung) {
    drawDawnCrossing(ctx, world);
  } else if (world.room === 'lamp') {
    drawLampRoomScene(ctx, world);
  } else if (world.room === 'dock') {
    drawFerryDock(ctx, world);
  } else if (world.room === 'store') {
    drawChandlerStore(ctx, world);
  } else {
    drawTideMarket(ctx, world);
  }
  if (!world.flags.bellRung) {
    drawHotspotPlates(ctx, world, view.hoverId);
    drawNpcMemoryChip(ctx, world);
    drawSpeechBubble(ctx, world);
  }
  drawMemoryToast(ctx, world);
  drawSentenceLine(ctx, world, view);
  drawDialoguePanel(ctx, world);
  drawInventoryStrip(ctx, world);
  ctx.restore();
}

export function drawMemoryLedgerPanel(ctx, world) {
  rect(ctx, 720, PANEL_Y, 2, PANEL_H, AMBER_DARK);
  text(ctx, 'MEMORY LEDGER', 736, LEDGER_HEADER_Y, 21, AMBER, 'left');
  text(ctx, 'BRANN REMEMBERS', 736, LEDGER_TITLE_Y, 20, PAPER, 'left');
  text(ctx, 'SELLA REMEMBERS', 1004, LEDGER_TITLE_Y, 20, PAPER, 'left');
  const columns = [
    { x: 736, width: LEDGER_BRANN_W, lines: brannLedgerLines(world) },
    { x: 1004, width: LEDGER_SELLA_W, lines: sellaLedgerLines(world) },
  ];
  for (const column of columns) {
    column.lines.forEach((line, i) => {
      const y = LEDGER_FIRST_Y + i * LEDGER_LINE_HEIGHT;
      const markColor = line.mark === '✓' ? AMBER : line.mark === '✗' ? '#e08a6d' : FOG;
      text(ctx, line.mark, column.x, y, LEDGER_FONT_PX, markColor, 'left');
      text(ctx, line.text, column.x + LEDGER_MARK_DX, y, LEDGER_FONT_PX, PAPER, 'left');
      if (line.stamp) text(ctx, line.stamp, column.x + column.width, y, STAMP_FONT_PX, FOG, 'right');
    });
  }
}

export function drawProgressRibbon(ctx, world) {
  const pips = stepPipStates(world);
  pips.forEach((state, i) => {
    const cx = 1070 + i * 20;
    if (state === 'filled') {
      circle(ctx, cx, 441, 6, AMBER);
    } else if (state === 'current') {
      circle(ctx, cx, 441, 6, 'rgba(255,179,71,0.25)');
      ctx.strokeStyle = AMBER;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(cx, 441, 6, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      circle(ctx, cx, 441, 6, '#33505c');
    }
  });
}

export function drawMemoryToast(ctx, world) {
  const toast = memoryToastText(world);
  if (!toast) return;
  const px = toast.length > 42 ? 20 : 22;
  font(ctx, px);
  const w = ctx.measureText(toast).width + 36;
  const x = Math.max(24, Math.min(780 - w, 480 - w / 2));
  rect(ctx, x, 354, w, 38, PLATE);
  ctx.strokeStyle = AMBER;
  ctx.lineWidth = 2;
  ctx.strokeRect(x, 354, w, 38);
  text(ctx, toast, x + w / 2, 373, px, AMBER, 'center');
}

export function drawNpcMemoryChip(ctx, world) {
  const npc = world.room === 'dock' ? 'brann' : world.room === 'store' ? 'sella' : null;
  if (!npc) return;
  const measure = (value, px) => { font(ctx, px); return ctx.measureText(value).width; };
  const chip = chipRectFor(npc, measure);
  const label = npc === 'brann'
    ? `BRANN REMEMBERS ${brannMemoryCount(world)}/6`
    : `SELLA REMEMBERS ${sellaMemoryCount(world)}/6`;
  const toast = memoryToastText(world);
  const fresh = toast !== null && toast.startsWith(npc.toUpperCase());
  ctx.fillStyle = PLATE;
  ctx.beginPath();
  ctx.roundRect(chip.x, chip.y, chip.w, chip.h, 9);
  ctx.fill();
  ctx.strokeStyle = fresh ? AMBER : '#4a6a75';
  ctx.lineWidth = fresh ? 2.5 : 1.5;
  ctx.stroke();
  text(ctx, label, chip.cx, chip.cy, CHIP_FONT_PX, fresh ? AMBER : PAPER, 'center');
}

export function drawSpeechBubble(ctx, world) {
  if (!world.dialogue) return;
  const speaker = world.dialogue.speaker;
  const rectFor = bubbleRectFor(world.room);
  if (!rectFor) return;
  if (world.room === 'dock' && speaker !== 'BRANN') return;
  if (world.room === 'store' && speaker !== 'SELLA') return;
  ctx.fillStyle = PAPER;
  ctx.beginPath();
  if (world.room === 'dock') {
    ctx.moveTo(798, 100); ctx.lineTo(798, 142); ctx.lineTo(905, 125);
  } else {
    ctx.moveTo(398, 196); ctx.lineTo(398, 238); ctx.lineTo(418, 150);
  }
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(rectFor.x, rectFor.y, rectFor.w, rectFor.h, 12);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.stroke();
  const lines = wrapLines(ctx, world.dialogue.line, rectFor.w - 28, BUBBLE_FONT_PX).slice(0, 4);
  lines.forEach((line, i) => {
    text(ctx, line, rectFor.x + 14, rectFor.y + 24 + i * 26, BUBBLE_FONT_PX, INK, 'left');
  });
}

export function drawHotspotPlates(ctx, world, hoverId) {
  const measure = (value, px) => { font(ctx, px); return ctx.measureText(value).width; };
  for (const h of hotspotsInRoom(world.room)) {
    const active = h.id === hoverId || world.focusId === `hotspot:${h.id}`;
    if (h.verb === 'Walk to') {
      const left = h.rect[0] === 0;
      ctx.fillStyle = active ? AMBER : 'rgba(255,179,71,0.55)';
      ctx.beginPath();
      if (left) { ctx.moveTo(14, 235); ctx.lineTo(52, 210); ctx.lineTo(52, 260); }
      else { ctx.moveTo(1266, 235); ctx.lineTo(1228, 210); ctx.lineTo(1228, 260); }
      ctx.fill();
      if (active) text(ctx, `Walk to ${h.noun}`, left ? 120 : 1160, 235, 20, AMBER, left ? 'left' : 'right');
      continue;
    }
    const plate = plateRectFor(h, measure);
    ctx.fillStyle = active ? '#14303d' : PLATE;
    ctx.beginPath();
    ctx.roundRect(plate.x, plate.y, plate.w, plate.h, 10);
    ctx.fill();
    ctx.strokeStyle = active ? AMBER : '#2a4a58';
    ctx.lineWidth = active ? 3 : 2;
    ctx.stroke();
    text(ctx, `${h.verb} ${h.noun}`, plate.cx, plate.cy, PLATE_FONT_PX, active ? AMBER : PAPER, 'center');
  }
}

export function drawSentenceLine(ctx, world, view) {
  rect(ctx, 0, 400, 1280, 50, '#08161d');
  text(ctx, view.sentence, 24, 420, 32, AMBER, 'left');
  text(ctx, currentStepLabel(world), 1256, 420, 22, PAPER, 'right');
  drawProgressRibbon(ctx, world);
}

export function drawDialoguePanel(ctx, world) {
  rect(ctx, 0, PANEL_Y, 1280, PANEL_H, '#0d2430');
  if (world.notebookOpen) {
    drawNotebookPanel(ctx, world);
    return;
  }
  drawMemoryLedgerPanel(ctx, world);
  if (world.flags.bellRung) {
    text(ctx, 'BRANN', 32, SPEAKER_Y, 20, AMBER, 'left');
    wrapText(ctx, endingVerdict(world), 32, DIALOGUE_FIRST_Y, 672, DIALOGUE_FONT_PX, PAPER, DIALOGUE_LINE_HEIGHT);
    return;
  }
  const node = world.dialogue;
  if (node) {
    text(ctx, node.speaker, 32, SPEAKER_Y, 20, AMBER, 'left');
    wrapText(ctx, node.line, 32, DIALOGUE_FIRST_Y, 672, DIALOGUE_FONT_PX, PAPER, DIALOGUE_LINE_HEIGHT);
    node.options.forEach((option, i) => {
      text(ctx, `${i + 1}. ${option.text}`, 32, optionCenterY(i), OPTION_FONT_PX, '#9fd8c9', 'left');
    });
    return;
  }
  const msg = world.message;
  text(ctx, msg.speaker, 32, SPEAKER_Y, 20, AMBER, 'left');
  const lastY = wrapText(ctx, msg.text, 32, DIALOGUE_FIRST_Y, 672, DIALOGUE_FONT_PX, PAPER, DIALOGUE_LINE_HEIGHT);
  if (lastY <= DIALOGUE_FIRST_Y + DIALOGUE_LINE_HEIGHT) {
    const hintLines = wrapLines(ctx, stepHint(world), 672, 19).slice(0, 2);
    hintLines.forEach((line, i) => text(ctx, line, 32, HINT_FIRST_Y + i * HINT_LINE_HEIGHT, 19, FOG, 'left'));
  }
}

export function drawNotebookPanel(ctx, world) {
  const lines = notebookLines(world);
  text(ctx, lines[0], 32, NOTEBOOK_HEADER_Y, 20, AMBER, 'left');
  text(ctx, 'Esc closes the notebook', 1256, NOTEBOOK_HEADER_Y, 18, FOG, 'right');
  const ys = NOTEBOOK_YS;
  ys.forEach((y, i) => {
    text(ctx, lines[1 + i], 32, y, 18, PAPER, 'left');
    text(ctx, lines[6 + i], 660, y, 18, i === 4 ? AMBER : PAPER, 'left');
  });
}

export function drawInventoryStrip(ctx, world) {
  rect(ctx, 0, INVENTORY_TOP_Y, 1280, 720 - INVENTORY_TOP_Y, '#08161d');
  text(ctx, 'INVENTORY', 24, INVENTORY_HEADER_Y, 18, FOG, 'left');
  const hint = world.flags.bellRung
    ? 'Play again — click anywhere'
    : 'Click a thing, then a place. Tab + Enter works too. M mutes.';
  text(ctx, hint, 1256, INVENTORY_HEADER_Y, 17, world.flags.bellRung ? AMBER : FOG, 'right');
  const items = inventoryItems(world);
  items.forEach((item, i) => {
    const x = 24 + i * 150;
    const selected = world.selectedItem === item.id;
    const focused = world.focusId === `item:${item.id}`;
    const slotY = selected ? INVENTORY_HEADER_Y : INVENTORY_HEADER_Y + 8;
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
    text(ctx, item.short, x + 69, slotY + 62, 22, selected ? AMBER : PAPER, 'center');
    if (item.id === 'oilcan') text(ctx, world.flags.oilFull ? 'FULL' : 'EMPTY', x + 69, slotY + 80, 18, FOG, 'center');
  });
}

export function plateRectFor(hotspot, measure) {
  const label = `${hotspot.verb} ${hotspot.noun}`;
  const w = measure(label, PLATE_FONT_PX) + 28;
  const cx = hotspot.rect[0] + hotspot.rect[2] / 2 + (hotspot.plateDx ?? 0);
  const cy = hotspot.rect[1] + hotspot.rect[3] / 2 + (hotspot.plateDy ?? 0);
  const x = Math.min(1270 - w, Math.max(10, cx - w / 2));
  return { x, y: cy - 22, w, h: 44, cx: x + w / 2, cy };
}

export function chipRectFor(npcId, measure) {
  const hotspot = findHotspot(npcId);
  const plate = plateRectFor(hotspot, measure);
  const label = npcId === 'brann' ? 'BRANN REMEMBERS 6/6' : 'SELLA REMEMBERS 6/6';
  const w = measure(label, CHIP_FONT_PX) + 28;
  return { x: plate.cx - w / 2, y: 66, w, h: 32, cx: plate.cx, cy: 82 };
}

export function bubbleRectFor(room) {
  if (room === 'dock') return { x: 430, y: 44, w: 370, h: 124 };
  if (room === 'store') return { x: 60, y: 178, w: 340, h: 124 };
  return null;
}

export function titleRectFor(room, measure) {
  const titles = {
    dock: 'VESSKAR NIGHT FERRY',
    lamp: 'VESSKAR HARBOR LAMP',
    market: 'TIDE MARKET',
    store: "CHANDLER'S STORE",
  };
  const title = titles[room] ?? '';
  const cx = room === 'store' ? 700 : 640;
  const w = measure(title, 24);
  return { x: cx - w / 2, y: 10, w, h: 24 };
}

export function optionCenterY(index) {
  return OPTION_FIRST_Y + index * OPTION_LINE_HEIGHT;
}

export function textLineRect(centerY, px, x, w) {
  const h = px * 0.9;
  return { x, y: centerY - h / 2, w, h };
}

export function dialogueBandRects(lineCount, optionCount) {
  const lines = Math.max(0, Math.min(2, Math.floor(lineCount) || 0));
  const options = Math.max(0, Math.min(3, Math.floor(optionCount) || 0));
  return {
    speaker: textLineRect(SPEAKER_Y, 20, 32, 672),
    dialogue: Array.from({ length: lines }, (_, i) => textLineRect(
      DIALOGUE_FIRST_Y + i * DIALOGUE_LINE_HEIGHT, DIALOGUE_FONT_PX, 32, 672,
    )),
    options: Array.from({ length: options }, (_, i) => textLineRect(
      optionCenterY(i), OPTION_FONT_PX, 32, 672,
    )),
    hint: [0, 1].map((i) => textLineRect(HINT_FIRST_Y + i * HINT_LINE_HEIGHT, 19, 32, 672)),
  };
}

export function ledgerBandRects() {
  return {
    header: textLineRect(LEDGER_HEADER_Y, 21, 736, 528),
    titles: textLineRect(LEDGER_TITLE_Y, 20, 736, 528),
    lines: [0, 1, 2, 3].map((i) => textLineRect(
      LEDGER_FIRST_Y + i * LEDGER_LINE_HEIGHT, LEDGER_FONT_PX, 736, 528,
    )),
  };
}

export const PANEL_Y = 450;
export const PANEL_H = 150;
export const SPEAKER_Y = 464;
export const DIALOGUE_FIRST_Y = 488;
export const DIALOGUE_LINE_HEIGHT = 26;
export const OPTION_FONT_PX = 23;
export const OPTION_FIRST_Y = 541;
export const OPTION_LINE_HEIGHT = 22;
export const OPTION_HIT_HALF = 11;
export const HINT_FIRST_Y = 542;
export const HINT_LINE_HEIGHT = 22;
export const LEDGER_HEADER_Y = 464;
export const LEDGER_TITLE_Y = 486;
export const LEDGER_FIRST_Y = 508;
export const LEDGER_LINE_HEIGHT = 22;
export const NOTEBOOK_HEADER_Y = 464;
export const NOTEBOOK_YS = [488, 510, 532, 554, 576];
export const INVENTORY_TOP_Y = 600;
export const INVENTORY_HEADER_Y = 616;

export const PLATE_FONT_PX = 27;
export const LEDGER_FONT_PX = 20;
export const STAMP_FONT_PX = 16;
export const DIALOGUE_FONT_PX = 25;
export const CHIP_FONT_PX = 20;
export const BUBBLE_FONT_PX = 22;
export const LEDGER_BRANN_W = 252;
export const LEDGER_SELLA_W = 264;
export const LEDGER_MARK_DX = 22;

const INK = '#0d1f27';
const FOG = '#9fc4bd';
const AMBER = '#ffb347';
const AMBER_DARK = '#c47a1e';
const PAPER = '#f3e9cf';
const PLATE = '#0a1a21';

function font(ctx, px) {
  ctx.font = `bold ${px}px "Segoe UI", Arial, sans-serif`;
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

function wrapLines(ctx, value, maxWidth, px) {
  font(ctx, px);
  const words = String(value).split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(trial).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = trial;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

function wrapText(ctx, value, x, y, maxWidth, px, color, lineHeight) {
  const lines = wrapLines(ctx, value, maxWidth, px);
  lines.forEach((line, i) => text(ctx, line, x, y + i * lineHeight, px, color, 'left'));
  return y + (lines.length - 1) * lineHeight;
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
