/* 3D models. Every model is one mesh with coloured vertices, so an iPad can draw many of them. */
const World = (() => {
  const T = THREE, M4 = T.Matrix4;
  const mat = new T.MeshLambertMaterial({ vertexColors: true });
  const lin = h => new T.Color(h).convertSRGBToLinear();

  function rbox(w, h, d, r = .12, s = 3) {
    const g = new T.BoxGeometry(w, h, d, s * 2, s * 2, s * 2), p = g.attributes.position, n = g.attributes.normal, v = new T.Vector3(), c = new T.Vector3();
    r = Math.min(r, w / 2, h / 2, d / 2);
    // push the grid lines out to the edges so that corners are round and faces stay flat
    const q = (x, half) => { const t = x / half, a = Math.abs(t); return Math.sign(t) * (a < .34 ? a / .34 * (half - r) : half - r + (a - .34) / .66 * r); };
    for (let i = 0; i < p.count; i++) {
      v.set(q(p.getX(i), w / 2), q(p.getY(i), h / 2), q(p.getZ(i), d / 2));
      c.set(T.MathUtils.clamp(v.x, -w / 2 + r, w / 2 - r), T.MathUtils.clamp(v.y, -h / 2 + r, h / 2 - r), T.MathUtils.clamp(v.z, -d / 2 + r, d / 2 - r));
      v.sub(c); if (v.lengthSq() > 1e-9) { v.normalize(); n.setXYZ(i, v.x, v.y, v.z); v.multiplyScalar(r); }
      p.setXYZ(i, c.x + v.x, c.y + v.y, c.z + v.z);
    }
    return g;
  }
  const G = {
    box: (w, h, d) => new T.BoxGeometry(w, h, d), rbox,
    cyl: (a, b, h, s = 20) => new T.CylinderGeometry(a, b, h, s),
    ball: (r, s = 16) => new T.SphereGeometry(r, s, Math.ceil(s * .7)),
    cone: (r, h, s = 16) => new T.ConeGeometry(r, h, s),
    ring: (r, t) => new T.TorusGeometry(r, t, 8, 24),
  };
  // parts: [geometry, colour, [x,y,z], [rx,ry,rz]?, [sx,sy,sz]?]
  function merge(parts) {
    const P = [], N = [], C = [];
    for (const [g0, col, pos = [0, 0, 0], rot = [0, 0, 0], sc = [1, 1, 1]] of parts) {
      const g = g0.index ? g0.toNonIndexed() : g0.clone();
      g.applyMatrix4(new M4().compose(new T.Vector3(...pos), new T.Quaternion().setFromEuler(new T.Euler(...rot)), new T.Vector3(...sc)));
      const c = lin(col), a = g.attributes.position;
      for (let i = 0; i < a.count; i++) { P.push(a.getX(i), a.getY(i), a.getZ(i)); N.push(g.attributes.normal.getX(i), g.attributes.normal.getY(i), g.attributes.normal.getZ(i)); C.push(c.r, c.g, c.b); }
    }
    const o = new T.BufferGeometry();
    o.setAttribute('position', new T.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); o.setAttribute('color', new T.Float32BufferAttribute(C, 3));
    return o;
  }
  const cache = {};
  function mesh(key, parts, cast = true) {
    const g = cache[key] || (cache[key] = merge(typeof parts === 'function' ? parts() : parts));
    const m = new T.Mesh(g, mat); m.castShadow = cast; m.receiveShadow = true; return m;
  }

  const pizza = () => mesh('pizza', () => [
    [G.cyl(.46, .42, .13, 22), '#d9923f'], [G.cyl(.39, .39, .03, 22), '#ffd257', [0, .07, 0]],
    ...[[.2, .08], [-.17, .17], [-.08, -.2], [.16, -.2], [-.25, -.03]].map(([x, z]) => [G.cyl(.085, .085, .02, 10), '#c93422', [x, .09, z]]),
    [G.ball(.04, 6), '#2f8f4e', [.02, .09, .02]], [G.ball(.04, 6), '#2f8f4e', [.02, .09, .29]],
  ]);
  const note = () => mesh('note', () => [[G.box(.62, .07, .34), '#37a35c'], [G.box(.2, .08, .345), '#d8f2dc']]);

  const KIND = {
    wombat:  { body: '#7d5a44', belly: '#a98468', ear: 'small', nose: '#3a2620', wide: 1.1 },
    koala:   { body: '#8f9aa6', belly: '#dfe4e8', ear: 'koala', nose: '#2c2c33', wide: 1.05 },
    roo:     { body: '#c9824a', belly: '#f0cfa4', ear: 'tall', nose: '#4a2a1c', wide: .92, tail: 1 },
    penguin: { body: '#2f5fa8', belly: '#ffffff', beak: '#ffb02e', wide: 1 },
    frog:    { body: '#5cb548', belly: '#d7efab', ear: 'eyes', wide: 1.1 },
    platypus:{ body: '#5b4335', belly: '#9c7a5e', beak: '#3b4654', bill: 1, wide: 1.02 },
    kooka:   { body: '#e9dfcd', belly: '#ffffff', beak: '#50402f', wide: .96, cap: '#6d5138' },
    quokka:  { body: '#a57a4e', belly: '#d9b583', ear: 'round', nose: '#33211a', wide: 1.06 },
  };
  const CUST = Object.keys(KIND).filter(k => k !== 'wombat');
  const SHIRT = ['#e8574a', '#f2a83b', '#4a90d9', '#8e6cc9', '#3fa79a', '#e57fa6'];

  function animal(kind, look = {}) {
    const k = KIND[kind], w = k.wide, sh = look.shirt || SHIRT[0], g = new T.Group();
    const body = mesh(kind + sh + (look.apron || ''), () => {
      const a = [[rbox(.86 * w, .72, .62, .26), sh, [0, .56, 0]], [rbox(.9 * w, .74, .74, .32), k.body, [0, 1.2, 0]]];
      if (look.apron) a.push([rbox(.62, .56, .1, .05), '#ffffff', [0, .53, .29]], [rbox(.3, .16, .05, .03), '#d93a26', [0, .5, .345]]);
      if (!k.beak) a.push([G.ball(.23), k.belly, [0, 1.08, .3], [0, 0, 0], [1.15, .8, .75]]);
      else if (k.belly) a.push([G.ball(.33), k.belly, [0, 1.17, .16], [0, 0, 0], [1.1, .95, .75]]);
      for (const s of [-1, 1]) {
        a.push([G.ball(.13, 10), k.body, [s * .5 * w, .62, .06], [0, 0, 0], [.8, 1.6, .9]]);
        if (k.ear === 'eyes') a.push([G.ball(.17, 12), k.body, [s * .24, 1.6, .1]], [G.ball(.11, 10), '#ffffff', [s * .24, 1.63, .2]], [G.ball(.065, 8), '#22181a', [s * .24, 1.63, .29]]);
        else a.push([G.ball(.062, 8), '#22181a', [s * .21, 1.28, .37]], [G.ball(.02, 6), '#ffffff', [s * .21 + .02, 1.31, .425]]);
        if (k.ear === 'small' || k.ear === 'round') a.push([G.ball(k.ear === 'round' ? .16 : .13, 10), k.body, [s * .31, 1.57, 0], [0, 0, 0], [1, 1, .6]], [G.ball(.08, 8), k.belly, [s * .31, 1.57, .06], [0, 0, 0], [1, 1, .5]]);
        if (k.ear === 'koala') a.push([G.ball(.27, 12), k.body, [s * .48, 1.46, 0], [0, 0, 0], [1, 1, .55]], [G.ball(.17, 10), k.belly, [s * .49, 1.45, .09], [0, 0, 0], [1, 1, .5]]);
        if (k.ear === 'tall') a.push([G.ball(.12, 10), k.body, [s * .22, 1.8, 0], [0, 0, -s * .2], [1, 2.4, .6]], [G.ball(.07, 8), k.belly, [s * .22, 1.8, .05], [0, 0, -s * .2], [1, 2.4, .5]]);
      }
      if (k.nose) a.push([G.ball(.09, 10), k.nose, [0, 1.17, .47], [0, 0, 0], [kind === 'koala' ? 1.1 : 1.2, kind === 'koala' ? 1.6 : .8, .8]]);
      if (k.beak) a.push(k.bill ? [rbox(.48, .1, .42, .05), k.beak, [0, 1.12, .5]] : [G.cone(.12, kind === 'kooka' ? .42 : .26, 10), k.beak, [0, 1.17, .5], [Math.PI / 2, 0, 0]]);
      if (k.cap) a.push([rbox(.7, .16, .6, .08), k.cap, [0, 1.56, -.03]], [rbox(.14, .1, .2, .04), k.cap, [.36, 1.3, .2]], [rbox(.14, .1, .2, .04), k.cap, [-.36, 1.3, .2]]);
      if (k.tail) a.push([G.cone(.15, .8, 10), k.body, [0, .32, -.55], [-1.9, 0, 0]]);
      return a;
    });
    const legs = [-1, 1].map(s => { const l = mesh('leg' + k.body, () => [[rbox(.27, .3, .36, .1), k.body, [0, -.08, .04]]]); l.position.set(s * .21, .23, 0); g.add(l); return l; });
    g.add(body);
    const hold = new T.Group(); hold.position.set(0, .82, .72); g.add(hold);
    g.userData = { body, legs, hold, walk: Math.random() * 6 };
    return g;
  }
  function stepAnim(g, dt, moving) {
    const u = g.userData; u.walk += dt * (moving ? 13 : 2.6);
    const s = Math.sin(u.walk);
    u.legs[0].rotation.x = moving ? s * .8 : 0; u.legs[1].rotation.x = moving ? -s * .8 : 0;
    u.body.position.y = moving ? Math.abs(s) * .07 : 0; u.body.scale.y = moving ? 1 : 1 + s * .012; u.body.rotation.z = moving ? s * .04 : 0;
  }

  const HATS = [
    ['chef', 'Chef hat', 0], ['cap', 'Red cap', 5], ['party', 'Party hat', 12], ['cork', 'Bush hat', 22], ['slice', 'Pizza hat', 35],
    ['crown', 'Crown', 50], ['wizard', 'Wizard hat', 70], ['space', 'Space helmet', 95],
  ];
  const hat = id => mesh('hat' + id, () => ({
    chef: [[G.cyl(.3, .28, .24), '#ffffff', [0, .1, 0]], [G.ball(.24), '#ffffff', [.16, .32, .05]], [G.ball(.24), '#ffffff', [-.16, .32, .05]], [G.ball(.25), '#ffffff', [0, .36, -.1]]],
    cap: [[G.ball(.4), '#d93a26', [0, 0, 0], [0, 0, 0], [1, .8, .9]], [rbox(.52, .07, .4, .03), '#a92413', [0, .02, .44]]],
    party: [[G.cone(.3, .75), '#4a90d9', [0, .35, 0]], [G.ball(.1), '#ffc53d', [0, .76, 0]], [G.ring(.24, .035), '#ffc53d', [0, .14, 0], [Math.PI / 2, 0, 0]], [G.ring(.15, .035), '#ffffff', [0, .36, 0], [Math.PI / 2, 0, 0]]],
    cork: [[G.cyl(.62, .62, .06), '#9a6a3a', [0, .03, 0]], [G.cyl(.3, .36, .32), '#b07d48', [0, .2, 0]], ...[-.45, 0, .45].map(x => [G.cyl(.05, .05, .12, 8), '#e8c792', [x, -.16, .5 - Math.abs(x) * .4]])],
    slice: [[G.cyl(.62, .58, .14), '#d9923f', [0, .1, 0], [.12, 0, .12]], [G.cyl(.53, .53, .04), '#ffd257', [0, .18, 0], [.12, 0, .12]], ...[[.25, .1], [-.2, .2], [-.05, -.25], [.2, -.2]].map(([x, z]) => [G.cyl(.11, .11, .04, 12), '#c93422', [x, .2, z], [.12, 0, .12]])],
    crown: [[G.cyl(.36, .33, .22, 20), '#ffc53d', [0, .12, 0]], ...[0, 1, 2, 3, 4, 5].map(i => [G.cone(.1, .26, 4), '#ffc53d', [Math.sin(i * 1.047) * .3, .33, Math.cos(i * 1.047) * .3]]), [G.ball(.07), '#d93a26', [0, .12, .35]]],
    wizard: [[G.cyl(.62, .62, .05), '#5b3fa0', [0, .03, 0]], [G.cone(.36, .95), '#6d4fc0', [0, .5, 0], [-.1, 0, 0]], [G.ball(.07, 5), '#ffc53d', [.12, .35, .26]], [G.ball(.06, 5), '#ffc53d', [-.1, .55, .17]]],
    space: [[G.ring(.52, .07), '#dfe7ee', [0, -.55, 0], [Math.PI / 2, 0, 0]], [G.ball(.5), '#eef3f7', [0, -.13, -.16], [0, 0, 0], [1.08, 1, .92]], [G.cyl(.03, .03, .4, 6), '#8d9aa6', [.3, .45, -.1]], [G.ball(.08), '#d93a26', [.3, .67, -.1]]],
  }[id]));

  const THEMES = [
    { name: 'Gum Tree Street', sky: '#9fd8ec', grass: '#8fc46a', path: '#e6dcc6', a: '#f7ead0', b: '#e9c99a', wall: '#d93a26', trim: '#fff6e2', tree: '#4c9a4f' },
    { name: 'Beach Town', sky: '#8be0ee', grass: '#f5dfa0', path: '#fff3d6', a: '#f4fbfb', b: '#b4e0e6', wall: '#1d9bb8', trim: '#fff6e2', tree: '#3fae74' },
    { name: 'Snowy Mountain', sky: '#c5def2', grass: '#f3f8fc', path: '#cfdce8', a: '#f0dcc0', b: '#dcbc92', wall: '#7a4a34', trim: '#ffffff', tree: '#2f7a62' },
    { name: 'Moon Base', sky: '#1d2350', grass: '#a9a9c4', path: '#8686a8', a: '#e8ecf8', b: '#c3cbe6', wall: '#6d4fc0', trim: '#ffffff', tree: '#58d0c0' },
  ];

  function shop(th) {
    const g = new T.Group(), P = [], t = THEMES[th % 4];
    P.push([G.box(90, .1, 70), t.grass, [0, -.17, 0]]);
    P.push([G.box(24.4, .16, 16.4), t.trim, [1.2, -.1, .8]]);
    for (let x = 0; x < 12; x++) for (let z = 0; z < 8; z++) P.push([G.box(1.98, .1, 1.98), (x + z) % 2 ? t.a : t.b, [-9.8 + x * 2, -.05, -6.2 + z * 2]]);
    // walls
    P.push([rbox(24.4, 3.4, .4, .1), t.wall, [1.2, 1.6, -7.4]], [rbox(24.6, .3, .6, .1), t.trim, [1.2, 3.35, -7.4]], [G.box(23.6, .5, .1), t.trim, [1.2, .3, -7.18]]);
    P.push([rbox(.4, 1.1, 7.2, .1), t.wall, [-10.8, .5, -3.6]], [rbox(.4, 1.1, 4.4, .1), t.wall, [-10.8, .5, 6.6]], [rbox(.4, 1.1, 16, .1), t.wall, [13.2, .5, .7]]);
    for (const x of [-2.5, 2.5]) { P.push([rbox(2.4, 1.6, .2, .08), t.trim, [x, 2, -7.17]], [rbox(2.1, 1.3, .22, .06), '#7cc6e6', [x, 2, -7.15]], [G.box(.08, 1.3, .25), t.trim, [x, 2, -7.14]]); }
    for (const x of [-9.3, 11.8]) P.push([G.cyl(.4, .3, .6), '#b5532f', [x, .3, -6.4]], [G.ball(.6, 9), t.tree, [x, 1.1, -6.4]], [G.ball(.4, 8), t.tree, [x + .3, 1.6, -6.3]]);
    // counter
    P.push([rbox(7, 1, 1.1, .1), t.wall, [0, .5, 0]], [rbox(7.3, .16, 1.35, .07), t.trim, [0, 1.05, 0]]);
    for (let i = 0; i < 6; i++) P.push([G.box(.55, .7, .06), t.trim, [-2.9 + i * 1.16, .5, .56]]);
    P.push([rbox(.8, .45, .6, .08), '#4d5b6b', [2.4, 1.33, 0]], [rbox(.6, .4, .1, .04), '#b9e6c4', [2.4, 1.7, .05], [.3, 0, 0]]);
    // road, path and trees
    P.push([G.box(4, .04, 70), '#6d7480', [-14, -.1, 0]]);
    for (let z = -30; z < 32; z += 3.4) P.push([G.box(.18, .05, 1.6), '#ffffff', [-16.2, -.1, z]]);
    P.push([G.box(4.6, .04, 22), t.path, [.7, -.1, 19]]);
    for (const [x, z, s] of [[-9, 12, 1.2], [-5.5, 15, .9], [6, 12.5, 1.1], [10.5, 14, 1.3], [17, 8, 1.2], [16.5, 0, 1], [18, -7, 1.4], [-19, 6, 1.3], [-20, -5, 1.1], [-7, -11, 1.4], [3, -12, 1.2], [10, -11, 1.4]])
      P.push([G.cyl(.16 * s, .24 * s, 1.6 * s, 8), '#a87b52', [x, .7 * s, z]], [G.ball(1 * s, 9), t.tree, [x, 2.1 * s, z]], [G.ball(.7 * s, 8), t.tree, [x + .6 * s, 2.7 * s, z + .1]], [G.ball(.65 * s, 8), t.tree, [x - .6 * s, 2.6 * s, z - .2]]);
    const m = new T.Mesh(merge(P), mat); m.receiveShadow = true; m.castShadow = true; g.add(m);
    // sign
    const c = document.createElement('canvas'); c.width = 1024; c.height = 160; const x = c.getContext('2d');
    x.fillStyle = '#2f1a14'; x.beginPath(); x.roundRect(4, 4, 1016, 152, 50); x.fill();
    x.fillStyle = '#ffc53d'; x.font = '96px "Lilita One","Arial Black",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t.name + ' Pizza', 512, 86, 940);
    const tx = new T.CanvasTexture(c); tx.encoding = T.sRGBEncoding;
    const s = new T.Mesh(new T.PlaneGeometry(9, 1.4), new T.MeshBasicMaterial({ map: tx, transparent: true })); s.position.set(.7, 4.25, -7.1); g.add(s);
    return g;
  }
  const oven = () => mesh('oven', () => [
    [rbox(2.5, 1.9, 1.5, .2), '#c9c2b6', [0, .95, -.2]], [G.cyl(.95, .95, 1.4, 24), '#b5532f', [0, 1.75, -.2], [Math.PI / 2, 0, 0]],
    [G.cyl(.6, .6, .1, 20), '#2b1a16', [0, 1.35, .53], [Math.PI / 2, 0, 0]], [G.ball(.3, 8), '#ff8a1f', [-.12, 1.15, .5], [0, 0, 0], [1.2, .8, .3]], [G.ball(.2, 8), '#ffd23d', [.08, 1.12, .55], [0, 0, 0], [1, .9, .3]],
    [G.cyl(.22, .26, 1.4, 12), '#8d8579', [.5, 3, -.4]], [rbox(2.5, .14, .9, .06), '#eae4d8', [0, .9, .95]], [G.box(.2, .8, .2), '#8d8579', [-1, .4, 1.2]], [G.box(.2, .8, .2), '#8d8579', [1, .4, 1.2]],
  ]);
  const table = () => mesh('table', () => [
    [G.cyl(.78, .78, .12, 26), '#fff6e2', [0, .82, 0]], [G.cyl(.8, .8, .06, 26), '#d93a26', [0, .76, 0]], [G.cyl(.12, .3, .75, 12), '#8d6a4b', [0, .38, 0]],
    ...[-1, 1].flatMap(s => [[G.cyl(.36, .36, .14, 18), '#3fa79a', [s * 1.25, .42, 0]], [G.cyl(.07, .18, .4, 10), '#6b5a4d', [s * 1.25, .2, 0]]]),
  ]);
  const windowBar = () => mesh('win', () => [[rbox(.9, 1, 3.4, .1), '#3fa79a', [0, .5, 0]], [rbox(1.3, .16, 3.7, .06), '#fff6e2', [0, 1.05, 0]], ...[-1.7, 1.7].map(z => [G.cyl(.08, .08, 2.4, 10), '#fff6e2', [0, 1.8, z]]), ...[0, 1, 2, 3, 4, 5].map(i => [rbox(1.9, .12, .64, .05), i % 2 ? '#ffffff' : '#d93a26', [-.2, 2.9, -1.6 + i * .64], [0, 0, .2]])]);
  const car = i => { const c = SHIRT[i % 6]; return mesh('car' + c, () => [
    [rbox(1.8, .75, 3.4, .28), c, [0, .72, 0]], [rbox(1.55, .75, 1.7, .28), c, [0, 1.3, -.15]], [G.box(1.62, .42, 1.1), '#bfe6f5', [0, 1.35, -.15]], [G.box(1.2, .42, 1.76), '#bfe6f5', [0, 1.35, -.15]],
    ...[[-.85, 1.05], [.85, 1.05], [-.85, -1.05], [.85, -1.05]].flatMap(([x, z]) => [[G.cyl(.36, .36, .26, 16), '#2b2a30', [x, .36, z], [0, 0, Math.PI / 2]], [G.cyl(.16, .16, .28, 10), '#e8e8ee', [x, .36, z], [0, 0, Math.PI / 2]]]),
    [G.ball(.14, 8), '#fff3b0', [-.55, .75, 1.65]], [G.ball(.14, 8), '#fff3b0', [.55, .75, 1.65]]]); };
  const mess = () => mesh('mess', () => [[G.cyl(.3, .22, .06, 16), '#ffffff', [-.2, .92, .1]], [rbox(.2, .14, .2, .04), '#e9c48c', [.25, .95, -.15], [.3, .5, 0]], [G.ball(.06, 6), '#c93422', [-.2, .97, .1]], [G.cone(.14, .3, 3), '#ffd257', [-.15, .98, .2], [1.5, 0, 0]]]);
  const arrow = () => mesh('arrow', () => [[G.cone(.45, .7, 4), '#ffc53d', [0, .35, 0], [Math.PI, Math.PI / 4, 0]], [rbox(.3, .6, .3, .06), '#ffc53d', [0, .95, 0]]], false);

  function pad(title, price, icon) {
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
    x.fillStyle = '#ffffffe6'; x.beginPath(); x.roundRect(8, 8, 240, 240, 44); x.fill();
    x.strokeStyle = '#2f8f4e'; x.lineWidth = 12; x.setLineDash([30, 17]); x.stroke();
    x.textAlign = 'center'; x.fillStyle = '#2f1a14'; x.font = '700 38px Andika,sans-serif';
    const w = title.split('|'); w.forEach((s, i) => x.fillText(s, 128, (w.length > 1 ? 70 : 92) + i * 42, 215));
    x.fillStyle = '#1f6b38'; x.font = '82px "Lilita One","Arial Black",sans-serif'; x.fillText('$' + price, 128, 208, 215);
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4;
    const m = new T.Mesh(new T.PlaneGeometry(2.1, 2.1), new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.position.y = .03; return m;
  }
  return { T, lin, mesh, G, pizza, note, animal, stepAnim, KIND, CUST, SHIRT, HATS, hat, THEMES, shop, oven, table, windowBar, car, mess, arrow, pad };
})();
