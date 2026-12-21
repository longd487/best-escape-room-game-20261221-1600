// The room in a single frame: bookshelf, star painting, grandfather clock, desk, dial safe,
// music box, rug, fern and the door with its three locks. Painted fresh every frame.
import { PAL, W, TOP, INV_Y, rr, fillRR, strokeRR, grad, radial, text, shadowText, circle, ring, line, seeded, drawGear, drawKey, drawMoon, drawStar, drawMoth, drawSymbol } from './art.js';
import { RING_SYMBOLS } from './puzzles.js';

export const ROOM_HOTSPOTS = [
  { id: 'books', x: 56, y: 96, w: 210, h: 430, label: 'Bookshelf' },
  { id: 'painting', x: 318, y: 96, w: 252, h: 196, label: 'Star painting' },
  { id: 'clock', x: 606, y: 84, w: 118, h: 452, label: 'Grandfather clock — stopped at 11:47' },
  { id: 'vent', x: 758, y: 116, w: 86, h: 64, label: 'Wall vent' },
  { id: 'lamp', x: 876, y: 238, w: 76, h: 128, label: 'Desk lamp' },
  { id: 'desk', x: 724, y: 356, w: 238, h: 196, label: 'Clockmaker’s desk' },
  { id: 'safe', x: 978, y: 392, w: 104, h: 150, label: 'Dial safe' },
  { id: 'door', x: 1104, y: 92, w: 148, h: 452, label: 'The door — three locks' },
  { id: 'plant', x: 282, y: 420, w: 86, h: 130, label: 'Fern in a brass pot' },
  { id: 'music', x: 430, y: 418, w: 160, h: 122, label: 'Music box' },
  { id: 'rug', x: 360, y: 536, w: 520, h: 76, label: 'Burgundy rug' },
];

function wallpaper(c) {
  c.fillStyle = grad(c, 0, TOP, 0, 480, [[0, PAL.wallHi], [0.55, PAL.wall], [1, PAL.wallLo]]);
  c.fillRect(0, TOP, W, 426);
  // Damask diamonds, barely there.
  c.save();
  c.strokeStyle = 'rgba(240,198,106,0.07)';
  c.lineWidth = 1.5;
  for (let x = 30; x < W; x += 62) {
    for (let y = TOP + 26; y < 470; y += 62) {
      c.beginPath();
      c.moveTo(x, y - 16); c.lineTo(x + 16, y); c.lineTo(x, y + 16); c.lineTo(x - 16, y);
      c.closePath(); c.stroke();
      circle(c, x, y, 2, 'rgba(240,198,106,0.10)');
    }
  }
  c.restore();
  // Wainscot and skirting.
  c.fillStyle = '#12262e';
  c.fillRect(0, 428, W, 52);
  c.fillStyle = PAL.brassLo;
  c.fillRect(0, 428, W, 3);
  for (let x = 24; x < W; x += 128) strokeRR(c, x, 438, 104, 32, 3, 'rgba(240,198,106,0.16)', 2);
}

function floor(c) {
  c.fillStyle = grad(c, 0, 480, 0, INV_Y, [[0, '#4a2f1a'], [1, '#2a190c']]);
  c.fillRect(0, 480, W, INV_Y - 480);
  const rand = seeded(77);
  for (let i = 0; i < 9; i++) {
    const y = 492 + i * 16;
    line(c, 0, y, W, y, 'rgba(0,0,0,0.35)', 2);
    for (let j = 0; j < 7; j++) {
      const x = rand() * W;
      line(c, x, y, x - 26, y + 16, 'rgba(0,0,0,0.28)', 2);
    }
  }
  c.fillStyle = radial(c, 640, 520, 60, 720, [[0, 'rgba(255,217,138,0.14)'], [1, 'rgba(0,0,0,0)']]);
  c.fillRect(0, 480, W, INV_Y - 480);
}

