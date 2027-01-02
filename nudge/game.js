// Nudge: the mountain map, driving and pushing, hints, saving.
(function () {
'use strict';
const $ = id => document.getElementById(id), S = SOLVER, A = ART, KEY = 'nudge-mountain-v1';
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const dprOf = () => Math.min(2, window.devicePixelRatio || 1);

// ---- saved progress. done[id] = {p: fewest pushes so far, s: 1 if the gold star is won}
let save = { done: {}, paint: 0, sound: true, all: false, cur: null };
try { save = Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* play without saving */ }
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* play without saving */ } };
const isDone = i => !!save.done[LEVELS[i].id];
const doneCount = () => LEVELS.filter((_, i) => isDone(i)).length;
// He can always leave up to two puzzles behind, so one hard one never blocks the road.
const isOpen = i => save.all || isDone(i) || LEVELS.slice(0, i).filter(v => !save.done[v.id]).length <= 2;
const firstOpen = () => { const i = LEVELS.findIndex((_, i) => !isDone(i)); return i < 0 ? LEVELS.length - 1 : i; };
SND.set(save.sound);

// ================= the mountain =================
let at = firstOpen(), spots = [], openStones = [];
function layout() {
  const w = $('hill').clientWidth, rowH = Math.max(128, Math.min(168, w * 0.19)), rows = [[4, 4], [3, 4, 3], [3, 4, 3], [3, 4, 3], [3, 4, 3]];
  const signH = 104, top = Math.max(330, w * 0.42), bottom = 70;
  const H = top + bottom + rows.reduce((s, r) => s + r.length * rowH + signH, 0);
  spots = []; const signs = []; let y = H - bottom, flip = false;
  rows.forEach((r, a) => {
    signs.push({ a, x: w / 2, y: y - signH * 0.42 }); y -= signH;
    r.forEach(n => { for (let k = 0; k < n; k++) { const f = (k + 0.5) / n, x = flip ? 1 - f : f; spots.push({ x: w * (0.09 + 0.82 * x), y: y - rowH / 2 + Math.sin(k * 2.1 + spots.length) * rowH * 0.1 }); } y -= rowH; flip = !flip; });
  });
  return { w, H, signs, top };
}
function paintHill(w, H, signs, top) {
  const cv = $('mapback'), d = Math.min(dprOf(), Math.sqrt(11e6 / (w * H))); cv.width = w * d; cv.height = H * d; cv.style.height = H + 'px';
  const c = cv.getContext('2d'), R = A.rnd(77); c.scale(d, d);
  const sky = c.createLinearGradient(0, 0, 0, top * 1.3); sky.addColorStop(0, '#2a1b45'); sky.addColorStop(0.55, '#8d3a5d'); sky.addColorStop(1, '#f08a4b'); c.fillStyle = sky; c.fillRect(0, 0, w, H);
  c.fillStyle = '#ffe9c0'; for (let i = 0; i < 40; i++) { A.blob(c, R() * w, R() * top * 0.5, 1.6, 1.6); c.fill(); }
  // the mountain's head, with its crater
  const cx = w / 2, hy = top * 0.34, hw = w * 0.2;
  const body = () => { c.beginPath(); c.moveTo(cx - hw, hy); c.bezierCurveTo(cx - w * 0.3, top * 0.7, cx - w * 0.42, top * 0.9, -20, top * 1.12); c.lineTo(-20, H); c.lineTo(w + 20, H); c.lineTo(w + 20, top * 1.12); c.bezierCurveTo(cx + w * 0.42, top * 0.9, cx + w * 0.3, top * 0.7, cx + hw, hy); c.closePath(); };
  const quiet = doneCount() === LEVELS.length;
  if (!quiet) for (let i = 13; i >= 0; i--) { const f = i / 14; A.blob(c, cx + Math.sin(i * 1.7) * w * 0.05 + f * w * 0.1, hy - f * hy * 1.25, w * (0.032 + f * 0.035), w * (0.032 + f * 0.035)); c.fillStyle = `rgb(${232 - f * 120},${214 - f * 130},${222 - f * 95})`; c.fill(); }
  body(); c.fillStyle = A.AREAS[4].top; c.fill(); c.save(); c.clip();
  for (let a = 3; a >= 0; a--) { // one band of country per area, each with a wavy top edge
    const y = signs[a + 1].y + 62; c.beginPath(); c.moveTo(-10, H); c.lineTo(-10, y);
    for (let x = 0; x <= w + 20; x += 20) c.lineTo(x, y + Math.sin(x / w * 11 + a * 2) * 13 + Math.sin(x / w * 27 + a) * 5);
    c.lineTo(w + 10, H); c.closePath(); c.fillStyle = A.AREAS[a].top; c.fill(); c.strokeStyle = A.AREAS[a].edge; c.lineWidth = 7; c.stroke();
  }
  c.restore(); body(); c.strokeStyle = A.INK; c.lineWidth = 6; c.stroke();
  A.blob(c, cx, hy, hw, hw * 0.2); A.fs(c, '#5a1f22', 6); A.blob(c, cx, hy + hw * 0.05, hw * 0.82, hw * 0.12); A.fs(c, quiet ? '#7c4c6a' : '#ff8a2e');
  // face
  const ey = top * 0.6, ex = w * 0.085, er = w * 0.042; c.lineCap = 'round';
  for (const s of [-1, 1]) {
    c.strokeStyle = A.INK; c.lineWidth = w * 0.011;
    if (quiet) { c.strokeStyle = '#ffe0c0'; c.beginPath(); c.arc(cx + s * ex, ey, er, 0.2, Math.PI - 0.2); c.stroke(); continue; }
    A.blob(c, cx + s * ex, ey, er, er * 1.05); A.fs(c, '#fff', 5); A.blob(c, cx + s * ex * 0.92, ey + er * 0.3, er * 0.45, er * 0.5); A.fs(c, A.INK);
    c.strokeStyle = A.INK; c.lineWidth = w * 0.02; c.beginPath(); c.moveTo(cx + s * ex * 1.65, ey - er * 1.45); c.lineTo(cx + s * ex * 0.4, ey - er * 0.75); c.stroke();
  }
  c.strokeStyle = quiet ? '#ffe0c0' : '#ff9a2e'; c.lineWidth = w * 0.012; c.beginPath();
  if (quiet) c.arc(cx, ey + er * 1.3, er * 0.7, 0.2, Math.PI - 0.2);
  else for (let i = 0; i <= 8; i++) c[i ? 'lineTo' : 'moveTo'](cx + (i - 4) * er * 0.5, ey + er * 2 + (i % 2 ? -er * 0.22 : er * 0.22));
  c.stroke();
  // the road
  const road = () => { c.beginPath(); c.moveTo(spots[0].x, H + 20); spots.forEach((p, i) => { const q = spots[i - 1]; if (!q) return c.lineTo(p.x, p.y); if (Math.abs(q.y - p.y) < 70) c.quadraticCurveTo((p.x + q.x) / 2, (p.y + q.y) / 2 + 16, p.x, p.y); else { const out = p.x > w / 2 ? 1 : -1; c.bezierCurveTo(q.x + out * w * 0.09, q.y - 30, p.x + out * w * 0.09, p.y + 30, p.x, p.y); } }); };
  c.lineJoin = c.lineCap = 'round'; road(); c.strokeStyle = A.INK; c.lineWidth = 50; c.stroke(); road(); c.strokeStyle = '#eccb94'; c.lineWidth = 40; c.stroke(); road(); c.strokeStyle = '#d3a970'; c.lineWidth = 4; c.setLineDash([2, 18]); c.stroke(); c.setLineDash([]);
  // scenery, clear of the road, signs and face
  const u = Math.max(44, w * 0.058), dense = []; for (let i = 1; i < spots.length; i++) for (let k = 0; k <= 4; k++) dense.push([spots[i - 1].x + (spots[i].x - spots[i - 1].x) * k / 4, spots[i - 1].y + (spots[i].y - spots[i - 1].y) * k / 4]);
  for (let i = 1; i < spots.length; i++) { const p = spots[i], q = spots[i - 1]; if (Math.abs(q.y - p.y) >= 70) for (let k = 0; k <= 6; k++) { const f = k / 6; dense.push([q.x + (p.x - q.x) * f + (p.x > w / 2 ? 1 : -1) * w * 0.27 * f * (1 - f), q.y + (p.y - q.y) * f]); } }
  for (let y = spots[0].y; y < H; y += 30) dense.push([spots[0].x, y]);
  const items = []; for (let i = 0; i < 1500 && items.length < 130; i++) {
    const x = R() * w, y = top * 1.08 + R() * (H - top * 1.08 - 30);
    if (dense.some(p => Math.hypot(p[0] - x, (p[1] - y) * 1.1) < u * 1.35) || signs.some(s => Math.abs(s.x - x) < 210 && Math.abs(s.y - y) < 60) || items.some(p => Math.hypot(p[0] - x, p[1] - y) < u * 1.05)) continue;
    let a = 0; while (a < 4 && y < signs[a + 1].y + 62) a++; if (a < 4 && y < signs[a + 1].y + 62 + u) continue; items.push([x, y, a]);
  }
  items.sort((p, q) => p[1] - q[1]).forEach(([x, y, a]) => { c.save(); c.translate(x, y); c.scale(u, u); A.decor(c, a, R); c.restore(); });
}
function drawStone(i, t) {
  const p = spots[i], cv = p.cv, c = cv.getContext('2d'), d = dprOf(), u = 72;
  if (cv.width !== 120 * d) { cv.width = 120 * d; cv.height = 130 * d; }
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.setTransform(d * u, 0, 0, d * u, 60 * d, 80 * d);
  if (isOpen(i) || isDone(i)) { c.save(); c.scale(1.12, 1.12); A.vent(c, t, i); c.restore(); }
  else { A.blob(c, 0, 0.03, 0.44, 0.38); A.fs(c, '#8b6a5c', 0.045); A.blob(c, 0, 0.03, 0.29, 0.23); A.fs(c, '#4a3440', 0.03); }
  if (isDone(i)) { c.save(); c.translate(0, -0.03); A.boulder(c, i, 'asleep', t); c.restore(); if (save.done[LEVELS[i].id].s) { c.save(); c.translate(0.42, -0.42); A.star(c, 0.24, '#ffc63d', 0.045); c.restore(); } }
  else if (isOpen(i)) for (let k = 0; k < 4; k++) { const f = (t * 0.45 + k / 4 + i * 0.3) % 1; A.puff(c, Math.sin(f * 5 + i) * 0.1, -0.05 - f * 0.75, 0.08 + f * 0.14, 0.75 * (1 - f)); }
}
function showMap(jump) {
  stopPlay(); $('play').hidden = true; $('map').hidden = $('top').hidden = false;
  const { w, H, signs, top } = layout(); $('hill').style.height = H + 'px'; paintHill(w, H, signs, top);
  const box = $('stones'); box.textContent = '';
  signs.forEach(s => { const e = document.createElement('div'); e.className = 'sign'; e.textContent = A.AREAS[s.a].name; e.style.left = s.x + 'px'; e.style.top = s.y + 'px'; box.append(e); });
  openStones = [];
  LEVELS.forEach((v, i) => {
    const b = document.createElement('button'), cv = document.createElement('canvas'), n = document.createElement('b'), open = isOpen(i), star = isDone(i) && save.done[v.id].s;
    b.className = 'st' + (open ? '' : ' lock') + (star ? ' star' : ''); b.style.left = spots[i].x + 'px'; b.style.top = spots[i].y + 'px';
    b.setAttribute('aria-label', 'Puzzle ' + (i + 1) + (star ? ', gold star' : isDone(i) ? ', done' : open ? '' : ', not open yet')); b.disabled = !open; n.textContent = i + 1; b.append(cv, n); box.append(b); spots[i].cv = cv;
    b.onclick = () => { SND.wake(); SND.tap(); startLevel(i); }; drawStone(i, 1); if (open && !isDone(i)) openStones.push(i);
  });
  // Nudge waits beside the last puzzle
  const me = document.createElement('canvas'), d = dprOf(), p = spots[at], side = p.x > w * 0.8 ? -1 : 1; me.width = me.height = 84 * d; me.style.cssText = `position:absolute;width:84px;height:84px;pointer-events:none;left:${p.x + side * 74 - 42}px;top:${p.y - 42}px`;
  const c = me.getContext('2d'); c.scale(d * 72, d * 72); c.translate(0.58, 0.58); A.nudge(c, save.paint, side > 0 ? 3 : 1, 0, 1); box.append(me);
  if (jump !== false) $('map').scrollTop = p.y - innerHeight * 0.55;
  if (!mapOn) { mapOn = true; requestAnimationFrame(mapTick); }
}
let mapOn = false, mapLast = 0;
function mapTick(ms) {
  if ($('map').hidden) { mapOn = false; return; }
  if (ms - mapLast > 40 && !calm && openStones.length < 12) { mapLast = ms; openStones.forEach(i => drawStone(i, ms / 1000)); }
  requestAnimationFrame(mapTick);
}

