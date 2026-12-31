/* The order docket: shows one maths job and calls done(firstTry) when it is finished. Nothing is timed and nothing is lost for a wrong try. */
const Jobs = (() => {
  const $ = s => document.querySelector(s), el = $('#job');
  const TOPC = { pepperoni: '#c93422', mushroom: '#a88a6a', olive: '#3b4a35' };
  const NOTES = [[20, '#d9512f'], [10, '#2d6fc4'], [5, '#c65a9d'], [2, '#f0bd3a'], [1, '#f0bd3a']];
  const wedge = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 5q10-5 20 0l-1 4H3z" fill="#d9923f"/><path d="M3 8h18l-9 15z" fill="#ffd257"/><circle cx="9" cy="11.5" r="2" fill="#c93422"/><circle cx="14" cy="14" r="2" fill="#c93422"/></svg>';
  const ear = '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l6 5V4L7 9z" fill="#2f1a14"/><path d="M16 8q3 4 0 8M19 5q5 7 0 14" fill="none" stroke="#2f1a14" stroke-width="2.4" stroke-linecap="round"/></svg>';

  /* ---- hint pictures ---- */
  function pic(h) {
    if (!h) return '';
    if (h.t === 'dots') { // ten-rows, two colours
      const tot = h.parts[0] + h.parts[1], cols = tot > 40 ? 20 : 10, rows = Math.ceil(tot / cols); let s = '';
      for (let i = 0; i < tot; i++) { const c = i % cols, r = Math.floor(i / cols); s += `<circle cx="${12 + c * 22 + (c > 9 ? 12 : 0) + (c % 10 > 4 ? 5 : 0)}" cy="${12 + r * 24}" r="9.5" fill="${i < h.parts[0] ? '#d93a26' : '#ffc53d'}" stroke="#2f1a14"/>`; }
      return `<svg viewBox="0 0 ${cols * 22 + (cols > 10 ? 24 : 8)} ${rows * 24 + 2}">${s}</svg>`;
    }
    if (h.t === 'rows') {
      const rows = h.n + (h.e ? 1 : 0), w = Math.max(h.k, h.e) * 26 + 14; let s = '';
      for (let r = 0; r < rows; r++) { const k = r < h.n ? h.k : h.e; s += `<rect x="2" y="${r * 30 + 2}" width="${k * 26 + 8}" height="26" rx="8" fill="${r < h.n ? '#f6ecd9' : 'none'}" stroke="#a92413" ${r < h.n ? '' : 'stroke-dasharray="5 4"'}/>`; for (let i = 0; i < k; i++) s += `<circle cx="${19 + i * 26}" cy="${r * 30 + 15}" r="9.5" fill="${r < h.n ? '#d93a26' : '#ffc53d'}"/>`; }
      return `<svg viewBox="0 0 ${Math.max(w, 150)} ${rows * 30 + 2}">${s}</svg>`;
    }
    if (h.t === 'jump') { // number line: to the next ten, by tens, then the rest
      const pts = [h.from]; let c = h.from; const up = Math.min(Math.ceil(c / 10) * 10, h.to); if (up > c) pts.push(c = up);
      const t = Math.floor(h.to / 10) * 10; if (t > c) pts.push(c = t); if (h.to > c) pts.push(h.to);
      const W = 380, n = pts.length - 1; if (n < 1) return ''; const X = i => 28 + i * (W - 56) / n; let s = `<path d="M12 78H${W - 12}" stroke="#2f1a14" stroke-width="3"/>`;
      pts.forEach((p, i) => { s += `<path d="M${X(i)} 71v14" stroke="#2f1a14" stroke-width="3"/><text x="${X(i)}" y="108" text-anchor="middle" font-size="21" font-weight="700">${p}</text>`; if (i < n) s += `<path d="M${X(i)} 70Q${(X(i) + X(i + 1)) / 2} 14 ${X(i + 1)} 70" fill="none" stroke="#d93a26" stroke-width="4"/><text x="${(X(i) + X(i + 1)) / 2}" y="27" text-anchor="middle" font-size="21" font-weight="700" fill="#a92413">+${pts[i + 1] - p}</text>`; });
      return `<svg viewBox="0 0 ${W} 114">${s}</svg>`;
    }
    return '';
  }
  function pizzaSvg(n, tops, cuts) {
    const P = a => [100 + 88 * Math.sin(a), 100 - 88 * Math.cos(a)].map(v => v.toFixed(1)); let s = '<circle cx="100" cy="100" r="98" fill="#d9923f"/>';
    for (let i = 0; i < n; i++) {
      const a = i / n * 2 * Math.PI, b = (i + 1) / n * 2 * Math.PI, m = (a + b) / 2, t = tops[i];
      s += `<g data-i="${i}" role="button" tabindex="0" aria-label="Slice ${i + 1}${t ? ', ' + t : ', plain'}" style="cursor:pointer"><path d="M100 100L${P(a)}A88 88 0 0 1 ${P(b)}Z" fill="#ffd257" stroke="#d9923f" stroke-width="3"/>`;
      if (t) for (const [r, d] of n === 4 ? [[34, 0], [64, -.42], [64, .42], [64, 0]] : [[36, 0], [68, -.2], [68, .2]]) s += `<circle cx="${100 + r * Math.sin(m + d)}" cy="${100 - r * Math.cos(m + d)}" r="10" fill="${TOPC[t]}"${t === 'olive' ? ' stroke="#8ba37c" stroke-width="0"' : ''}/>` + (t === 'olive' ? `<circle cx="${100 + r * Math.sin(m + d)}" cy="${100 - r * Math.cos(m + d)}" r="4" fill="#ffd257"/>` : '');
      s += '</g>';
    }
    for (let i = 0; i < cuts; i++) s += `<path d="M100 100L${P(i / cuts * 2 * Math.PI)}" stroke="#2f1a14" stroke-width="6" stroke-linecap="round" pointer-events="none"/>`;
    return `<svg class="pz" viewBox="0 0 200 200">${s}</svg>`;
  }

  function open(p, o) {
    let tries = 0, over = false, v = p.kind === 'num' ? '' : p.kind === 'money' ? [] : p.kind === 'top' ? Array(p.slices).fill('') : p.kind === 'deal' ? Array(p.plates).fill(0) : p.kind === 'pack' ? [0, 0] : null;
    let brush = p.need && p.need[0].top, cuts = 0, miss = '', told = '', wrong = [];
    el.hidden = false;
    el.innerHTML = `<div class="dock" role="dialog" aria-label="Order"><div class="l"><div class="who"><span>${o.who}</span><button class="say" id="say" aria-label="Read it to me">${ear}</button></div><p class="ask">${p.text}</p><div class="hint" aria-live="polite"></div></div><div class="r"></div></div>`;
    const r = el.querySelector('.r'), h = el.querySelector('.hint');
    const tell = (t, svg = '', why) => { told = t; h.className = 'hint' + (why ? ' why' : ''); h.innerHTML = `<p>${t}</p>${svg}`; };
    el.querySelector('#say').onclick = () => o.say(p.text + (told ? ' ' + told : ''), true);
    if (o.cancel) h.innerHTML = '<button class="link" id="nope">Not now, keep saving</button>', h.querySelector('#nope').onclick = () => { close(); o.cancel(); };
    o.say(p.text);
    const sum = () => v.reduce((a, b) => a + b, 0);

    function draw() {
      if (p.kind === 'num') r.innerHTML = `<div class="scr"><span id="val">${v || '?'}</span><small>${p.unit}</small></div><div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 'del', 0, 'ok'].map(k => `<button data-k="${k}" class="${k === 'ok' ? 'ok' : ''}" ${k === 'del' ? 'aria-label="Rub out"' : ''}>${k === 'del' ? '&#9003;' : k === 'ok' ? 'OK' : k}</button>`).join('')}</div>`;
      if (p.kind === 'choice') r.innerHTML = `<div class="opts">${p.opts.map(x => `<button data-c="${x}" ${wrong.includes(x) ? 'class="no" disabled' : ''}>$${x}</button>`).join('')}</div>`;
      if (p.kind === 'money') r.innerHTML = `<div class="tray wal">${v.length ? v.map((x, i) => nt(x, `data-rm="${i}"`, 'Take back')).join('') : 'Tap money to put it here'}</div>${p.show || tries ? `<div class="fun" style="font-size:32px">$${sum()}</div>` : ''}<div class="wal">${NOTES.map(([x]) => nt(x, `data-m="${x}"`, 'Add')).join('')}</div><button class="big" data-go ${v.length ? '' : 'disabled'}>Hand it over</button>`;
      if (p.kind === 'top') r.innerHTML = `${p.need.length > 1 ? `<div class="tops">${p.need.map(q => `<button data-t="${q.top}" class="${brush === q.top ? 'on' : ''}"><i style="background:${TOPC[q.top]}"></i>${q.word}</button>`).join('')}</div>` : '<div>Tap the slices to add topping</div>'}${pizzaSvg(p.slices, v, cuts)}<button class="big" data-go ${v.some(Boolean) ? '' : 'disabled'}>Pizza's ready</button>`;
      if (p.kind === 'deal') { const left = p.total - sum(); r.innerHTML = `<div class="pile">${left ? wedge.repeat(left) : ''}</div><div class="plates">${v.map((n, i) => `<button data-p="${i}" aria-label="Plate ${i + 1}, ${n} slices">${wedge.repeat(n)}</button>`).join('')}</div><div>Tap a plate to add a slice</div><div class="wal"><button class="quiet" data-clear>Start again</button><button class="big" data-go ${sum() ? '' : 'disabled'}>Serve</button></div>`; }
      if (p.kind === 'pack') r.innerHTML = `${['Full boxes', 'Left over'].map((n, i) => `<div class="step"><span>${n}</span><button data-s="${i},-1" aria-label="${n} less">&minus;</button><b>${v[i]}</b><button data-s="${i},1" aria-label="${n} more">+</button></div>`).join('')}<button class="big" data-go style="margin-top:14px">Pack it</button>`;
    }
    const nt = (x, at, w) => `<button class="nt ${x < 5 ? 'co' : ''}" ${at} aria-label="${w} $${x}" style="background:${NOTES.find(n => n[0] === x)[1]}">$${x}</button>`;

    function judge(c) { // returns '' when right, or a short nudge
      if (p.kind === 'num') return +v === p.answer ? '' : +v > p.answer ? 'Not yet. That is too many.' : 'Not yet. It is more than that.';
      if (p.kind === 'choice') return c === p.answer ? '' : 'Not that one.';
      if (p.kind === 'money') return sum() === p.answer ? '' : sum() > p.answer ? 'That is a bit too much money.' : 'That is not enough money yet.';
      if (p.kind === 'top') { const bad = p.need.find(q => v.filter(t => t === q.top).length !== q.n); if (bad) miss = bad.f; return bad ? `Not yet. Look at the ${bad.word} again.` : ''; }
      if (p.kind === 'deal') return v.some(n => n !== v[0]) ? 'The plates are not the same yet.' : p.total - sum() >= p.plates ? 'There are enough slices to go around again.' : '';
      if (p.kind === 'pack') return v[0] === p.full && v[1] === p.rest ? '' : v[0] * p.k + v[1] === p.total ? 'That adds up, but you can fill more boxes.' : 'That is not the right number of pizzas yet.';
    }
    function check(c) {
      if (over) return; const bad = judge(c);
      if (!bad) return win(tries === 0);
      tries++; o.sound('no'); r.classList.remove('shake'); void r.offsetWidth; r.classList.add('shake');
      if (p.kind === 'num') v = ''; if (p.kind === 'choice') wrong.push(c); if (p.hint && p.hint.t === 'cut') { cuts = +miss.split('/')[1]; p.hintText = `The dark lines cut the pizza into ${{ 2: 'halves: 2', 4: 'quarters: 4', 8: 'eighths: 8' }[cuts]} equal parts.`; }
      if (tries === 1) { tell(`${bad} ${p.hintText}`, pic(p.hint)); o.say(`${bad} ${p.hintText}`); draw(); }
      else { over = true; tell(p.why, pic(p.hint), true); o.say(p.why); solve(); }
    }
    function solve() { // show the finished job, then carry on
      if (p.kind === 'num') v = '' + p.answer;
      if (p.kind === 'choice') wrong = p.opts.filter(x => x !== p.answer);
      if (p.kind === 'money') { v = []; let a = p.answer; for (const [x] of NOTES) while (a >= x) { v.push(x); a -= x; } }
      if (p.kind === 'top') { v = []; for (const q of p.need) for (let i = 0; i < q.n; i++) v.push(q.top); while (v.length < p.slices) v.push(''); }
      if (p.kind === 'deal') v = v.map(() => p.answer); if (p.kind === 'pack') v = [p.full, p.rest];
      draw(); r.querySelectorAll('button').forEach(b => b.disabled = true);
      r.querySelectorAll('.keys,.big,.quiet').forEach(b => b.remove());
      r.insertAdjacentHTML('beforeend', '<button class="big" id="got">Got it</button>'); r.querySelector('#got').onclick = () => { close(); o.done(false); };
    }
    function win(first) {
      over = true; o.sound(first ? 'star' : 'yes');
      el.firstElementChild.insertAdjacentHTML('beforeend', `<div class="stamp"><div>${first ? 'Perfect!' : 'Yes!'}<p>${p.why}</p></div></div>`);
      setTimeout(() => { close(); o.done(first); }, 1700);
    }
    r.onclick = e => {
      if (over) return; const b = e.target.closest('button,[data-i]'); if (!b) return; const d = b.dataset; let q = false;
      if (d.k) { if (d.k === 'ok') { if (v) check(); return; } v = d.k === 'del' ? v.slice(0, -1) : (v + d.k).slice(0, 4).replace(/^0(?=\d)/, ''); $('#val').textContent = v || '?'; o.sound('tap'); return; }
      if (d.c) return check(+d.c);
      if (d.m) { if (v.length < 16) v.push(+d.m); v.sort((a, b) => b - a); q = true; }
      if (d.rm) { v.splice(+d.rm, 1); q = true; }
      if (d.t) { brush = d.t; q = true; }
      if (d.i) { v[d.i] = v[d.i] === brush ? '' : brush; q = true; }
      if (d.p) { if (sum() < p.total) v[d.p]++; q = true; }
      if (d.s) { const [i, x] = d.s.split(',').map(Number); v[i] = Math.max(0, Math.min(99, v[i] + x)); q = true; }
      if ('clear' in d) { v = v.map(() => 0); q = true; }
      if ('go' in d) return check();
      if (q) { o.sound('tap'); draw(); }
    };
    draw();
    keyHandler = e => { if (over) { if (e.key === 'Enter' && $('#got')) $('#got').click(); return; } if (p.kind === 'num') { const k = e.key === 'Enter' ? 'ok' : e.key === 'Backspace' ? 'del' : /^\d$/.test(e.key) ? e.key : ''; if (k) { e.preventDefault(); r.querySelector(`[data-k="${k}"]`).click(); } } };
  }
  let keyHandler = null;
  addEventListener('keydown', e => { if (!el.hidden && keyHandler) keyHandler(e); });
  function close() { el.hidden = true; el.innerHTML = ''; keyHandler = null; }
  return { open, wedge, ear, pic };
})();
