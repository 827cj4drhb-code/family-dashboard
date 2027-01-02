// Nudge: sound effects made with Web Audio (no files).
(function () {
'use strict';
let ac = null, on = true, noise = null;
function ctx() {
  if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
  if (ac.state !== 'running') ac.resume().catch(() => {});
  return ac;
}
function env(a, s, len, vol) {
  const g = a.createGain(); g.gain.setValueAtTime(0.0001, s);
  g.gain.exponentialRampToValueAtTime(vol, s + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, s + len);
  g.connect(a.destination); return g;
}
function note(f, t, len, type, vol, f2) {
  if (!on) return; const a = ctx(); if (!a) return;
  const o = a.createOscillator(), s = a.currentTime + t; o.type = type;
  o.frequency.setValueAtTime(f, s); if (f2) o.frequency.exponentialRampToValueAtTime(f2, s + len);
  o.connect(env(a, s, len, vol)); o.start(s); o.stop(s + len + 0.05);
}
function hiss(t, len, freq, q, vol, type) {
  if (!on) return; const a = ctx(); if (!a) return;
  if (!noise) { noise = a.createBuffer(1, a.sampleRate, a.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const n = a.createBufferSource(), f = a.createBiquadFilter(), s = a.currentTime + t; n.buffer = noise;
  f.type = type || 'bandpass'; f.frequency.value = freq; f.Q.value = q;
  n.connect(f); f.connect(env(a, s, len, vol)); n.start(s, Math.random() * 0.4); n.stop(s + len + 0.05);
}
window.SND = {
  set(v) { on = v; }, wake() { ctx(); },
  drive() { note(95, 0, 0.09, 'triangle', 0.09, 80); },
  push() { hiss(0, 0.2, 320 + Math.random() * 120, 1.4, 0.3); note(70, 0, 0.16, 'sine', 0.22, 52); },
  bump() { note(120, 0, 0.12, 'sine', 0.18, 70); },
  settle() { note(110, 0.04, 0.3, 'sine', 0.35, 48); hiss(0.06, 0.55, 2600, 0.7, 0.1); note(523, 0.16, 0.24, 'triangle', 0.13); note(392, 0.32, 0.45, 'triangle', 0.12); },
  wakeUp() { note(330, 0, 0.14, 'triangle', 0.1, 440); hiss(0, 0.3, 2200, 0.8, 0.07); },
  stuck() { note(220, 0.05, 0.2, 'triangle', 0.12, 180); note(165, 0.24, 0.3, 'triangle', 0.12, 130); },
  hint() { note(784, 0, 0.14, 'sine', 0.12); note(1047, 0.1, 0.25, 'sine', 0.12); },
  undo() { note(440, 0, 0.1, 'sine', 0.1, 300); },
  tap() { note(620, 0, 0.07, 'sine', 0.08); },
  win(star) { [392, 523, 659, 784, 659, 784, 1047].forEach((f, i) => { note(f, i * 0.12, i === 6 ? 0.9 : 0.26, 'triangle', 0.17); note(f / 2, i * 0.12, 0.3, 'sine', 0.12); });
    if (star) [1319, 1568, 2093].forEach((f, i) => note(f, 0.95 + i * 0.1, 0.5, 'sine', 0.1)); }
};
})();
