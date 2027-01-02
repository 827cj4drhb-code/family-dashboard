// Nudge: all the drawing. Everything is drawn in units where one floor square is 1 x 1.
(function () {
'use strict';
const INK = '#2b1d33', TAU = Math.PI * 2;
const AREAS = [
  { name: 'Billy Button Flats', floor: '#f0d695', floor2: '#e6c87f', top: '#7dba4f', top2: '#6aa842', face: '#a8713f', face2: '#8a5830', edge: '#4f8a33' },
  { name: 'Stringybark Gully', floor: '#dca873', floor2: '#d09a63', top: '#3f8a72', top2: '#347a64', face: '#7c4a36', face2: '#643828', edge: '#22594a' },
  { name: 'Old Copper Diggings', floor: '#f2b98d', floor2: '#e8a97a', top: '#b5533a', top2: '#a3462f', face: '#74303a', face2: '#5c2430', edge: '#7c3126' },
  { name: 'Crystal Hollow', floor: '#a9b4ee', floor2: '#99a5e4', top: '#4c3f94', top2: '#413583', face: '#2f2767', face2: '#251e54', edge: '#2c2466' },
  { name: 'The Grumbling Heart', floor: '#8d6a7c', floor2: '#815f71', top: '#3b2338', top2: '#321c30', face: '#c2402a', face2: '#8f2a25', edge: '#1f1020' }
];
const PAINTS = [
  { name: 'Fire red', need: 0, a: '#e8432f', b: '#b72c22' }, { name: 'Lagoon', need: 4, a: '#1fb5b0', b: '#138583' },
  { name: 'Plum', need: 10, a: '#9a56d6', b: '#6f38a6' }, { name: 'Banana', need: 16, a: '#ffcf33', b: '#dc9f14' },
  { name: 'Racer', need: 24, a: '#2f7df0', b: '#1f57b5', deco: 'stripe' }, { name: 'Ladybird', need: 32, a: '#f04a3a', b: '#b82a24', deco: 'spots' },
  { name: 'Night sky', need: 40, a: '#2f3478', b: '#1d2052', deco: 'stars' }, { name: 'Solid gold', need: 48, a: '#ffd75e', b: '#c98a10', deco: 'shine' }
];
function rnd(seed) { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function blob(c, x, y, rx, ry) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); }
function fs(c, fill, lw) { if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { c.strokeStyle = INK; c.lineWidth = lw; c.lineJoin = c.lineCap = 'round'; c.stroke(); } }

// ---- Nudge, seen from above, centred on 0,0. dir 0 up, 1 right, 2 down, 3 left (can be between while turning)
function nudge(c, paintIx, dir, roll, t, push) {
  const P = PAINTS[paintIx] || PAINTS[0], lw = 0.045;
  c.save(); c.fillStyle = 'rgba(30,12,36,.28)'; blob(c, 0.02, 0.09, 0.46, 0.44); c.fill();
  c.rotate(dir * Math.PI / 2);
  for (const s of [-1, 1]) { // tracks
    c.save(); rr(c, s * 0.32 - 0.12, -0.36, 0.24, 0.76, 0.1); fs(c, '#4b3d52', lw); c.clip();
    c.strokeStyle = '#85758c'; c.lineWidth = 0.045;
    for (let i = -1; i < 7; i++) { const y = -0.4 + ((i + roll * 2) % 7) * 0.13; c.beginPath(); c.moveTo(s * 0.32 - 0.09, y); c.lineTo(s * 0.32 + 0.09, y); c.stroke(); }
    c.restore(); rr(c, s * 0.32 - 0.12, -0.36, 0.24, 0.76, 0.1); fs(c, null, lw);
  }
  // blade and arms
  const bl = push ? -0.02 : 0;
  c.strokeStyle = INK; c.lineWidth = 0.11; c.beginPath(); c.moveTo(-0.2, -0.2); c.lineTo(-0.2, -0.42 + bl); c.moveTo(0.2, -0.2); c.lineTo(0.2, -0.42 + bl); c.stroke();
  c.beginPath(); c.moveTo(-0.47, -0.49 + bl); c.quadraticCurveTo(0, -0.4 + bl, 0.47, -0.49 + bl); c.lineTo(0.45, -0.37 + bl); c.quadraticCurveTo(0, -0.29 + bl, -0.45, -0.37 + bl); c.closePath(); fs(c, '#fff0cf', lw);
  // body
  rr(c, -0.26, -0.28, 0.52, 0.64, 0.16); fs(c, P.b, lw);
  c.save(); rr(c, -0.24, -0.26, 0.48, 0.56, 0.14); c.clip(); c.fillStyle = P.a; c.fillRect(-0.3, -0.3, 0.6, 0.56);
  if (P.deco === 'stripe') { c.fillStyle = '#fff'; c.fillRect(-0.075, -0.3, 0.05, 0.7); c.fillRect(0.025, -0.3, 0.05, 0.7); }
  if (P.deco === 'spots') { c.fillStyle = INK; for (const [x, y] of [[-0.18, 0.03], [0.18, 0.03], [-0.16, 0.24], [0.16, 0.24]]) { blob(c, x, y, 0.055, 0.055); c.fill(); } }
  if (P.deco === 'stars') { c.fillStyle = '#ffe9a8'; for (const [x, y, r] of [[-0.18, 0.02, 0.03], [0.17, 0.08, 0.022], [-0.15, 0.2, 0.02], [0.19, 0.22, 0.03], [0, -0.24, 0.02]]) { blob(c, x, y, r, r); c.fill(); } }
  if (P.deco === 'shine') { c.fillStyle = 'rgba(255,255,255,.65)'; c.save(); c.rotate(0.6); c.fillRect(-0.16, -0.5, 0.09, 1); c.fillRect(-0.03, -0.5, 0.035, 1); c.restore(); }
  c.restore();
  // cab roof
  rr(c, -0.17, 0.04, 0.34, 0.26, 0.08); fs(c, '#fff0cf', lw); rr(c, -0.11, 0.1, 0.22, 0.14, 0.05); fs(c, '#8fd6e8', 0.03);
  blob(c, 0.2, -0.0, 0.045, 0.045); fs(c, '#6a5a70', 0.03);
  // eyes look ahead
  const shut = (t % 3.7) < 0.12;
  for (const s of [-1, 1]) {
    blob(c, s * 0.115, -0.13, 0.105, shut ? 0.02 : 0.115); fs(c, '#fff', 0.035);
    if (!shut) { blob(c, s * 0.105, -0.17, 0.05, 0.055); fs(c, INK); blob(c, s * 0.105 + 0.02, -0.19, 0.016, 0.016); fs(c, '#fff'); }
  }
  c.restore();
}

// ---- a boulder. mood: awake, asleep, stuck
function boulder(c, seed, mood, t, look) {
  const R = rnd(seed + 7), n = 9, pts = [];
  for (let i = 0; i < n; i++) { const a = i / n * TAU, r = 0.405 + R() * 0.045; pts.push([Math.cos(a) * r, Math.sin(a) * r * 0.97]); }
  const path = () => { c.beginPath(); for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; i ? c.quadraticCurveTo(p[0], p[1], m[0], m[1]) : c.moveTo(m[0], m[1]); } c.quadraticCurveTo(pts[0][0], pts[0][1], (pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2); c.closePath(); };
  const sl = mood === 'asleep', base = sl ? '#9fd8b4' : '#cfc8d6', dark = sl ? '#6fb18e' : '#a097ac', hi = sl ? '#c6efd2' : '#ebe6ee';
  c.save();
  if (sl) c.scale(1 + Math.sin(t * 1.8 + seed) * 0.014, 1 + Math.sin(t * 1.8 + seed) * 0.022);
  else { c.fillStyle = 'rgba(30,12,36,.3)'; blob(c, 0.03, 0.13, 0.43, 0.38); c.fill(); }
  path(); fs(c, base); c.save(); c.clip();
  c.fillStyle = dark; c.beginPath(); c.rect(-1, -1, 2, 2); c.ellipse(-0.05, -0.09, 0.42, 0.4, 0, 0, TAU, true); c.fill();
  c.fillStyle = hi; blob(c, -0.15, -0.27, 0.15, 0.07); c.fill(); blob(c, 0.06, -0.31, 0.04, 0.03); c.fill();
  c.strokeStyle = dark; c.lineWidth = 0.035; c.beginPath(); c.moveTo(0.3, -0.25); c.lineTo(0.22, -0.16); c.lineTo(0.28, -0.09); c.moveTo(-0.34, 0.2); c.lineTo(-0.25, 0.24); c.stroke();
  c.restore(); path(); fs(c, null, 0.05);
  const fy = 0.02;
  if (sl) {
    c.strokeStyle = INK; c.lineWidth = 0.04; c.beginPath(); c.arc(-0.14, fy, 0.065, 0.15, Math.PI - 0.15); c.stroke(); c.beginPath(); c.arc(0.14, fy, 0.065, 0.15, Math.PI - 0.15); c.stroke();
    c.fillStyle = 'rgba(240,110,110,.5)'; blob(c, -0.25, 0.13, 0.055, 0.035); c.fill(); blob(c, 0.25, 0.13, 0.055, 0.035); c.fill();
    c.beginPath(); c.arc(0, 0.12, 0.05, 0.2, Math.PI - 0.2); c.stroke();
  } else {
    const lx = look ? look[0] * 0.03 : 0, ly = look ? look[1] * 0.03 : 0, shut = ((t + seed * 0.7) % 4.3) < 0.12;
    for (const s of [-1, 1]) { blob(c, s * 0.14, fy, 0.085, shut ? 0.015 : 0.095); fs(c, '#fff', 0.03); if (!shut) { blob(c, s * 0.14 + lx, fy + ly, 0.042, 0.046); fs(c, INK); } }
    c.strokeStyle = INK; c.lineWidth = 0.04; c.beginPath();
    if (mood === 'stuck') { c.arc(0, 0.25, 0.07, Math.PI + 0.3, -0.3); c.moveTo(-0.24, -0.1); c.lineTo(-0.1, -0.16); c.moveTo(0.24, -0.1); c.lineTo(0.1, -0.16); }
    else { c.moveTo(-0.06, 0.2); c.lineTo(0.06, 0.2); c.moveTo(-0.23, -0.13); c.lineTo(-0.09, -0.1); c.moveTo(0.23, -0.13); c.lineTo(0.09, -0.1); }
    c.stroke();
    if (mood === 'stuck') { c.beginPath(); c.moveTo(0.33, -0.34); c.quadraticCurveTo(0.43, -0.18, 0.33, -0.16); c.quadraticCurveTo(0.23, -0.18, 0.33, -0.34); fs(c, '#6cc8f0', 0.03); }
  }
  c.restore();
}

function vent(c, t, seed) {
  blob(c, 0, 0.03, 0.4, 0.36); fs(c, '#8b6a5c', 0.045);
  blob(c, 0, 0.0, 0.37, 0.32); fs(c, '#c79a7c');
  const g = 0.5 + 0.5 * Math.sin(t * 2.4 + seed);
  blob(c, 0, 0.03, 0.27, 0.23); fs(c, '#5a1f22', 0.04);
  blob(c, 0, 0.06, 0.21, 0.165); fs(c, '#f2602a'); blob(c, 0, 0.08, 0.13 + g * 0.03, 0.09 + g * 0.02); fs(c, '#ffd04a');
}
function puff(c, x, y, r, a) { c.globalAlpha = a; c.fillStyle = '#fff'; blob(c, x, y, r, r); c.fill(); c.globalAlpha = 1; }
function star(c, r, fill, lw) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.5 : r; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); fs(c, fill, lw); }

