/* Original music and sound effects, made live with Web Audio. Tunes are scale steps; '.' holds, '-' rests. */
const Sound = (() => {
  let ac, out, mus, fx, on = true, song = null, next = 0, step = 0, noise;
  const SCALE = { bright: [0, 2, 4, 7, 9], dusk: [0, 2, 3, 7, 8], bold: [0, 3, 5, 7, 10] };
  const SONGS = {
    title: { bpm: 104, root: 57, sc: 'bright', lead: '4.2.5.4.2.1.2...1.2.4.2.0...-...', bass: '0...3...4...3...0...3...1...0...', dr: 'k...s...k.k.s...' },
    s0: { bpm: 132, root: 60, sc: 'bright', lead: '0.24.5.42.1.0...2.45.7.54.2.4...7.5.4.5.2.4.1.2.0.1.2.4.0...-...', bass: '0.0.0.0.3.3.3.3.1.1.1.1.4.4.4.4.', dr: 'k.h.s.h.k.k.s.h.' },
    s1: { bpm: 120, root: 57, sc: 'dusk', lead: '4...3.2.4...5...7.5.4.3.2...-...0.2.3.4.3...2...1.2.3.1.0...-...', bass: '0...0.0.3...3.3.4...4.4.1...1.1.', dr: 'k..hs..hk.k.s..h' },
    s2: { bpm: 144, root: 55, sc: 'bold', lead: '0.0.3.0.4.3.2.0.5.5.7.5.4...3...0.0.3.0.4.5.7.5.4.3.2.1.0...-...', bass: '0.00.0.00.00.0.03.33.3.32.22.2.2', dr: 'k.kks.h.k.kks.ss' },
    s3: { bpm: 126, root: 59, sc: 'dusk', lead: '0.5.0.5.3.7.3.7.4.2.4.2.1...-...5.4.3.2.3.4.5.7.5.3.2.1.0...-...', bass: '0.5.0.5.3.8.3.8.2.7.2.7.4.9.4.9.', dr: 'k.h.h.h.s.h.h.h.' },
    s4: { bpm: 138, root: 62, sc: 'bold', lead: '5...4.3.5...7...8.7.5.4.3...5...7...5.4.3.4.5.3.2...1...0...-...', bass: '0.0.00.03.3.33.32.2.22.24.4.44.4', dr: 'k.h.s.hhk.k.s.h.' },
    s5: { bpm: 128, root: 57, sc: 'bold', lead: '0..3..5.4.3.0...0..3..5.7.5.4...7..5..4.3.4.5...4..3..2.1.2.0...', bass: '0..00...3..33...4..44...0..00...', dr: 'k..ks..kk..ks.h.' },
    s6: { bpm: 112, root: 60, sc: 'bright', lead: '4.5.7...5.4.2...2.4.5...4.2.1...4.5.7.9.7.5.4.2.1.2.4.2.0...-...', bass: '0...4...3...4...1...4...0...4...', dr: 'k...h.h.s...h.hh' },
    s7: { bpm: 134, root: 64, sc: 'bright', lead: '7...4.5.7...9...7.5.4.5.2...-...5...2.4.5...7...5.4.2.1.0...-...', bass: '0.2.0.2.3.5.3.5.1.3.1.3.4.6.4.6.', dr: 'h.h.s.h.k.h.s.hh' },
    s8: { bpm: 148, root: 58, sc: 'bright', lead: '0.2.4.2.5.4.2.-.1.2.5.2.7.5.4.-.5.7.9.7.5.4.2.4.1.1.2.1.0.-.0.-.', bass: '0...4...0...4...1...5...4...0.4.', dr: 'k.s.k.s.k.s.kks.' },
    s9: { bpm: 122, root: 54, sc: 'dusk', lead: '5.-.5.4.3...1...2.-.2.3.4...-...7.-.7.5.4...3...2.3.2.1.0...-...', bass: '0.0.-.0.3.3.-.3.2.2.-.2.4.4.-.4.', dr: 'k.hhs.h.k.khs.h.' },
    boss: { bpm: 156, root: 52, sc: 'bold', lead: '0.0.-.3.0.0.-.4.0.0.-.5.4.3.2.1.5.5.-.7.5.5.-.4.3.4.5.3.2.1.0.-.', bass: '00.000.033.333.322.222.244.444.4', dr: 'k.ksk.ksk.kskkss' },
  };
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  function init() {
    if (ac) { if (ac.state !== 'running') ac.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    ac = new A(); out = ac.createDynamicsCompressor(); out.connect(ac.destination);
    mus = ac.createGain(); mus.gain.value = .2; mus.connect(out); fx = ac.createGain(); fx.gain.value = .4; fx.connect(out);
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    setInterval(tick, 60); ac.resume();
  }
  function tone(f, t, len, type, vol, to, dest = fx) {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.001, t + len);
    o.connect(g); g.connect(dest); o.start(t); o.stop(t + len + .02);
  }
  function hiss(t, len, vol, f, dest = fx, type = 'bandpass') {
    const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; b.type = type; b.frequency.value = f;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len); s.connect(b); b.connect(g); g.connect(dest); s.start(t, Math.random() * .5, len + .02);
  }
  const note = (s, i, up) => hz(s.root + up + SCALE[s.sc][i % 5] + 12 * Math.floor(i / 5));
  function tick() {
    if (!song || !on || ac.state !== 'running') return;
    const s = SONGS[song], d = 15 / s.bpm; if (next < ac.currentTime) next = ac.currentTime + .05;
    while (next < ac.currentTime + .2) {
      const l = s.lead[step % s.lead.length], b = s.bass[step % s.bass.length], r = s.dr[step % s.dr.length];
      if (l >= '0') { let n = 1; while (s.lead[(step + n) % s.lead.length] === '.' && n < 6) n++; tone(note(s, +l, 12), next, d * n * 1.1, 'triangle', .5, 0, mus); tone(note(s, +l, 12) * 1.004, next, d * n * .8, 'square', .08, 0, mus); }
      if (b >= '0') tone(note(s, +b, -24), next, d * 1.8, 'sawtooth', .28, 0, mus);
      if (r === 'k') tone(130, next, .16, 'sine', .9, 45, mus);
      if (r === 's') hiss(next, .13, .5, 1900, mus);
      if (r === 'h') hiss(next, .04, .22, 8000, mus);
      next += d; step++;
    }
  }
  const last = {};
  const FX = {
    shot: t => tone(620, t, .05, 'triangle', .1, 380), hit: t => hiss(t, .04, .14, 3200),
    pop: t => { hiss(t, .18, .45, 900); tone(420, t, .15, 'square', .14, 110); [900, 1300].forEach((f, i) => tone(f, t + .03 + i * .04, .08, 'triangle', .12)); },
    boom: t => { hiss(t, .8, 1, 300, fx, 'lowpass'); tone(150, t, .6, 'sawtooth', .4, 35); },
    get: t => tone(1050, t, .09, 'sine', .22, 1500), ouch: t => { tone(330, t, .25, 'square', .3, 110); },
    right: t => [523, 659, 784, 1047].forEach((f, i) => tone(f, t + i * .07, .22, 'triangle', .5)),
    wrong: t => { tone(300, t, .16, 'triangle', .4, 240); tone(230, t + .15, .22, 'triangle', .4, 190); },
    storm: t => { tone(90, t, .8, 'sawtooth', .4, 700); hiss(t, .9, .6, 1500); }, warn: t => [0, .3, .6].forEach(d => tone(196, t + d, .2, 'square', .25)),
    wind: t => { tone(180, t, .9, 'triangle', .4, 1250); tone(270, t, .9, 'sine', .25, 1870); [0, .22, .4, .54, .66, .76].forEach(d => hiss(t + d, .1, .35, 2400)); },
    comet: t => { for (let i = 0; i < 12; i++) tone(1500 - i * 85, t + i * .09, .22, 'sine', .22, 1700 - i * 85); hiss(t, 1.4, .3, 5200); },
    kick: t => { tone(110, t, .5, 'square', .4, 38); hiss(t, 1.5, .9, 700); for (let i = 0; i < 9; i++) tone(500 + (i % 3) * 170, t + i * .14, .16, 'triangle', .2, 300); },
    win: t => [523, 523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(f, t + i * .12, .28, 'triangle', .5)), tap: t => tone(500, t, .07, 'triangle', .3, 760),
  };
  return {
    init, get on() { return on; },
    set(v) { on = v; if (ac) { mus.gain.value = v ? .2 : 0; fx.gain.value = v ? .4 : 0; } if (!v) try { speechSynthesis.cancel(); } catch { } },
    music(n) { if (song !== n) { song = n; step = 0; } },
    duck(v) { if (ac) mus.gain.value = on ? (v ? .08 : .2) : 0; },
    sleep(v) { if (ac) v ? ac.suspend() : ac.resume(); },
    fx(n) { if (!ac || !on || ac.state !== 'running') return; const t = ac.currentTime; if (t - (last[n] || -1) < (n === 'shot' ? .11 : .045)) return; last[n] = t; FX[n](t); },
    say(s) { if (!on) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(s); u.lang = 'en-AU'; u.rate = .9; speechSynthesis.speak(u); } catch { } },
  };
})();