function rug(c, S) {
  c.save();
  c.beginPath();
  c.moveTo(392, 540); c.lineTo(848, 540); c.lineTo(900, 612); c.lineTo(340, 612);
  c.closePath();
  c.fillStyle = grad(c, 0, 540, 0, 612, [[0, '#7c2733'], [1, '#521722']]);
  c.fill();
  c.clip();
  c.strokeStyle = 'rgba(240,198,106,0.55)';
  c.lineWidth = 3;
  c.strokeRect(386, 548, 468, 56);
  const rand = seeded(9);
  for (let i = 0; i < 26; i++) {
    const x = 400 + rand() * 440;
    const y = 552 + rand() * 48;
    c.save();
    c.translate(x, y);
    c.rotate(Math.PI / 4);
    c.strokeStyle = 'rgba(242,228,196,0.5)';
    c.lineWidth = 1.6;
    c.strokeRect(-6, -6, 12, 12);
    c.restore();
  }
  if (S.flags.rugLifted) {
    // Chalk clue showing where the corner was folded back.
    c.fillStyle = 'rgba(20,12,8,0.55)';
    c.beginPath();
    c.moveTo(340, 612); c.lineTo(452, 612); c.lineTo(392, 552);
    c.closePath(); c.fill();
    shadowText(c, '“Count what the room', 356, 584, 15, 'rgba(242,228,196,0.92)');
    shadowText(c, 'shows you.”', 356, 603, 15, 'rgba(242,228,196,0.92)');
  }
  c.restore();
}

const BOOK_COLORS = ['#7c2733', '#24505c', '#6b4a1e', '#3c5a34', '#4a2f5e', '#8e5a24', '#274156', '#6e2434'];

export function drawBooks(c, x, y, w, rows, seed = 4, scale = 1) {
  const rand = seeded(seed);
  for (let row = 0; row < rows; row++) {
    let bx = x;
    const shelfY = y + row * 104 * scale;
    while (bx < x + w - 16 * scale) {
      const bw = (13 + rand() * 12) * scale;
      const bh = (66 + rand() * 22) * scale;
      const col = BOOK_COLORS[Math.floor(rand() * BOOK_COLORS.length)];
      fillRR(c, bx, shelfY + 88 * scale - bh, bw, bh, 2, col);
      c.fillStyle = 'rgba(240,198,106,0.75)';
      c.fillRect(bx + 2, shelfY + 88 * scale - bh + 8 * scale, bw - 4, 2.4);
      c.fillRect(bx + 2, shelfY + 88 * scale - bh + 15 * scale, bw - 4, 1.6);
      bx += bw + 2.5 * scale;
    }
    c.fillStyle = PAL.woodLo;
    c.fillRect(x - 6, shelfY + 88 * scale, w + 12, 9 * scale);
    c.fillStyle = PAL.woodHi;
    c.fillRect(x - 6, shelfY + 88 * scale, w + 12, 3 * scale);
  }
}

function bookshelf(c) {
  fillRR(c, 56, 96, 210, 430, 6, grad(c, 56, 0, 266, 0, [[0, '#4a2d17'], [0.5, '#65401f'], [1, '#3c2513']]));
  fillRR(c, 68, 108, 186, 406, 4, '#241407');
  drawBooks(c, 76, 116, 170, 4, 4, 0.94);
  // A brass moth sleeps on the third shelf edge.
  strokeRR(c, 56, 96, 210, 430, 6, PAL.brassLo, 2);
}

