/* Original music and sounds, made live with Web Audio. Each place has its own tune, and every friend made there adds a part:
   lead first, then bass, drum, harmony and sparkle. In the tunes '.' holds a note and '-' is a rest. */
const Sound = (() => {
  let ac, out, mus, fx, on = true, song = null, parts = 5, next = 0, step = 0, noise, held = null;
  const SC = { maj: [0, 2, 4, 5, 7, 9, 11], dor: [0, 2, 3, 5, 7, 9, 10], lyd: [0, 2, 4, 6, 7, 9, 11], min: [0, 2, 3, 5, 7, 8, 10] };
  const SONGS = {
    title: { bpm: 92, root: 62, sc: 'maj', lead: '4...6.5.4...2...3.4.5.3.1.......2...4.3.2...0...1.2.3.1.0.......', bass: '0.....4.....0...3.....1.....4...', harm: '2.......2.......5.......4.......0.......0.......4.......2.......', arp: '0.2.4.2.0.2.4.2.3.5.7.5.1.4.6.4.', dr: 'k.......h...h...' },
    a0: { bpm: 112, root: 60, sc: 'maj', lead: '2.34..2.0...-...1.23..1.4...-...5.54..3.2.3.4...3.2.1.3.0...-...', bass: '0..0..4.0..0..4.1..1..4.1..1..4.3..3..0.3..3..0.4..4..1.0..4..0.', harm: '4.......2.......3.......6.......7.......4.......6.......2.......', arp: '-.7.-.7.-.9.-.7.-.8.-.8.-.6.-.8.', dr: 'k..hs..hk.khs..h' },
    a1: { bpm: 96, root: 57, sc: 'dor', lead: '0...2.4.3...1...2...4.6.4.......7...6.4.5...3...2.1.0.1.0.......', bass: '0.....0.3.....3.0.....0.4.....4.', harm: '4.......5.......4.......6.......2.......3.......4.......2.......', arp: '7.4.2.4.8.5.3.5.7.4.2.4.8.6.4.6.', dr: 'k...h.h.s...h..h' },
    a2: { bpm: 124, root: 55, sc: 'dor', lead: '0.0.4...3.2.3...0.0.5...4.3.4...7.7.6.4.5.4.3...2.3.1.2.0...-...', bass: '0.00.0.00.00.0.03.33.3.34.44.4.4', harm: '2.......-...5...2.......-...6...4.......7.......5.......4.......', arp: '-.4.-.4.-.4.7.4.-.5.-.5.-.6.8.6.', dr: 'k.kks.hhk.k.s.hh' },
    a3: { bpm: 84, root: 59, sc: 'lyd', lead: '4.....3.1.......2.....4.6.......5.....4.2...1...3.....1.0.......', bass: '0.......1.......0.......4.......', harm: '0.......3.......0.......2.......2.......0.......1.......2.......', arp: '7.9.b.9.8.a.c.a.7.9.b.9.6.8.a.8.', dr: 'k.......h.....h.' },
    a4: { bpm: 108, root: 62, sc: 'maj', lead: '4.4.5...4.2.1...2.2.3...2.1.0...4.4.5.6.7...5...4.2.3.1.0...-...', bass: '0..04...0..04...1..15...4..41...', harm: '2.......4.......3.......6.......2.......5.......4.......2.......', arp: '-.7.9.7.-.7.9.7.-.8.a.8.-.6.8.6.', dr: 'k.hhs.h.k.hks.hh' },
    a5: { bpm: 88, root: 64, sc: 'lyd', lead: '0...4...3.2.1...2...5...4.......6...5.4.2...4...3.2.1.3.0.......', bass: '0.......1.......3.......4.......', harm: '4.......3.......5.......6.......2.......4.......3.......4.......', arp: 'b.9.7.9.a.8.6.8.c.a.9.a.b.8.6.8.', dr: 'h...h.h.k...h.h.' },
    show: { bpm: 140, root: 57, sc: 'min', lead: '4.4.4.2.3...1...2.2.2.0.1...-...4.5.6.4.7...6...5.4.3.1.0...-...', bass: '0.0.0.0.5.5.5.5.3.3.3.3.4.4.4.4.', harm: '7.......5.......4.......3.......7.......9.......7.......4.......', arp: '7.4.7.4.7.5.7.5.7.4.7.4.8.6.8.6.', dr: 'k.hhs.h.k.khs.hh' },
    long: { bpm: 104, root: 60, sc: 'maj', lead: '0...2.4.7...6.4.5...4.2.3.......2...4.5.7...8.7.6...4.5.4.......5.5.4.3.4...2...3.3.2.1.2...0...1...2.3.4.5.6.8.7.......7...-...', bass: '0..0..0.4..4..4.3..3..3.4..4..4.0..0..0.5..5..5.1..1..1.4..4..4.3..3..3.2..2..2.1..1..1.0..0..0.4..4..4.4..4..4.0..0..0.0..0..0.', harm: '2.......4.......7.......6.......4.......9.......8.......6.......', arp: '7.9.b.9.6.8.b.8.5.7.a.7.6.8.b.8.', dr: 'k..hs..hk.khs.hh' },
  };
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  function init() {
    if (ac) { if (ac.state !== 'running') ac.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    ac = new A(); out = ac.createDynamicsCompressor(); out.connect(ac.destination);
    mus = ac.createGain(); mus.gain.value = on ? .2 : 0; mus.connect(out); fx = ac.createGain(); fx.gain.value = on ? .42 : 0; fx.connect(out);
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    setInterval(tick, 60); ac.resume();
  }
  function tone(f, t, len, type, vol, to, dest = fx, soft = .008) {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + soft); g.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(g); g.connect(dest); o.start(t); o.stop(t + len + .03);
  }
  // A breathy leaf whistle
  function pipe(f, t, len, vol, dest) {
    const o = ac.createOscillator(), v = ac.createOscillator(), vg = ac.createGain(), g = ac.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f * .97, t); o.frequency.linearRampToValueAtTime(f, t + .05);
    v.frequency.value = 5.5; vg.gain.value = f * .008; v.connect(vg); vg.connect(o.frequency); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .04); g.gain.setValueAtTime(vol, t + len * .7); g.gain.linearRampToValueAtTime(0, t + len);
    o.connect(g); g.connect(dest); o.start(t); v.start(t); o.stop(t + len + .02); v.stop(t + len + .02); tone(f * 2, t, len * .5, 'sine', vol * .18, 0, dest, .03);
  }
  function hiss(t, len, vol, f, dest = fx, type = 'bandpass') {
    const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; b.type = type; b.frequency.value = f;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len); s.connect(b); b.connect(g); g.connect(dest); s.start(t, Math.random() * .5, len + .02);
  }
  const note = (s, ch, up) => { const i = parseInt(ch, 36); return hz(s.root + up + SC[s.sc][i % 7] + 12 * Math.floor(i / 7)); };
  function tick() {
    if (!song || !on || ac.state !== 'running') return;
    const s = SONGS[song], d = 15 / s.bpm; if (next < ac.currentTime) next = ac.currentTime + .05;
    const at = p => { const c = p[step % p.length]; if (c === '.' || c === '-') return; let n = 1; while (p[(step + n) % p.length] === '.' && n < 8) n++; return [c, n * d]; };
    while (next < ac.currentTime + .2) {
      let a;
      if (a = at(s.lead)) pipe(note(s, a[0], 12), next, a[1] * .95, .34, mus);
      if (parts > 0 && (a = at(s.bass))) { tone(note(s, a[0], -24), next, Math.min(a[1] * 1.3, .9), 'triangle', .75, 0, mus); tone(note(s, a[0], -12), next, .12, 'sine', .25, 0, mus); }
      if (parts > 1) { const r = s.dr[step % s.dr.length]; if (r === 'k') tone(120, next, .18, 'sine', .8, 48, mus); if (r === 's') { hiss(next, .1, .32, 1700, mus); tone(210, next, .08, 'triangle', .3, 150, mus); } if (r === 'h') hiss(next, .05, .14, 6500, mus); }
      if (parts > 2 && (a = at(s.harm))) tone(note(s, a[0], 0), next, a[1] * 1.1, 'triangle', .3, 0, mus, .09);
      if (parts > 3 && (a = at(s.arp))) { tone(note(s, a[0], 12), next, .5, 'sine', .22, 0, mus); tone(note(s, a[0], 12) * 4, next, .1, 'sine', .05, 0, mus); }
      next += d; step++;
    }
  }
  const last = {}, LEAF = [587.33, 739.99, 880, 1174.66];
  const run = (t, a, gap, len, type, v) => a.forEach((f, i) => tone(f, t + i * gap, len, type, v));
  const FX = {
    step: t => hiss(t, .05, .07, 900), tap: t => tone(520, t, .07, 'triangle', .3, 760), berry: t => run(t, [880, 1318], .06, .14, 'triangle', .3), rustle: t => { [0, .08, .17].forEach(d => hiss(t + d, .09, .4, 3200)); },
    look: t => { run(t, [523, 659, 988], .07, .2, 'square', .13); }, right: t => run(t, [587, 740, 880, 1175], .07, .24, 'triangle', .45), wrong: t => { tone(300, t, .16, 'triangle', .35, 240); tone(230, t + .15, .22, 'triangle', .35, 190); },
    join: t => { run(t, [587, 740, 880, 1175, 880, 1175, 1480], .11, .3, 'triangle', .45); run(t + .05, [1175, 1480, 1760, 2349], .2, .5, 'sine', .15); }, heart: t => run(t, [784, 1047], .1, .25, 'sine', .4), paint: t => tone(440, t, .06, 'sine', .3, 640),
    hop: t => tone(260, t, .12, 'sine', .3, 480), bump: t => { tone(140, t, .15, 'square', .2, 70); hiss(t, .08, .3, 500); }, sun: t => { run(t, [440, 660, 880, 1320, 1760], .05, .3, 'sawtooth', .13); hiss(t + .25, .4, .4, 2500); }, rain: t => { for (let i = 0; i < 12; i++) tone(1400 - i * 70 + (i % 3) * 200, t + i * .045, .1, 'sine', .25, 500); hiss(t + .2, .6, .35, 900); },
    wind: t => { tone(200, t, .8, 'triangle', .25, 900); [0, .15, .3, .42, .52].forEach(d => hiss(t + d, .2, .4, 1800 + d * 2000)); }, puff: t => { hiss(t, .25, .5, 600); tone(330, t, .3, 'sine', .3, 120); }, gate: t => { for (let i = 0; i < 8; i++) tone(220 + i * 60, t + i * .07, .2, 'triangle', .25, 300 + i * 80); },
    blink: t => run(t, [1760, 2093], .05, .12, 'sine', .15),
  };
  return {
    init, get on() { return on; }, LEAF,
    set(v) { on = v; if (ac) { mus.gain.value = v ? .2 : 0; fx.gain.value = v ? .42 : 0; } if (!v) try { speechSynthesis.cancel(); } catch { } },
    music(n, p = 5) { parts = p; if (song !== n) { song = n; step = 0; } },
    duck(v) { if (ac) mus.gain.value = on ? (v ? .05 : .2) : 0; },
    sleep(v) { if (ac) v ? ac.suspend() : ac.resume(); },
    fx(n) { if (!ac || !on || ac.state !== 'running') return; const t = ac.currentTime; if (t - (last[n] ?? -1) < .05) return; last[n] = t; FX[n](t); },
    leaf(i, len = .42) { if (ac && on && ac.state === 'running') pipe(LEAF[i], ac.currentTime + .01, len, .5, fx); },
    say(s) { if (!on) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(s); u.lang = 'en-AU'; u.rate = .9; speechSynthesis.speak(u); } catch { } },
    hush() { try { speechSynthesis.cancel(); } catch { } },
  };
})();
