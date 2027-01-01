/* The number rings. Level 1 is easy going for early Year 2. Four first-try answers in a row moves up a level;
   two misses in a row moves down. Every question has a picture hint for after a miss. */
(function (root) {
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[R(0, a.length - 1)];
  const LEVELS = ['Adding to 12, doubles, making 10', 'Adding to 18, ten more, counting by 5s',
    'Two-digit plus ones, halves, making 20', 'Adding tens, crossing a ten, groups', 'Two-digit adding, missing numbers'];
  const dots = (a, b) => ({ t: 'dots', a, b }), cross = (a, b) => ({ t: 'cross', a, b });
  const line = (from, step, n) => ({ t: 'line', from, step, n });
  const add = (a, b) => ({ q: `${a} + ${b}`, say: `${a} plus ${b}`, ans: a + b,
    hint: a + b <= 20 ? dots(a, b) : b % 10 === 0 ? line(a, 10, b / 10) : line(a, 1, b) });
  const take = (a, b) => ({ q: `${a} − ${b}`, say: `${a} take away ${b}`, ans: a - b,
    hint: a <= 20 ? cross(a, b) : b % 10 === 0 ? line(a, -10, b / 10) : line(a, -1, b) });
  const bond = (a, t) => ({ q: `${a} + ? = ${t}`, say: `${a} and how many more make ${t}?`, ans: t - a, hint: line(a, 1, t - a), shown: 1 });
  const dbl = n => ({ q: `Double ${n}`, say: `Double ${n}`, ans: 2 * n, hint: dots(n, n) });
  const half = n => ({ q: `Half of ${2 * n}`, say: `Half of ${2 * n}`, ans: n, hint: { t: 'share', n } });
  const count = (s, k) => ({ q: `${s}, ${s + k}, ${s + 2 * k}, ?`, say: `${s}, ${s + k}, ${s + 2 * k}. What comes next?`, ans: s + 3 * k, hint: line(s, k, 3) });
  const more = (n, k) => ({ q: k > 0 ? `10 more than ${n}` : `10 less than ${n}`, say: k > 0 ? `Ten more than ${n}` : `Ten less than ${n}`, ans: n + k, hint: line(n, k, 1) });
  const lots = (n, k) => ({ q: `${n} groups of ${k}`, say: `${n} groups of ${k}`, ans: n * k, hint: { t: 'rows', n, k } });
  const POOL = [
    [() => add(R(3, 8), R(2, 4)), () => add(R(3, 8), R(2, 4)), () => bond(R(5, 9), 10), () => dbl(R(2, 6)), () => { const k = pick([2, 10]); return count(k * R(1, 3), k); }, () => take(R(6, 10), R(1, 4))],
    [() => add(R(5, 9), R(4, 9)), () => bond(R(3, 8), 10), () => dbl(R(5, 10)), () => more(R(12, 68), 10), () => { const k = pick([2, 5]); return count(k * R(1, 5), k); }, () => take(R(11, 15), R(2, 5))],
    [() => { const o = R(1, 6); return add(10 * R(2, 6) + o, R(2, 9 - o)); }, () => { const o = R(5, 9); return take(10 * R(2, 5) + o, R(2, o)); }, () => bond(R(12, 18), 20), () => half(R(3, 10)), () => more(R(21, 89), -10), () => count(R(11, 49), 10)],
    [() => add(R(12, 49), 10 * R(2, 4)), () => { const o = R(5, 9); return add(10 * R(1, 6) + o, R(11 - o, 9)); }, () => lots(R(3, 5), pick([2, 5])), () => count(3 * R(1, 4), 3), () => half(R(8, 15)), () => take(R(41, 89), 10 * R(1, 3))],
    [() => { const a = R(1, 5), b = R(1, 4), x = 10 * R(2, 5) + a, y = 10 * R(1, 3) + b; return { ...add(x, y), hint: { t: 'text', s: `${x - a} and ${y - b} is ${x - a + y - b}. Then add ${a} and ${b}.` } }; },
      () => lots(R(3, 6), pick([3, 5, 10])), () => { const a = R(21, 60); return bond(a, a + R(4, 9)); }, () => take(R(50, 99), 10 * R(2, 4)), () => { const o = R(1, 4); return take(10 * R(3, 8) + o, R(o + 1, 9)); }],
  ];
  // Boss shields are always about 20, the hero's own number.
  const TWENTY = [
    [() => bond(R(14, 19), 20), () => take(20, R(1, 5)), () => add(10, 10), () => dbl(10)],
    [() => bond(R(11, 19), 20), () => take(20, R(2, 9)), () => bond(10, 20)],
    [() => bond(R(10, 17), 20), () => take(20, R(5, 11)), () => half(20)],
    [() => add(R(11, 49), 20), () => lots(4, 5), () => take(20, R(7, 14)), () => take(R(41, 79), 20)],
    [() => add(R(31, 79), 20), () => take(R(51, 99), 20)],
  ];
  function make(level, last, twenty) {
    let m, n = 0;
    do m = pick((twenty ? TWENTY : POOL)[level - 1])(); while (m.q === last && n++ < 9);
    const set = [m.ans], near = [1, -1, 2, -2, 10, -10, 3, -3].sort(() => Math.random() - .5);
    for (const d of near) { const v = m.ans + d; if (set.length < 3 && v > 0 && !set.includes(v) && (Math.abs(d) < 10 || m.ans > 15)) set.push(v); }
    return { ...m, opts: set.sort(() => Math.random() - .5) };
  }
  function record(s, first) { // s = {lvl, run, miss, seen, first}
    s.seen++;
    if (first) { s.first++; s.miss = 0; if (++s.run >= 4 && s.lvl < 5) { s.lvl++; s.run = 0; } }
    else { s.run = 0; if (++s.miss >= 2 && s.lvl > 1) { s.lvl--; s.miss = 0; } }
  }
  root.Maths = { make, record, LEVELS };
  if (typeof module !== 'undefined') module.exports = root.Maths;
})(typeof window !== 'undefined' ? window : globalThis);