// ================= a puzzle =================
const TIPS = { '1-1': 'Boulders sleep well on warm vents. Swipe right to push this one over, or use the arrows.', '1-2': 'You can push, but you can’t pull. Tap the ground to drive around behind a boulder.', '1-3': 'Careful: a boulder pushed into a bare corner is stuck. Undo takes back a push.' };
const cv = $('stage'), g = cv.getContext('2d');
let P = null, playing = false, back = null, geo = null, last = 0, parts = [];

function startLevel(i, fresh) {
  const v = LEVELS[i], L = S.parse(v.map); at = i;
  P = { i, v, L, boxes: L.boxes.map((c, k) => ({ c, x: c % L.w, y: c / L.w | 0, k, squash: 0 })), me: { c: L.player, x: L.player % L.w, y: L.player / L.w | 0, dir: 2, ang: 2, roll: 0 },
    q: [], hist: [], pushes: 0, hints: 0, move: null, hint: null, over: 0, steam: 0 };
  const s = save.cur; // carry on with a half-done puzzle
  if (!fresh && s && s.id === v.id && s.hist.length) { P.hist = s.hist; P.hints = s.hints; P.pushes = s.hist.length; place(s.now); } else { save.cur = null; keep(); }
  parts = []; $('name').textContent = (i + 1) + '. ' + A.AREAS[v.area].name; $('n').textContent = P.pushes;
  $('map').hidden = $('top').hidden = true; $('play').hidden = false; $('win').hidden = true; hush();
  if (TIPS[v.id] && !P.pushes) say(TIPS[v.id]);
  fit(); if (!playing) { playing = true; last = 0; requestAnimationFrame(tick); }
}
function stopPlay() { playing = false; P = null; hush(); }
function fit() {
  if (!P) return; const d = dprOf(), W = innerWidth, H = innerHeight, f = $('field').getBoundingClientRect(), L = P.L;
  cv.width = W * d; cv.height = H * d;
  const cs = P.L.wall.map((w, c) => w ? -1 : c).filter(c => c >= 0), xs = cs.map(c => c % L.w), ys = cs.map(c => c / L.w | 0), x0 = Math.min(...xs), x1 = Math.max(...xs) + 1, y0 = Math.min(...ys), y1 = Math.max(...ys) + 1;
  const fh = f.height - 62, u = Math.min(f.width / (x1 - x0 + 0.9), fh / (y1 - y0 + 1.1), 128);
  geo = { u, d, ox: f.left + f.width / 2 - (x0 + x1) / 2 * u, oy: f.top + fh / 2 - (y0 + y1 - 0.36) / 2 * u };
  back = document.createElement('canvas'); back.width = cv.width; back.height = cv.height; const c = back.getContext('2d'); c.scale(d, d);
  A.room(c, L, P.v.area, W, H, geo.ox, geo.oy, u, P.i + 1);
}
const cells = () => P.boxes.map(b => b.c);
const snap = () => ({ b: cells(), p: P.me.c, d: P.me.dir });
function place(s) { const w = P.L.w; P.boxes.forEach((b, k) => { b.c = s.b[k]; b.x = b.c % w; b.y = b.c / w | 0; }); Object.assign(P.me, { c: s.p, x: s.p % w, y: s.p / w | 0, dir: s.d, ang: s.d }); P.move = null; P.q = []; P.hint = null; }
function store() { save.cur = P.hist.length ? { id: P.v.id, hist: P.hist, now: snap(), hints: P.hints } : null; keep(); }