export function starField(c, x, y, w, h, t, uv) {
  c.fillStyle = grad(c, x, y, x, y + h, [[0, '#0d1830'], [0.7, '#16294d'], [1, '#1d3559']]);
  c.fillRect(x, y, w, h);
  const rand = seeded(31);
  for (let i = 0; i < 90; i++) {
    const sx = x + rand() * w;
    const sy = y + rand() * h;
    const tw = 0.45 + 0.55 * Math.abs(Math.sin(t * 0.9 + i * 1.7));
    circle(c, sx, sy, 0.8 + rand() * 1.3, `rgba(255,244,214,${0.35 * tw})`);
  }
  // Hills and a clock tower silhouette.
  c.fillStyle = '#0a1220';
  c.beginPath();
  c.moveTo(x, y + h);
  c.quadraticCurveTo(x + w * 0.3, y + h * 0.72, x + w * 0.55, y + h * 0.88);
  c.quadraticCurveTo(x + w * 0.8, y + h * 0.74, x + w, y + h * 0.9);
  c.lineTo(x + w, y + h);
  c.closePath(); c.fill();
  const tx = x + w * 0.78;
  c.fillRect(tx, y + h * 0.42, w * 0.09, h * 0.5);
  c.beginPath();
  c.moveTo(tx - 4, y + h * 0.42); c.lineTo(tx + w * 0.045, y + h * 0.26); c.lineTo(tx + w * 0.09 + 4, y + h * 0.42);
  c.closePath(); c.fill();
  circle(c, tx + w * 0.045, y + h * 0.52, w * 0.032, uv ? '#d9c8ff' : PAL.cream);
  drawMoon(c, x + w * 0.16, y + h * 0.22, h * 0.13, uv ? '#e6dcff' : '#f6e7bd');
  // The counted stars: 4, 1, 7, 9 per quadrant — the keypad code, in plain sight.
  const counts = [4, 1, 7, 9];
  const quads = [[0.08, 0.1], [0.56, 0.1], [0.08, 0.52], [0.56, 0.52]];
  const srand = seeded(1234);
  counts.forEach((count, qi) => {
    const [qx, qy] = quads[qi];
    for (let i = 0; i < count; i++) {
      const sx = x + (qx + srand() * 0.34) * w;
      const sy = y + (qy + srand() * 0.3) * h;
      drawStar(c, sx, sy, uv ? 7 : 5.5, uv ? '#c9a8ff' : PAL.glow, 4);
    }
    if (uv) {
      shadowText(c, String(count), x + (qx + 0.19) * w, y + (qy + 0.2) * h, h * 0.3, 'rgba(190,150,255,0.95)', 'center', '700');
    }
  });
  if (uv) {
    c.strokeStyle = 'rgba(190,150,255,0.8)';
    c.lineWidth = 2.5;
    c.setLineDash([7, 6]);
    c.beginPath();
    c.moveTo(x + w * 0.27, y + h * 0.25);
    c.lineTo(x + w * 0.73, y + h * 0.25);
    c.lineTo(x + w * 0.27, y + h * 0.68);
    c.lineTo(x + w * 0.73, y + h * 0.68);
    c.stroke();
    c.setLineDash([]);
  }
}

function painting(c, S, t) {
  fillRR(c, 318, 96, 252, 196, 4, grad(c, 318, 96, 570, 292, [[0, '#8a6420'], [0.5, '#c9973f'], [1, '#6e4e16']]));
  starField(c, 330, 108, 228, 172, t, false);
  strokeRR(c, 330, 108, 228, 172, 2, 'rgba(0,0,0,0.5)', 2);
  shadowText(c, '“Thirteen Minutes to Midnight”', 444, 306, 14, 'rgba(242,228,196,0.85)', 'center', 'italic 600');
  if (!S.moths.includes('frame')) drawMoth(c, 556, 108, 11, PAL.brassHi, t * 2);
}

