/* The Tin Sky: the flying, the stages, the bosses and the menus. */
{
const HERO = 'Gotwenty'; // the hero's name, used everywhere in the game. index.html also has it in the page title.
const $ = i => document.getElementById(i), { sin, cos, PI, abs, min, max, hypot, random } = Math, T = PI * 2;
const { BOX, spin, toys, white, SH, hero: drawHero, cyclone, comet, portrait, BOSS, SKY, TH, P, O, INK } = Art, { R, pick } = { R: (a, b) => a + Math.floor(random() * (b - a + 1)), pick: a => a[Math.floor(random() * a.length)] };
const cv = $('c'), x = cv.getContext('2d', { alpha: false });
let W = 750, H = 1000, scale = 1, sky = [], skyOf = '', scroll = 0;

/* ---- saved progress ---- */
const KEY = 'tin-sky-v1';
let save = { open: 1, stars: [], medal: [], move: 0, hard: 0, sound: true, math: { lvl: 1, run: 0, miss: 0, seen: 0, first: 0 } };
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) save = { ...save, ...s, math: { ...save.math, ...s.math } }; } catch { }
save.stars = Array.from({ length: 10 }, (_, i) => save.stars[i] || 0); if (save.stars[4] && save.open < 6) save.open = 6; // saves from when there were five skies
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { } };

/* ---- content ---- */
const MOVES = [['Gust Punch', 'gust'], ['Leaf Fan', 'fan'], ['Paper Swifts', 'swift'], ['Zap Kick', 'zap'], ['Big Wave', 'wave'], ['Boomerang', 'boomer'], ['Firecracker', 'cracker']];
const HARD = [['Breeze', 5, .75], ['Gale', 4, 1], ['Tempest', 3, 1.3]]; // name, hearts, foe speed and fire rate
const FOE = { // hp, radius, speed, points, sparks dropped
  bird: [1, 24, 230, 10, .3], fish: [1, 24, 210, 10, .3], dart: [1, 23, 290, 15, .35], moth: [1, 26, 200, 10, .3],
  top: [3, 30, 170, 20, 1], brolly: [3, 34, 130, 20, 1], cog: [4, 34, 180, 25, 1],
  crate: [5, 38, 120, 30, 2], barrel: [5, 38, 130, 30, 2], cloud: [6, 42, 130, 35, 2], gears: [7, 42, 130, 35, 2],
  beetle: [1, 25, 210, 10, .3], rocket: [1, 23, 330, 15, .35], bat: [1, 26, 220, 10, .3], puffer: [4, 36, 140, 25, 1], flake: [4, 34, 170, 25, 1], boulder: [5, 42, 200, 35, 2],
  penguin: [18, 44, 150, 90, 3], jack: [18, 46, 160, 90, 3], lamp: [18, 44, 150, 90, 3],
  pot: [12, 42, 150, 60, 3], crab: [14, 44, 150, 70, 3], drum: [16, 44, 150, 80, 3], owl: [18, 44, 160, 90, 3],
};
// Each stage: three parts with number rings between them, then the boss. [time, pattern, toy, count, where 0..1]
const STAGE = [
  { name: 'Kite Valley', boss: 'Big Kettle', hp: 300, col: '#4f9e45', parts: [
    [[0, 'line', 'bird', 3], [2.4, 'line', 'bird', 4], [4.6, 'drift', 'crate', 2], [7, 'vee', 'bird', 5], [10, 'snake', 'bird', 6, .3], [13, 'drift', 'crate', 3]],
    [[0, 'snake', 'bird', 6, .7], [2.5, 'line', 'top', 2], [5.5, 'wall', 'crate', 4], [8.5, 'vee', 'bird', 5], [10.5, 'stop', 'pot', 1, .5], [14, 'side', 'bird', 5, 0]],
    [[0, 'line', 'top', 3], [3, 'side', 'bird', 5, 1], [5, 'side', 'bird', 5, 0], [7.5, 'stop', 'pot', 2], [11, 'wall', 'crate', 4], [13, 'vee', 'bird', 7]]] },
  { name: 'Lantern Sea', boss: 'Inkybrella', hp: 390, col: '#35659f', parts: [
    [[0, 'snake', 'fish', 7, .5], [3, 'line', 'brolly', 3], [6, 'side', 'fish', 6, 0], [8, 'drift', 'barrel', 3], [11, 'stop', 'crab', 1, .5], [13.5, 'side', 'fish', 6, 1]],
    [[0, 'line', 'brolly', 4], [3, 'wall', 'barrel', 4], [6, 'snake', 'fish', 7, .25], [7.5, 'snake', 'fish', 7, .75], [11, 'stop', 'crab', 2]],
    [[0, 'vee', 'fish', 7], [2.5, 'drift', 'barrel', 4], [5, 'stop', 'crab', 1, .3], [7, 'line', 'brolly', 5], [10, 'side', 'fish', 7, 0], [11, 'side', 'fish', 7, 1], [13.5, 'wall', 'barrel', 5]]] },
  { name: 'Thunder Clouds', boss: 'Boomba', hp: 480, col: '#4c5396', parts: [
    [[0, 'line', 'dart', 4], [2, 'line', 'dart', 5], [4.5, 'drift', 'cloud', 3], [7.5, 'stop', 'drum', 1, .5], [10, 'side', 'dart', 7, 0], [12.5, 'vee', 'dart', 7]],
    [[0, 'wall', 'cloud', 4], [3, 'snake', 'dart', 8, .5], [6, 'stop', 'drum', 2], [9.5, 'line', 'top', 5], [12, 'side', 'dart', 7, 1]],
    [[0, 'vee', 'dart', 7], [2, 'drift', 'cloud', 5], [5, 'line', 'brolly', 5], [7.5, 'stop', 'drum', 2], [10.5, 'snake', 'dart', 8, .25], [11.5, 'snake', 'dart', 8, .75]]] },
  { name: 'Clockwork City', boss: 'Madam Tock', hp: 580, col: '#5a4691', parts: [
    [[0, 'snake', 'moth', 8, .5], [3, 'line', 'cog', 4], [6, 'drift', 'gears', 4], [8.5, 'stop', 'owl', 1, .5], [11.5, 'side', 'moth', 8, 1]],
    [[0, 'wall', 'gears', 5], [3, 'line', 'cog', 5], [6, 'side', 'dart', 7, 0], [7, 'side', 'dart', 7, 1], [9.5, 'stop', 'owl', 2]],
    [[0, 'vee', 'moth', 9], [2.5, 'line', 'cog', 5], [5, 'stop', 'owl', 2], [8.5, 'wall', 'gears', 5], [11, 'snake', 'moth', 9, .3], [12, 'snake', 'moth', 9, .7]]] },
  { name: 'Top of the Sky', boss: 'The Tin Emperor', hp: 760, col: '#2b2d6b', parts: [
    [[0, 'vee', 'dart', 7], [2, 'line', 'cog', 5], [4.5, 'stop', 'pot', 2], [7.5, 'snake', 'fish', 9, .5], [10, 'wall', 'cloud', 5], [12.5, 'stop', 'crab', 2]],
    [[0, 'side', 'dart', 8, 0], [1, 'side', 'dart', 8, 1], [3.5, 'line', 'brolly', 6], [6.5, 'stop', 'drum', 2], [10, 'drift', 'gears', 5], [12, 'vee', 'moth', 9]],
    [[0, 'line', 'top', 6], [2.5, 'stop', 'owl', 2], [6, 'wall', 'gears', 5], [8.5, 'snake', 'dart', 9, .3], [9.5, 'snake', 'dart', 9, .7], [12, 'stop', 'drum', 2]]] },
  { name: 'Amber Canyon', boss: 'Diggory Drill', hp: 620, col: '#cd6f3c', parts: [
    [[0, 'snake', 'beetle', 8, .5], [3, 'drift', 'boulder', 4], [6, 'line', 'top', 5], [9, 'stop', 'pot', 2], [12, 'side', 'beetle', 7, 0]], 'canyon',
    [[0, 'vee', 'beetle', 9], [2.5, 'wall', 'boulder', 5], [5.5, 'stop', 'drum', 2], [9, 'side', 'beetle', 7, 0], [10, 'side', 'beetle', 7, 1]]] },
  { name: 'Bubble Reef', boss: 'Clara Clamshell', hp: 660, col: '#0f7f93', parts: [
    [[0, 'snake', 'fish', 8, .3], [2.5, 'line', 'puffer', 4], [6, 'stop', 'crab', 2], [9, 'drift', 'barrel', 4], [11.5, 'side', 'fish', 8, 1]], 'rescue',
    [[0, 'line', 'puffer', 5], [3, 'snake', 'fish', 9, .7], [6, 'wall', 'barrel', 5], [9, 'stop', 'crab', 2], [11, 'vee', 'fish', 9]]] },
  { name: 'Frosty Peaks', boss: 'Grumbleglobe', hp: 700, col: '#5b93bd', parts: [
    [[0, 'line', 'flake', 5], [3, 'vee', 'dart', 7], [5.5, 'stop', 'penguin', 1, .5], [9, 'drift', 'cloud', 4], [11.5, 'snake', 'dart', 9, .5]], 'hoops',
    [[0, 'side', 'dart', 8, 1], [2.5, 'line', 'flake', 6], [5.5, 'stop', 'penguin', 2], [9.5, 'wall', 'cloud', 5], [12, 'vee', 'dart', 9]]] },
  { name: 'Carnival Sky', boss: 'Jack-in-a-Boom', hp: 740, col: '#c9507f', parts: [
    [[0, 'line', 'rocket', 5], [1.8, 'line', 'rocket', 6], [4.5, 'stop', 'jack', 1, .5], [8, 'line', 'top', 6], [11, 'snake', 'rocket', 9, .4]], 'trail',
    [[0, 'vee', 'rocket', 9], [2.5, 'drift', 'crate', 5], [5, 'stop', 'jack', 2], [9, 'side', 'rocket', 8, 0], [10, 'side', 'rocket', 8, 1], [12.5, 'line', 'cog', 6]]] },
  { name: 'Moonlight Cave', boss: 'The Grand Gramophone', hp: 860, col: '#34347a', parts: [
    [[0, 'snake', 'bat', 9, .5], [3, 'line', 'brolly', 5], [6, 'stop', 'lamp', 2], [9.5, 'wall', 'gears', 5], [12, 'side', 'bat', 8, 0]], 'dark',
    [[0, 'vee', 'bat', 9], [2.5, 'line', 'flake', 6], [5, 'stop', 'owl', 2], [9, 'snake', 'bat', 9, .3], [10, 'snake', 'bat', 9, .7], [12.5, 'stop', 'lamp', 2]]] },
];
/* Challenges sit in the middle of skies 6 to 10, and can be played on their own from the map. */
const CHAL = {
  canyon: { name: 'Canyon Run', s: 5, tip: 'Steer between the rock walls!', goal: 8, of: 10, done: n => `${n} of 10 gates with no bumps` },
  rescue: { name: 'Chick Rescue', s: 6, tip: 'Pop the bubbles, then catch the chicks!', goal: 7, of: 10, done: n => `${n} of 10 chicks saved` },
  hoops: { name: 'Hoop Dash', s: 7, tip: 'Fly through every hoop!', goal: 10, of: 14, done: n => `${n} of 14 hoops` },
  trail: { name: 'Number Trail', s: 8, tip: 'Catch the number that comes next!', goal: 6, of: 8, done: n => `${n} of 8 numbers` },
  dark: { name: 'Lights Out', s: 9, tip: 'Grab lanterns to light the cave!', goal: 7, of: 10, done: n => `${n} of 10 lanterns` },
};