// Try to begin one step. Returns false if the way is blocked.
function step(d) {
  const L = P.L, me = P.me, to = me.c + L.off[d], bx = P.boxes.find(b => b.c === to);
  me.from = me.ang; me.dir = d; let turn = d - (me.ang % 4 + 4) % 4; if (turn > 2) turn -= 4; if (turn < -2) turn += 4; me.turnTo = me.ang + turn;
  const past = bx && to + L.off[d];
  if (L.wall[to] || (bx && (L.wall[past] || P.boxes.some(b => b.c === past)))) { P.move = { t: 0, len: 0.16, d, bump: true }; P.q = []; SND.bump(); return false; }
  if (bx) { P.hist.push(snap()); P.pushes++; $('n').textContent = P.pushes; P.wasOn = L.goal[bx.c]; bx.c = past; if (P.wasOn && !L.goal[past]) SND.wakeUp(); SND.push(); if (P.hint) P.hint = null; hush(); } else SND.drive();
  me.c = to; P.move = { t: 0, len: bx ? 0.2 : P.q.length > 3 ? 0.085 : 0.125, d, bx };
  return true;
}
function arrive(m) {
  const L = P.L, w = L.w, me = P.me; me.x = me.c % w; me.y = me.c / w | 0; me.ang = me.dir; P.move = null;
  if (m.bump || !m.bx) return;
  const b = m.bx; b.x = b.c % w; b.y = b.c / w | 0;
  if (L.goal[b.c]) { b.squash = 1; if (!P.wasOn) { SND.settle(); burst(b.x + 0.5, b.y + 0.4, 9); } } else if (L.near[b.c] === Infinity) { SND.stuck(); if (P.i < 12) say('Uh-oh, that boulder can’t reach a vent from there. Try Undo.'); }
  if (P.boxes.every(b => L.goal[b.c])) win(); else store();
}
function burst(x, y, n, col) { if (calm) return; for (let i = 0; i < n; i++) { const a = Math.random() * 6.28; parts.push({ x, y, vx: Math.cos(a) * (0.6 + Math.random()), vy: Math.sin(a) * 0.7 - 0.5, r: 0.07 + Math.random() * 0.09, t: 0, len: 0.6 + Math.random() * 0.4, col }); } }

