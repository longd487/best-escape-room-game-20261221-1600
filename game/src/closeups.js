// Close-up views: desk, painting, clock, bookshelf, dial safe, the three-lock door and music box.
// Clicking a hotspot in the room zooms here; Esc or the Back button returns.
import { PAL, W, TOP, INV_Y, fillRR, strokeRR, grad, radial, text, shadowText, circle, ring, line, drawGear, drawKey, drawSymbol, drawMoth, drawItemIcon } from './art.js';
import { starField, clockFace, drawBooks } from './room.js';
import { CLUES, RING_SYMBOLS, SAFE_COMBO } from './puzzles.js';

export const BACK = { id: 'back', x: 22, y: TOP + 14, w: 118, h: 42, label: '← Room (Esc)' };

export const CLOSEUP_HOTSPOTS = {
  desk: [
    BACK,
    { id: 'globe', x: 232, y: 196, w: 196, h: 210, label: 'Brass globe' },
    { id: 'papers', x: 548, y: 238, w: 210, h: 128, label: 'Gear sketches' },
    { id: 'torchItem', x: 856, y: 268, w: 150, h: 96, label: 'UV torch' },
    { id: 'drawer', x: 300, y: 408, w: 680, h: 142, label: 'Desk drawer' },
  ],
  painting: [
    BACK,
    { id: 'canvas', x: 240, y: 104, w: 800, h: 452, label: 'Star painting' },
    { id: 'frameMoth', x: 1006, y: 104, w: 76, h: 76, label: 'Something glints on the frame' },
  ],
  clock: [
    BACK,
    { id: 'clockFace', x: 500, y: 96, w: 280, h: 280, label: 'Clock face — 11:47' },
    { id: 'windClock', x: 860, y: 300, w: 250, h: 64, label: 'Wind the clock' },
    { id: 'compartment', x: 500, y: 526, w: 280, h: 74, label: 'Base compartment' },
  ],
  books: [
    BACK,
    { id: 'horology', x: 392, y: 286, w: 104, h: 196, label: '“Horology & Locks”' },
    { id: 'hollowBook', x: 806, y: 286, w: 104, h: 196, label: 'A book that rattles' },
    { id: 'shelves', x: 190, y: 120, w: 900, h: 150, label: 'Top shelves' },
  ],
  safe: [
    BACK,
    { id: 'dialMinus', x: 330, y: 286, w: 84, h: 84, label: 'Dial −1' },
    { id: 'dialPlus', x: 866, y: 286, w: 84, h: 84, label: 'Dial +1' },
    { id: 'dial', x: 480, y: 168, w: 320, h: 320, label: 'Safe dial (click +1, right side −1)' },
    { id: 'dialEnter', x: 330, y: 512, w: 150, h: 58, label: 'Lock in this number' },
    { id: 'safeHandle', x: 800, y: 512, w: 150, h: 58, label: 'Pull the handle' },
  ],
  door: [
    BACK,
    { id: 'padlock', x: 196, y: 226, w: 220, h: 246, label: 'Brass padlock' },
    { id: 'keypad', x: 520, y: 196, w: 240, h: 330, label: 'Keypad lock' },
    { id: 'ring0', x: 852, y: 268, w: 104, h: 104, label: 'Ring I — click to turn' },
    { id: 'ring1', x: 968, y: 268, w: 104, h: 104, label: 'Ring II — click to turn' },
    { id: 'ring2', x: 1084, y: 268, w: 104, h: 104, label: 'Ring III — click to turn' },
    { id: 'handle', x: 226, y: 516, w: 160, h: 52, label: 'Door handle' },
  ],
  music: [
    BACK,
    { id: 'gearSlot', x: 500, y: 392, w: 280, h: 150, label: 'Empty gear slot' },
    { id: 'windMusic', x: 860, y: 478, w: 170, h: 58, label: 'Wind the music box' },
    { id: 'dancer', x: 520, y: 150, w: 240, h: 240, label: 'Dancer under glass' },
  ],
};

export const KEYPAD_KEYS = [];
for (let i = 0; i < 12; i++) {
  KEYPAD_KEYS.push({
    id: `key${i}`,
    label: ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'DEL'][i],
    x: 548 + (i % 3) * 66,
    y: 308 + Math.floor(i / 3) * 54,
    w: 56, h: 44,
  });
}

