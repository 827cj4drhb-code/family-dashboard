/* The twenty creatures of Whistlewood. Each is drawn in a 200 by 200 box, standing on y = 190 and facing right.
   kind: sun, rain or wind. likes: the puzzle it asks. song: which leaves (0 to 3) to tap. area: where it lives. */
const Creatures = (() => {
  const INK = '#2a1f3d';
  let c, shut;
  const el = (x, y, rx, ry = rx) => `M${x - rx} ${y}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0z`;
  const petal = (x, y, deg, len, w) => {
    const a = deg * Math.PI / 180, ux = Math.cos(a), uy = Math.sin(a), q = (l, s) => `${(x + ux * l - uy * s).toFixed(1)} ${(y + uy * l + ux * s).toFixed(1)}`;
    return `M${q(0, 0)}C${q(len * .25, w)} ${q(len * .95, w)} ${q(len, 0)}C${q(len * .95, -w)} ${q(len * .25, -w)} ${q(0, 0)}z`;
  };
  // Outline, flat colour, a shadow on the lower right and a light edge on the upper left.
  function f(d, col, o = {}) {
    const p = new Path2D(d);
    c.lineJoin = c.lineCap = 'round'; c.lineWidth = o.w ?? 7; c.strokeStyle = INK; if (c.lineWidth) c.stroke(p);
    c.fillStyle = col; c.fill(p); c.save(); c.clip(p);
    const edge = (dx, dy, s) => { const q = new Path2D(); q.rect(-100, -100, 400, 400); q.addPath(p, new DOMMatrix().translate(dx, dy)); c.fillStyle = s; c.fill(q, 'evenodd'); };
    const k = o.k ?? 1; if (k) { edge(-9 * k, -10 * k, 'rgba(58,16,92,.2)'); edge(4 * k, 5 * k, 'rgba(255,255,255,.34)'); }
    if (o.in) o.in(); c.restore();
  }
  const n = (d, col) => { c.fillStyle = col; c.fill(new Path2D(d)); };
  const l = (d, col = INK, w = 5) => { c.lineJoin = c.lineCap = 'round'; c.lineWidth = w; c.strokeStyle = col; c.stroke(new Path2D(d)); };
  function eye(x, y, r = 9) {
    if (shut) return l(`M${x - r} ${y}q${r} ${r} ${2 * r} 0`, INK, 4.5);
    n(el(x, y, r * .86, r), INK); n(el(x + r * .25, y - r * .38, r * .34), '#fff'); n(el(x - r * .25, y + r * .4, r * .17), '#fff');
  }
  const eyes = (x1, x2, y, r) => { eye(x1, y, r); eye(x2, y, r); };
  const cheek = (x, y, col = '#ff8f7d') => { c.globalAlpha = .6; n(el(x, y, 9, 6), col); c.globalAlpha = 1; };
  const smile = (x, y, w = 8) => l(`M${x - w} ${y}q${w} ${w} ${2 * w} 0`, INK, 4);
  const feet = (a, b, col, y = 184, r = 15) => { f(el(a, y, r, 9), col, { k: .5 }); f(el(b, y, r, 9), col, { k: .5 }); };

  const LIST = [
    { id: 'echidaisy', name: 'Echidaisy', kind: 'sun', likes: 'graph', move: 'Petal Pop', song: [0, 2, 3], area: -1, about: 'Its back opens like a daisy when the sun is out.', draw() {
      feet(78, 124, '#a8643c');
      for (let i = 0; i < 9; i++) f(petal(88, 126, 150 + i * 21, 78, 19), '#fff4dd', { k: .6 });
      for (let i = 0; i < 7; i++) f(petal(90, 130, 158 + i * 24, 54, 16), '#ffc9a6', { k: .6 });
      f('M52 150Q50 102 98 100Q140 100 150 132Q176 140 182 150Q170 160 146 160Q134 186 96 186Q54 186 52 150z', '#c9814f');
      n(el(92, 168, 26, 13), '#e6b184'); n(el(181, 150, 6, 5), INK); eye(132, 134, 9); cheek(122, 152); } },
    { id: 'drizzlewig', name: 'Drizzlewig', kind: 'rain', likes: 'measure', move: 'Cloud Flop', song: [3, 1, 2], area: -1, about: 'A platypus with a small cloud for hair. It rains when it laughs.', draw() {
      f('M52 150Q14 150 12 172Q30 190 66 176z', '#56577f', { in: () => l('M20 168L60 156M26 180L64 166', '#3d3d66', 3) });
      feet(78, 124, '#f2a65a');
      f('M50 140Q50 92 102 92Q152 92 152 142Q152 186 100 186Q50 186 50 140z', '#7476a8'); n(el(98, 166, 30, 18), '#b9bbe0');
      f('M108 130Q142 116 178 130Q190 140 176 148Q140 156 110 148Q98 140 108 130z', '#f2a65a'); n(el(140, 131, 3), INK); n(el(152, 131, 3), INK);
      eyes(98, 130, 119, 9); cheek(84, 134);
      f('M46 90Q24 80 38 60Q36 36 64 40Q76 14 104 26Q130 12 144 38Q170 38 164 64Q176 82 152 90Q140 100 124 90Q108 102 94 91Q66 104 46 90z', '#f4fbff', { k: 1.3 });
      for (const [x, y] of [[40, 116], [166, 112], [30, 136]]) n(`M${x} ${y - 9}q8 12 0 16q-8 -4 0 -16z`, '#4aa9e0'); } },
    { id: 'whiffle', name: 'Whiffle', kind: 'wind', likes: 'flash', move: 'Fluff Puff', song: [1, 3, 0], area: -1, about: 'Made of seed fluff. One big sneeze and it floats away.', draw() {
      l('M84 180v10M112 180v10', '#e08a3c', 7);
      for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283, r = 78 + (i % 2) * 9, x = 100 + Math.cos(a) * r, y = 108 + Math.sin(a) * r * .92; l(`M100 108L${x} ${y}`, '#cfd9d2', 3); n(el(x, y, 6), '#fff'); }
      f(el(100, 112, 60, 64), '#f1ece0', { k: 1.2 }); f('M62 74Q70 44 84 66Q100 50 116 66Q130 44 138 74Q118 88 100 84Q82 88 62 74z', '#8a9f8e', { w: 5, k: .5 });
      n(el(80, 110, 23), '#fff'); n(el(120, 110, 23), '#fff'); eyes(82, 118, 110, 13); f('M92 124h16l-8 15z', '#f2a03d', { w: 4, k: .4 });
      for (const [x, y] of [[84, 152], [100, 158], [116, 152]]) l(`M${x - 6} ${y}q6 7 12 0`, '#b9b19c', 4); } },

    { id: 'buttonbug', name: 'Buttonbug', kind: 'sun', likes: 'shape', move: 'Button Bounce', song: [0, 0, 2], area: 0, about: 'It polishes its button shell each morning.', draw() {
      l('M60 176l-8 12M92 180v10M124 176l8 12', INK, 7); l('M142 100Q150 70 168 72M152 108Q170 88 184 96', INK, 5); n(el(168, 72, 6), INK); n(el(184, 96, 6), INK);
      f(el(146, 134, 34, 32), '#3f3157'); f(el(88, 122, 70, 64), '#e9503f', { k: 1.3 }); l(el(88, 122, 52, 47), '#b73128', 5);
      for (const [x, y] of [[72, 106], [104, 106], [72, 138], [104, 138]]) f(el(x, y, 9), '#6d1d22', { w: 3, k: .3 });
      l('M72 106L104 138M104 106L72 138', '#ffe3a8', 6);
      n(el(150, 130, 11, 13), '#fff'); n(el(171, 130, 8, 12), '#fff'); eyes(152, 171, 131, 7); l('M150 152q9 6 18 0', '#fff', 4); } },
    { id: 'brollyfrog', name: 'Brollyfrog', kind: 'rain', likes: 'line', move: 'Splash Hop', song: [2, 1, 2], area: 0, about: 'It sails on puddles in an old umbrella.', draw() {
      l('M98 30v140', INK, 13); l('M98 30v140', '#a86d3a', 6);
      f('M50 126Q48 78 100 78Q152 78 150 126Q150 156 100 156Q50 156 50 126z', '#7dbb4b'); n(el(100, 138, 34, 17), '#dff0b4');
      f(el(70, 74, 20), '#7dbb4b', { k: .7 }); f(el(130, 74, 20), '#7dbb4b', { k: .7 }); n(el(71, 73, 13), '#fff'); n(el(131, 73, 13), '#fff'); eyes(74, 134, 74, 9);
      l('M72 110Q100 132 130 110'); cheek(62, 108); cheek(140, 108);
      f('M14 136Q32 126 48 138Q66 126 84 138Q100 126 118 138Q136 126 152 138Q170 126 186 136Q176 190 100 190Q24 190 14 136z', '#f0c13c', { in: () => { n('M48 138Q66 126 84 138Q86 170 100 190Q56 186 48 138z', '#e2574c'); n('M118 138Q136 126 152 138Q146 182 100 190Q114 170 118 138z', '#e2574c'); } }); } },
    { id: 'kitelet', name: 'Kitelet', kind: 'wind', likes: 'mirror', move: 'Loop Swoop', song: [3, 3, 1], area: 0, about: 'It learned to fly by watching kites.', draw() {
      l('M84 142Q50 150 52 168Q56 186 24 184', INK, 5); for (const [x, y, r] of [[60, 152, 20], [50, 172, -30], [28, 184, 10]]) { f(petal(x, y, r, 17, 9), '#f6c544', { w: 4, k: .3 }); f(petal(x, y, r + 180, 17, 9), '#f6c544', { w: 4, k: .3 }); }
      f('M100 8L172 78L100 162L28 78z', '#33a6a6', { k: 1.2, in: () => { n('M100 8L172 78L100 78z', '#f4f0df'); n('M28 78L100 78L100 162z', '#ef6a4e'); l('M100 8V162M28 78H172', '#1c6f74', 4); } });
      f('M62 82Q62 48 100 48Q138 48 138 82Q138 116 100 116Q62 116 62 82z', '#fdf6e3', { w: 5 }); eyes(84, 118, 78, 9); f('M92 90h20l-10 13z', '#f2a03d', { w: 4, k: .3 }); cheek(74, 94); cheek(128, 94); } },
    { id: 'scrollop', name: 'Scrollop', kind: 'sun', likes: 'clue', move: 'Warm Roll', song: [0, 1, 0], area: 0, about: 'It smells of warm buns. It is very shy.', draw() {
      l('M148 122Q146 96 138 88M164 122Q172 98 182 94', INK, 5); n(el(138, 88, 6), INK); n(el(182, 94, 6), INK);
      f('M22 176Q40 164 96 168Q126 168 128 142Q130 116 156 116Q184 118 182 148Q178 190 128 190H34Q12 190 22 176z', '#f3dcb0');
      f(el(82, 116, 62, 58), '#c98442', { k: 1.3 }); l('M134 134Q116 168 74 164Q32 154 34 112Q40 72 84 74Q122 80 116 118Q106 146 76 138Q56 128 64 106Q78 92 92 106Q96 118 84 120', '#7c431f', 7);
      l('M40 82Q52 92 46 104M70 62Q76 76 90 74M112 70Q110 84 122 92', '#fff6e4', 9);
      eyes(148, 170, 140, 8); smile(162, 156, 6); cheek(142, 156); } },

    { id: 'mopfish', name: 'Mopfish', kind: 'rain', likes: 'graph', move: 'Mop Spin', song: [1, 2, 1, 3], area: 1, about: 'It walks on its fins and cleans the creek bed.', draw() {
      f('M44 122Q12 88 10 112Q16 126 8 148Q20 164 50 140z', '#3d86c6'); f('M76 170L62 190H92zM118 170L110 190H140z', '#3d86c6', { k: .5 });
      f('M36 130Q48 78 106 78Q170 80 178 130Q168 180 104 182Q48 180 36 130z', '#5aa9e6'); n('M60 156Q110 186 160 152Q140 182 104 180Q74 180 60 156z', '#d9f0fb');
      l('M62 124q9 8 0 18M78 116q10 12 0 28', '#3d86c6', 5); eyes(120, 154, 128, 10); smile(138, 148, 9); cheek(108, 146);
      for (let i = 0; i < 8; i++) f(petal(104 + i * 3, 64, 166 - i * 21, 56 + (i % 2) * 8, 13), i % 2 ? '#ffe1a3' : '#f6c464', { w: 5, k: .5 }); f(el(112, 62, 22, 15), '#b5532f', { k: .5 }); } },
    { id: 'pelikettle', name: 'Pelikettle', kind: 'rain', likes: 'measure', move: 'Steam Blast', song: [2, 2, 0, 1], area: 1, big: 1, about: 'Its big beak pours warm tea. It likes to give rides.', draw() {
      l('M76 176v10M110 176v10', '#e39a35', 8); feet(80, 116, '#f2b04a', 187, 14);
      l('M34 86Q4 84 8 118Q12 146 42 140', INK, 20); l('M34 86Q4 84 8 118Q12 146 42 140', '#8fb7c4', 8);
      f('M32 126Q30 72 92 72Q142 74 142 126Q140 180 88 180Q34 180 32 126z', '#dceff2', { k: 1.3, in: () => l('M30 140Q90 160 146 138', '#4d93a8', 8) });
      f('M62 122Q84 104 104 124Q102 152 76 156Q52 148 62 122z', '#a8d0da', { k: .6 });
      f('M100 84Q96 44 124 42Q152 44 148 78Q146 100 124 100Q102 100 100 84z', '#dceff2');
      f('M138 64Q176 70 194 52Q196 62 190 70Q180 118 146 96Q132 84 138 64z', '#f2a03d'); l('M140 74Q176 82 192 62', '#b9661c', 4);
      f('M104 46Q124 26 146 48z', '#4d93a8', { k: .5 }); f(el(125, 30, 8), '#f2a03d', { w: 5, k: .3 }); eye(128, 66, 8); cheek(118, 82);
      l('M182 40q-8 -9 0 -16t0 -16', '#fff', 5); } },
    { id: 'swishstalk', name: 'Swishstalk', kind: 'wind', likes: 'line', move: 'Reed Sweep', song: [3, 0, 3, 2], area: 1, about: 'When it stands still, you think it is a reed.', draw() {
      l('M84 140V188M112 140V188', INK, 10); l('M84 140V188M112 140V188', '#c98b4a', 5); l('M76 189h20M104 189h20', INK, 7);
      for (const a of [200, 184, 168]) f(petal(70, 128, a, 62, 12), '#4f9b6c', { w: 5, k: .5 });
      f('M50 126Q62 92 104 104Q120 98 112 72Q104 42 122 30Q150 24 150 48Q148 66 138 72Q134 88 144 110Q144 150 100 150Q60 152 50 126z', '#7cc08d');
      f('M108 32Q98 2 120 2Q138 4 134 30z', '#7a4a2b', { k: .6 }); l('M120 2v-6', INK, 5); f('M146 42L192 50L146 58z', '#f0b545', { w: 5, k: .4 }); eye(134, 46, 8); cheek(126, 60);
      f('M70 120Q96 104 122 124Q104 146 78 138z', '#4f9b6c', { w: 5, k: .6 }); } },
    { id: 'skinkle', name: 'Skinkle', kind: 'sun', likes: 'days', move: 'Blue Blep', song: [0, 2, 0, 3], area: 1, about: 'It naps on warm rocks. Look for its blue tongue!', draw() {
      f('M62 160Q20 170 12 130Q10 104 30 106Q34 140 66 130z', '#d98b3f'); feet(64, 128, '#b96d2c', 182, 16);
      f('M44 150Q46 112 96 112Q128 112 134 128Q140 186 90 184Q44 184 44 150z', '#eda95a', { in: () => { for (const x of [58, 82, 106]) n(`M${x} 100q12 40 -2 90h12q14 -44 2 -90z`, '#9c5426'); } });
      f('M170 138Q186 142 190 156Q182 166 170 152z', '#3a7fe0', { w: 5, k: .4 });
      f('M96 122Q96 82 138 84Q182 88 182 122Q178 148 136 148Q98 148 96 122z', '#f4bb6c'); n('M108 138Q140 152 172 136Q160 148 136 148Q118 148 108 138z', '#fff0cf');
      eyes(126, 160, 112, 10); l('M126 132Q150 144 174 130'); cheek(112, 128); l('M116 94q8 -8 16 -4M150 90q10 -2 16 6', '#9c5426', 6); } },

    { id: 'thumperoo', name: 'Thumperoo', kind: 'sun', likes: 'path', move: 'Ground Thump', song: [0, 0, 1, 2], area: 2, big: 1, about: 'As strong as red rock. It can jump right over a house.', draw() {
      f('M66 158Q20 160 8 186Q40 196 84 180z', '#b5482e'); f('M58 186Q60 142 96 146L104 176Q140 172 146 188z', '#c9583a');
      f('M58 146Q54 92 98 84Q138 88 138 138Q138 180 96 180Q60 178 58 146z', '#d96b45', { k: 1.3 }); f('M80 138Q104 150 128 136Q132 172 104 174Q80 172 80 138z', '#f3b184', { k: .6 });
      f('M116 102Q148 100 150 118Q140 126 118 120z', '#d96b45', { k: .5 });
      f('M88 42Q64 6 82 2Q102 8 106 40z', '#d96b45', { k: .6 }); f('M118 38Q116 2 134 2Q148 12 134 44z', '#d96b45', { k: .6 });
      f('M78 66Q78 34 114 34Q140 36 148 58Q168 62 166 76Q158 90 124 92Q80 94 78 66z', '#e57a50'); n(el(162, 67, 7, 6), INK); eye(126, 60, 9); smile(146, 80, 7); cheek(112, 78);
      l('M70 108l12 8l-6 12M118 156l8 -8', '#8e3522', 4); } },
    { id: 'tumbletuft', name: 'Tumbletuft', kind: 'wind', likes: 'flash', move: 'Dizzy Roll', song: [3, 2, 1, 0], area: 2, about: 'It rolls all day and never feels dizzy.', draw() {
      for (let i = 0; i < 18; i++) f(petal(100, 112, i * 20 + 6, 78 + (i % 3) * 7, 9), i % 2 ? '#dcb257' : '#bd8a35', { w: 5, k: .4 });
      f(el(100, 112, 56), '#c9973f', { k: 1.2, in: () => { for (const d of ['M50 90Q90 60 150 100', 'M46 120Q90 150 156 126', 'M70 60Q50 120 92 168', 'M128 62Q156 110 112 168', 'M60 76Q110 90 150 146']) l(d, '#8f6220', 5); } });
      f(el(104, 114, 37, 31), '#4a3320', { w: 4, k: 0 }); n(el(90, 112, 12), '#ffe9a8'); n(el(120, 112, 12), '#ffe9a8'); eyes(91, 121, 112, 8); l('M96 130q9 7 18 0', '#ffe9a8', 4);
      f(petal(82, 48, -110, 30, 9), '#8fae4e', { w: 4, k: .4 }); f(petal(84, 48, -60, 26, 8), '#8fae4e', { w: 4, k: .4 }); } },
    { id: 'thorndew', name: 'Thorndew', kind: 'rain', likes: 'shape', move: 'Dew Shower', song: [1, 1, 3, 2], area: 2, about: 'It keeps drops of dew on its thorns to share.', draw() {
      f('M56 158Q14 164 10 128Q28 142 60 132z', '#a9793f'); feet(66, 126, '#8b5c2c', 182, 16);
      for (const [x, y, a] of [[56, 124, 215], [74, 112, 245], [96, 106, 265], [118, 92, 262], [138, 78, 275], [158, 84, 300], [44, 148, 195]]) f(petal(x, y, a, 34, 9), '#f2dfae', { w: 5, k: .4 });
      f('M44 150Q50 108 100 104Q112 76 146 76Q184 80 184 112Q180 138 144 140Q140 186 92 184Q42 184 44 150z', '#cf9a55', { k: 1.2, in: () => { n(el(74, 140, 14, 10), '#8b5c2c'); n(el(106, 128, 11, 8), '#8b5c2c'); n(el(90, 176, 34, 14), '#f5dfb0'); } });
      eyes(136, 166, 106, 9); smile(154, 122, 8); cheek(126, 122);
      for (const [x, y] of [[36, 102], [60, 78], [93, 70], [113, 56], [141, 42], [176, 52]]) f(`M${x} ${y - 11}q11 14 0 20q-11 -6 0 -20z`, '#79d3f2', { w: 4, k: .4 }); } },
    { id: 'galahoo', name: 'Galahoo', kind: 'sun', likes: 'days', move: 'Dawn Shout', song: [2, 3, 2, 0], area: 2, about: 'Its loud song wakes the sun up. It hides at noon.', draw() {
      l('M88 176v12M112 176v12', INK, 7); f('M66 150L40 188L84 176z', '#8d93ab', { k: .5 });
      for (let i = 0; i < 5; i++) f(petal(100, 52, 210 + i * 24, 50, 11), ['#ffcf4d', '#ffb13d', '#ff8f45', '#ffb13d', '#ffcf4d'][i], { w: 5, k: .5 });
      f('M54 110Q50 42 104 42Q154 46 150 112Q150 180 102 180Q56 178 54 110z', '#f0778f', { k: 1.3 }); n('M58 76Q80 40 130 50Q148 62 148 86Q100 66 58 76z', '#ffd3d3');
      f('M58 104Q92 110 96 160Q72 172 56 148z', '#b3b9cf', { k: .7 }); l('M68 124q12 2 16 14M66 140q10 2 14 12', '#8d93ab', 4);
      eyes(106, 142, 88, 10); f('M114 98Q128 90 142 100Q146 120 128 130Q112 118 114 98z', '#efe4cf', { w: 5, k: .5 }); cheek(98, 108, '#d23c5d'); } },

    { id: 'lampwing', name: 'Lampwing', kind: 'wind', likes: 'mirror', move: 'Glow Flutter', song: [3, 1, 3, 1], area: 3, about: 'A moth with a paper lamp for a tummy.', draw() {
      for (const s of [-1, 1]) { c.save(); c.translate(100, 0); c.scale(s, 1); f('M14 88Q40 26 84 36Q104 66 74 100Q96 124 70 150Q36 156 14 116z', '#6f63c9', { k: s, in: () => { n(el(66, 66, 15), '#f6b8d8'); n(el(66, 66, 7), '#fff4c9'); n(el(58, 126, 10), '#f6b8d8'); } }); l('M8 44Q16 14 38 12', INK, 5); for (let i = 0; i < 4; i++) l(`M${14 + i * 6} ${26 - i * 4}l8 6`, INK, 4); c.restore(); }
      f('M74 110Q72 178 100 186Q128 178 126 110z', '#ffd873', { in: () => { for (const y of [126, 142, 158, 172]) l(`M66 ${y}Q100 ${y + 12} 134 ${y}`, '#e39a35', 4); } });
      f(el(100, 78, 36, 34), '#efe8ff'); eyes(86, 114, 78, 11); smile(100, 94, 6); cheek(74, 92); cheek(126, 92); } },
    { id: 'capkin', name: 'Capkin', kind: 'rain', likes: 'clue', move: 'Spore Snore', song: [1, 0, 2, 1], area: 3, about: 'It shakes its cap to make soft blue rain.', draw() {
      f('M62 166Q16 176 18 138Q24 118 42 128Q32 150 66 148z', '#8f86a8', { k: .6 }); feet(82, 122, '#7b7196', 185, 13);
      f('M58 132Q58 96 102 96Q146 96 146 132Q148 186 102 186Q56 186 58 132z', '#b9b0cf'); n(el(102, 164, 26, 18), '#f0eaf7');
      n(el(84, 124, 16), '#f6f1ff'); n(el(122, 124, 16), '#f6f1ff'); eyes(86, 120, 124, 11); n(el(103, 138, 6, 5), '#e5688b'); smile(103, 146, 6);
      f('M16 98Q14 22 100 18Q186 22 184 98Q160 112 136 100Q118 114 98 102Q78 114 60 102Q38 112 16 98z', '#2fa7b5', { k: 1.5, in: () => { for (const [x, y, r] of [[60, 58, 14], [104, 42, 11], [142, 68, 15], [92, 82, 9], [34, 84, 8]]) n(el(x, y, r, r * .8), '#c9fbf0'); } }); } },
    { id: 'starquoll', name: 'Starquoll', kind: 'sun', likes: 'path', move: 'Comet Dash', song: [2, 0, 3, 0], area: 3, about: 'Its spots light up so the stars can see it.', draw() {
      f('M58 140Q10 140 12 84Q14 62 32 72Q30 112 70 120z', '#53406f', { in: () => { for (const [x, y] of [[20, 86], [28, 110], [44, 124]]) n(el(x, y, 5), '#ffe58a'); } }); feet(70, 128, '#3f2f59', 183, 14);
      f('M46 142Q50 108 98 108Q142 108 144 142Q146 184 98 184Q46 184 46 142z', '#6b5389', { in: () => { for (const [x, y, r] of [[62, 138, 7], [82, 126, 6], [84, 150, 8], [62, 162, 5], [108, 164, 6]]) { let d = ''; for (let i = 0; i < 10; i++) { const a = i * .628 - 1.57, q = i % 2 ? r * .55 : r * 1.35; d += `${i ? 'L' : 'M'}${x + Math.cos(a) * q} ${y + Math.sin(a) * q}`; } n(d + 'z', '#ffe58a'); } } });
      f('M98 76Q84 36 106 42Q122 50 124 72z', '#6b5389', { k: .5 }); f('M146 72Q152 38 170 48Q178 62 166 82z', '#6b5389', { k: .5 });
      f('M88 102Q88 64 134 64Q176 68 178 98Q192 106 186 116Q172 132 134 134Q90 134 88 102z', '#7d64a0'); n('M130 116Q160 108 184 112Q170 132 134 134Q122 128 130 116z', '#f3e6f5');
      n(el(185, 108, 7, 6), '#ff8aa0'); eyes(128, 160, 98, 10); smile(166, 120, 6); n(el(110, 80, 4), '#ffe58a'); n(el(142, 74, 5), '#ffe58a'); } },
    { id: 'twigmouth', name: 'Twigmouth', kind: 'wind', likes: 'flash', move: 'Hush Gust', song: [1, 3, 2, 3], area: 3, about: 'It acts like a branch. Then it yawns, and you jump!', draw() {
      f('M10 176Q100 164 192 178Q192 190 180 190H22Q8 188 10 176z', '#5b4a55', { k: .5 }); f(petal(170, 176, -60, 30, 10), '#57a38d', { w: 4, k: .4 });
      l('M80 172v10M94 172v10M112 172v10', INK, 8); f('M52 112Q44 46 74 32L88 50Q104 42 122 52L140 30Q160 60 150 118Q146 176 100 178Q56 174 52 112z', '#9a8b92', { k: 1.3, in: () => { for (const [x, y] of [[66, 122], [82, 142], [102, 130], [122, 144], [136, 122], [100, 160]]) l(`M${x} ${y}v14`, '#5f5160', 5); } });
      n(el(80, 84, 20), '#ffc04a'); n(el(122, 84, 20), '#ffc04a'); eyes(82, 120, 84, 13); f('M66 106Q102 90 138 106Q128 130 102 130Q76 130 66 106z', '#d8c6b0', { k: .7 }); l('M70 108Q102 122 134 108', INK, 4); n(el(94, 102, 2.500), INK); n(el(110, 102, 2.500), INK); } },

    { id: 'lyralong', name: 'Lyralong', kind: 'sun', likes: 'any', move: 'The Long Song', song: [0, 2, 1, 3, 2, 0], area: 9, big: 1, about: 'The oldest friend of the wood. It knows every song there is.', draw() {
      const cols = ['#ef6a4e', '#f6c544', '#57b58a', '#4aa9e0', '#8c76dd'];
      for (let i = 0; i < 5; i++) { const x = 20 + i * 17, d = `M72 138Q${x - 16} 96 ${x} 46Q${x + 4} 20 ${x + 18} 22Q${x + 30} 28 ${x + 20} 38`; l(d, INK, 15); l(d, cols[i], 9); }
      l('M104 164v22M120 162v24', INK, 7); l('M98 188h16M116 188h16', INK, 6);
      f('M62 132Q70 104 108 108Q130 104 132 78Q134 50 158 52Q180 58 174 82Q166 96 162 120Q154 170 108 168Q66 166 62 132z', '#a5623e', { k: 1.2 }); n('M128 156Q160 144 160 104Q150 122 134 124Q138 142 116 160z', '#f1cf9b');
      f('M72 128Q100 116 126 138Q108 158 84 150z', '#7c3f2a', { w: 5, k: .6 }); f('M172 70L198 74L172 84z', '#4d4157', { w: 5, k: .3 }); eye(158, 70, 8); cheek(148, 84);
      for (const a of [-120, -95, -70]) f(petal(152, 54, a, 24, 6), '#f6c544', { w: 4, k: .3 }); } },
    /* ---------- chapter two ---------- */
    { id: 'crabapple', name: 'Crabapple', kind: 'sun', likes: 'trade', move: 'Pip Pinch', song: [0, 3, 0, 2], area: 4, about: 'Half crab, half apple. It swaps shells all day long.', draw() {
      l('M52 158l-20 20M66 170l-12 18M148 158l20 20M134 170l12 18', INK, 9); for (const s of [-1, 1]) { c.save(); c.translate(100, 0); c.scale(s, 1); l('M58 128Q78 120 76 100', INK, 13); l('M58 128Q78 120 76 100', '#d23c3c', 6); f('M60 96Q52 58 76 50Q74 66 82 72Q86 60 98 62Q104 92 82 102Q66 106 60 96z', '#ef5a4e', { k: s }); c.restore(); }
      f('M40 128Q36 78 76 80Q90 80 100 88Q110 80 126 80Q164 78 160 128Q152 184 100 180Q48 184 40 128z', '#e2453f', { k: 1.3 }); l('M100 88Q98 66 108 52', INK, 11); l('M100 88Q98 66 108 52', '#8a5a3a', 5); f(petal(106, 66, -20, 42, 13), '#6fb64c', { w: 5, k: .5 });
      n(el(80, 124, 15, 17), '#fff'); n(el(122, 124, 15, 17), '#fff'); eyes(82, 120, 126, 10); smile(101, 148, 10); cheek(62, 146, '#ffc2a0'); cheek(140, 146, '#ffc2a0'); } },
    { id: 'pufferoon', name: 'Pufferoon', kind: 'wind', likes: 'map', move: 'Sugar Puff', song: [2, 3, 3, 1], area: 4, about: 'Is it a fish or a biscuit? It puffs up when it is proud.', draw() {
      f('M40 110Q8 84 8 116Q8 148 40 126z', '#f59ac0'); f('M34 106Q36 48 104 48Q172 50 174 106z', '#f9b4cf', { k: 1.3 }); f('M34 132Q40 182 104 182Q168 182 174 132z', '#f9b4cf'); f('M28 104Q40 96 52 106Q66 96 80 106Q92 96 106 106Q120 96 132 106Q146 96 158 106Q172 96 182 106Q188 122 180 134H30Q20 122 28 104z', '#fff3df', { k: .7 });
      for (const [a, b] of [[62, 62], [88, 54], [118, 54], [146, 64]]) f(petal(a, b - 4, -90 + (a - 104) * .7, 17, 6), '#f59ac0', { w: 4, k: .3 }); eyes(112, 152, 88, 10); n(el(132, 120, 9, 8), INK); n(el(132, 123, 5, 4), '#ef5d6c'); cheek(96, 98, '#ef5d8c'); cheek(164, 96, '#ef5d8c'); f('M70 138Q52 160 74 168Q92 158 88 140z', '#f59ac0', { w: 5, k: .5 }); } },
    { id: 'octopatch', name: 'Octopatch', kind: 'rain', likes: 'order', move: 'Eight Arm Hug', song: [1, 0, 3, 1], area: 4, about: 'It sews its own patches. It always lines things up.', draw() {
      const A = ['#8c76dd', '#4aa9e0', '#8c76dd', '#57b58a', '#8c76dd']; [[46, 20], [68, 48], [100, 100], [132, 152], [154, 180]].forEach(([a, b], i) => f(`M${a - 13} 130Q${(a + b) / 2 - 18} 168 ${b - 10} 178Q${b} 192 ${b + 12} 180Q${(a + b) / 2 + 20} 170 ${a + 13} 130z`, A[i], { k: .7 }));
      f('M36 96Q34 26 100 24Q166 26 164 96Q164 146 100 148Q36 146 36 96z', '#a08bec', { k: 1.4, in: () => { n('M30 20H78V74H30z', '#4aa9e0'); n('M126 22H170V66H126z', '#f6c544'); n('M30 110H62V150H30z', '#ef8a6e'); } });
      l('M78 30V72H40M126 30V66H160M62 144V112H38', '#fff', 3.5); eyes(80, 122, 94, 12); smile(101, 116, 10); cheek(62, 112); cheek(140, 112); } },
    { id: 'turretle', name: 'Turretle', kind: 'sun', likes: 'lock', move: 'Castle Spin', song: [3, 2, 0, 0], area: 4, about: 'It carries a sand castle. No one has found the key!', draw() {
      feet(62, 124, '#5f9a6a', 182, 18); f('M26 160L8 172L36 174z', '#7cbf80'); f('M134 148Q134 110 162 110Q192 112 190 140Q186 166 150 168z', '#7cbf80'); eye(166, 134, 9); smile(174, 150, 7); cheek(154, 150);
      f('M44 112V56H56V66H68V56H80V112zM92 112V56H104V66H116V56H128V112z', '#f2cf86'); f('M60 112V34H72V44H82V34H92V44H102V34H114V112z', '#f7dc9c'); l('M87 34V8', INK, 5); f('M87 6L112 15L87 24z', '#ef5d4c', { w: 4, k: .4 }); f('M76 112V90Q87 74 98 90V112z', '#8a5a3a', { w: 4, k: .4 });
      f('M22 158Q24 106 86 104Q148 106 150 158Q152 172 86 172Q20 172 22 158z', '#e3b466', { k: 1.2, in: () => { for (const [a, b] of [[50, 140], [86, 130], [122, 140], [68, 160], [106, 160]]) n(el(a, b, 9, 7), '#c9924a'); } }); } },
    { id: 'lullawhale', name: 'Lullawhale', kind: 'rain', likes: 'any', move: 'Moon Splash', song: [0, 1, 3, 2, 0], area: 9, giant: 4, big: 1, about: 'A tiny island grows on its back. It hums the sea to sleep.', draw() {
      f('M26 124Q6 92 4 72Q22 70 34 88Q40 66 60 66Q60 96 44 126z', '#3a78b8'); f('M22 132Q34 78 110 78Q188 82 192 132Q188 184 112 184Q34 184 22 132z', '#5b9ddb', { k: 1.5 }); f('M66 168Q116 192 186 148Q176 186 112 184Q84 184 66 168z', '#e6f4fb', { w: 4, k: .5 }); l('M96 172l4 10M116 172l2 11M138 168l4 12', '#9fc4de', 3);
      f('M64 84Q84 60 108 62Q136 62 148 84Q106 96 64 84z', '#f2cf86', { k: .6 }); l('M104 66Q100 40 110 24', INK, 12); l('M104 66Q100 40 110 24', '#a06a3c', 6); for (const a of [-170, -130, -50, -10, 25, 155]) f(petal(110, 24, a, 34, 8), '#57b04f', { w: 4, k: .4 }); f(el(128, 74, 8, 6), '#ef6a4e', { w: 4, k: .3 });
      eye(154, 124, 11); l('M150 146Q168 154 180 140'); cheek(136, 142); f('M92 150Q84 180 110 186Q122 172 114 150z', '#3a78b8', { w: 5, k: .6 }); } },
    { id: 'woolimbus', name: 'Woolimbus', kind: 'wind', likes: 'map', move: 'Drift and Bump', song: [1, 1, 2, 3], area: 5, about: 'A sheep made of cloud. Count it and you may nod off.', draw() {
      l('M70 160V186M96 164V186M126 160V186', INK, 13); f('M40 142Q12 138 18 112Q10 84 38 80Q42 52 72 58Q92 36 116 54Q146 46 152 76Q176 84 168 112Q176 140 146 146Q128 168 104 154Q78 172 62 152Q48 156 40 142z', '#f7fbff', { k: 1.5 }); l('M50 104q10 -10 20 0M78 124q10 -10 20 0M62 84q8 -8 16 0', '#c3d4ea', 5);
      f('M116 98Q116 72 146 72Q176 74 176 102Q174 138 148 138Q120 136 116 98z', '#56607f', { k: .9 }); f(petal(122, 88, 160, 30, 9), '#56607f', { w: 5, k: .4 }); f(petal(172, 88, 15, 24, 8), '#56607f', { w: 5, k: .4 }); n(el(136, 102, 10, 11), '#fff'); n(el(160, 102, 10, 11), '#fff'); eyes(138, 160, 103, 7); l('M142 122q7 5 14 0', '#fff', 4); f('M120 76Q128 56 146 62Q166 56 170 78Q146 88 120 76z', '#f7fbff', { w: 5, k: .5 }); } },
    { id: 'scarfin', name: 'Scarfin', kind: 'rain', likes: 'order', move: 'Scarf Slide', song: [2, 1, 0, 3], area: 5, about: 'Its scarf gets longer each winter. It waits in neat lines.', draw() {
      feet(78, 124, '#f2a03d', 184, 17); f('M44 110Q46 34 100 34Q154 34 156 110Q158 182 100 182Q42 182 44 110z', '#4c5b78', { k: 1.3 }); f('M64 124Q66 92 100 92Q136 92 136 124Q138 176 100 176Q62 176 64 124z', '#f5f8fb', { w: 0, k: .6 }); n('M62 72Q64 50 100 58Q136 50 140 72Q140 94 100 94Q62 94 62 72z', '#f5f8fb'); eyes(84, 118, 72, 10); f('M90 80h22l-11 14z', '#f2a03d', { w: 4, k: .3 });
      f('M44 110Q28 130 34 154Q48 150 54 128zM156 110Q172 130 166 154Q152 150 146 128z', '#4c5b78', { k: .6 }); const B = () => { for (let i = 0; i < 9; i++) n(`M${34 + i * 28} 90h13l-8 100h-13z`, '#fff3d6'); }; f('M42 98Q100 122 158 98L160 118Q100 142 40 118z', '#e2574c', { w: 5, k: .6, in: B }); f('M58 122L46 178H70L82 128z', '#e2574c', { w: 5, k: .6, in: () => { n('M40 136H84V146H40zM40 158H84V168H40z', '#fff3d6'); } }); } },
    { id: 'marshmallama', name: 'Marshmallama', kind: 'sun', likes: 'trade', move: 'Cocoa Kick', song: [0, 2, 2, 1], area: 5, about: 'Soft, warm and sweet. It runs the best shop on the hill.', draw() {
      for (const a of [58, 82, 112, 134]) f(`M${a - 9} 150h18v36h-18z`, '#f3dccb', { w: 5, k: .4 }); f('M38 118Q38 96 62 96H130Q152 98 152 122V146Q150 166 128 166H62Q38 166 38 144z', '#fff6ee', { k: 1.3, in: () => n('M30 130H160V146H30z', '#f8b9c6') }); f('M116 110V58H152V112Q134 122 116 110z', '#fff6ee', { k: .8 });
      f('M122 28Q116 2 128 2Q138 8 136 30zM146 28Q150 2 160 6Q166 16 156 34z', '#f8cfd6', { w: 5, k: .4 }); f('M108 48Q108 24 136 24Q164 24 170 46Q184 48 182 62Q176 76 144 76Q110 78 108 48z', '#fff6ee'); eyes(132, 158, 48, 8); n(el(174, 56, 4, 3), INK); smile(166, 64, 6); cheek(122, 62); f('M110 30Q126 10 146 24Q130 28 126 38Q116 40 110 30z', '#a8683f', { w: 4, k: .4 });
      f('M54 92H112L120 122Q84 134 46 122z', '#4aa9e0', { w: 5, k: .6, in: () => n('M40 104H124V111H40z', '#ffcf4d') }); } },
    { id: 'pinecub', name: 'Pinecub', kind: 'wind', likes: 'lock', move: 'Cone Roll', song: [3, 0, 1, 1], area: 5, about: 'It curls up and looks just like a pine cone. Look again!', draw() {
      feet(74, 128, '#7a4a2b', 183, 17); f('M44 128Q42 74 100 72Q158 74 156 128Q158 182 100 184Q42 182 44 128z', '#a86d3a', { k: 1, in: () => { for (let r = 0; r < 5; r++) for (let i = -1; i < 6; i++) { const a = 44 + i * 26 + (r % 2) * 13, b = 96 + r * 20; n(`M${a - 14} ${b - 10}Q${a} ${b + 20} ${a + 14} ${b - 10}z`, r % 2 ? '#8a5430' : '#c48a50'); } } });
      f(el(64, 44, 15), '#8a5430', { k: .6 }); f(el(136, 44, 15), '#8a5430', { k: .6 }); f('M52 76Q50 34 100 34Q150 34 148 76Q146 112 100 112Q54 112 52 76z', '#b57b48', { k: 1.1 }); n(el(100, 90, 23, 17), '#f1dcbc'); n(el(100, 82, 8, 6), INK); smile(100, 92, 7); eyes(78, 122, 70, 10); cheek(64, 88); cheek(136, 88); f(petal(100, 38, -125, 32, 8), '#4f9b5c', { w: 4, k: .4 }); f(petal(100, 38, -60, 32, 8), '#4f9b5c', { w: 4, k: .4 }); } },
    { id: 'auradrake', name: 'Auradrake', kind: 'wind', likes: 'any', move: 'Sky Ribbon', song: [3, 2, 3, 1, 0], area: 9, giant: 5, big: 1, fly: 1, about: 'A sky dragon that paints the night. Ride it and fly!', draw() {
      f('M18 176Q-4 130 40 124Q84 122 78 150Q74 166 58 158Q60 146 44 148Q30 152 44 172Q32 190 18 176z', '#3fb8a6', { k: .8 }); f('M88 96Q40 10 14 26Q22 44 12 58Q30 62 30 80Q48 78 56 94Q72 92 88 108z', '#b48cf0', { in: () => { n('M88 96Q40 10 14 26Q40 40 60 90z', '#7fe3d0'); } });
      feet(82, 128, '#2f9486', 184, 17); f('M50 148Q48 96 98 94Q150 96 148 146Q146 184 98 184Q52 184 50 148z', '#4fd0b8', { k: 1.3 }); f('M76 150Q80 118 108 116Q134 120 132 152Q128 180 104 180Q78 178 76 150z', '#e6fff0', { w: 0, k: .5, in: () => { for (const y of [134, 150, 166]) l(`M70 ${y}H140`, '#a9e6cf', 4); } });
      f(petal(106, 44, -130, 38, 8), '#ffe9a8', { w: 5, k: .4 }); f(petal(146, 40, -65, 38, 8), '#ffe9a8', { w: 5, k: .4 }); f('M84 72Q82 32 128 32Q162 34 168 58Q194 60 190 82Q180 104 132 106Q86 108 84 72z', '#5fdcc2', { k: 1.1 }); n('M128 92Q160 96 190 80Q182 104 134 106z', '#e6fff0'); eyes(122, 154, 66, 10); n(el(182, 70, 3, 2.5), INK); smile(166, 90, 8); cheek(106, 84);
      for (const [a, b, q] of [[92, 42, '#b48cf0'], [80, 62, '#ff9dc4'], [80, 84, '#ffcf4d']]) f(petal(a, b, 195, 24, 9), q, { w: 4, k: .4 }); } },
  ];
  // Talents and strength, for the big jobs in chapter two
  const TAL = { lift: { echidaisy: 4, buttonbug: 6, scrollop: 3, thumperoo: 12, tumbletuft: 5, crabapple: 8, turretle: 10, pinecub: 9 }, swim: { drizzlewig: 6, brollyfrog: 4, mopfish: 7, pelikettle: 9, skinkle: 5, pufferoon: 8, octopatch: 11, lullawhale: 12, scarfin: 10 }, fly: { whiffle: 4, kitelet: 7, swishstalk: 9, galahoo: 6, lyralong: 11, woolimbus: 8, auradrake: 12 }, glow: { lampwing: 9, capkin: 5, starquoll: 8, twigmouth: 6, thorndew: 4, marshmallama: 7 } };
  for (const t in TAL) for (const id in TAL[t]) Object.assign(LIST.find(c => c.id === id), { talent: t, pow: TAL[t][id] });
  const BY = Object.fromEntries(LIST.map(x => [x.id, x]));
  // Flowers worn when a friend reaches five hearts
  function wreath() { for (const [x, y, a] of [[56, 176, '#fff'], [82, 183, '#ffcf4d'], [108, 184, '#ff8fa3'], [134, 180, '#fff']]) { for (let i = 0; i < 5; i++) n(petal(x, y, i * 72 - 90, 14, 7), a); n(el(x, y, 4.5), '#e2782e'); } }
  function draw(ctx, id, closed) { c = ctx; shut = closed; BY[id].draw(); }
  const use = (ctx, fn) => { const o = c, was = shut; c = ctx; shut = false; fn({ f, n, l, el, petal, eye, INK }); c = o; shut = was; };
  return { LIST, BY, draw, use, el, petal, INK, wreath: ctx => use(ctx, wreath) };
})();
