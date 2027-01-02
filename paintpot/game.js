// Paintpot Pals: the game. Pick a paint pot, then tap or drag over shapes with the same number.
(function () {
'use strict';
const A = window.ART, SND = window.SND;
const KEY = 'paintpot-pals-v2';
const FONT = 'Fredoka, "Trebuchet MS", sans-serif';
const $ = id => document.getElementById(id);

// ---------- saved progress ----------
let save = { p: {}, sums: false, snd: true };
try { Object.assign(save, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { /* start fresh */ }
function store() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* no storage here */ } }
function filledOf(p) {
  // progress is kept as the names of the painted shapes, so adding shapes later keeps it
  const got = new Set(((save.p[p.id] && save.p[p.id].f) || '').split(','));
  const geo = A.prepare(p), out = [];
  p.items.forEach(it => { if (it.k === 'f') out[it.i] = got.has(it.key) || geo[it.i].hidden; });
  return out;
}
// shapes too small to tap are painted for him, so they are left out of the counts
const total = p => A.prepare(p).filter(g => !g.hidden).length;
const doneCount = (f, p) => { const g = A.prepare(p || pic); return f.reduce((a, v, i) => a + (v && !g[i].hidden ? 1 : 0), 0); };
SND.set(save.snd);

// ---------- home ----------
const thumbs = [];
function buildHome() {
  const sh = $('shelves'); sh.textContent = '';
  thumbs.length = 0;
  A.THEMES.forEach(t => {
    const sec = document.createElement('section'); sec.className = 'shelf';
    const h = document.createElement('h2'); h.textContent = t.name; h.style.background = t.col; sec.appendChild(h);
    const row = document.createElement('div'); row.className = 'cards'; sec.appendChild(row);
    A.PICS.filter(p => p.theme === t.id).forEach(p => {
      const c = document.createElement('button'); c.className = 'card';
      const cv = document.createElement('canvas'); cv.width = cv.height = 360; c.appendChild(cv);
      const nm = document.createElement('div'); nm.className = 'nm'; nm.textContent = p.name; c.appendChild(nm);
      const st = document.createElement('div'); st.className = 'st'; c.appendChild(st);
      c.addEventListener('click', () => { SND.wake(); openPic(p); });
      row.appendChild(c);
      thumbs.push({ p, cv, st, c });
    });
    sh.appendChild(sec);
  });
  refreshHome();
}
let thumbJob = 0;
function refreshHome() {
  let fin = 0; const job = ++thumbJob; let k = 0;
  const step = () => {
    if (job !== thumbJob || k >= thumbs.length) return;
    const t = thumbs[k++], f = filledOf(t.p), n = doneCount(f, t.p), tot = total(t.p);
    const x = t.cv.getContext('2d');
    x.setTransform(0.36, 0, 0, 0.36, 0, 0);
    A.draw(x, t.p, { filled: f, labels: n < tot, font: FONT });
    t.st.textContent = '';
    const old = t.c.querySelector('.rib'); if (old) old.remove();
    if (n >= tot) {
      t.st.textContent = 'Finished!';
      t.c.insertAdjacentHTML('beforeend', '<svg class="rib" viewBox="0 0 56 56" aria-hidden="true"><path d="M28 3l7.3 15.2 16.7 2.2-12.2 11.6 3 16.5L28 40.6 13.200 48.500l3-16.500L4 20.400l16.700-2.200z" fill="#ffc93c" stroke="#33284a" stroke-width="4" stroke-linejoin="round"/></svg>');
    } else if (n > 0) {
      const b = document.createElement('div'); b.className = 'bar';
      const i = document.createElement('i'); i.style.width = Math.round(n / tot * 100) + '%'; b.appendChild(i);
      t.st.appendChild(b);
    } else t.st.textContent = 'New';
    requestAnimationFrame(step);
  };
  A.PICS.forEach(p => { if (save.p[p.id] && save.p[p.id].d) fin++; });
  $('tally').innerHTML = `<b>\u2605</b> ${fin} of ${A.PICS.length}`;
  requestAnimationFrame(step);
}

// ---------- play ----------
const cv = $('cv'), ctx = cv.getContext('2d');
const hitCtx = document.createElement('canvas').getContext('2d');
const fx = $('fx'), fctx = fx.getContext('2d');
let pic = null, filled = [], sel = 1, view = { z: 1, px: 0, py: 0 };
let anims = {}, rings = [], sparks = [], confetti = [], dirty = true, finished = false;
let W = 0, H = 0, dpr = 1, base = 1;

function openPic(p) {
  pic = p; filled = filledOf(p); view = { z: 1, px: 0, py: 0 }; anims = {}; rings = []; sparks = [];
  finished = doneCount(filled, p) >= total(p);
  $('home').hidden = true; $('play').hidden = false;
  $('pname').textContent = p.name;
  buildPots();
  sel = 0; pickNext(1, true);
  showDone(finished, false);
  updateProg();
  resize();
}
function closePic() {
  $('play').hidden = true; $('home').hidden = false; pic = null; confetti = [];
  refreshHome();
}
function remaining(n) {
  let r = 0;
  pic.items.forEach(it => { if (it.k === 'f' && it.n === n && !filled[it.i]) r++; });
  return r;
}
function buildPots() {
  const box = $('pots'); box.textContent = '';
  box.classList.toggle('many', pic.pal.length > 12);
  pic.pal.forEach((col, i) => {
    const n = i + 1;
    const b = document.createElement('button');
    b.className = 'pot' + (A.lum(col) < 0.55 ? ' lt' : '');
    b.style.setProperty('--c', col); b.dataset.n = n;
    b.setAttribute('aria-label', 'Paint pot ' + n);
    b.innerHTML = `${n}<small></small>`;
    b.addEventListener('click', () => { if (remaining(n)) { sel = n; SND.pick(); updatePots(); dirty = true; } });
    box.appendChild(b);
  });
}
function updatePots() {
  document.querySelectorAll('.pot').forEach(b => {
    const n = +b.dataset.n, r = remaining(n);
    b.classList.toggle('on', n === sel && r > 0);
    b.classList.toggle('fin', r === 0);
    b.querySelector('small').textContent = r === 0 ? '\u2713' : r;
  });
}
function pickNext(from, quiet) {
  const N = pic.pal.length;
  for (let k = 0; k < N; k++) {
    const n = ((from - 1 + k) % N) + 1;
    if (remaining(n)) { sel = n; updatePots(); dirty = true; return; }
  }
  sel = 0; updatePots(); dirty = true;
}
function updateProg() {
  const n = doneCount(filled), t = total(pic);
  $('pcount').textContent = `${n} of ${t}`;
  $('pfill').style.width = (n / t * 100) + '%';
}
function persist() {
  save.p[pic.id] = { f: pic.items.filter(it => it.k === 'f' && filled[it.i]).map(it => it.key).join(','), d: doneCount(filled) >= total(pic) ? 1 : ((save.p[pic.id] && save.p[pic.id].d) || 0) };
  store();
}
function showDone(on, party) {
  $('pots').hidden = on; $('done').hidden = !on; $('find').hidden = on;
  $('prog').style.visibility = on ? 'hidden' : 'visible';
  if (on) {
    $('dtitle').textContent = `You painted ${pic.name}!`;
    $('again').textContent = 'Colour it again'; again = 0;
    if (party) { SND.fanfare(); throwConfetti(); }
  }
}
let again = 0;
$('again').addEventListener('click', () => {
  if (!again) { again = 1; $('again').textContent = 'Tap again to wipe it clean'; return; }
  filled = A.prepare(pic).map(g => g.hidden); finished = false;
  save.p[pic.id] = { f: '', d: 1 }; store();
  showDone(false); sel = 0; pickNext(1); updateProg(); dirty = true;
});
$('more').addEventListener('click', closePic);
$('back').addEventListener('click', closePic);

// ---------- view ----------
function resize() {
  if (!pic) return;
  const st = $('stage');
  dpr = Math.min(2, window.devicePixelRatio || 1);
  W = st.clientWidth; H = st.clientHeight;
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  fx.width = Math.round(innerWidth * dpr); fx.height = Math.round(innerHeight * dpr);
  base = (Math.min(W, H) - 20) / 1000;
  clampView(); dirty = true;
}
function clampView() {
  view.z = Math.max(1, Math.min(4, view.z));
  const sz = 1000 * base * view.z;
  const mx = Math.max(0, (sz - Math.min(W, sz)) / 2 + (sz > W ? 0 : 0)), my = Math.max(0, (sz - Math.min(H, sz)) / 2);
  view.px = Math.max(-mx, Math.min(mx, view.px));
  view.py = Math.max(-my, Math.min(my, view.py));
  $('fit').hidden = view.z < 1.05;
}
function tf() {
  const s = base * view.z;
  return { s, ox: (W - 1000 * s) / 2 + view.px, oy: (H - 1000 * s) / 2 + view.py };
}
function toBoard(x, y) { const t = tf(); return [(x - t.ox) / t.s, (y - t.oy) / t.s]; }
addEventListener('resize', resize);
$('fit').addEventListener('click', () => { view = { z: 1, px: 0, py: 0 }; clampView(); dirty = true; });

function rr(c, x, y, w, h, r) {
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function render(now) {
  const t = tf();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);
  ctx.save();
  ctx.translate(t.ox, t.oy); ctx.scale(t.s, t.s);
  // paper shadow
  ctx.fillStyle = 'rgba(0,0,0,.32)'; rr(ctx, 0, 12, 1000, 1000, 26); ctx.fill();
  ctx.save(); rr(ctx, 0, 0, 1000, 1000, 26); ctx.clip();
  const an = {};
  for (const i in anims) { const a = anims[i], k = Math.max(0, Math.min(1, (now - a.t0) / a.ms)); an[i] = { x: a.x, y: a.y, rad: (1 - Math.pow(1 - k, 2.2)) * a.R }; }
  A.draw(ctx, pic, { filled, sel: finished ? 0 : sel, labels: !finished, sums: save.sums, anim: an, font: FONT });
  ctx.restore();
  ctx.strokeStyle = A.INK; ctx.lineWidth = 7; rr(ctx, 0, 0, 1000, 1000, 26); ctx.stroke();
  // "look here" rings
  rings.forEach(r => {
    const k = (Math.max(0, now - r.t0) % 800) / 800;
    ctx.strokeStyle = `rgba(255,93,115,${1 - k})`; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.arc(r.x, r.y, r.r + 14 + k * 46, 0, 7); ctx.stroke();
    ctx.strokeStyle = '#ff5d73'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(r.x, r.y, r.r + 12, 0, 7); ctx.stroke();
  });
  // sparkles
  sparks.forEach(s => {
    const k = Math.max(0, (now - s.t0) / s.ms); if (k >= 1) return;
    const x = s.x + s.vx * k, y = s.y + s.vy * k + 60 * k * k, r = s.r * (1 - k);
    ctx.fillStyle = s.c; ctx.beginPath();
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + k * 3, q = i % 2 ? r * 0.4 : r; ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
    ctx.fill();
  });
  ctx.restore();
}
function loop(now) {
  requestAnimationFrame(loop);
  if (pic) {
    let busy = false;
    for (const i in anims) { if (now - anims[i].t0 >= anims[i].ms) delete anims[i]; busy = true; }
    rings = rings.filter(r => now - r.t0 < 2400);
    sparks = sparks.filter(s => now - s.t0 < s.ms);
    if (busy || rings.length || sparks.length || dirty) { dirty = false; render(now); if (!busy && !rings.length && !sparks.length) render(now); }
  }
  if (confetti.length) drawConfetti(now);
  else if (fxDirty) { fctx.setTransform(1, 0, 0, 1, 0, 0); fctx.clearRect(0, 0, fx.width, fx.height); fxDirty = false; }
}
let fxDirty = false;
function throwConfetti() {
  const cols = ['#ff5d73', '#ffc93c', '#3fd0b0', '#6f8cff', '#ffffff', '#ff9d5c'];
  const t0 = performance.now();
  for (let i = 0; i < 130; i++) confetti.push({ x: Math.random() * innerWidth, y: -20 - Math.random() * 300, vx: (Math.random() - 0.5) * 120, vy: 260 + Math.random() * 260, w: 8 + Math.random() * 10, c: cols[i % cols.length], sp: 2 + Math.random() * 6, t0 });
}
function drawConfetti(now) {
  fctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  fctx.clearRect(0, 0, innerWidth, innerHeight); fxDirty = true;
  confetti = confetti.filter(c => {
    const t = (now - c.t0) / 1000, x = c.x + c.vx * t + Math.sin(t * c.sp) * 20, y = c.y + c.vy * t;
    if (y > innerHeight + 30) return false;
    fctx.save(); fctx.translate(x, y); fctx.rotate(t * c.sp); fctx.fillStyle = c.c;
    fctx.fillRect(-c.w / 2, -c.w * 0.3, c.w, c.w * 0.6 * Math.abs(Math.cos(t * c.sp * 1.3)) + 2); fctx.restore();
    return true;
  });
}

// ---------- painting ----------
function paintShape(it, bx, by) {
  filled[it.i] = true;
  anims[it.i] = { x: bx, y: by, t0: performance.now(), ms: 520, R: Math.max(120, Math.sqrt(A.prepare(pic)[it.i].area) * 2.4 + 80) };
  rings = [];
  const col = pic.pal[it.n - 1], t0 = performance.now();
  for (let i = 0; i < 7; i++) {
    const a = Math.random() * 7, v = 50 + Math.random() * 70;
    sparks.push({ x: bx, y: by, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, r: 12 + Math.random() * 12, c: i % 2 ? '#ffffff' : A.mix(col, '#ffffff', 0.35), t0, ms: 520 + Math.random() * 250 });
  }
  SND.pop();
  updateProg(); persist();
  if (doneCount(filled) >= total(pic)) {
    finished = true; updatePots();
    setTimeout(() => { if (pic && finished) { showDone(true, true); dirty = true; } }, 750);
  } else if (!remaining(it.n)) {
    SND.colour(); pickNext(it.n);
  } else updatePots();
}
function at(bx, by) {
  hitCtx.setTransform(1, 0, 0, 1, 0, 0);
  return A.hit(hitCtx, pic, bx, by);
}
function tryPaint(x, y, tap) {
  if (!pic || finished) return;
  const [bx, by] = toBoard(x, y);
  if (bx < 0 || by < 0 || bx > 1000 || by > 1000) return;
  const it = at(bx, by);
  if (it && !filled[it.i] && it.n === sel) { paintShape(it, bx, by); return; }
  if (!tap) return;
  // a near miss still counts: look a little way around the finger
  const reach = 26 / (view.z * Math.max(0.6, base));
  for (const rad of [reach * 0.5, reach]) for (let k = 0; k < 8; k++) {
    const qx = bx + Math.cos(k * Math.PI / 4) * rad, qy = by + Math.sin(k * Math.PI / 4) * rad;
    const o = at(qx, qy);
    if (o && !filled[o.i] && o.n === sel) { paintShape(o, qx, qy); return; }
  }
  if (it && !filled[it.i]) wrong(it, x, y);
}
let tipEl = null;
function wrong(it, x, y) {
  SND.miss();
  if (tipEl) tipEl.remove();
  tipEl = document.createElement('div'); tipEl.id = 'tip';
  tipEl.textContent = save.sums ? A.sumFor(it.n, it.i * 7) + ' = ?' : 'This one is ' + it.n;
  tipEl.style.left = Math.max(90, Math.min(W - 90, x)) + 'px'; tipEl.style.top = Math.max(70, y) + 'px';
  $('stage').appendChild(tipEl);
  const el = tipEl; setTimeout(() => el.remove(), 950);
  if (!save.sums) {
    const b = document.querySelector(`.pot[data-n="${it.n}"]`);
    if (b) { b.classList.remove('wig'); void b.offsetWidth; b.classList.add('wig'); }
  }
}
$('find').addEventListener('click', () => {
  if (!pic || finished || !sel) return;
  const geo = A.prepare(pic), t0 = performance.now();
  rings = [];
  pic.items.forEach(it => {
    if (it.k === 'f' && it.n === sel && !filled[it.i] && rings.length < 3) { const l = geo[it.i].labels[0]; rings.push({ x: l.x, y: l.y, r: Math.min(60, l.r), t0 }); }
  });
  view = { z: 1, px: 0, py: 0 }; clampView(); SND.pick(); dirty = true;
});

// pointers: one finger paints, two fingers zoom and slide
const ptr = new Map(); let pinch = null, painting = false;
function local(e) { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
cv.addEventListener('pointerdown', e => {
  SND.wake();
  try { cv.setPointerCapture(e.pointerId); } catch (err) { /* fine */ }
  ptr.set(e.pointerId, local(e));
  if (ptr.size === 2) {
    const [a, b] = [...ptr.values()];
    pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2, v: Object.assign({}, view) };
    painting = false;
  } else if (ptr.size === 1) { painting = true; const p = local(e); tryPaint(p.x, p.y, true); }
  e.preventDefault();
});
cv.addEventListener('pointermove', e => {
  if (!ptr.has(e.pointerId)) return;
  ptr.set(e.pointerId, local(e));
  if (pinch && ptr.size >= 2) {
    const [a, b] = [...ptr.values()];
    const d = Math.hypot(a.x - b.x, a.y - b.y) || 1, mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    const z = Math.max(1, Math.min(4, pinch.v.z * d / pinch.d)), k = z / pinch.v.z;
    // keep the point under the fingers steady
    const cx = W / 2, cy = H / 2;
    view.z = z;
    view.px = mx - cx - (pinch.mx - cx - pinch.v.px) * k;
    view.py = my - cy - (pinch.my - cy - pinch.v.py) * k;
    clampView(); dirty = true;
  } else if (painting) { const p = local(e); tryPaint(p.x, p.y, false); }
});
const up = e => { ptr.delete(e.pointerId); if (ptr.size < 2) pinch = null; if (!ptr.size) painting = false; };
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
cv.addEventListener('wheel', e => {
  e.preventDefault();
  const p = local(e), z0 = view.z, z = Math.max(1, Math.min(4, z0 * (e.deltaY < 0 ? 1.15 : 0.87))), k = z / z0;
  view.px = p.x - W / 2 - (p.x - W / 2 - view.px) * k; view.py = p.y - H / 2 - (p.y - H / 2 - view.py) * k; view.z = z;
  clampView(); dirty = true;
}, { passive: false });
document.addEventListener('gesturestart', e => e.preventDefault());
document.addEventListener('dblclick', e => e.preventDefault());

// ---------- settings ----------
function syncOpts() { $('osnd').setAttribute('aria-pressed', String(save.snd)); $('osum').setAttribute('aria-pressed', String(save.sums)); }
$('cog').addEventListener('click', () => { syncOpts(); $('sheet').hidden = false; });
$('oclose').addEventListener('click', () => { $('sheet').hidden = true; });
$('osnd').addEventListener('click', () => { save.snd = !save.snd; SND.set(save.snd); store(); syncOpts(); if (save.snd) { SND.wake(); SND.pick(); } });
$('osum').addEventListener('click', () => { save.sums = !save.sums; store(); syncOpts(); });

// ---------- start ----------
buildHome();
requestAnimationFrame(loop);
if (document.fonts && document.fonts.load) {
  document.fonts.load('600 24px Fredoka').then(() => { dirty = true; if (!pic) refreshHome(); }).catch(() => {});
}
// for testing in a browser console
window.PP = { open: id => openPic(A.PICS.find(p => p.id === id)), state: () => ({ pic: pic && pic.id, sel, done: doneCount(filled), total: pic && total(pic), finished }) };
})();