function win() {
  const v = P.v, n = P.pushes, star = n <= v.best && !P.hints, was = save.done[v.id], before = doneCount();
  save.done[v.id] = { p: was ? Math.min(was.p, n) : n, s: (was && was.s) || star ? 1 : 0 }; save.cur = null; keep();
  P.over = 0.001; SND.win(star);
  const cols = ['#ffd338', '#e8432f', '#58b58a', '#fff4dc', '#6cc8f0']; P.boxes.forEach((b, k) => burst(b.x + 0.5, b.y + 0.3, 14, cols[k % 5]));
  const me = P, now = doneCount(), paint = now > before && A.PAINTS.find(p => p.need === now), areaDone = !was && LEVELS.every((q, j) => q.area !== v.area || isDone(j));
  setTimeout(() => {
    if (P !== me) return;
    $('wt').textContent = now === LEVELS.length && !was ? 'The mountain is asleep!' : areaDone ? A.AREAS[v.area].name + ' is quiet!' : star ? 'Perfect pushing!' : 'All tucked in!';
    $('wp').textContent = (star ? `${n} ${n === 1 ? 'push' : 'pushes'}, and nobody can do it in fewer. Gold star!` : n <= v.best ? `${n} pushes. Solve it again without a hint for the gold star.` : `You took ${n} pushes. It can be done in ${v.best}.`) + (paint ? ` New paint for Nudge: ${paint.name}!` : '');
    const w = $('wstar'), d = dprOf(); w.width = w.height = 96 * d; const c = w.getContext('2d'); c.scale(d * 84, d * 84); c.translate(0.571, 0.571);
    if (star) { A.star(c, 0.52, '#ffc63d', 0.05); } else A.boulder(c, 3, 'asleep', 0);
    const nx = LEVELS.findIndex((_, j) => j > me.i && !isDone(j)), nx2 = nx < 0 ? LEVELS.findIndex((_, j) => !isDone(j)) : nx;
    $('wNext').hidden = nx2 < 0; $('wNext').onclick = () => { SND.tap(); startLevel(isOpen(nx2) ? nx2 : firstOpen()); }; $('win').hidden = false;
  }, calm ? 300 : 1300);
}

