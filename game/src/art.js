// Shared drawing helpers, palette and item icons for The Clockmaker's Vault.
// Everything is painted on canvas at runtime: no image files, no fonts, no network.

export const W = 1280;
export const H = 720;
export const TOP = 54;          // HUD bar height
export const INV_Y = 626;       // inventory strip starts here

export const PAL = {
  ink: '#0a0e16', wall: '#17303a', wallHi: '#1f4250', wallLo: '#0e2129',
  wood: '#5a3a22', woodHi: '#7a5130', woodLo: '#3c2513',
  brass: '#c9973f', brassHi: '#f0c66a', brassLo: '#8a6420',
  cream: '#f2e4c4', paper: '#e8d9b0', red: '#8e2f3a', redHi: '#b84552',
  teal: '#2e7d86', glow: '#ffd98a', uv: '#9a6bff', green: '#57c785',
  steel: '#8fa3b0', steelLo: '#4d5f6b', night: '#101c33',
};

export function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

export function fillRR(c, x, y, w, h, r, style) {
  rr(c, x, y, w, h, r);
  c.fillStyle = style;
  c.fill();
}

export function strokeRR(c, x, y, w, h, r, style, lw = 2) {
  rr(c, x, y, w, h, r);
  c.strokeStyle = style;
  c.lineWidth = lw;
  c.stroke();
}

export function grad(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [at, col] of stops) g.addColorStop(at, col);
  return g;
}

export function radial(c, x, y, r0, r1, stops) {
  const g = c.createRadialGradient(x, y, r0, x, y, r1);
  for (const [at, col] of stops) g.addColorStop(at, col);
  return g;
}

export function text(c, str, x, y, size, color, align = 'left', weight = '600', font = 'Georgia, "Times New Roman", serif') {
  c.fillStyle = color;
  c.font = `${weight} ${size}px ${font}`;
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.fillText(str, x, y);
}

export function shadowText(c, str, x, y, size, color, align = 'left', weight = '700') {
  c.save();
  c.shadowColor = 'rgba(0,0,0,0.75)';
  c.shadowBlur = 6;
  c.shadowOffsetY = 2;
  text(c, str, x, y, size, color, align, weight);
  c.restore();
}

export function circle(c, x, y, r, style) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fillStyle = style;
  c.fill();
}

export function ring(c, x, y, r, style, lw = 3) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.strokeStyle = style;
  c.lineWidth = lw;
  c.stroke();
}

export function line(c, x0, y0, x1, y1, style, lw = 2) {
  c.beginPath();
  c.moveTo(x0, y0);
  c.lineTo(x1, y1);
  c.strokeStyle = style;
  c.lineWidth = lw;
  c.lineCap = 'round';
  c.stroke();
}

// Deterministic pseudo-random from a seed, so dust and stars never flicker between frames.
export function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function drawGear(c, x, y, r, teeth, style, angle = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.fillStyle = style;
  for (let i = 0; i < teeth; i++) {
    c.save();
    c.rotate((i / teeth) * Math.PI * 2);
    c.fillRect(-r * 0.14, -r * 1.18, r * 0.28, r * 0.34);
    c.restore();
  }
  c.beginPath();
  c.arc(0, 0, r, 0, Math.PI * 2);
  c.fill();
  // Hub hole painted dark (never punched through: the gear sits on furniture, not sky).
  c.beginPath();
  c.arc(0, 0, r * 0.38, 0, Math.PI * 2);
  c.fillStyle = 'rgba(20,12,6,0.88)';
  c.fill();
  c.beginPath();
  c.arc(0, 0, r * 0.16, 0, Math.PI * 2);
  c.fillStyle = style;
  c.fill();
  c.restore();
}

export function drawKey(c, x, y, s, style, angle = -0.5) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.strokeStyle = style;
  c.lineWidth = s * 0.16;
  c.beginPath();
  c.arc(-s * 0.55, 0, s * 0.42, 0, Math.PI * 2);
  c.stroke();
  line(c, -s * 0.15, 0, s * 0.85, 0, style, s * 0.16);
  line(c, s * 0.55, 0, s * 0.55, s * 0.34, style, s * 0.14);
  line(c, s * 0.85, 0, s * 0.85, s * 0.42, style, s * 0.14);
  c.restore();
}

export function drawMoon(c, x, y, r, style) {
  c.save();
  c.fillStyle = style;
  c.beginPath();
  c.arc(x, y, r, Math.PI * 0.35, Math.PI * 1.65);
  c.arc(x + r * 0.55, y, r * 0.82, Math.PI * 1.5, Math.PI * 0.5, true);
  c.closePath();
  c.fill();
  c.restore();
}

export function drawStar(c, x, y, r, style, points = 5) {
  c.save();
  c.translate(x, y);
  c.fillStyle = style;
  c.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    if (i === 0) c.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
    else c.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  c.closePath();
  c.fill();
  c.restore();
}

export function drawEye(c, x, y, r, style) {
  c.save();
  c.strokeStyle = style;
  c.lineWidth = r * 0.16;
  c.beginPath();
  c.moveTo(x - r, y);
  c.quadraticCurveTo(x, y - r * 0.95, x + r, y);
  c.quadraticCurveTo(x, y + r * 0.95, x - r, y);
  c.stroke();
  circle(c, x, y, r * 0.34, style);
  c.restore();
}

