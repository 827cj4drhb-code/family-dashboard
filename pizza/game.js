/* The shop: walking, stacking, customers, upgrades, saving. */
{
const { T, lin } = World, $ = s => document.querySelector(s), KEY = 'wombat-pizza-v1', JOBS_A_DAY = 5;
const S = { v: 1, money: 0, stars: 0, day: 1, done: 0, first: 0, got: [], shop: 0, hat: 'chef', rec: Maths.fresh(), sound: true, voice: true, sold: 0, tut: 0, log: [], n: 0 };
try { const d = JSON.parse(localStorage.getItem(KEY) || 'null'); if (d && d.v === 1) { const r = { ...S.rec, ...d.rec }; Object.assign(S, d); S.rec = r; } } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

/* ---------- sound and voice ---------- */
let ac; const audio = () => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume(); } catch (e) {} };
function tone(f, t = 0, d = .12, ty = 'sine', g = .12) { if (!ac || !S.sound) return; const o = ac.createOscillator(), a = ac.createGain(), s = ac.currentTime + t; o.type = ty; o.frequency.value = f; a.gain.setValueAtTime(g, s); a.gain.exponentialRampToValueAtTime(.001, s + d); o.connect(a).connect(ac.destination); o.start(s); o.stop(s + d); }
const SND = { pick: () => tone(420 + Math.min(12, P.n) * 45, 0, .08, 'triangle'), drop: () => tone(330, 0, .08, 'triangle'), cash: () => { tone(988, 0, .07, 'square', .04); tone(1319, .07, .14, 'square', .04); }, tap: () => tone(620, 0, .05, 'triangle', .08), yes: () => [523, 659, 784].forEach((f, i) => tone(f, i * .09, .18, 'triangle')), star: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * .08, .22, 'triangle')), no: () => { tone(260, 0, .14); tone(220, .12, .2); }, buy: () => [392, 523, 659, 1047].forEach((f, i) => tone(f, i * .1, .25, 'triangle')), clean: () => tone(780, 0, .1) };
const sound = n => SND[n]();
let voices = []; const lv = () => { try { voices = speechSynthesis.getVoices(); } catch (e) {} }; lv(); try { speechSynthesis.onvoiceschanged = lv; } catch (e) {}
const hush = () => { try { speechSynthesis.cancel(); } catch (e) {} };
function say(t, force) { if (!force && !(S.voice && S.sound)) return; hush(); try { const u = new SpeechSynthesisUtterance(t.replace(/\$(\d+)/g, '$1 dollars')), v = voices.find(v => /en[-_]AU/i.test(v.lang)) || voices.find(v => /^en/i.test(v.lang)); if (v) u.voice = v; u.lang = v ? v.lang : 'en-AU'; u.rate = .88; speechSynthesis.speak(u); } catch (e) {} }

/* ---------- scene ---------- */
const canvas = $('#c'), ren = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
ren.outputEncoding = T.sRGBEncoding; ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap; ren.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
const scene = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, 1, 120);
const hemi = new T.HemisphereLight(0xffffff, 0xd2b79a, .62); scene.add(hemi);
const sun = new T.DirectionalLight(0xfff0d8, .56); sun.position.set(-9, 20, 11); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03;
Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 18, bottom: -18, near: 1, far: 60 }); scene.add(sun);
let W = 1, H = 1;
function size() { W = innerWidth; H = innerHeight; ren.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); }
addEventListener('resize', size); size();

/* ---------- upgrades ---------- */
const OVENS = [-6, 0, 6], TABLES = [[7, 3], [11, 3], [7, 6.3], [11, 6.3]];
const UP = [
  { id: 'table1', name: 'table', label: 'Table', cost: 20, at: TABLES[0] }, { id: 'tray', name: 'big tray', label: 'Big tray', cost: 30, at: [-5, 3.2] },
  { id: 'oven2', name: 'oven', label: 'Oven', cost: 40, at: [0, -3.4] }, { id: 'drive', name: 'car window', label: 'Car|window', cost: 60, at: [-8.4, 2] },
  { id: 'shoes', name: 'pair of fast shoes', label: 'Fast shoes', cost: 50, at: [-5, 6] }, { id: 'cashier', name: 'helper', label: 'Till|helper', cost: 80, at: [3.4, -2.5] },
  { id: 'table2', name: 'table', label: 'Table', cost: 70, at: TABLES[1] }, { id: 'runner', name: 'pizza carrier', label: 'Pizza|carrier', cost: 120, at: [-3.2, -3] },
  { id: 'oven3', name: 'oven', label: 'Oven', cost: 110, at: [6, -3.4] }, { id: 'table3', name: 'table', label: 'Table', cost: 90, at: TABLES[2] },
  { id: 'tray2', name: 'giant tray', label: 'Giant tray', cost: 140, at: [-5, 3.2] }, { id: 'table4', name: 'table', label: 'Table', cost: 130, at: TABLES[3] },
  { id: 'next', name: 'new shop', label: 'New shop!', cost: 250, at: [-5, 6] },
];
const has = id => S.got.includes(id), price = u => u.cost + S.shop * (u.id === 'next' ? 100 : 20);