export function clockFace(c, cx, cy, r, hourAngle, minuteAngle) {
  circle(c, cx, cy, r, grad(c, cx, cy - r, cx, cy + r, [[0, '#f6ecd2'], [1, '#d9c69a']]));
  ring(c, cx, cy, r, PAL.brassLo, Math.max(3, r * 0.09));
  ring(c, cx, cy, r * 0.88, 'rgba(90,58,34,0.5)', 1.5);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const inner = i % 3 === 0 ? 0.74 : 0.82;
    line(c, cx + Math.sin(a) * r * inner, cy - Math.cos(a) * r * inner,
      cx + Math.sin(a) * r * 0.9, cy - Math.cos(a) * r * 0.9, PAL.woodLo, i % 3 === 0 ? 3.5 : 2);
  }
  const numerals = ['XII', 'III', 'VI', 'IX'];
  numerals.forEach((n, i) => {
    const a = (i / 4) * Math.PI * 2;
    text(c, n, cx + Math.sin(a) * r * 0.62, cy - Math.cos(a) * r * 0.62, r * 0.24, PAL.woodLo, 'center', '700');
  });
  // Hands.
  const hand = (angle, len, lw, col) => line(c, cx, cy, cx + Math.sin(angle) * len, cy - Math.cos(angle) * len, col, lw);
  hand(hourAngle, r * 0.52, Math.max(4, r * 0.09), '#2a1a0c');
  hand(minuteAngle, r * 0.78, Math.max(3, r * 0.06), '#2a1a0c');
  circle(c, cx, cy, r * 0.09, PAL.brass);
}

function grandfatherClock(c, S, t) {
  const x = 606, y = 84;
  fillRR(c, x, y, 118, 452, 8, grad(c, x, 0, x + 118, 0, [[0, '#4a2d17'], [0.5, '#6e4622'], [1, '#38200f']]));
  // Arched hood.
  c.beginPath();
  c.arc(x + 59, y + 62, 59, Math.PI, 0);
  c.fillStyle = '#5a3a1e';
  c.fill();
  drawGear(c, x + 24, y + 26, 13, 8, PAL.brass, t * 0.15);
  drawGear(c, x + 94, y + 26, 13, 8, PAL.brass, -t * 0.15);
  const wound = S.flags.clockWound;
  const hourA = wound ? 0 : ((11 + 47 / 60) / 12) * Math.PI * 2;
  const minA = wound ? Math.sin(t * 0.5) * 0.02 : (47 / 60) * Math.PI * 2;
  clockFace(c, x + 59, y + 78, 46, hourA, minA);
  // Glass waist with pendulum.
  fillRR(c, x + 18, y + 142, 82, 238, 6, 'rgba(16,28,40,0.85)');
  const swing = wound ? Math.sin(t * 2.4) * 0.42 : 0.3;
  const px = x + 59 + Math.sin(swing) * 128;
  const py = y + 160 + Math.cos(swing) * 128;
  line(c, x + 59, y + 152, px, py, PAL.brass, 3);
  circle(c, px, py + 12, 19, grad(c, px - 19, py, px + 19, py, [[0, PAL.brassHi], [1, PAL.brassLo]]));
  ring(c, px, py + 12, 19, PAL.brassLo, 2);
  // Weights.
  for (const wx of [x + 34, x + 84]) {
    line(c, wx, y + 148, wx, y + 262, 'rgba(201,151,63,0.6)', 2);
    fillRR(c, wx - 8, y + 262, 16, 52, 7, grad(c, wx - 8, 0, wx + 8, 0, [[0, PAL.brassHi], [1, PAL.brassLo]]));
  }
  strokeRR(c, x + 18, y + 142, 82, 238, 6, 'rgba(240,198,106,0.35)', 2);
  line(c, x + 26, y + 150, x + 52, y + 372, 'rgba(255,255,255,0.10)', 9);
  // Base panel; a compartment seam appears once wound.
  fillRR(c, x + 14, y + 392, 90, 48, 4, '#4a2d17');
  strokeRR(c, x + 14, y + 392, 90, 48, 4, 'rgba(240,198,106,0.3)', 2);
  if (wound) circle(c, x + 59, y + 416, 5, PAL.brassHi);
}