function undo() {
  if (!P || P.over || !P.hist.length) return; SND.undo();
  place(P.hist.pop()); P.pushes = P.hist.length; $('n').textContent = P.pushes; hush(); store();
}
function hint() {
  if (!P || P.over || P.move) return; P.q = [];
  const r = S.solve(P.L, cells(), P.me.c);
  if (r.pushes) {
    const h = r.pushes[0], again = P.hint && P.hint.from === h.from; P.hints++; P.hint = { from: h.from, dir: h.dir, arrow: !!again }; SND.hint();
    say(again ? 'Push it this way.' : 'Look at this boulder next. Tap Hint again to see which way.'); store(); return;
  }
  if (r.gaveUp) return say('This one has me puzzled. Try Undo a few times.');
  // Once a puzzle can't be finished it stays that way, so halve the history to find the last good moment.
  let lo = 0, hi = P.hist.length; while (hi - lo > 1) { const m = (lo + hi) >> 1; S.solve(P.L, P.hist[m].b, P.hist[m].p).pushes ? lo = m : hi = m; }
  SND.stuck(); const n = P.hist.length - lo;
  say(`It can’t be finished from here. ${n === 1 ? 'The last push was' : `The trouble started ${n} pushes ago,`} ${n === 1 ? 'the trouble.' : 'but it’s easy to fix.'}`, n === 1 ? 'Take it back' : 'Go back to there', () => { const s = P.hist[lo]; P.hist.length = lo; P.pushes = lo; place(s); $('n').textContent = lo; SND.undo(); hush(); store(); });
}
let sayT = 0;
function say(t, btn, fn) { const e = $('say'); e.textContent = t; if (btn) { const b = document.createElement('button'); b.className = 'btn go'; b.textContent = btn; b.onclick = fn; e.append(document.createElement('br'), b); } e.hidden = false; clearTimeout(sayT); if (!btn) sayT = setTimeout(hush, 9000); }
function hush() { $('say').hidden = true; }

