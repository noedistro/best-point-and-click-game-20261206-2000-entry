// Characters: the silhouettes that must read at thumbnail size — Tam with
// his wide flat hat, amber scarf and lantern staff; Old Brann broad as a
// door with a white beard wedge; Sella Rook with her bun, rust shawl and
// ledger book; Miso the ferry cat. Posture is memory made visible: cold
// trust crosses Brann's arms and closes Sella's book.

import { brannTrust, sellaTrust } from './memory.js';

export function drawTam(ctx, x, feetY, lit, pose = 'stand', height = 290) {
  const s = height / 290;
  const seated = pose === 'seated';
  const drop = seated ? 44 * s : 0;
  if (seated) {
    rect(ctx, x - 38 * s, feetY - 22 * s, 84 * s, 22 * s, '#10181d');
    rect(ctx, x - 10 * s, feetY - 30 * s, 52 * s, 14 * s, '#10181d');
  } else {
    rect(ctx, x - 34 * s, feetY - 36 * s, 26 * s, 36 * s, '#10181d');
    rect(ctx, x + 8 * s, feetY - 36 * s, 26 * s, 36 * s, '#10181d');
  }
  poly(ctx, [
    [x - 48 * s, feetY - 30 * s + drop], [x + 48 * s, feetY - 30 * s + drop],
    [x + 38 * s, feetY - 196 * s + drop], [x - 38 * s, feetY - 196 * s + drop],
  ], '#274b5c');
  rect(ctx, x - 44 * s, feetY - 108 * s + drop, 88 * s, 14 * s, '#c47a1e');
  poly(ctx, [
    [x - 26 * s, feetY - 196 * s + drop], [x + 26 * s, feetY - 196 * s + drop],
    [x, feetY - 158 * s + drop],
  ], '#ffb347');
  circle(ctx, x, feetY - 226 * s + drop, 29 * s, '#e6c39a');
  rect(ctx, x - 42 * s, feetY - 262 * s + drop, 84 * s, 9 * s, '#10181d');
  rect(ctx, x - 26 * s, feetY - 290 * s + drop, 52 * s, 28 * s, '#10181d');
  if (pose === 'tiller') {
    ctx.strokeStyle = '#274b5c';
    ctx.lineWidth = 13 * s;
    ctx.beginPath();
    ctx.moveTo(x + 24 * s, feetY - 168 * s);
    ctx.lineTo(x + 62 * s, feetY - 122 * s);
    ctx.stroke();
    ctx.strokeStyle = '#6b4a26';
    ctx.lineWidth = 8 * s;
    ctx.beginPath();
    ctx.moveTo(x + 62 * s, feetY - 122 * s);
    ctx.lineTo(x + 84 * s, feetY - 60 * s);
    ctx.stroke();
  }
  const staffTop = feetY - 306 * s + drop;
  ctx.strokeStyle = '#6b4a26';
  ctx.lineWidth = 8 * s;
  ctx.beginPath();
  ctx.moveTo(x + 30 * s, feetY - 44 * s + drop);
  ctx.lineTo(x + 56 * s, staffTop + 20 * s);
  ctx.stroke();
  if (lit) circle(ctx, x + 56 * s, staffTop, 44 * s, 'rgba(255,179,71,0.20)');
  circle(ctx, x + 56 * s, staffTop, 24 * s, lit ? '#ffb347' : '#5a6d72');
  rect(ctx, x + 40 * s, staffTop - 30 * s, 32 * s, 7 * s, '#10181d');
}

export function drawBrann(ctx, x, feetY, pipeReturned, pose = 'stand', height = 290) {
  const s = height / 290;
  rect(ctx, x - 52 * s, feetY - 36 * s, 34 * s, 36 * s, '#10181d');
  rect(ctx, x + 18 * s, feetY - 36 * s, 34 * s, 36 * s, '#10181d');
  poly(ctx, [
    [x - 70 * s, feetY - 30 * s], [x + 70 * s, feetY - 30 * s],
    [x + 58 * s, feetY - 206 * s], [x - 58 * s, feetY - 206 * s],
  ], '#3d3428');
  if (pose === 'crossed') {
    ctx.strokeStyle = '#241d14';
    ctx.lineWidth = 15 * s;
    ctx.beginPath();
    ctx.moveTo(x - 46 * s, feetY - 186 * s);
    ctx.lineTo(x + 42 * s, feetY - 140 * s);
    ctx.moveTo(x + 46 * s, feetY - 186 * s);
    ctx.lineTo(x - 42 * s, feetY - 140 * s);
    ctx.stroke();
  } else if (pose === 'open') {
    ctx.strokeStyle = '#3d3428';
    ctx.lineWidth = 15 * s;
    ctx.beginPath();
    ctx.moveTo(x + 44 * s, feetY - 180 * s);
    ctx.lineTo(x + 88 * s, feetY - 146 * s);
    ctx.stroke();
    circle(ctx, x + 90 * s, feetY - 144 * s, 10 * s, '#d9b48c');
  }
  circle(ctx, x, feetY - 238 * s, 31 * s, '#d9b48c');
  poly(ctx, [
    [x - 27 * s, feetY - 228 * s], [x + 27 * s, feetY - 228 * s],
    [x + 11 * s, feetY - 148 * s], [x - 11 * s, feetY - 148 * s],
  ], '#e8edea');
  rect(ctx, x - 46 * s, feetY - 272 * s, 92 * s, 11 * s, '#10181d');
  rect(ctx, x - 32 * s, feetY - 290 * s, 64 * s, 18 * s, '#10181d');
  if (pipeReturned) {
    rect(ctx, x + 24 * s, feetY - 232 * s, 30 * s, 7 * s, '#6b4a26');
    circle(ctx, x + 58 * s, feetY - 234 * s, 11 * s, '#8a5a2b');
    circle(ctx, x + 66 * s, feetY - 256 * s, 8 * s, 'rgba(226,236,232,0.75)');
    circle(ctx, x + 74 * s, feetY - 276 * s, 10 * s, 'rgba(226,236,232,0.65)');
    if (pose === 'crossed') {
      circle(ctx, x + 84 * s, feetY - 298 * s, 13 * s, 'rgba(226,236,232,0.85)');
      circle(ctx, x + 96 * s, feetY - 322 * s, 15 * s, 'rgba(226,236,232,0.75)');
    }
  }
}