/* Toy boxes drift down on parachutes. Touching one opens it at once, so there is no extra button. [name, what it does, seconds] */
const POWER = {
  shield: ['Tin Shield', 'Blocks the next 2 bumps', 0], magnet: ['Spark Magnet', 'Sparks fly to you', 12], team: ['Team Twenty', 'Two little helpers', 12],
  slow: ['Wind Down', 'The toys run out of wind', 7], burst: ['Twenty Burst', '20 stars!', 0], tops: ['Whirly Tops', 'Spinning tops guard you', 12],
};
function openBox(k) {
  const [n, d, s] = POWER[k]; Sound.fx('right'); shout(n + '!', d); G.score += 25;
  if (k === 'shield') G.shield = 2; else if (k === 'burst') burst(); else G.pw[k] = s;
}
function burst() { G.shake = .2; for (let i = 0; i < 20; i++) { const a = i * T / 20; G.shots.push({ x: K.x, y: K.y, vx: cos(a) * 640, vy: sin(a) * 640, d: 4, r: 24, k: 'star', pass: [], spin: 1 }); } for (const q of G.balls) if (hypot(q.x - K.x, q.y - K.y) < 420) { q.dead = 1; bits(q.x, q.y, 2, ['#ffcf36', '#fff']); } }
const orbit = i => { const a = clock * 4.2 + i * T / 3; return [K.x + cos(a) * 98, K.y + sin(a) * 98]; }, mate = s => [K.x + s * 78, K.y + 26 + sin(clock * 4 + s) * 6];
function powerStep(dt) {
  for (const k in G.pw) if ((G.pw[k] -= dt) <= 0) delete G.pw[k];
  if (G.phase === 'fly' || G.phase === 'boss') { if ((G.boxT -= dt) <= 0) { G.boxT = 11; const ks = Object.keys(POWER).filter(k => k !== G.lastBox && !G.pw[k] && !(k === 'shield' && G.shield)); G.lastBox = pick(ks); G.boxes.push({ k: G.lastBox, x: W * (.15 + random() * .7), y: -70, t: 0 }); } }
  for (const b of G.boxes) { b.t += dt; b.y += 135 * dt; b.x += sin(b.t * 2) * 30 * dt; if (b.y > H + 70) b.dead = 1; else if (hypot(K.x - b.x, K.y - b.y - 15) < 64) { b.dead = 1; bits(b.x, b.y, 14, ['#ffcf36', '#ff7eb0', '#fff']); openBox(b.k); } }
  G.boxes = G.boxes.filter(b => !b.dead);
  if (G.pw.tops) for (let i = 0; i < 3; i++) { const [ox, oy] = orbit(i); for (const f of G.foes) if (!f.dead && hypot(f.x - ox, f.y - oy) < f.r + 28) { f.hp -= 24 * dt; f.hit = .07; if (f.hp <= 0) popFoe(f); } for (const q of G.balls) if (hypot(q.x - ox, q.y - oy) < 42) { q.dead = 1; bits(q.x, q.y, 2, ['#ffcf36', '#fff']); } }
  if (G.pw.team && (G.phase === 'fly' || G.phase === 'boss') && (G.mateT -= dt) <= 0) { G.mateT = .22; for (const s of [-1, 1]) { const [mx, my] = mate(s); G.shots.push({ x: mx, y: my - 26, vx: s * 60, vy: -950, d: 1, r: 14, k: 'mini' }); } }
}

/* ---- game state ---- */
let G = null, mode = 'title', clock = 0;
const K = { x: 375, y: 800, tx: 375, ty: 800, lean: 0, pL: 0, pR: 0 };
function newGame(s, solo) {
  G = { s, part: 0, phase: 'fly', t: 0, i: 0, foes: [], shots: [], balls: [], picks: [], bits: [], hp: HARD[save.hard][1], inv: 2, pow: 1, charge: 0, storm: 0, score: 0, fire: 0, hand: 0, first: 0, falls: 0, boss: null, gate: null, shake: 0, lastQ: '', kicks: 1, kick: null, comet: null, pw: {}, shield: 0, boxes: [], boxT: 6, mateT: 0, lastBox: '' };
  G.solo = solo; K.x = K.tx = W / 2; K.y = H + 90; K.ty = H * .8; scroll = 0; buildSky(s); mode = 'play'; screen(null); hud(); Sound.music('s' + s); if (solo) startChal(solo); else shout(STAGE[s].name, s || save.stars[0] ? '' : 'Drag anywhere to fly. ' + HERO + ' punches by himself.');
}
const foeK = () => HARD[save.hard][2];
function foe(type, px, py, o = {}) { const [hp, r, v, pts, drop] = FOE[type]; const f = { type, x: px, y: py, hp, r, v: v * (.85 + .15 * foeK()), pts, drop, t: 0, hit: 0, sx: px, cool: 1 + random(), ...o }; G.foes.push(f); return f; }
function spawn([, pat, type, n, at = .5]) {
  const m = 70, span = W - 2 * m;
  if (pat === 'line') for (let i = 0; i < n; i++) foe(type, m + span * (i + .5) / n, -60 - (i % 2) * 60, { mv: 'down' });
  if (pat === 'vee') for (let i = 0; i < n; i++) { const k = i - (n - 1) / 2; foe(type, W / 2 + k * min(82, span / n), -50 - abs(k) * 50, { mv: 'down' }); }
  if (pat === 'snake') for (let i = 0; i < n; i++) foe(type, m + span * at, -50 - i * 62, { mv: 'snake', sx: m + span * at });
  if (pat === 'side') for (let i = 0; i < n; i++) foe(type, at ? W + 50 + i * 66 : -50 - i * 66, H * .12, { mv: 'side', dir: at ? -1 : 1 });
  if (pat === 'drift') for (let i = 0; i < n; i++) foe(type, m + span * (i + .2 + random() * .6) / n, -80 - random() * 200, { mv: 'float' });
  if (pat === 'wall') { const slots = Math.floor(W / 112), gap = R(1, slots - 2); for (let i = 0; i < slots; i++) if (abs(i - gap) > (slots > 7 ? 1 : .5)) foe(type, W * (i + .5) / slots, -80, { mv: 'float' }); }
  if (pat === 'stop') for (let i = 0; i < n; i++) foe(type, n > 1 ? W * (.25 + .5 * i / (n - 1)) : W * at, -80, { mv: 'stop', stopY: H * .2 });
}
function ball(px, py, a, v, r = 15) { if (G.balls.length < 90) G.balls.push({ x: px, y: py, vx: cos(a) * v * foeK(), vy: sin(a) * v * foeK(), r }); }
const aim = (a, b) => Math.atan2(K.y - b, K.x - a);
function bits(px, py, n, cols, v = 260) { for (let i = 0; i < n && G.bits.length < 220; i++) { const a = random() * T, s = v * (.3 + random()); G.bits.push({ x: px, y: py, vx: cos(a) * s, vy: sin(a) * s, l: .5 + random() * .4, m: .9, c: pick(cols), s: 4 + random() * 8 }); } }
const spark = (px, py, kind = 'spark') => G.picks.push({ x: px, y: py, vx: (random() - .5) * 160, vy: -120 - random() * 80, kind, t: random() * 5 });

