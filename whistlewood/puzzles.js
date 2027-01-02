/* Draws each puzzle and runs it: a hint after the first miss, the worked answer after the second. No timers. */
const Puzzles = (() => {
  const $e = (html) => { const d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstChild; };
  const INK = '#2a1f3d', wait = ms => new Promise(r => setTimeout(r, ms));
  const svg = (w, h, s, c = '') => `<svg viewBox="0 0 ${w} ${h}" class="${c}">${s}</svg>`;
  const poly = (n, r, a0 = -90, cx = 50, cy = 50) => Array.from({ length: n }, (_, i) => { const a = (a0 + i * 360 / n) * Math.PI / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
  const PTS = { triangle: poly(3, 44, -90, 50, 58), square: [[14, 14], [86, 14], [86, 86], [14, 86]], rectangle: [[4, 27], [96, 27], [96, 73], [4, 73]], pentagon: poly(5, 44, -90, 50, 54), hexagon: poly(6, 44, 0) };
  const COL = { circle: '#f6c544', triangle: '#ef6a4e', square: '#4aa9e0', rectangle: '#57b58a', pentagon: '#8c76dd', hexagon: '#f2903d' };
  const S = `stroke="${INK}" stroke-width="4" stroke-linejoin="round"`;
  function shape(k, dots) {
    if (k === 'circle') return svg(100, 100, `<circle cx="50" cy="50" r="40" fill="${COL.circle}" ${S}/>`);
    if (PTS[k]) return svg(100, 100, `<polygon points="${PTS[k].map(p => p.map(v => v.toFixed(1)).join()).join(' ')}" fill="${COL[k]}" ${S}/>` + (dots ? PTS[k].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="6" fill="#fff" ${S}/>`).join('') : ''));
    return svg(100, 100, { sphere: `<circle cx="50" cy="50" r="40" fill="#ef6a4e" ${S}/><path d="M26 42q6-16 22-20" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7"/><path d="M12 56q38 22 76 0" fill="none" stroke="${INK}" stroke-width="2.500" stroke-dasharray="5 5" opacity=".6"/>`,
      cube: `<path d="M12 34L34 12H88L66 34z" fill="#a9dcf7" ${S}/><path d="M66 34L88 12V66L66 88z" fill="#2f7fb5" ${S}/><path d="M12 34H66V88H12z" fill="#4aa9e0" ${S}/>`,
      cylinder: `<path d="M20 22V78a30 12 0 0 0 60 0V22z" fill="#57b58a" ${S}/><ellipse cx="50" cy="22" rx="30" ry="12" fill="#b5e6c8" ${S}/>`,
      cone: `<path d="M50 8L16 78a34 13 0 0 0 68 0z" fill="#f6c544" ${S}/><path d="M16 78a34 13 0 0 1 68 0" fill="none" stroke="${INK}" stroke-width="2.500" stroke-dasharray="5 5" opacity=".6"/>`,
      pyramid: `<path d="M50 10L10 74L60 92z" fill="#b6a5f2" ${S}/><path d="M50 10L60 92L92 66z" fill="#7a63cc" ${S}/>` }[k]);
  }
  const ICON = { berry: `<path d="M20 12q2-9 10-8" fill="none" stroke="#3f7d4a" stroke-width="3.500" stroke-linecap="round"/><circle cx="20" cy="24" r="12" fill="#e2405e" stroke="${INK}" stroke-width="2.500"/><circle cx="16" cy="20" r="3" fill="#fff" opacity=".8"/>`,
    leaf: `<path d="M5 34Q2 10 35 5Q38 36 5 34z" fill="#5cae58" stroke="${INK}" stroke-width="2.500"/><path d="M5 34L26 14" stroke="#2f6b3a" stroke-width="2.500"/>`,
    shell: `<path d="M20 35L4 20Q6 4 20 4Q34 4 36 20z" fill="#f7b98b" stroke="${INK}" stroke-width="2.500"/><path d="M20 34L12 7M20 34L28 7M20 34V5" stroke="#b9683c" stroke-width="2"/>`,
    feather: `<path d="M8 33Q4 12 30 4Q40 22 12 32z" fill="#62b3ea" stroke="${INK}" stroke-width="2.500"/><path d="M4 37L28 9" stroke="${INK}" stroke-width="2.500" stroke-linecap="round"/>` };
  const icon = k => svg(40, 40, ICON[k], 'ic');
  const pic = (id, size) => { const c = Art.portrait(id, size); c.className = 'pic'; return c; };

  /* ---------- puzzles with answers to choose from ---------- */
  const VIEW = {
    shape(q, h) {
      if (q.show) return `<div class="shapes">${q.show.map(k => shape(k, h)).join('<b>+</b>')}</div>`;
      return `<div class="clue">${q.clue}</div>`;
    },
    clue: q => `<div class="clues">${q.clues.map(c => `<div class="clue">${c}</div>`).join('')}</div>`,
    flash(q, h) {
      const fly = (x, y) => `<circle cx="${x}" cy="${y}" r="15" fill="#ffe97a" opacity=".28"/><circle cx="${x}" cy="${y}" r="8.500" fill="#ffe97a"/>`;
      let s = '', W = 480, H = 190;
      if (q.groups) { const D = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, 1], [0, -1], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
        q.groups.forEach((g, i) => { const m = q.groups.length, cx = W * (i + .5) / m, cy = 95, r = m > 2 ? 72 : 82, u = r * .44; s += (h ? `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#ffe97a" stroke-width="3" stroke-dasharray="7 7"/><text x="${cx + r * .85}" y="40" class="num" fill="#fff">${g}</text>` : '') + D[g].map(([x, y]) => fly(cx + x * u, cy + y * u)).join(''); }); }
      else { const fr = Math.ceil(q.n / 10), per = fr > 2 ? 2 : fr, rows = Math.ceil(fr / 2), cw = fr > 1 ? 42 : 56; H = rows * (cw * 2 + 22) + 14; 
        for (let i = 0; i < fr; i++) { const fx = (W - per * cw * 5 - (per - 1) * 24) / 2 + (i % 2) * (cw * 5 + 24), fy = 14 + Math.floor(i / 2) * (cw * 2 + 22); for (let k = 0; k < 10; k++) { const x = fx + (k % 5) * cw, y = fy + Math.floor(k / 5) * cw; s += `<rect x="${x}" y="${y}" width="${cw}" height="${cw}" fill="#ffffff14" stroke="#ffffff88" stroke-width="2"/>`; if (i * 10 + k < q.n) s += fly(x + cw / 2, y + cw / 2); } } }
      return `<div class="night">${svg(W, H, s)}</div>`;
    },
    measure(q, h) {
      const u = 44, W = q.max * u + 30, x = v => 15 + (v - (q.from || 0)) * u, C = ['#57b58a', '#ef6a4e']; let s = '', y = 12;
      q.bars.forEach(([a, b], i) => { s += `<path d="M${x(a) + 7} ${y + 16}H${x(b) - 7}" stroke="${INK}" stroke-width="27" stroke-linecap="butt"/><path d="M${x(a) + 3} ${y + 16}H${x(b) - 3}" stroke="${C[i]}" stroke-width="20"/><path d="M${x(a) + 1.500} ${y + 2.500}V${y + 29.500}M${x(b) - 1.500} ${y + 2.500}V${y + 29.500}" stroke="${INK}" stroke-width="3"/><path d="M${x(a) + 12} ${y + 11}H${x(b) - 16}" stroke="#fff" opacity=".45" stroke-width="4" stroke-linecap="round"/><path d="M${x((a + b) / 2)} ${y + 4}q4-14 18-12q0 12-18 12z" fill="#8fd06a" stroke="${INK}" stroke-width="2.500"/>`; y += 42; });
      if (h && q.gap) s += `<rect x="${x(q.gap[0])}" y="4" width="${(q.gap[1] - q.gap[0]) * u}" height="${y - 4}" fill="#ffd84a" opacity=".55" stroke="#e2782e" stroke-width="3" stroke-dasharray="7 5"/>`;
      if (q.unit === 'leaf') { for (let i = 0; i < q.bars[0][1]; i++) s += `<g transform="translate(${x(i)} ${y})"><path d="M2 14Q22 -6 42 14Q22 34 2 14z" fill="#8fd06a" stroke="${INK}" stroke-width="2.500"/><path d="M4 14H38" stroke="#3f7d4a" stroke-width="2"/>${h ? `<text x="22" y="54" class="num">${i + 1}</text>` : ''}</g>`; y += 64; }
      else {
        const e = (q.from || 0) + q.max, br = q.from > 0;
        s += `<path d="M${br ? `${x(q.from) - 12} ${y}l8 16l-9 14l9 16l-7 14` : `3 ${y}v60`}H${W - 3}V${y}z" fill="#f7d58c" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
        for (let v = q.from || 0; v <= e; v++) s += `<path d="M${x(v)} ${y}v18" stroke="${INK}" stroke-width="3"/><text x="${x(v)}" y="${y + 46}" class="num">${v}</text>`;
        if (h && q.jumps) for (let v = q.jumps[0]; v < q.jumps[1]; v++) s += `<path d="M${x(v)} ${y - 2}q${u / 2} -30 ${u} 0" fill="none" stroke="#c22f5b" stroke-width="4"/>`;
        y += 64;
      }
      return svg(W, y + 2, s, 'wide') + (q.warn ? `<p class="note">${q.warn}</p>` : '');
    },
    graph(q, h) {
      const mx = Math.max(...q.rows.map(r => r[1]));
      return `<div class="graph">${q.rows.map(([k, n]) => { const lo = h && q.more && q.mark.length ? Math.min(...q.rows.filter(r => q.mark.includes(r[0])).map(r => r[1])) : 99;
        return `<div class="${h && q.mark.includes(k) ? 'mk' : ''}"><span>${Maths.MANY[k]}</span>${Array.from({ length: mx }, (_, i) => `<i class="${i >= lo && i < n && q.mark.includes(k) ? 'ex' : ''}">${i < n ? icon(k) : ''}</i>`).join('')}</div>`; }).join('')}</div>${q.each > 1 ? `<p class="note">Each picture means ${q.each}.</p>` : ''}`;
    },
    days(q, h) {
      if (q.cal) { const hop = h && q.mark.length > 1, cells = [...Array(q.cal.first).fill(''), ...Array.from({ length: q.cal.len }, (_, i) => i + 1)]; while (cells.length % 7) cells.push('');
        const col = h && q.mark.length === 1 ? (q.cal.first + q.mark[0] - 1) % 7 : -1;
        return `<div class="cal">${Maths.DAYS.map((d, i) => `<b class="${i === col && q.level === 3 ? 'hl' : ''}">${d.slice(0, 3)}</b>`).join('')}${cells.map((n, i) => `<span class="${q.mark.includes(n) ? 'on' : ''}${hop && n > q.mark[0] && n < q.mark[1] || (h && q.level === 4 && !hop && n === q.mark[0] + 7) ? ' hl' : ''}${n ? '' : ' no'}">${n}</span>`).join('')}</div>`; }
      const seq = Array.from({ length: 7 }, (_, i) => i);
      return `<div class="week">${seq.map(i => { let c = i === q.week ? 'on' : ''; if (h) for (let k = 1; k <= Math.abs(q.k); k++) if ((q.week + Math.sign(q.k) * k + 7) % 7 === i) c = 'hl'; return `<span class="${c}">${Maths.DAYS[i].slice(0, 3)}${c === 'hl' ? '<i>●</i>' : ''}</span>`; }).join('')}</div>${h && (q.week + q.k > 6 || q.week + q.k < 0) ? '<p class="note">Sunday and Monday sit side by side.</p>' : ''}`;
    },
  };
  function label(q, o) {
    if (q.type === 'shape' && !q.show) return shape(o) + (q.names ? `<small>${o}</small>` : '');
    if (q.pics) return icon(o) + `<small>${Maths.MANY[o]}</small>`;
    return `<span>${o}${q.post ? `<small> ${q.post}</small>` : ''}</span>`;
  }

  function choose(q, body, T) {
    const vis = $e('<div class="vis"></div>'), opts = $e(`<div class="opts ${q.type}${typeof q.ans === 'string' && !q.pics && q.type !== 'shape' ? ' words' : ''}"></div>`); body.append(vis, opts);
    let miss = 0, done, flashing = 0;
    const show = h => { vis.innerHTML = VIEW[q.type](q, h); };
    const btns = q.opts.map(o => { const b = $e(`<button class="op">${label(q, o)}</button>`); b.dataset.v = o; opts.append(b); return b; });
    if (q.type === 'flash') {
      const again = $e('<button class="btn b2 again">Look again</button>');
      const play = async () => { const t = ++flashing; show(0); Sound.fx('blink'); vis.classList.add('lit'); await wait(q.ms); if (t !== flashing) return; vis.classList.remove('lit'); };
      vis.after(again); again.onclick = () => { Sound.init(); play(); }; setTimeout(play, 500); show(0);
      q._stay = () => { flashing++; vis.classList.add('lit'); again.remove(); show(1); };
    } else show(0);
    const hint = () => { if (q._stay) q._stay(); else show(1);
      if (q.type === 'shape' && q.dots) btns.forEach(b => b.innerHTML = shape(b.dataset.v, 1)); if (q.out) btns.forEach(b => { if (q.out.includes(+b.dataset.v)) { b.classList.add('x'); b.disabled = true; } }); };
    return new Promise(res => btns.forEach((b, i) => b.onclick = async () => {
      if (done) return; Sound.init();
      if (q.opts[i] === q.ans) { done = 1; b.classList.add('ok'); if (q._stay && !miss) { flashing++; vis.classList.add('lit'); } Sound.fx('right'); T.good(miss); await wait(miss ? 1900 : 1300); res(!miss); return; }
      Sound.fx('wrong'); b.classList.add('x'); b.disabled = true; miss++; hint();
      if (miss === 1) T.help(q.hint); else { btns.forEach((o, j) => { if (q.opts[j] !== q.ans) o.disabled = true; else o.classList.add('glow'); }); T.help(q.why + ' Tap the glowing one.'); }
    }));
  }

  /* ---------- plan a trip ---------- */
  const ARR = { U: 'M12 3l8 9h-5v9H9v-9H4z', R: 'M21 12l-9 8v-5H3V9h9V4z', D: 'M12 21l-8-9h5V3h6v9h5z', L: 'M3 12l9-8v5h9v6h-9v5z', F: 'M12 3l8 9h-5v9H9v-9H4z', '<': 'M4 9l7-7v4h3a7 7 0 0 1 0 15H9v-4h5a3 3 0 0 0 0-6h-3v5z', '>': 'M20 9l-7-7v4h-3a7 7 0 0 0 0 15h5v-4h-5a3 3 0 0 1 0-6h3v5z' };
  const WORD = { U: 'Up', R: 'Right', D: 'Down', L: 'Left', F: 'Forward', '<': 'Turn left', '>': 'Turn right' };
  const arr = m => `<svg viewBox="0 0 24 24"><path d="${ARR[m]}" fill="currentColor"/></svg>`;
  function path(q, body, T, who) {
    const grid = $e(`<div class="grid" style="--n:${q.size}">${Array.from({ length: q.size * q.size }, (_, i) => { const x = i % q.size, y = Math.floor(i / q.size), at = p => p && p[0] === x && p[1] === y; return `<span class="${(x + y) % 2 ? 'o' : ''}" data-c="${x},${y}">${at(q.home) ? svg(60, 60, `<ellipse cx="30" cy="38" rx="25" ry="15" fill="#a86d3a" ${S}/><ellipse cx="30" cy="33" rx="18" ry="8" fill="#5e3a1d"/><circle cx="23" cy="31" r="6" fill="#fff"/><circle cx="35" cy="31" r="6" fill="#dff2ff"/>`) : at(q.item) ? icon('berry') : q.logs.some(at) ? svg(60, 60, `<rect x="6" y="20" width="48" height="24" rx="11" fill="#8a5a3a" ${S}/><circle cx="44" cy="32" r="8" fill="#e6c08f" stroke="${INK}" stroke-width="3"/><path d="M14 28h14M12 36h18" stroke="#5e3a1d" stroke-width="3" stroke-linecap="round"/>`) : ''}</span>`; }).join('')}</div>`);
    const me = $e('<div class="walker"></div>'); me.append(pic(who, 90)); if (q.turns) me.append($e(`<i class="nose">${arr('U')}</i>`)); grid.append(me);
    const plan = $e('<div class="plan" aria-label="Your plan"></div>'), keys = $e(`<div class="keys">${(q.turns ? '<F>' : 'LUDR').split('').map(m => `<button data-m="${m}" aria-label="${WORD[m]}">${arr(m)}${q.turns ? `<small>${WORD[m]}</small>` : ''}</button>`).join('')}</div>`);
    const go = $e('<button class="btn go">Go!</button>'), undo = $e('<button class="btn b2">Undo</button>'), side = $e('<div class="side"></div>'), row = $e('<div class="row"></div>'); row.append(undo, go); side.append(plan, keys, row);
    const wrap = $e('<div class="trip"></div>'); wrap.append(grid, side); body.append(wrap);
    let moves = [], miss = 0, busy = 0;
    const put = (x, y, d) => { me.style.transform = `translate(${x * 100}%,${y * 100}%)`; const n = me.querySelector('.nose'); if (n) n.style.transform = `rotate(${d * 90}deg)`; };
    const draw = () => { plan.innerHTML = moves.map(m => `<i>${arr(m)}</i>`).join('') || '<em>Tap the arrows</em>'; go.disabled = !moves.length; undo.disabled = !moves.length; };
    put(...q.start, q.face); draw();
    const prints = () => { let k = 0; for (const [x, y] of Maths.walk(q, [...q.best]).steps) { const c = grid.querySelector(`[data-c="${x},${y}"]`); if (!c.classList.contains('fp')) { c.classList.add('fp'); c.dataset.k = k || ''; k++; } } };
    return new Promise(res => {
      keys.onclick = e => { const b = e.target.closest('button'); if (!b || busy || moves.length >= 14) return; Sound.init(); Sound.fx('tap'); moves.push(b.dataset.m); draw(); };
      undo.onclick = () => { if (!busy) { moves.pop(); draw(); Sound.fx('tap'); } };
      go.onclick = async () => {
        if (busy) return; busy = 1; Sound.init(); const r = Maths.walk(q, moves);
        for (let i = 1; i < r.steps.length; i++) { const s = r.steps[i]; plan.children[i - 1]?.classList.add('now'); Sound.fx(s[3] === 'bump' ? 'bump' : 'hop'); put(s[0], s[1], s[2]); if (s[3] === 'got') grid.querySelector(`[data-c="${q.item?.join()}"] svg`)?.remove(); me.classList.toggle('bump', s[3] === 'bump'); await wait(360); }
        if (r.ok) { Sound.fx('right'); T.good(miss, miss ? '' : 'You found the way!'); await wait(1300); return res(!miss); }
        miss++; Sound.fx('wrong'); await wait(500); me.classList.remove('bump'); put(...q.start, q.face); if (q.item) { const c = grid.querySelector(`[data-c="${q.item.join()}"]`); if (!c.querySelector('svg')) c.insertAdjacentHTML('afterbegin', icon('berry')); }
        prints(); if (miss === 1) { T.help((r.bump ? 'Bump! ' : q.item && !r.got ? 'Get the berry first. ' : '') + q.hint); } else { moves = [...q.best]; T.help(q.why); go.classList.add('glow'); }
        draw(); busy = 0;
      };
    });
  }

  /* ---------- paint the other wing ---------- */
  function mirror(q, body, T) {
    const C = ['', '#ef6a4e', '#3b82c9'], mine = q.ans.map(() => 0); let col = 1, miss = 0, done;
    const wing = (me) => `<div class="wing ${me ? 'me' : ''}" style="--c:${q.cols}">${q.half.map((v, i) => `<button ${me ? `data-i="${i}" aria-label="Square ${i + 1}"` : 'disabled'} style="background:${me ? '' : C[v]}"></button>`).join('')}</div>`;
    const box = $e(`<div class="moth ${q.flip ? 'flip' : ''}">${wing(0)}<div class="fold"></div>${wing(1)}</div>`), tools = $e('<div class="row"></div>'), ok = $e('<button class="btn">Check</button>');
    const pots = [1, 2].map(k => { const b = $e(`<button class="pot" aria-label="${k === 1 ? 'Red' : 'Blue'} paint" style="background:${C[k]}"></button>`); b.onclick = () => { col = k; pots.forEach((p, i) => p.classList.toggle('on', i + 1 === k)); Sound.fx('tap'); }; return b; });
    if (q.two) { tools.append(...pots); pots[0].classList.add('on'); } tools.append(ok); body.append(box, tools);
    const cells = [...box.querySelectorAll('.me button')], paint = () => cells.forEach((b, i) => b.style.background = C[mine[i]]);
    return new Promise(res => {
      cells.forEach((b, i) => b.onclick = () => { if (done) return; Sound.init(); mine[i] = mine[i] === col ? 0 : col; b.classList.remove('bad'); Sound.fx('paint'); paint(); });
      ok.onclick = async () => {
        if (done) return; Sound.init(); const bad = mine.map((v, i) => v !== q.ans[i]);
        if (!bad.includes(true)) { done = 1; box.classList.add('fly'); Sound.fx('right'); T.good(miss); await wait(1700); return res(!miss); }
        miss++; Sound.fx('wrong'); cells.forEach((b, i) => b.classList.toggle('bad', bad[i]));
        if (miss === 1) T.help(q.hint); else { cells.forEach((b, i) => { b.classList.remove('bad'); b.innerHTML = q.ans[i] ? `<i style="border-color:${C[q.ans[i]]}"></i>` : ''; }); T.help('Paint where the rings are. Leave the rest empty.'); }
      };
    });
  }

  /* ---------- put a number on the trail ---------- */
  function line(q, body, T, who) {
    const X = v => 6 + v / q.hi * 88, box = $e('<div class="trail"></div>'), ok = $e('<button class="btn">Here!</button>'), me = $e('<div class="slider"></div>'); me.append(pic(who, 92), $e('<i></i>'));
    const tick = all => { let s = ''; for (let v = 0; v <= q.hi; v += q.tick) { const lab = q.labels.includes(v) || (all && (q.tick > 1 || v % 5 === 0)); s += `<b class="${q.labels.includes(v) ? 'big' : ''}" style="left:${X(v)}%">${lab ? `<span>${v}</span>` : ''}</b>`; } return s; };
    const marks = $e(`<div class="ticks">${tick(0)}</div>`); box.append(marks, me); const row = $e('<div class="row"></div>'), L = $e('<button class="btn b2" aria-label="Back a little">◀</button>'), Rr = $e('<button class="btn b2" aria-label="On a little">▶</button>'); row.append(L, ok, Rr); body.append(box, row);
    let v = 0, miss = 0, done; const put = () => { me.style.left = X(v) + '%'; }; put();
    const at = e => { const r = box.getBoundingClientRect(); const n = Math.round(((e.clientX - r.left) / r.width * 100 - 6) / 88 * q.hi / q.snap) * q.snap; const w = Math.max(0, Math.min(q.hi, n)); if (w !== v && !done) { v = w; put(); Sound.fx('paint'); } };
    box.onpointerdown = e => { Sound.init(); try { box.setPointerCapture(e.pointerId); } catch { } at(e); box.onpointermove = at; }; box.onpointerup = box.onpointercancel = () => { box.onpointermove = null; };
    L.onclick = () => { v = Math.max(0, v - q.snap); put(); Sound.fx('paint'); }; Rr.onclick = () => { v = Math.min(q.hi, v + q.snap); put(); Sound.fx('paint'); };
    return new Promise(res => { ok.onclick = async () => {
      if (done) return; Sound.init();
      if (Math.abs(v - q.ans) <= q.tol + (miss > 1 ? q.tol : 0)) { const close = v !== q.ans; done = 1; v = q.ans; put(); me.classList.add('yay'); me.append($e(`<span class="flag">${q.ans}</span>`)); Sound.fx('right'); T.good(miss, close ? `Close enough! ${q.ans} is right here.` : ''); await wait(1700); return res(!miss); }
      miss++; Sound.fx('wrong'); marks.innerHTML = tick(1);
      if (miss === 1) T.help((v > q.ans ? 'Too far along. ' : 'A bit further on. ') + q.hint); else { marks.insertAdjacentHTML('beforeend', `<b class="spot" style="left:${X(q.ans)}%"><span>${q.ans}</span></b>`); T.help('Slide me to the glowing spot.'); }
    }; });
  }

  /* ---------- chapter two ---------- */
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const TAL = { lift: ['strong', '<path d="M5 14V10M8 17V7M16 17V7M19 14V10M8 12H16" stroke="#2a1f3d" stroke-width="3.500" stroke-linecap="round"/>'], swim: ['swimming', '<path d="M2 9q3-4 6 0t6 0 6 0M2 16q3-4 6 0t6 0 6 0" stroke="#2f7fb5" stroke-width="3.200" fill="none" stroke-linecap="round"/>'], fly: ['flying', '<path d="M2 17Q4 4 21 4Q19 9 15 10Q17 11 13 14Q11 18 2 17z" fill="#8c76dd" stroke="#2a1f3d" stroke-width="2"/>'], glow: ['glowing', '<circle cx="12" cy="12" r="5" fill="#ffcf4d" stroke="#2a1f3d" stroke-width="2"/><path d="M12 1v3M12 20v3M1 12h3M20 12h3M4 4l2 2M18 18l2 2M20 4l-2 2M6 18l-2 2" stroke="#2a1f3d" stroke-width="2.400" stroke-linecap="round"/>'] };
  const talent = t => `<svg viewBox="0 0 24 24" class="tal" fill="none">${TAL[t][1]}</svg>`;
  // The job supplies the words, such as how heavy the rock is
  const teamText = q => (api.askTeam || 'The net needs {n} pull. Who will help?').replace('{n}', q.total) + (q.done ? ` ${q.done} is done already.` : '');
  function team(q, body, T) {
    const on = new Set(), sum = $e('<div class="load"></div>'), list = $e('<div class="fr team"></div>'), ok = $e('<button class="btn">Go team!</button>'); body.append(sum, list, ok); let miss = 0, done;
    const btn = q.friends.map((f, i) => { const b = $e(`<button><b class="pw">${f.pow}</b></button>`); b.append(pic(f.id, 92), $e(`<span>${esc(f.name)}</span>`)); b.onclick = () => { if (done) return; Sound.init(); Sound.fx('tap'); on.has(i) ? on.delete(i) : on.add(i); b.classList.toggle('on', on.has(i)); draw(); }; list.append(b); return b; });
    const now = () => [...on].reduce((t, i) => t + q.friends[i].pow, 0);
    const draw = () => { const s = q.done + (miss ? now() : 0); sum.innerHTML = `<div class="bar"><i class="d" style="width:${q.done / q.total * 100}%">${q.done ? q.done + ' done' : ''}</i>${miss ? `<i class="n" style="width:${Math.min(100 - q.done / q.total * 100, now() / q.total * 100)}%">${now() || ''}</i>` : ''}</div><b>${miss ? `${s} of ${q.total}` : q.total}</b>`; ok.disabled = !on.size; }; draw();
    return new Promise(res => { ok.onclick = async () => {
      if (done) return; Sound.init(); const n = now();
      if (n === q.need) { done = 1; miss = miss || 0; q.chosen = [...on].map(i => q.friends[i].id); Sound.fx('right'); T.good(miss, miss ? '' : `${[...on].map(i => q.friends[i].pow).join(' and ')}${q.done ? ` and ${q.done}` : ''} makes ${q.total}!`); await wait(1700); return res(!miss); }
      miss++; Sound.fx('wrong'); draw(); if (miss === 1) T.help((n > q.need ? 'Too much. ' : 'Not enough yet. ') + q.hint); else { btn.forEach((b, i) => b.classList.toggle('glow', q.best.includes(i))); T.help(q.why + ' Pick just the glowing friends.'); }
    }; });
  }
  const MARK = { palm: '<path d="M21 36Q17 24 20 14" stroke="#8a5a3a" stroke-width="5" fill="none"/><path d="M20 14Q8 6 3 15Q12 12 20 14Q32 5 37 16Q28 12 20 14Q14 2 24 3Q24 8 20 14z" fill="#4f9b4c" stroke="#2a1f3d" stroke-width="2"/>', rock: '<path d="M5 33Q3 18 14 11Q24 6 31 15Q38 22 35 33z" fill="#a9a2b5" stroke="#2a1f3d" stroke-width="2.500"/>', hut: '<path d="M8 19h24v16H8z" fill="#f2cf86" stroke="#2a1f3d" stroke-width="2.500"/><path d="M3 21L20 5L37 21z" fill="#ef5d4c" stroke="#2a1f3d" stroke-width="2.500"/><path d="M17 35V25h7v10z" fill="#8a5a3a"/>' };
  function map(q, body, T) {
    const g = $e(`<div class="tmap"><span></span>${'ABCDE'.split('').map(c => `<b>${c}</b>`).join('')}${Array.from({ length: 5 }, (_, y) => `<b>${y + 1}</b>` + Array.from({ length: 5 }, (_, x) => { const m = q.marks.find(k => k[1] === x && k[2] === y); return `<button data-c="${x},${y}" aria-label="${'ABCDE'[x]}${y + 1}">${m ? svg(40, 40, MARK[m[0]]) : ''}</button>`; }).join('')).join('')}</div>`); body.append(g);
    const cell = p => g.querySelector(`[data-c="${p.join()}"]`); let miss = 0, done;
    return new Promise(res => { g.onclick = async e => { const b = e.target.closest('button'); if (!b || done) return; Sound.init();
      if (b === cell(q.ans)) { done = 1; b.innerHTML = svg(40, 40, '<path d="M5 17h30v17H5z" fill="#b9793f" stroke="#2a1f3d" stroke-width="2.500"/><path d="M5 17Q6 7 20 7Q34 7 35 17z" fill="#d99a52" stroke="#2a1f3d" stroke-width="2.500"/><path d="M17 15h6v8h-6z" fill="#ffcf4d" stroke="#2a1f3d" stroke-width="2"/>'); b.classList.add('win'); Sound.fx('right'); T.good(miss); await wait(1600); return res(!miss); }
      b.classList.add('no'); miss++; Sound.fx('wrong'); if (miss === 1) { if (q.trail.length > 1) q.trail.slice(0, 2).forEach((p, i) => { const c = cell(p); c.classList.add('fp'); c.dataset.k = i ? '1' : 'Start'; }); else { const h = [...g.querySelectorAll('b')]; h[q.ans[0]].classList.add('hl'); h[5 + q.ans[1]].classList.add('hl'); } T.help(q.hint); } else { cell(q.ans).classList.add('glow'); T.help(q.why + ' Tap the glowing square.'); }
    }; });
  }
  function lock(q, body, T) {
    const v = q.ans.map(() => 0), box = $e(`<div class="dials">${v.map((_, i) => `<div><button data-i="${i}" data-d="1" aria-label="Up">▲</button><b>0</b><button data-i="${i}" data-d="9" aria-label="Down">▼</button></div>`).join('')}</div>`), ok = $e('<button class="btn">Open!</button>'); body.append($e(`<div class="clues">${q.clues.map(c => `<div class="clue">${c}</div>`).join('')}</div>`), box, ok); const B = [...box.querySelectorAll('b')]; let miss = 0, done;
    box.onclick = e => { const b = e.target.closest('button'); if (!b || done) return; Sound.init(); Sound.fx('tap'); const i = +b.dataset.i; v[i] = (v[i] + +b.dataset.d) % 10; B[i].textContent = v[i]; B[i].className = ''; };
    return new Promise(res => { ok.onclick = async () => { if (done) return; Sound.init();
      if (v.every((n, i) => n === q.ans[i])) { done = 1; box.classList.add('open'); Sound.fx('right'); T.good(miss, miss ? '' : 'Click! It is open!'); await wait(1500); return res(!miss); }
      miss++; Sound.fx('wrong'); B.forEach((b, i) => b.className = v[i] === q.ans[i] ? 'y' : 'n'); T.help(miss === 1 ? q.hint : q.why + ' Set it on the dials.');
    }; });
  }
  VIEW.trade = (q, h) => `<div class="swaps">${q.swaps.map(([a, n, b, m]) => `<div><span>${icon(a)}</span><b>▶</b><span>${icon(b).repeat(m)}</span></div>`).join('')}</div>${h ? `<div class="grp">${Array.from({ length: q.show[0][0] }, () => `<i style="grid-template-columns:repeat(${Math.min(5, q.show[0][1])},14px)">${'<u></u>'.repeat(q.show[0][1])}</i>`).join('')}</div>` : q.have ? `<div class="have"><b>I have</b>${q.have.map(([a, n]) => icon(a).repeat(n)).join('')}</div>` : ''}`;
  function order(q, body, T) {
    const n = q.ans.length, line = [], slots = $e(`<div class="slots" style="--n:${n}">${q.ans.map((_, i) => `<button data-s="${i}"><small>${i ? i === n - 1 ? 'Last' : i + 1 : 'First'}</small></button>`).join('')}</div>`), pool = $e('<div class="pool"></div>'), ok = $e('<button class="btn">Check</button>'); let miss = 0, done, ghost = 0;
    body.append($e(`<div class="clues">${q.clues.map(c => `<div class="clue">${esc(c)}</div>`).join('')}</div>`), slots, pool, ok);
    const draw = () => { [...slots.children].forEach((b, i) => { b.querySelectorAll('.pic,span').forEach(e => e.remove()); const k = line[i]; b.classList.remove('good'); if (k !== undefined) { b.append(pic(q.friends[k].id, 66), $e(`<span>${esc(q.friends[k].name)}</span>`)); } else if (i < ghost) { const g = Art.portrait(q.friends[q.ans[i]].id, 66, { dark: 1 }); g.className = 'pic'; b.append(g, $e(`<span>${esc(q.friends[q.ans[i]].name)}</span>`)); } });
      pool.replaceChildren(...q.friends.map((f, i) => { const b = $e('<button></button>'); b.append(pic(f.id, 66), $e(`<span>${esc(f.name)}</span>`)); b.disabled = line.includes(i); b.dataset.p = i; b.onclick = () => { if (done) return; Sound.init(); Sound.fx('tap'); let s = 0; while (line[s] !== undefined) s++; if (s < n) line[s] = i; draw(); }; return b; })); ok.disabled = Array.from({ length: n }, (_, i) => line[i]).includes(undefined); }; draw();
    slots.onclick = e => { const b = e.target.closest('button'); if (b && !done) { Sound.fx('tap'); line[+b.dataset.s] = undefined; draw(); } };
    return new Promise(res => { ok.onclick = async () => { if (done) return; Sound.init();
      if (q.ans.every((k, i) => line[i] === k)) { done = 1; slots.classList.add('yay'); Sound.fx('right'); T.good(miss, miss ? 'Good fixing! What a neat line.' : 'What a neat line!'); await wait(1600); return res(!miss); }
      miss++; Sound.fx('wrong'); ghost = miss === 1 ? 1 : n; line.length = 0; draw(); T.help(miss === 1 ? q.hint : q.why);
    }; });
  }

  const YES = ['Yes!', 'You got it!', 'That is it!', 'Nice thinking!', 'Spot on!'];
  // Shows a puzzle inside el. Resolves true when it was right the first time.
  async function ask(el, q, who) {
    if (q.type === 'team') q.text = teamText(q) + ' Make it exactly.';
    const say = [q.clue || '', ...(q.clues || []), q.text].join(' ');
    el.innerHTML = `<div class="pz"><div class="qn"><p>${q.text}</p><button class="rb say" aria-label="Read it to me">${Art.SPEAK}</button></div><div class="pb"></div><p class="tip" role="status"></p></div>`;
    const body = el.querySelector('.pb'), tip = el.querySelector('.tip'); el.querySelector('.say').onclick = () => { Sound.init(); Sound.say(say); }; Sound.say(say); el.scrollTop = 0;
    const T = { good(m, s) { tip.className = 'tip good'; tip.textContent = s || (m ? 'Good fixing! ' + q.why : Maths.pick(YES)); }, help(s) { tip.className = 'tip help'; tip.textContent = s; Sound.say(s); } };
    return ({ path, mirror, line, team, map, lock, order }[q.type] || choose)(q, body, T, who);
  }
  const api = { ask, icon, wait, $e, talent, TAL, askTeam: '' };
  return api;
})();
