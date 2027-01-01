/* All pictures are drawn in code: the hero, the wind-up tin toys, the bosses and the ten skies. */
const Art = (() => {
  const INK = '#1b2145', T = Math.PI * 2, { sin, cos, PI, abs, max, min } = Math;
  const RES = 2;
  function sprite(w, h, fn) { const c = document.createElement('canvas'); c.width = w * RES; c.height = h * RES; const x = c.getContext('2d'); x.scale(RES, RES); x.translate(w / 2, h / 2); x.lineJoin = x.lineCap = 'round'; fn(x); c.w = w; c.h = h; return c; }
  function whiten(s) { const c = document.createElement('canvas'); c.width = s.width; c.height = s.height; const x = c.getContext('2d'); x.drawImage(s, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = '#ffffffcc'; x.fillRect(0, 0, c.width, c.height); c.w = s.w; c.h = s.h; return c; }
  const P = (c, d, f, lw = 4, s = INK) => { const p = new Path2D(d); if (f) { c.fillStyle = f; c.fill(p); } if (lw) { c.lineWidth = lw; c.strokeStyle = s; c.stroke(p); } };
  const O = (c, x, y, rx, ry, f, lw = 4, s = INK, rot = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, T); if (f) { c.fillStyle = f; c.fill(); } if (lw) { c.lineWidth = lw; c.strokeStyle = s; c.stroke(); } };
  const eye = (c, x, y, r, dx = 0, dy = 2) => { O(c, x, y, r, r, '#fff', 3); O(c, x + dx, y + dy, r * .48, r * .48, INK, 0); };
  const angry = (c, x, y, w, s) => { c.beginPath(); c.moveTo(x - w * s, y - 5); c.lineTo(x + w * s, y + 4); c.lineWidth = 5; c.strokeStyle = INK; c.stroke(); };
  const key = (c, x, y, a = 0, k = 1) => { c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k); P(c, 'M-3 0h6v-12h-6z', '#d9a53a', 3); O(c, -8, -18, 8, 7, '#ffcf52', 3); O(c, 8, -18, 8, 7, '#ffcf52', 3); c.restore(); };
  const shine = (c, d, w = 4) => P(c, d, null, w, '#ffffffa0');

  const TOY = {
    bird: [70, 90, c => { key(c, 0, -14); P(c, 'M-8-4Q-34-22-32 8Q-20 4-8 12ZM8-4Q34-22 32 8Q20 4 8 12Z', '#3f7fd6'); O(c, 0, 4, 14, 20, '#f2603d'); P(c, 'M-6 20L0 32L6 20Z', '#ffcf52', 3); eye(c, -6, 10, 5); eye(c, 6, 10, 5); shine(c, 'M-8-6q2-5 6-6'); }],
    fish: [70, 80, c => { P(c, 'M0-14L-16-34Q0-28 16-34Z', '#f2873d'); P(c, 'M-12 0L-28-8L-20 12ZM12 0L28-8L20 12Z', '#f2873d'); O(c, 0, 6, 17, 25, '#ff5f72'); P(c, 'M-15-2Q0 6 15-2M-17 8Q0 16 17 8', null, 3); eye(c, -8, 18, 5); eye(c, 8, 18, 5); key(c, 0, -12, 0, .7); }],
    dart: [70, 70, c => { P(c, 'M0 32L-30-24L0-10L30-24Z', '#9a6bff'); P(c, 'M0 32L-8-13L0-10L8-13Z', '#d7c2ff', 3); eye(c, -7, 0, 5); eye(c, 7, 0, 5); }],
    moth: [84, 70, c => { P(c, 'M0 0Q-20-34-38-18Q-42 4-14 10Q-30 24-16 28Q-4 26 0 8Q4 26 16 28Q30 24 14 10Q42 4 38-18Q20-34 0 0Z', '#4ec9b0'); O(c, -24, -10, 7, 7, '#ffcf52', 3); O(c, 24, -10, 7, 7, '#ffcf52', 3); O(c, 0, 4, 8, 20, '#7b4a2e'); eye(c, -5, 17, 5); eye(c, 5, 17, 5); }],
    top: [84, 90, c => { P(c, 'M-4-38h8v18h-8z', '#d9a53a'); P(c, 'M-34-12Q0-32 34-12Q30 14 0 40Q-30 14-34-12Z', '#f7b733'); P(c, 'M-33-6Q0 8 33-6L29 8Q0 20-29 8Z', '#e2483d', 3); eye(c, -10, 0, 7); eye(c, 10, 0, 7); angry(c, -10, -9, 8, 1); angry(c, 10, -9, 8, -1); shine(c, 'M-24-15q8-5 16-6'); }],
    brolly: [96, 96, c => { P(c, 'M0-8V34Q0 42 8 40', null, 6); P(c, 'M-44 0Q-40-42 0-44Q40-42 44 0Q34-10 24 0Q12-10 0 0Q-12-10-24 0Q-34-10-44 0Z', '#ff7eb0'); P(c, 'M-24 0Q-22-32 0-44Q22-32 24 0Q12-10 0 0Q-12-10-24 0Z', '#fff2dd', 3); eye(c, -9, -16, 6); eye(c, 9, -16, 6); }],
    cog: [92, 92, c => { let d = ''; for (let i = 0; i < 8; i++) for (const [o, r] of [[-.2, 30], [-.13, 42], [.13, 42], [.2, 30]]) { const a = i * T / 8 + o; d += (d ? 'L' : 'M') + r * cos(a) + ' ' + r * sin(a); } P(c, d + 'Z', '#c98a3c'); O(c, 0, 0, 20, 20, '#f3c56b'); eye(c, -7, 0, 6, 0, 0); eye(c, 7, 0, 6, 0, 0); }],
    crate: [100, 130, c => { O(c, 0, -34, 26, 27, '#e8463c'); P(c, 'M-9-9L-26 12M9-9L26 12', null, 3); shine(c, 'M-15-42q3-8 10-10', 5); P(c, 'M-32 10H32V56H-32Z', '#c4834a'); P(c, 'M-32 10L32 56M32 10L-32 56', null, 8, '#8f5529'); P(c, 'M-32 10H32V56H-32Z', null, 5); }],
    barrel: [96, 100, c => { P(c, 'M-28-38H28Q42 0 28 38H-28Q-42 0-28-38Z', '#b5673a'); P(c, 'M-34-20H34M-34 20H34', null, 10, '#59627f'); P(c, 'M-28-38H28Q42 0 28 38H-28Q-42 0-28-38Z', null, 4); P(c, 'M-8-8h16v16h-16z', '#ffcf52', 3); shine(c, 'M-20-30v60'); }],
    cloud: [120, 96, c => { P(c, 'M-40 26Q-60 22-52 0Q-46-16-30-14Q-24-40 2-38Q26-38 30-16Q54-18 54 6Q54 26 38 26Z', '#7a86bd'); P(c, 'M-40 26Q-60 22-52 0Q-30 14 0 8Q40 6 54 6Q54 26 38 26Z', '#5b659e', 0); eye(c, -14, -4, 9); eye(c, 14, -4, 9); angry(c, -14, -15, 11, 1); angry(c, 14, -15, 11, -1); P(c, 'M-10 15Q0 8 10 15', null, 4); }],
    gears: [100, 100, c => { P(c, 'M-38-38H38V38H-38Z', '#6c7596'); P(c, 'M-28-28H28V28H-28Z', '#444c70', 3); O(c, -6, 4, 15, 15, '#f3c56b', 4); O(c, 13, -12, 10, 10, '#e2703d', 4); for (const x of [-32, 32]) for (const y of [-32, 32]) O(c, x, y, 3, 3, '#dfe4ff', 0); }],
    pot: [110, 130, c => { key(c, 0, -30, 0, 1.1); P(c, 'M-34-4Q-54-8-52 14Q-46 26-32 20', null, 9); P(c, 'M34-4Q54-8 52 14Q46 26 32 20', null, 9); P(c, 'M-36-14H36Q44 40 0 42Q-44 40-36-14Z', '#5fb7c9'); P(c, 'M-40-22H40V-10H-40Z', '#f2603d'); eye(c, -14, 8, 9); eye(c, 14, 8, 9); angry(c, -14, -4, 11, 1); angry(c, 14, -4, 11, -1); O(c, 0, 28, 9, 7, INK, 0); shine(c, 'M-30 2q0 14 6 22'); }],
    crab: [130, 100, c => { for (const s of [-1, 1]) { P(c, `M${s * 30} 0L${s * 50}-14M${s * 30} 12L${s * 54} 16M${s * 26} 22L${s * 44} 36`, null, 7); P(c, `M${s * 44}-14Q${s * 38}-42 ${s * 56}-40L${s * 52}-26L${s * 62}-30Q${s * 64}-10 ${s * 44}-14Z`, '#ffcf52'); } key(c, 0, -18); O(c, 0, 8, 38, 28, '#ff7a45'); eye(c, -13, 6, 9); eye(c, 13, 6, 9); angry(c, -13, -6, 11, 1); angry(c, 13, -6, 11, -1); P(c, 'M-9 24h18', null, 5); shine(c, 'M-30 2q3-8 9-10'); }],
    drum: [110, 110, c => { P(c, 'M-38-22V22Q-36 42 0 42Q36 42 38 22V-22Z', '#d8433f'); P(c, 'M-38-14L-20 38L0-8L20 38L38-14', null, 4, '#ffcf52'); O(c, 0, -22, 40, 17, '#fff2dd'); P(c, 'M-38 20Q-34 42 0 42Q34 42 38 20', null, 4); eye(c, -14, 6, 9); eye(c, 14, 6, 9); angry(c, -14, -6, 11, 1); angry(c, 14, -6, 11, -1); P(c, 'M-34-44L-12-24M34-44L12-24', null, 7, '#8f5529'); }],
    beetle: [76, 90, c => { P(c, 'M-16-4L-32-14M-17 8L-34 8M-14 18L-30 28M16-4L32-14M17 8L34 8M14 18L30 28', null, 5); key(c, 0, -16, 0, .8); O(c, 0, 4, 20, 24, '#2f9e8f'); P(c, 'M0-20V16', null, 3); O(c, 0, 22, 13, 9, '#ffcf52'); eye(c, -6, 23, 5); eye(c, 6, 23, 5); shine(c, 'M-12-4q1-7 6-9'); }],
    boulder: [110, 104, c => { P(c, 'M-20-42L18-44L44-18L46 16L20 42L-22 42L-46 12L-42-20Z', '#c9784a'); P(c, 'M-20-42L18-44L8-12L-24-8L-42-20Z', '#e39a63', 0); P(c, 'M8-12L22 14L-4 22M22 14L46 16', null, 4, '#8a4a2c'); P(c, 'M-20-42L18-44L44-18L46 16L20 42L-22 42L-46 12L-42-20Z', null, 5); }],
    puffer: [100, 96, c => { let d = ''; for (let i = 0; i < 24; i++) { const a = i * T / 24, r = i % 2 ? 32 : 43; d += (d ? 'L' : 'M') + r * cos(a) + ' ' + r * sin(a); } P(c, d + 'Z', '#f0a13a'); O(c, 0, 0, 31, 31, '#ffd35c', 0); P(c, 'M-36 0L-48-10V10ZM36 0L48-10V10Z', '#e2703d'); eye(c, -12, -2, 9); eye(c, 12, -2, 9); O(c, 0, 16, 6, 5, INK, 0); shine(c, 'M-20-14q4-7 10-9'); }],
    flake: [92, 92, c => { for (const [w, s] of [[14, INK], [6, '#dff6ff']]) for (let i = 0; i < 6; i++) { c.save(); c.rotate(i * T / 6); P(c, 'M0 0V-38M0-26L-10-35M0-26L10-35', null, w, s); c.restore(); } O(c, 0, 0, 19, 19, '#8fd4f5'); eye(c, -7, 0, 6, 0, 0); eye(c, 7, 0, 6, 0, 0); }],
    penguin: [110, 124, c => { key(c, 0, -36); P(c, 'M-30-6Q-54 8-46 34L-26 24ZM30-6Q54 8 46 34L26 24Z', '#33406f'); O(c, 0, 4, 34, 42, '#33406f'); O(c, 0, 14, 23, 30, '#fff7e6', 0); eye(c, -11, -10, 9); eye(c, 11, -10, 9); angry(c, -11, -22, 10, 1); angry(c, 11, -22, 10, -1); P(c, 'M-9 4L0 18L9 4Z', '#ffb02e', 3); P(c, 'M-22 46h14M8 46h14', null, 10, '#ffb02e'); }],
    rocket: [70, 96, c => { P(c, 'M-7-22Q-14-38 0-46Q14-38 7-22Z', '#ffcf52', 3); P(c, 'M-14-4L-28-24L-12-22ZM14-4L28-24L12-22Z', '#3f7fd6'); P(c, 'M-15-22H15V12Q10 34 0 42Q-10 34-15 12Z', '#fff2dd'); P(c, 'M-14 16H14Q9 34 0 42Q-9 34-14 16Z', '#e2483d', 3); eye(c, -6, 0, 6); eye(c, 6, 0, 6); }],
    jack: [116, 134, c => { P(c, 'M-36 6H36V58H-36Z', '#8c5bd6', 5); P(c, 'M0 18L12 32L0 46L-12 32Z', '#ffcf52', 3); for (const [w, s] of [[11, INK], [5, '#dfe4ff']]) P(c, 'M-10 4L10-3L-10-9L10-16', null, w, s); O(c, 0, -30, 24, 22, '#ffdcb0'); P(c, 'M-24-36Q-34-62 0-50Q34-62 24-36Q0-46-24-36Z', '#2bb6a6'); O(c, -29, -52, 6, 6, '#ffcf52', 3); O(c, 29, -52, 6, 6, '#ffcf52', 3); eye(c, -9, -30, 7); eye(c, 9, -30, 7); P(c, 'M-9-17q9 6 18 0', null, 4); }],
    bat: [96, 66, c => { P(c, 'M0-4Q-18-30-44-20L-36-4L-42 14L-26 8L-14 18L0 10L14 18L26 8L42 14L36-4L44-20Q18-30 0-4Z', '#b45ad0'); P(c, 'M-10-14L-12-28L-2-18H2L12-28L10-14Z', '#d68aec', 3); O(c, 0, 0, 14, 17, '#d68aec'); eye(c, -6, 0, 6); eye(c, 6, 0, 6); P(c, 'M-4 10l2 5 2-5 2 5 2-5', '#fff', 2); }],
    lamp: [110, 124, c => { key(c, 0, -38); P(c, 'M-22-34H22L34-14H-34Z', '#d98a2b'); P(c, 'M-30-14H30V34H-30Z', '#ffe9a0', 5); P(c, 'M-36 34H36V48H-36Z', '#d98a2b'); eye(c, -12, 6, 9); eye(c, 12, 6, 9); angry(c, -12, -6, 10, 1); angry(c, 12, -6, 10, -1); P(c, 'M-8 25h16', null, 4); }],
    owl: [110, 120, c => { P(c, 'M-28-10Q-54 0-46 38L-24 26ZM28-10Q54 0 46 38L24 26Z', '#8c5bd6'); P(c, 'M-32-46L-16-34H16L32-46Q42 0 30 34Q0 56-30 34Q-42 0-32-46Z', '#a97bf0'); O(c, -14, -12, 15, 15, '#ffe9a8'); O(c, 14, -12, 15, 15, '#ffe9a8'); P(c, 'M-14-12V-22M-14-12h7M14-12V-22M14-12h-7', null, 4); P(c, 'M-6 2L0 14L6 2Z', '#ffb02e', 3); P(c, 'M-16 24q5 6 10 0q5 6 10 0q5 6 10 0', null, 3); }],
  };

  const twenty = (c, px, py, s) => { c.font = `${s}px "Titan One","Arial Black",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = s * .16; c.strokeStyle = INK; c.strokeText('20', px, py); c.fillStyle = '#fff2dd'; c.fillText('20', px, py); };
  /* The hero from behind, flying up the screen. t = time, lean = -1..1, punch = 0..1 per arm, storm = powered up. */
  function hero(c, t, lean, pL, pR, storm) {
    c.save(); c.rotate(lean * .3); c.lineJoin = c.lineCap = 'round';
    const scarf = (o, col, len) => { c.beginPath(); for (let i = 0; i <= 10; i++) { const y = -14 + i * len, x = o + sin(t * 11 - i * .75 + o) * (2 + i * 1.5) - lean * i * 3; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.lineWidth = 13; c.strokeStyle = INK; c.stroke(); c.lineWidth = 7; c.strokeStyle = col; c.stroke(); };
    if (storm) { for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const f = sin(t * 14 + i) * 5; c.beginPath(); c.moveTo(s * 12, -12 + i * 5); c.quadraticCurveTo(s * (46 + f), -44 + i * 14, s * (72 - i * 11 + f), -10 + i * 22 + f); c.lineWidth = 10 - i; c.strokeStyle = i % 2 ? '#fff' : '#6ff0e0'; c.stroke(); } }
    const k = sin(t * 9) * 3; scarf(-9, '#ffcf36', 11); scarf(9, '#ffb01f', 9);
    P(c, `M-10 20L-13 ${50 + k}M10 20L13 ${46 - k}`, null, 19); P(c, `M-10 20L-13 ${46 + k}M10 20L13 ${42 - k}`, null, 12, '#f6efe0');
    O(c, -13, 53 + k, 7, 9, '#e2483d'); O(c, 13, 49 - k, 7, 9, '#e2483d');
    const arm = (s, p) => { const y = -20 - p * 32, x = s * (24 - p * 8); P(c, `M${s * 14}-8L${x + s * 3} ${y + 14}`, null, 17); P(c, `M${s * 14}-8L${x + s * 3} ${y + 14}`, null, 10, '#a8683f'); O(c, x, y, 9 + p * 2, 10 + p * 2, '#e2483d'); };
    arm(-1, pL); arm(1, pR);
    P(c, 'M-19-14Q0-22 19-14L14 14L17 28Q0 35-17 28L-14 14Z', '#158a94'); P(c, 'M-14 12Q0 18 14 12L15 20Q0 26-15 20Z', '#fff2dd', 3); twenty(c, 0, 1, 19);
    P(c, 'M-15-17Q0-8 15-17Q10-26 0-26Q-10-26-15-17Z', '#ffcf36');
    O(c, 0, -31, 16, 16, '#3a2230'); P(c, 'M-15-33Q0-25 15-33', null, 7); P(c, 'M-15-33Q0-25 15-33', null, 3.5, '#e2483d'); O(c, 0, -23, 5, 7, '#3a2230', 3);
    P(c, 'M-8-41q5-3 9-1', null, 3, '#7a4f63'); c.restore();
  }
  /* Energy Blast: a tall spinning funnel of wind from the hero's heel to the top of the screen. */
  function cyclone(c, h, t, k) {
    const n = 15, col = ['#ff6a4d', '#ffcf36', '#fff7e6'];
    for (let i = n; i >= 0; i--) { const q = i / n, w = (34 + 120 * q) * k, y = -30 - h * q, o = sin(t * 13 - i * .8) * (6 + 14 * q); O(c, o, y, w + 7, (w * .34 + 14) + 6, null, 9, '#1b214566'); O(c, o, y, w, w * .34 + 14, col[i % 3] + '66', 15, col[i % 3]); }
    for (let i = 0; i < 12; i++) { const q = (i / 12 + t * 1.3) % 1, a = t * 16 + i * 2, w = (34 + 120 * q) * k; O(c, cos(a) * w, -30 - h * q + sin(a) * w * .3, 9, 9, '#fff', 3, INK); }
  }
  /* The hero facing us, for the title poster and win screen. */
  function portrait(c, t) {
    c.save(); c.lineJoin = c.lineCap = 'round';
    for (const [o, col] of [[0, '#ffb01f'], [18, '#ffcf36']]) { c.beginPath(); for (let i = 0; i <= 14; i++) { const x = 40 + i * 19, y = 34 + o - i * 9 + sin(t * 5 - i * .6 + o) * i * 1.6; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.lineWidth = 34; c.strokeStyle = INK; c.stroke(); c.lineWidth = 24; c.strokeStyle = col; c.stroke(); }
    P(c, 'M70 96L128 60L160 20', null, 52); P(c, 'M70 96L128 60L160 20', null, 40, '#f6efe0'); O(c, 166, 8, 21, 26, '#e2483d', 6, INK, .6);
    P(c, 'M46 128L104 142L122 192', null, 52); P(c, 'M46 128L104 142L122 192', null, 40, '#f6efe0'); O(c, 126, 204, 22, 26, '#e2483d', 6);
    P(c, 'M52 40L100 14L92-34', null, 40); P(c, 'M52 40L100 14L92-34', null, 28, '#a8683f'); O(c, 90, -44, 23, 23, '#e2483d', 6);
    P(c, 'M-44 34Q10 14 62 34Q92 74 84 128Q40 152 2 130Q-30 90-44 34Z', '#158a94', 6); c.save(); c.translate(27, 91); c.rotate(-.1); twenty(c, 0, 0, 50); c.restore(); P(c, 'M0 114Q44 134 84 110L84 128Q40 152 4 130Z', '#fff2dd', 6);
    P(c, 'M-50 26Q4 62 62 24Q66 48 48 56Q0 76-46 54Z', '#ffcf36', 6);
    O(c, 4, -26, 60, 58, '#a8683f', 6);
    P(c, 'M-58-22Q-72-92-6-100Q22-112 50-88Q78-66 64-16Q56-44 34-56Q18-36-12-40Q-42-44-58-22Z', '#3a2230', 6); P(c, 'M42-90Q60-122 88-110Q74-100 74-80Q66-88 54-84Z', '#3a2230', 6); P(c, 'M44-94L62-78', null, 9, '#e2483d');
    P(c, 'M-60-46Q4-82 66-42', null, 17); P(c, 'M-60-46Q4-82 66-42', null, 8, '#c4834a');
    for (const x of [-22, 28]) { O(c, x, -66, 21, 16, '#7fe3d6', 6); shine(c, `M${x - 10}-70q4-6 11-6`, 5); }
    for (const x of [-20, 28]) { O(c, x, -18, 9, 13, INK, 0); O(c, x + 3, -23, 3.5, 4.5, '#fff', 0); }
    P(c, 'M-34-36L-10-34M42-36L18-34', null, 6, '#3a2230'); P(c, 'M-14 6Q6 28 28 4Q8 10-14 6Z', '#fff', 5); P(c, 'M34 4l12-4M-40 0l8 4', null, 4, '#e0906a');
    P(c, 'M-40 52L-84 62L-104 34', null, 40); P(c, 'M-40 52L-84 62L-104 34', null, 28, '#a8683f'); O(c, -112, 16, 42, 40, '#e2483d', 7);
    P(c, 'M-138 10q3-14 14-12q2-10 14-6q9-8 16 2q12-2 13 10M-138 24Q-112 38-84 24', null, 5); P(c, 'M-128 40Q-110 48-92 40', null, 9, '#fff2dd');
    c.restore();
  }

  /* Bosses, about 360 wide, centre at 0,0. a = attack swell 0..1 */
  const BOSS = [
    (c, t, a) => { // Big Kettle
      key(c, 0, -120, 0, 2 + a * .2); P(c, 'M-104-50Q-190-60-176 24Q-160 70-96 60', null, 30); P(c, 'M-104-50Q-190-60-176 24Q-160 70-96 60', null, 17, '#8f5529');
      P(c, 'M96 20Q150 14 152-40L188-62Q200 50 104 78Z', '#e4a23a', 7); O(c, 170, -52, 24, 12, INK, 0, INK, -.5);
      P(c, 'M-86-76Q-150 90-60 118H60Q150 90 86-76Z', '#f0b33f', 7); P(c, 'M-122 34Q0 74 122 34L116 72Q0 110-116 72Z', '#e2483d', 6); P(c, 'M-94-70Q0-140 94-70Q0-40-94-70Z', '#ffd56b', 7); O(c, 0, -112, 17, 14, '#e2483d', 6);
      eye(c, -40, -8, 26, sin(t) * 5, 6); eye(c, 40, -8, 26, sin(t) * 5, 6); P(c, 'M-74-46L-16-28M74-46L16-28', null, 12); P(c, a > .3 ? 'M-26 84Q0 60 26 84Q0 106-26 84Z' : 'M-30 88Q0 70 30 88', a > .3 ? INK : null, 7); shine(c, 'M-88-34q-14 34-10 60', 9);
    },
    (c, t, a) => { // Inkybrella
      for (let i = 0; i < 6; i++) { const x = -100 + i * 40, w = sin(t * 3 + i) * 22; P(c, `M${x * .7} 10Q${x + w} 60 ${x * 1.1 + w} ${124 + sin(t * 2 + i) * 12}`, null, 30); P(c, `M${x * .7} 10Q${x + w} 60 ${x * 1.1 + w} ${124 + sin(t * 2 + i) * 12}`, null, 19, i % 2 ? '#ff7eb0' : '#ff9cc4'); }
      O(c, 0, 24, 82, 62, '#ff7eb0', 7); P(c, 'M0-150V-128', null, 13); P(c, 'M-178-6Q-160-136 0-136Q160-136 178-6Q134-38 98-4Q50-38 0-4Q-50-38-98-4Q-134-38-178-6Z', '#5a4fcf', 7);
      P(c, 'M-98-4Q-84-108 0-136Q84-108 98-4Q50-38 0-4Q-50-38-98-4Z', '#ffcf52', 6); eye(c, -32, 28, 24, sin(t) * 5, 5); eye(c, 32, 28, 24, sin(t) * 5, 5); P(c, 'M-60-2L-14 10M60-2L14 10', null, 11); O(c, 0, 66, 9 + a * 9, 7 + a * 10, INK, 0);
    },
    (c, t, a) => { // Boomba, the thunder drum
      for (const s of [-1, 1]) { c.save(); c.translate(s * 120, 10); c.rotate(s * (.5 - abs(sin(t * 4 + s)) * .6)); P(c, 'M0 0V-120', null, 22); P(c, 'M0 0V-120', null, 11, '#c4834a'); O(c, 0, -128, 22, 22, '#fff2dd', 6); c.restore(); O(c, s * 124, 14, 27, 27, '#ffcf52', 6); }
      P(c, 'M-116-64V60Q-110 118 0 118Q110 118 116 60V-64Z', '#3a68d8', 7); P(c, 'M-116-40L-70 106L-22-12L22 116L70-12L104 96L116-40', null, 9, '#ffcf52'); O(c, 0, -64, 118, 46 + a * 8, '#fff2dd', 7); P(c, 'M12-98L-20-62H8L-10-32L30-72H2Z', '#ffcf52', 5);
      P(c, 'M-92 18Q0-24 92 18Q96 86 0 92Q-96 86-92 18Z', '#28499e', 6); eye(c, -38, 34, 23, 0, 5); eye(c, 38, 34, 23, 0, 5); P(c, 'M-72 4L-14 22M72 4L14 22', null, 11); P(c, 'M-24 72H24', null, 9); P(c, 'M-12 68v9M0 68v9M12 68v9', null, 5, '#fff');
    },
    (c, t, a) => { // Madam Tock
      for (const s of [-1, 1]) P(c, `M${s * 80}-60Q${s * 200} ${-110 + sin(t * 4) * 30} ${s * 176} ${60 + sin(t * 4) * 16}L${s * 146} 30L${s * 130} 80L${s * 104} 40L${s * 84} 90Z`, '#7a4fd0', 7);
      P(c, 'M-96-120L-46-92H46L96-120Q124 10 74 108Q0 146-74 108Q-124 10-96-120Z', '#a97bf0', 7); O(c, 0, -26, 82, 82, '#ffcf52', 7); O(c, 0, -26, 66, 66, '#fff8e4', 5);
      for (let i = 0; i < 12; i++) { const q = i * T / 12; O(c, 56 * sin(q), -26 - 56 * cos(q), 3.5, 3.5, INK, 0); }
      eye(c, -25, -36, 17, 0, 3); eye(c, 25, -36, 17, 0, 3); P(c, 'M-48-62L-10-50M48-62L10-50', null, 9); P(c, 'M-12-14L0 10L12-14Z', '#ff8a2b', 5);
      c.save(); c.translate(0, -26); for (const [v, l] of [[1.4, 58], [.35, 42]]) { c.save(); c.rotate(t * v); P(c, `M0 0V${-l}`, null, 7, '#e2483d'); c.restore(); } O(c, 0, 0, 7, 7, INK, 0); c.restore();
      c.save(); c.translate(0, 70); c.rotate(sin(t * 3) * .4); P(c, 'M0 0V46', null, 7); O(c, 0, 56, 18, 18, '#ffcf52', 6); c.restore();
    },
    (c, t, a) => { // The Tin Emperor
      key(c, 0, -150, sin(t) * .2, 2.4);
      for (const s of [-1, 1]) { c.save(); c.translate(s * 172, 50 + sin(t * 2.4 + s) * 22); P(c, 'M-30-30H30V24Q0 46-30 24Z', '#c23a4b', 7); P(c, 'M-14-30V-2M0-30V-2M14-30V-2', null, 6); P(c, 'M-34-42H34V-26H-34Z', '#ffcf52', 6); c.restore(); }
      P(c, 'M-118-54L-140-150L-74-104L0-168L74-104L140-150L118-54Z', '#ffcf52', 7); O(c, 0, -118, 14, 14, '#2bb6a6', 5); P(c, 'M-118-62H118Q132 70 60 116H-60Q-132 70-118-62Z', '#8fa0c4', 7); P(c, 'M-118-62H118V-34H-118Z', '#c23a4b', 6);
      P(c, 'M0-34V30', null, 5); for (const s of [-1, 1]) { P(c, `M${s * 18} 4L${s * 86}-20Q${s * 84} 30 ${s * 46} 28Q${s * 24} 26 ${s * 18} 4Z`, a > .3 ? '#ff5f4d' : '#ffe27a', 6); O(c, s * (48 + sin(t) * 6), 11, 8, 11, INK, 0); O(c, s * 100, 60, 5, 5, '#e9eeff', 0); }
      P(c, 'M-62 46Q-30 30 0 50Q30 30 62 46Q92 40 100 22Q92 84 34 70Q0 58-34 70Q-92 84-100 22Q-92 40-62 46Z', '#434a6e', 6); P(c, `M-34 86H34V${98 + a * 14}H-34Z`, INK, 0); P(c, 'M-20 86v9M0 86v9M20 86v9', null, 7, '#fff');
    },
  ];

  BOSS.push(
    (c, t, a) => { // Diggory Drill
      for (const s of [-1, 1]) { c.save(); c.translate(s * 118, 20); c.rotate(s * sin(t * 5) * .25); P(c, 'M-30-30Q0-48 30-30L34 20L18 52L6 28L-6 56L-16 28L-30 46Z', '#ffcf52', 7); c.restore(); }
      P(c, 'M-104 40Q-120-116 0-120Q120-116 104 40Q70 96 0 96Q-70 96-104 40Z', '#8a5a7a', 7); P(c, 'M-100-62Q0-150 100-62L92-34Q0-90-92-34Z', '#f2873d', 6); O(c, 0, -102, 21, 21, '#fff7c9', 6); key(c, 0, -122, 0, 1.3);
      eye(c, -40, -18, 21, 0, 5); eye(c, 40, -18, 21, 0, 5); P(c, 'M-68-44L-18-26M68-44L18-26', null, 11);
      P(c, 'M-46 20H46L0 142Z', '#aeb9d6', 7); for (let i = 0; i < 4; i++) { const q = ((t * (1.2 + a * 3) + i / 4) % 1), y = 24 + q * 104, w = 44 * (1 - (y - 20) / 122); P(c, `M${-w} ${y}Q0 ${y + 16} ${w} ${y - 6}`, null, 7, '#5d6a92'); }
    },
    (c, t, a) => { // Clara Clamshell
      const o = 26 + a * 34 + sin(t * 2) * 6; for (let i = 0; i < 5; i++) { const x = -96 + i * 48; P(c, `M${x} 60Q${x + sin(t * 3 + i) * 16} 110 ${x + sin(t * 3 + i) * 24} 136`, null, 17); P(c, `M${x} 60Q${x + sin(t * 3 + i) * 16} 110 ${x + sin(t * 3 + i) * 24} 136`, null, 8, '#62d0b8'); }
      P(c, `M-150 20Q0 ${60 + o} 150 20Q110 ${112 + o * .5} 0 ${116 + o * .5}Q-110 ${112 + o * .5}-150 20Z`, '#e46a9a', 7); P(c, `M-136 22Q0 ${-50 - o} 136 22Q0 ${86 + o}-136 22Z`, '#7a2a5a', 6); O(c, 0, 34, 42, 42, '#fff4f8', 6); O(c, -14, 20, 10, 10, '#fff', 0); eye(c, -15, 32, 9); eye(c, 15, 32, 9); P(c, 'M-8 54q8 6 16 0', null, 4);
      c.save(); c.translate(0, -o); P(c, 'M-152 22Q-178-50-118-82Q-98-124-50-112Q0-146 50-112Q98-124 118-82Q178-50 152 22Q0-34-152 22Z', '#ff8fb8', 7); P(c, 'M-96-4L-76-82M-40-14L-34-104M40-14L34-104M96-4L76-82', null, 6, '#e46a9a'); eye(c, -50, -50, 19, 0, 5); eye(c, 50, -50, 19, 0, 5); P(c, 'M-76-74L-28-60M76-74L28-60', null, 10); c.restore();
    },
    (c, t, a) => { // Grumbleglobe
      P(c, 'M-106 74H106L124 122H-124Z', '#a8483f', 7); P(c, 'M-112 92H112', null, 8, '#ffcf52'); key(c, 128, 96, PI / 2, 1.5); O(c, 0, -22, 124, 118, '#bfe8fb', 7);
      c.save(); c.beginPath(); c.arc(0, -22, 113, 0, T); c.clip(); O(c, 0, 108, 150, 64, '#fff', 0); O(c, 0, 24, 70, 80, '#f4fbff', 6); for (const s of [-1, 1]) { c.save(); c.translate(s * 64, 10); c.rotate(-s * (1.9 + sin(t * 6) * .3) * (.4 + a * .6)); O(c, 0, 32, 17, 40, '#f4fbff', 6); c.restore(); }
      O(c, 0, -8, 40, 36, '#8fb9e8', 5); eye(c, -16, -16, 14, 0, 4); eye(c, 16, -16, 14, 0, 4); P(c, 'M-36-36L-8-24M36-36L8-24', null, 9); P(c, a > .3 ? 'M-18 10H18V24H-18Z' : 'M-16 16Q0 8 16 16', a > .3 ? INK : null, 5); P(c, 'M-28-66L-20-92L0-72L20-92L28-66Z', '#ffcf52', 5);
      for (let i = 0; i < 16; i++) O(c, sin(i * 2.4 + t) * 100, -130 + ((i * 37 + t * 70) % 215), 5, 5, '#fff', 2, '#8fc3e0'); c.restore(); shine(c, 'M-92-60Q-78-98-44-116', 11);
    },
    (c, t, a) => { // Jack-in-a-Boom
      P(c, 'M-98 30H98V130H-98Z', '#2bb6a6', 7); P(c, 'M0 44L26 80L0 116L-26 80Z', '#ffcf52', 6); P(c, 'M-98 30H98V46H-98Z', '#ffcf52', 6); P(c, `M104 84h22v${-28 + sin(t * 6) * 10}`, null, 10); O(c, 126, 54 + sin(t * 6) * 10, 12, 12, '#e2483d', 5);
      const y = -50 - a * 16 + sin(t * 4) * 7; for (const [w, s] of [[24, INK], [13, '#dfe4ff']]) { c.beginPath(); for (let i = 0; i <= 6; i++) c.lineTo(i % 2 ? 30 : -30, 30 + (y + 30) * i / 6); c.lineWidth = w; c.strokeStyle = s; c.stroke(); }
      c.save(); c.translate(sin(t * 4) * 8, y); for (const s of [-1, 0, 1]) { P(c, `M${s * 40 - 30}-34Q${s * 92 - 8} ${-120 + abs(s) * 30} ${s * 112} ${-92 + abs(s) * 46}Q${s * 60 + 20}-60 ${s * 40 + 30}-34Z`, ['#ff7eb0', '#5a4fcf', '#ffcf52'][s + 1], 6); O(c, s * 112, -92 + abs(s) * 46, 13, 13, '#ffe9a0', 5); }
      O(c, 0, 0, 70, 60, '#ffdcb0', 7); eye(c, -25, -10, 18, sin(t * 2) * 4, 3); eye(c, 25, -10, 18, sin(t * 2) * 4, 3); P(c, 'M-48-38L-10-26M48-38L10-26', null, 10); P(c, `M-36 20Q0 ${40 + a * 20} 36 20Q0 ${26 - a * 8}-36 20Z`, '#fff', 6); O(c, 0, 8, 10, 9, '#e2483d', 5); c.restore();
    },
    (c, t, a) => { // The Grand Gramophone
      for (const s of [-1, 1]) { P(c, `M${s * 90} 100V136`, null, 24); P(c, `M${s * 90} 100V134`, null, 12, '#ffcf52'); } P(c, 'M-128 42H128L112 112H-112Z', '#7b3f3a', 7); P(c, 'M-112 74H112', null, 6, '#ffcf52'); key(c, -142, 76, -PI / 2, 1.5); O(c, 0, 38, 112, 27, '#262b52', 7); O(c, 0, 38, 72, 16, null, 3, '#59659c'); O(c, 30 * cos(t * 5), 38 + 7 * sin(t * 5), 12, 5, '#ffcf52', 0);
      P(c, 'M70 40Q110 6 52-20', null, 27); P(c, 'M70 40Q110 6 52-20', null, 14, '#ffcf52'); const k = 1 + a * .12 + sin(t * 8) * .015; c.save(); c.translate(0, -56); c.scale(k, k);
      let d = ''; const n = 10; for (let i = 0; i < n; i++) { const p = i * T / n, q = (i + 1) * T / n, m = (p + q) / 2; d += (d ? '' : `M${112 * cos(p)} ${92 * sin(p)}`) + `Q${150 * cos(m)} ${124 * sin(m)} ${112 * cos(q)} ${92 * sin(q)}`; } P(c, d + 'Z', '#e46a3d', 7); for (let i = 0; i < n; i++) { const p = i * T / n; P(c, `M${50 * cos(p)} ${42 * sin(p)}L${108 * cos(p)} ${88 * sin(p)}`, null, 5, '#a83f2a'); }
      O(c, 0, 0, 78, 66, '#ffb35c', 6); eye(c, -30, -18, 18, 0, 4); eye(c, 30, -18, 18, 0, 4); P(c, 'M-56-46L-12-32M56-46L12-32', null, 10); O(c, 0, 28, 20 + a * 10, 12 + a * 14, '#5a1f2e', 5); c.restore();
    },
  );

  /* Scrolling skies. Each layer is one seamless tall picture. */
  const TH = 1500;
  function rng(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; }
  function layer(W, fill, fn) { const c = document.createElement('canvas'); c.width = W; c.height = TH; const x = c.getContext('2d'); x.lineJoin = x.lineCap = 'round'; if (fill) { x.fillStyle = fill; x.fillRect(0, 0, W, TH); } fn(x, (px, py, d) => { for (const o of [-TH, 0, TH]) { if (py + o < -420 || py + o > TH + 420) continue; x.save(); x.translate(px, py + o); d(x); x.restore(); } }); return c; }
  const blob = (r, n, R, sq = 1) => { const p = Array.from({ length: n }, (_, i) => { const a = i * T / n, q = R * (.75 + r() * .45); return [q * cos(a), q * sin(a) * sq]; }); const m = (a, b) => `${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2}`; let d = 'M' + m(p[n - 1], p[0]); p.forEach((v, i) => d += `Q${v[0]} ${v[1]} ${m(v, p[(i + 1) % n])}`); return d + 'Z'; };
  const puff = (c, s, a, b) => { c.scale(s, s); P(c, 'M-90 26Q-130 20-112-10Q-90-34-60-22Q-40-66 6-54Q48-62 60-24Q104-34 116-2Q122 26 84 28Z', a, 0); P(c, 'M-90 26Q-130 20-112-10Q-40 12 116-2Q122 26 84 28Z', b, 0); };
  const clouds = (W, seed, a, b, n, al) => layer(W, null, (x, put) => { const r = rng(seed); x.globalAlpha = al; for (let i = 0; i < n; i++) { const s = .8 + r() * 1.1; put((i % 2 ? .86 + r() * .16 : r() * .16) * W, i * TH / n + r() * 80, c => puff(c, s, a, b)); } });
  const SKY = [
    W => { const r = rng(7); return [[layer(W, '#7cc05a', (x, put) => {
      for (let i = 0; i < 20; i++) { const R = 130 + r() * 120, px = r() * W, py = i * TH / 20; const ds = [1, .74, .48, .24].map(k => blob(r, 9, R * k, .8)); put(px, py, c => ds.forEach((d, j) => P(c, d, ['#8fcd5f', '#a5d86a', '#bce37a', '#d3ee8f'][j], 4, '#5da04a'))); }
      const riv = (w, col) => { x.beginPath(); for (let y = -200; y <= TH + 200; y += 20) x.lineTo(W * .5 + sin(y * T / TH) * W * .27 + sin(y * T * 3 / TH) * 30, y); x.lineWidth = w; x.strokeStyle = col; x.stroke(); }; riv(116, '#e9dba0'); riv(94, '#4fb6d8'); riv(60, '#69c8e4');
      for (let i = 0; i < 34; i++) { const s = r() < .5, px = s ? r() * W * .2 : W - r() * W * .2; put(px, r() * TH, c => { O(c, 5, 8, 22, 22, '#3c7a3a66', 0); O(c, 0, 0, 22, 22, '#3f9a4d', 0); O(c, -5, -6, 12, 12, '#62b85a', 0); }); }
      for (let i = 0; i < 9; i++) put(i % 2 ? W * (.08 + r() * .1) : W * (.82 + r() * .1), i * 166 + 40, c => { c.rotate(r() * .8 - .4); P(c, 'M-34-22H34V22H-34Z', '#e2703d', 4, '#8a3b22'); P(c, 'M-34 0H34', null, 5, '#ffb27a'); }); }), 1],
      [clouds(W, 5, '#fff', '#dff0f5', 7, .85), 2.1]]; },
    W => { const r = rng(21); return [[layer(W, '#2f5f9e', (x, put) => {
      for (let i = 0; i < 9; i++) put(r() * W, i * TH / 9, c => { c.globalAlpha = .35; P(c, blob(r, 8, 260, .5), i % 2 ? '#3b74b4' : '#264e88', 0); });
      for (let i = 0; i < 130; i++) { const s = .5 + r(); put(r() * W, r() * TH, c => P(c, `M${-26 * s} 0Q${-13 * s} ${-9 * s} 0 0Q${13 * s} ${9 * s} ${26 * s} 0`, null, 4, i % 4 ? '#5d95cc' : '#ffb58a')); }
      for (let i = 0; i < 5; i++) { const ds = [1, .7].map(k => blob(r, 8, 125 * k)); put(i % 2 ? W * .95 : W * .04, i * 300 + 90, c => { P(c, ds[0], '#f1d49a', 10, '#8fc3e0'); P(c, ds[1], '#4f9a6b', 0); O(c, -10, 10, 24, 24, '#3c7f58', 0); O(c, 25, -20, 18, 18, '#69b57c', 0); }); }
      for (let i = 0; i < 16; i++) put(r() * W, i * TH / 16 + 30, c => { const g = c.createRadialGradient(0, 0, 4, 0, 0, 62); g.addColorStop(0, '#ffc76acc'); g.addColorStop(1, '#ffc76a00'); c.fillStyle = g; c.fillRect(-62, -62, 124, 124); P(c, 'M-22 9L22 9L14 21H-14Z', '#6b3f3a', 0); P(c, 'M-11-14Q0-22 11-14V7H-11Z', '#ffe6a0', 3, '#f08a4b'); }); }), 1],
      [clouds(W, 9, '#ffd2bd', '#f5a6a0', 6, .6), 2.1]]; },
    W => { const r = rng(33); return [[layer(W, '#2c3166', (x, put) => {
      for (let i = 0; i < 46; i++) { const s = 1.6 + r() * 1.8, k = i % 3; put(r() * W, i * TH / 46, c => { c.globalAlpha = .8; puff(c, s, ['#3d447f', '#4b5394', '#353b74'][k], ['#333a70', '#404784', '#2c3166'][k]); }); }
      for (let i = 0; i < 6; i++) put(i % 2 ? W * .87 : W * .1, i * 250 + 60, c => { P(c, 'M12-90L-34 4H0L-20 92L44-22H8L34-90Z', '#ffe27a55', 0); }); }), 1.2],
      [layer(W, null, (x, put) => { for (let i = 0; i < 70; i++) put(r() * W, r() * TH, c => P(c, 'M0 0L-5 36', null, 3, '#aebcff66')); }), 6], [clouds(W, 12, '#8d97d6', '#6d77b8', 6, .6), 2.6]]; },
    W => { const r = rng(44); return [[layer(W, '#1f2a52', (x, put) => {
      const cols = ['#33406f', '#2b4a72', '#443a72', '#3a3560'], g = 150, nx = Math.ceil(W / g);
      for (let j = 0; j < 10; j++) for (let i = 0; i < nx; i++) { const w = 100 + r() * 32, h = 96 + r() * 36, k = cols[Math.floor(r() * 4)], round = r() < .2, lit = r(); put(i * g + 75, j * g + 75, c => { P(c, `M${-w / 2 + 12} ${-h / 2 + 14}h${w}v${h}h${-w}z`, '#141b3a', 0); if (round) { O(c, 0, 0, 56, 56, k, 5, '#161d3e'); O(c, 0, 0, 34, 34, '#c98a3c', 5, '#161d3e'); O(c, 0, 0, 13, 13, '#1f2a52', 0); } else { P(c, `M${-w / 2} ${-h / 2}h${w}v${h}h${-w}z`, k, 5, '#161d3e'); P(c, `M${-w / 2} 0h${w}`, null, 4, '#ffffff18'); for (let q = 0; q < 6; q++) if ((lit * 64 >> q) & 1) P(c, `M${-w / 2 + 16 + (q % 3) * 28} ${q < 3 ? -28 : 14}h14v14h-14z`, '#ffd36b', 0); } }); }
      for (let i = 0; i < nx; i += 2) P(x, `M${i * g} 0V${TH}`, null, 7, '#ffb34a44'); }), 1.1],
      [clouds(W, 15, '#5968a5', '#46538c', 6, .45), 2.4]]; },
    W => { const r = rng(55); return [[layer(W, '#12143a', (x, put) => {
      for (let i = 0; i < 150; i++) { const s = r() * 2.6 + .6; put(r() * W, r() * TH, c => O(c, 0, 0, s, s, i % 5 ? '#cfe2ff' : '#ffd98a', 0)); }
      for (const [o, col] of [[.2, '#2bd4a8'], [.52, '#5a7bff'], [.8, '#d65ad0']]) for (let k = 0; k < 9; k++) { x.beginPath(); for (let y = -20; y <= TH + 20; y += 20) x.lineTo(W * o + k * 13 + sin(y * T / TH + o * 9) * W * .13 + sin(y * T * 2 / TH + k * .1) * 40, y); x.lineWidth = 15; x.globalAlpha = .05 + .035 * (4 - abs(k - 4)); x.strokeStyle = col; x.stroke(); } x.globalAlpha = 1;
      for (let i = 0; i < 6; i++) { const ds = [1, .7].map(k => blob(r, 7, 115 * k)); put(i % 2 ? W * .95 : W * .04, i * 250 + 80, c => { P(c, ds[0], '#3a3a78', 6, '#23245a'); P(c, ds[1], '#e8efff', 0); }); } }), .9],
      [clouds(W, 18, '#7a6fd0', '#5a51a8', 5, .4), 2.2]]; },
  ];
  SKY.push(
    W => { const r = rng(66); return [[layer(W, '#f0b368', (x, put) => {
      for (let i = 0; i < 16; i++) { const ds = [1, .74, .5, .28].map(k => blob(r, 9, 210 * k, .7)); put(r() * W, i * TH / 16, c => ds.forEach((d, j) => P(c, d, ['#eaa459', '#e2924b', '#d98043', '#cd6f3c'][j], 4, '#b9622f'))); }
      for (let i = 0; i < 22; i++) put(i % 2 ? W * (.03 + r() * .16) : W * (.81 + r() * .16), i * TH / 22, c => { c.scale(.9, .9); O(c, 7, 10, 24, 12, '#a8552c77', 0); P(c, 'M0 14V-26M0 0H-16V-14M0-6H16V-20', null, 17, '#2f7a4c'); P(c, 'M0 14V-26M0 0H-16V-14M0-6H16V-20', null, 9, '#55a865'); });
      for (let i = 0; i < 7; i++) put(W * (.2 + r() * .6), i * 214 + 70, c => P(c, 'M-70 0Q-30-14 0 0T70 0M-50 18Q-20 6 0 18T50 18', null, 4, '#ffd596')); }), 1], [clouds(W, 23, '#fff3dc', '#ffdcae', 6, .55), 2.1]]; },
    W => { const r = rng(77); return [[layer(W, '#0f7f93', (x, put) => {
      for (let i = 0; i < 10; i++) put(r() * W, i * TH / 10, c => { c.globalAlpha = .4; P(c, blob(r, 8, 240, .6), i % 2 ? '#15939f' : '#0c6b82', 0); });
      for (let i = 0; i < 26; i++) { const col = ['#ff7e8a', '#ffb04d', '#c77be0', '#ff9ec4'][i % 4], s = .8 + r() * .8; put(i % 2 ? r() * W * .18 : W - r() * W * .18, i * TH / 26, c => { c.scale(s, s); if (i % 3) { P(c, 'M0 34Q0 6-20-8M0 20Q4 0 22-14M0 30V-30M-10-2Q-28-8-30-26M12-4Q16-20 10-34', null, 15, '#0a5468'); P(c, 'M0 34Q0 6-20-8M0 20Q4 0 22-14M0 30V-30M-10-2Q-28-8-30-26M12-4Q16-20 10-34', null, 9, col); } else { O(c, 0, 0, 34, 30, col, 5, '#0a5468'); P(c, 'M-20-4Q-10-16 0-4T20-4M-18 10Q-8 0 2 10T20 10', null, 4, '#0a546888'); } }); }
      for (let i = 0; i < 60; i++) { const s = 3 + r() * 9; put(r() * W, r() * TH, c => O(c, 0, 0, s, s, '#ffffff22', 2.5, '#a8ecee99')); } }), 1],
      [layer(W, null, (x, put) => { for (let i = 0; i < 5; i++) put(W * (.1 + i * .2), i * 300, c => P(c, 'M-40-380L50-380L-60 380L-170 380Z', '#c8fff01c', 0)); }), 1.5]]; },
    W => { const r = rng(88); return [[layer(W, '#dceffa', (x, put) => {
      for (let i = 0; i < 18; i++) { const s = .8 + r() * .7, px = i % 2 ? W * (.02 + r() * .25) : W * (.73 + r() * .25); put(px, i * TH / 18, c => { c.scale(s, s); P(c, 'M0-92L96 66L20 92L-90 60Z', '#a9cde6', 0); P(c, 'M0-92L96 66L20 92Z', '#7fadd2', 0); P(c, 'M0-92L40-26L16-36L2-14L-20-34L-34-34Z', '#fff', 0); }); }
      const riv = (w, col) => { x.beginPath(); for (let y = -200; y <= TH + 200; y += 20) x.lineTo(W * .5 + sin(y * T / TH + 2) * W * .13, y); x.lineWidth = w; x.strokeStyle = col; x.stroke(); }; riv(150, '#b9e1f4'); riv(118, '#9ed6f0');
      for (let i = 0; i < 12; i++) put(W * .5 + (r() - .5) * W * .2, i * 125, c => P(c, 'M-20 0L0-10L26 4', null, 4, '#dff6ff'));
      for (let i = 0; i < 26; i++) put(i % 2 ? r() * W * .3 : W - r() * W * .3, i * TH / 26 + 30, c => { O(c, 5, 7, 18, 18, '#7ba6c455', 0); O(c, 0, 0, 18, 18, '#2f7d74', 0); O(c, -3, -4, 11, 11, '#e9fbff', 0); }); }), 1],
      [layer(W, null, (x, put) => { for (let i = 0; i < 90; i++) { const s = 2 + r() * 5; put(r() * W, r() * TH, c => O(c, 0, 0, s, s, '#ffffffdd', 1.5, '#9cc6e0')); } }), 1.9]]; },
    W => { const r = rng(99); return [[layer(W, '#f38bb0', (x, put) => {
      const g = 150; for (let j = 0; j < 10; j++) for (let i = 0; i <= Math.ceil(W / g); i++) if ((i + j) % 2) put(i * g, j * g + 75, c => P(c, 'M-75-75H75V75H-75Z', '#f7a0c0', 0));
      const cols = ['#5a4fcf', '#2bb6a6', '#ffcf52', '#e2483d']; for (let i = 0; i < 12; i++) { const col = cols[i % 4], R = 62 + r() * 26; put(i % 2 ? W * (.05 + r() * .12) : W * (.83 + r() * .12), i * 125 + 40, c => { O(c, 9, 13, R, R, '#b04a7466', 0); O(c, 0, 0, R, R, '#fff7e6', 5, '#8f3560'); for (let k = 0; k < 5; k++) { const a = k * T / 5; P(c, `M0 0L${R * cos(a)} ${R * sin(a)}A${R} ${R} 0 0 1 ${R * cos(a + T / 10)} ${R * sin(a + T / 10)}Z`, col, 0); } O(c, 0, 0, R, R, null, 5, '#8f3560'); O(c, 0, 0, 9, 9, '#ffcf52', 4, '#8f3560'); }); }
      for (let i = 0; i < 70; i++) { const col = cols[i % 4]; put(r() * W, r() * TH, c => { c.rotate(i); P(c, 'M-7-3h14v6h-14z', col, 0); }); } }), 1], [clouds(W, 29, '#fff', '#ffe3ef', 6, .6), 2.1]]; },
    W => { const r = rng(111); return [[layer(W, '#242457', (x, put) => {
      for (let i = 0; i < 22; i++) { const R = 50 + r() * 90; put(r() * W, i * TH / 22, c => { O(c, 0, 0, R, R * .86, '#34347a', 0); O(c, 7, 9, R * .8, R * .67, '#1d1d4a', 0); }); }
      for (let i = 0; i < 26; i++) put(i % 2 ? W * (.03 + r() * .2) : W * (.77 + r() * .2), i * TH / 26, c => { const col = i % 3 ? '#63e6d0' : '#ff9ce0', g = c.createRadialGradient(0, -6, 3, 0, -6, 52); g.addColorStop(0, col + 'aa'); g.addColorStop(1, col + '00'); c.fillStyle = g; c.fillRect(-52, -58, 104, 104); P(c, 'M0 18V-4', null, 9, '#d9d4ff'); P(c, 'M-22-4Q0-36 22-4Z', col, 0); O(c, -6, -12, 3, 3, '#fff', 0); });
      for (let i = 0; i < 60; i++) put(r() * W, r() * TH, c => O(c, 0, 0, 2, 2, '#cfe2ff', 0)); }), .9], [clouds(W, 31, '#5a55a8', '#46418c', 5, .4), 2.2]]; },
  );
  const toys = {}, white = {};
  for (const k in TOY) { toys[k] = sprite(...TOY[k]); white[k] = whiten(toys[k]); }
  /* The comet he grows from sparks: a jagged ice crystal with a streaming tail. a = the way it is heading. */
  function comet(c, r, a, t) {
    c.save(); c.rotate(a + PI / 2); c.lineJoin = 'round';
    for (const [w, l, col] of [[1.05, 5, '#7b5cff66'], [.75, 4, '#c58bffaa'], [.4, 3, '#ffffffcc']]) { c.beginPath(); c.moveTo(-r * w, 0); c.quadraticCurveTo(-r * .3 + sin(t * 17) * r * .3, r * l * .6, sin(t * 11) * r * .4, r * l); c.quadraticCurveTo(r * .3 + sin(t * 17) * r * .3, r * l * .6, r * w, 0); c.fillStyle = col; c.fill(); }
    c.rotate(t * 3); c.scale(r / 40, r / 40); P(c, 'M-8-42L22-34L42-6L30 26L4 42L-30 32L-42 2L-28-26Z', '#8f7bff', 5); P(c, 'M-8-42L22-34L6-8L-28-26Z', '#d9ceff', 0); P(c, 'M42-6L30 26L10 14L6-8Z', '#6a53e0', 0); P(c, 'M-42 2L-28-26L6-8L10 14L-30 32Z', '#b3a2ff', 0); P(c, 'M-8-42L22-34L42-6L30 26L4 42L-30 32L-42 2L-28-26Z', null, 5); c.restore();
  }
  const SH = {
    gust: sprite(44, 44, c => { P(c, 'M-18 10Q0-30 18 10Q0-8-18 10Z', '#eafffb', 4, '#17a3a3'); }), storm: sprite(64, 60, c => { P(c, 'M-28 16Q0-46 28 16Q0-10-28 16Z', '#fff', 5, '#ff9d2e'); }),
    fan: sprite(34, 40, c => { P(c, 'M0-16L11 4L0 14L-11 4Z', '#ffe27a', 4, '#e2703d'); }), swift: sprite(48, 40, c => { P(c, 'M0-15L22 10L5 4L0 14L-5 4L-22 10Z', '#fff', 3.5, '#e2486f'); }),
    zap: sprite(26, 84, c => { P(c, 'M5-38L-7-6H4L-5 38', null, 10, '#4a6cff'); P(c, 'M5-38L-7-6H4L-5 38', null, 5, '#fff'); }), wave: sprite(130, 60, c => { P(c, 'M-60 18Q0-44 60 18Q0-10-60 18Z', '#8ff5cfd0', 5, '#1f9d74'); }),
    foe: sprite(40, 40, c => { O(c, 0, 0, 15, 15, '#ff3d6e', 4, '#fff'); O(c, -4, -4, 5, 5, '#ffd0dc', 0); }),
    spark: sprite(44, 48, c => { P(c, 'M0-20L13-3L0 20L-13-3Z', '#b9a6ff', 4); P(c, 'M0-20L4-3L0 20L-13-3Z', '#eee8ff', 0); P(c, 'M0-20L13-3L0 20L-13-3Z', null, 4); }), heart: sprite(56, 52, c => { P(c, 'M0 20Q-34-4-20-17Q-8-24 0-10Q8-24 20-17Q34-4 0 20Z', '#ff4f6d', 4); shine(c, 'M-15-6q0-6 5-7'); }),
    boomer: sprite(60, 60, c => { P(c, 'M-24 20Q-22-22 0-24Q22-22 24 20Q16 24 12 14Q8-4 0-4Q-8-4-12 14Q-16 24-24 20Z', '#ff9d2e', 4); P(c, 'M-20 10l7 2M20 10l-7 2', null, 4, '#fff'); }),
    cracker: sprite(36, 56, c => { P(c, 'M-9-14H9V20H-9Z', '#e2483d'); P(c, 'M-12-14L0-27L12-14Z', '#ffcf52'); P(c, 'M-9-2H9M-9 9H9', null, 3, '#fff'); }), chip: sprite(26, 26, c => O(c, 0, 0, 8, 8, '#ffcf52', 3, '#e2483d')),
    chick: sprite(60, 64, c => { O(c, 0, 8, 19, 18, '#ffe14d'); O(c, 0, -10, 15, 14, '#ffe14d'); P(c, 'M-18 6Q-28 2-26 16L-16 16ZM18 6Q28 2 26 16L16 16Z', '#ffc52e', 3); O(c, -5, -12, 2.6, 3.4, INK, 0); O(c, 5, -12, 2.6, 3.4, INK, 0); P(c, 'M-5-6H5L0 1Z', '#ff8a2b', 2.5); P(c, 'M0-24q-2-8 5-8', null, 3); }),
    bubble: sprite(110, 110, c => { O(c, 0, 0, 46, 46, '#bff4ff55', 5, '#eafdff'); O(c, 0, 0, 50, 50, null, 2.5, INK + '88'); shine(c, 'M-30-12Q-24-30-8-34', 7); }),
    glow: sprite(64, 76, c => { P(c, 'M-10-30H10', null, 7); P(c, 'M-20-20H20L24 22H-24Z', '#fff0a8', 5); P(c, 'M0 14Q-12 4 0-12Q12 4 0 14Z', '#ff8a2b', 0); P(c, 'M-26 24H26', null, 9, '#d98a2b'); }),
    medal: sprite(60, 70, c => { P(c, 'M-16-32L-4 2H4L16-32L4-26H-4Z', '#3f7fd6', 4); O(c, 0, 12, 19, 19, '#ffcf36', 4); P(c, 'M0 1L3 9L11 9L5 14L7 22L0 17L-7 22L-5 14L-11 9L-3 9Z', '#fff7e6', 0); }),
    key: sprite(50, 50, c => key(c, 0, 14, 0, 1.2)),
  };
  // Toy boxes: a tin present on a little parachute, with a picture of the power inside.
  const ICON = {
    shield: c => P(c, 'M0-15L14-9Q14 8 0 16Q-14 8-14-9Z', '#3cb6b0', 3.5), magnet: c => { P(c, 'M-11-12V2Q-10 14 0 14Q10 14 11 2V-12', null, 12); P(c, 'M-11-12V2Q-10 14 0 14Q10 14 11 2V-12', null, 6.5, '#e2483d'); P(c, 'M-11-13v3M11-13v3', null, 6.5, '#fff'); },
    team: c => { for (const s of [-1, 1]) { O(c, s * 9, 8, 7, 8, '#158a94', 3); O(c, s * 9, -5, 7, 7, '#a8683f', 3); } }, slow: c => { P(c, 'M-11-14H11L2 0L11 14H-11L-2 0Z', '#fff', 3.5); P(c, 'M-6 12L0 4L6 12Z', '#ffcf36', 0); },
    burst: c => { c.font = '24px "Titan One","Arial Black",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = INK; c.fillText('20', 0, 1); }, tops: c => { P(c, 'M-2-15h4v7h-4z', '#d9a53a', 3); P(c, 'M-14-6Q0-14 14-6Q10 6 0 16Q-10 6-14-6Z', '#f7b733', 3.5); },
  };
  const box = k => sprite(80, 112, c => { P(c, 'M-34-14Q-32-50 0-50Q32-50 34-14Q0-26-34-14Z', '#ff7eb0', 4); P(c, 'M-33-15L-22 4M33-15L22 4', null, 2.5); P(c, 'M-26 2H26V50H-26Z', '#fff7e6', 5); P(c, 'M-30-2H30V8H-30Z', '#ffcf36', 4); c.translate(0, 29); c.scale(.95, .95); ICON[k](c); });
  const BOX = Object.fromEntries(Object.keys(ICON).map(k => [k, box(k)]));
  try { document.fonts.load('24px "Titan One"', '20').then(() => BOX.burst = box('burst'), () => {}); } catch { } // redraw the 20 once its font is in
  const spin = sprite(64, 64, c => { O(c, 0, 0, 26, 26, '#f7b733', 5); for (let i = 0; i < 3; i++) { c.rotate(T / 3); P(c, 'M0 0Q14-4 20-16', null, 6, '#e2483d'); } O(c, 0, 0, 7, 7, '#fff7e6', 4); });
  SH.star = sprite(44, 44, c => P(c, 'M0-18L5-6L18-5L8 4L11 17L0 10L-11 17L-8 4L-18-5L-5-6Z', '#ffcf36', 4)); SH.mini = sprite(20, 24, c => P(c, 'M0-9L6 0L0 9L-6 0Z', '#7fe3d6', 3));
  return { BOX, spin, INK, T, toys, white, SH, hero, cyclone, comet, portrait, BOSS, SKY, TH, P, O, sprite };
})();