function popFoe(f) {
  f.dead = 1; G.score += f.pts; Sound.fx('pop'); bits(f.x, f.y, 9, ['#fff', '#ffcf52', '#f2603d', '#7fe3d6']);
  G.bits.push({ x: f.x, y: f.y, vx: (random() - .5) * 140, vy: -240, l: 1, m: 1, img: SH.key, rot: 0 }); G.bits.push({ x: f.x, y: f.y, ring: 1, l: .3, m: .3, vx: 0, vy: 0, s: f.r * 1.7 });
  for (let i = 0; i < Math.floor(f.drop) + (random() < f.drop % 1 ? 1 : 0); i++) spark(f.x, f.y);
  if (f.pts >= 60 && random() < .4 && G.hp < HARD[save.hard][1]) spark(f.x, f.y, 'heart');
}
function hurt() {
  if (G.inv > 0 || G.storm > 0 || G.kick || G.comet || G.phase === 'gate' || G.phase === 'win') return;
  if (G.shield) { G.shield--; G.inv = 1.4; G.shake = .2; Sound.fx('pop'); bits(K.x, K.y, 14, ['#7fe3d6', '#fff']); return; }
  G.hp--; G.inv = 2.2; G.shake = .35; Sound.fx('ouch'); bits(K.x, K.y, 10, ['#fff', '#ff4f6d']); hearts();
  if (G.hp <= 0) { G.falls++; G.phase2 = G.phase; mode = 'pause'; Sound.duck(true);
    panel('Phew! Quick rest', HERO + ' catches his breath on a cloud. You keep your score and your power.', [['Keep flying', () => { G.hp = HARD[save.hard][1]; G.balls = []; G.inv = 3; hearts(); resume(); }], ['Back to the map', toMap]]); }
}
function goStorm() { G.storm = 5; Sound.fx('storm'); shout('STORM MODE!', 'Energy Blast loaded'); }
/* The Comet: every spark he collects makes it bigger. Full, it takes a lap of the sky, dives at the boss and bursts. */
const LAP = 1.25, DIVE = 1.6;
function goComet() { if (!G || mode !== 'play' || G.charge < 100 || G.comet || G.kick || (G.phase !== 'fly' && G.phase !== 'boss')) return; G.charge = 0; G.comet = { t: 0, x: K.x + 60, y: K.y, a: 0 }; Sound.fx('comet'); shout('COMET!'); hud(); }
function cometStep(dt) {
  const c = G.comet, b = G.phase === 'boss' ? G.boss : null, ox = c.x, oy = c.y; c.t += dt; let gx, gy;
  if (c.t < LAP) { const a = .9 + c.t / LAP * T * .95; gx = W / 2 + cos(a) * W * .42; gy = H / 2 + sin(a) * H * .4; } else { gx = b ? b.x : W / 2; gy = b ? b.y : H * .4; }
  const e = min(1, dt * (c.t < LAP ? 9 : 16)); c.x += (gx - c.x) * e; c.y += (gy - c.y) * e; if (hypot(c.x - ox, c.y - oy) > 1) c.a = Math.atan2(c.y - oy, c.x - ox);
  bits(c.x, c.y, 1, ['#fff', '#b3a2ff', '#7b5cff'], 120); for (const f of G.foes) if (!f.dead && hypot(f.x - c.x, f.y - c.y) < f.r + 75) popFoe(f);
  if (c.t < DIVE) return;
  G.comet = null; G.shake = .7; G.balls = []; G.inv = max(G.inv, 1); Sound.fx('boom'); for (const f of G.foes) if (!f.dead) popFoe(f); bits(c.x, c.y, 60, ['#fff', '#b3a2ff', '#7b5cff', '#ffcf36'], 800);
  for (const [s, l] of [[260, .5], [420, .7], [640, .9]]) G.bits.push({ x: c.x, y: c.y, ring: 1, l, m: l, vx: 0, vy: 0, s });
  if (b) { b.hp -= STAGE[G.s].hp * .3; b.hit = .3; b.stun = max(b.stun, 1.5); if (b.hp <= 0 && b.broke) { G.score += 1000; winStage(); } } hud();
}

/* Energy Blast: one is loaded by every number ring solved. He spins to wind up, then his kick sends a funnel up the screen. */
const WIND = .9, BLOW = 1.7;
function goKick() { if (!G || mode !== 'play' || G.kick || G.comet || !G.kicks || (G.phase !== 'fly' && G.phase !== 'boss')) return; G.kicks--; G.kick = { t: 0, on: false }; Sound.fx('wind'); hud(); }
function kickStep(dt) {
  const k = G.kick; k.t += dt; if (k.t < WIND) return;
  if (!k.on) { k.on = true; Sound.fx('kick'); shout('ENERGY BLAST!'); } G.shake = .1;
  const reach = h => 110 + 90 * min(1, h / H), hit = o => o.y < K.y + 20 && abs(o.x - K.x) < reach(K.y - o.y) + (o.r || 0);
  for (const f of G.foes) if (!f.dead && f.y > -60 && hit(f)) popFoe(f);
  for (const q of G.balls) if (hit(q)) { q.dead = 1; bits(q.x, q.y, 2, ['#fff', '#ff6a4d']); }
  const b = G.boss; if (b && G.phase === 'boss' && abs(b.x - K.x) < 290) { b.hp -= STAGE[G.s].hp * .2 / BLOW * dt; b.hit = .06; if (random() < .4) bits(b.x + R(-90, 90), b.y + R(-60, 80), 2, ['#ff6a4d', '#ffcf36', '#fff']); if (b.hp <= 0 && b.broke) { G.score += 1000; G.kick = null; winStage(); return; } }
  if (k.t > WIND + BLOW) { G.kick = null; G.inv = max(G.inv, .8); hud(); }
}

/* ---- flying moves ---- */
function shoot(dt) {
  const S = G.storm > 0, kind = MOVES[save.move][1], p = G.pow; G.fire -= dt; if (G.fire > 0) return;
  const add = (o) => G.shots.push({ x: K.x, y: K.y - 50, vx: 0, vy: -1050, d: 1, r: 18, k: kind, ...o });
  G.hand ^= 1; if (G.hand) K.pL = 1; else K.pR = 1; Sound.fx('shot');
  if (S) { G.fire = .1; for (const a of [-.32, -.16, 0, .16, .32]) add({ k: 'storm', vx: sin(a) * 1100, vy: -cos(a) * 1100, d: 1.5, r: 28 }); return; }
  if (kind === 'gust') { G.fire = .13; for (let i = 0; i < p; i++) add({ x: K.x + (i - (p - 1) / 2) * 30 }); }
  if (kind === 'fan') { G.fire = .17; const n = p + 2; for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * .17; add({ vx: sin(a) * 950, vy: -cos(a) * 950, d: .85 }); } }
  if (kind === 'swift') { G.fire = .2; for (let i = 0; i < p; i++) { const a = (i - (p - 1) / 2) * .5; add({ vx: sin(a) * 700, vy: -cos(a) * 700, d: 1.3, home: 1, l: 2 }); } }
  if (kind === 'zap') { G.fire = .15; for (let i = 0; i < Math.ceil(p / 2); i++) add({ x: K.x + (i - (Math.ceil(p / 2) - 1) / 2) * 44, vy: -1600, d: .7 + p * .22, r: 16, pass: [] }); }
  if (kind === 'boomer') { G.fire = .34; for (let i = 0; i < Math.ceil(p / 2); i++) add({ x: K.x + (i - (Math.ceil(p / 2) - 1) / 2) * 60, vy: -1150, d: .9 + p * .3, r: 26, pass: [], back: .5, l: 1.5, spin: 1 }); }
  if (kind === 'cracker') { G.fire = .42; for (let i = 0; i < Math.ceil(p / 2); i++) add({ x: K.x + (i - (Math.ceil(p / 2) - 1) / 2) * 90, vy: -900, d: 2 + p * .4, r: 20, burst: 5 + p }); }
  if (kind === 'wave') { G.fire = .4; add({ vy: -640, d: 1.5 + p * .8, r: 44 + p * 9, pass: [], l: 1.4 }); }
}

/* ---- number rings ---- */
function openGate(why) {
  const q = Maths.make(save.math.lvl, G.lastQ, why === 'boss'); G.lastQ = q.q; G.phase = 'gate'; G.kick = G.comet = null; G.storm = 0; G.balls = []; G.shots = [];
  const n = 3; G.gate = { q, why, t: 0, miss: 0, rings: q.opts.map((v, i) => ({ v, x: W * (i + .5) / n, y: -120, r: min(78, W / 7.5) })), done: 0 };
  $('askq').textContent = q.q; $('ask').hidden = false; $('hint').hidden = true; Sound.duck(true); Sound.say(q.say);
  if (K.ty < H * .6) K.ty = H * .8; hud();
  if (!save.math.seen) { shout('', 'Fly ' + HERO + ' through the right number'); $('shout').classList.add('low'); }
}
function chooseRing(r) {
  const g = G.gate, ok = r.v === g.q.ans;
  if (ok) {
    if (!g.scored) { g.scored = 1; Maths.record(save.math, true); G.first++; }
    G.kicks = min(3, G.kicks + 1); keep(); g.done = .01; Sound.fx('right'); bits(r.x, r.y, 30, ['#ffcf36', '#fff', '#7fe3d6', '#ff7eb0'], 460);
    if (g.shown || g.q.shown) $('askq').textContent = g.q.q.replace('?', g.q.ans); else $('askq').textContent = g.q.q.includes('?') ? g.q.q.replace('?', g.q.ans) : `${g.q.q} = ${g.q.ans}`;
    if (g.why === 'boss') { G.boss.shield = 0; G.boss.broke = 1; G.boss.stun = 3.5; shout('Shield smashed!'); }
    else if (g.miss < 2 && G.pow < 4) { G.pow++; g.storm = g.miss === 0; shout('Power up!', 'Energy Blast loaded'); } else { G.charge = min(100, G.charge + 40); shout('Nice flying!', 'Energy Blast loaded'); }
  } else {
    if (!g.scored) { g.scored = 1; Maths.record(save.math, false); keep(); }
    g.miss++; r.gone = 1; Sound.fx('wrong'); bits(r.x, r.y, 10, ['#cfd6ee', '#fff']); $('hint').hidden = false; $('hint').innerHTML = hintArt(g.q, g.miss); K.ty = H * .68;
  }
}