function vent(c, S) {
  fillRR(c, 758, 116, 86, 64, 4, S.flags.ventOpen ? '#0c141c' : '#33424e');
  if (!S.flags.ventOpen) {
    for (let i = 0; i < 4; i++) fillRR(c, 766, 126 + i * 13, 70, 6, 3, '#1c2831');
    for (const [sx, sy] of [[764, 122], [838, 122], [764, 174], [838, 174]]) {
      circle(c, sx, sy, 4, PAL.steel);
      line(c, sx - 3, sy, sx + 3, sy, PAL.steelLo, 1.6);
    }
  } else {
    shadowText(c, 'empty', 801, 148, 14, 'rgba(143,163,176,0.8)', 'center', 'italic 600');
  }
  strokeRR(c, 758, 116, 86, 64, 4, PAL.steelLo, 2);
}

function desk(c, S, t) {
  // Top surface with globe, papers and the UV torch.
  c.beginPath();
  c.moveTo(712, 386); c.lineTo(974, 386); c.lineTo(962, 356); c.lineTo(724, 356);
  c.closePath();
  c.fillStyle = grad(c, 0, 356, 0, 386, [[0, PAL.woodHi], [1, PAL.wood]]);
  c.fill();
  // Globe.
  circle(c, 764, 322, 30, grad(c, 740, 296, 790, 350, [[0, '#3d7d8c'], [1, '#1d4450']]));
  c.save();
  c.beginPath(); c.arc(764, 322, 30, 0, Math.PI * 2); c.clip();
  c.fillStyle = '#c9a86a';
  c.beginPath(); c.ellipse(752, 312, 15, 10, 0.5, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.ellipse(780, 334, 12, 8, -0.4, 0, Math.PI * 2); c.fill();
  c.restore();
  ring(c, 764, 322, 30, PAL.brassLo, 2);
  line(c, 764, 352, 764, 366, PAL.brassLo, 4);
  fillRR(c, 744, 364, 40, 6, 3, PAL.woodLo);
  if (!S.moths.includes('globe')) drawMoth(c, 788, 300, 10, PAL.brassHi, t * 2.2);
  // Papers with a gear sketch.
  c.save();
  c.translate(836, 368); c.rotate(-0.08);
  fillRR(c, -34, -12, 68, 24, 2, PAL.paper);
  drawGear(c, -14, 0, 8, 8, '#7a6a45', 0.4);
  for (let i = 0; i < 3; i++) line(c, 2, -7 + i * 7, 28, -7 + i * 7, '#7a6a45', 1.6);
  c.restore();
  // Torch waiting on the desk until taken.
  if (!S.items.includes('torch')) {
    c.save();
    c.translate(918, 372); c.rotate(0.25);
    fillRR(c, -26, -7, 34, 14, 4, '#3a3f4a');
    fillRR(c, 8, -10, 16, 20, 4, PAL.uv);
    c.restore();
  }
  // Body and drawer.
  fillRR(c, 724, 386, 238, 166, 5, grad(c, 724, 0, 962, 0, [[0, '#4a2d17'], [0.5, '#65401f'], [1, '#38200f']]));
  fillRR(c, 742, 404, 202, 58, 4, S.flags.drawerOpen ? '#241407' : '#553619');
  strokeRR(c, 742, 404, 202, 58, 4, 'rgba(240,198,106,0.35)', 2);
  if (S.flags.drawerOpen) shadowText(c, 'drawer open', 843, 433, 15, 'rgba(242,228,196,0.75)', 'center', 'italic 600');
  else { circle(c, 843, 433, 7, PAL.brassHi); ring(c, 843, 433, 7, PAL.brassLo, 2); }
  fillRR(c, 742, 476, 92, 62, 4, '#4a2d17');
  fillRR(c, 852, 476, 92, 62, 4, '#4a2d17');
  strokeRR(c, 742, 476, 92, 62, 4, 'rgba(240,198,106,0.22)', 2);
  strokeRR(c, 852, 476, 92, 62, 4, 'rgba(240,198,106,0.22)', 2);
}

function lamp(c, S, t) {
  const on = S.flags.lampOn;
  if (on) {
    const flicker = 0.92 + 0.08 * Math.sin(t * 11) * Math.sin(t * 3.7);
    c.fillStyle = radial(c, 914, 282, 8, 300 * flicker, [[0, 'rgba(255,217,138,0.5)'], [0.4, 'rgba(255,190,90,0.18)'], [1, 'rgba(255,190,90,0)']]);
    c.fillRect(600, TOP, 640, 500);
  }
  line(c, 914, 356, 914, 300, PAL.brassLo, 5);
  fillRR(c, 892, 352, 44, 8, 4, PAL.brassLo);
  c.beginPath();
  c.moveTo(884, 300); c.lineTo(944, 300); c.lineTo(930, 252); c.lineTo(898, 252);
  c.closePath();
  c.fillStyle = grad(c, 884, 252, 944, 300, [[0, on ? '#ffd98a' : '#6b5a3a'], [1, on ? '#e8a94e' : '#4a3d26']]);
  c.fill();
  if (on) circle(c, 914, 292, 9, '#fff3cf');
  if (!S.moths.includes('lamp')) drawMoth(c, 952, 262, 11, PAL.brassHi, t * 3);
}

function safe(c, S) {
  fillRR(c, 978, 392, 104, 150, 8, grad(c, 978, 0, 1082, 0, [[0, '#3d4a54'], [0.5, '#57686f'], [1, '#2c383f']]));
  strokeRR(c, 978, 392, 104, 150, 8, '#161f26', 3);
  fillRR(c, 990, 404, 80, 126, 6, S.flags.safeOpen ? '#10181f' : '#46565f');
  if (S.flags.safeOpen) {
    shadowText(c, 'open', 1030, 440, 16, PAL.green, 'center');
    drawGear(c, 1030, 486, 20, 9, 'rgba(201,151,63,0.35)', 0.4);
  } else {
    circle(c, 1030, 452, 27, grad(c, 1003, 425, 1057, 479, [[0, '#9fb2bd'], [1, '#54666f']]));
    ring(c, 1030, 452, 27, '#22303a', 3);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      line(c, 1030 + Math.sin(a) * 21, 452 - Math.cos(a) * 21, 1030 + Math.sin(a) * 25, 452 - Math.cos(a) * 25, '#22303a', 2);
    }
    line(c, 1030, 452, 1030 + Math.sin(S.dial / 60 * Math.PI * 2) * 19, 452 - Math.cos(S.dial / 60 * Math.PI * 2) * 19, PAL.redHi, 3.5);
    circle(c, 1030, 452, 6, PAL.brassHi);
    // Handle spokes.
    for (let i = 0; i < 3; i++) {
      const a = i * Math.PI * 2 / 3 + 0.5;
      line(c, 1030, 506, 1030 + Math.cos(a) * 17, 506 + Math.sin(a) * 17, PAL.steel, 5);
      circle(c, 1030 + Math.cos(a) * 17, 506 + Math.sin(a) * 17, 5, PAL.steel);
    }
    circle(c, 1030, 506, 7, PAL.brass);
    if (!S.flags.dialOiled) shadowText(c, 'rusted', 1030, 418, 13, 'rgba(232,169,78,0.9)', 'center', 'italic 700');
  }
}