/* ---------- world state ---------- */
let world, ovens, tables, queue, cars, folk, pads, cash, counter, runner, cashier, flies, bubbles = [], tQ = 0, tCar = 0, spawnN = 0, lastJob = 0, paused = true, clock = 0, guide = 0;
const P = { x: -1.8, z: -2.6, n: 0, g: null, dir: 0, face: 0, padT: 0, padOff: null, spd: 0 };
const cap = () => has('tray2') ? 12 : has('tray') ? 8 : 4, speed = () => has('shoes') ? 7.4 : 5.6;
const DROP = [-1.8, -1.35], TILL = [1.6, -1.35], CASH = [4.6, -.2], WIN = [-8.4, 2], COUNTER_MAX = 12;
const near = (o, z, r) => Math.hypot(P.x - o[0], P.z - o[1]) < r;
const add = (m, x, y, z) => { m.position.set(x, y, z); world.add(m); return m; };


function stack(g, n, cols = 1, make = World.pizza, gap = .15, dx = 1) { // show n things in neat piles
  while (g.children.length < n) { const m = make(); g.add(m); }
  g.children.forEach((m, i) => { m.visible = i < n; m.position.set((i % cols - (cols - 1) / 2) * dx, Math.floor(i / cols) * gap, 0); });
}
function fly(a, b, make = World.pizza) { const m = make(); m.castShadow = false; scene.add(m); flies.push({ m, a, b, t: 0 }); }
const pos = g => { const v = new T.Vector3(); g.getWorldPosition(v); return [v.x, v.y, v.z]; };
const handTop = () => { const v = pos(P.g.userData.hold); v[1] += P.n * .15; return v; };

function bubble(cls, html) { const e = document.createElement('div'); e.className = 'bub ' + cls; e.innerHTML = html; $('#labels').append(e); const b = { e, x: 0, y: 0, z: 0, on: true, html }; bubbles.push(b); return b; }
function setBub(b, html, cls) { if (b.html !== html) b.e.innerHTML = b.html = html; if (cls) b.e.className = 'bub ' + cls; }
function kill(b) { b.e.remove(); bubbles.splice(bubbles.indexOf(b), 1); }

function build() {
  if (world) scene.remove(world); bubbles.slice().forEach(kill); if (flies) flies.forEach(f => scene.remove(f.m));
  world = new T.Group(); scene.add(world); queue = []; cars = []; folk = []; flies = []; ovens = []; tables = []; pads = []; cash = { v: 0, g: new T.Group() }; runner = cashier = null; P.n = 0;
  const th = World.THEMES[S.shop % 4]; scene.background = lin(th.sky); scene.fog = new T.Fog(lin(th.sky), 45, 85); 
  world.add(World.shop(S.shop));
  counter = { n: 0, g: new T.Group() }; add(counter.g, -1.8, 1.2, 0); add(cash.g, 4.6, .1, -.2);
  if (P.g) scene.remove(P.g); P.g = World.animal('wombat', { shirt: '#ffc53d', apron: 1 }); scene.add(P.g); P.bub = bubble('n', ''); wear();
  P.x = -1.8; P.z = -2.6; arrow = World.arrow(); scene.add(arrow);
  addOven(0); for (const id of S.got) place(id); refreshPads();
}
let arrow, hatM;
function wear() { if (hatM) P.g.userData.body.remove(hatM); hatM = World.hat(S.hat); hatM.position.y = 1.56; P.g.userData.body.add(hatM); }
function addOven(i) { const o = { x: OVENS[i], n: i ? 0 : 3, t: 0, g: new T.Group(), b: bubble('n', '') }; add(World.oven(), o.x, 0, -5.9); add(o.g, o.x, 1.02, -4.95); ovens.push(o); }
function place(id) {
  const m = /^(table|oven)(\d)/.exec(id);
  if (m && m[1] === 'oven') addOven(m[2] - 1);
  if (m && m[1] === 'table') { const [x, z] = TABLES[m[2] - 1]; add(World.table(), x, 0, z); const t = { x, z, busy: null, dirty: false, mess: add(World.mess(), x, 0, z) }; t.mess.visible = false; tables.push(t); }
  if (id === 'drive') add(World.windowBar(), -10.4, 0, 2);
  if (id === 'cashier') { cashier = World.animal('koala', { shirt: '#d93a26', apron: 1 }); add(cashier, 2.7, 0, -1.05); }
  if (id === 'runner') { runner = { g: World.animal('quokka', { shirt: '#d93a26', apron: 1 }), n: 0, t: 0 }; add(runner.g, -3.5, 0, -2.4); }
}
function refreshPads() {
  pads.forEach(p => world.remove(p.m));
  pads = UP.filter(u => !has(u.id)).filter((u, i, a) => i < 2 && !(u.id === 'next' && a.length > 1)).map(u => { const m = World.pad(u.label, price(u), u.id); m.position.x = u.at[0]; m.position.z = u.at[1]; world.add(m); return { u, m }; });
}
const solids = () => { const a = [[0, 0, 3.75, .75], [0, -7.2, 13, .4]]; ovens.forEach(o => a.push([o.x, -5.7, 1.3, 1.25])); tables.forEach(t => a.push([t.x, t.z, .8, .8])); if (has('drive')) a.push([-10.4, 2, .7, 1.9]); return a; };
function walk(dx, dz) {
  P.x += dx; P.z += dz; const r = .42;
  for (const [x, z, w, d] of solids()) { const cx = T.MathUtils.clamp(P.x, x - w, x + w), cz = T.MathUtils.clamp(P.z, z - d, z + d), ex = P.x - cx, ez = P.z - cz, l = Math.hypot(ex, ez); if (l < r) { if (l > 1e-4) { P.x = cx + ex / l * r; P.z = cz + ez / l * r; } else P.z = z + (P.z >= z ? 1 : -1) * (d + r); } }
  P.x = T.MathUtils.clamp(P.x, -10, 12.6); P.z = T.MathUtils.clamp(P.z, -6.6, 8.2);
}

