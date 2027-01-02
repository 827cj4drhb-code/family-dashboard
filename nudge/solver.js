// Nudge: the rules of pushing, and a solver used for hints, "is it still possible?" and for checking levels.
(function (root) {
'use strict';
const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // up, right, down, left

// Map letters: # wall, . vent, $ boulder, * boulder on a vent, @ Nudge, + Nudge on a vent
function parse(rows) {
  const w = rows[0].length, h = rows.length, wall = [], goal = [], boxes = []; let player = -1;
  rows.join('').split('').forEach((c, i) => {
    wall[i] = c === '#'; goal[i] = '.*+'.includes(c);
    if ('$*'.includes(c)) boxes.push(i);
    if ('@+'.includes(c)) player = i;
  });
  const off = [-w, 1, w, -1], goals = goal.map((g, i) => g ? i : -1).filter(i => i >= 0);
  // dist[g][cell]: pushes needed to bring a lone boulder from cell to vent g. Cells no vent can be reached from are "dead".
  const dist = goals.map(g => {
    const d = Array(w * h).fill(Infinity); d[g] = 0; const q = [g];
    for (let i = 0; i < q.length; i++) for (const o of off) {
      const from = q[i] - o, stand = from - o;
      if (from < 0 || stand < 0 || from >= w * h || stand >= w * h || wall[from] || wall[stand] || d[from] < Infinity) continue;
      d[from] = d[q[i]] + 1; q.push(from);
    }
    return d;
  });
  const near = wall.map((_, c) => Math.min(...dist.map(d => d[c])));
  return { w, h, wall, goal, goals, boxes, player, off, dist, near };
}

function reach(L, boxes, p) {
  const r = new Uint8Array(L.w * L.h), q = [p]; r[p] = 1;
  const occ = new Uint8Array(L.w * L.h); for (const b of boxes) occ[b] = 1;
  let min = p;
  for (let i = 0; i < q.length; i++) for (const o of L.off) {
    const n = q[i] + o;
    if (!L.wall[n] && !occ[n] && !r[n]) { r[n] = 1; if (n < min) min = n; q.push(n); }
  }
  return { r, occ, min };
}

// Returns {pushes:[{from,dir}]} with the fewest pushes, or {none:true} if it can't be done, or {gaveUp:true}.
function solve(L, boxes, player, limit = 400000) {
  const key = (b, m) => { let k = m; for (const x of b) k = k * 100 + x; return k; }; // under 2^53 for up to 6 boulders
  const h = b => { let s = 0; for (const x of b) s += L.near[x]; return s; };
  const start = boxes.slice().sort((a, b) => a - b), h0 = h(start);
  if (h0 === Infinity) return { none: true, seen: 0 };
  const buckets = [], best = new Map(), nodes = [];
  const add = (b, p, g, par, from, dir) => {
    const hh = h(b); if (hh === Infinity) return;
    const k = key(b, reach(L, b, p).min), old = best.get(k);
    if (old !== undefined && old <= g) return;
    best.set(k, g); nodes.push({ b, p, g, par, from, dir, k });
    (buckets[g + hh] = buckets[g + hh] || []).push(nodes.length - 1);
  };
  add(start, player, 0, -1);
  for (let f = 0; f < buckets.length; f++) {
    const q = buckets[f]; if (!q) continue;
    while (q.length) {
      const ni = q.pop(), n = nodes[ni];
      if (best.get(n.k) < n.g) continue;
      if (n.b.every(x => L.goal[x])) {
        const out = []; for (let i = ni; nodes[i].par >= 0; i = nodes[i].par) out.push({ from: nodes[i].from, dir: nodes[i].dir });
        return { pushes: out.reverse(), seen: nodes.length };
      }
      if (nodes.length > limit) return { gaveUp: true, seen: nodes.length };
      const { r, occ } = reach(L, n.b, n.p);
      for (let i = 0; i < n.b.length; i++) for (let d = 0; d < 4; d++) {
        const x = n.b[i], to = x + L.off[d];
        if (!r[x - L.off[d]] || L.wall[to] || occ[to] || L.near[to] === Infinity) continue;
        const nb = n.b.slice(); nb[i] = to; nb.sort((a, b) => a - b);
        add(nb, x, n.g + 1, ni, x, d);
      }
    }
  }
  return { none: true, seen: nodes.length };
}

// Shortest drive from a to b around the boulders, as a list of directions, or null.
function route(L, boxes, a, b) {
  const prev = new Map([[a, null]]), q = [a];
  for (let i = 0; i < q.length && !prev.has(b); i++) L.off.forEach((o, d) => {
    const n = q[i] + o; if (!L.wall[n] && !boxes.includes(n) && !prev.has(n)) { prev.set(n, [q[i], d]); q.push(n); }
  });
  if (!prev.has(b)) return null;
  const out = []; for (let c = b; prev.get(c); c = prev.get(c)[0]) out.push(prev.get(c)[1]);
  return out.reverse();
}
const api = { DIRS, parse, reach, solve, route };
if (typeof module !== 'undefined') module.exports = api; else root.SOLVER = api;
})(this);