export function drawSella(ctx, x, feetY, prop = 'book', height = 290) {
  const s = height / 290;
  const lean = prop === 'closed-book' ? -12 * s : 0;
  poly(ctx, [
    [x - 55 * s, feetY], [x + 55 * s, feetY],
    [x + 35 * s, feetY - 150 * s], [x - 35 * s, feetY - 150 * s],
  ], '#2c2320');
  rect(ctx, x - 38 * s + lean, feetY - 216 * s, 76 * s, 72 * s, '#4a3226');
  poly(ctx, [
    [x - 48 * s + lean, feetY - 214 * s], [x + 48 * s + lean, feetY - 214 * s],
    [x + lean, feetY - 162 * s],
  ], '#8a2f1d');
  circle(ctx, x + lean, feetY - 240 * s, 27 * s, '#e0b48f');
  circle(ctx, x + lean, feetY - 274 * s, 16 * s, '#241a14');
  if (prop === 'lantern') {
    ctx.strokeStyle = '#4a3226';
    ctx.lineWidth = 12 * s;
    ctx.beginPath();
    ctx.moveTo(x + 30 * s, feetY - 182 * s);
    ctx.lineTo(x + 56 * s, feetY - 154 * s);
    ctx.stroke();
    circle(ctx, x + 60 * s, feetY - 150 * s, 42 * s, 'rgba(255,179,71,0.22)');
    circle(ctx, x + 60 * s, feetY - 150 * s, 20 * s, '#ffb347');
    rect(ctx, x + 48 * s, feetY - 174 * s, 24 * s, 7 * s, '#10181d');
  } else if (prop === 'closed-book') {
    rect(ctx, x - 22 * s + lean, feetY - 200 * s, 44 * s, 58 * s, '#f3e9cf');
    rect(ctx, x - 22 * s + lean, feetY - 200 * s, 44 * s, 10 * s, '#8a2f1d');
    circle(ctx, x + lean, feetY - 162 * s, 8 * s, '#c47a1e');
  } else {
    rect(ctx, x + 8 * s, feetY - 198 * s, 56 * s, 72 * s, '#f3e9cf');
    rect(ctx, x + 34 * s, feetY - 198 * s, 4 * s, 72 * s, '#8a2f1d');
    rect(ctx, x + 14 * s, feetY - 188 * s, 16 * s, 4 * s, '#0d1f27');
    rect(ctx, x + 14 * s, feetY - 178 * s, 16 * s, 4 * s, '#0d1f27');
    rect(ctx, x + 44 * s, feetY - 188 * s, 16 * s, 4 * s, '#0d1f27');
    circle(ctx, x + 52 * s, feetY - 148 * s, 9 * s, '#c47a1e');
  }
}

export function drawMiso(ctx, x, y) {
  ctx.fillStyle = '#2a343c';
  ctx.beginPath();
  ctx.ellipse(x, y, 42, 19, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#46545e';
  ctx.beginPath();
  ctx.ellipse(x + 8, y + 5, 24, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  circle(ctx, x + 46, y - 16, 28, '#2a343c');
  poly(ctx, [[x + 30, y - 34], [x + 38, y - 56], [x + 48, y - 36]], '#2a343c');
  poly(ctx, [[x + 52, y - 36], [x + 64, y - 54], [x + 68, y - 32]], '#2a343c');
  ctx.strokeStyle = '#2a343c';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(x - 38, y - 4);
  ctx.quadraticCurveTo(x - 72, y - 34, x - 52, y - 62);
  ctx.stroke();
  circle(ctx, x + 56, y - 18, 4.5, '#ffb347');
  circle(ctx, x + 38, y - 18, 4.5, '#ffb347');
}

export function brannPoseFor(world) {
  const trust = brannTrust(world);
  if (trust === 'cold') return 'crossed';
  if (trust === 'trusts') return 'open';
  return 'stand';
}

export function sellaPoseFor(world) {
  return sellaTrust(world) === 'cold' ? 'closed-book' : 'book';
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

function poly(ctx, points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i][0], points[i][1]);
  ctx.fill();
}