/* ---- challenges ---- */
function tally() { const c = G.ch; $('tally').textContent = `${c.n} of ${CHAL[c.kind].of}`; }
function startChal(kind) {
  G.phase = 'chal'; G.ch = { kind, t: 0, n: 0, i: 0, at: 0, items: [], d: 0, clean: true, light: 1, end: 0, tail: [] }; G.foes = []; G.balls = []; hud(); tally(); shout(CHAL[kind].name, CHAL[kind].tip); Sound.fx('warn');
  if (kind === 'trail') { const [k, s] = pick([[[2, 2], [10, 10], [2, 4]], [[5, 5], [2, 10], [10, 20]], [[5, 15], [10, 3], [3, 3]], [[3, 6], [10, 14], [4, 4]], [[4, 8], [3, 12], [6, 6]]][save.math.lvl - 1]); G.ch.k = k; G.ch.next = s + k; G.ch.seen = [s]; $('askq').textContent = s + ', ?'; $('ask').hidden = false; $('say').hidden = true; Sound.say(`Count by ${k}s`); }
}
function endChal() {
  const c = G.ch, C = CHAL[c.kind], ok = c.n >= C.goal; $('ask').hidden = true; $('tally').hidden = true; $('say').hidden = false; G.foes = []; G.balls = []; if (ok) save.medal[C.s] = 1; keep(); G.score += c.n * 50; G.ch = null;
  if (G.solo) { mode = 'pause'; Sound.fx(ok ? 'win' : 'right'); panel(ok ? 'Medal won!' : 'Good flying!', `${ok ? `<img src="${SH.medal.toDataURL()}" alt="" style="height:110px">` : ''}<p>${C.done(c.n)}</p>${ok ? '' : `<p>Get ${C.goal} to win the medal.</p>`}`, [['Play again', () => newGame(C.s, c.kind)], ['Back to the map', toMap]]); return; }
  G.charge = min(100, G.charge + (ok ? 60 : 25)); openGate('part'); shout(ok ? 'Medal won!' : 'Good flying!', C.done(c.n));
}
// Canyon: the gap's middle and half-width at a distance u up the canyon.
const mid = u => W / 2 + (sin(u / 330) * .2 + sin(u / 151 + 1) * .07) * W * min(1, max(0, (u - 1100) / 900)), half = u => max(u < 9800 ? 118 : 118 + (u - 9800), 118 + max(0, 1500 - u) * .7);
function chalStep(dt) {
  const c = G.ch, C = CHAL[c.kind]; c.t += dt; const won = n => { c.n++; tally(); Sound.fx('get'); G.score += 20; }, rx = () => W * (.14 + random() * .72);
  if (c.kind === 'canyon') {
    c.d += 310 * dt; const u = c.d + H - K.y, m = mid(u), h = half(u) - 24; c.bump = max(0, (c.bump || 0) - dt);
    if (abs(K.x - m) > h) { const s = K.x < m ? -1 : 1; if (!c.bump) { c.bump = .7; c.clean = false; G.shake = .25; Sound.fx('ouch'); bits(K.x + s * 24, K.y, 8, ['#cd6f3c', '#fff']); } K.x = m + s * h; K.tx = m + s * (h - 30); }
    for (const p of G.foes) if (p.type === 'boulder') p.x = mid(c.d + H - p.y) + p.off;
    if (u > 1900 + c.i * 800 && c.i < 10) { c.i++; if (c.clean) { won(); spark(K.x, K.y - 60); } c.clean = true; }
    if (c.d > 1500 + c.at * 1250 && c.at < 6) { c.at++; foe('boulder', W / 2, -70, { mv: 'rock', off: (c.at % 2 ? 1 : -1) * 48, v: 310 }); }
    if (c.i >= 10 && u > 10300) c.end += dt;
  }
  if (c.kind === 'rescue') {
    if (c.i < 10 && c.t > 1 + c.i * 2.3) { c.i++; c.items.push({ x: rx(), y: -60, hp: 2, t: random() * 6 }); } if (c.t > 4 + c.at * 5 && c.at < 4) { c.at++; spawn([0, 'snake', 'fish', 4, random() < .5 ? .2 : .8]); }
    for (const q of c.items) { q.t += dt; if (q.hp > 0) { q.y += 105 * dt; q.x += sin(q.t * 1.6) * 40 * dt; for (const s of G.shots) if (!s.dead && hypot(s.x - q.x, s.y - q.y) < 46 + s.r && q.y > 0) { s.dead = 1; if (--q.hp <= 0) { Sound.fx('pop'); bits(q.x, q.y, 10, ['#eafdff', '#9fe8f5']); break; } } } else { q.y += 85 * dt; q.x += sin(q.t * 3) * 50 * dt; } if (hypot(K.x - q.x, K.y - q.y) < (q.hp > 0 ? 62 : 74)) { q.dead = 1; c.tail.push({ x: q.x, y: q.y }); won(); bits(q.x, q.y, 8, ['#ffe14d', '#fff']); } if (q.y > H + 60) q.dead = 1; }
    let px = K.x, py = K.y + 46; for (const f of c.tail) { const d = hypot(px - f.x, py - f.y) || 1; if (d > 30) { const e = min(1, dt * 12) * (d - 30) / d; f.x += (px - f.x) * e; f.y += (py - f.y) * e; } px = f.x; py = f.y; }
    if (c.i >= 10 && !c.items.length) c.end += dt;
  }
  if (c.kind === 'hoops') {
    if (c.i < 14 && c.t > 1.2 + c.i * 1.25) { const l = c.lx ?? W / 2, nx = min(W - 90, max(90, l + (random() < .5 ? -1 : 1) * R(130, 260))); c.lx = nx; c.items.push({ x: nx, sx: nx, y: -60, mv: c.i > 7, t: 0 }); c.i++; }
    for (const q of c.items) { const o = q.y; q.t += dt; q.y += 340 * dt; if (q.mv) q.x = q.sx + sin(q.t * 2.4) * 46; if (o < K.y && q.y >= K.y && !q.got && abs(q.x - K.x) < 70) { q.got = .01; won(); bits(q.x, q.y, 10, ['#fff', '#ffcf36', '#7fe3d6']); } if (q.got) q.got += dt; if (q.y > H + 60 || q.got > .4) q.dead = 1; }
    if (c.i >= 14 && !c.items.length) c.end += dt;
  }
  if (c.kind === 'trail') {
    if (c.i < 8 && !c.items.length && c.t > (c.nextT || 1.6)) { c.i++; const a = c.next, set = [a]; for (const d of [c.k, 1, -1, 10, 2].sort(() => random() - .5)) if (set.length < 3 && a + d > 0 && !c.seen.includes(a + d)) set.push(a + d); set.sort(() => random() - .5).forEach((v, i) => c.items.push({ v, x: W * (i + .5) / 3, y: -80, t: i })); }
    for (const q of c.items) { q.t += dt; q.y += (q.miss ? 130 : 165) * dt; if (!c.hit && hypot(K.x - q.x, K.y - 10 - q.y) < 72) { if (q.v === c.next) { c.hit = 1; won(); Sound.fx('right'); bits(q.x, q.y, 18, ['#ffcf36', '#fff', '#ff7eb0'], 380); } else if (!q.miss) { q.miss = 1; c.wrong = 1; Sound.fx('wrong'); } } if (q.y > H + 70) c.past = 1; }
    if (c.hit || c.past) { c.seen.push(c.next); c.next += c.k; c.items = []; c.hit = c.past = c.wrong = 0; c.nextT = c.t + .5; $('askq').textContent = (c.seen.length > 4 ? '… ' : '') + c.seen.slice(-4).join(', ') + (c.i < 8 ? ', ?' : ''); }
    if (c.i >= 8 && !c.items.length) c.end += dt;
  }
  if (c.kind === 'dark') {
    c.light = max(.75, c.light - dt * .05); if (c.i < 10 && c.t > 1.5 + c.i * 2.5) { c.i++; c.items.push({ x: rx(), y: -60, t: random() * 6 }); } const w = [['snake', 'bat', 5, .3], ['drift', 'gears', 2], ['line', 'bat', 4], ['snake', 'bat', 5, .7], ['drift', 'gears', 3], ['side', 'bat', 5, 0], ['vee', 'bat', 5]]; if (c.at < w.length && c.t > 2.5 + c.at * 3.4) spawn([0, ...w[c.at++]]);
    for (const q of c.items) { q.t += dt; q.y += 175 * dt; if (hypot(K.x - q.x, K.y - q.y) < 62) { q.dead = 1; won(); c.light = min(1.9, c.light + .3); bits(q.x, q.y, 12, ['#ffe9a0', '#ffcf36', '#fff']); } if (q.y > H + 60) q.dead = 1; }
    if (c.i >= 10 && !c.items.length) c.end += dt;
  }
  c.items = c.items.filter(q => !q.dead); if (c.end > 1.1) endChal();
}
function drawChalBack() {
  const c = G.ch;
  if (c.kind === 'canyon') for (const s of [-1, 1]) for (const [o, col, lw] of [[0, '#8f4527', 9], [34, '#a9562f', 0], [84, '#c26a3a', 0]]) { x.beginPath(); x.moveTo(s < 0 ? -40 : W + 40, H + 40); for (let y = H + 40; y >= -40; y -= 16) { const u = c.d + H - y; x.lineTo(mid(u) + s * (half(u) + o + sin(u / 23 + o) * 5 + sin(u / 61) * 7 + 6), y); } x.lineTo(s < 0 ? -40 : W + 40, -40); x.closePath(); x.fillStyle = col; x.fill(); if (lw) { x.lineWidth = lw; x.strokeStyle = INK; x.stroke(); } }
  if (c.kind === 'hoops') for (const q of c.items) hoop(q, PI, T);
  for (const f of c.tail) put(SH.chick, f.x, f.y, sin(clock * 9 + f.x) * .12, .8);
  if (c.kind === 'rescue') for (const q of c.items) { put(SH.chick, q.x, q.y, sin(q.t * 3) * .2, 1); if (q.hp > 0) put(SH.bubble, q.x, q.y, 0, q.hp > 1 ? 1 : .93); else { P(x, `M${q.x - 34} ${q.y - 46}Q${q.x} ${q.y - 92} ${q.x + 34} ${q.y - 46}Q${q.x} ${q.y - 58} ${q.x - 34} ${q.y - 46}Z`, '#ff7eb0', 4); P(x, `M${q.x - 32} ${q.y - 46}L${q.x} ${q.y - 14}L${q.x + 32} ${q.y - 46}`, null, 2.5); } }
  if (c.kind === 'trail') for (const q of c.items) { const show = c.wrong && q.v === c.next, y = q.y + sin(q.t * 3) * 5; x.globalAlpha = q.miss ? .4 : 1; P(x, `M${q.x} ${y + 62}q-10 22 4 44`, null, 4); O(x, q.x, y, 56, 62, show ? '#ffcf36' : ['#fff7e6', '#bff0e6', '#ffe0ec'][Math.round(q.x / W * 3 - .5)], show ? 10 : 6); x.fillStyle = INK; x.font = '58px "Titan One","Arial Black",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(q.v, q.x, y + 3); x.globalAlpha = 1; }
}
function hoop(q, a, b) { const k = 1 + (q.got || 0) * 2, e = (lw, col) => { x.beginPath(); x.ellipse(q.x, q.y, 84 * k, 30 * k, 0, a, b); x.lineWidth = lw; x.strokeStyle = col; x.stroke(); }; x.globalAlpha = q.got ? max(0, 1 - q.got * 2.5) : 1; e(25, INK); e(15, q.got ? '#7fe3d6' : '#ffcf36'); e(5, '#fff7e6'); x.globalAlpha = 1; }
function drawChalFront() {
  const c = G.ch; if (c.kind === 'hoops') for (const q of c.items) hoop(q, 0, PI); if (c.kind !== 'dark') return;
  const r = 190 * c.light * (1 + sin(clock * 7) * .015), fade = min(1, c.t, max(0, 1 - c.end)) * .9, g = x.createRadialGradient(K.x, K.y - 30, r * .7, K.x, K.y - 30, r * 1.6); g.addColorStop(0, '#07071f00'); g.addColorStop(1, `rgba(7,7,31,${fade})`); x.fillStyle = g; x.fillRect(-20, -20, W + 40, H + 40);
  for (const f of G.foes) { O(x, f.x - 8, f.y, 4, 5, '#ffe14d', 0); O(x, f.x + 8, f.y, 4, 5, '#ffe14d', 0); }
  for (const q of c.items) { const g2 = x.createRadialGradient(q.x, q.y, 6, q.x, q.y, 90); g2.addColorStop(0, '#ffe9a0aa'); g2.addColorStop(1, '#ffe9a000'); x.fillStyle = g2; x.fillRect(q.x - 90, q.y - 90, 180, 180); put(SH.glow, q.x, q.y, sin(q.t * 3) * .15); }
}
function closeGate() { const st = G.gate.storm; G.gate = null; $('ask').hidden = $('hint').hidden = true; Sound.duck(false); G.t = 0; G.i = 0; G.inv = max(G.inv, 1.2); G.phase = G.boss ? 'boss' : ++G.part < 3 ? 'fly' : 'warn'; hud(); if (G.phase === 'warn') { Sound.fx('warn'); Sound.music('boss'); shout(STAGE[G.s].boss, 'is coming!'); } else if (G.phase === 'fly' && typeof STAGE[G.s].parts[G.part] === 'string') startChal(STAGE[G.s].parts[G.part]); else if (st) goStorm(); }
function hintArt(q, miss) {
  const h = q.hint, C = (a, b, r, f, e = '') => `<circle cx="${a}" cy="${b}" r="${r}" fill="${f}" stroke="${INK}" stroke-width="3"/>${e}`; let s = '', w = 560, ht = 110, cap = '';
  if (h.t === 'dots' || h.t === 'cross') { const n = h.t === 'dots' ? h.a + h.b : h.a; ht = n > 10 ? 104 : 54; w = 560;
    for (let i = 0; i < n; i++) { const a = 28 + (i % 10) * 56, b = 26 + Math.floor(i / 10) * 52, off = h.t === 'cross' && i >= h.a - h.b; s += C(a, b, 19, h.t === 'dots' ? (i < h.a ? '#ffcf36' : '#3cb6b0') : off ? '#e8e3d6' : '#ffcf36'); if (off) s += `<path d="M${a - 13} ${b - 13}l26 26m0-26l-26 26" stroke="#e2483d" stroke-width="5"/>`; }
    cap = h.t === 'dots' ? `${h.a} yellow and ${h.b} blue. How many altogether?` : `${h.a} dots, ${h.b} crossed out. How many are left?`; }
  if (h.t === 'line') { const k = 480 / h.n; ht = 105; s = `<path d="M20 70H540" stroke="${INK}" stroke-width="4"/>`; for (let i = 0; i <= h.n; i++) { const a = 40 + i * k, known = i < h.n || q.shown; s += `<path d="M${a} 60v20" stroke="${INK}" stroke-width="4"/><text x="${a}" y="102" text-anchor="middle" font-size="${h.n > 7 ? 19 : 24}" font-weight="700" fill="${INK}">${known ? h.from + i * h.step : '?'}</text>`; if (i < h.n) s += `<path d="M${a} 58Q${a + k / 2} ${20} ${a + k} 58" fill="none" stroke="#e2483d" stroke-width="4"/>`; }
    cap = q.shown ? 'Count the red jumps.' : `Each jump is ${abs(h.step)} ${h.step > 0 ? 'more' : 'less'}. Where do you land?`; }
  if (h.t === 'share') { ht = 118; const k = min(34, 260 / h.n * 1); for (const j of [0, 1]) for (let i = 0; i < h.n; i++) s += C(30 + (i % 8) * 31 + j * 290, 30 + Math.floor(i / 8) * 36, 13, j ? '#3cb6b0' : '#ffcf36'); s += `<path d="M280 4V112" stroke="${INK}" stroke-width="4" stroke-dasharray="8 8"/>`; cap = 'Two equal halves. How many in one half?'; }
  if (h.t === 'rows') { const g = min(34, 190 / h.n); ht = h.n * g + 8; for (let j = 0; j < h.n; j++) for (let i = 0; i < h.k; i++) s += C(280 + (i - (h.k - 1) / 2) * 44, 6 + g / 2 + j * g, g / 2 - 4, j % 2 ? '#3cb6b0' : '#ffcf36'); cap = `Each row has ${h.k}. Count by ${h.k}s.`; }
  if (h.t === 'text') return h.s + (miss > 1 ? '<br>One ring is left. Fly through it!' : '');
  return `<svg viewBox="0 0 ${w} ${ht}">${s}</svg>${miss > 1 ? 'One ring is left. Fly through it!' : cap}`;
}

/* ---- bosses ---- */
function startBoss() { const hp = STAGE[G.s].hp * (.85 + .15 * foeK()); G.boss = { x: W / 2, y: -220, hp, max: hp, t: 0, a: 0, cool: 2, n: 0, hit: 0, shield: 0, stun: 0 }; G.phase = 'boss'; Sound.music('boss'); hud(); }
function bossAct(b, dt) {
  const k = foeK(), rage = b.hp < b.max * .5, s = G.s, bx = b.x, by = b.y + 60; b.cool -= dt * k * (rage ? 1.2 : 1); b.a = b.cool < .5 ? 1 - b.cool * 2 : max(0, b.a - dt * 2);
  if (b.cool > 0) return; const n = b.n++; b.cool = 1.7; Sound.fx('hit');
  const fan = (c, sp, v, a = aim(bx, by)) => { for (let i = 0; i < c; i++) ball(bx, by, a + (i - (c - 1) / 2) * sp, v); };
  const ring = (c, v, gapAt) => { for (let i = 0; i < c; i++) { const a = i * T / c + n * .2; if (gapAt === undefined || abs(((a - gapAt + PI * 3) % T) - PI) > .42) ball(bx, by, a, v); } };
  if (s === 0) n % 3 === 2 ? fan(5, .3, 200, PI / 2) : fan(rage ? 3 : 1, .3, 250);
  if (s === 1) { if (n % 4 === 3) for (const d of [-1, 1]) foe('brolly', b.x + d * 150, b.y + 40, { mv: 'down' }); else { b.spin = 10; b.cool = 2.3; } }
  if (s === 2) { ring(rage ? 18 : 14, 190, aim(bx, by)); if (n % 3 === 1) fan(3, .22, 280); b.cool = 1.9; }
  if (s === 3) { if (n % 3 === 2) spawn([0, 'side', 'moth', 5, n % 2]); else { for (const h of [0, .5]) for (let i = 1; i < 5; i++) ball(bx, by, PI / 2 + sin(n * .9 + h * 5) * .9, 110 + i * 55); if (rage) fan(3, .4, 210); } b.cool = 1.5; }
  if (s === 4) { const m = n % 5; if (m === 0) fan(5, .24, 240); if (m === 1) ring(16, 190, aim(bx, by)); if (m === 2) { for (const d of [-1, 1]) for (const e of [-.2, .2]) ball(b.x + d * 172, b.y + 70, Math.atan2(K.y - b.y - 70, K.x - b.x - d * 172) + e, 250); } if (m === 3) spawn([0, 'vee', 'dart', 5]); if (m === 4) { b.spin = 12; b.cool = 2.4; } }
  const rain = (n, v, gap) => { const m = Math.ceil(W / 95); for (let i = 0; i < m; i++) if (abs(i - gap) > 1.1 && random() < n) ball(W * (i + .5) / m, -30 - random() * 90, PI / 2, v, 17); };
  if (s === 5) { const m = n % 3; if (m === 0) rain(.75, 210, R(1, Math.ceil(W / 95) - 2)); if (m === 1) fan(rage ? 5 : 3, .3, 240); if (m === 2) { b.dv = 2.6; b.cool = 2.9; shout('', 'Look out below!'); } else b.cool = 1.9; }
  if (s === 6) { const m = n % 4; if (m < 2) fan(rage ? 7 : 5, .26, 190, aim(bx, by) + (m ? .13 : 0)); if (m === 2) { b.spin = 11; b.cool = 2.5; } if (m === 3) for (const d of [-1, 1]) foe('puffer', b.x + d * 150, b.y + 40, { mv: 'down' }); }
  if (s === 7) { if (n % 3 === 2) ring(rage ? 18 : 15, 185, aim(bx, by)); else rain(rage ? .8 : .6, 170, R(1, Math.ceil(W / 95) - 2)); if (rage && n % 4 === 1) for (const d of [-1, 1]) foe('flake', b.x + d * 140, b.y + 30, { mv: 'down' }); b.cool = 2; }
  if (s === 8) { b.hop = [.28, .72, .5, .3, .7][n % 5]; if (n % 4 === 3) spawn([0, 'line', 'rocket', 4]); else fan(rage ? 5 : 3, .27, 260); b.cool = 1.5; }
  if (s === 9) { const m = n % 5; if (m === 0) { b.spin = 14; b.cool = 2.6; } if (m === 1) ring(17, 190, aim(bx, by)); if (m === 2) for (let i = 0; i < 9; i++) ball(bx, by, PI / 2 + sin(i * .8) * .7, 130 + i * 28); if (m === 3) spawn([0, 'vee', 'bat', 7]); if (m === 4) { rain(.7, 200, R(1, Math.ceil(W / 95) - 2)); b.cool = 2.1; } }
}
function winStage() {
  G.phase = 'win'; G.winT = 0; G.balls = []; G.foes.forEach(f => f.dead = 1); G.storm = 0; Sound.fx('boom'); Sound.music(null); $('comet').hidden = $('kick').hidden = true;
  for (let i = 0; i < 24; i++) spark(G.boss.x + (random() - .5) * 200, G.boss.y);
}
function finish() {
  const s = G.s, last = STAGE.length - 1, st = 1 + (G.first >= 2 ? 1 : 0) + (G.falls ? 0 : 1), fresh = save.open === s + 1 && s < last, got = fresh && MOVES[s + 1], was = save.stars[s]; save.stars[s] = max(was, st); if (fresh) { save.open++; if (got) save.move = s + 1; } keep();
  mode = 'pause'; Sound.fx('win'); const done = s === last;
  panel(done ? 'You saved the sky!' : 'Stage clear!', `${starRow(st)}${G.first < 2 ? '<p>Get 2 number rings right first go for the maths star.</p>' : G.falls ? '<p>Finish with no rests for one more star.</p>' : ''}${s === 4 && !was ? '<p>The Tin Emperor has stopped! But who wound <b>him</b> up? Five more skies are open.</p>' : ''}${got ? `<p><b>New move: ${MOVES[s + 1][0]}!</b></p>` : done && !was ? `<p>All the tin toys can stop and rest. Thank you, ${HERO}!</p>` : ''}<p>Score ${G.score}</p>`,
    [done ? ['Back to the map', toMap] : ['Next sky', () => newGame(s + 1)], ...(done ? [] : [['Back to the map', toMap]])]);
}

/* ---- update ---- */
function step(dt) {
  scroll += dt * (G.phase === 'gate' ? 60 : G.storm > 0 ? 420 : 190); G.inv -= dt; G.shake -= dt; K.pL = max(0, K.pL - dt * 8); K.pR = max(0, K.pR - dt * 8);
  if (G.storm > 0) { G.storm -= dt; if (G.storm <= 0) { G.inv = 1.5; hud(); } }
  const kx = (keys.ArrowRight || keys.d ? 1 : 0) - (keys.ArrowLeft || keys.a ? 1 : 0), ky = (keys.ArrowDown || keys.s ? 1 : 0) - (keys.ArrowUp || keys.w ? 1 : 0);
  K.tx = min(W - 34, max(34, K.tx + kx * 620 * dt)); K.ty = min(H - 60, max(H * .16, K.ty + ky * 620 * dt));
  const e = 1 - Math.exp(-dt * 20), dx = (K.tx - K.x) * e; K.x += dx; K.y += (K.ty - K.y) * (G.phase === 'gate' ? 1 - Math.exp(-dt * 9) : e); K.lean += (max(-1, min(1, dx / dt / 600)) - K.lean) * min(1, dt * 9);

  if (G.phase === 'fly') { G.t += dt; const q = STAGE[G.s].parts[G.part]; while (G.i < q.length && q[G.i][0] <= G.t) spawn(q[G.i++]); if (G.i >= q.length && (!G.foes.length || G.t > q[q.length - 1][0] + 9) && !G.kick && !G.comet) { G.foes = []; openGate('part'); } }
  if (G.phase === 'warn') { G.t += dt; if (G.t > 2.2) startBoss(); }
  const slow = G.pw.slow ? dt * .35 : dt; powerStep(dt);
  if (G.comet) cometStep(dt); if (G.kick) kickStep(dt); else if (G.phase === 'fly' || G.phase === 'boss' || (G.phase === 'chal' && G.ch.kind !== 'hoops' && G.ch.kind !== 'trail')) shoot(dt);
  if (G.phase === 'chal') chalStep(dt); if (mode !== 'play') return;

  if (G.phase === 'gate') { const g = G.gate; g.t += dt;
    if (g.done) { g.done += dt; if (g.done > 1.5) closeGate(); }
    else for (const [i, r] of g.rings.entries()) { r.y += (H * .4 + sin(g.t * 2 + i) * 9 - r.y) * min(1, dt * 4); if (!r.gone && !g.done && g.t > .9 && hypot(K.x - r.x, K.y - 20 - r.y) < r.r * .75) chooseRing(r); } }

  const b = G.boss;
  if (b && G.phase === 'boss') { b.t += dt; b.hit -= dt; if (b.dv > 0) { b.dv -= dt; const q = 2.6 - b.dv; if (q < .7) b.x += (K.x - b.x) * min(1, dt * 6); else if (q > 1.2 && q < 1.8) b.y += (H * .72 - b.y) * min(1, dt * 10); else if (q > 1.8) b.y += (H * .23 - b.y) * min(1, dt * 4); } else b.y += (H * .23 - b.y) * min(1, dt * 1.6); if (b.stun > 0) b.stun -= dt; else if (b.y > 60) { if (!(b.dv > 0)) b.x += ((G.s === 8 && b.hop ? W * b.hop : W / 2 + sin(b.t * .55) * (W / 2 - 190) * .8) - b.x) * min(1, dt * 5); bossAct(b, slow); }
    if (b.spin && (b.sp = (b.sp || 0) - dt) <= 0) { b.sp = .16; b.spin--; const o = b.n * .7 + b.spin * .42; for (const q of [0, T / 3, 2 * T / 3]) ball(b.x, b.y + 50, o + q, 185); }
    if (!b.broke && b.hp <= b.max * .55 && !G.kick && !G.comet && !(b.dv > 0)) { b.hp = max(b.hp, b.max * .3); b.shield = 1; b.spin = 0; b.a = 0; G.foes = []; openGate('boss'); }
    if (hypot(K.x - b.x, (K.y - b.y) * 1.25) < 135) hurt(); }

  for (const f of G.foes) { const dt = slow; f.t += dt; f.hit -= dt; const v = f.v;
    if (f.mv === 'down') { f.y += v * dt; if (f.type === 'top' || f.type === 'brolly') f.x = f.sx + sin(f.t * 2.4) * 46; if (f.type === 'cog') f.x += sin(f.t * 3) * 90 * dt; }
    if (f.mv === 'snake') { f.y += v * dt; f.x = min(W - 30, max(30, f.sx + sin(f.y / 125) * W * .2)); }
    if (f.mv === 'side') { f.x += f.dir * v * 1.15 * dt; if (f.t > .1) f.y = H * .12 + max(0, (f.dir > 0 ? f.x : W - f.x) / W) ** 2 * H * .62; if (f.dir > 0 ? f.x > W + 60 : f.x < -60) f.dead = 1; }
    if (f.mv === 'float') { f.y += v * dt; f.x += sin(f.t * 1.5 + f.sx) * 14 * dt; }
    if (f.mv === 'rock') f.y += v * dt;
    if (f.mv === 'stop') { if (f.t < 8) f.y += (f.stopY - f.y) * min(1, dt * 2.2); else f.y -= 300 * dt; f.x = f.sx + sin(f.t) * 40; f.cool -= dt * foeK(); if (f.cool < 0 && f.t < 8) { f.cool = 2; const a = aim(f.x, f.y), m = f.type === 'pot' || f.type === 'lamp' ? [0] : f.type === 'crab' ? [-.25, .25] : [-.3, 0, .3]; m.forEach(d => ball(f.x, f.y + 20, a + d, 230)); } if (f.t > 8 && f.y < -90) f.dead = 1; }
    if (f.y > H + 90) f.dead = 1;
    if (!f.dead && hypot(K.x - f.x, K.y - f.y) < f.r + 17) { if (G.storm > 0) popFoe(f); else if (G.inv <= 0) { hurt(); f.hp -= 4; if (f.hp <= 0) popFoe(f); } } }

  const more = [];
  for (const s of G.shots) {
    if (s.home) { let m = null, d = 460; for (const f of G.foes) { const q = hypot(f.x - s.x, f.y - s.y); if (q < d && f.y > 0) { d = q; m = f; } } if (!m && b && G.phase === 'boss') m = b; if (m) { const a = Math.atan2(m.y - s.y, m.x - s.x), k = min(1, dt * 9); s.vx += (cos(a) * 850 - s.vx) * k; s.vy += (sin(a) * 850 - s.vy) * k; } }
    if (s.back !== undefined && (s.back -= dt) < 0) { if (!s.turn) { s.turn = 1; s.pass = []; } s.vy = min(1000, s.vy + 3600 * dt); s.vx += (K.x - s.x) * 6 * dt; }
    s.x += s.vx * dt; s.y += s.vy * dt; if (s.l !== undefined) s.l -= dt; if (s.y < -70 || s.x < -70 || s.x > W + 70 || s.y > H + 70 || s.l < 0) s.dead = 1;
    for (const f of G.foes) if (!s.dead && !f.dead && f.y > -30 && hypot(f.x - s.x, f.y - s.y) < f.r + s.r) { if (s.pass) { if (s.pass.includes(f)) continue; s.pass.push(f); } else s.dead = 1; f.hp -= s.d; f.hit = .07; Sound.fx('hit'); if (f.hp <= 0) popFoe(f); }
    if (b && G.phase === 'boss' && !s.dead && b.y > 0 && hypot(b.x - s.x, (b.y - s.y) * 1.2) < 128) { if (s.pass) { if (s.pass.includes(b)) continue; s.pass.push(b); } else s.dead = 1; b.hp -= s.d * (b.stun > 0 ? 1.6 : 1); b.hit = .06; Sound.fx('hit'); if (random() < .3) bits(s.x, s.y, 1, ['#fff', '#ffcf36']); if (b.hp <= 0 && b.broke) { G.score += 1000; winStage(); break; } } }

  for (const s of G.shots) if (s.burst && s.dead && s.y > 0 && s.y < H) for (let i = 0; i < s.burst; i++) { const a = i * T / s.burst; more.push({ x: s.x, y: s.y, vx: cos(a) * 620, vy: sin(a) * 620, d: .8, r: 12, k: 'chip', l: .35 }); }
  for (const q of G.balls) { const dt = slow; q.x += q.vx * dt; q.y += q.vy * dt; if (q.y > H + 30 || q.y < -60 || q.x < -30 || q.x > W + 30) q.dead = 1; else if (hypot(K.x - q.x, K.y - q.y) < q.r + 13) { if (G.storm > 0 || G.inv <= 0) q.dead = 1; hurt(); } }
  for (const p of G.picks) { p.t += dt; const d = hypot(K.x - p.x, K.y - p.y), mag = G.phase === 'win' || G.phase === 'gate' || G.pw.magnet ? 9999 : 170; if (d < mag && p.t > .2) { p.x += (K.x - p.x) * min(1, dt * 9); p.y += (K.y - p.y) * min(1, dt * 9); } else { p.x += p.vx * dt; p.vx *= .97; p.vy = min(150, p.vy + 420 * dt); p.y += p.vy * dt; }
    if (d < 42) { p.dead = 1; Sound.fx('get'); if (p.kind === 'heart') { G.hp = min(HARD[save.hard][1], G.hp + 1); hearts(); } else { G.score += 5; if (!G.comet) G.charge = min(100, G.charge + 2.4); } } if (p.y > H + 40) p.dead = 1; }
  for (const q of G.bits) { q.l -= dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.img) { q.vy += 700 * dt; q.rot += dt * 9; } if (q.l <= 0) q.dead = 1; }
  for (const k of ['foes', 'shots', 'balls', 'picks', 'bits']) G[k] = G[k].filter(o => !o.dead); G.shots.push(...more);
  if (G.phase === 'win') { G.winT += dt; if (G.winT < 1.6 && random() < dt * 12) { bits(b.x + R(-110, 110), b.y + R(-90, 90), 12, ['#ffcf36', '#fff', '#f2603d'], 380); G.shake = .1; } if (G.winT > 2.2) K.ty = -300, K.y -= dt * 700; if (G.winT > 3.2) finish(); }
  $('score').textContent = G.score; $('comet').style.setProperty('--p', G.charge); $('comet').classList.toggle('on', G.charge >= 100);
}