// ---- scenery for the high ground, one picture per area
function decor(c, area, R) {
  const k = R();
  if (area === 0) {
    if (k < 0.45) for (let i = 0; i < 3; i++) { const x = (i - 1) * 0.2, y = R() * 0.16; c.strokeStyle = '#3f7a2a'; c.lineWidth = 0.045; c.beginPath(); c.moveTo(x, 0.3); c.lineTo(x, y - 0.08); c.stroke(); blob(c, x, y - 0.12, 0.09, 0.09); fs(c, '#ffd338', 0.03); }
    else if (k < 0.75) { c.strokeStyle = '#4f8a33'; c.lineWidth = 0.05; c.beginPath(); for (const x of [-0.14, 0, 0.14]) { c.moveTo(x * 0.5, 0.15); c.lineTo(x, -0.1); } c.stroke(); }
    else { blob(c, 0, 0.1, 0.34, 0.26); fs(c, '#4f9638', 0.04); blob(c, -0.07, 0, 0.16, 0.1); fs(c, '#8fcc5c'); }
  } else if (area === 1) {
    if (k < 0.55) { c.fillStyle = 'rgba(20,40,40,.28)'; blob(c, 0.08, 0.16, 0.5, 0.42); c.fill(); for (const [x, y, r, f] of [[-0.18, 0.08, 0.3, '#2f7460'], [0.2, 0.06, 0.3, '#2f7460'], [0, -0.14, 0.32, '#5aa585']]) { blob(c, x, y, r, r); fs(c, f, 0.04); } blob(c, -0.07, -0.24, 0.13, 0.08); fs(c, '#8fcfae'); }
    else if (k < 0.8) { blob(c, 0, 0, 0.24, 0.2); fs(c, '#caa27a', 0.045); blob(c, 0, 0, 0.13, 0.1); fs(c, null, 0.025); }
    else { c.strokeStyle = '#8fcfae'; c.lineWidth = 0.05; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(0, 0.18); c.quadraticCurveTo((i - 2) * 0.08, -0.12, (i - 2) * 0.17, -0.1 + Math.abs(i - 2) * 0.1); c.stroke(); } }
  } else if (area === 2) {
    if (k < 0.45) { c.beginPath(); c.moveTo(-0.34, 0.2); c.lineTo(-0.22, -0.14); c.lineTo(0.06, -0.28); c.lineTo(0.3, -0.08); c.lineTo(0.36, 0.2); c.closePath(); fs(c, '#d2724a', 0.045); c.beginPath(); c.moveTo(-0.22, -0.14); c.lineTo(0.06, -0.28); c.lineTo(0.3, -0.08); c.lineTo(0.02, 0); c.closePath(); fs(c, '#f0a06a'); c.strokeStyle = '#3ec7a8'; c.lineWidth = 0.05; c.beginPath(); c.moveTo(-0.16, 0.06); c.lineTo(-0.02, 0.13); c.stroke(); }
    else if (k < 0.7) { c.lineWidth = 0.1; c.strokeStyle = '#6b3b2c'; c.beginPath(); c.moveTo(-0.3, 0.14); c.lineTo(0.3, -0.06); c.moveTo(-0.24, -0.12); c.lineTo(0.28, 0.16); c.stroke(); }
    else { c.strokeStyle = '#8b3c2a'; c.lineWidth = 0.05; c.beginPath(); c.moveTo(-0.3, 0); c.quadraticCurveTo(0, -0.12, 0.3, 0.03); c.stroke(); }
  } else if (area === 3) {
    const tall = k < 0.55 ? 1 : 0.55, hue = R() < 0.5 ? ['#7fe3f0', '#3fb4d6', '#d5fbff'] : ['#f08fe0', '#c257c0', '#ffd9f8'];
    for (const [x, h, w] of [[-0.18, 0.32, 0.12], [0.2, 0.26, 0.11], [0, 0.56, 0.16]]) { const H = h * tall, b = 0.2; c.beginPath(); c.moveTo(x - w, b); c.lineTo(x - w, b - H); c.lineTo(x, b - H - 0.15); c.lineTo(x + w, b - H); c.lineTo(x + w, b); c.closePath(); fs(c, hue[1], 0.04); c.beginPath(); c.moveTo(x - w, b); c.lineTo(x - w, b - H); c.lineTo(x, b - H - 0.15); c.lineTo(x, b); c.closePath(); fs(c, hue[0]); c.fillStyle = hue[2]; c.fillRect(x - w * 0.7, b - H * 0.9, w * 0.28, H * 0.5); }
  } else {
    if (k < 0.6) { const p = [[-0.4, 0.1], [-0.14, -0.06], [0.05, 0.12], [0.38, -0.08]]; for (const [col, w] of [['#c2402a', 0.15], ['#ff9a2e', 0.07], ['#ffe07a', 0.025]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.moveTo(0.05, 0.12); c.lineTo(0.1, 0.34); c.stroke(); } }
    else { c.beginPath(); c.moveTo(-0.3, 0.22); c.lineTo(-0.12, -0.24); c.lineTo(0.04, 0.02); c.lineTo(0.16, -0.14); c.lineTo(0.32, 0.22); c.closePath(); fs(c, '#57324d', 0.045); c.fillStyle = '#7c4c6a'; c.beginPath(); c.moveTo(-0.3, 0.22); c.lineTo(-0.12, -0.24); c.lineTo(-0.08, 0.2); c.fill(); }
  }
}