function door(c, S) {
  const x = 1104, y = 92, w = 148, h = 452;
  fillRR(c, x - 10, y - 10, w + 20, h + 12, 6, '#2c1a0c');
  fillRR(c, x, y, w, h, 4, grad(c, x, 0, x + w, 0, [[0, '#5e3d20'], [0.5, '#77512a'], [1, '#4a2d17']]));
  for (const py of [y + 22, y + 168, y + 314]) {
    fillRR(c, x + 18, py, w - 36, 124, 4, 'rgba(0,0,0,0.16)');
    strokeRR(c, x + 18, py, w - 36, 124, 4, 'rgba(240,198,106,0.28)', 2);
  }
  // Lock 1: brass padlock on a hasp.
  fillRR(c, x + 52, y + 118, 44, 16, 3, PAL.steelLo);
  c.strokeStyle = PAL.steel;
  c.lineWidth = 6;
  c.beginPath();
  if (S.flags.padlockOpen) c.arc(x + 74, y + 146, 15, Math.PI * 1.05, Math.PI * 2.15);
  else c.arc(x + 74, y + 146, 15, Math.PI, 0);
  c.stroke();
  fillRR(c, x + 52, y + 142, 44, 38, 6, grad(c, x + 52, y + 142, x + 96, y + 180, [[0, PAL.brassHi], [1, PAL.brassLo]]));
  circle(c, x + 74, y + 158, 6, '#2a1a0c');
  line(c, x + 74, y + 158, x + 74, y + 170, '#2a1a0c', 5);
  shadowText(c, S.flags.padlockOpen ? 'PADLOCK OPEN' : 'PADLOCK', x + 74, y + 196, 13, S.flags.padlockOpen ? PAL.green : PAL.cream, 'center');
  // Lock 2: keypad plate.
  fillRR(c, x + 40, y + 238, 68, 84, 6, '#1c2831');
  strokeRR(c, x + 40, y + 238, 68, 84, 6, PAL.steelLo, 2);
  fillRR(c, x + 48, y + 246, 52, 18, 3, S.flags.keypadOpen ? '#173d28' : '#0d2b33');
  text(c, S.flags.keypadOpen ? 'OPEN' : (S.code.padEnd(4, '·')), x + 74, y + 256, 14, S.flags.keypadOpen ? PAL.green : '#7fe3d0', 'center', '700', '"Courier New", monospace');
  for (let r = 0; r < 3; r++) for (let col = 0; col < 3; col++) {
    fillRR(c, x + 48 + col * 19, y + 270 + r * 16, 15, 12, 2, '#33424e');
  }
  shadowText(c, 'KEYPAD', x + 74, y + 338, 13, S.flags.keypadOpen ? PAL.green : PAL.cream, 'center');
  // Lock 3: symbol rings.
  for (let i = 0; i < 3; i++) {
    const cx = x + 36 + i * 38;
    circle(c, cx, y + 392, 17, grad(c, cx - 17, y + 375, cx + 17, y + 409, [[0, '#8a6420'], [1, '#5e430f']]));
    ring(c, cx, y + 392, 17, PAL.brassHi, 2);
    drawSymbol(c, RING_SYMBOLS[S.rings[i]], cx, y + 392, 10, S.flags.ringsOpen ? '#173d28' : '#2a1a0c');
  }
  shadowText(c, S.flags.ringsOpen ? 'RINGS OPEN' : 'SYMBOL RINGS', x + 74, y + 426, 13, S.flags.ringsOpen ? PAL.green : PAL.cream, 'center');
  // Handle.
  circle(c, x + 16, y + 252, 7, PAL.brassHi);
  line(c, x + 16, y + 252, x + 34, y + 260, PAL.brass, 5);
}

