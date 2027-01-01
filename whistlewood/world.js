/* The four places. Everything is placed by hand or from a fixed seed, so each place looks the same every visit. */
const World = (() => {
  const W = 2600, H = 1800, CELL = 40, GW = W / CELL, GH = H / CELL;
  const AREAS = [
    { name: 'Clover Flat', start: [330, 900], out: [2470, 760], path: [[60, 900], [330, 900], [700, 960], [1050, 820], [1400, 700], [1800, 820], [2150, 800], [2600, 760]], side: [[1050, 820], [1120, 1100], [900, 1400]], ponds: [[1480, 1230, 250, 140]], rocks: [[620, 560], [1950, 1380], [1760, 480]],
      grass: [[620, 1260, 260, 170], [1060, 440, 300, 160], [1900, 1120, 260, 150], [2060, 440, 230, 150]], bushes: [[430, 620], [1330, 960], [820, 1160], [1700, 1480], [2260, 1120], [1500, 400]], stumps: [[300, 1420, 'party'], [2290, 290, 'beanie']], warden: 'marnie', wat: [2260, 690], team: ['buttonbug', 'brollyfrog'], folk: 'tilly', fat: [520, 800], folkSay: ['Creatures love this tall grass. Walk up and say hello!', 'Shake the bushes. Berries fall out!', 'Look in old stumps. I lost a hat in one.'] },
    { name: 'Drip Creek', start: [240, 960], out: [2470, 500], path: [[60, 960], [400, 960], [760, 860], [1200, 860], [1600, 1000], [1980, 820], [2200, 560], [2600, 500]], side: [[1600, 1000], [1640, 1350], [1200, 1400], [800, 1300]], creek: [[1010, -40], [960, 300], [1060, 560], [980, 860], [1040, 1100], [960, 1400], [1060, 1840]], bridges: [[985, 860], [975, 1352]], ponds: [[1700, 480, 230, 140], [2050, 1400, 210, 120]], rocks: [[520, 1400], [2350, 1100], [1400, 1120]],
      grass: [[500, 540, 260, 170], [1330, 480, 180, 220], [560, 1230, 200, 110], [1900, 1120, 230, 130]], bushes: [[300, 760], [760, 1060], [1360, 760], [1820, 700], [2280, 820], [1500, 1500]], stumps: [[260, 330, 'bow'], [2300, 1560, 'prop']], warden: 'fin', wat: [2290, 430], team: ['mopfish', 'swishstalk'], folk: 'omar', fat: [420, 850], folkSay: ['Use the bridges to get over the creek.', 'Sun dries Rain. Rain soaks Wind. Wind cools Sun!', 'Feed your friend berries. It will love you more.'] },
    { name: 'Redstone Steps', start: [240, 560], out: [2470, 1250], path: [[60, 560], [420, 580], [820, 820], [1260, 900], [1560, 1180], [2000, 1250], [2600, 1250]], side: [[1260, 900], [1420, 560], [1900, 460], [2240, 560]], ponds: [[1980, 860, 150, 80]], mesas: [[900, 400, 250, 130], [700, 1290, 270, 130], [1680, 760, 130, 70], [1250, 1420, 150, 75]], rocks: [[450, 900], [1050, 1120], [2300, 860], [1900, 1480], [2100, 280]],
      grass: [[420, 330, 180, 120], [1180, 620, 170, 110], [340, 1130, 190, 170], [2180, 1000, 210, 90], [1620, 1450, 190, 90]], bushes: [[620, 700], [1060, 1340], [1560, 380], [2260, 400], [1760, 1080], [960, 1550]], stumps: [[330, 1500, 'bush'], [1180, 240, 'crown']], warden: 'jaz', wat: [2290, 1170], team: ['tumbletuft', 'thumperoo'], folk: 'bea', fat: [520, 470], folkSay: ['Galahoo hides in bushes here. Shh!', 'Some friends are big. You can ride on them!', 'The rocks are red, and the sky is too.'] },
    { name: 'Glowgum Night', start: [240, 1100], out: null, path: [[60, 1100], [420, 1080], [800, 900], [1200, 960], [1600, 780], [2060, 720]], side: [[1200, 960], [1260, 1300], [1700, 1400]], ponds: [[1700, 1120, 240, 130], [760, 1380, 190, 110]], rocks: [[500, 760], [1050, 1200], [2280, 1080], [1380, 420]],
      grass: [[460, 480, 250, 150], [1080, 620, 230, 140], [2180, 1400, 220, 130], [1250, 1500, 180, 90]], bushes: [[300, 900], [900, 1080], [1460, 960], [1700, 520], [2150, 1180], [1000, 380]], stumps: [[300, 1550, 'top'], [2350, 360, 'star']], warden: 'opal', wat: [1830, 660], team: ['lampwing', 'capkin', 'starquoll'], folk: 'lou', fat: [560, 950], folkSay: ['The glow is warm here. No need to be scared.', 'Nan Opal knows the old songs.', 'Four parts of the song wake the big stone.'], stone: [2160, 640] },
  ];
  const segD = (px, py, [x1, y1], [x2, y2]) => { const dx = x2 - x1, dy = y2 - y1, t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy))); return Math.hypot(px - x1 - t * dx, py - y1 - t * dy); };
  const polyD = (x, y, p) => { let m = 1e9; for (let i = 1; i < p.length; i++) m = Math.min(m, segD(x, y, p[i - 1], p[i])); return m; };
  const inE = (x, y, [ex, ey, rx, ry], pad = 0) => ((x - ex) / (rx + pad)) ** 2 + ((y - ey) / (ry + pad)) ** 2 < 1;

  function build(i) {
    const A = { ...AREAS[i], i }, r = Art.rng(i * 997 + 11), T = [];
    const spots = [A.start, A.wat, A.fat, ...A.bushes, ...A.stumps, ...A.rocks, ...(A.out ? [A.out] : []), ...(A.stone ? [A.stone] : [])];
    A.wet = (x, y, pad) => A.ponds.some(p => inE(x, y, p, pad)) || (A.creek && polyD(x, y, A.creek) < 58 + pad && !A.bridges.some(b => Math.abs(y - b[1]) < 46 && Math.abs(x - b[0]) < 110));
    A.cliff = (x, y, pad) => (A.mesas || []).some(([a, b, c, d]) => inE(x, y, [a, b + 30, c, d + 36], pad));
    const free = (x, y) => polyD(x, y, A.path) > 120 && polyD(x, y, A.side) > 110 && !A.wet(x, y, 70) && !A.cliff(x, y, 60) && spots.every(s => Math.hypot(s[0] - x, s[1] - y) > 130) && !A.grass.some(g => inE(x, y, g, 30));
    for (let x = -20; x < W + 60; x += 104) for (const [y, k] of [[40, 0], [150, 1], [H - 30, 2], [H + 60, 3]]) T.push([x + r() * 50 + (k % 2) * 50, y + r() * 30]);
    for (let y = 200; y < H - 40; y += 84) for (const [x, k] of [[30, 0], [125, 1], [W - 125, 1], [W - 30, 0]]) if (polyD(x, y, A.path) > 165) T.push([x + r() * 30, y + r() * 24 + k * 30]);
    for (let n = 0; n < 900 && T.length < (i === 2 ? 155 : 185); n++) { const x = 190 + r() * (W - 380), y = 240 + r() * (H - 420); if (free(x, y) && T.every(t => Math.hypot(t[0] - x, t[1] - y) > 165)) T.push([x, y]); }
    A.trees = T.map(([x, y]) => ({ x, y, v: Math.floor(r() * 3), s: .92 + r() * .3 }));
    const solid = [...A.trees.map(t => [t.x, t.y - 6, 24]), ...A.rocks.map(t => [t[0], t[1] - 14, 46]), ...A.stumps.map(t => [t[0], t[1] - 14, 36]), ...A.bushes.map(t => [t[0], t[1] - 14, 34]), [...A.wat, 24], [...A.fat, 24], ...(A.stone ? [[A.stone[0], A.stone[1] - 10, 62]] : [])];
    A.blocked = (x, y, pad = 18) => x < 60 || x > W - 60 || y < 200 || y > H - 90 || A.wet(x, y, pad) || A.cliff(x, y, pad) || solid.some(s => Math.abs(s[0] - x) < 90 && Math.hypot(s[0] - x, (s[1] - y) * 1.25) < s[2] + pad);
    A.grid = new Uint8Array(GW * GH); for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) A.grid[y * GW + x] = A.blocked(x * CELL + 20, y * CELL + 20) ? 1 : 0;
    A.pic = ground(A, r); return A;
  }
  // Breadth-first path over the grid, to the free cell nearest the target
  function route(A, sx, sy, tx, ty) {
    const id = (x, y) => Math.max(0, Math.min(GH - 1, Math.floor(y / CELL))) * GW + Math.max(0, Math.min(GW - 1, Math.floor(x / CELL)));
    const s = id(sx, sy), from = new Int32Array(GW * GH).fill(-1), q = [s]; from[s] = s; let best = s, bd = 1e9;
    const gx = tx / CELL - .5, gy = ty / CELL - .5;
    for (let h = 0; h < q.length; h++) { const c = q[h], x = c % GW, y = (c - x) / GW, d = Math.hypot(x - gx, y - gy); if (d < bd) { bd = d; best = c; if (d < .75) break; }
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const a = x + dx, b = y + dy, n = b * GW + a; if (a < 0 || b < 0 || a >= GW || b >= GH || from[n] >= 0 || A.grid[n] || (dx && dy && (A.grid[y * GW + a] || A.grid[b * GW + x]))) continue; from[n] = c; q.push(n); } }
    const out = []; let c = best; while (c !== s) { out.push([(c % GW) * CELL + 20, Math.floor(c / GW) * CELL + 20]); c = from[c]; }
    out.reverse(); if (bd < .8 && !A.blocked(tx, ty)) out.push([tx, ty]); return out;
  }
  function ground(A, r) {
    const T = Art.THEME[A.i], K = 1.25;
    return Art.mk(W, H, K, x => {
      const line = (p, w, c) => { x.strokeStyle = c; x.lineWidth = w; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(...p[0]); for (let i = 1; i < p.length - 1; i++) x.quadraticCurveTo(...p[i], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2); x.lineTo(...p[p.length - 1]); x.stroke(); };
      const ell = (a, b, c, d, f) => { x.fillStyle = f; x.beginPath(); x.ellipse(a, b, c, d, 0, 0, 7); x.fill(); };
      x.fillStyle = T.ground; x.fillRect(0, 0, W, H);
      for (let i = 0; i < 150; i++) { x.globalAlpha = .3; ell(r() * W, r() * H, 50 + r() * 130, 26 + r() * 60, r() < .5 ? T.dark : T.lite); } x.globalAlpha = 1;
      for (const p of [A.side, A.path]) line(p, 104, T.edge); for (const p of [A.side, A.path]) line(p, 88, T.path);
      for (const p of [A.side, A.path]) for (let i = 1; i < p.length; i++) for (let k = 0; k < 14; k++) { const t = r(); x.globalAlpha = .5; ell(p[i - 1][0] + (p[i][0] - p[i - 1][0]) * t + (r() - .5) * 40, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * t + (r() - .5) * 40, 5 + r() * 8, 3 + r() * 4, T.edge); } x.globalAlpha = 1;
      const tuft = (a, b, s, c, n = 5) => { x.strokeStyle = c; x.lineWidth = s * .16; x.lineCap = 'round'; x.beginPath(); for (let i = 0; i < n; i++) { const d = (i / (n - 1) - .5) * 1.5; x.moveTo(a + d * s * .3, b); x.quadraticCurveTo(a + d * s * .4, b - s * .6, a + d * s, b - s * (1 - Math.abs(d) * .35)); } x.stroke(); };
      for (let i = 0; i < 420; i++) { const a = r() * W, b = r() * H; if (polyD(a, b, A.path) < 60 || polyD(a, b, A.side) < 60) continue; if (r() < .6) tuft(a, b, 12 + r() * 8, T.grass, 3); else { const c = T.flower[Math.floor(r() * 3)]; for (let k = 0; k < 5; k++) ell(a + Math.cos(k * 1.257) * 5, b + Math.sin(k * 1.257) * 4, 3.6, 3, c); ell(a, b, 2.6, 2.2, '#e39a35'); } }
      for (const g of A.grass) { const pts = []; x.globalAlpha = .55; ell(g[0], g[1], g[2], g[3], T.dark); x.globalAlpha = 1; for (let i = 0; i < g[2] * g[3] / 210; i++) { const a = r() * 6.283, q = Math.sqrt(r()); pts.push([g[0] + Math.cos(a) * g[2] * q, g[1] + Math.sin(a) * g[3] * q]); } pts.sort((a, b) => a[1] - b[1]).forEach(([a, b], i) => tuft(a, b + 10, 24 + r() * 12, i % 3 ? T.grass : i % 2 ? T.leaf[0] : T.lite)); }
      const wave = (a, b, s) => { x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 3.5; x.beginPath(); x.moveTo(a - s, b); x.quadraticCurveTo(a - s / 2, b - 6, a, b); x.quadraticCurveTo(a + s / 2, b + 6, a + s, b); x.stroke(); };
      for (const [a, b, c, d] of A.ponds) { ell(a, b + 6, c + 22, d + 20, T.edge); ell(a, b + 4, c + 8, d + 7, 'rgba(30,20,80,.25)'); const g = x.createLinearGradient(0, b - d, 0, b + d); g.addColorStop(0, T.water); g.addColorStop(1, A.i === 3 ? '#8ff5df' : '#a7e6ee'); ell(a, b + 6, c, d, g); for (let i = 0; i < 9; i++) wave(a + (r() - .5) * c * 1.2, b + (r() - .5) * d * 1.2, 14 + r() * 14); for (let i = 0; i < 4; i++) { const t = r() * 6.283, p = a + Math.cos(t) * c * .72, q = b + Math.sin(t) * d * .7; ell(p, q, 22, 12, A.i === 3 ? '#b6ffe9' : '#57a95b'); if (i % 2) ell(p + 4, q - 5, 8, 7, '#ffb3c8'); } }
      if (A.creek) { line(A.creek, 152, T.edge); line(A.creek, 126, '#2b8fb5'); line(A.creek, 108, T.water); for (let i = 0; i < 70; i++) { const k = 1 + Math.floor(r() * (A.creek.length - 1)), t = r(), p = A.creek[k - 1], q = A.creek[k]; wave(p[0] + (q[0] - p[0]) * t + (r() - .5) * 36, p[1] + (q[1] - p[1]) * t, 12 + r() * 10); }
        for (const [a, b] of A.bridges) { x.fillStyle = 'rgba(30,20,80,.25)'; x.fillRect(a - 104, b - 40, 208, 96); for (let k = 0; k < 9; k++) { x.fillStyle = k % 2 ? '#c99a62' : '#b98750'; x.fillRect(a - 104 + k * 23.2, b - 46, 21, 92); } x.fillStyle = '#7a4a2b'; x.fillRect(a - 110, b - 54, 220, 11); x.fillRect(a - 110, b + 42, 220, 11); } }
      for (const [a, b, c, d] of A.mesas || []) { const hh = 74; ell(a + 16, b + hh + 14, c + 16, d * .9, 'rgba(60,20,60,.25)'); x.fillStyle = '#a63f2b'; x.beginPath(); x.ellipse(a, b + hh, c, d * .82, 0, 0, Math.PI); x.lineTo(a - c, b); x.lineTo(a + c, b); x.fill(); x.save(); x.beginPath(); x.ellipse(a, b + hh, c, d * .82, 0, 0, Math.PI); x.lineTo(a - c, b); x.lineTo(a + c, b); x.clip(); for (let k = 0; k < 4; k++) { x.strokeStyle = k % 2 ? '#8b3123' : '#c9573a'; x.lineWidth = 8; x.beginPath(); x.ellipse(a, b + 14 + k * 20, c, d * .84, 0, 0, Math.PI); x.stroke(); } for (let k = 0; k < c / 22; k++) { const p = a - c + r() * 2 * c; x.strokeStyle = 'rgba(70,15,40,.3)'; x.lineWidth = 5; x.beginPath(); x.moveTo(p, b); x.lineTo(p + 6, b + d + hh); x.stroke(); } x.restore(); ell(a, b, c, d, '#dc7347'); ell(a - c * .08, b - d * .08, c * .86, d * .8, '#ec8f5d'); for (let k = 0; k < 7; k++) tuft(a + (r() - .5) * c * 1.3, b + (r() - .5) * d, 20, '#c9b04f'); }
      if (A.stone) { const [a, b] = A.stone; for (const [k, c] of [[190, '#8f8acb'], [160, '#aaa5e0'], [120, '#8f8acb']]) ell(a, b, k, k * .5, c); for (let k = 0; k < 8; k++) ell(a + Math.cos(k * .785) * 160, b + Math.sin(k * .785) * 80, 9, 6, '#b6ffe9'); }
    });
  }
  return { W, H, AREAS, build, route, inE };
})();