// ---- the room: floor cut into the high ground. Fills the whole canvas; ox,oy is where square 0,0 sits, u the size of a square
function room(c, L, area, W, H, ox, oy, u, seed) {
  const A = AREAS[area], R = rnd(seed * 31 + 5), isF = (x, y) => x >= 0 && y >= 0 && x < L.w && y < L.h && !L.wall[y * L.w + x];
  c.fillStyle = A.top; c.fillRect(0, 0, W, H);
  c.save(); c.translate(ox, oy); c.scale(u, u);
  const x0 = Math.floor(-ox / u) - 1, x1 = Math.ceil((W - ox) / u) + 1, y0 = Math.floor(-oy / u) - 1, y1 = Math.ceil((H - oy) / u) + 1;
  c.fillStyle = A.top2; for (let i = 0; i < 46; i++) { blob(c, x0 + R() * (x1 - x0), y0 + R() * (y1 - y0), 0.3 + R() * 1.1, 0.2 + R() * 0.5); c.fill(); }
  const cells = []; for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) if (isF(x, y)) cells.push([x, y]);
  const pathF = (up) => { c.beginPath(); for (const [x, y] of cells) c.rect(x, y - up, 1, 1 + up); };
  const F = 0.36; // how tall the cut bank looks
  c.lineJoin = 'round';
  pathF(F); c.strokeStyle = INK; c.lineWidth = 0.26; c.stroke(); c.strokeStyle = A.edge; c.lineWidth = 0.17; c.stroke();
  c.fillStyle = A.face; c.fill();
  for (const [x, y] of cells) if (!isF(x, y - 1)) { // bank
    c.fillStyle = A.face2; c.fillRect(x, y - 0.13, 1, 0.13);
    if (area === 4) { c.fillStyle = '#ff9a2e'; c.fillRect(x, y - 0.1, 1, 0.07); }
    c.strokeStyle = A.face2; c.lineWidth = 0.04; c.beginPath(); const a = R() * 0.5 + 0.1; c.moveTo(x + a, y - F + 0.06); c.lineTo(x + a + 0.05, y - 0.16); c.moveTo(x + a + 0.35, y - F + 0.1); c.lineTo(x + a + 0.32, y - 0.18); c.stroke();
  }
  pathF(0); c.fillStyle = A.floor; c.fill();
  c.save(); pathF(0); c.clip();
  for (const [x, y] of cells) { if ((x + y) % 2) { c.fillStyle = A.floor2; rr(c, x + 0.03, y + 0.03, 0.94, 0.94, 0.14); c.fill(); }
    c.fillStyle = 'rgba(43,29,51,.1)'; for (let i = 0; i < 2; i++) { blob(c, x + R(), y + R(), 0.05, 0.035); c.fill(); }
    c.fillStyle = 'rgba(43,20,51,.22)'; if (!isF(x, y - 1)) c.fillRect(x, y, 1, 0.13); if (!isF(x - 1, y)) c.fillRect(x, y, 0.09, 1); }
  c.restore();
  // scenery, kept off the room and off the bank
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const r = R(), ring = [0, 1].some(d => isF(x, y + d)) , near = isF(x - 1, y) || isF(x + 1, y) || isF(x, y - 1);
    if (ring || r > (near ? 0.35 : 0.42)) continue;
    c.save(); c.translate(x + 0.5 + (near ? 0 : (R() - 0.5) * 0.3), y + 0.45 + (near ? 0 : (R() - 0.5) * 0.2)); if (near) c.scale(0.68, 0.68); decor(c, area, R); c.restore();
  }
  c.restore();
}
window.ART = { AREAS, PAINTS, INK, nudge, boulder, vent, puff, star, room, decor, rnd, blob, fs };
})();