function backdrop(c, title, subtitle) {
  c.fillStyle = grad(c, 0, TOP, 0, INV_Y, [[0, '#10262f'], [1, '#08141c']]);
  c.fillRect(0, TOP, W, INV_Y - TOP);
  c.fillStyle = radial(c, 640, 320, 60, 760, [[0, 'rgba(255,217,138,0.16)'], [1, 'rgba(0,0,0,0)']]);
  c.fillRect(0, TOP, W, INV_Y - TOP);
  shadowText(c, title, 640, TOP + 28, 29, PAL.cream, 'center');
  if (subtitle) shadowText(c, subtitle, 640, TOP + 55, 15.5, 'rgba(242,228,196,0.78)', 'center', 'italic 600');
}

function button(c, x, y, w, h, label, active = true, hover = false) {
  fillRR(c, x, y, w, h, 10, hover ? '#7a5130' : active ? '#553619' : '#33241a');
  strokeRR(c, x, y, w, h, 10, active ? PAL.brass : 'rgba(201,151,63,0.35)', 2);
  shadowText(c, label, x + w / 2, y + h / 2, 19, active ? PAL.cream : 'rgba(242,228,196,0.45)', 'center');
}

function drawDesk(c, S, t, hover) {
  backdrop(c, 'The Clockmaker’s Desk', 'Sketches, a globe, and one drawer that matters');
  // Globe.
  circle(c, 330, 292, 86, grad(c, 262, 220, 398, 366, [[0, '#4a93a5'], [1, '#1d4450']]));
  c.save();
  c.beginPath(); c.arc(330, 292, 86, 0, Math.PI * 2); c.clip();
  c.fillStyle = '#c9a86a';
  c.beginPath(); c.ellipse(298, 262, 44, 28, 0.5, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.ellipse(374, 326, 36, 22, -0.4, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.ellipse(340, 352, 26, 13, 0.2, 0, Math.PI * 2); c.fill();
  c.strokeStyle = 'rgba(242,228,196,0.35)';
  for (let i = -2; i <= 2; i++) {
    c.beginPath(); c.ellipse(330, 292, 86, Math.abs(i) * 26 + 8, 0, 0, Math.PI * 2); c.stroke();
  }
  c.restore();
  ring(c, 330, 292, 86, PAL.brassLo, 3);
  line(c, 330, 378, 330, 404, PAL.brassLo, 7);
  fillRR(c, 282, 402, 96, 10, 5, PAL.woodLo);
  if (!S.moths.includes('globe')) drawMoth(c, 398, 228, 17, PAL.brassHi, t * 2.2);
  shadowText(c, 'brass globe', 330, 432, 15, 'rgba(242,228,196,0.8)', 'center', 'italic 600');
  // Papers.
  c.save();
  c.translate(653, 302); c.rotate(-0.05);
  fillRR(c, -105, -64, 210, 128, 4, PAL.paper);
  drawGear(c, -52, -6, 34, 9, '#7a6a45', 0.4);
  drawGear(c, 6, 22, 22, 8, '#7a6a45', 1.1);
  for (let i = 0; i < 4; i++) line(c, 34, -40 + i * 22, 92, -40 + i * 22, '#7a6a45', 2.5);
  shadowText(c, 'gear studies', 0, 52, 14, '#7a6a45', 'center', 'italic 600');
  c.restore();
  // Torch.
  if (!S.items.includes('torch')) {
    c.save();
    c.translate(931, 316); c.rotate(0.3);
    fillRR(c, -62, -17, 82, 34, 8, '#3a3f4a');
    fillRR(c, 20, -24, 38, 48, 8, PAL.uv);
    circle(c, 56, 0, 13, '#d9c8ff');
    c.restore();
    shadowText(c, 'UV torch — take it', 931, 382, 16, '#c9a8ff', 'center');
  } else {
    shadowText(c, S.flags.torchPowered ? 'torch: powered ✓' : 'torch: in your pocket, dead', 931, 330, 16, 'rgba(242,228,196,0.75)', 'center', 'italic 600');
  }
  // Drawer.
  fillRR(c, 300, 408, 680, 142, 8, grad(c, 300, 408, 980, 550, [[0, '#65401f'], [1, '#422812']]));
  strokeRR(c, 300, 408, 680, 142, 8, 'rgba(240,198,106,0.4)', 2.5);
  if (!S.flags.drawerOpen) {
    circle(c, 640, 479, 17, PAL.brassHi);
    ring(c, 640, 479, 17, PAL.brassLo, 3);
    shadowText(c, 'click to open the drawer', 640, 522, 17, PAL.cream, 'center', 'italic 600');
  } else {
    fillRR(c, 322, 426, 636, 106, 6, '#1d1006');
    if (!S.items.includes('screwdriver')) {
      drawItemIcon(c, 'screwdriver', 470, 479, 44);
      shadowText(c, 'screwdriver', 470, 522, 15, PAL.cream, 'center');
    }
    if (!S.items.includes('note')) {
      drawItemIcon(c, 'note', 640, 476, 40);
      shadowText(c, 'torn note', 640, 522, 15, PAL.cream, 'center');
    }
    if (S.items.includes('screwdriver') && S.items.includes('note')) {
      shadowText(c, 'empty but for pencil shavings', 640, 479, 17, 'rgba(242,228,196,0.7)', 'center', 'italic 600');
    }
  }
  if (hover) {
    const spot = CLOSEUP_HOTSPOTS.desk.find((h) => h.id === hover);
    if (spot && spot.id !== 'back') strokeRR(c, spot.x - 3, spot.y - 3, spot.w + 6, spot.h + 6, 10, 'rgba(255,217,138,0.8)', 2.5);
  }
}

function drawPainting(c, S, t) {
  const uv = S.selected === 'torch' && S.flags.torchPowered;
  backdrop(c, '“Thirteen Minutes to Midnight”', uv ? CLUES.paintingUV : 'A clue hidden in plain sight — count what the room shows you');
  fillRR(c, 240, 104, 800, 452, 6, grad(c, 240, 104, 1040, 556, [[0, '#8a6420'], [0.5, '#c9973f'], [1, '#6e4e16']]));
  starField(c, 258, 122, 764, 416, t, uv);
  strokeRR(c, 258, 122, 764, 416, 3, 'rgba(0,0,0,0.55)', 3);
  if (uv) {
    c.fillStyle = 'rgba(120,70,255,0.10)';
    c.fillRect(258, 122, 764, 416);
    shadowText(c, 'ULTRAVIOLET', 640, 574, 18, '#c9a8ff', 'center');
  } else if (S.items.includes('torch')) {
    shadowText(c, S.flags.torchPowered ? 'Select the UV torch, then look again.' : 'The torch in your pocket is dead. It needs a battery.', 640, 574, 17, 'rgba(242,228,196,0.85)', 'center', 'italic 600');
  }
  if (!S.moths.includes('frame')) drawMoth(c, 1044, 142, 20, PAL.brassHi, t * 2);
}

function drawClock(c, S, t, hover) {
  backdrop(c, 'The Grandfather Clock', S.flags.clockWound ? 'Ticking again — midnight struck, and something clicked below' : CLUES.clock);
  fillRR(c, 470, 88, 340, 528, 14, grad(c, 470, 0, 810, 0, [[0, '#4a2d17'], [0.5, '#6e4622'], [1, '#38200f']]));
  drawGear(c, 516, 126, 24, 8, PAL.brass, t * 0.2);
  drawGear(c, 764, 126, 24, 8, PAL.brass, -t * 0.2);
  const wound = S.flags.clockWound;
  clockFace(c, 640, 236, 128, wound ? 0 : ((11 + 47 / 60) / 12) * Math.PI * 2,
    wound ? Math.sin(t * 0.5) * 0.02 : (47 / 60) * Math.PI * 2);
  shadowText(c, wound ? '12:00 — the chime that came' : '11:47 — thirteen minutes to midnight', 640, 392, 19, PAL.cream, 'center');
  // Pendulum window.
  fillRR(c, 560, 408, 160, 104, 8, 'rgba(16,28,40,0.9)');
  const swing = wound ? Math.sin(t * 2.4) * 0.4 : 0.3;
  const px = 640 + Math.sin(swing) * 78;
  const py = 418 + Math.cos(swing) * 78;
  line(c, 640, 412, px, py, PAL.brass, 4);
  circle(c, px, py + 8, 21, PAL.brassHi);
  ring(c, px, py + 8, 21, PAL.brassLo, 2);
  strokeRR(c, 560, 408, 160, 104, 8, 'rgba(240,198,106,0.35)', 2);
  button(c, 860, 300, 250, 64, S.flags.clockWound ? 'Wound ✓' : 'Wind the clock', !S.flags.clockWound, hover === 'windClock');
  shadowText(c, S.items.includes('winding') ? 'winding key in hand' : 'needs a winding key', 985, 388, 15, 'rgba(242,228,196,0.8)', 'center', 'italic 600');
  // Compartment.
  fillRR(c, 500, 526, 280, 74, 8, wound ? '#1d1006' : '#4a2d17');
  strokeRR(c, 500, 526, 280, 74, 8, 'rgba(240,198,106,0.4)', 2);
  if (wound && !S.items.includes('fragA') && !S.items.includes('masterkey')) {
    drawItemIcon(c, 'fragA', 640, 556, 30);
    shadowText(c, 'half a key — take it', 640, 588, 15, PAL.cream, 'center');
  } else {
    shadowText(c, wound ? 'compartment empty' : 'a seam in the base…', 640, 563, 16, 'rgba(242,228,196,0.75)', 'center', 'italic 600');
  }
}

function drawBooksView(c, S, t) {
  backdrop(c, 'The Bookshelf', 'Horology, locks, and one book that is not a book');
  fillRR(c, 170, 104, 940, 500, 10, '#2c1a0c');
  fillRR(c, 186, 118, 908, 472, 6, '#1a0f05');
  drawBooks(c, 210, 128, 860, 1, 21, 1.35);
  // Middle shelf with the two special books.
  drawBooks(c, 210, 286, 180, 1, 33, 1.85);
  drawBooks(c, 510, 286, 290, 1, 47, 1.85);
  drawBooks(c, 924, 286, 146, 1, 59, 1.85);
  // Horology & Locks.
  fillRR(c, 400, 292, 88, 188, 5, '#24505c');
  strokeRR(c, 400, 292, 88, 188, 5, PAL.brassHi, 2.5);
  drawGear(c, 444, 338, 20, 8, PAL.brassHi, 0.3);
  drawSymbol(c, 'moon', 444, 392, 17, PAL.cream);
  drawKey(c, 444, 442, 20, PAL.brassHi, -0.5);
  shadowText(c, 'HOROLOGY', 444, 500, 14, PAL.cream, 'center');
  shadowText(c, '& LOCKS', 444, 518, 14, PAL.cream, 'center');
  // Hollow book.
  fillRR(c, 814, 292, 88, 188, 5, '#6e2434');
  strokeRR(c, 814, 292, 88, 188, 5, 'rgba(240,198,106,0.6)', 2);
  shadowText(c, 'TICK', 858, 330, 17, PAL.cream, 'center');
  shadowText(c, 'TOCK', 858, 356, 17, PAL.cream, 'center');
  if (!S.items.includes('oil')) {
    drawItemIcon(c, 'oil', 858, 430, 30);
    shadowText(c, 'rattles…', 858, 500, 14, PAL.glow, 'center', 'italic 700');
  } else {
    shadowText(c, 'hollow', 858, 440, 14, 'rgba(242,228,196,0.7)', 'center', 'italic 600');
  }
  drawBooks(c, 210, 486, 860, 1, 71, 1.0);
  if (S.flags.bookRead) {
    fillRR(c, 300, 548, 680, 52, 10, 'rgba(10,14,22,0.88)');
    strokeRR(c, 300, 548, 680, 52, 10, PAL.brassLo, 2);
    shadowText(c, CLUES.book, 640, 574, 18, PAL.cream, 'center', 'italic 600');
  }
}

function drawSafe(c, S, t, hover) {
  backdrop(c, 'The Dial Safe', S.flags.safeOpen ? 'Open. The gear inside was worth the rust.' : 'Clock-time opens it: hour, minute, midnight');
  fillRR(c, 400, 108, 480, 500, 18, grad(c, 400, 0, 880, 0, [[0, '#3d4a54'], [0.5, '#5d6f78'], [1, '#2c383f']]));
  strokeRR(c, 400, 108, 480, 500, 18, '#141e26', 4);
  for (const [bx, by] of [[428, 136], [852, 136], [428, 580], [852, 580]]) {
    circle(c, bx, by, 10, PAL.steelLo);
    line(c, bx - 6, by, bx + 6, by, '#22303a', 3);
  }
  if (S.flags.safeOpen) {
    fillRR(c, 448, 150, 384, 340, 12, '#0d141b');
    if (!S.items.includes('gear') && !S.flags.gearInBox) {
      drawGear(c, 640, 300, 74, 9, PAL.brassHi, t * 0.15);
      shadowText(c, 'a brass gear — take it', 640, 420, 20, PAL.cream, 'center');
    } else {
      shadowText(c, 'empty, smelling of oil and secrets', 640, 320, 18, 'rgba(242,228,196,0.75)', 'center', 'italic 600');
    }
    return;
  }
  // The great dial: 0..59, like the minutes of the stopped clock.
  const cx = 640, cy = 328, r = 158;
  circle(c, cx, cy, r + 14, '#22303a');
  circle(c, cx, cy, r, grad(c, cx - r, cy - r, cx + r, cy + r, [[0, '#aebfc9'], [0.55, '#7d929e'], [1, '#4d5f6b']]));
  ring(c, cx, cy, r, '#22303a', 4);
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    const major = i % 5 === 0;
    line(c, cx + Math.sin(a) * (r - (major ? 26 : 15)), cy - Math.cos(a) * (r - (major ? 26 : 15)),
      cx + Math.sin(a) * (r - 6), cy - Math.cos(a) * (r - 6), '#22303a', major ? 4 : 2);
    if (major) text(c, String(i), cx + Math.sin(a) * (r - 48), cy - Math.cos(a) * (r - 48), 21, '#22303a', 'center', '700', 'Arial, sans-serif');
  }
  // Pointer at top, dial value under it.
  c.beginPath();
  c.moveTo(cx - 13, cy - r - 26); c.lineTo(cx + 13, cy - r - 26); c.lineTo(cx, cy - r + 2);
  c.closePath(); c.fillStyle = PAL.redHi; c.fill();
  const a = (S.dial / 60) * Math.PI * 2;
  line(c, cx, cy, cx + Math.sin(a) * (r - 34), cy - Math.cos(a) * (r - 34), PAL.redHi, 6);
  circle(c, cx, cy, 30, grad(c, cx - 30, cy - 30, cx + 30, cy + 30, [[0, PAL.brassHi], [1, PAL.brassLo]]));
  ring(c, cx, cy, 30, PAL.brassLo, 3);
  text(c, String(S.dial).padStart(2, '0'), cx, cy, 30, '#2a1a0c', 'center', '700', '"Courier New", monospace');
  button(c, 330, 286, 84, 84, '−', true, hover === 'dialMinus');
  button(c, 866, 286, 84, 84, '+', true, hover === 'dialPlus');
  // Entered combination slots.
  for (let i = 0; i < 3; i++) {
    const sx = 548 + i * 72;
    fillRR(c, sx, 500, 60, 44, 8, '#0d2b33');
    strokeRR(c, sx, 500, 60, 44, 8, i === S.dialEntered.length ? PAL.brassHi : PAL.steelLo, 2.5);
    text(c, S.dialEntered[i] === undefined ? '··' : String(S.dialEntered[i]).padStart(2, '0'),
      sx + 30, 522, 24, '#7fe3d0', 'center', '700', '"Courier New", monospace');
  }
  shadowText(c, SAFE_COMBO.map(() => '??').join(' – ') + '  ·  hour – minute – midnight', 640, 566, 15, 'rgba(242,228,196,0.75)', 'center', 'italic 600');
  button(c, 330, 512, 150, 58, 'Lock in', S.dialEntered.length < 3, hover === 'dialEnter');
  button(c, 800, 512, 150, 58, 'Pull handle', true, hover === 'safeHandle');
  if (!S.flags.dialOiled) shadowText(c, 'The dial is rusted stiff. It will not turn — yet.', 640, 596, 17, PAL.glow, 'center', 'italic 700');
}

function drawDoor(c, S, t, hover) {
  backdrop(c, 'The Door — Three Locks', 'Padlock, keypad and symbol rings. All three, or dawn finds you here.');
  fillRR(c, 150, 128, 980, 488, 12, grad(c, 150, 0, 1130, 0, [[0, '#5e3d20'], [0.5, '#77512a'], [1, '#4a2d17']]));
  for (const px of [180, 500, 820]) {
    fillRR(c, px, 144, 280, 448, 8, 'rgba(0,0,0,0.15)');
    strokeRR(c, px, 144, 280, 448, 8, 'rgba(240,198,106,0.25)', 2);
  }
  // Padlock panel.
  shadowText(c, 'I · PADLOCK', 306, 176, 21, S.flags.padlockOpen ? PAL.green : PAL.cream, 'center');
  fillRR(c, 238, 300, 136, 26, 5, PAL.steelLo);
  c.strokeStyle = PAL.steel;
  c.lineWidth = 15;
  c.beginPath();
  if (S.flags.padlockOpen) c.arc(306, 338, 44, Math.PI * 1.02, Math.PI * 2.2);
  else c.arc(306, 338, 44, Math.PI, 0);
  c.stroke();
  fillRR(c, 240, 330, 132, 112, 14, grad(c, 240, 330, 372, 442, [[0, PAL.brassHi], [1, PAL.brassLo]]));
  strokeRR(c, 240, 330, 132, 112, 14, PAL.brassLo, 3);
  circle(c, 306, 376, 15, '#2a1a0c');
  line(c, 306, 376, 306, 406, '#2a1a0c', 11);
  shadowText(c, S.flags.padlockOpen ? 'OPEN ✓' : S.items.includes('masterkey') ? 'select the master key, click here' : 'wants a master key', 306, 482, 16, S.flags.padlockOpen ? PAL.green : 'rgba(242,228,196,0.85)', 'center', 'italic 600');
  // Keypad panel.
  shadowText(c, 'II · KEYPAD', 640, 176, 21, S.flags.keypadOpen ? PAL.green : PAL.cream, 'center');
  fillRR(c, 520, 196, 240, 330, 14, '#1c2831');
  strokeRR(c, 520, 196, 240, 330, 14, PAL.steelLo, 3);
  fillRR(c, 544, 218, 192, 62, 8, S.flags.keypadOpen ? '#173d28' : '#0d2b33');
  strokeRR(c, 544, 218, 192, 62, 8, 'rgba(127,227,208,0.4)', 2);
  text(c, S.flags.keypadOpen ? 'OPEN ✓' : (S.code.padEnd(4, '·')).split('').join(' '),
    640, 250, 38, S.flags.keypadOpen ? PAL.green : '#7fe3d0', 'center', '700', '"Courier New", monospace');
  for (const key of KEYPAD_KEYS) {
    const isHover = hover === key.id;
    fillRR(c, key.x, key.y, key.w, key.h, 8, isHover ? '#4a6070' : '#33424e');
    strokeRR(c, key.x, key.y, key.w, key.h, 8, 'rgba(143,163,176,0.5)', 1.5);
    text(c, key.label, key.x + key.w / 2, key.y + key.h / 2, 22, PAL.cream, 'center', '700', 'Arial, sans-serif');
  }
  shadowText(c, 'four digits, counted in stars', 640, 552, 15, 'rgba(242,228,196,0.8)', 'center', 'italic 600');
  // Symbol rings panel.
  shadowText(c, 'III · SYMBOL RINGS', 1020, 176, 21, S.flags.ringsOpen ? PAL.green : PAL.cream, 'center');
  const numerals = ['I', 'II', 'III'];
  for (let i = 0; i < 3; i++) {
    const cx = 904 + i * 116;
    const cy = 320;
    circle(c, cx, cy, 56, grad(c, cx - 56, cy - 56, cx + 56, cy + 56, [[0, '#8a6420'], [0.55, '#c9973f'], [1, '#5e430f']]));
    ring(c, cx, cy, 56, PAL.brassHi, 3);
    ring(c, cx, cy, 44, 'rgba(42,26,12,0.55)', 2);
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      circle(c, cx + Math.sin(a) * 50, cy - Math.cos(a) * 50, 2.6, '#2a1a0c');
    }
    drawSymbol(c, RING_SYMBOLS[S.rings[i]], cx, cy, 30, S.flags.ringsOpen ? '#173d28' : '#2a1a0c');
    shadowText(c, numerals[i], cx, 404, 18, PAL.cream, 'center');
    shadowText(c, RING_SYMBOLS[S.rings[i]].toUpperCase(), cx, 432, 15, 'rgba(242,228,196,0.85)', 'center');
  }
  shadowText(c, S.flags.ringsOpen ? 'OPEN ✓' : 'click a ring to turn it', 1020, 482, 16, S.flags.ringsOpen ? PAL.green : 'rgba(242,228,196,0.85)', 'center', 'italic 600');
  // Handle.
  const allOpen = S.flags.padlockOpen && S.flags.keypadOpen && S.flags.ringsOpen;
  button(c, 226, 516, 160, 52, allOpen ? 'ESCAPE →' : 'Handle', allOpen, hover === 'handle');
  if (!allOpen) shadowText(c, 'all three locks first', 306, 584, 14, 'rgba(242,228,196,0.65)', 'center', 'italic 600');
}