export function drawSymbol(c, name, x, y, r, style) {
  if (name === 'moon') drawMoon(c, x, y, r, style);
  else if (name === 'gear') drawGear(c, x, y, r * 0.82, 8, style, 0.2);
  else if (name === 'key') drawKey(c, x, y, r * 0.95, style, -0.6);
  else if (name === 'star') drawStar(c, x, y, r, style);
  else if (name === 'eye') drawEye(c, x, y, r, style);
}

export function drawMoth(c, x, y, s, style, flap = 0) {
  c.save();
  c.translate(x, y);
  c.fillStyle = style;
  const w = Math.sin(flap) * 0.25 + 0.85;
  for (const dir of [-1, 1]) {
    c.save();
    c.scale(dir * w, 1);
    c.beginPath();
    c.ellipse(s * 0.55, -s * 0.28, s * 0.62, s * 0.34, -0.5, 0, Math.PI * 2);
    c.fill();
    c.beginPath();
    c.ellipse(s * 0.45, s * 0.3, s * 0.48, s * 0.26, 0.55, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }
  c.fillStyle = PAL.woodLo;
  c.beginPath();
  c.ellipse(0, 0, s * 0.16, s * 0.52, 0, 0, Math.PI * 2);
  c.fill();
  c.restore();
}

// One icon per inventory item, drawn inside a slot centred on (x, y) with radius r.
export function drawItemIcon(c, id, x, y, r) {
  c.save();
  if (id === 'screwdriver') {
    c.translate(x, y); c.rotate(-0.7);
    fillRR(c, -r * 0.85, -r * 0.2, r * 0.8, r * 0.4, r * 0.18, PAL.redHi);
    fillRR(c, -r * 0.05, -r * 0.09, r * 0.95, r * 0.18, 2, PAL.steel);
  } else if (id === 'note') {
    fillRR(c, x - r * 0.55, y - r * 0.75, r * 1.1, r * 1.5, 3, PAL.paper);
    for (let i = 0; i < 4; i++) line(c, x - r * 0.38, y - r * 0.42 + i * r * 0.3, x + r * 0.38, y - r * 0.42 + i * r * 0.3, '#7a6a45', 2);
  } else if (id === 'torch') {
    c.translate(x, y); c.rotate(-0.6);
    fillRR(c, -r * 0.8, -r * 0.22, r * 1.05, r * 0.44, 4, '#3a3f4a');
    fillRR(c, r * 0.25, -r * 0.34, r * 0.5, r * 0.68, 4, PAL.uv);
    circle(c, r * 0.72, 0, r * 0.2, '#d9c8ff');
  } else if (id === 'battery') {
    fillRR(c, x - r * 0.62, y - r * 0.34, r * 1.1, r * 0.68, 4, '#2c6e4f');
    fillRR(c, x + r * 0.48, y - r * 0.16, r * 0.2, r * 0.32, 2, PAL.steel);
    text(c, '+', x - r * 0.35, y, r * 0.7, PAL.cream, 'center', '700', 'Arial, sans-serif');
  } else if (id === 'winding') {
    drawKey(c, x, y, r * 0.9, PAL.brassHi, -0.4);
    ring(c, x - r * 0.55, y - r * 0.45, r * 0.3, PAL.brassHi, 3);
  } else if (id === 'oil') {
    fillRR(c, x - r * 0.42, y - r * 0.3, r * 0.84, r * 1.05, 5, '#7a4a1e');
    c.beginPath();
    c.moveTo(x - r * 0.12, y - r * 0.3); c.lineTo(x + r * 0.5, y - r * 0.85); c.lineTo(x + r * 0.62, y - r * 0.78); c.lineTo(x + r * 0.14, y - r * 0.3);
    c.closePath(); c.fillStyle = PAL.brass; c.fill();
    circle(c, x, y + r * 0.22, r * 0.24, PAL.glow);
  } else if (id === 'gear') {
    drawGear(c, x, y, r * 0.72, 9, PAL.brassHi, 0.3);
  } else if (id === 'fragA' || id === 'fragB') {
    c.translate(x, y); c.rotate(id === 'fragA' ? -0.5 : 0.5);
    c.strokeStyle = PAL.brassHi; c.lineWidth = r * 0.17;
    c.beginPath(); c.arc(-r * 0.4, 0, r * 0.38, 0, Math.PI * 2); c.stroke();
    line(c, 0, 0, r * 0.55, 0, PAL.brassHi, r * 0.17);
    line(c, r * 0.55, 0, r * 0.75, r * 0.25, PAL.brassHi, r * 0.14);
  } else if (id === 'masterkey') {
    drawKey(c, x, y, r * 1.0, PAL.brassHi, -0.45);
    drawStar(c, x - r * 0.55, y - r * 0.5, r * 0.22, PAL.glow);
  } else if (id === 'moth') {
    drawMoth(c, x, y, r * 0.85, PAL.brassHi, 1);
  }
  c.restore();
}
