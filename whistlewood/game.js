/* Whistlewood: exploring, making friends, challenges, the book, the map and saving. */
const $ = s => document.querySelector(s), KEY = 'whistlewood-v1';
const C = Creatures.BY, ALL = Creatures.LIST, AREAS = World.AREAS, { wait, $e, icon } = Puzzles, { pick, shuf, R } = Maths;
const STARTERS = ['echidaisy', 'drizzlewig', 'whiffle'], BEATS = { sun: 'rain', rain: 'wind', wind: 'sun' }, CAN = { sun: 'dries', rain: 'soaks', wind: 'cools' }, KN = { sun: 'Sun', rain: 'Rain', wind: 'Wind' };
const KIND = { sun: '<svg class="kd" viewBox="0 0 40 40"><path d="M20 1l4 7 8-3 0 8 7 4-5 6 3 8-8 0-4 7-6-5-7 4-2-8-8-2 4-7-4-7 8-2 2-8 7 4z" fill="#f2903d" stroke="#2a1f3d" stroke-width="2.500" stroke-linejoin="round"/><circle cx="20" cy="20" r="8" fill="#ffe58a"/></svg>', rain: '<svg class="kd" viewBox="0 0 40 40"><path d="M20 2Q34 20 34 26A14 12 0 0 1 6 26Q6 20 20 2z" fill="#4aa9e0" stroke="#2a1f3d" stroke-width="2.500"/><path d="M13 26q0 6 6 7" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></svg>', wind: '<svg class="kd" viewBox="0 0 40 40" fill="none" stroke-linecap="round"><path d="M3 15H26q7 0 7-6t-6-5M3 23H33q5 0 5 5t-6 5M3 31H19q5 0 4 5" stroke="#2a1f3d" stroke-width="7"/><path d="M3 15H26q7 0 7-6t-6-5M3 23H33q5 0 5 5t-6 5M3 31H19q5 0 4 5" stroke="#7fdcc0" stroke-width="3.500"/></svg>' };
const HEART = on => `<svg viewBox="0 0 24 24"><path d="M12 21Q1 13 2 7q2-6 7-4l3 3 3-3q5-2 7 4 1 6-10 14z" fill="${on ? '#ef4a5e' : '#fff'}" stroke="#2a1f3d" stroke-width="2"/></svg>`;
const hearts = n => `<span class="ht" aria-label="${n} of 5 hearts">${[1, 2, 3, 4, 5].map(i => HEART(i <= n)).join('')}</span>`;

let S = { look: 0, comp: '', friends: {}, berries: 0, hats: [], verses: [0, 0, 0, 0, 0, 0], jobs: [], ch2: 0, area: 0, pos: null, sk: Maths.fresh(), ending: 0, snd: 1, ride: 0, told: {} };
try { const o = JSON.parse(localStorage.getItem(KEY)); if (o) { S = { ...S, ...o, sk: { ...S.sk, ...o.sk } }; while (S.verses.length < 6) S.verses.push(0); } } catch { }
const save = () => { if (A) { S.area = A.i; S.pos = [Math.round(hero.x), Math.round(hero.y)]; } try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { } };
const friend = id => S.friends[id], nm = id => S.friends[id]?.n || C[id].name, count = () => Object.keys(S.friends).length, inArea = i => ALL.filter(c => c.area === i && S.friends[c.id]).length;
const total = () => S.ending ? ALL.length : 20, old = () => S.verses.slice(0, 4).every(Boolean), pow = id => C[id].pow + (S.friends[id]?.h >= 5 ? 1 : 0);
const spr = (id, shut) => Art.sprite(id, shut, S.friends[id]?.hat, S.friends[id]?.h >= 5);

/* ---------- screen, loop, little animations ---------- */
const cv = $('#c'), x = cv.getContext('2d'); let vw, vh, K, land, Z, T = 0, mode = 'title', A = null, scene = null, tweens = [], parts = [];
const hero = { x: 0, y: 0, dir: 0, flip: 1, walk: 0 }, pal = { x: 0, y: 0, flip: 1, walk: 0, hop: 0 }; let trail = [];
function size() {
  vw = innerWidth; vh = innerHeight; K = Math.min(devicePixelRatio || 1, 2); cv.width = vw * K; cv.height = vh * K; land = vw > vh * 1.02; Z = Math.max(.62, Math.min(1.3, Math.min(vw, vh) / 760));
  const k = $('#card'); k.className = land ? 'land' : 'port'; k.style.width = land ? Math.min(620, vw * .55) + 'px' : ''; k.style.height = land ? '' : Math.round(vh * .62) + 'px';
  if (scene) { scene.bg = null; place(); } titleBg = null;
}
const region = () => land ? { w: vw - Math.min(620, vw * .55) - 24, h: vh, g: vh * .84 } : { w: vw, h: vh * .38 - 10, g: vh * .36 };
const tween = (o, to, ms, ease = t => t * (2 - t)) => new Promise(r => { const from = {}; for (const k in to) from[k] = o[k]; tweens.push({ o, from, to, ms, t: 0, ease, r }); });
const puff = (px, py, type, n, o = {}) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = (o.v || 130) * (.4 + Math.random()); parts.push({ x: px, y: py, vx: Math.cos(a) * v + (o.vx || 0), vy: Math.sin(a) * v + (o.vy || 0), g: o.g || 0, t: 0, life: (o.life || .9) * (.6 + Math.random() * .6), type, s: (o.s || 10) * (.6 + Math.random() * .7), c: o.c ? pick(o.c) : '#fff', r: Math.random() * 6 }); } };
function drawParts(dt) {
  for (const p of parts) { p.t += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; x.globalAlpha = Math.max(0, 1 - (p.t / p.life) ** 2); x.fillStyle = p.c; x.save(); x.translate(p.x, p.y); const s = p.s;
    if (p.type === 'heart') { x.fillStyle = '#ef4a5e'; x.beginPath(); x.moveTo(0, s); x.bezierCurveTo(-s * 1.6, -s * .2, -s * .7, -s * 1.3, 0, -s * .5); x.bezierCurveTo(s * .7, -s * 1.3, s * 1.6, -s * .2, 0, s); x.fill(); }
    else if (p.type === 'note') { x.strokeStyle = x.fillStyle = p.c; x.lineWidth = s * .28; x.beginPath(); x.ellipse(-s * .4, s * .7, s * .55, s * .4, -.4, 0, 7); x.fill(); x.beginPath(); x.moveTo(0, s * .6); x.lineTo(0, -s); x.quadraticCurveTo(s * .9, -s * .7, s * .7, 0); x.stroke(); }
    else if (p.type === 'leaf') { x.rotate(p.r + p.t * 3); x.beginPath(); x.ellipse(0, 0, s, s * .45, 0, 0, 7); x.fill(); }
    else if (p.type === 'drop') { x.rotate(Math.atan2(p.vy, p.vx) + 1.57); x.beginPath(); x.moveTo(0, -s * 1.3); x.quadraticCurveTo(s, .3 * s, 0, s * .8); x.quadraticCurveTo(-s, .3 * s, 0, -s * 1.3); x.fill(); }
    else if (p.type === 'ray') { x.rotate(Math.atan2(p.vy, p.vx)); x.fillRect(-s * 1.4, -s * .22, s * 2.8, s * .44); }
    else { x.beginPath(); x.arc(0, 0, s * (p.type === 'puff' ? 1 + p.t * 1.5 : 1), 0, 7); x.fill(); } x.restore(); }
  x.globalAlpha = 1; parts = parts.filter(p => p.t < p.life);
}
let lastT = 0, titleBg = null;
function loop(now) {
  const dt = Math.min(.05, (now - lastT) / 1000 || 0); lastT = now; T += dt;
  for (const w of tweens) { w.t += dt * 1000; const p = Math.min(1, w.t / w.ms), e = w.ease(p); for (const k in w.to) w.o[k] = w.from[k] + (w.to[k] - w.from[k]) * e; if (p >= 1) w.done = 1; } const fin = tweens.filter(w => w.done); tweens = tweens.filter(w => !w.done); fin.forEach(w => w.r());
  x.setTransform(K, 0, 0, K, 0, 0);
  if (mode === 'title') drawTitle(dt); else if (mode === 'scene') drawScene(dt); else if (mode === 'world') { if (!frozen()) update(dt); drawWorld(dt); }
  requestAnimationFrame(loop);
}
const blink = k => (T * .9 + k * 1.37) % 4 < .13;
// Draws a creature with its feet at px, py
function crit(id, px, py, s, o = {}) {
  const im = spr(id, o.shut ?? blink(id.length + id.charCodeAt(1))), b = Math.sin(T * 3 + id.charCodeAt(2)) * .018, sq = 1 + b - (o.squash || 0), h = o.hop || 0;
  x.fillStyle = 'rgba(25,10,60,.24)'; x.beginPath(); x.ellipse(px, py, 62 * s * (1 - h / 700), 15 * s, 0, 0, 7); x.fill();
  x.save(); x.translate(px, py - h); x.rotate(o.tilt || 0); x.scale((o.flip < 0 ? -1 : 1) * s * (2 - sq), s * sq); x.globalAlpha = o.alpha ?? 1; x.drawImage(im, -120, -260 + 8, 240, 280); x.restore();
}
function folk(key, p, px, py, s, dir, step, flip = 1) { x.fillStyle = 'rgba(25,10,60,.24)'; x.beginPath(); x.ellipse(px, py, 32 * s, 9 * s, 0, 0, 7); x.fill(); x.save(); x.translate(px, py); x.scale(s * flip, s); x.drawImage(Art.body(key, p, dir, step), -70, -174, 140, 190); x.restore(); }
function drawTitle() {
  if (!titleBg) titleBg = Art.mk(vw, vh, K, c => Art.backdrop(c, vw, vh, 0, .62)); x.drawImage(titleBg, 0, 0, vw, vh);
  const s = Math.min(vw / 1150, vh / 860), g = vh * .8, L = [['pelikettle', -.38, .98, 1], ['thumperoo', .37, 1.05, -1], ['kitelet', -.17, .8, 1], ['capkin', .2, .86, -1], ['echidaisy', -.27, .78, 1], ['buttonbug', .29, .74, -1]];
  L.forEach(([id, dx, k, f], i) => crit(id, vw / 2 + dx * Math.min(vw, vh * 1.5), g + (i > 3 ? vh * .1 : i > 1 ? vh * .03 : 0), s * k, { flip: f, hop: id === 'kitelet' ? 50 + Math.sin(T * 2) * 14 : Math.max(0, Math.sin(T * 3 + i * 1.4)) * 10 }));
  folk('look' + S.look, Art.LOOKS[S.look], vw / 2, g + vh * .02, s * 1.5, 0, 0); if (Math.random() < .03) puff(vw / 2 + s * 30, g - s * 120, 'note', 1, { vx: 30, vy: -70, v: 30, s: 16 * s, life: 2, c: ['#fff', '#ffcf4d', '#ef5d4c'] }); drawParts(.016);
}