function drawMusic(c, S, t, hover) {
  backdrop(c, 'The Music Box', 'A dancer, a missing gear, and a tune with something inside it');
  // Glass dome and dancer.
  c.save();
  c.beginPath(); c.arc(640, 392, 150, Math.PI, 0); c.closePath();
  c.fillStyle = 'rgba(180,220,235,0.13)';
  c.fill();
  c.clip();
  const spin = S.flags.gearInBox ? Math.sin(t * 2.2) * 22 : 0;
  circle(c, 640 + spin, 272, 19, PAL.cream);
  c.beginPath();
  c.moveTo(640 + spin, 292); c.lineTo(596 + spin, 392); c.lineTo(684 + spin, 392);
  c.closePath();
  c.fillStyle = grad(c, 596, 292, 684, 392, [[0, '#f2c9d8'], [1, '#c97e9c']]);
  c.fill();
  line(c, 640 + spin, 306, 604 + spin, 268, PAL.cream, 7);
  line(c, 640 + spin, 306, 678 + spin, 262, PAL.cream, 7);
  if (S.flags.gearInBox) {
    for (let i = 0; i < 7; i++) {
      const a = t * 1.4 + i * 0.9;
      drawStar(c, 640 + Math.cos(a) * 104, 322 + Math.sin(a) * 58, 7, PAL.glow, 4);
    }
  }
  c.restore();
  c.strokeStyle = 'rgba(200,230,240,0.55)';
  c.lineWidth = 3;
  c.beginPath(); c.arc(640, 392, 150, Math.PI, 0); c.stroke();
  line(c, 540, 300, 580, 250, 'rgba(255,255,255,0.25)', 10);
  // Box body and gear slot.
  fillRR(c, 452, 392, 376, 150, 12, grad(c, 452, 392, 828, 542, [[0, '#93333f'], [1, '#521722']]));
  strokeRR(c, 452, 392, 376, 150, 12, PAL.brassLo, 3);
  fillRR(c, 452, 392, 376, 26, 12, '#a83d4b');
  if (S.flags.gearInBox) {
    drawGear(c, 640, 478, 42, 9, PAL.brassHi, t * 0.9);
    shadowText(c, 'the gear turns…', 640, 532, 15, PAL.cream, 'center', 'italic 600');
  } else {
    circle(c, 640, 478, 44, 'rgba(0,0,0,0.35)');
    ring(c, 640, 478, 44, 'rgba(240,198,106,0.6)', 2.5);
    shadowText(c, 'empty gear slot', 640, 478, 16, 'rgba(242,228,196,0.85)', 'center', 'italic 600');
    shadowText(c, S.items.includes('gear') ? 'select the gear, click the slot' : 'it wants a nine-tooth gear', 640, 532, 15, 'rgba(242,228,196,0.8)', 'center', 'italic 600');
  }
  // Winding stem.
  drawKey(c, 945, 430, 46, PAL.brassHi, -0.4);
  button(c, 860, 478, 170, 58, 'Wind it', S.flags.gearInBox, hover === 'windMusic');
  shadowText(c, S.items.includes('winding') ? 'winding key in hand' : 'needs the winding key', 945, 556, 15, 'rgba(242,228,196,0.8)', 'center', 'italic 600');
  if (S.items.includes('fragB') || S.items.includes('masterkey')) {
    shadowText(c, 'the tune popped a drawer: half a key was inside', 640, 578, 17, PAL.green, 'center', 'italic 700');
  }
}

export function drawCloseup(c, S, t, hover) {
  if (S.view === 'desk') drawDesk(c, S, t, hover);
  else if (S.view === 'painting') drawPainting(c, S, t);
  else if (S.view === 'clock') drawClock(c, S, t, hover);
  else if (S.view === 'books') drawBooksView(c, S, t);
  else if (S.view === 'safe') drawSafe(c, S, t, hover);
  else if (S.view === 'door') drawDoor(c, S, t, hover);
  else if (S.view === 'music') drawMusic(c, S, t, hover);
  button(c, BACK.x, BACK.y, BACK.w, BACK.h, '← Room', true, hover === 'back');
}