/* ---------- customers ---------- */
const waiting = () => folk.filter(f => f.job).length + cars.filter(c => c.job).length;
function nextSkill() { // least recently used skill among those the shop can offer
  const free = tables.some(t => !t.busy && !t.dirty), o = ['add', 'groups', 'money', 'top']; if (free) o.push('share'); if (has('drive') && !cars.some(c => !c.gone && (c.job || c.got))) o.push('pack');
  return o.sort((a, b) => S.rec[a].last - S.rec[b].last || Math.random() - .5)[0];
}
const customer = (x, z) => { const k = Maths.pick(World.CUST), g = World.animal(k, { shirt: Maths.pick(World.SHIRT) }); add(g, x, 0, z); const f = { g, path: [], want: 0, got: 0, wait: 0, job: null, kind: k }; folk.push(f); return f; };
const Q = '?';
function spawn() {
  spawnN++;
  const wantJob = S.tut >= 4 && S.done + waiting() < JOBS_A_DAY && waiting() < 1 && spawnN - lastJob >= 3;
  const sk = wantJob ? nextSkill() : null;
  if (sk === 'share' || sk === 'pack' || (sk && queue.length < 4)) lastJob = spawnN;
  if (sk === 'share') { const t = tables.find(t => !t.busy && !t.dirty); const f = customer(4.3, 13), f2 = customer(5.2, 14); t.busy = [f, f2]; f.job = sk; f.table = f2.table = t; [f, f2].forEach((q, i) => { q.seat = i ? 1 : -1; q.path = [[4.6, 9], [t.x + q.seat * 1.25, t.z]]; }); f.bub = bubble('q', Q); return; }
  if (sk === 'pack') { const c = cars.find(c => !c.gone); if (c) { c.job = sk; setBub(c.bub, Q, 'q'); } else car(sk); return; }
  if (queue.length >= 4) { spawnN--; return; }
  const f = customer(1.6, 14 + queue.length); f.want = Math.min(Maths.R(1, 3 + Math.min(2, S.got.length / 5 | 0)), S.tut < 4 ? 2 : 9); f.job = sk; queue.push(f); f.bub = bubble(sk ? 'q' : '', sk ? Q : '');
}
function car(job) { const c = { g: World.car(Maths.R(0, 5)), z: -26, want: Maths.R(2, 4), got: 0, job, gone: false, bub: bubble(job ? 'q' : '', job ? Q : '') }; add(c.g, -13, 0, c.z); cars.push(c); }
const PIZ = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#d9923f"/><circle cx="12" cy="12" r="8.7" fill="#ffd257"/><circle cx="9" cy="9" r="2.1" fill="#c93422"/><circle cx="15" cy="11" r="2.1" fill="#c93422"/><circle cx="11" cy="16" r="2.1" fill="#c93422"/></svg>';
const COIN = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#f0a91e"/><circle cx="12" cy="12" r="8.4" fill="#ffd257"/><path d="M15 8.5q-3-2-5 0t2 3.500q4 1.400 2 3.600t-5.200 0M12 6v12" fill="none" stroke="#9a6200" stroke-width="2" stroke-linecap="round"/></svg>';
const STAR = o => `<svg viewBox="0 0 24 24"><path d="M12 1.600l3.200 6.700 7.300.9-5.400 5 1.500 7.300L12 17.900l-6.600 3.600 1.500-7.300-5.400-5 7.300-.9z" fill="${o ? '#ffc53d' : '#e4d8c4'}" stroke="${o ? '#d18a00' : '#cbbca3'}" stroke-width="1.300" stroke-linejoin="round"/></svg>`;
const tip$ = () => 2 + S.shop;
function pay(v, from) { cash.v += v; fly(from, [4.6, .3, -.2], World.note); }
function leave(f) { f.path = [[-.6, 3], [-.6, 14]]; f.bye = true; if (f.bub) { kill(f.bub); f.bub = null; } }
function served(f) {
  queue.splice(queue.indexOf(f), 1); S.sold += f.want; pay(f.want * tip$(), pos(f.g)); sound('drop');
  const t = tables.find(t => !t.busy && !t.dirty); if (t && Math.random() < .6) { t.busy = [f]; f.table = t; f.seat = -1; f.path = [[4.4, 2.2], [t.x - 1.25, t.z]]; f.eat = 6; kill(f.bub); f.bub = null; } else leave(f);
}
function toward(o, tx, tz, sp, dt) { const g = o.g || o, dx = tx - g.position.x, dz = tz - g.position.z, l = Math.hypot(dx, dz), s = sp * dt; if (l > .02) { const a = Math.atan2(dx, dz); let d = a - g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); g.rotation.y += d * Math.min(1, dt * 12); } if (l <= s) { g.position.x = tx; g.position.z = tz; return true; } g.position.x += dx / l * s; g.position.z += dz / l * s; return false; }
const turn = (g, a, dt) => { let d = a - g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); g.rotation.y += d * Math.min(1, dt * 10); };