/* ---- draw ---- */
const put = (s, px, py, rot = 0, k = 1) => { x.save(); x.translate(px, py); if (rot) x.rotate(rot); x.drawImage(s, -s.w * k / 2, -s.h * k / 2, s.w * k, s.h * k); x.restore(); };
function buildSky(s) { const id = s + ':' + Math.round(W); if (skyOf === id) return; skyOf = id; sky.forEach(l => l[0].width = 0); sky = SKY[s](Math.round(W)); }
function drawSky(i, d) { const [c, v] = sky[i]; const o = (d * v) % TH; for (let y = o - TH; y < H; y += TH) if (y + TH > 0) x.drawImage(c, 0, y, W, TH + 1); }
const bc = document.createElement('canvas'); bc.width = 560; bc.height = 500; const bx2 = bc.getContext('2d');
function drawBoss(s, t, a, flash) { bx2.setTransform(1, 0, 0, 1, 0, 0); bx2.clearRect(0, 0, 560, 500); bx2.translate(280, 260); bx2.lineJoin = bx2.lineCap = 'round'; BOSS[s](bx2, t, a); if (flash) { bx2.setTransform(1, 0, 0, 1, 0, 0); bx2.globalCompositeOperation = 'source-atop'; bx2.fillStyle = '#ffffff88'; bx2.fillRect(0, 0, 560, 500); bx2.globalCompositeOperation = 'source-over'; } return bc; }
const b0 = G => G.boss && G.phase === 'boss' && G.boss.dv > 0;
function draw() {
  x.setTransform(scale, 0, 0, scale, 0, 0); if (G && G.shake > 0) x.translate((random() - .5) * 14, (random() - .5) * 14); drawSky(0, scroll);
  if (mode === 'title') { for (let i = 1; i < sky.length; i++) drawSky(i, scroll); titleArt(); return; }
  if (!G) return; const S = STAGE[G.s];
  for (let i = 1; i < sky.length; i++) { x.globalAlpha = .55; drawSky(i, scroll); x.globalAlpha = 1; }
  if (G.ch) drawChalBack();
  if (b0(G) && G.boss.dv > 1.3) { x.fillStyle = `rgba(226,72,61,${.25 + sin(clock * 20) * .12})`; x.fillRect(G.boss.x - 110, 0, 220, H); }
  for (const p of G.picks) put(SH[p.kind], p.x, p.y, sin(p.t * 5) * .4);
  for (const f of G.foes) put((f.hit > 0 ? white : toys)[f.type], f.x, f.y, f.type === 'cog' ? f.t * 3 : f.mv === 'side' ? f.dir * -.6 : f.type === 'top' ? sin(f.t * 9) * .2 : sin(f.t * 5) * .07);
  const b = G.boss;
  if (b && !(G.phase === 'win' && G.winT > 1.6)) { const j = b.hit > 0 ? 3 : 0; x.drawImage(drawBoss(G.s, G.phase === 'win' ? clock * 4 : b.t + (b.stun > 0 ? 0 : 0), b.a, b.hit > 0 && clock * 20 % 2 < 1), b.x - 280 + (random() - .5) * j, b.y - 260 + (random() - .5) * j);
    if (b.shield) { O(x, b.x, b.y, 200 + sin(clock * 6) * 5, 180, '#7fd4ff44', 9, '#dff6ff'); } if (b.stun > 0 && G.phase === 'boss') for (let i = 0; i < 4; i++) { const q = clock * 4 + i * T / 4; put(SH.key, b.x + cos(q) * 120, b.y - 140 + sin(q) * 26, q); }
    if (G.phase === 'boss') { const w = min(460, W * .5), l = W / 2 - w / 2, y = 84; x.fillStyle = INK; x.beginPath(); x.roundRect(l - 6, y - 6, w + 12, 30, 15); x.fill(); x.fillStyle = '#e2483d'; x.beginPath(); x.roundRect(l, y, max(18, w * max(0, b.hp) / b.max), 18, 9); x.fill(); } }
  for (const s of G.shots) put(SH[s.k], s.x, s.y, s.spin ? clock * 18 : Math.atan2(s.vx, -s.vy), s.k === 'wave' ? s.r / 60 : 1);
  if (G.gate) for (const r of G.gate.rings) { if (r.gone || (G.gate.done && r.v !== G.gate.q.ans)) continue; const k = G.gate.done ? 1 + G.gate.done * .5 : 1, q = r.r * k; x.globalAlpha = G.gate.done ? max(0, 1 - G.gate.done) : 1;
    O(x, r.x, r.y, q, q, '#fff7e6f2', 0); O(x, r.x, r.y, q, q, null, 24, INK); O(x, r.x, r.y, q, q, null, 14, '#ffcf36'); x.setLineDash([16, 22]); x.lineDashOffset = clock * 50; O(x, r.x, r.y, q, q, null, 7, '#e2483d'); x.setLineDash([]);
    x.fillStyle = INK; x.font = `${q * .95}px "Titan One","Arial Black",sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(r.v, r.x, r.y + 4); x.globalAlpha = 1; }
  if (G.comet) { x.save(); x.translate(G.comet.x, G.comet.y); comet(x, 74, G.comet.a, clock); x.restore(); } else if (G.charge > 4 && G.phase !== 'gate' && G.phase !== 'win') { const q = clock * 2.2; x.save(); x.translate(K.x + cos(q) * 66, K.y + sin(q) * 40); comet(x, 5 + G.charge * .2, q + PI / 2, clock); x.restore(); }
  if (G.kick && G.kick.on) { x.save(); x.translate(K.x, K.y); const a = G.kick.t - WIND; cyclone(x, (K.y + 60) * min(1, a * 5), clock, min(1, a * 6, (BLOW - a) * 5 + .05)); x.restore(); }
  if (G.storm > 0) { const g = x.createRadialGradient(K.x, K.y, 10, K.x, K.y, 130); g.addColorStop(0, '#d8fffacc'); g.addColorStop(1, '#6ff0e000'); x.fillStyle = g; x.fillRect(K.x - 130, K.y - 130, 260, 260); }
  if (!(G.inv > 0 && G.storm <= 0 && G.phase !== 'gate' && G.phase !== 'win' && clock * 12 % 2 < .8)) { x.save(); x.translate(K.x, K.y); if (G.storm > 0) x.scale(1.25, 1.25); if (G.kick) kickPose(); drawHero(x, clock, K.lean, K.pL, K.pR, G.storm > 0); x.restore(); }
  if (G.pw.team) for (const s of [-1, 1]) { const [mx, my] = mate(s); x.save(); x.translate(mx, my); x.scale(.5, .5); drawHero(x, clock + s, K.lean, max(0, sin(clock * 14 + s)), max(0, -sin(clock * 14 + s)), false); x.restore(); }
  if (G.pw.tops) for (let i = 0; i < 3; i++) put(spin, ...orbit(i), -clock * 15);
  if (G.pw.magnet) for (let i = 0; i < 2; i++) { const q = 1 - (clock * .9 + i / 2) % 1; x.globalAlpha = (1 - q) * .8; O(x, K.x, K.y, 50 + 110 * q, 50 + 110 * q, null, 5, '#ff8a9a'); x.globalAlpha = 1; }
  if (G.shield) { O(x, K.x, K.y, 74, 78, '#7fe3d633', G.shield * 5, '#7fe3d6'); O(x, K.x, K.y, 78 + G.shield * 2, 82 + G.shield * 2, null, 2.5, INK); }
  if (G.pw.slow) { x.fillStyle = '#8f7bff1c'; x.fillRect(-20, -20, W + 40, H + 40); }
  for (const b of G.boxes) put(BOX[b.k], b.x, b.y, sin(b.t * 2.4) * .14, 1.1);
  if (G.ch) drawChalFront();
  for (const q of G.balls) put(SH.foe, q.x, q.y, 0, q.r / 15);
  for (const q of G.bits) { x.globalAlpha = max(0, min(1, q.l / q.m * 1.6)); if (q.img) put(q.img, q.x, q.y, q.rot); else if (q.ring) { x.beginPath(); x.arc(q.x, q.y, q.s * (1.5 - q.l / q.m), 0, T); x.lineWidth = 7; x.strokeStyle = '#fff'; x.stroke(); } else { x.fillStyle = q.c; x.beginPath(); x.arc(q.x, q.y, q.s * q.l / q.m, 0, T); x.fill(); } } x.globalAlpha = 1;
}
function kickPose() { // winding up: he spins with wind curling in. Kicking: heel first.
  const t = G.kick.t; if (G.kick.on) { x.scale(1.3, 1.3); x.rotate(PI + sin(clock * 30) * .05); return; }
  for (let i = 0; i < 9; i++) { const q = 1 - (t * 1.6 + i / 9) % 1, a = i * 2.2 + t * 7; x.beginPath(); x.arc(0, 0, 30 + 120 * q, a, a + 1.1); x.lineWidth = 9 * (1 - q) + 3; x.strokeStyle = ['#ff6a4d', '#ffcf36', '#fff7e6'][i % 3]; x.stroke(); }
  x.scale(1 + t * .3, 1 + t * .3); x.rotate(t * t * 26);
}
function titleArt() {
  const wide = W > 1000, t = clock, kx = wide ? W * .64 : W * .52, ky = H * .56, k = wide ? 1.75 : min(1.75, W / 430);
  x.save(); x.translate(W * (wide ? .86 : .8), H * .25); x.scale(.62, .62); x.rotate(.12); BOSS[0](x, t, 0); x.restore();
  [['bird', .12, .47], ['top', .1, .72], ['crate', .9, .8], ['bird', .93, .55], ['bird', wide ? .42 : .2, .84]].forEach(([n, a, b], i) => put(toys[n], W * a, H * b + sin(t * 2 + i) * 14, sin(t * 3 + i) * .15, 1.35));
  x.save(); x.translate(kx - 40, ky + sin(t * 1.8) * 12); x.rotate(-.06); x.scale(k, k); portrait(x, t); x.restore();
}

/* ---- menus ---- */
const star = on => `<svg viewBox="0 0 40 40"><path d="M20 3l5 12 13 1-10 8 3 13-11-7-11 7 3-13-10-8 13-1z" fill="${on ? '#ffcf36' : '#ffffff55'}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/></svg>`;
const starRow = n => `<div class="stars">${[0, 1, 2].map(i => star(i < n)).join('')}</div>`;
function screen(id) { for (const s of ['title', 'map', 'grown', 'panel']) $(s).hidden = s !== id; $('hud').hidden = mode !== 'play' && mode !== 'pause'; if (id && id !== 'panel') { $('comet').hidden = $('kick').hidden = $('ask').hidden = $('hint').hidden = $('tally').hidden = $('shout').hidden = true; $('say').hidden = false; } }
function hearts() { $('hearts').innerHTML = Array.from({ length: HARD[save.hard][1] }, (_, i) => `<svg viewBox="0 0 40 40"><path d="M20 36Q-6 16 7 6Q15 1 20 10Q25 1 33 6Q46 16 20 36Z" fill="${i < G.hp ? '#ff4f6d' : '#ffffff66'}" stroke="${INK}" stroke-width="4"/></svg>`).join(''); }
function hud() { $('hud').hidden = false; $('comet').hidden = $('kick').hidden = G.phase === 'gate' || G.phase === 'win' || G.phase === 'chal'; $('tally').hidden = G.phase !== 'chal'; $('kick').classList.toggle('on', G.kicks > 0 && !G.kick); $('kick').lastElementChild.textContent = G.kicks; hearts(); }
let shoutT = 0; function shout(a, b = '') { const e = $('shout'); e.classList.remove('low'); e.textContent = a; if (b) { const s = document.createElement('small'); s.textContent = b; e.append(s); } e.hidden = false; clearTimeout(shoutT); shoutT = setTimeout(() => e.hidden = true, b ? 2600 : 1300); }
function panel(h, html, btns) { const p = $('panel').firstElementChild; p.innerHTML = `<h2>${h}</h2><div>${html}</div>`; const r = document.createElement('div'); r.className = 'row'; btns.forEach(([t, f], i) => { const b = document.createElement('button'); b.className = 'btn' + (i ? ' b2' : ''); b.textContent = t; b.onclick = () => { Sound.fx('tap'); f(); }; r.append(b); }); p.append(r); $('shout').hidden = true; screen('panel'); }
function resume() { mode = 'play'; screen(null); hud(); Sound.duck(G.phase === 'gate'); last = 0; }
function pause() { if (mode !== 'play' || G.phase === 'win') return; mode = 'pause'; Sound.duck(true); panel('Paused', '', [['Keep flying', resume], ['Back to the map', toMap]]); }
let faces = null;
function toMap() {
  mode = 'map'; G = null; Sound.duck(false); Sound.music('title'); faces ||= STAGE.map((_, i) => drawBoss(i, .5, 0).toDataURL());
  $('stages').innerHTML = STAGE.map((s, i) => `<button class="st" data-i="${i}" style="background:${s.col}" ${i < save.open ? '' : 'disabled'}><img src="${faces[i]}" alt=""><b>${s.name}</b>${i < save.open ? starRow(save.stars[i]) : 'Locked'}${save.medal[i] ? `<img class="md" src="${SH.medal.toDataURL()}" alt="Challenge medal">` : ''}</button>`).join('');
  $('chals').innerHTML = Object.entries(CHAL).map(([k, c]) => `<button data-k="${k}" class="${save.medal[c.s] ? 'on' : ''}">${save.medal[c.s] ? `<img src="${SH.medal.toDataURL()}" alt="Medal won">` : ''}${c.name}</button>`).join('');
  $('moves').innerHTML = MOVES.map(([n, k], i) => `<button data-i="${i}" class="${save.move === i ? 'on' : ''}" ${i < save.open ? '' : 'disabled'}><img src="${SH[k].toDataURL()}" alt="">${i < save.open ? n : 'Beat ' + STAGE[i - 1].boss}</button>`).join('');
  $('hard').innerHTML = HARD.map(([n, h], i) => `<button data-i="${i}" class="${save.hard === i ? 'on' : ''}">${n}: ${h} hearts</button>`).join('');
  $('snd').innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="${INK}" stroke-width="2.500" stroke-linecap="round"><path d="M3 9v6h4l6 5V4L7 9z" fill="${INK}"/>${save.sound ? '<path d="M17 8q3.500 4 0 8"/>' : '<path d="M16 9l6 6m0-6l-6 6"/>'}</svg>`;
  screen('map');
}
const on = (id, f) => $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; Sound.init(); Sound.fx('tap'); f(+b.dataset.i, b); });
on('play', () => { Sound.set(save.sound); save.stars[0] ? toMap() : newGame(0); }); on('stages', i => newGame(i)); on('chals', (_, b) => newGame(CHAL[b.dataset.k].s, b.dataset.k)); on('moves', i => { save.move = i; keep(); toMap(); }); on('hard', i => { save.hard = i; keep(); toMap(); });
on('snd', () => { save.sound = !save.sound; Sound.set(save.sound); keep(); toMap(); }); on('pause', pause); on('gback', toMap); on('say', () => G && G.gate && Sound.say(G.gate.q.say));
$('comet').addEventListener('pointerdown', e => { e.preventDefault(); goComet(); });
$('kick').addEventListener('pointerdown', e => { e.preventDefault(); goKick(); });
let holdT; $('gear').addEventListener('pointerdown', () => { $('gear').classList.add('hold'); holdT = setTimeout(grown, 1200); }); for (const e of ['pointerup', 'pointerleave', 'pointercancel']) $('gear').addEventListener(e, () => { clearTimeout(holdT); $('gear').classList.remove('hold'); });
function grown() {
  $('gear').classList.remove('hold'); const m = save.math;
  $('ginfo').innerHTML = `<p>The Challenges can be played on their own and take under a minute. Number Trail is counting by 2s, 5s, 10s and so on, at the maths level below.</p><p>Toy boxes on parachutes hold powers. He only has to fly into one. They last about 10 seconds.</p><p>Four short maths questions come up in each sky. Each one solved loads an Energy Blast. Right first go: <b>${m.first} of ${m.seen}</b>.</p><p>The one that breaks a boss's shield is always about 20, his special number. The level goes up after 4 right in a row and down after 2 misses. A miss never costs a heart. It shows a picture hint.</p><h2>Maths level</h2><div class="opt" id="lv">${Maths.LEVELS.map((n, i) => `<button data-i="${i}" class="${m.lvl === i + 1 ? 'on' : ''}">${i + 1}. ${n}</button>`).join('')}</div>`;
  on('lv', i => { m.lvl = i + 1; m.run = m.miss = 0; keep(); grown(); }); screen('grown');
}

/* ---- flying controls: drag anywhere, or arrow keys with space for the Comet and Enter for the Energy Blast ---- */
const keys = {}; let drag = null;
cv.addEventListener('pointerdown', e => { Sound.init(); if (mode !== 'play') return; if (drag && e.pointerId !== drag.id) { goComet(); return; } drag = { id: e.pointerId, x: e.clientX, y: e.clientY, m: 0 }; try { cv.setPointerCapture(e.pointerId); } catch { } });
cv.addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id || mode !== 'play') return; const k = H / cv.clientHeight * 1.25, dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; drag.m += abs(dx) + abs(dy); if (G.phase === 'win' || (G.gate && G.gate.done)) return; K.tx = min(W - 34, max(34, K.tx + dx * k)); K.ty = min(H - 60, max(H * .16, K.ty + dy * k)); });
cv.addEventListener('pointerup', e => { if (!drag || e.pointerId !== drag.id) return; if (drag.m < 12 && mode === 'play' && G.gate && !G.gate.done && G.gate.t > .9) { const b = cv.getBoundingClientRect(), k = H / b.height, px = (e.clientX - b.left) * k, py = (e.clientY - b.top) * k; const r = G.gate.rings.find(r => !r.gone && hypot(r.x - px, r.y - py) < r.r + 14); if (r) { K.tx = r.x; K.ty = r.y + 20; } } drag = null; });
cv.addEventListener('pointercancel', () => drag = null);
addEventListener('keydown', e => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; keys[k] = 1; if (mode === 'play') { if (k === ' ') { e.preventDefault(); goComet(); } if (k === 'Enter' || k === 'k') { e.preventDefault(); goKick(); } if (k === 'Escape' || k === 'p') pause(); if (k.startsWith('Arrow')) e.preventDefault(); } });
addEventListener('keyup', e => { keys[e.key.length === 1 ? e.key.toLowerCase() : e.key] = 0; }); addEventListener('blur', () => { for (const k in keys) keys[k] = 0; drag = null; });
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); Sound.sleep(document.hidden); });
for (const e of ['touchmove', 'gesturestart']) document.addEventListener(e, v => { if (v.target === cv) v.preventDefault(); }, { passive: false });