function tick(ms) {
  if (!playing) return; const dt = Math.min(0.05, last ? (ms - last) / 1000 : 0), t = ms / 1000; last = ms; const me = P.me, L = P.L;
  let left = dt;
  while (left > 0) {
    if (!P.move) { if (P.over) break; const d = P.q.length ? P.q.shift() : held; if (d === null || d === undefined) break; step(d); if (!P.move) break; if (P.move.bump && held !== null) P.move.len = 0.3; }
    const m = P.move, use = Math.min(left, m.len - m.t); m.t += use; left -= use; const f = m.t / m.len, [dx, dy] = S.DIRS[m.d];
    me.ang = me.from + (me.turnTo - me.from) * Math.min(1, f * 2.2);
    if (m.bump) { const k = Math.sin(f * Math.PI) * 0.06; me.x = me.c % L.w + dx * k; me.y = (me.c / L.w | 0) + dy * k; }
    else { me.x = me.c % L.w - dx * (1 - f); me.y = (me.c / L.w | 0) - dy * (1 - f); me.roll += use / m.len; if (m.bx) { m.bx.x = m.bx.c % L.w - dx * (1 - f); m.bx.y = (m.bx.c / L.w | 0) - dy * (1 - f); } }
    if (m.t >= m.len - 1e-6) arrive(m);
  }
  if (P.over) P.over += dt;
  const { u, d, ox, oy } = geo; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(back, 0, 0); g.setTransform(u * d, 0, 0, u * d, ox * d, oy * d);
  const occ = new Set(P.boxes.filter(b => !(P.move && P.move.bx === b)).map(b => b.c));
  L.goals.forEach(c => { g.save(); g.translate(c % L.w + 0.5, (c / L.w | 0) + 0.5); A.vent(g, t, c); g.restore(); });
  const ents = P.boxes.map(b => ({ y: b.y, b })).concat({ y: me.y, me }).sort((a, b) => a.y - b.y);
  for (const e of ents) {
    g.save();
    if (e.me) { g.translate(me.x + 0.5, me.y + 0.5); if (P.over) { g.translate(0, -Math.abs(Math.sin(P.over * 7)) * 0.12 * Math.max(0, 1 - P.over / 1.6)); } A.nudge(g, save.paint, me.ang, me.roll, t, P.move && P.move.bx); }
    else { const b = e.b, on = L.goal[b.c] && !(P.move && P.move.bx === b); b.squash = Math.max(0, b.squash - dt * 2.2);
      g.translate(b.x + 0.5, b.y + 0.48); const s = Math.sin(b.squash * 9) * b.squash * 0.12; g.scale(1 + s, 1 - s);
      const lx = me.x - b.x, ly = me.y - b.y, n = Math.hypot(lx, ly) || 1;
      A.boulder(g, b.k + P.i * 3, on ? 'asleep' : L.near[b.c] === Infinity ? 'stuck' : 'awake', t, [lx / n, ly / n]);
      if (on && !calm) { const f = (t * 0.4 + b.k * 0.37) % 1; g.globalAlpha = Math.sin(f * Math.PI); g.fillStyle = '#fff'; g.strokeStyle = A.INK; g.lineWidth = 0.06; g.lineJoin = 'round'; g.font = `${0.2 + f * 0.1}px "Lilita One",sans-serif`; g.strokeText('z', 0.24 + f * 0.1, -0.26 - f * 0.3); g.fillText('z', 0.24 + f * 0.1, -0.26 - f * 0.3); g.globalAlpha = 1; } }
    g.restore();
  }
  L.goals.forEach(c => { if (occ.has(c)) return; const here = me.c === c; for (let k = 0; k < 4; k++) { const f = calm ? k / 4 : (t * 0.42 + k / 4 + c * 0.13) % 1; A.puff(g, c % L.w + 0.5 + Math.sin(f * 5 + c) * 0.1, (c / L.w | 0) + 0.45 - f * 0.75, 0.06 + f * 0.13, (here ? 0.3 : 0.6) * (1 - f)); } });
  if (P.hint) { const h = P.hint, x = h.from % L.w + 0.5, y = (h.from / L.w | 0) + 0.48, [dx, dy] = S.DIRS[h.dir], k = Math.sin(t * 5) * 0.03; g.save(); g.translate(x, y); g.strokeStyle = A.INK; g.lineWidth = 0.13; A.blob(g, 0, 0, 0.5 + k, 0.5 + k); g.stroke(); g.strokeStyle = '#ffc63d'; g.lineWidth = 0.075; g.stroke();
    if (h.arrow) { g.translate(dx * (0.82 + k), dy * (0.82 + k)); g.rotate(h.dir * Math.PI / 2); g.beginPath(); g.moveTo(0, -0.28); g.lineTo(0.27, 0.06); g.lineTo(0.1, 0.06); g.lineTo(0.1, 0.27); g.lineTo(-0.1, 0.27); g.lineTo(-0.1, 0.06); g.lineTo(-0.27, 0.06); g.closePath(); A.fs(g, '#ffc63d', 0.05); } g.restore(); }
  parts = parts.filter(p => (p.t += dt) < p.len); for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; if (p.col) { p.vy += dt * 2; g.globalAlpha = 1 - p.t / p.len; A.blob(g, p.x, p.y, p.r, p.r); A.fs(g, p.col, 0.025); g.globalAlpha = 1; } else A.puff(g, p.x, p.y, p.r * (1 + p.t), 0.7 * (1 - p.t / p.len)); }
  $('undoB').disabled = !P.hist.length || !!P.over;
  requestAnimationFrame(tick);
}