/* ---------- maths jobs ---------- */
const NAMES = { koala: 'Koala', roo: 'Kangaroo', penguin: 'Penguin', frog: 'Tree Frog', platypus: 'Platypus', kooka: 'Kookaburra', quokka: 'Quokka' };
function job(skill, who, finish, args = [], cancel) {
  paused = true; joy = null; $('#joy').hidden = true; $('#tip').hidden = true;
  const lvl = S.rec[skill].lvl;
  Jobs.open(Maths.make(skill, lvl, ...args), { who, say, sound, cancel: cancel && (() => { hush(); paused = false; cancel(); }), done: first => {
    Maths.record(S.rec, skill, first, ++S.n); hush(); if (first) S.stars++; paused = false; finish(first); save(); hud();
  } });
}
function countJob(first, at) { S.done++; if (first) S.first++; pay(8 + S.shop * 4 + (first ? 4 : 0), at); hud(); if (S.done >= JOBS_A_DAY) endT = 1.6; }
let endT = 0;

/* ---------- day end ---------- */
function endDay() {
  paused = true; const e = $('#end'), f = S.first; e.hidden = false; S.log.unshift({ d: new Date().toLocaleDateString('en-CA'), f }); S.log.length = Math.min(S.log.length, 30);
  const day = S.day; S.day++; S.done = 0; S.first = 0; save(); hud(); sound('star');
  const nx = World.HATS.find(h => h[2] > S.stars);
  const draw = () => { e.innerHTML = `<div class="card"><h2>Day ${day} done!</h2><div class="stars">${[0, 1, 2, 3, 4].map(i => STAR(i < f)).join('')}</div><p>${f} of 5 orders right on the first try. ${nx ? `${nx[2] - S.stars} more ${nx[2] - S.stars === 1 ? 'star' : 'stars'} for the ${nx[1].toLowerCase()}.` : 'You have every hat!'}</p><div class="hats">${World.HATS.map(h => `<button data-h="${h[0]}" class="${S.hat === h[0] ? 'on' : ''}" ${S.stars < h[2] ? 'disabled' : ''}>${h[1]}${S.stars < h[2] ? `<br>${h[2]} stars` : ''}</button>`).join('')}</div><button class="big" id="again">Next day</button><p style="margin:16px 0 0">Good time for a break. Your shop is saved.</p></div>`;
    $('#again').onclick = () => { e.hidden = true; paused = false; audio(); };
    e.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { S.hat = b.dataset.h; wear(); save(); sound('tap'); draw(); }); };
  draw();
}

/* ---------- pads ---------- */
function buy(u) {
  const c = price(u), finish = () => { S.money -= c; sound('buy');
    if (u.id === 'next') { S.shop++; S.got = []; build(); tell(`Welcome to ${World.THEMES[S.shop % 4].name}! Pizzas earn more here.`, 5); }
    else { S.got.push(u.id); place(u.id); refreshPads(); tell({ tray: 'You can carry 8 pizzas now.', tray2: 'You can carry 12 pizzas now.', shoes: 'Zoom! You are faster now.', cashier: 'The helper serves people. Orders with a ? still need you.', runner: 'The carrier brings pizzas to the counter.', drive: 'Cars can stop at the window now.' }[u.id] || `Your new ${u.name} is ready!`, 4); }
    save(); hud(); };
  job('left', `Buy the ${u.name}`, finish, [S.money, c, u.name], () => {});
}