function size() {
  const w = innerWidth, h = innerHeight, d = min(2, devicePixelRatio || 1), old = W, oh = H; W = 1000 * w / h; H = 1000; if (W < 600) { W = 600; H = 600 * h / w; } if (W > 1500) W = 1500;
  cv.height = h * d; cv.width = min(w, h * W / H) * d; cv.style.height = h + 'px'; cv.style.width = cv.width / d + 'px'; scale = cv.height / H;
  K.x *= W / old; K.tx *= W / old; K.y *= H / oh; K.ty *= H / oh; if (G) { for (const f of G.foes) { f.x *= W / old; f.sx *= W / old; } if (G.gate) G.gate.rings.forEach((r, i) => { r.x = W * (i + .5) / 3; r.r = min(78, W / 7.5); }); } buildSky(G ? G.s : 0);
}
addEventListener('resize', size); size(); Sound.music('title'); $('hero').textContent = HERO;
let last = 0;
function frame(now) { requestAnimationFrame(frame); const dt = min(.034, (now - (last || now)) / 1000); last = now; if (mode === 'pause' || mode === 'map') return; clock += dt; if (mode === 'title') scroll += dt * 120; else if (dt) step(dt); draw(); }
requestAnimationFrame(frame);
window.__game = { get G() { return G; }, K, save, step, draw, size: () => [W, H], tick(d) { clock += d; step(d); } , get mode() { return mode; } };
}