// ---- controls: swipe or drag anywhere, tap the ground to drive there, arrow pad, arrow keys
let held = null, drag = null;
cv.addEventListener('pointerdown', e => { SND.wake(); if (!P || P.over || drag) return; drag = { id: e.pointerId, x: e.clientX, y: e.clientY, n: 0 }; try { cv.setPointerCapture(e.pointerId); } catch (x) { /* fine without */ } });
cv.addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id || !P || P.over) return; const need = drag.n ? geo.u * 0.8 : Math.min(30, geo.u * 0.4);
  let dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  while (Math.max(Math.abs(dx), Math.abs(dy)) >= need) { const hz = Math.abs(dx) > Math.abs(dy), d = hz ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0); if (!drag.n) P.q = []; if (P.q.length < 4) P.q.push(d); drag.n++;
    drag.x = hz ? drag.x + Math.sign(dx) * need : e.clientX; drag.y = hz ? e.clientY : drag.y + Math.sign(dy) * need; dx = e.clientX - drag.x; dy = e.clientY - drag.y; }
});
const drop = e => { if (!drag || e.pointerId !== drag.id) return; const tap = e.type === 'pointerup' && !drag.n; drag = null; if (tap && P && !P.over) tapAt(e.clientX, e.clientY); };
cv.addEventListener('pointerup', drop); cv.addEventListener('pointercancel', drop);
function tapAt(px, py) {
  const L = P.L, x = Math.floor((px - geo.ox) / geo.u), y = Math.floor((py - geo.oy) / geo.u), c = y * L.w + x; if (x < 0 || y < 0 || x >= L.w || y >= L.h || L.wall[c]) return;
  const bs = cells(), b = bs.indexOf(c);
  if (b >= 0) { const d = L.off.findIndex(o => P.me.c + o === c); if (d >= 0 && !P.move) P.q = [d]; else { P.boxes[b].squash = 0.6; SND.bump(); say('Drive up beside a boulder, then push it.'); } return; }
  const r = S.route(L, bs, P.me.c, c); if (r) P.q = r; else { SND.bump(); say('Nudge can’t get there. A boulder is in the way.'); }
}
const ARROW = '<svg viewBox="0 0 32 32" style="transform:rotate(DEGdeg)"><path d="M16 27V6M7 15l9-9 9 9"/></svg>';
[['2/1', 0], ['3/2', 1], ['2/3', 2], ['1/2', 3]].forEach(([at, d]) => {
  const b = document.createElement('button'), [col, row] = at.split('/'); b.className = 'btn'; b.style.gridArea = `${row}/${col}`; b.innerHTML = ARROW.replace('DEG', d * 90); b.setAttribute('aria-label', 'Drive ' + ['up', 'right', 'down', 'left'][d]);
  const off = () => { if (held === d) held = null; b.classList.remove('down'); };
  b.addEventListener('pointerdown', e => { e.preventDefault(); SND.wake(); if (!P) return; try { b.setPointerCapture(e.pointerId); } catch (x) { /* fine without */ } P.q = [d]; b.classList.add('down'); setTimeout(() => { if (b.classList.contains('down')) held = d; }, 240); });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, off);
  b.addEventListener('click', e => { if (e.detail === 0 && P) P.q = [d]; }); $('pad').append(b);
});
const KEYS = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3, w: 0, d: 1, s: 2, a: 3 };
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === 'Escape') { const open = ['paint', 'cog'].find(i => !$(i).hidden); if (open) $(open).hidden = true; else if (P) showMap(); return; }
  if (!P || !$('win').hidden) return; const d = KEYS[e.key];
  if (d !== undefined) { e.preventDefault(); if (P.q.length < 3) P.q.push(d); } else if (e.key === 'u' || e.key === 'z') undo(); else if (e.key === 'h') hint(); else if (e.key === 'r') restart();
});
function restart() { if (!P || P.over) return; SND.undo(); startLevel(P.i, true); }
$('undoB').onclick = undo; $('hintB').onclick = hint; $('againB').onclick = restart;
$('backB').onclick = () => { SND.tap(); showMap(); }; $('wMap').onclick = () => { SND.tap(); $('win').hidden = true; at = firstOpen(); showMap(); }; $('wAgain').onclick = () => startLevel(P.i, true);