/* ---------- tips and arrow ---------- */
let tipT = 0; function tell(t, s = 3) { const e = $('#tip'); e.textContent = t; e.hidden = false; tipT = s; }
const STEPS = [['Get pizzas from the oven', () => [OVENS[0], -3.8]], ['Put them on the counter', () => DROP], ['Stand at the till to serve', () => TILL], ['Pick up your money', () => CASH]];
function target() {
  if (S.tut < 4) return STEPS[S.tut][1]();
  const f = folk.find(f => f.job && f.table && f.sat); if (f) return [f.table.x, f.table.z];
  if (cars.some(c => c.job && c.ready)) return WIN;
  if (queue[0] && queue[0].job && queue[0].ready) return TILL;
  const p = pads.find(p => S.money >= price(p.u)); return p ? p.u.at : null;
}

/* ---------- one step of the shop ---------- */
let mv = 0, act = 0;
function step(dt) {
  clock += dt; act -= dt;
  // player
  const k = input(), l = Math.min(1, Math.hypot(k[0], k[1])); let moving = l > .15;
  if (moving) { P.face = Math.atan2(k[0], k[1]); const s = speed() * dt * Math.max(.45, l) / Math.hypot(k[0], k[1]); walk(k[0] * s, k[1] * s); }
  P.g.position.set(P.x, 0, P.z); turn(P.g, P.face, dt); World.stepAnim(P.g, dt, moving);
  const hold = P.g.userData.hold; stack(hold, P.n); hold.rotation.x = T.MathUtils.lerp(hold.rotation.x, moving ? -.1 : 0, dt * 8);
  P.bub.on = P.n > 0; setBub(P.bub, '' + P.n); P.bub.x = P.x; P.bub.y = 2.3 + (P.n > 6 ? .3 : 0); P.bub.z = P.z;
  // ovens
  for (const o of ovens) { if (o.n < 8) { o.t += dt; if (o.t > 2.1) { o.t = 0; o.n++; } } stack(o.g, o.n, 2); o.b.on = o.n > 0; setBub(o.b, '' + o.n); o.b.x = o.x; o.b.y = 2.1; o.b.z = -4.6; if (act <= 0 && o.n && P.n < cap() && near([o.x, -3.8], 0, 1.35)) { act = .11; o.n--; fly([o.x, 1.4, -4.9], handTop()); P.n++; sound('pick'); if (S.tut === 0 && P.n >= 3) S.tut = 1; } }
  // counter
  if (act <= 0 && P.n && counter.n < COUNTER_MAX && near(DROP, 0, 1.25)) { act = .11; P.n--; counter.n++; fly(handTop(), [-1.8, 1.5, 0]); sound('drop'); if (S.tut === 1 && !P.n) S.tut = 2; }
  stack(counter.g, counter.n, 3);
  // queue
  tQ -= dt; if (tQ <= 0) { tQ = 2.6; spawn(); }
  queue.forEach((f, i) => { f.ready = toward(f, 1.6, 1.5 + i * 1.45, 3.6, dt) && i === 0; if (f.ready) turn(f.g, Math.PI, dt); });
  const f0 = queue[0], here = near(TILL, 0, 1.05);
  if (f0 && f0.ready) {
    if (f0.job) { if (here && endT <= 0) job(f0.job, NAMES[f0.kind] + ' says', first => { queue.shift(); stack(f0.g.userData.hold, 5); countJob(first, pos(f0.g)); leave(f0); }); }
    else if (here || cashier) { f0.wait -= dt; if (counter.n && f0.wait <= 0) { f0.wait = .22; counter.n--; f0.got++; fly([-1.8, 1.5, 0], pos(f0.g.userData.hold)); if (f0.got >= f0.want) { if (S.tut === 2) S.tut = 3; served(f0); } } else if (!counter.n && here && S.tut >= 4 && tipT <= 0) tell('The counter is empty. Get more pizzas!', 2); }
  }
  // everyone who walks
  for (const f of folk.slice()) {
    const w = f.path.length; if (w && toward(f, f.path[0][0], f.path[0][1], 3.6, dt)) { f.path.shift(); if (!f.path.length) { if (f.bye) { world.remove(f.g); folk.splice(folk.indexOf(f), 1); continue; } if (f.table) f.sat = true; } }
    const mvg = w > 0 || (queue.includes(f) && !f.ready && Math.abs(f.g.position.z - 1.5 - queue.indexOf(f) * 1.45) > .05);
    World.stepAnim(f.g, dt, mvg); if (f.got) stack(f.g.userData.hold, f.sat ? 0 : f.got);
    if (f.sat) { turn(f.g, -f.seat * Math.PI / 2, dt); f.g.position.y = .2; if (f.eat > 0 && (f.eat -= dt) <= 0) { f.g.position.y = 0; f.sat = false; f.table.busy = null; f.table.dirty = true; f.got = 0; stack(f.g.userData.hold, 0); f.table = null; leave2(f); } }
    if (f.bub) { f.bub.x = f.g.position.x + (f.table && f.sat ? -f.seat * 1.25 : 0); f.bub.z = f.g.position.z; f.bub.y = 2.45; if (!f.job) setBub(f.bub, PIZ + (f.want - f.got)); f.bub.on = f.table ? !!f.sat : f.g.position.z < 8; }
  }
  // tables
  for (const t of tables) {
    t.mess.visible = t.dirty; const f = t.busy && t.busy[0];
    if (t.dirty && near([t.x, t.z], 0, 2)) { t.dirty = false; sound('clean'); pay(1 + S.shop, [t.x, 1, t.z]); }
    if (f && f.job && t.busy.every(q => q.sat) && near([t.x, t.z], 0, 2.1) && !paused && endT <= 0) { const b = t.busy; job('share', NAMES[f.kind] + ' and ' + NAMES[b[1].kind] + ' say', first => { countJob(first, [t.x, 1, t.z]); f.job = null; kill(f.bub); f.bub = null; b.forEach((q, i) => { q.eat = 3 + i * .01; q.got = 1; }); }); }
  }
  // cars
  if (has('drive')) { tCar -= dt; if (tCar <= 0) { tCar = 16; if (!cars.some(c => !c.gone)) car(null); } }
  for (const c of cars.slice()) {
    const goal = c.gone ? 40 : 2; c.z = c.z + Math.min(Math.abs(goal - c.z), 9 * dt * Math.min(1, .25 + Math.abs(goal - c.z) / 4)); c.g.position.z = c.z; c.ready = !c.gone && Math.abs(c.z - 2) < .05;
    if (c.bub) { c.bub.x = -12.4; c.bub.y = 2.6; c.bub.z = c.z; c.bub.on = c.ready; if (!c.job) setBub(c.bub, PIZ + (c.want - c.got)); }
    if (c.ready && !paused && near(WIN, 0, 1.4)) {
      const go = () => { c.gone = true; kill(c.bub); c.bub = null; };
      if (c.job) { if (endT <= 0) job('pack', 'The driver says', first => { countJob(first, [-10.4, 1.4, 2]); go(); }); }
      else if (P.n && act <= 0) { act = .16; P.n--; c.got++; fly(handTop(), [-13, 1.2, 2]); sound('drop'); if (c.got >= c.want) { S.sold += c.want; const v = c.want * (tip$() + 1); S.money += v; hud(); sound('cash'); tell(`The driver paid you $${v}.`, 2.5); go(); } }
    }
    if (c.z > 38) { world.remove(c.g); cars.splice(cars.indexOf(c), 1); }
  }
  // helpers
  if (cashier) { World.stepAnim(cashier, dt, false); turn(cashier, 0, dt); }
  if (runner) { const r = runner; r.t -= dt; const o = ovens.slice().sort((a, b) => b.n - a.n)[0]; let m = false;
    if (r.to === undefined) r.to = o; if (r.to) { m = !toward(r, r.to.x + .8, -3.7, 3.4, dt); if (!m && r.t <= 0) { if (r.to.n && r.n < 4) { r.to.n--; r.n++; r.t = .2; } else if (r.n) r.to = null; else r.to = o; } }
    else { m = !toward(r, -2.9, -1.35, 3.4, dt); if (!m && r.t <= 0) { if (r.n && counter.n < COUNTER_MAX) { r.n--; counter.n++; r.t = .2; } else if (!r.n) r.to = o; } }
    World.stepAnim(r.g, dt, m); stack(r.g.userData.hold, r.n); }
  // money on the floor
  stack(cash.g, Math.min(24, Math.ceil(cash.v / 2)), 2, World.note, .09, .72);
  if (cash.v && near(CASH, 0, 1.5)) { const v = cash.v; cash.v = 0; S.money += v; for (let i = 0; i < Math.min(6, v); i++) fly([4.6, .3 + i * .1, -.2], [P.x, 1.6, P.z], World.note); sound('cash'); if (S.tut === 3) { S.tut = 4; tell('Great work! Save up to grow your shop.', 4); } hud(); save(); }
  // pads
  const p = pads.find(p => near(p.u.at, 0, .95)); if (!p) { P.padOff = null; P.padT = 0; } else if (P.padOff !== p.u.id && !moving && !paused) { P.padT += dt; if (P.padT > .45) { P.padOff = p.u.id; P.padT = 0; const c = price(p.u); if (S.money >= c) buy(p.u); else tell(`This costs $${c}. You have $${S.money}. Keep saving!`, 3); } }
  if (endT > 0 && (endT -= dt) <= 0) endDay();
  if (S.tut < 4 && tipT <= 0) tell(STEPS[S.tut][0], .3);
  if (tipT > 0 && (tipT -= dt) <= 0) $('#tip').hidden = true;
}
function leave2(f) { f.path = [[4.6, 8.5], [4.6, 14]]; f.bye = true; }

