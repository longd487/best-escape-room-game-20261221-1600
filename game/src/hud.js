// Heads-up display: title bar with timer and lock pips, message line, inventory strip,
// and the title and escape-ending screens.
import { PAL, W, H, TOP, INV_Y, fillRR, strokeRR, grad, radial, text, shadowText, circle, ring, line, drawGear, drawKey, drawMoon, drawStar, drawMoth, drawItemIcon } from './art.js';
import { ITEMS, INTRO, currentObjective } from './puzzles.js';
import { elapsedSeconds, formatClock, locksOpen } from './state.js';

export const SLOT = { x: 196, y: INV_Y + 12, size: 68, gap: 10, count: 10 };
export const HINT_BTN = { id: 'hint', x: W - 252, y: INV_Y + 22, w: 104, h: 50, label: 'Hint (H) +30s' };
export const MUTE_BTN = { id: 'mute', x: W - 132, y: INV_Y + 22, w: 104, h: 50, label: 'Sound (M)' };

export function slotRect(i) {
  return { x: SLOT.x + i * (SLOT.size + SLOT.gap), y: SLOT.y, w: SLOT.size, h: SLOT.size };
}

function lockPip(c, x, y, label, open) {
  circle(c, x, y, 13, open ? '#173d28' : '#33241a');
  ring(c, x, y, 13, open ? PAL.green : PAL.brassLo, 2.5);
  if (open) {
    line(c, x - 6, y, x - 2, y + 5, PAL.green, 3);
    line(c, x - 2, y + 5, x + 7, y - 6, PAL.green, 3);
  } else {
    fillRR(c, x - 6, y - 1, 12, 9, 2, PAL.brassHi);
    c.strokeStyle = PAL.brassHi;
    c.lineWidth = 2.5;
    c.beginPath(); c.arc(x, y - 1, 5, Math.PI, 0); c.stroke();
  }
  shadowText(c, label, x, y + 24, 11, open ? PAL.green : 'rgba(242,228,196,0.75)', 'center');
}

export function drawTopBar(c, S, now) {
  c.fillStyle = grad(c, 0, 0, 0, TOP, [[0, '#16222e'], [1, '#0c141e']]);
  c.fillRect(0, 0, W, TOP);
  c.fillStyle = PAL.brassLo;
  c.fillRect(0, TOP - 2, W, 2);
  drawGear(c, 34, 27, 15, 8, PAL.brass, now * 0.0002);
  shadowText(c, 'THE CLOCKMAKER’S VAULT', 60, 27, 21, PAL.cream);
  const objective = S.finished ? 'Escaped!' : currentObjective(S).label;
  shadowText(c, `Objective: ${objective}`, 430, 27, 16, 'rgba(242,228,196,0.88)');
  lockPip(c, 872, 22, 'PADLOCK', S.flags.padlockOpen);
  lockPip(c, 948, 22, 'KEYPAD', S.flags.keypadOpen);
  lockPip(c, 1024, 22, 'RINGS', S.flags.ringsOpen);
  // Timer: midnight counting toward dawn.
  fillRR(c, 1086, 8, 110, 38, 8, '#0d2b33');
  strokeRR(c, 1086, 8, 110, 38, 8, 'rgba(127,227,208,0.45)', 2);
  text(c, formatClock(elapsedSeconds(S, now)), 1141, 27, 24, '#7fe3d0', 'center', '700', '"Courier New", monospace');
  // Moths found: three little brass silhouettes, lit as they are collected.
  for (let i = 0; i < 3; i++) {
    drawMoth(c, 1214 + i * 24, 20, 9, i < S.moths.length ? PAL.brassHi : 'rgba(242,228,196,0.28)', 1);
  }
  shadowText(c, 'MOTHS', 1238, 42, 10, S.moths.length === 3 ? PAL.brassHi : 'rgba(242,228,196,0.65)', 'center');
}