// ---- paint and settings
function paints() {
  const n = doneCount(); const nx = A.PAINTS.find(p => p.need > n); $('paintP').textContent = nx ? `Finish ${nx.need - n} more ${nx.need - n === 1 ? 'puzzle' : 'puzzles'} for the next one.` : 'You have every paint!';
  $('paints').textContent = ''; A.PAINTS.forEach((p, i) => { const b = document.createElement('button'), c = document.createElement('canvas'), d = dprOf(); c.width = c.height = 72 * d; const x = c.getContext('2d'); x.scale(d * 64, d * 64); x.translate(0.5625, 0.58); A.nudge(x, i, 0, 0, 1); b.append(c, p.need <= n ? p.name : `At ${p.need}`); b.disabled = p.need > n; b.className = i === save.paint ? 'on' : ''; b.onclick = () => { save.paint = i; keep(); SND.tap(); paints(); }; $('paints').append(b); });
}
function opts() { $('sndB').textContent = save.sound ? 'On' : 'Off'; $('allB').textContent = save.all ? 'On' : 'Off'; $('clrB').textContent = 'Clear'; $('clrB').dataset.sure = ''; }
$('paintB').onclick = () => { SND.wake(); SND.tap(); paints(); $('paint').hidden = false; }; $('cogB').onclick = () => { SND.wake(); SND.tap(); opts(); $('cog').hidden = false; };
$('sndB').onclick = () => { save.sound = !save.sound; SND.set(save.sound); keep(); opts(); SND.tap(); }; $('allB').onclick = () => { save.all = !save.all; keep(); opts(); SND.tap(); };
$('clrB').onclick = e => { const b = e.currentTarget; if (b.dataset.sure) { save.done = {}; save.cur = null; save.paint = 0; keep(); at = 0; opts(); b.textContent = 'Cleared'; } else { b.dataset.sure = '1'; b.textContent = 'Sure?'; } };
document.querySelectorAll('[data-shut]').forEach(b => b.onclick = () => { b.closest('.veil').hidden = true; SND.tap(); showMap(false); });
let rz = 0; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => P ? fit() : showMap(), 120); });
addEventListener('blur', () => { held = null; }); document.addEventListener('visibilitychange', () => { held = null; last = 0; });
document.addEventListener('gesturestart', e => e.preventDefault());

if (save.cur && LEVELS.some(v => v.id === save.cur.id)) at = LEVELS.findIndex(v => v.id === save.cur.id);
showMap();
if (!doneCount() && !save.cur && !calm) { // first visit: look at the mountain's face, then ride down to the first puzzle
  const m = $('map'), to = m.scrollTop, t0 = performance.now() + 1100; let on = true; m.scrollTop = 0;
  const stop = () => { on = false; }; m.addEventListener('pointerdown', stop, { once: true }); m.addEventListener('wheel', stop, { once: true });
  const pan = n => { if (!on || P) return; const f = Math.max(0, Math.min(1, (n - t0) / 2600)), e = f < 0.5 ? 2 * f * f : 1 - 2 * (1 - f) * (1 - f); m.scrollTop = to * e; if (f < 1) requestAnimationFrame(pan); }; requestAnimationFrame(pan);
}
document.fonts && document.fonts.ready.then(() => P && fit());
})();