/* ---------- frame ---------- */
const look = new T.Vector3(-1, 0, 0), vv = new T.Vector3();
function view(dt) {
  const wide = W / H, back = wide > 1.15 ? 1 : Math.min(1.55, 1.15 / wide), menu = !$('#start').hidden;
  const tx = menu ? .7 : T.MathUtils.clamp(P.x, -7, 8.5), tz = menu ? .5 : P.z * .8 + .3; look.x += (tx - look.x) * Math.min(1, dt * 5); look.z += (tz - look.z) * Math.min(1, dt * 5);
  if (menu) { const b = Math.max(1, 1.25 / wide); cam.position.set(.7, 4.6 * b, 5 + 13 * b); cam.lookAt(.7, 2.1, 2); lineup.children.forEach(a => World.stepAnim(a, dt, false)); }
  else { cam.position.set(look.x, 19 * back, look.z + 15.5 * back); cam.lookAt(look.x, .4, look.z); }
  for (let i = flies.length; i--;) { const f = flies[i]; f.t += dt / .24; if (f.t >= 1) { scene.remove(f.m); flies.splice(i, 1); continue; } const t = f.t; f.m.position.set(f.a[0] + (f.b[0] - f.a[0]) * t, f.a[1] + (f.b[1] - f.a[1]) * t + Math.sin(t * Math.PI) * 1.1, f.a[2] + (f.b[2] - f.a[2]) * t); }
  const g = target(); arrow.visible = !!g && !menu; if (g) { arrow.position.set(g[0], (S.tut >= 4 && g !== TILL && !pads.some(p => p.u.at === g) ? 3.1 : g === TILL ? 2.1 : 1.6) + Math.sin(clock * 5) * .22, g[1]); arrow.rotation.y = clock * 2; }
  cam.updateMatrixWorld();
  for (const b of bubbles) { const on = b.on && !menu; if (on) { vv.set(b.x, b.y, b.z).project(cam); b.e.style.transform = `translate(${((vv.x + 1) * W / 2).toFixed(1)}px,${((1 - vv.y) * H / 2).toFixed(1)}px) translate(-50%,-50%)`; } const d = on ? '' : 'none'; if (b.e.style.display !== d) b.e.style.display = d; }
  ren.render(scene, cam);
}
let last = 0;
function frame(t) { requestAnimationFrame(frame); const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; if (!paused && !document.hidden) step(dt); view(dt); }