function plant(c, S) {
  c.beginPath();
  c.moveTo(296, 500); c.lineTo(354, 500); c.lineTo(346, 550); c.lineTo(304, 550);
  c.closePath();
  c.fillStyle = grad(c, 296, 0, 354, 0, [[0, PAL.brass], [1, PAL.brassLo]]);
  c.fill();
  const rand = seeded(55);
  for (let i = 0; i < 15; i++) {
    const a = -Math.PI / 2 + (rand() - 0.5) * 1.9;
    const len = 52 + rand() * 46;
    const ex = 325 + Math.cos(a) * len;
    const ey = 502 + Math.sin(a) * len;
    c.strokeStyle = i % 2 ? '#2f6b3e' : '#3f8a4f';
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(325, 502);
    c.quadraticCurveTo(325 + Math.cos(a) * len * 0.5, 502 + Math.sin(a) * len * 0.7 - 12, ex, ey + 16);
    c.stroke();
    circle(c, ex, ey + 16, 4, '#57a866');
  }
  if (!S.flags.plantSearched) {
    // A glint in the soil: the winding key, half buried.
    drawKey(c, 338, 498, 15, PAL.brassHi, -0.9);
    drawStar(c, 352, 486, 6, PAL.glow, 4);
  }
}

function musicTable(c, S, t) {
  fillRR(c, 446, 492, 128, 10, 3, PAL.woodHi);
  for (const lx of [456, 552]) fillRR(c, lx, 502, 10, 44, 3, PAL.woodLo);
  // The box.
  fillRR(c, 458, 446, 104, 48, 5, grad(c, 458, 446, 562, 494, [[0, '#7c2733'], [1, '#521722']]));
  strokeRR(c, 458, 446, 104, 48, 5, PAL.brassLo, 2);
  fillRR(c, 458, 446, 104, 12, 5, '#93333f');
  drawGear(c, 510, 476, 13, 9, PAL.brassHi, S.flags.gearInBox ? t * 0.8 : 0.3);
  // Dancer under a glass dome.
  c.save();
  c.beginPath(); c.arc(510, 446, 30, Math.PI, 0); c.closePath();
  c.fillStyle = 'rgba(180,220,235,0.16)';
  c.fill();
  c.clip();
  const spin = S.flags.gearInBox ? Math.sin(t * 2) * 6 : 0;
  circle(c, 510 + spin, 414, 6, PAL.cream);
  c.beginPath();
  c.moveTo(510 + spin, 420); c.lineTo(496 + spin, 446); c.lineTo(524 + spin, 446);
  c.closePath();
  c.fillStyle = '#e8b7c8';
  c.fill();
  c.restore();
  c.strokeStyle = 'rgba(200,230,240,0.5)';
  c.lineWidth = 2;
  c.beginPath(); c.arc(510, 446, 30, Math.PI, 0); c.stroke();
  shadowText(c, 'music box', 510, 512, 13, 'rgba(242,228,196,0.8)', 'center', 'italic 600');
}

