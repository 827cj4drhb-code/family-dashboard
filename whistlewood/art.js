/* People, hats, trees, backdrops and the picture cache. */
const Art = (() => {
  const INK = Creatures.INK, SPEAK = `<svg viewBox="0 0 24 24" fill="none" stroke="${INK}" stroke-width="2.400" stroke-linecap="round"><path d="M3 9v6h4l6 5V4L7 9z" fill="${INK}"/><path d="M16.500 8.500q3 3.500 0 7M19.500 5.500q5.500 6.500 0 13"/></svg>`;
  const THEME = [
    { ground: '#b7d36c', dark: '#9fc058', lite: '#cbe184', path: '#f0dfa6', edge: '#c9b673', leaf: ['#5d9f4c', '#79b557', '#93c765'], bark: '#b98d63', water: '#5cc0d8', sky: ['#8fd8e8', '#fdf0c4'], hills: ['#a9d79a', '#86c071', '#64a557'], flower: ['#ffffff', '#ffcf4d', '#ff8fa3'], grass: '#86ad45' },
    { ground: '#84c9a1', dark: '#6ab58d', lite: '#9fdcb5', path: '#e3d8ae', edge: '#b3a878', leaf: ['#237f74', '#35988a', '#58b39d'], bark: '#d8cbb4', water: '#3fa9cf', sky: ['#7cc9d6', '#dff6e4'], hills: ['#8fd3c0', '#5fb5a2', '#37917f'], flower: ['#ffffff', '#c9a8f5', '#ffe58a'], grass: '#3f9a78' },
    { ground: '#e59d5f', dark: '#d3864a', lite: '#f2b578', path: '#f9dba4', edge: '#cf9a5c', leaf: ['#7d9a4a', '#98b05a', '#b4c573'], bark: '#f2e6d4', water: '#57b9c9', sky: ['#ff9d6e', '#ffe2a6'], hills: ['#e88a5a', '#cf6340', '#a9442f'], flower: ['#fff1c9', '#f0568a', '#ffdf5e'], grass: '#c9a54a' },
    { ground: '#3f4488', dark: '#343874', lite: '#4f559c', path: '#7d78bd', edge: '#565299', leaf: ['#1f6a80', '#2f8a93', '#4b4a9e'], bark: '#6b5c8f', water: '#2fb7c4', sky: ['#1c1f55', '#6a4f9c'], hills: ['#4a4a93', '#373a7d', '#272a63'], flower: ['#9ffbe2', '#ffe58a', '#f6b8f0'], grass: '#3b7f96' },
    { ground: '#f6dfa4', dark: '#eccd86', lite: '#fdeec4', path: '#fff8e2', edge: '#dcb96f', leaf: ['#2f9e6b', '#4db673', '#86cf7a'], bark: '#b07a4c', water: '#27b5cf', sky: ['#5ecbe8', '#fff0cf'], hills: ['#8fdcea', '#4cc0da', '#24a3c6'], flower: ['#ff8a7a', '#ffffff', '#a78bf0'], grass: '#7fb56a' },
    { ground: '#dbe8f6', dark: '#c1d5ec', lite: '#f4f9ff', path: '#f0e4d4', edge: '#b3a3ae', leaf: ['#2c6e6a', '#3e8a7c', '#eef7ff'], bark: '#7d5a4a', water: '#7cc4ea', sky: ['#7b8fe0', '#ffd9dc'], hills: ['#b9c6ee', '#94a6df', '#7186c9'], flower: ['#e0507a', '#ffb347', '#ffffff'], grass: '#8fb0cc' },
  ];
  const rng = s => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const mk = (w, h, k, fn) => { const c = document.createElement('canvas'); c.width = w * k; c.height = h * k; const x = c.getContext('2d'); x.scale(k, k); fn(x); return c; };
  const cache = {}, keep = (key, fn) => cache[key] || (cache[key] = fn());

  /* hats sit at each creature's head: x, y, width */
  const HEAD = { echidaisy: [126, 104, 50], drizzlewig: [100, 30, 74], whiffle: [100, 54, 76], buttonbug: [152, 106, 50], brollyfrog: [126, 58, 48], kitelet: [100, 52, 62], scrollop: [156, 118, 50], mopfish: [112, 50, 60], pelikettle: [124, 30, 52], swishstalk: [120, 6, 40], skinkle: [138, 86, 66], thumperoo: [110, 38, 54], tumbletuft: [100, 58, 76], thorndew: [150, 78, 56], galahoo: [104, 44, 70], lampwing: [100, 47, 58], capkin: [100, 21, 84], starquoll: [136, 68, 58], twigmouth: [102, 50, 62], lyralong: [158, 54, 40], crabapple: [84, 84, 54], pufferoon: [112, 50, 66], octopatch: [100, 28, 74], turretle: [164, 112, 42], lullawhale: [158, 84, 44], woolimbus: [146, 62, 50], scarfin: [100, 37, 68], marshmallama: [140, 28, 40], pinecub: [100, 38, 64], auradrake: [126, 36, 46] };
  const HATS = {
    party: { name: 'Party hat', d: k => { k.f('M-30 4L0 -66L30 4Q0 14 -30 4z', '#ef6a4e', { in: () => { k.n(k.el(-8, -12, 6), '#ffe58a'); k.n(k.el(10, -24, 6), '#9fe3f2'); k.n(k.el(8, 0, 5), '#fff'); } }); k.f(k.el(0, -66, 9), '#ffe58a', { k: .3 }); } },
    beanie: { name: 'Woolly beanie', d: k => { k.f('M-36 2Q-36 -48 0 -48Q36 -48 36 2z', '#3b9fb5', { in: () => k.l('M-20 -40V0M0 -50V0M20 -40V0', '#2a7c90', 4) }); k.f('M-41 0Q0 14 41 0V-14Q0 -2 -41 -14z', '#ffe2a6', { k: .5 }); k.f(k.el(0, -54, 11), '#ffe2a6', { k: .4 }); } },
    bow: { name: 'Big bow', d: k => { k.f('M0 -10Q-44 -44 -46 -10Q-44 24 0 -6z', '#f0568a', { k: .6 }); k.f('M0 -10Q44 -44 46 -10Q44 24 0 -6z', '#f0568a', { k: .6 }); k.f(k.el(0, -8, 10, 12), '#ff9dbd', { k: .4 }); } },
    bush: { name: 'Bush hat', d: k => { k.f('M-58 -2Q-50 -18 0 -10Q50 -18 58 -2Q30 16 0 12Q-30 16 -58 -2z', '#a06a3c', { k: .5 }); k.f('M-31 -8Q-34 -50 -12 -44Q0 -36 12 -44Q34 -50 31 -8Q0 4 -31 -8z', '#b57b48', { k: .8 }); k.l('M-31 -12Q0 0 31 -12', '#5e3a1d', 7); } },
    crown: { name: 'Gold crown', d: k => k.f('M-36 4L-42 -40L-20 -20L0 -50L20 -20L42 -40L36 4Q0 16 -36 4z', '#ffcf4d', { in: () => { k.n(k.el(0, -6, 7), '#ef4a5e'); k.n(k.el(-22, -6, 5), '#4aa9e0'); k.n(k.el(22, -6, 5), '#4aa9e0'); } }) },
    top: { name: 'Top hat', d: k => { k.f('M-30 0L-34 -62Q0 -70 34 -62L30 0z', '#4a3f6b'); k.l('M-31 -10Q0 0 31 -10', '#ef6a4e', 10); k.f('M-52 0Q0 -12 52 0Q0 20 -52 0z', '#4a3f6b', { k: .5 }); } },
    prop: { name: 'Spinner cap', d: k => { k.f('M-36 2Q-34 -40 0 -40Q34 -40 36 2Q0 14 -36 2z', '#ffcf4d', { in: () => { k.n('M-14 -50H14L10 12H-10z', '#ef6a4e'); } }); k.l('M0 -40V-54', INK, 5); k.f(k.el(-18, -56, 18, 6), '#4aa9e0', { w: 4, k: .3 }); k.f(k.el(18, -56, 18, 6), '#57b58a', { w: 4, k: .3 }); } },
    star: { name: 'Star gazer hat', d: k => { k.f('M-44 4Q-16 -14 -8 -62Q12 -74 30 -56Q12 -54 18 -30Q24 -8 44 4Q0 20 -44 4z', '#5b4fb0', { in: () => { for (const [x, y] of [[-10, -18], [12, -6], [4, -44]]) k.n(k.petal(x, y + 7, -90, 16, 5) + k.petal(x - 7, y, 0, 16, 5), '#ffe58a'); } }); } },
  };
  const drawHat = (x, id, hx, hy, w) => Creatures.use(x, k => { x.save(); x.translate(hx, hy + 5); const s = w / 78; x.scale(s, s); HATS[id].d(k); x.restore(); });
  const hatPic = id => keep('hat' + id, () => mk(140, 110, 2, x => drawHat(x, id, 70, 82, 84)));

  // Pictures of creatures, 240 by 280 with feet at y = 260
  const sprite = (id, shut, hat, bloom) => keep([id, shut ? 1 : 0, hat, bloom ? 1 : 0].join(), () => mk(240, 280, 1.8, x => { x.translate(20, 70); Creatures.draw(x, id, shut); if (bloom) Creatures.wreath(x); if (hat) drawHat(x, hat, ...HEAD[id]); }));
  const shadowPic = id => keep('sh' + id, () => mk(240, 280, 1, x => { x.drawImage(sprite(id), 0, 0, 240, 280); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#4c6f69'; x.fillRect(0, 0, 240, 280); }));
  function portrait(id, size, o = {}) { const c = document.createElement('canvas'), k = 2; c.width = c.height = size * k; c.style.width = c.style.height = size + 'px'; const x = c.getContext('2d'), s = size * k / 250; x.drawImage(o.dark ? shadowPic(id) : sprite(id, 0, o.hat, o.bloom), 5 * s, (o.hat ? -22 : -30) * s, 240 * s, 280 * s); return c; }

  /* people: 120 by 170, feet at y = 160 */
  const LOOKS = [
    { skin: '#8d5a3b', hair: '#2b1b18', coat: '#f0b429', hat: '#f6e3b4', band: '#ef6a4e', boot: '#2f6f9e', len: 0 }, { skin: '#f2c9a1', hair: '#c9692f', coat: '#3a9d8f', hat: '#f6e3b4', band: '#8c76dd', boot: '#a8482f', len: 1 },
    { skin: '#c98d5e', hair: '#3a2420', coat: '#e2574c', hat: '#e9d09a', band: '#2f8f7d', boot: '#4a3f6b', len: 1 }, { skin: '#e5b088', hair: '#4a3020', coat: '#4a7fd0', hat: '#f6e3b4', band: '#f0b429', boot: '#7a4a2b', len: 0 },
  ];
  const FOLK = {
    marnie: { name: 'Marnie', skin: '#f0c49c', hair: '#8d8f9c', coat: '#7cae45', hat: '#d9a550', band: '#e2574c', boot: '#5b3b26', len: 1 }, fin: { name: 'Finn', skin: '#a9714a', hair: '#efe9df', coat: '#2f7fb5', hat: '#f4f4ee', band: '#2a3f66', boot: '#e0a83a', len: 0, beard: 1 },
    jaz: { name: 'Jaz', skin: '#7a4a30', hair: '#241611', coat: '#e0662f', hat: '#8f3f2a', band: '#ffdf5e', boot: '#3f3a3a', len: 2 }, opal: { name: 'Nan Opal', skin: '#c48a62', hair: '#f2f0fa', coat: '#8c5fc0', hat: '#4b3f8f', band: '#9ffbe2', boot: '#31305f', len: 1 },
    coral: { name: 'Coral', skin: '#a9714a', hair: '#2b1b18', coat: '#ef6a5a', hat: '#fff3d6', band: '#27b5cf', boot: '#2f6f9e', len: 2 }, wren: { name: 'Wren', skin: '#f0c9a6', hair: '#b5532f', coat: '#4a6fc0', hat: '#e0507a', band: '#fff', boot: '#5b3b26', len: 1 }, kai: { name: 'Kai', skin: '#c98d5e', hair: '#2b1b18', coat: '#57b58a', hat: 0, boot: '#f0b429', len: 0 }, pia: { name: 'Pia', skin: '#f6d7bb', hair: '#3a2420', coat: '#f0b429', hat: 0, boot: '#8c5fc0', len: 2 },
    tilly: { name: 'Tilly', skin: '#f2cfae', hair: '#e0a83a', coat: '#f0778f', hat: 0, boot: '#4a7fd0', len: 2 }, omar: { name: 'Omar', skin: '#b87c52', hair: '#2b1b18', coat: '#f0c13c', hat: 0, boot: '#2f8f7d', len: 0 },
    bea: { name: 'Bea', skin: '#8d5a3b', hair: '#3a2420', coat: '#57b58a', hat: 0, boot: '#8f3f2a', len: 2 }, lou: { name: 'Lou', skin: '#eec39c', hair: '#4a3020', coat: '#5b7fd6', hat: 0, boot: '#4a3f6b', len: 0 },
  };
  function person(x, p, dir, step) {
    Creatures.use(x, k => {
      const s = [0, 1, 0, -1][step], { f, n, l, el, eye } = k;
      if (dir === 2) { f(`M${48 + s * 9} 128h17v24q8 2 8 9h-25z`, p.boot, { w: 5, k: .5 }); f(`M${54 - s * 9} 128h17v24q8 2 8 9h-25z`, p.boot, { w: 5, k: .5 }); }
      else { f(`M38 128h19v${27 - Math.max(0, s) * 9}q0 7 -7 7h-9q-6 0 -5 -7z`, p.boot, { w: 5, k: .5 }); f(`M63 128h19v${27 - Math.max(0, -s) * 9}q2 7 -4 7h-9q-7 0 -6 -7z`, p.boot, { w: 5, k: .5 }); }
      if (p.len === 2 && dir !== 1) { f(el(24, 78, 11, 15), p.hair, { w: 5, k: .5 }); if (dir === 0) f(el(96, 78, 11, 15), p.hair, { w: 5, k: .5 }); }
      if (dir !== 1 && p.len === 1) f('M26 50Q20 92 34 98H86Q100 92 94 50z', p.hair, { w: 5, k: .5 });
      if (dir === 2) f(`M44 96q${-14 - s * 6} 10 ${-12 - s * 9} 28`, p.coat, { w: 15, k: 0 });
      f('M40 86Q60 80 80 86L90 138Q60 150 30 138z', p.coat, { w: 6 });
      if (dir !== 2) { l('M44 88L78 138', '#7a4a2b', 6); f('M70 126h20v18h-20z', '#a06a3c', { w: 4, k: .4 }); for (const q of [-1, 1]) { const ax = 60 + q * 25, ay = 118 + (q * s > 0 ? -5 : 3); f(`M${60 + q * 18} 92Q${ax + q * 9} 98 ${ax + q * 6} ${ay}L${ax - q * 4} ${ay}z`, p.coat, { w: 5, k: .4 }); f(el(ax + q * 1, ay + 3, 7), p.skin, { w: 4, k: .3 }); } }
      else { l('M50 88L76 138', '#7a4a2b', 6); f('M30 118h20v20h-20z', '#a06a3c', { w: 4, k: .4 }); f(`M52 94Q${58 + s * 12} 100 ${60 + s * 14} 120L${49 + s * 14} 122Q48 106 52 94z`, p.coat, { w: 5, k: .4 }); f(el(55 + s * 14, 124, 7), p.skin, { w: 4, k: .3 }); }
      f(el(60, 58, 35, 33), dir === 1 ? p.hair : p.skin, { w: 6 });
      if (dir === 0) { f('M25 56Q26 22 60 22Q94 22 95 56Q86 40 66 40Q40 42 25 56z', p.hair, { w: 0, k: 0 }); eye(47, 62, 6.5); eye(73, 62, 6.5); l('M53 76q7 6 14 0', INK, 3.5); x.globalAlpha = .45; n(el(37, 72, 6, 4), '#f0665a'); n(el(83, 72, 6, 4), '#f0665a'); x.globalAlpha = 1; if (p.beard) f('M32 72Q60 84 88 72Q84 102 60 104Q36 102 32 72z', p.hair, { w: 4, k: .5 }); }
      if (dir === 2) { f('M30 74Q18 24 60 22Q90 22 94 46Q70 42 58 56Q54 78 40 88z', p.hair, { w: 0, k: 0 }); eye(80, 62, 6.5); l('M80 76q6 3 10 -2', INK, 3.5); x.globalAlpha = .45; n(el(69, 73, 6, 4), '#f0665a'); x.globalAlpha = 1; if (p.beard) f('M50 76Q76 82 94 70Q90 100 66 102Q50 98 50 76z', p.hair, { w: 4, k: .5 }); }
      if (p.hat) { f('M4 42Q14 26 60 30Q106 26 116 42Q100 56 60 50Q20 56 4 42z', p.hat, { w: 6, k: .5 }); f('M32 36Q32 4 60 4Q88 4 88 36Q60 46 32 36z', p.hat, { w: 6, k: .7 }); l('M34 33Q60 44 86 33', p.band, 7); f(k.petal(84, 32, -50, 26, 9), '#5cae58', { w: 4, k: .4 }); }
      else f(`M24 50Q22 16 60 16Q98 16 96 50Q${dir === 1 ? '60 60' : '72 30'} 24 50z`, p.hair, { w: 6, k: .7 });
    });
  }
  const body = (key, p, dir, step) => keep(['p', key, dir, step].join(), () => mk(140, 190, 2, x => { x.translate(10, 14); person(x, p, dir, step); }));
  function face(key, p, size) { const c = document.createElement('canvas'); c.width = c.height = size * 2; c.style.width = c.style.height = size + 'px'; const s = size * 2 / 140; c.getContext('2d').drawImage(body(key, p, 0, 0), 0, -2 * s, 140 * s, 190 * s); return c; }

  /* trees and bushes: 220 by 280, trunk at (110, 262) */
  const blobs = (x, list, cols, glow) => { for (const [i, [bx, by, r]] of list.entries()) { const c = cols[i % cols.length]; x.fillStyle = c; x.beginPath(); for (let a = 0; a <= 12; a++) { const t = a / 12 * 6.283, q = r * (1 + .08 * Math.sin(a * 5 + i * 2)); x.lineTo(bx + Math.cos(t) * q, by + Math.sin(t) * q * .86); } x.closePath(); x.lineJoin = 'round'; x.strokeStyle = c; x.lineWidth = 8; x.stroke(); x.fill(); x.save(); x.clip(); x.fillStyle = 'rgba(30,20,80,.16)'; x.beginPath(); x.ellipse(bx + r * .3, by + r * .62, r * 1.15, r * .6, 0, 0, 7); x.fill(); x.fillStyle = glow ? 'rgba(160,255,230,.22)' : 'rgba(255,255,210,.3)'; x.beginPath(); x.ellipse(bx - r * .3, by - r * .44, r * .5, r * .26, -.5, 0, 7); x.fill(); x.restore(); } };
  const tree = (a, v) => keep(`t${a}${v}`, () => mk(220, 280, 1.6, x => {
    const T = THEME[a], L2 = T.leaf, r = rng(a * 9 + v * 77 + 3); x.lineCap = 'round'; x.lineJoin = 'round';
    const trunk = (d, w) => { x.strokeStyle = T.bark; x.lineWidth = w; x.stroke(new Path2D(d)); x.save(); x.translate(w * .22, 0); x.strokeStyle = 'rgba(50,20,70,.18)'; x.lineWidth = w * .5; x.stroke(new Path2D(d)); x.restore(); };
    if (a === 4) return Creatures.use(x, k => { // palm
      const t = 88 + v * 12; k.f(`M98 262Q92 180 ${t} 96L${t + 15} 94Q114 180 124 262z`, T.bark, { w: 0 }); for (let i = 0; i < 7; i++) k.l(`M${97 - (i > 3 ? (i - 3) * 1.5 : 0)} ${244 - i * 21}q12 7 20 0`, 'rgba(60,20,50,.28)', 4);
      for (const [d, c] of [[172, 0], [8, 0], [205, 1], [-25, 1], [150, 1], [30, 1], [235, 2], [-55, 2], [270, 1]]) { const q = k.petal(t + 8, 94, d, 84, 21); k.f(q, L2[c], { w: 0, k: .9 }); } for (const [p, q] of [[t + 2, 104], [t + 17, 103]]) k.f(k.el(p, q, 10), '#8a5a3a', { w: 0 }); });
    if (a === 5) return Creatures.use(x, k => { // snowy pine
      k.f('M100 262V206H120V262z', T.bark, { w: 0 }); for (let i = 0; i < 4; i++) { const y = 222 - i * 46, w = 78 - i * 15; k.f(`M${110 - w} ${y}Q110 ${y + 24} ${110 + w} ${y}L${110 + 9} ${y - 74}H${101}z`, L2[(i + v) % 2], { w: 0, k: 1.6 }); k.n(`M${110 - w * .62} ${y - 28}Q${110 - w * .2} ${y - 10} 110 ${y - 26}Q${110 + w * .25} ${y - 10} ${110 + w * .6} ${y - 30}L119 ${y - 74}H101z`, '#f4f9ff'); } });
    trunk('M108 262Q102 210 110 150', 24); trunk('M108 200Q84 176 74 130', 13); trunk('M110 190Q140 166 148 124', 13);
    if (a === 0 || a === 1) for (let i = 0; i < 4; i++) { x.fillStyle = 'rgba(90,50,40,.3)'; x.fillRect(100 + r() * 10, 170 + i * 20, 9, 4); }
    const L = T.leaf, j = () => (r() - .5) * 16;
    if (a === 2) blobs(x, [[74, 112, 34], [148, 104, 36], [112, 78, 42], [108, 122, 26]].map(([p, q, s]) => [p + j(), q + j(), s]), L);
    else if (a === 1) { blobs(x, [[60, 120, 44], [160, 118, 44], [110, 140, 40], [84, 74, 46], [140, 70, 46], [112, 48, 38]].map(([p, q, s]) => [p + j(), q + j(), s]), L); x.strokeStyle = L[1]; x.lineWidth = 6; for (let i = 0; i < 9; i++) { const q = 26 + i * 21; x.beginPath(); x.moveTo(q, 120 + r() * 20); x.quadraticCurveTo(q + 5, 165, q - 4 + r() * 8, 186 + r() * 26); x.stroke(); } }
    else { blobs(x, [[58, 122, 42], [160, 120, 44], [110, 134, 46], [78, 78, 46], [144, 76, 46], [112, 52, 42]].map(([p, q, s]) => [p + j(), q + j(), s]), L, a === 3); }
    for (let i = 0; i < 9; i++) { const q = 50 + r() * 120, s = 50 + r() * 90; if (a === 3) { x.fillStyle = 'rgba(160,255,230,.25)'; x.beginPath(); x.arc(q, s, 9, 0, 7); x.fill(); } x.fillStyle = a === 3 ? '#b6ffe9' : a === 0 && v === 1 ? '#ff8f7d' : 'rgba(255,255,210,.45)'; x.beginPath(); x.arc(q, s, a === 3 ? 4 : a === 0 && v === 1 ? 6 : 4, 0, 7); x.fill(); }
  }));
  const bush = a => keep('b' + a, () => mk(150, 120, 1.6, x => { const L = THEME[a].leaf; blobs(x, [[42, 76, 32], [108, 76, 32], [75, 62, 40], [75, 88, 30]], [L[0], L[1], L[2], L[1]], a === 3); for (const [p, q] of [[50, 64], [94, 58], [72, 82], [112, 82], [34, 86]]) { x.fillStyle = a === 3 ? '#ffe58a' : '#e2405e'; x.beginPath(); x.arc(p, q, 6, 0, 7); x.fill(); x.fillStyle = '#ffffffaa'; x.beginPath(); x.arc(p - 2, q - 2, 2, 0, 7); x.fill(); } }));
  const rock = a => keep('r' + a, () => mk(150, 120, 1.6, x => Creatures.use(x, k => { const c = ['#b9b5a5', '#9fb0a8', '#c4583a', '#6d69ad', '#c9a98a', '#9fb0cf'][a]; k.f('M18 104Q10 62 44 44Q72 18 104 42Q140 60 134 104Q76 116 18 104z', c, { w: 0, k: 1.8 }); k.l('M60 52l10 20l-8 16M100 60l-6 16', 'rgba(40,20,60,.25)', 4); })));
  const stump = open => keep('s' + open, () => mk(120, 110, 2, x => Creatures.use(x, k => { k.f('M26 50Q24 86 14 98Q60 110 106 98Q96 86 94 50z', '#a87347', { w: 5 }); k.f(k.el(60, 48, 35, 14), open ? '#4a2f20' : '#ecc994', { w: 5, k: open ? 0 : .5 }); if (!open) { k.l(k.el(60, 48, 20, 8), '#b98d5a', 3); k.l(k.el(60, 48, 8, 3), '#b98d5a', 3); } })));

  // Big jobs: 170 by 170, ground at y = 156
  const job = (t, open) => keep(`job${t}${open}`, () => mk(170, 170, 2, x => Creatures.use(x, k => {
    const chest = (a, b) => { x.save(); x.translate(a, b); if (open) { k.f('M-34 -26Q-38 -58 0 -58Q38 -58 34 -26z', '#8a5a3a', { w: 5 }); k.n('M-28 -28H28V-36Q0 -46 -28 -36z', '#ffe58a'); } else k.f('M-36 -24Q-36 -52 0 -52Q36 -52 36 -24z', '#d99a52', { w: 5 }); k.f('M-36 -28H36V2H-36z', '#b9793f', { w: 5 }); k.f('M-8 -34H8V-14H-8z', '#ffcf4d', { w: 4, k: .3 }); x.restore(); };
    if (t === 'lift') { chest(open ? 100 : 128, 152); k.f(open ? 'M4 156Q-2 118 24 112Q52 110 56 156z' : 'M10 156Q0 76 54 54Q100 44 124 92Q136 124 128 156z', '#a9a2b5', { w: 5, k: 1.5 }); }
    if (t === 'swim') { k.f(k.el(85, 130, 78, 30), '#27a5c8', { w: 5 }); if (!open) x.globalAlpha = .55; chest(85, open ? 132 : 148); x.globalAlpha = 1; if (!open) { k.n('M30 132Q84 112 140 132Q140 158 85 158Q30 158 30 132z', 'rgba(39,165,200,.55)'); } k.l('M30 126q8 -6 16 0t16 0M108 146q8 -6 16 0t16 0', '#fff', 4); }
    if (t === 'fly') { k.f('M76 156V70H94V156z', '#8a5a3a', { w: 5, k: .5 }); if (open) chest(124, 154); k.f('M40 62Q84 92 130 62Q128 92 85 94Q42 92 40 62z', '#a86d3a', { w: 5 }); if (!open) { chest(85, 64); k.f('M40 62Q84 88 130 62Q128 92 85 94Q42 92 40 62z', '#a86d3a', { w: 5 }); } }
    if (t === 'glow') { k.f('M6 156Q4 46 84 40Q166 46 164 156z', '#8b84a3', { w: 5, k: 1.6 }); k.f('M38 156Q36 80 85 78Q134 80 132 156z', open ? '#ffe9a0' : '#1d1738', { w: 5, k: 0 }); if (open) chest(85, 154); else { k.n(k.el(70, 122, 5), '#ffcf4d'); k.n(k.el(98, 122, 5), '#ffcf4d'); } }
  })));
  const net = () => keep('net', () => mk(240, 200, 1.5, x => { x.lineCap = 'round'; for (const [c, w] of [['#2a1f3d', 11], ['#d9b98a', 5]]) { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); for (let i = 0; i < 6; i++) { x.moveTo(20 + i * 30, 30 + Math.abs(i - 2.5) * 12); x.quadraticCurveTo(60 + i * 30, 90, 50 + i * 32, 180); x.moveTo(220 - i * 30, 30 + Math.abs(i - 2.5) * 12); x.quadraticCurveTo(180 - i * 30, 90, 190 - i * 32, 180); } x.stroke(); } }));
  // A painted view of each place, used behind meetings, challenges and the title
  function backdrop(x, w, h, a, base = .66) {
    const T = THEME[a], r = rng(a * 31 + 5), g = x.createLinearGradient(0, 0, 0, h * base); g.addColorStop(0, T.sky[0]); g.addColorStop(1, T.sky[1]); x.fillStyle = g; x.fillRect(0, 0, w, h);
    const m = Math.min(w, h);
    if (a === 3) { for (let i = 0; i < 60; i++) { x.globalAlpha = .4 + r() * .6; x.fillStyle = '#fff'; x.beginPath(); x.arc(r() * w, r() * h * .5, 1 + r() * 2, 0, 7); x.fill(); } x.globalAlpha = 1; x.fillStyle = '#fdf3c9'; x.beginPath(); x.arc(w * .8, h * .17, m * .08, 0, 7); x.fill(); x.fillStyle = '#e7d9a0'; x.beginPath(); x.arc(w * .82, h * .16, m * .018, 0, 7); x.arc(w * .785, h * .19, m * .013, 0, 7); x.fill(); }
    else { x.fillStyle = '#fff6d6'; x.beginPath(); x.arc(w * .82, h * .18, m * .075, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 4; i++) { const p = r() * w, q = h * (.08 + r() * .2), s = m * (.05 + r() * .04); for (const [dx, dy, k] of [[0, 0, 1], [1.2, .2, .8], [-1.2, .25, .7], [.4, -.5, .8]]) { x.beginPath(); x.ellipse(p + dx * s, q + dy * s, s * k, s * k * .6, 0, 0, 7); x.fill(); } } }
    const caps = []; T.hills.forEach((c, i) => { const y = h * (base - .24 + i * .085); x.fillStyle = c; x.beginPath(); x.moveTo(0, h); x.lineTo(0, y); const n = 5; if (a === 5) { let px = -m * .1, k = 0; while (px < w) { const ww = m * (.3 + r() * .2), up = m * (.16 + r() * .14) * (1 - i * .22); x.fillStyle = c; x.lineTo(px, y + 20); x.lineTo(px + ww / 2, y - up); x.lineTo(px + ww, y + 20); if (k++ < 9) caps.push([px + ww / 2, y - up, ww, up + 20, i]); px += ww * .8; } } else if (a === 2 && i < 2) { let px = 0; while (px < w) { const ww = m * (.16 + r() * .22), up = m * (.05 + r() * .11); x.lineTo(px + 8, y - up); x.lineTo(px + ww, y - up); x.lineTo(px + ww + 12, y); px += ww + m * .08; x.lineTo(px, y); } } else for (let k = 0; k < n; k++) { const x0 = w * k / n, x1 = w * (k + 1) / n; x.bezierCurveTo(x0 + w / n * .4, y - m * (.03 + r() * .12), x0 + w / n * .6, y - m * (.02 + r() * .1), x1, y); } x.lineTo(w, h); x.fill(); for (const [p, q, ww, up] of caps.splice(0)) { x.fillStyle = '#f7fbff'; x.beginPath(); x.moveTo(p, q); x.lineTo(p - ww * .17, q + up * .34); x.lineTo(p - ww * .07, q + up * .26); x.lineTo(p, q + up * .38); x.lineTo(p + ww * .08, q + up * .25); x.lineTo(p + ww * .17, q + up * .34); x.fill(); } });
    for (let i = 0; i < 7; i++) { const s = m / 900 * (.55 + r() * .25), p = (i + .2 + r() * .5) / 7 * w; x.drawImage(tree(a, i % 3), p - 110 * s, h * (base + .01) - 262 * s, 220 * s, 280 * s); }
    const q = x.createLinearGradient(0, h * base, 0, h); q.addColorStop(0, T.lite); q.addColorStop(1, T.dark); x.fillStyle = q; x.beginPath(); x.moveTo(0, h * base); x.quadraticCurveTo(w / 2, h * (base - .035), w, h * base); x.lineTo(w, h); x.lineTo(0, h); x.fill();
    x.lineCap = 'round'; for (let i = 0; i < 90; i++) { const p = r() * w, y = h * base + r() ** .8 * h * (1 - base), s = m * .018 * (.5 + (y / h - base) * 4); x.strokeStyle = T.grass; x.lineWidth = s * .2; x.beginPath(); for (const d of [-.5, 0, .5]) { x.moveTo(p, y); x.quadraticCurveTo(p + d * s * .4, y - s * .6, p + d * s, y - s); } x.stroke(); if (i % 5 === 0) { x.fillStyle = T.flower[i % 3]; x.beginPath(); x.arc(p + s, y - s * .5, s * .28, 0, 7); x.fill(); } }
  }
  return { INK, SPEAK, THEME, LOOKS, FOLK, HATS, hatPic, sprite, portrait, body, face, tree, bush, rock, stump, job, net, backdrop, rng, mk };
})();