export function drawInventory(c, S, hover) {
  c.fillStyle = grad(c, 0, INV_Y, 0, H, [[0, '#16222e'], [1, '#0a1119']]);
  c.fillRect(0, INV_Y, W, H - INV_Y);
  c.fillStyle = PAL.brassLo;
  c.fillRect(0, INV_Y, W, 2);
  shadowText(c, 'INVENTORY', 24, INV_Y + 30, 16, PAL.cream);
  shadowText(c, 'click to select ·', 24, INV_Y + 54, 12.5, 'rgba(242,228,196,0.65)', 'left', '600');
  shadowText(c, 'combine two halves', 24, INV_Y + 72, 12.5, 'rgba(242,228,196,0.65)', 'left', '600');
  for (let i = 0; i < SLOT.count; i++) {
    const r = slotRect(i);
    const id = S.items[i];
    const selected = id && S.selected === id;
    fillRR(c, r.x, r.y, r.w, r.h, 10, selected ? '#4a3418' : '#1b2836');
    strokeRR(c, r.x, r.y, r.w, r.h, 10, selected ? PAL.brassHi : hover === `slot${i}` && id ? PAL.brass : 'rgba(201,151,63,0.35)', selected ? 3 : 2);
    if (id) {
      drawItemIcon(c, id, r.x + r.w / 2, r.y + 28, 21);
      const name = ITEMS[id].name;
      text(c, name, r.x + r.w / 2, r.y + 58, name.length > 11 ? 10.5 : 12, selected ? PAL.brassHi : PAL.cream, 'center', '700', 'Arial, sans-serif');
      text(c, String(i + 1), r.x + 11, r.y + 12, 11, 'rgba(242,228,196,0.55)', 'center', '700', 'Arial, sans-serif');
    }
  }
  for (const btn of [HINT_BTN, MUTE_BTN]) {
    fillRR(c, btn.x, btn.y, btn.w, btn.h, 10, hover === btn.id ? '#7a5130' : '#553619');
    strokeRR(c, btn.x, btn.y, btn.w, btn.h, 10, PAL.brass, 2);
    shadowText(c, btn.id === 'mute' && S.muted ? 'Muted (M)' : btn.label, btn.x + btn.w / 2, btn.y + btn.h / 2, 15, PAL.cream, 'center');
  }
}

export function drawMessage(c, S, hoverLabel) {
  const label = hoverLabel || S.msg;
  if (!label) return;
  c.font = '600 17px Georgia, serif';
  const w = Math.min(1120, c.measureText(label).width + 44);
  const x = (W - w) / 2;
  const y = INV_Y - 46;
  fillRR(c, x, y, w, 38, 19, 'rgba(8,12,20,0.88)');
  strokeRR(c, x, y, w, 38, 19, hoverLabel ? 'rgba(255,217,138,0.75)' : 'rgba(201,151,63,0.55)', 2);
  shadowText(c, label, W / 2, y + 19, 17, hoverLabel ? PAL.glow : PAL.cream, 'center', '600');
}

export function drawFlash(c, S, now) {
  if (!S.flash || now > S.flash.until) return;
  const remain = (S.flash.until - now) / 1000;
  c.save();
  c.globalAlpha = Math.min(1, remain);
  fillRR(c, W / 2 - 330, 150, 660, 74, 16, 'rgba(10,20,16,0.92)');
  strokeRR(c, W / 2 - 330, 150, 660, 74, 16, PAL.green, 3);
  shadowText(c, S.flash.text, W / 2, 187, 28, '#c9f2d8', 'center');
  c.restore();
}

export function drawTitle(c, S, t) {
  c.fillStyle = grad(c, 0, 0, 0, H, [[0, '#0d1830'], [0.6, '#12262e'], [1, '#08141c']]);
  c.fillRect(0, 0, W, H);
  // Stars and moon.
  for (let i = 0; i < 120; i++) {
    const x = (i * 173) % W;
    const y = (i * 97) % 430;
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(t + i));
    circle(c, x, y, 1.4, `rgba(255,244,214,${0.5 * tw})`);
  }
  drawMoon(c, 1090, 110, 52, '#f6e7bd');
  drawGear(c, 180, 150, 54, 10, 'rgba(201,151,63,0.5)', t * 0.12);
  drawGear(c, 272, 216, 34, 8, 'rgba(201,151,63,0.4)', -t * 0.18);
  drawKey(c, 640, 168, 64, PAL.brassHi, -0.35);
  shadowText(c, 'THE CLOCKMAKER’S VAULT', 640, 268, 58, PAL.cream, 'center');
  shadowText(c, 'an escape room in one room · three locks · thirteen minutes to midnight', 640, 316, 19, PAL.glow, 'center', 'italic 600');
  INTRO.forEach((lineText, i) => {
    shadowText(c, lineText, 640, 376 + i * 34, 19, 'rgba(242,228,196,0.92)', 'center', '600');
  });
  const pulse = 1 + Math.sin(t * 3) * 0.02;
  c.save();
  c.translate(640, 540);
  c.scale(pulse, pulse);
  fillRR(c, -170, -34, 340, 68, 16, '#7c2733');
  strokeRR(c, -170, -34, 340, 68, 16, PAL.brassHi, 3);
  shadowText(c, '▶  ENTER THE VAULT', 0, 0, 26, PAL.cream, 'center');
  c.restore();
  shadowText(c, 'Mouse: search & use · 1–9: select item · H: hint (+30s) · Esc: back · M: mute · R: restart', 640, 632, 16, 'rgba(242,228,196,0.75)', 'center', '600');
  shadowText(c, 'Three brass moths are hiding in the room. Find them all for the Golden Dawn ending.', 640, 664, 15, 'rgba(240,198,106,0.85)', 'center', 'italic 600');
}