/* ---------- exploring ---------- */
let wild = [], bushes = [], drops = [], goal = null, path = [], hold = null, cool = 2, shy = -1, stuck = 0, glowT = 0;
const frozen = () => busy || !$('#scr').hidden || !$('#panel').hidden; let busy = 0, extra = [];
const gateShut = () => A.out && !S.verses[A.i];
const flying = () => riding() && C[S.comp].fly;
const noGo = (px, py) => (flying() ? px < 62 || px > World.W - 62 || py < 200 || py > World.H - 90 : A.blocked(px, py)) || (gateShut() && px > A.out[0] - 50);
const loc = id => ALL.filter(c => c.area === id).map(c => c.id);
function land1() { if (flying() || !A.blocked(hero.x, hero.y)) return; for (let d = 20; d < 900; d += 20) for (let a = 0; a < 6.28; a += .4) { const px = hero.x + Math.cos(a) * d, py = hero.y + Math.sin(a) * d; if (!A.blocked(px, py, 24)) { [hero.x, hero.y] = [pal.x, pal.y] = [px, py]; trail = []; return; } } } // step off a flying friend onto solid ground
function openSpot(g) { for (let i = 0; i < 60; i++) { const t = Math.random() * 6.283, q = Math.sqrt(Math.random()) * .85, px = g[0] + Math.cos(t) * g[2] * q, py = g[1] + Math.sin(t) * g[3] * q; if (!A.blocked(px, py, 30)) return [px, py]; } return [g[0], g[1]]; }
function spawn(far) {
  const ids = loc(A.i).filter((id, i) => i < 3 || friend(id)), need = ids.filter(id => !friend(id)), out = wild.map(w => w.id);
  let id = need.find(i => !out.includes(i)) || pick(need.length && Math.random() < .6 ? need : ids), g, p, n = 0;
  do { g = pick(A.grass); p = openSpot(g); } while (far && n++ < 20 && (Math.hypot(p[0] - hero.x, p[1] - hero.y) < 500 || wild.some(w => Math.hypot(w.x - p[0], w.y - p[1]) < 130)));
  wild.push({ id, x: p[0], y: p[1], g, tx: p[0], ty: p[1], wait: Math.random() * 2, hop: 0, flip: 1 });
}
function enter(i, at) {
  if (A) A.pic.width = 0; titleBg = null; A = World.build(i); S.area = i; [hero.x, hero.y] = at && !A.blocked(...at) ? at : A.start; pal.x = hero.x - 50; pal.y = hero.y + 6; trail = []; path = []; goal = null; hold = null; cool = 1; parts = [];
  wild = []; for (let k = 0; k < 6; k++) spawn(1); bushes = A.bushes.map(([a, b]) => ({ x: a, y: b, full: 1, sh: 0 })); pickShy();
  drops = []; for (let k = 0; k < 14; k++) { const p = k < 5 ? openSpot(pick(A.grass)) : openSpot([World.W / 2, World.H / 2, 1150, 720]); drops.push(p); }
  mode = 'world'; $('#hud').hidden = false; extra = []; tune(); hud(); save(); shout(A.name, 1700);
}
function pickShy() { const id = loc(A.i)[3]; shy = !friend(id) && inArea(A.i) >= 2 ? R(0, bushes.length - 1) : -1; }
const tune = () => Sound.music('a' + A.i, inArea(A.i));
let shoutT; function shout(s, ms = 1400) { const e = $('#shout'); e.textContent = s; e.hidden = false; clearTimeout(shoutT); shoutT = setTimeout(() => e.hidden = true, ms); }
function target() { // what to do next
  const n = inArea(A.i), W = Art.FOLK[A.warden].name;
  if (A.giant && !S.verses[A.i]) { const j = A.jobs.findIndex((_, k) => !S.jobs.includes(A.i + '-' + k)), d = A.jobs.filter((_, k) => S.jobs.includes(A.i + '-' + k)).length; return j >= 0 ? { t: 'Do 3 big jobs', dots: d, at: A.jobs[j].slice(1) } : n < 3 ? { t: 'Make 3 friends', dots: n } : { t: 'Go and wake the giant', at: A.giant }; }
  if (!S.verses[A.i]) return n < 3 ? { t: `Make 3 friends`, dots: n, at: null } : { t: `Find ${W} for a challenge`, at: A.wat };
  const next = S.verses.indexOf(0); if (next >= 0 && next < 4) return next > A.i ? { t: `Follow the path to ${AREAS[A.i + 1].name}`, at: A.out } : { t: `Use the map to go to ${AREAS[next].name}` };
  if (!S.ending) return A.stone ? { t: 'Go to the big singing stone', at: [A.stone[0], A.stone[1] + 60] } : { t: 'Use the map to go to Glowgum Night' };
  if (next >= 4) return next === 5 && A.i === 4 ? { t: `Follow the path to ${AREAS[5].name}`, at: A.out } : { t: `Use the map to go to ${AREAS[next].name}` };
  return count() < total() ? { t: `${count()} of ${total()} friends found` } : { t: 'You found every friend!' };
}
function hud() {
  const g = target(); $('#goal').innerHTML = `<span>${g.t}</span>${g.dots != null ? `<span style="white-space:nowrap">${[0, 1, 2].map(i => `<i class="${i < g.dots ? 'y' : ''}"></i>`).join('')}</span>` : ''}`;
  $('#bag').innerHTML = `${icon('berry')}<span>${S.berries}</span>`; $('#pal').replaceChildren(Art.portrait(S.comp, 92, { hat: friend(S.comp)?.hat }));
  $('#bSnd').innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="#2a1f3d" stroke-width="2.400" stroke-linecap="round"><path d="M3 9v6h4l6 5V4L7 9z" fill="#2a1f3d"/><path d="${S.snd ? 'M16.500 8.500q3 3.500 0 7M19.500 5.500q5.500 6.500 0 13' : 'M17 9l5 6M22 9l-5 6'}"/></svg>`;
}
const cam = () => { const w = vw / Z, h = vh / Z; return [Math.max(0, Math.min(World.W - w, hero.x - w / 2)), Math.max(0, Math.min(World.H - h, hero.y - 40 - h / 2))]; };
const riding = () => S.ride && C[S.comp].big && friend(S.comp).h >= 2;
function near(ob) { return Math.hypot(ob.x - hero.x, (ob.y - hero.y)); }
// Jobs count once for the story. After the giant is free they come back each visit, for berries.
const jobDone = i => extra.includes(i) || (!S.verses[A.i] && S.jobs.includes(A.i + '-' + i));
function things() {
  const L = [...wild.map(w => ({ k: 'wild', o: w, x: w.x, y: w.y, r: 62 })), ...bushes.map((b, i) => ({ k: 'bush', o: b, i, x: b.x, y: b.y, r: 60 })), ...A.stumps.map((s, i) => ({ k: 'stump', o: s, x: s[0], y: s[1], r: 55 })), { k: 'warden', x: A.wat[0], y: A.wat[1], r: 62 }, { k: 'folk', x: A.fat[0], y: A.fat[1], r: 62 }];
  if (A.stone) L.push({ k: 'stone', x: A.stone[0], y: A.stone[1], r: 110 });
  (A.jobs || []).forEach(([t, a, b], i) => { if (!jobDone(i)) L.push({ k: 'job', i, t, x: a, y: b, r: 76 }); }); if (A.giant && !S.verses[A.i]) L.push({ k: 'giant', x: A.giant[0], y: A.giant[1], r: 120 }); return L;
}
cv.addEventListener('pointerdown', e => {
  Sound.init(); if (mode === 'scene') { ptr = e.clientX; return; } if (mode !== 'world' || frozen()) return;
  const [cx, cy] = cam(), wx = e.clientX / Z + cx, wy = e.clientY / Z + cy; goal = null; path = []; stuck = 0;
  if (Math.hypot(pal.x - wx, pal.y - 40 - wy) < 46 && !riding()) return pat();
  const hit = things().map(t => ({ ...t, d: Math.hypot(t.x - wx, t.y - 42 - wy) })).filter(t => t.d < t.r).sort((a, b) => a.d - b.d)[0];
  if (hit) { goal = hit; path = way(hero.x, hero.y, hit.x, hit.y + 30); return; }
  hold = { x: e.clientX, y: e.clientY, t: 0 }; try { cv.setPointerCapture(e.pointerId); } catch { }
});
const way = (ax, ay, bx, by) => flying() ? [[Math.max(66, Math.min(World.W - 66, bx)), Math.max(204, Math.min(World.H - 94, by))]] : World.route(A, ax, ay, bx, by);
let ptr = null;
cv.addEventListener('pointermove', e => { if (hold) { hold.x = e.clientX; hold.y = e.clientY; } if (mode === 'scene' && ptr !== null) ptr = e.clientX; });
const lift = () => { if (hold && hold.t < .2 && mode === 'world') { const [cx, cy] = cam(); path = way(hero.x, hero.y, hold.x / Z + cx, hold.y / Z + cy); } hold = null; };
cv.addEventListener('pointerup', lift); cv.addEventListener('pointercancel', () => hold = null);
function pat() { const f = friend(S.comp); Sound.fx('heart'); puff(pal.x, pal.y - 80, 'heart', 5, { vy: -70, v: 60, s: 11 }); tween(pal, { hop: 34 }, 160).then(() => tween(pal, { hop: 0 }, 200)); C[S.comp].song.slice(0, 3).forEach((n, i) => setTimeout(() => Sound.leaf(n, .2), 250 + i * 190)); return f; }
function move(o, dx, dy, d) { const a = Math.atan2(dy, dx); for (const t of [0, .5, -.5, 1, -1, 1.45, -1.45]) { const nx = o.x + Math.cos(a + t) * d, ny = o.y + Math.sin(a + t) * d; if (!noGo(nx, ny)) { o.x = nx; o.y = ny; return [nx, ny]; } } }
function update(dt) {
  cool = Math.max(0, cool - dt); const sp = flying() ? 430 : riding() ? 350 : 245; let dx = 0, dy = 0, going = 0;
  if (hold && (hold.t += dt) >= .2) { const [cx, cy] = cam(); dx = hold.x / Z + cx - hero.x; dy = hold.y / Z + cy - hero.y + 30; path = []; going = Math.hypot(dx, dy) > 14; }
  else if (path.length) { while (path.length && Math.hypot(path[0][0] - hero.x, path[0][1] - hero.y) < 24) path.shift(); if (path.length) { dx = path[0][0] - hero.x; dy = path[0][1] - hero.y; going = 1; } }
  if (going) {
    const ox = hero.x, oy = hero.y; move(hero, dx, dy, Math.min(sp * dt, Math.hypot(dx, dy))); const m = Math.hypot(hero.x - ox, hero.y - oy); stuck = m < sp * dt * .3 ? stuck + dt : 0; if (stuck > .5) { path = []; stuck = 0; }
    hero.dir = Math.abs(dx) > Math.abs(dy) * .8 ? 2 : dy < 0 ? 1 : 0; if (Math.abs(dx) > 4) hero.flip = dx < 0 ? -1 : 1; const w = hero.walk; hero.walk += dt * (riding() ? 7 : 9); if (Math.floor(w / 2) !== Math.floor(hero.walk / 2)) Sound.fx('step');
    const l = trail[trail.length - 1]; if (!l || Math.hypot(l[0] - hero.x, l[1] - hero.y) > 10) trail.push([hero.x, hero.y]); if (trail.length > 60) trail.shift();
  } else hero.walk = 0;
  if (riding()) { pal.x = hero.x; pal.y = hero.y; pal.flip = hero.flip; pal.walk = going ? pal.walk + dt * 9 : 0; }
  else if (Math.hypot(hero.x - pal.x, hero.y - pal.y) > 74 && trail.length) { while (trail.length > 1 && Math.hypot(trail[0][0] - pal.x, trail[0][1] - pal.y) < 20) trail.shift(); const [a, b] = trail[0], d = Math.hypot(a - pal.x, b - pal.y), far = Math.hypot(hero.x - pal.x, hero.y - pal.y), v = Math.min(d, (far > 150 ? 400 : 250) * dt); if (d > 1) { pal.x += (a - pal.x) / d * v; pal.y += (b - pal.y) / d * v; if (Math.abs(a - pal.x) > 3) pal.flip = a < pal.x ? -1 : 1; } pal.walk += dt * 9; } else { pal.walk = 0; if (Math.abs(hero.x - pal.x) > 12) pal.flip = hero.x < pal.x ? -1 : 1; }
  for (const w of wild) {
    const d = near(w); if (d < 170 || goal?.o === w) { w.seen = Math.min(1, (w.seen || 0) + dt * 5); if (w.seen === 1 && !w.said) { w.said = 1; if (!friend(w.id)) Sound.fx('look'); } w.flip = hero.x < w.x ? -1 : 1; w.hop = 0; continue; } w.seen = 0; if (d > 320) w.said = 0;
    if (w.wait > 0) { w.wait -= dt; w.hop = 0; if (w.wait <= 0) [w.tx, w.ty] = openSpot(w.g); continue; }
    const a = w.tx - w.x, b = w.ty - w.y, q = Math.hypot(a, b), v = 62 * dt; if (q < 6) { w.wait = 1 + Math.random() * 3; continue; } const nx = w.x + a / q * v, ny = w.y + b / q * v; if (A.blocked(nx, ny, 22)) { w.wait = .6; continue; } w.x = nx; w.y = ny; w.flip = a < 0 ? -1 : 1; w.t = (w.t || 0) + dt; w.hop = Math.abs(Math.sin(w.t * 7)) * 13;
  }
  while (wild.length < 6) spawn(1);
  drops = drops.filter(d => { if (Math.hypot(d[0] - hero.x, d[1] - hero.y) > 42) return 1; S.berries++; Sound.fx('berry'); puff(d[0], d[1] - 20, 'dot', 6, { c: ['#e2405e', '#ffb3c8'], s: 5, v: 90 }); hud(); });
  if (cool === 0 && !hold && (giftDue() || (S.ending && !S.ch2))) return run(news);
  // arriving somewhere
  if (goal && near(goal) < goal.r + 26) { const g = goal; goal = null; path = []; return act(g, 1); }
  if (cool === 0) { const t = things().find(t => near(t) < (t.k === 'wild' ? 54 : t.k === 'bush' || t.k === 'stump' ? 68 : t.k === 'stone' || t.k === 'giant' ? 120 : t.k === 'job' ? 92 : 70)); if (t) act(t, 0); }
  if (A.out && !gateShut() && hero.x > World.W - 80) return go(A.i + 1, [110, AREAS[A.i + 1].start[1]]);
  if (A.i && AREAS[A.i - 1].out && hero.x < 72 && Math.abs(hero.y - A.start[1]) < 120) return go(A.i - 1, [World.W - 130, AREAS[A.i - 1].out[1]]);
}
function go(i, at) { save(); enter(i, at); Sound.fx('gate'); }
function act(t, tapped) {
  if (t.k === 'wild' && (tapped || !friend(t.o.id))) return run(() => meet(t.o));
  if (t.k === 'bush') { const b = t.o; if (!b.full && !tapped && shy !== t.i) return; if (b.sh > 0) return; b.sh = .6; Sound.fx('rustle'); puff(b.x, b.y - 50, 'leaf', 7, { c: Art.THEME[A.i].leaf, s: 9, v: 110, g: 150 }); if (shy === t.i) { shy = -1; return run(async () => { await wait(350); await meet({ id: loc(A.i)[3], x: b.x, y: b.y }, 1); }); } if (b.full) { b.full = 0; for (let i = 0; i < 2; i++) drops.push([b.x + (i ? 52 : -52), b.y + 34]); } return; }
  if (t.k === 'stump') { const h = t.o[2]; if (S.hats.includes(h)) return; S.hats.push(h); save(); Sound.fx('join'); puff(t.x, t.y - 50, 'ray', 14, { c: ['#ffcf4d', '#fff'], s: 9, v: 190 }); return run(() => prize(`You found a hat!`, Art.hatPic(h), Art.HATS[h].name, 'Your friends can wear it. Look in the book.')); }
  if (t.k === 'folk' && (tapped || !S.told['f' + A.i])) return run(async () => { S.told['f' + A.i] = 1; const n = S.told['n' + A.i] = (S.told['n' + A.i] ?? -1) + 1; await talk(A.folk, tapped && n ? [A.folkSay[n % 3]] : [A.folkSay[0]]); });
  if (t.k === 'job' && (tapped || !S.verses[A.i])) return run(() => bigJob(t));
  if (t.k === 'giant' && (tapped || ready())) return run(() => rescue());
  if (t.k === 'warden' && A.giant) { if (tapped || !S.told['w' + A.i]) run(() => guide()); return; }
  if (t.k === 'warden' && (tapped || (inArea(A.i) >= 3 && !S.verses[A.i]))) return run(() => warden());
  if (t.k === 'stone' && (tapped || (old() && !S.ending))) return run(async () => { if (old()) return finale(); await talk('opal', ['The stone is asleep. It needs all four parts of the song.']); });
}
// Runs a meeting or talk, and always gives control back afterwards
async function run(fn) { if (busy) return; busy = 1; hold = null; path = []; goal = null; try { await fn(); } catch (e) { if (e !== 'bye') console.error(e); } Sound.duck(0); mode = 'world'; if (scene?.bg) scene.bg.width = 0; scene = null; parts = []; $('#card').hidden = $('#bye').hidden = $('#talk').hidden = true; $('#hud').hidden = false; busy = 0; cool = 1.3; tune(); hud(); save(); }

function drawWorld(dt) {
  const [cx, cy] = cam(), Th = Art.THEME[A.i]; x.fillStyle = Th.dark; x.fillRect(0, 0, vw, vh); x.save(); x.scale(Z, Z); x.translate(-cx, -cy);
  const sw = vw / Z, sh = vh / Z, k = A.pic.width / World.W; x.drawImage(A.pic, cx * k, cy * k, Math.min(sw, World.W - cx) * k, Math.min(sh, World.H - cy) * k, cx, cy, Math.min(sw, World.W - cx), Math.min(sh, World.H - cy));
  const see = (a, b, m = 170) => a > cx - m && a < cx + sw + m && b > cy - 40 && b < cy + sh + 280, L = [], add = (y, f) => L.push([y, f]);
  if (path.length && !goal) { const [a, b] = path[path.length - 1]; x.strokeStyle = '#ffffffcc'; x.lineWidth = 4; x.beginPath(); x.ellipse(a, b, 20 + Math.sin(T * 6) * 3, 10, 0, 0, 7); x.stroke(); }
  for (const d of drops) if (see(...d)) add(d[1], () => { const b = Math.sin(T * 3 + d[0]) * 3; x.fillStyle = 'rgba(25,10,60,.2)'; x.beginPath(); x.ellipse(d[0], d[1], 11, 4, 0, 0, 7); x.fill(); x.fillStyle = '#2a1f3d'; x.beginPath(); x.arc(d[0], d[1] - 15 + b, 13, 0, 7); x.fill(); x.fillStyle = '#e2405e'; x.beginPath(); x.arc(d[0], d[1] - 15 + b, 10, 0, 7); x.fill(); x.fillStyle = '#ffffffbb'; x.beginPath(); x.arc(d[0] - 3, d[1] - 19 + b, 3, 0, 7); x.fill(); x.fillStyle = '#4f9b4c'; x.beginPath(); x.ellipse(d[0] + 4, d[1] - 28 + b, 7, 3.5, -.5, 0, 7); x.fill(); });
  for (const t of A.trees) if (see(t.x, t.y)) add(t.y, () => { const w = 220 * t.s, h = 280 * t.s; x.fillStyle = 'rgba(25,10,60,.2)'; x.beginPath(); x.ellipse(t.x + 16, t.y + 2, 66 * t.s, 17 * t.s, 0, 0, 7); x.fill(); const hid = hero.y < t.y - 20 && hero.y > t.y - 240 * t.s && Math.abs(hero.x - t.x) < 92 * t.s; if (hid) x.globalAlpha = .5; x.drawImage(Art.tree(A.i, t.v), t.x - w / 2, t.y - h * .936, w, h); x.globalAlpha = 1; });
  for (const r of A.rocks) if (see(...r)) add(r[1], () => { x.fillStyle = 'rgba(25,10,60,.2)'; x.beginPath(); x.ellipse(r[0] + 10, r[1], 70, 15, 0, 0, 7); x.fill(); x.drawImage(Art.rock(A.i), r[0] - 75, r[1] - 106, 150, 120); });
  bushes.forEach((b, i) => { b.sh = Math.max(0, b.sh - dt); if (see(b.x, b.y)) add(b.y, () => { const s = i === shy && T % 2.2 < .7 ? Math.sin(T * 34) * .09 : b.sh ? Math.sin(b.sh * 50) * .12 * b.sh : 0; x.fillStyle = 'rgba(25,10,60,.2)'; x.beginPath(); x.ellipse(b.x + 8, b.y, 66, 14, 0, 0, 7); x.fill(); x.save(); x.translate(b.x, b.y); x.transform(1, 0, s, 1, 0, 0); if (!b.full && i !== shy) x.globalAlpha = .88; x.drawImage(Art.bush(A.i), -75, -112, 150, 120); x.restore(); if (i === shy && T % 2.2 < 1.2) bubble(b.x, b.y - 118, '?'); }); });
  for (const s of A.stumps) if (see(s[0], s[1])) add(s[1], () => { const o = S.hats.includes(s[2]); x.drawImage(Art.stump(o ? 1 : 0), s[0] - 60, s[1] - 98, 120, 110); if (!o && Math.random() < .03) puff(s[0], s[1] - 60, 'ray', 2, { c: ['#fff3b0'], s: 5, v: 60, life: .6 }); });
  const st = riding() ? 0 : [0, 1, 2, 3][Math.floor(hero.walk) % 4];
  add(A.wat[1], () => { folk(A.warden, Art.FOLK[A.warden], ...A.wat, .68, 0, 0); if (inArea(A.i) >= 3 && !S.verses[A.i]) bubble(A.wat[0], A.wat[1] - 132, '!'); });
  add(A.fat[1], () => { folk(A.folk, Art.FOLK[A.folk], ...A.fat, .64, 0, 0); if (!S.told['f' + A.i]) bubble(A.fat[0], A.fat[1] - 124, '…'); });
  for (const w of wild) if (see(w.x, w.y)) add(w.y, () => { crit(w.id, w.x, w.y, C[w.id].big ? .6 : .47, { flip: w.flip, hop: w.hop }); if (w.seen) { if (friend(w.id)) { x.globalAlpha = w.seen; bubble(w.x, w.y - 118, '♥'); x.globalAlpha = 1; } else bubble(w.x, w.y - (C[w.id].big ? 142 : 116) - w.seen * 6, '!'); } });
  if (A.out) add(A.out[1] + 40, () => gate(A.out[0] + 10, A.out[1]));
  if (A.stone) add(A.stone[1], () => stone(...A.stone));
  (A.jobs || []).forEach(([t, a, b], i) => { if (see(a, b)) add(b, () => { const d = jobDone(i); x.drawImage(Art.job(t, d ? 1 : 0), a - 85, b - 156, 170, 170); if (!d) { const q = b - 172 + Math.sin(T * 4) * 4; x.fillStyle = '#2a1f3d'; x.beginPath(); x.arc(a, q, 27, 0, 7); x.fill(); x.fillStyle = '#ffcf4d'; x.beginPath(); x.arc(a, q, 22, 0, 7); x.fill(); x.fillStyle = '#2a1f3d'; x.font = '900 30px Grandstander, sans-serif'; x.textAlign = 'center'; x.fillText('★', a, q + 11); } }); });
  if (A.giant && !S.verses[A.i] && see(...A.giant)) add(A.giant[1], () => { const id = giantOf(A.i); crit(id, ...A.giant, 1.3, { shut: true, flip: -1 }); x.drawImage(Art.net(), A.giant[0] - 150, A.giant[1] - 210, 300, 240); if (Math.random() < .03) puff(A.giant[0], A.giant[1] - 190, 'note', 1, { vy: -50, v: 30, s: 16, life: 2, c: ['#fff', '#b48cf0'] }); });
  if (riding()) add(hero.y + (flying() ? 400 : 0), () => { const h = flying() ? 74 + Math.sin(T * 3) * 9 : pal.walk ? Math.abs(Math.sin(pal.walk)) * 22 : 0; x.save(); folk('look' + S.look, Art.LOOKS[S.look], hero.x - 14 * hero.flip, hero.y - 74 - h, .6, hero.dir === 0 ? 2 : hero.dir, 0, hero.flip); x.restore(); crit(S.comp, hero.x, hero.y, .72, { flip: hero.flip, hop: h }); });
  else { add(hero.y, () => folk('look' + S.look, Art.LOOKS[S.look], hero.x, hero.y, .66, hero.dir, st, hero.dir === 2 ? hero.flip : 1)); add(pal.y, () => crit(S.comp, pal.x, pal.y, C[S.comp].big ? .56 : .42, { flip: pal.flip, hop: pal.hop + (pal.walk ? Math.abs(Math.sin(pal.walk)) * 12 : 0) })); }
  L.sort((a, b) => a[0] - b[0]).forEach(l => l[1]());
  if (A.i === 3 ? Math.random() < .12 : Math.random() < .04) parts.push({ x: cx + Math.random() * sw, y: cy + Math.random() * sh, vx: 14, vy: A.i === 3 ? -14 : 22, g: 0, t: 0, life: 4, type: A.i === 3 ? 'dot' : 'leaf', s: A.i === 3 ? 3.5 : 7, c: A.i === 3 ? '#d6ffe0' : pick([...Th.leaf, ...Th.flower]), r: Math.random() * 6 });
  drawParts(dt); x.restore();
  if (A.i === 3) { const hx = (hero.x - cx) * Z, hy = (hero.y - 40 - cy) * Z, g = x.createRadialGradient(hx, hy, 90, hx, hy, Math.max(vw, vh) * .75); g.addColorStop(0, 'rgba(255,214,140,.14)'); g.addColorStop(.3, 'rgba(20,16,70,.06)'); g.addColorStop(1, 'rgba(14,10,54,.58)'); x.fillStyle = g; x.fillRect(0, 0, vw, vh); }
  const g = target(); if (g.at && !busy) { const px = (g.at[0] - cx) * Z, py = (g.at[1] - 60 - cy) * Z; if (px < 20 || py < 20 || px > vw - 20 || py > vh - 20) { const a = Math.atan2(py - vh / 2, px - vw / 2), m = 64, q = Math.min((vw / 2 - m) / Math.abs(Math.cos(a) || .001), (vh / 2 - m - 30) / Math.abs(Math.sin(a) || .001)) + Math.sin(T * 5) * 6; x.save(); x.translate(vw / 2 + Math.cos(a) * q, vh / 2 + Math.sin(a) * q); x.rotate(a); x.beginPath(); x.moveTo(30, 0); x.lineTo(-16, 26); x.lineTo(-6, 0); x.lineTo(-16, -26); x.closePath(); x.lineJoin = 'round'; x.lineWidth = 10; x.strokeStyle = '#2a1f3d'; x.stroke(); x.fillStyle = '#ffcf4d'; x.fill(); x.restore(); } }
}
function bubble(px, py, s) { const b = Math.sin(T * 5) * 3; x.fillStyle = '#2a1f3d'; x.beginPath(); x.arc(px, py + b, 21, 0, 7); x.moveTo(px - 9, py + 15 + b); x.lineTo(px, py + 32 + b); x.lineTo(px + 9, py + 15 + b); x.fill(); x.fillStyle = s === '♥' ? '#ffdbe2' : '#fff'; x.beginPath(); x.arc(px, py + b, 17, 0, 7); x.fill(); x.fillStyle = s === '♥' ? '#ef4a5e' : '#a03327'; x.font = '900 26px Grandstander, sans-serif'; x.textAlign = 'center'; x.fillText(s, px, py + 10 + b); }
function gate(gx, gy) {
  const shut = gateShut(), B = '#7a4a2b'; x.lineCap = 'round'; x.strokeStyle = '#2a1f3d'; x.lineWidth = 32; const arch = () => { x.beginPath(); x.moveTo(gx, gy + 62); x.lineTo(gx - 6, gy - 120); x.quadraticCurveTo(gx + 20, gy - 190, gx + 46, gy - 150); x.lineTo(gx + 44, gy - 40); x.stroke(); }; arch(); x.strokeStyle = B; x.lineWidth = 22; arch();
  for (let i = 0; i < 11; i++) { const a = i / 10, px = gx - 6 + a * 54, py = gy - 130 - Math.sin(a * 3.14) * 42; x.fillStyle = Art.THEME[A.i].leaf[i % 3]; x.beginPath(); x.ellipse(px, py, 17, 11, i, 0, 7); x.fill(); if (i % 3 === 0) { x.fillStyle = Art.THEME[A.i].flower[i % 2 + 1]; x.beginPath(); x.arc(px, py - 4, 7, 0, 7); x.fill(); } }
  if (shut) { x.lineWidth = 11; for (let i = 0; i < 6; i++) { x.strokeStyle = i % 2 ? '#3d7a4a' : '#2f5f3e'; x.beginPath(); x.moveTo(gx - 10 + i * 9, gy + 62 - i * 20); x.bezierCurveTo(gx - 40, gy + 20 - i * 26, gx + 70, gy - 10 - i * 22, gx + 4 + i * 6, gy - 110); x.stroke(); } for (let i = 0; i < 9; i++) { x.fillStyle = Art.THEME[A.i].leaf[i % 3]; x.beginPath(); x.ellipse(gx + 10 + Math.sin(i * 2.4) * 30, gy + 46 - i * 19, 15, 9, i * 1.1, 0, 7); x.fill(); } }
}
function stone(a, b) {
  const n = S.verses.slice(0, 4).reduce((t, v) => t + v, 0), cols = ['#ffcf4d', '#4aa9e0', '#ef6a4e', '#9ffbe2']; Creatures.use(x, k => { x.save(); x.translate(a - 90, b - 218); k.f('M24 220Q10 120 40 50Q70 -6 112 20Q160 56 158 220Q90 240 24 220z', '#a9a4dd', { k: 1.8 }); x.restore(); });
  cols.forEach((c, i) => { const px = a - 32 + (i % 2) * 52, py = b - 128 + Math.floor(i / 2) * 58; if (i < n) { x.fillStyle = c; x.globalAlpha = .3 + Math.sin(T * 3 + i) * .12; x.beginPath(); x.arc(px, py, 30, 0, 7); x.fill(); x.globalAlpha = 1; } x.fillStyle = i < n ? c : '#7d78bd'; x.strokeStyle = '#2a1f3d'; x.lineWidth = 5; x.beginPath(); x.ellipse(px, py, 15, 20, .5, 0, 7); x.stroke(); x.fill(); });
}

/* ---------- talking ---------- */
function talk(who, lines) {
  const t = $('#talk'), fc = t.querySelector('.fc'), p = Art.FOLK[who]; t.hidden = false;
  return lines.reduce((pr, s) => pr.then(() => new Promise(r => { fc.replaceChildren(p ? Art.face(who, p, 112) : Art.portrait(who, 108, { hat: friend(who)?.hat })); t.querySelector('b').textContent = p ? p.name : nm(who); t.querySelector('p').textContent = s; Sound.say(s); const at = performance.now(); t.onclick = () => { if (performance.now() - at < 250) return; Sound.fx('tap'); Sound.hush(); r(); }; })), Promise.resolve()).then(() => { t.hidden = true; });
}
function prize(h, pic, name, text, btns = ['Hooray!']) {
  const p = $('#panel'), d = p.querySelector('.pan'); d.innerHTML = `<h2>${h}</h2><div class="pp"></div><h3 style="font-size:28px">${esc(name)}</h3><p>${text}</p><div class="row">${btns.map((b, i) => `<button class="btn ${i ? 'b2' : ''}">${b}</button>`).join('')}</div>`; d.querySelector('.pp').append(pic); p.hidden = false; Sound.say(`${h} ${name}. ${text}`);
  return new Promise(r => d.querySelectorAll('.btn').forEach((b, i) => b.onclick = () => { Sound.fx('tap'); p.hidden = true; r(i); }));
}
const esc = s => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

/* ---------- meetings and challenges, drawn on a painted stage ---------- */
function stage(actors, o = {}) { scene = { area: A.i, actors, ...o }; mode = 'scene'; $('#hud').hidden = true; parts = []; place(); }
function place() { const r = region(); for (const a of scene.actors) { if (a.px !== undefined) a.x = a.px * (scene.wide ? vw : r.w); a.y = r.g + (a.py || 0) * r.h; a.s = (a.k || 1) * Math.min(r.w / 560, r.h / (land ? 620 : 330)); } }
function drawScene(dt) {
  if (!scene) return; if (!scene.bg) scene.bg = Art.mk(vw, vh, K, c => Art.backdrop(c, vw, vh, scene.area, land ? .66 : .27)); x.drawImage(scene.bg, 0, 0, vw, vh);
  scene.tick?.(dt);
  for (const a of scene.actors) { if (a.hide) continue; if (a.pic) { x.drawImage(a.pic, a.x - 85 * a.s + Math.sin(T * 60) * (a.shake || 0), a.y - 156 * a.s, 170 * a.s, 170 * a.s); } else if (a.folk) folk(a.folk, a.p, a.x, a.y, a.s, a.dir ?? 2, 0, a.flip || 1); else crit(a.id, a.x + Math.sin(T * 60) * (a.shake || 0), a.y, a.s, { flip: a.flip, hop: a.hop || 0, tilt: a.tilt, shut: a.shut, alpha: a.alpha }); if (a.net) x.drawImage(Art.net(), a.x - 116 * a.s, a.y - 185 * a.s, 232 * a.s, 205 * a.s); if (a.hp != null) pips(a); }
  scene.over?.(dt); drawParts(dt);
}
function pips(a) { for (let i = 0; i < 2; i++) { const px = a.x + (i - .5) * 46 * a.s, py = a.y - 268 * a.s; x.beginPath(); x.arc(px, py, 18 * a.s, 0, 7); x.lineWidth = 5; x.strokeStyle = '#2a1f3d'; x.stroke(); x.fillStyle = i < a.hp ? '#ef5d4c' : '#ffffff88'; x.fill(); if (i < a.hp) { x.fillStyle = '#fff'; x.beginPath(); x.ellipse(px - 4 * a.s, py + 6 * a.s, 5 * a.s, 4 * a.s, -.4, 0, 7); x.fill(); x.fillRect(px - 1 * a.s, py - 9 * a.s, 3 * a.s, 15 * a.s); } } }
const jump = async (a, n = 1) => { for (let i = 0; i < n; i++) { await tween(a, { hop: 46 * a.s }, 150); await tween(a, { hop: 0 }, 170, t => t * t); } };
let leave = null; const canLeave = p => Promise.race([p, new Promise((_, r) => { leave = () => r('bye'); })]);
$('#bye').onclick = () => { Sound.hush(); Sound.fx('tap'); leave?.(); };
let lastType = '';
function typeFor(id) { let t = C[id].likes; if (t === 'any' || t === lastType) { const k = Object.keys(S.sk).filter(k => k !== lastType && k !== 'team' && (A.i > 3 || !Maths.TYPES[k].ch)), lo = Math.min(...k.map(i => S.sk[i].seen)); t = pick(k.filter(i => S.sk[i].seen <= lo + 1)); } return t; }
let lastQ = '';
const pals = ids => ids.map(id => ({ id, name: nm(id), pow: pow(id) }));
async function ask(type, who, t) { let q, n = 0; const mine = Object.keys(S.friends), able = mine.filter(id => C[id].talent === t), ctx = { friends: pals(type === 'team' ? able.length > 2 ? able : [...able, ...shuf(mine.filter(id => !able.includes(id)))].slice(0, 5) : mine) }; do q = Maths.make(type, S.sk[type].lvl, ctx); while (JSON.stringify([q.ans, q.best]) === lastQ && n++ < 6); lastQ = JSON.stringify([q.ans, q.best]); lastType = type; const k = $('#card'); k.hidden = false; Sound.duck(1); const ok = await canLeave(Puzzles.ask(k, q, who)); Sound.duck(0); Maths.record(S.sk[type], ok); save(); crew = q.chosen || crew; return ok; }
let crew = [];
const LEAFC = ['#f0b429', '#ef6a4e', '#57b58a', '#4a9fe0'], MARK = ['M12 2l3 7h7l-6 5 2 8-6-5-6 5 2-8-6-5h7z', 'M12 2l10 18H2z', 'M12 2a10 10 0 1 0 .1 0z', 'M3 3h18v18H3z'];
// Whistle the creature's song back. Wrong notes just play it again.
async function whistle(id, actor) {
  const song = C[id].song, k = $('#card'); k.innerHTML = `<div class="pz"><div class="qn"><p>Listen. Then whistle it back!</p></div><div class="pb"><div class="leaves">${LEAFC.map((c, i) => `<button style="background:${c}" aria-label="Leaf ${i + 1}"><svg viewBox="0 0 24 24"><path d="${MARK[i]}"/></svg></button>`).join('')}</div><button class="btn b2">Hear it again</button></div><p class="tip" role="status"></p></div>`; k.hidden = false; Sound.say('Listen. Then whistle it back!');
  const b = [...k.querySelectorAll('.leaves button')], tip = k.querySelector('.tip'), again = k.querySelector('.b2'); let at = 0, lock = 1, miss = 0, token = 0; Sound.duck(1);
  const flash = (i, ms = 330) => { b[i].classList.add('on'); Sound.leaf(i); puff(actor.x + actor.s * 40, actor.y - actor.s * 190, 'note', 1, { vx: 60, vy: -90, v: 20, s: 17 * actor.s, c: [LEAFC[i]], life: 1.4 }); setTimeout(() => b[i].classList.remove('on'), ms); };
  const play = async () => { const t = ++token; lock = 1; at = 0; tip.className = 'tip'; tip.textContent = ''; await wait(600); for (const i of song) { if (t !== token || k.hidden || !b[0].isConnected) return; flash(i); tween(actor, { hop: 20 * actor.s }, 130).then(() => tween(actor, { hop: 0 }, 150)); await wait(540); } if (t !== token) return; lock = 0; tip.textContent = 'Your turn!'; if (miss > 1) b[song[0]].classList.add('glow'); };
  again.onclick = play; setTimeout(play, 900);
  return canLeave(new Promise(res => b.forEach((el, i) => el.onclick = async () => {
    if (lock) return; b.forEach(e => e.classList.remove('glow')); flash(i, 220);
    if (song[at] !== i) { miss++; lock = 1; tip.className = 'tip help'; tip.textContent = 'Nearly! Listen once more.'; await wait(700); return play(); }
    at++; if (at === song.length) { lock = 1; token++; tip.className = 'tip good'; tip.textContent = 'What a lovely tune!'; Sound.fx('right'); await wait(900); Sound.duck(0); res(); } else if (miss > 1) b[song[at]].classList.add('glow');
  })));
}
function addHeart(id, n = 1) { const f = friend(id), was = f.h; f.h = Math.min(5, f.h + n); return was < 5 && f.h === 5; }
async function bloom(id) { Sound.fx('join'); await prize(`${esc(nm(id))} is in bloom!`, Art.portrait(id, 220, { bloom: 1, hat: friend(id).hat }), 'Best friends', 'You have five hearts. Flowers grow where it sits.'); }
async function join(id, first) {
  S.friends[id] = { h: 1, n: '' }; save(); Sound.fx('join'); $('#card').hidden = $('#bye').hidden = true; for (let i = 0; i < 3; i++) setTimeout(() => puff(region().w / 2, region().g - 120, 'ray', 16, { c: ['#ffcf4d', '#fff', '#ef5d4c', '#9fe3c0'], s: 11, v: 320 }), i * 200);
  const r = await prize('A new friend!', Art.portrait(id, 220), C[id].name, C[id].about, first ? ['Hooray!'] : ['Keep going', 'Travel with me']); if (r === 1) { S.comp = id; S.ride = 0; }
}
async function meet(w, hidden) {
  const id = w.id, c = C[id], known = friend(id), L = Art.LOOKS[S.look]; Sound.fx('look');
  const me = { id, px: .6, k: land ? 1.32 : 1.2, flip: -1, hop: 0, py: .02 }; stage([{ folk: 'look' + S.look, p: L, px: .14, k: 1.15, py: .01, flip: 1 }, { id: S.comp, px: .29, k: .62, py: .05, flip: 1 }, me]); $('#bye').hidden = false; shout(known ? `${nm(id)} is happy to see you!` : hidden ? `You found a shy ${c.name}!` : `It is a ${c.name}!`, 1900); jump(me, 2); await canLeave(wait(1300));
  const t = c.likes;
  if (known) { await ask(t, id); const b = addHeart(id); S.berries += 3; Sound.fx('heart'); puff(me.x, me.y - 190 * me.s, 'heart', 9, { vy: -90, v: 110, s: 17 }); shout('One more heart, and 3 berries!', 1500); $('#card').hidden = true; await jump(me, 2); await wait(700); if (b) await bloom(id); }
  else {
    await canLeave(talk(id, [`Hello! I love ${{ path: 'finding the way', shape: 'shapes', mirror: 'matching wings', flash: 'fireflies', line: 'number trails', clue: 'number clues', measure: 'measuring twigs', graph: 'sorting things', days: 'the calendar', map: 'treasure maps', lock: 'secret codes', trade: 'swapping', order: 'neat lines' }[t]}. Can you help me?`]));
    for (let i = 0; i < 2; i++) { await ask(i && A.i > 3 ? typeFor('lyralong') : t, id); puff(me.x, me.y - 190 * me.s, 'heart', 5, { vy: -90, v: 90, s: 15 }); jump(me, 1); }
    shout('It wants to sing with you!', 1500); await whistle(id, me); await jump(me, 2); await join(id);
    if (!hidden && inArea(A.i) >= 2 && shy < 0) pickShy();
    if (inArea(A.i) === 2 && shy >= 0) { $('#card').hidden = true; await talk(S.comp, ['Psst! A bush is shaking. Who is in there?']); }
    if (inArea(A.i) === 3 && !S.verses[A.i] && !A.giant) { $('#card').hidden = true; await talk(S.comp, [`We have 3 friends here! Let us find ${Art.FOLK[A.warden].name}.`]); }
  }
  const i = wild.indexOf(w); if (i >= 0) wild.splice(i, 1);
}

const WARD = [
  ['You made three friends! Shall we have a friendly challenge?', 'Solve a puzzle, and your friend does its big move.', 'Sun dries Rain. Rain soaks Wind. Wind cools Sun.'],
  ['Ahoy! My creek friends want to play.', 'Pick a friend that is strong, and it pops two notes!'],
  ['You climbed all this way! Let us see those big moves.'],
  ['You came back, and with so many friends! One last challenge, dear.'],
];
async function warden() {
  const W = A.warden, i = A.i, n = inArea(i);
  if (S.verses[i]) { await talk(W, [pick(['That was so much fun. Want to play again?', 'The wood sounds happier each day.'])]); const r = await prize('Play again?', Art.face(W, Art.FOLK[W], 160), Art.FOLK[W].name, 'You can win 5 berries.', ['Yes!', 'Not now']); if (r) return; }
  else { if (n < 3) return talk(W, [`The storm blew our song away. I have one part of it. Make ${3 - n} more ${n === 2 ? 'friend' : 'friends'} here, then come back!`]); await talk(W, WARD[i]); }
  const again = S.verses[i]; await contest(W, A.team); S.berries += 5;
  if (!again) {
    S.verses[i] = 1; save(); mode = 'world'; scene = null; $('#card').hidden = $('#bye').hidden = true; Sound.music('long', i + 1);
    await talk(W, [['What a show! Here is the first part of the song.', 'Well sailed! Here is the next part of the song.', 'Wow! Here is the third part of the song.', 'Here is the last part. Now take it to the big stone.'][i]]);
    const gift = STARTERS.find(s => !friend(s)); if (gift) { await talk(W, ['This little one wants to go with you too.']); await join(gift); }
    if (A.out) { Sound.fx('gate'); await talk(W, [`The gate is open. ${AREAS[i + 1].name} is next. This is a good spot for a rest, too.`]); }
  }
}
function pickFriend(foe) {
  const mine = Object.keys(S.friends).sort((a, b) => (b === S.comp) - (a === S.comp) || friend(b).h - friend(a).h), got = [], per = {}; for (const id of mine) { const k = C[id].kind; if ((per[k] = (per[k] || 0) + 1) <= 2 && got.length < 6) got.push(id); }
  const k = $('#card'); k.innerHTML = `<div class="pz"><div class="qn"><p>${C[foe].name} is a ${KN[C[foe].kind]} friend. Who will go?</p></div><div class="beats" aria-label="Sun dries Rain. Rain soaks Wind. Wind cools Sun.">${['sun', 'rain', 'wind'].map(a => `${KIND[a]}<b>${CAN[a]}<br>▶</b>`).join('')}${KIND.sun}</div><div class="fr"></div></div>`; k.hidden = false; k.scrollTop = 0; Sound.say(`${C[foe].name} is a ${KN[C[foe].kind]} friend. Who will go?`);
  return canLeave(new Promise(r => { for (const id of got) { const b = $e(`<button>${KIND[C[id].kind]}</button>`); b.append(Art.portrait(id, 108, { hat: friend(id).hat }), nm(id)); b.onclick = () => { Sound.fx('tap'); r(id); }; k.querySelector('.fr').append(b); } }));
}
async function bigMove(a, b, strong) {
  const kind = C[a.id].kind; shout(C[a.id].move + '!', 1300); await tween(a, { hop: 70 * a.s }, 260); Sound.fx(kind); const dx = b.x - a.x, ty = b.y - 100 * b.s, sy = a.y - 130 * a.s, n = strong ? 34 : 20;
  for (let i = 0; i < n; i++) setTimeout(() => { const px = a.x + dx * .15, py = sy - 20, t = .5, j = (Math.random() - .5) * 90 * b.s; parts.push({ x: px, y: py, vx: dx * .85 / t, vy: (ty + j - py) / t - (kind === 'sun' ? 0 : 200 * t), g: kind === 'sun' ? 0 : 400, t: 0, life: .56, type: { sun: 'ray', rain: 'drop', wind: 'leaf' }[kind], s: (strong ? 17 : 13) * a.s * (.7 + Math.random() * .6), c: pick({ sun: ['#ffcf4d', '#f2903d', '#fff3b0'], rain: ['#4aa9e0', '#9fe3f2', '#fff'], wind: ['#7fdcc0', '#57b58a', '#eafff6'] }[kind]), r: Math.random() * 6 }); }, i * 16);
  tween(a, { hop: 0 }, 260); await wait(560); Sound.fx('puff'); b.shake = 7; puff(b.x, ty, 'puff', strong ? 16 : 8, { c: ['#ffffffdd', '#fff3b0'], s: 16 * b.s, v: 210 }); if (strong) { await wait(250); shout('Extra strong!', 1100); } await wait(500); b.shake = 0;
}
async function contest(W, team) {
  const P = Art.FOLK[W], foe = { id: team[0], px: .76, k: 1, flip: -1, hop: 0, hp: 2, py: .03, hide: 1 }, me = { id: S.comp, px: .25, k: 1, flip: 1, hop: 0, py: .07 }; stage([{ folk: W, p: P, px: .93, k: .95, py: -.06, flip: -1 }, me, foe]); Sound.music('show', 4); $('#bye').hidden = false; shout('Friendly challenge!', 1400); await canLeave(wait(1200));
  const helped = new Set();
  for (const [n, id] of team.entries()) {
    foe.id = id; foe.hp = 2; foe.hide = 0; foe.alpha = 1; foe.tilt = 0; foe.shut = undefined; shout(`Here comes ${C[id].name}!`, 1300); await jump(foe, 2); await canLeave(wait(400));
    while (foe.hp > 0) {
      const mine = await pickFriend(id); me.id = mine; helped.add(mine); jump(me, 1); await ask(typeFor(mine), mine); const strong = BEATS[C[mine].kind] === C[id].kind; await bigMove(me, foe, strong); foe.hp -= strong ? 2 : 1;
      if (foe.hp > 0) await canLeave(dodge(me, foe));
    }
    foe.hp = null; foe.shut = true; shout(`${C[id].name} is puffed out!`, 1400); await tween(foe, { tilt: -.2 }, 300); await wait(900); foe.hide = 1;
  }
  Sound.fx('join'); shout('You did it!', 1500); for (let i = 0; i < 4; i++) { puff(me.x, me.y - 150 * me.s, 'ray', 14, { c: ['#ffcf4d', '#fff', '#ef5d4c', '#7fdcc0'], s: 11, v: 330 }); await jump(me, 1); }
  for (const id of helped) if (addHeart(id)) await bloom(id);
}
// The other creature's turn: slide to dodge the burrs and catch berries. A bump only makes your friend giggle.
function dodge(me, foe) {
  $('#card').hidden = true; scene.wide = 1; const px0 = me.px, fx0 = foe.px; me.px = .5; foe.px = .86; place(); ptr = me.x; let t = 0, next = .5, things = [], got = 0, dizzy = 0; shout('Slide to dodge! Catch the berries!', 1800); Sound.say('Slide to dodge! Catch the berries!'); const s = me.s;
  return new Promise(r => {
    scene.tick = dt => {
      t += dt; next -= dt; dizzy = Math.max(0, dizzy - dt); if (ptr !== null && !dizzy) { const d = Math.max(60, Math.min(vw - 60, ptr)) - me.x; me.x += Math.sign(d) * Math.min(Math.abs(d), 900 * dt); if (Math.abs(d) > 6) me.flip = d < 0 ? -1 : 1; } me.tilt = dizzy ? Math.sin(t * 22) * .25 : 0; me.shut = dizzy ? true : undefined;
      if (next <= 0 && t < 6.5) { next = .42; const good = Math.random() < .55; things.push({ x: 70 + Math.random() * (vw - 140), y: -40, v: vh * (.34 + Math.random() * .12), good }); if (Math.random() < .5) tween(foe, { hop: 30 * foe.s }, 150).then(() => tween(foe, { hop: 0 }, 170)); }
      for (const o of things) { o.y += o.v * dt; if (!o.gone && Math.abs(o.x - me.x) < 74 * s + 16 && o.y > me.y - 185 * s && o.y < me.y) { if (o.good) { o.gone = 1; got++; S.berries++; Sound.fx('berry'); puff(o.x, o.y, 'dot', 7, { c: ['#e2405e', '#ffb3c8'], s: 7 }); } else if (!dizzy) { o.gone = 1; dizzy = .8; Sound.fx('puff'); puff(o.x, o.y, 'puff', 8, { c: ['#fff', '#d9c8f5'], s: 14 }); } } } things = things.filter(o => !o.gone && o.y < me.y + 30);
      if (t > 7.6) { scene.tick = scene.over = null; scene.wide = 0; me.px = px0; foe.px = fx0; me.flip = 1; me.tilt = 0; me.shut = undefined; place(); shout(got ? `You caught ${got} ${got > 1 ? 'berries' : 'berry'}!` : 'Phew!', 1200); setTimeout(r, 900); }
    };
    scene.over = () => { const q = Math.max(.7, s); for (const o of things) { if (o.good) { x.fillStyle = '#2a1f3d'; x.beginPath(); x.arc(o.x, o.y, 24 * q, 0, 7); x.fill(); x.fillStyle = '#e2405e'; x.beginPath(); x.arc(o.x, o.y, 19 * q, 0, 7); x.fill(); x.fillStyle = '#ffffffcc'; x.beginPath(); x.arc(o.x - 6 * q, o.y - 7 * q, 5 * q, 0, 7); x.fill(); x.fillStyle = '#4f9b4c'; x.beginPath(); x.ellipse(o.x + 6 * q, o.y - 25 * q, 13 * q, 6 * q, -.5, 0, 7); x.fill(); } else { x.save(); x.translate(o.x, o.y); x.rotate(t * 3 + o.x); x.strokeStyle = '#2a1f3d'; x.lineWidth = 7 * q; x.beginPath(); for (let i = 0; i < 10; i++) { const a = i * .628; x.moveTo(0, 0); x.lineTo(Math.cos(a) * 31 * q, Math.sin(a) * 31 * q); } x.stroke(); x.fillStyle = '#8f8fae'; x.beginPath(); x.arc(0, 0, 21 * q, 0, 7); x.fill(); x.stroke(); x.restore(); } } };
  });
}
/* ---------- chapter two: big jobs and sleeping giants ---------- */
const giantOf = i => ALL.find(c => c.giant === i).id, jobsLeft = () => A.jobs.filter((_, k) => !S.jobs.includes(A.i + '-' + k)).length, ready = () => !jobsLeft() && inArea(A.i) >= 3;
async function guide() {
  S.told['w' + A.i] = 1; const W = A.warden, g = C[giantOf(A.i)].name, j = jobsLeft(), n = inArea(A.i);
  if (S.verses[A.i]) return talk(W, [`${g} is free, thanks to you! The big jobs are back too, if you want more berries.`]);
  await talk(W, j === 3 && !n ? [A.i === 4 ? `Hello! Poor ${g} is stuck in old nets and can not wake up.` : `You made it! ${g} the sky dragon is asleep, all tangled up.`, 'We need three bells to wake it. They are in the big jobs, with a star on top.', 'No friend can do a big job alone. Make a team!'] : ready() ? [`You have all three bells! Go and wake ${g}.`] : [j ? `${j} more big ${j > 1 ? 'jobs' : 'job'} to do.` : 'You have all three bells!', ...(n < 3 ? [`Make ${3 - n} more ${n === 2 ? 'friend' : 'friends'} here too.`] : [])]);
}
const JOB = { lift: ['A huge rock! It is too heavy for one friend.', 'The rock weighs {n}. Who can lift it?'], swim: ['A chest at the bottom! The water is deep.', 'It is {n} steps down. Who can swim it?'], fly: ['A chest up in a nest! It is very high.', 'The nest is {n} steps up. Who can fly it?'], glow: ['A dark cave. Something is inside.', 'The cave needs {n} light. Who can glow?'] };
// Pulls together: the chosen friends hop in a row, then do their move
async function heave(acts, to) { for (const a of acts) a.hide = 1; crew.forEach((id, i) => { const a = acts[i]; if (a) Object.assign(a, { id, hide: 0, px: .12 + i * .15, hop: 0 }); }); place(); shout('Ready, set, go!', 1200); const on = acts.filter(a => !a.hide); for (let i = 0; i < 2; i++) { Sound.fx('hop'); await Promise.all(on.map(a => jump(a))); } to.shake = 7; Sound.fx(C[on[0].id].kind); on.forEach(a => puff(a.x, a.y - 120 * a.s, { sun: 'ray', rain: 'drop', wind: 'leaf' }[C[a.id].kind], 14, { c: ['#ffcf4d', '#fff', '#7fdcc0', '#9fe3f2'], s: 11, v: 260 })); await wait(600); to.shake = 0; }
async function teamUp(t, who) { const [, line] = JOB[t]; const o = Puzzles.askTeam; Puzzles.askTeam = line; try { return await ask('team', who, t); } finally { Puzzles.askTeam = o; } }
async function bigJob(j) {
  const box = { pic: Art.job(j.t, 0), px: .74, k: 1.5, py: .02 }, acts = [0, 1, 2].map(i => ({ id: S.comp, px: .2 + i * .15, k: .74, py: .05 + (i % 2) * .03, flip: 1, hop: 0, hide: i > 0 })), again = S.verses[A.i];
  stage([box, ...acts]); $('#bye').hidden = false; shout('A big job!', 1500); await canLeave(wait(1000)); if (!again) await canLeave(talk(S.comp, [JOB[j.t][0]]));
  await teamUp(j.t, S.comp); $('#card').hidden = true; await heave(acts, box); box.pic = Art.job(j.t, 0); await canLeave(talk(crew[0] || S.comp, ['We did it! But the chest has a puzzle on it too.']));
  await ask(pick(['map', 'lock', 'trade', 'order'].filter(k => k !== lastType && S.sk[k].seen <= Math.min(...['map', 'lock', 'trade', 'order'].filter(k => k !== lastType).map(k => S.sk[k].seen)) + 1)), S.comp);
  box.pic = Art.job(j.t, 1); Sound.fx('gate'); puff(box.x, box.y - 90 * box.s, 'ray', 26, { c: ['#ffcf4d', '#fff'], s: 12, v: 300 }); for (const id of crew) if (friend(id) && addHeart(id)) await bloom(id);
  extra.push(j.i); const key = A.i + '-' + j.i; S.berries += 5; if (!S.jobs.includes(key)) S.jobs.push(key); save(); $('#card').hidden = $('#bye').hidden = true; await wait(600); const left = jobsLeft();
  await prize(again ? 'Well done, team!' : 'You found a bell!', Art.mk(150, 130, 2, c => Creatures.use(c, k => { k.f('M28 98Q40 84 42 52Q46 18 75 18Q104 18 108 52Q110 84 122 98z', '#ffcf4d', { k: 1.3 }); k.f(k.el(75, 108, 12, 10), '#e39a35', { k: .4 }); k.f(k.el(75, 14, 9), '#e39a35', { k: .3 }); })), again ? '5 berries' : `Bell ${3 - left} of 3`, again ? 'The job will be back next time you visit.' : left ? 'And 5 berries for your team.' : 'That is all three! Time to wake the giant.');
}
async function rescue() {
  const id = giantOf(A.i), g = C[id]; if (!ready()) return talk(A.warden, [jobsLeft() ? `Shh. ${g.name} is fast asleep. You need three bells from the big jobs.` : `Make ${3 - inArea(A.i)} more friends here first. We need everyone!`]);
  const big = { id, px: .7, k: 1.5, flip: -1, hop: 0, py: .02, shut: true, net: 1 }, acts = [0, 1, 2].map(i => ({ id: S.comp, px: .1 + i * .13, k: .66, py: .05 + (i % 2) * .03, flip: 1, hop: 0, hide: i > 0 })); stage([big, ...acts]); Sound.music('show', 4); $('#bye').hidden = false; shout('Wake the giant!', 1700); Sound.fx('gate'); await canLeave(wait(1300));
  const t = A.i === 4 ? 'swim' : 'fly'; await canLeave(talk(A.warden, ['Ding, ding, ding! It is stirring. First, the team has to pull off the net.'])); await ask('team', id, t); $('#card').hidden = true; await heave(acts, big); big.net = 0; shout('The net is off!', 1300); await wait(700);
  await canLeave(dodge(acts[0], big)); await canLeave(talk(A.warden, ['It is dreaming about a secret code!'])); await ask('lock', id); await jump(big, 1); await canLeave(talk(A.warden, ['Nearly! Line up your friends to sing to it.'])); await ask('order', id);
  big.shut = undefined; shout(`${g.name} is awake!`, 1700); $('#card').hidden = true; Sound.fx('join'); await jump(big, 3); await whistle(id, big); for (const a of crew) if (addHeart(a)) await bloom(a); S.verses[A.i] = 1; await join(id); S.berries += 10; save();
  if (A.out) { mode = 'world'; scene = null; await talk(A.warden, [`Look! The gate is open. ${AREAS[5].name} is next. This is a good spot for a rest, too.`]); } else { await talk(id, ['Thank you! Climb on my back, and we can fly over the trees.']); S.ending = 2; save(); await parade(); }
}
// Chapter two opens after the Long Song. Also hands over a gift friend if the game closed before it could be given.
const giftDue = () => STARTERS.filter(friend).length < 1 + S.verses[0] + S.verses[1];
async function news() {
  if (giftDue()) { const gift = STARTERS.find(s => !friend(s)); await talk(S.comp, ['Look who was waiting for you!']); await join(gift); return 1; }
  if (S.ending && !S.ch2) { S.ch2 = 1; for (const k in S.sk) { const r = S.sk[k]; if (r.seen > 1 && r.first / r.seen >= .8 && r.lvl < 4) { r.lvl++; r.run = 0; r.hot = 1; } } save(); await talk('opal', ['Listen! Our song went over the hills, and someone is singing back.', 'It comes from Shellsong Bay, far past the wood. There are ten new friends to find!', 'The puzzles are trickier there. Your friends can help you now, as a team.']); const r = await prize('A new chapter!', Art.portrait('crabapple', 190), 'Shellsong Bay', 'You can go there from the map any time.', ['Let us go!', 'Later']); if (!r) enter(4); return 1; }
}
async function finale() {
  if (S.ending) { await talk('lyralong', ['The Long Song is back. Shall we sing it again?']); return parade(); }
  const L = { id: 'lyralong', px: .58, k: 1.35, flip: -1, hop: 0, py: .02 }; stage([{ folk: 'look' + S.look, p: Art.LOOKS[S.look], px: .14, k: 1.15, flip: 1 }, { id: S.comp, px: .3, k: .62, py: .05, flip: 1 }, L]); Sound.music('long', 4); $('#bye').hidden = false; shout('The stone is singing!', 2000); Sound.fx('join'); await jump(L, 2);
  await canLeave(talk('lyralong', ['You found all four parts! I am Lyralong, the oldest friend of the wood.', 'Help me with three last puzzles. Then we will sing the Long Song.']));
  for (let i = 0; i < 3; i++) { await ask(typeFor('lyralong'), 'lyralong'); jump(L, 1); puff(L.x, L.y - 200 * L.s, 'note', 8, { vy: -90, v: 130, s: 17, c: LEAFC }); }
  await whistle('lyralong', L); $('#bye').hidden = true; await join('lyralong', 1); S.ending = 1; save(); await parade();
}
async function parade() {
  $('#card').hidden = true; const ids = Object.keys(S.friends), n = ids.length, per = Math.ceil(n / (n > 20 ? (land ? 3 : 5) : land ? 2 : 3)), acts = ids.map((id, i) => { const row = Math.floor(i / per), inRow = Math.min(per, n - row * per); return { id, row, px: ((i % per) + .5 + (per - inRow) / 2) / per, hop: 0, flip: i % 2 ? -1 : 1, i }; });
  stage([], { wide: 1 }); const lay = () => { const s = Math.min(vw / per / 205, vh / (land ? 620 : 900)); for (const a of acts) { a.x = a.px * vw; a.y = vh * (n > 20 ? (land ? .55 : .42) : land ? .67 : .5) + a.row * vh * (n > 20 ? .125 : .17); a.s = s; } }; lay(); scene.actors = []; scene.over = () => { lay(); for (const a of acts) { a.hop = Math.abs(Math.sin(T * 5.44 + a.i * .6)) * 34 * a.s; crit(a.id, a.x, a.y, a.s, a); } folk('look' + S.look, Art.LOOKS[S.look], vw / 2, vh * .97, Math.min(1.3, vh / 700), 0, 0); if (Math.random() < .2) puff(Math.random() * vw, vh * .6, 'note', 1, { vy: -120, v: 30, s: 18, life: 2.4, c: LEAFC }); };
  const two = S.ending > 1, line = two ? 'The whole world is singing!' : 'The Long Song is back!'; Sound.music(null); Sound.music('long', 4); shout(line, 4000); Sound.say(line + ' Thank you!'); await wait(9000); await prize('Whistlewood sings again!', Art.portrait('lyralong', 170, { hat: friend('lyralong').hat }), `${n} of ${total()} friends`, n < total() ? 'Keep exploring to find them all.' : 'You found every friend there is!', ['Keep exploring']);
}

/* ---------- book, map, grown-ups ---------- */
const scr = $('#scr'), headBar = (t, extra = '') => `<div class="head"><h2>${t}</h2>${extra}<button class="btn b2" data-x>Back</button></div>`;
const open = h => { scr.innerHTML = `<div class="in">${h}</div>`; scr.hidden = false; scr.scrollTop = 0; const b = scr.querySelector('[data-x]'); if (b) b.onclick = () => { Sound.fx('tap'); scr.hidden = true; if (A) hud(); }; };
function book() {
  open(headBar(`My friends: ${count()} of ${total()}`, `<button class="rb" id="gear" aria-label="Grown-ups, press and hold"><svg viewBox="0 0 24 24" fill="#2a1f3d"><circle cx="8" cy="7" r="4"/><path d="M1 21q0-9 7-9t7 9z"/><circle cx="18" cy="11" r="3"/><path d="M16 21q0-6-1-7 8-1 8 7z"/></svg></button>`) + '<div id="bk"></div>');
  for (const c of ALL.slice(0, total())) { const f = friend(c.id), b = $e(`<button class="${f ? c.id === S.comp ? 'me' : '' : 'no'}">${f ? KIND[c.kind] : ''}</button>`); b.append(Art.portrait(c.id, 116, { dark: !f, hat: f?.hat, bloom: f?.h >= 5 }), $e(`<div>${f ? esc(nm(c.id)) + '<br>' + hearts(f.h) : c.area < 0 ? 'A gift' : c.giant ? AREAS[c.giant].name : c.area > 8 ? 'Legend' : AREAS[c.area].name}</div>`)); if (f) b.onclick = () => { Sound.fx('tap'); page(c.id); }; $('#bk').append(b); }
  const g = $('#gear'); let t; g.onpointerdown = () => { g.classList.add('hold'); t = setTimeout(grown, 1200); }; g.onpointerup = g.onpointerleave = g.onpointercancel = () => { clearTimeout(t); g.classList.remove('hold'); };
}
function page(id) {
  const c = C[id], f = friend(id), p = $('#panel'), d = p.querySelector('.pan'); p.hidden = false;
  d.innerHTML = `<div class="duo"><div><div class="pp"></div>${hearts(f.h)}<div class="row" style="gap:6px">${KIND[c.kind]}<b>${KN[c.kind]} friend</b></div></div><div><input class="nm" id="nm" maxlength="12" autocomplete="off" aria-label="Name" value="${esc(nm(id))}"><p>${c.about}</p><p><b>Big move:</b> ${c.move}</p>${S.ending ? `<p>${Puzzles.talent(c.talent)} <b>${Puzzles.TAL[c.talent][0]} ${pow(id)}</b></p>` : ''}<div class="row"><button class="btn b2" data-a="sing">Sing</button><button class="btn b2" data-a="feed" ${S.berries < 5 || f.h >= 5 ? 'disabled' : ''}>Feed 5 berries</button></div>${c.big ? `<button class="btn b2" data-a="ride" ${f.h < 2 ? 'disabled' : ''}>${f.h < 2 ? 'Rides at 2 hearts' : S.comp === id && S.ride ? 'Walk beside me' : c.fly ? 'Fly with me!' : 'Ride on me!'}</button>` : ''}</div></div>${S.hats.length ? `<div class="hats"><button data-h="" class="${f.hat ? '' : 'on'}">None</button>${S.hats.map(h => `<button data-h="${h}" aria-label="${Art.HATS[h].name}" class="${f.hat === h ? 'on' : ''}"></button>`).join('')}</div>` : ''}<div class="row"><button class="btn" data-a="go" ${S.comp === id ? 'disabled' : ''}>${S.comp === id ? 'Travelling with you' : 'Travel with me'}</button><button class="btn b2" data-a="x">Back</button></div>`;
  d.querySelector('.pp').append(Art.portrait(id, 210, { hat: f.hat, bloom: f.h >= 5 })); d.querySelectorAll('[data-h]').forEach(b => { if (b.dataset.h) { const o = Art.hatPic(b.dataset.h), cc = document.createElement('canvas'); cc.width = o.width; cc.height = o.height; cc.getContext('2d').drawImage(o, 0, 0); b.append(cc); } b.onclick = () => { f.hat = b.dataset.h; Sound.fx('tap'); save(); page(id); }; });
  const done = () => { p.hidden = true; if (!scr.hidden) book(); else hud(); };
  $('#nm').onchange = e => { const v = e.target.value.trim(); f.n = v === c.name ? '' : v; save(); };
  d.querySelectorAll('[data-a]').forEach(b => b.onclick = async () => { const a = b.dataset.a; Sound.fx('tap'); if (a === 'x') done(); if (a === 'sing') c.song.forEach((n, i) => setTimeout(() => Sound.leaf(n), i * 380)); if (a === 'feed') { S.berries -= 5; const bl = addHeart(id); Sound.fx('heart'); save(); if (bl) await bloom(id); page(id); } if (a === 'ride') { S.ride = S.comp === id && S.ride ? 0 : 1; S.comp = id; save(); done(); scr.hidden = true; land1(); hud(); } if (a === 'go') { S.comp = id; S.ride = 0; land1(); save(); done(); } });
}
function map() {
  open(headBar('Where to?') + '<div id="maps"></div>');
  AREAS.slice(0, S.ending ? 6 : 4).forEach((a, i) => { const ok = i === 4 ? S.ending : i === 0 || S.verses[i - 1], b = $e(`<button class="${i === A.i ? 'me' : ''}" ${ok ? '' : 'disabled'}><div><h3>${ok ? a.name : 'Not open yet'}</h3><span>${ok ? `${inArea(i)} of 4 friends` : ''}</span></div></button>`); b.prepend(Art.mk(480, 210, 1.5, c => Art.backdrop(c, 480, 210, i, .62))); b.onclick = () => { scr.hidden = true; if (i !== A.i) go(i); }; $('#maps').append(b); });
}
function grown() {
  let sure = 0, skip = 0; const draw = () => { open(headBar('Grown-ups') + `<div id="gt"><p>Meeting a creature is 2 puzzles and a short tune. Challenges are about 3 to 6 puzzles. Chapter two opens after the Long Song, with harder puzzles: big jobs are 2 puzzles each, and waking a giant is 3. Nothing is timed, a miss gives a hint, and a second miss shows the answer. Each kind of puzzle moves up after 3 right first tries in a row, then after every 2 until there is a miss. It moves down after 2 misses in a row.</p>${Object.entries(Maths.TYPES).filter(([, t]) => !t.ch || S.ending).map(([k, t]) => { const s = S.sk[k]; return `<div class="sk"><div><b>${t.name}</b><small>${t.about}</small></div><div>Level ${s.lvl}: ${t.levels[s.lvl - 1]}<small>${s.seen ? `${s.first} of ${s.seen} right first time` : 'Not played yet'}</small></div><div class="row"><button class="rb" data-k="${k}" data-d="-1" aria-label="Easier">−</button><button class="rb" data-k="${k}" data-d="1" aria-label="Harder">+</button></div></div>`; }).join('')}<p>Progress is kept on this device only.</p><div class="row">${S.ending ? '' : `<button class="btn b2" id="skip">${skip ? 'Tap again to skip ahead' : 'Skip to chapter two'}</button>`}<button class="btn b2" id="wipe">${sure ? 'Tap again to erase everything' : 'Start again from the beginning'}</button></div></div>`);
    scr.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const s = S.sk[b.dataset.k], t = scr.scrollTop; s.lvl = Math.max(1, Math.min(4, s.lvl + +b.dataset.d)); s.run = s.miss = 0; save(); draw(); scr.scrollTop = t; }); if ($('#skip')) $('#skip').onclick = () => { if (!skip) { skip = 1; const t = scr.scrollHeight; draw(); scr.scrollTop = t; return; } for (const c of ALL.slice(0, 20)) S.friends[c.id] = S.friends[c.id] || { h: 1, n: '' }; S.verses = [1, 1, 1, 1, 0, 0]; S.ending = 1; save(); scr.hidden = true; hud(); };
    $('#wipe').onclick = () => { if (sure) { A = null; try { localStorage.removeItem(KEY); } catch { } location.reload(); } else { sure = 1; const t = scr.scrollHeight; draw(); scr.scrollTop = t; } }; }; draw();
}
$('#bBook').onclick = () => { if (!busy) { Sound.fx('tap'); hold = null; book(); } }; $('#bMap').onclick = () => { if (!busy) { Sound.fx('tap'); hold = null; map(); } }; $('#pal').onclick = () => { if (!busy) { Sound.fx('tap'); page(S.comp); } };
$('#bSnd').onclick = () => { Sound.init(); S.snd = S.snd ? 0 : 1; Sound.set(!!S.snd); save(); hud(); };

/* ---------- starting ---------- */
const choose = (title, items) => new Promise(r => { scr.innerHTML = `<div class="in mid"><div class="head"><h2>${title}</h2></div><div class="pick"></div></div>`; scr.hidden = false; Sound.say(title); items.forEach(([pic, html], i) => { const b = $e('<button></button>'); b.append(pic, $e(`<div>${html}</div>`)); b.onclick = () => { Sound.fx('tap'); scr.hidden = true; r(i); }; scr.querySelector('.pick').append(b); }); });
$('#play').onclick = async () => {
  Sound.init(); Sound.set(!!S.snd); $('#title').hidden = true;
  if (S.comp) { busy = 0; enter(AREAS[S.area] ? S.area : 0, S.pos); return; }
  Sound.music('title', 4); S.look = await choose('Who are you?', Art.LOOKS.map((p, i) => [Art.face('look' + i, p, 190), '']));
  await talk('opal', ['Welcome to Whistlewood! This wood used to sing all day.', 'Then a big storm blew our Long Song away. Now it is too quiet.', 'Each creature still knows a little tune. Make friends with them, and the song will come back!']);
  const i = await choose('Pick a friend to travel with', STARTERS.map(id => [Art.portrait(id, 190), `<h3>${C[id].name}</h3><p>${C[id].about}</p>`])), id = STARTERS[i]; S.friends[id] = { h: 1, n: '' }; S.comp = id; Sound.fx('join');
  busy = 0; enter(0); run(() => talk(id, ['Hooray! Let us go.', 'Tap where you want to walk, or hold to keep walking. Look for creatures in the tall grass!']));
};
addEventListener('resize', size); document.addEventListener('visibilitychange', () => { Sound.sleep(document.hidden); if (document.hidden) { Sound.hush(); save(); } }); document.addEventListener('contextmenu', e => e.preventDefault());
Sound.set(!!S.snd); size(); requestAnimationFrame(loop);
