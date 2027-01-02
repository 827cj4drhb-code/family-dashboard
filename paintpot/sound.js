// Paintpot Pals: small sound effects made with Web Audio (no files).
(function () {
'use strict';
let ac = null, on = true, step = 0, last = 0;
const SCALE = [523, 587, 659, 784, 880, 1047, 1175, 1319];
function ctx() {
  if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ac = null; } }
  if (ac && ac.state === 'suspended') ac.resume().catch(() => {});
  return ac;
}
function note(f, t, len, type, vol) {
  const a = ctx(); if (!a || !on) return;
  const o = a.createOscillator(), g = a.createGain(), s = a.currentTime + t;
  o.type = type || 'triangle'; o.frequency.setValueAtTime(f, s);
  g.gain.setValueAtTime(0.0001, s);
  g.gain.exponentialRampToValueAtTime(vol || 0.16, s + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, s + len);
  o.connect(g); g.connect(a.destination); o.start(s); o.stop(s + len + 0.05);
}
window.SND = {
  set(v) { on = v; },
  wake() { ctx(); },
  pop() {
    const now = Date.now();
    step = now - last < 1600 ? (step + 1) % SCALE.length : 0; last = now;
    note(SCALE[step], 0, 0.22, 'triangle', 0.18);
    note(SCALE[step] * 2, 0.02, 0.12, 'sine', 0.05);
  },
  miss() { note(196, 0, 0.16, 'sine', 0.14); note(165, 0.09, 0.2, 'sine', 0.12); },
  pick() { note(660, 0, 0.09, 'sine', 0.09); },
  colour() { [659, 784, 1047].forEach((f, i) => note(f, i * 0.09, 0.3, 'triangle', 0.16)); },
  fanfare() { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => note(f, i * 0.13, i === 6 ? 0.9 : 0.28, 'triangle', 0.18)); }
};
})();