export function drawEnding(c, S, t) {
  // Dawn through the open door.
  c.fillStyle = grad(c, 0, 0, 0, H, [[0, '#2a3a63'], [0.45, '#c97e5a'], [0.75, '#f0c66a'], [1, '#5e3d20']]);
  c.fillRect(0, 0, W, H);
  circle(c, 640, 430, 92, radial(c, 640, 430, 10, 92, [[0, '#fff6d8'], [1, '#ffd98a']]));
  c.fillStyle = radial(c, 640, 430, 90, 620, [[0, 'rgba(255,220,150,0.55)'], [1, 'rgba(255,220,150,0)']]);
  c.fillRect(0, 0, W, H);
  // Door frame silhouettes.
  c.fillStyle = '#1a1008';
  c.fillRect(0, 0, 300, H);
  c.fillRect(980, 0, 300, H);
  c.fillRect(0, 0, W, 84);
  // The open door, swung toward us.
  c.save();
  c.beginPath();
  c.moveTo(980, 84); c.lineTo(1150, 150); c.lineTo(1150, 660); c.lineTo(980, 636);
  c.closePath();
  c.fillStyle = '#4a2d17';
  c.fill();
  c.strokeStyle = 'rgba(240,198,106,0.5)';
  c.lineWidth = 3;
  c.stroke();
  c.restore();
  drawGear(c, 150, 200, 46, 10, 'rgba(201,151,63,0.55)', t * 0.1);
  drawKey(c, 150, 360, 52, PAL.brassHi, -0.4);
  for (let i = 0; i < S.moths.length; i++) {
    drawMoth(c, 500 + i * 140 + Math.sin(t * 2 + i * 2) * 16, 262 + Math.cos(t * 1.7 + i) * 12, 24, PAL.brassHi, t * 6 + i);
  }
  shadowText(c, 'ESCAPED!', 640, 150, 64, '#fff6d8', 'center');
  const e = S.ending || { grade: 'B', score: 0, title: '' };
  shadowText(c, e.title, 640, 206, 20, PAL.cream, 'center', 'italic 700');
  // Results card.
  fillRR(c, 430, 452, 420, 178, 16, 'rgba(10,14,22,0.88)');
  strokeRR(c, 430, 452, 420, 178, 16, PAL.brass, 2.5);
  const rows = [
    ['Time', formatClock(S.frozenElapsed ?? 0)],
    ['Hints taken', `${S.hintsUsed} (+${S.hintsUsed * 30}s)`],
    ['Brass moths', `${S.moths.length} / 3`],
    ['Locks opened', `${locksOpen(S)} / 3`],
    ['Score', String(e.score)],
  ];
  rows.forEach(([k, v], i) => {
    shadowText(c, k, 466, 486 + i * 30, 18, 'rgba(242,228,196,0.85)');
    shadowText(c, v, 814, 486 + i * 30, 18, PAL.cream, 'right');
  });
  circle(c, 640, 356, 52, grad(c, 588, 304, 692, 408, [[0, PAL.brassHi], [1, PAL.brassLo]]));
  ring(c, 640, 356, 52, '#fff6d8', 3);
  text(c, e.grade, 640, 358, 62, '#2a1a0c', 'center', '700');
  shadowText(c, 'RATING', 640, 424, 14, PAL.cream, 'center');
  shadowText(c, 'Press R or click to play again', 640, 676, 18, PAL.cream, 'center', 'italic 700');
}