/* ---------- controls ---------- */
let joy = null; const keys = {};
canvas.addEventListener('pointerdown', e => { if (joy || paused) return; audio(); joy = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }; try { canvas.setPointerCapture(e.pointerId); } catch (_) {} const j = $('#joy'); j.style.left = joy.x + 'px'; j.style.top = joy.y + 'px'; j.firstElementChild.style.transform = ''; j.hidden = false; });
canvas.addEventListener('pointermove', e => { if (!joy || e.pointerId !== joy.id) return; const dx = e.clientX - joy.x, dy = e.clientY - joy.y, l = Math.hypot(dx, dy), m = Math.max(1, l / 52); joy.dx = dx / m / 52; joy.dy = dy / m / 52; $('#joy b').style.transform = `translate(${dx / m}px,${dy / m}px)`; });
const up = e => { if (joy && e.pointerId === joy.id) { joy = null; $('#joy').hidden = true; } }; for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(n, up);
const MAP = { ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r' };
addEventListener('keydown', e => { if (MAP[e.code] && !paused) { keys[MAP[e.code]] = 1; e.preventDefault(); } }); addEventListener('keyup', e => { if (MAP[e.code]) keys[MAP[e.code]] = 0; }); addEventListener('blur', () => { for (const k in keys) keys[k] = 0; });
const input = () => joy ? [joy.dx, joy.dy] : [(keys.r || 0) - (keys.l || 0), (keys.d || 0) - (keys.u || 0)];
for (const n of ['gesturestart', 'contextmenu', 'dblclick']) document.addEventListener(n, e => e.preventDefault());

/* ---------- hud, start, grown-ups ---------- */
function hud() {
  $('#cash').innerHTML = COIN + '$' + S.money; $('#star').innerHTML = STAR(1) + S.stars;
  $('#day').innerHTML = `<span>Day ${S.day}</span>` + Array.from({ length: JOBS_A_DAY }, (_, i) => `<i class="${i < S.done ? 'on' : ''}"></i>`).join('');
  $('#snd').innerHTML = S.sound ? Jobs.ear : '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l6 5V4L7 9z" fill="#2f1a14"/><path d="M16 9l6 6M22 9l-6 6" stroke="#d93a26" stroke-width="2.600" stroke-linecap="round"/></svg>';
  $('#gear').innerHTML = '<svg viewBox="0 0 24 24" fill="#2f1a14"><circle cx="8" cy="7" r="4"/><path d="M1 21q0-8 7-8t7 8z"/><circle cx="18" cy="11" r="3"/><path d="M16 21q0-4-1.500-6 8-2 8.500 6z"/></svg>';
}
$('#snd').onclick = () => { S.sound = !S.sound; if (!S.sound) hush(); audio(); save(); hud(); };
let hT; $('#gear').addEventListener('pointerdown', () => { if (paused) return; $('#gear').classList.add('hold'); hT = setTimeout(parent, 1200); });
for (const n of ['pointerup', 'pointerleave', 'pointercancel']) $('#gear').addEventListener(n, () => { if ($('#gear').classList.contains('hold')) { clearTimeout(hT); $('#gear').classList.remove('hold'); if (!paused) tell('Grown-ups: press and hold', 1.5); } });
function parent() {
  if (paused) return; paused = true; $('#gear').classList.remove('hold'); const e = $('#parent'); e.hidden = false; let sure = false;
  const draw = () => {
    e.innerHTML = `<div class="card"><div class="row"><h2>For grown-ups</h2><button class="big" id="pc">Back to the shop</button></div>
    <p>Each shop day has ${JOBS_A_DAY} maths orders. A skill gets harder after three or more right in a row on the first try, and easier again if the new level is too hard. You can set a level yourself here.</p>
    <table><thead><tr><th>Maths</th><th>First try</th><th>Level now</th></tr></thead><tbody>${Object.entries(Maths.SKILLS).map(([k, s]) => { const r = S.rec[k]; return `<tr><td>${s.name}</td><td>${r.seen ? `${r.first} of ${r.seen}` : 'Not yet'}</td><td><select data-k="${k}" aria-label="${s.name} level">${s.levels.map((n, i) => `<option value="${i + 1}" ${r.lvl === i + 1 ? 'selected' : ''}>${i + 1}. ${n}</option>`).join('')}</select></td></tr>`; }).join('')}</tbody></table>
    <p>${S.log.length ? 'Last days, right on the first try: ' + S.log.slice(0, 7).map(l => `${l.f}/5`).join(', ') + '.' : 'Finished days will show here.'} Pizzas sold: ${S.sold}.</p>
    <div class="row"><button class="quiet" id="pv">Read orders aloud: ${S.voice ? 'on' : 'off'}</button><button class="quiet" id="pr">${sure ? 'Tap again to erase everything' : 'Start over'}</button></div></div>`;
    $('#pc').onclick = () => { e.hidden = true; paused = false; save(); };
    $('#pv').onclick = () => { S.voice = !S.voice; draw(); };
    $('#pr').onclick = () => { if (!sure) { sure = true; draw(); return; } try { localStorage.removeItem(KEY); } catch (_) {} Object.assign(S, { money: 0, stars: 0, day: 1, done: 0, first: 0, got: [], shop: 0, hat: 'chef', rec: Maths.fresh(), sold: 0, tut: 0, log: [], n: 0 }); build(); hud(); save(); e.hidden = true; paused = false; };
    e.querySelectorAll('select').forEach(s => s.onchange = () => { Object.assign(S.rec[s.dataset.k], { lvl: +s.value, run: 0, miss: 0, fresh: 0 }); save(); });
  }; draw();
}
$('#start').onclick = () => { audio(); $('#start').hidden = true; scene.remove(lineup); P.g.visible = true; look.set(P.x, 0, 0); pads.forEach(p => p.m.visible = true); $('#hud').hidden = false; paused = false; if (S.done >= JOBS_A_DAY) endT = .5; };
addEventListener('pagehide', save); document.addEventListener('visibilitychange', () => { if (document.hidden) { save(); hush(); } });

const lineup = new T.Group();
function poster() { // the crew waits outside the counter on the start screen
  ['roo', 'penguin', 'koala', 'wombat', 'frog', 'platypus', 'quokka'].forEach((k, i) => { const me = k === 'wombat', a = World.animal(k, { shirt: me ? '#ffc53d' : World.SHIRT[i % 6], apron: me ? 1 : 0 }), d = Math.abs(i - 3); a.position.set(.7 + (i - 3) * 1.55, 0, 4.4 - d * .5); a.rotation.y = -(i - 3) * .12; stack(a.userData.hold, me ? 2 : 0); if (me) { const h = World.hat(S.hat); h.position.y = 1.56; a.userData.body.add(h); a.scale.setScalar(1.15); } lineup.add(a); });
  scene.add(lineup); P.g.visible = false; pads.forEach(p => p.m.visible = false);
}
const boot = () => { build(); hud(); poster(); if (new URLSearchParams(location.search).has('test')) window.G = { S, P, step, job, buy, build, hud, place, refreshPads, UP, get paused() { return paused; }, set paused(v) { paused = v; }, get folk() { return folk; }, get queue() { return queue; }, get cars() { return cars; }, get tables() { return tables; }, get counter() { return counter; }, get cash() { return cash; }, get pads() { return pads; }, get ovens() { return ovens; }, target, keys, price, spawn, ren, endDay, parent }; requestAnimationFrame(frame); };
Promise.race([document.fonts ? Promise.all([document.fonts.load('90px "Lilita One"'), document.fonts.load('700 30px Andika')]).catch(() => {}) : 0, new Promise(r => setTimeout(r, 1500))]).then(boot);
}