function dust(c, t) {
  const rand = seeded(2024);
  for (let i = 0; i < 46; i++) {
    const x = (rand() * W + t * (4 + rand() * 7)) % W;
    const y = TOP + 20 + rand() * 520 + Math.sin(t * 0.6 + i) * 7;
    circle(c, x, y, 1.3, 'rgba(255,233,190,0.30)');
  }
}

export function drawRoom(c, S, t, hoverId) {
  wallpaper(c);
  floor(c);
  rug(c, S);
  bookshelf(c);
  painting(c, S, t);
  grandfatherClock(c, S, t);
  vent(c, S);
  desk(c, S, t);
  lamp(c, S, t);
  safe(c, S);
  door(c, S);
  plant(c, S);
  musicTable(c, S, t);
  if (!S.flags.lampOn) {
    c.fillStyle = 'rgba(4,8,18,0.42)';
    c.fillRect(0, TOP, W, INV_Y - TOP);
    c.fillStyle = radial(c, 444, 194, 20, 260, [[0, 'rgba(160,190,255,0.20)'], [1, 'rgba(0,0,0,0)']]);
    c.fillRect(180, TOP, 540, 420);
  }
  dust(c, t);
  if (hoverId) {
    const spot = ROOM_HOTSPOTS.find((h) => h.id === hoverId);
    if (spot) {
      c.save();
      c.shadowColor = 'rgba(255,217,138,0.9)';
      c.shadowBlur = 16;
      strokeRR(c, spot.x - 3, spot.y - 3, spot.w + 6, spot.h + 6, 10, 'rgba(255,217,138,0.85)', 2.5);
      c.restore();
    }
  }
}
