/* The maths in the shop. Each job is made here; game.js draws it.
   Level 1 is easy going for early Year 2. Skills go up after 3, then 4, then 5 first-try answers in a row.
   They go down after 2 misses in a row, or straight back down after a miss on the first job at a new level. */
(function (root) {
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[R(0, a.length - 1)];
  const NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
  const cash = n => '$' + n;

  const SKILLS = {
    add:    { name: 'Adding big orders',        levels: ['Adding to 18', 'Two-digit plus one-digit', 'Two-digit plus two-digit', 'Finding the missing part'] },
    groups: { name: 'Equal groups (times)',     levels: ['Groups of 2', 'Groups of 2, 5 and 10', 'Groups of 3 and 4', 'Groups, then some more'] },
    money:  { name: 'Money and change',         levels: ['Paying up to $15', 'Paying up to $30', 'Change from $20', 'Change from $50'] },
    top:    { name: 'Halves, quarters, eighths', levels: ['Half and quarter', 'Half, quarter and eighth', 'Two toppings', 'Three quarters and more'] },
    share:  { name: 'Sharing (divide)',         levels: ['Sharing up to 12', 'Sharing up to 20', 'Sharing with some left', 'Sharing in your head'] },
    pack:   { name: 'Packing boxes',            levels: ['Tens and ones', 'Boxes of 5', 'Boxes of 3 and 4', 'How many boxes?'] },
    left:   { name: 'Spending (take away)',     levels: ['Pick what is left', 'Pick what is left, closer answers', 'Work out what is left', 'Work out what is left'] },
  };

  const FR = { '1/2': 'half', '1/4': 'one quarter', '1/8': 'one eighth', '3/4': 'three quarters', '3/8': 'three eighths' };
  const val = f => { const [a, b] = f.split('/'); return a / b; };
  const TOP = [['pepperoni', 'pepperoni'], ['mushroom', 'mushroom'], ['olive', 'olives']];

  const MAKE = {
    add(l) {
      let a, b;
      if (l === 1) { a = R(4, 9); b = R(3, 9); }
      if (l === 2) { a = R(12, 38); b = R(4, 9); }
      if (l === 3) { a = R(14, 55); b = R(13, 44); }
      if (l === 4) {
        const t = R(24, 80); a = R(11, t - 8);
        return { kind: 'num', text: `We need ${t} pizzas for our party. We have ${a}. How many more do we need?`, unit: 'more pizzas', answer: t - a,
          hint: { t: 'jump', from: a, to: t }, hintText: `Start at ${a} and count up to ${t}.`, why: `${a} and ${t - a} make ${t}.` };
      }
      const [x, y] = pick([['cheese', 'mushroom'], ['pepperoni', 'cheese'], ['veggie', 'pepperoni']]);
      return { kind: 'num', text: `Big order! ${a} ${x} pizzas and ${b} ${y} pizzas. How many pizzas is that?`, unit: 'pizzas', answer: a + b,
        hint: { t: 'dots', parts: [a, b] }, hintText: 'Fill up the tens first, then count the rest.', why: `${a} + ${b} = ${a + b}` };
    },
    groups(l) {
      let n, k, e = 0;
      if (l === 1) { n = R(2, 6); k = 2; }
      if (l === 2) { k = pick([2, 5, 10, 5]); n = k === 2 ? R(6, 10) : R(2, 5); }
      if (l === 3) { k = pick([3, 4]); n = R(3, 6); }
      if (l === 4) { k = pick([3, 4, 5]); n = R(3, 6); e = R(2, 6); }
      return { kind: 'num', text: `${n} friends want ${k} slices each${e ? `. I want ${e} slices too` : ''}. How many slices altogether?`, unit: 'slices', answer: n * k + e,
        hint: { t: 'rows', n, k, e }, hintText: `Each row is one friend. Count by ${k}s${e ? `, then add ${e}` : ''}.`,
        why: `${n} groups of ${k} is ${n * k}${e ? `, and ${e} more is ${n * k + e}` : ''}.` };
    },
    money(l) {
      if (l <= 2) {
        const p = l === 1 ? R(4, 15) : R(16, 30);
        return { kind: 'money', text: `The bill is ${cash(p)}. Help me count out the money.`, answer: p, show: l === 1,
          hintText: 'Start with the biggest note that fits. Then add smaller ones.', why: `This makes ${cash(p)}.` };
      }
      const paid = l === 3 ? 20 : 50, p = l === 3 ? R(6, 18) : R(17, 46);
      return { kind: 'money', text: `The bill is ${cash(p)}. I gave you ${cash(paid)}. How much change do I get?`, answer: paid - p, show: false,
        hint: { t: 'jump', from: p, to: paid }, hintText: `Count up from ${cash(p)} to ${cash(paid)}.`, why: `${cash(p)} and ${cash(paid - p)} make ${cash(paid)}.` };
    },
    top(l) {
      let n = 8, fs;
      if (l === 1) { n = pick([4, 8]); fs = [n === 4 ? pick(['1/2', '1/4']) : '1/2']; }
      if (l === 2) fs = [pick(['1/4', '1/8', '1/4', '1/2'])];
      if (l === 3) fs = pick([['1/2', '1/4'], ['1/4', '1/4'], ['1/2', '1/8']]);
      if (l === 4) fs = pick([['3/4'], ['3/4', '1/8'], ['3/8', '1/2'], ['1/2', '3/8']]);
      const ts = TOP.slice().sort(() => Math.random() - .5).slice(0, fs.length);
      const need = fs.map((f, i) => ({ top: ts[i][0], word: ts[i][1], f, n: n * val(f) }));
      return { kind: 'top', slices: n, need, answer: need.map(q => q.n).join(),
        text: `Please put ${need.map(q => `${q.word} on ${FR[q.f]}`).join(' and ')} of my pizza.`,
        hint: { t: 'cut', slices: n, f: fs[0] }, hintText: `The dark lines cut the pizza into ${{ 2: 'halves: 2', 4: 'quarters: 4', 8: 'eighths: 8' }[fs[0].split('/')[1]]} equal parts.`,
        why: need.map(q => `${FR[q.f][0].toUpperCase() + FR[q.f].slice(1)} of ${n} slices is ${q.n}.`).join(' ') };
    },
    share(l) {
      let p, e, r = 0;
      if (l === 1) { p = R(2, 3); e = R(2, 4); }
      if (l === 2) { p = R(3, 5); e = R(3, 4); }
      if (l === 3) { p = R(3, 4); e = R(2, 4); r = R(1, p - 1); }
      if (l === 4) {
        p = pick([2, 3, 4, 5]); e = R(4, 8);
        return { kind: 'num', text: `Our table has ${p} friends and ${p * e} slices. We share them equally. How many slices each?`, unit: 'slices each', answer: e,
          hint: { t: 'rows', n: p, k: e, e: 0 }, hintText: 'Each row is one friend. How many are in a row?', why: `${p} groups of ${e} make ${p * e}.` };
      }
      return { kind: 'deal', plates: p, total: p * e + r, answer: e, text: r
        ? `Share ${p * e + r} slices so ${p} friends get the same. Some will be left over.`
        : `Share ${p * e} slices so ${p} friends get the same.`,
        hintText: 'Give one slice to every plate, then go around again.', why: `Each friend gets ${e}${r ? ` and ${r} ${r > 1 ? 'are' : 'is'} left over` : ''}.` };
    },
    pack(l) {
      let k, f, r;
      if (l === 1) { k = 10; f = R(1, 6); r = R(1, 9); }
      if (l === 2) { k = 5; f = R(2, 6); r = R(0, 4); }
      if (l === 3) { k = pick([3, 4]); f = R(2, 6); r = R(1, k - 1); }
      if (l === 4) {
        k = pick([4, 5, 10]); f = R(2, 6); r = R(1, k - 1);
        return { kind: 'num', text: `I need ${k * f + r} pizzas. A box holds ${k}. How many boxes do you need so they all fit?`, unit: 'boxes', answer: f + 1,
          hint: { t: 'rows', n: f, k, e: r }, hintText: 'Each row is one box. The extra pizzas need a box too.', why: `${f} full boxes and 1 more box for the last ${r}.` };
      }
      return { kind: 'pack', k, total: k * f + r, full: f, rest: r, answer: f + ',' + r, text: `I need ${k * f + r} pizzas. A box holds ${k}. How many full boxes, and how many left over?`,
        hint: { t: 'rows', n: f, k, e: r }, hintText: 'Each row is one full box.', why: `${f} boxes of ${k} is ${k * f}${r ? `, and ${r} left over` : ', with none left over'}.` };
    },
    left(l, have, cost, what) {
      const a = have - cost, o = { text: `You have ${cash(have)}. The ${what} costs ${cash(cost)}. How much will you have left?`, unit: 'dollars left', answer: a,
        hint: { t: 'jump', from: cost, to: have }, hintText: `Count up from ${cash(cost)} to ${cash(have)}.`, why: `${cash(have)} take away ${cash(cost)} is ${cash(a)}.` };
      if (l >= 3) return { kind: 'num', ...o };
      const near = l === 1 ? [10, -10, 20, 5, 15, 30] : [1, -1, 10, -10, 2, 9], set = [a];
      for (const d of near.sort(() => Math.random() - .5)) if (set.length < 3 && a + d >= 0 && !set.includes(a + d)) set.push(a + d);
      return { kind: 'choice', opts: set.sort((x, y) => x - y), ...o };
    },
  };

  function make(skill, level, ...rest) { return { skill, level, ...MAKE[skill](level, ...rest) }; }
  const fresh = () => Object.fromEntries(Object.keys(SKILLS).map(k => [k, { lvl: 1, run: 0, miss: 0, seen: 0, first: 0, last: 0 }]));
  function record(rec, skill, firstTry, stamp) {
    const r = rec[skill]; r.seen++; r.last = stamp;
    if (firstTry) { r.first++; r.run++; r.miss = 0; if (r.run >= r.lvl + 2 && r.lvl < 4) { r.lvl++; r.run = 0; r.fresh = 1; return 1; } r.fresh = 0; }
    else { r.miss++; r.run = 0; const back = r.miss >= 2 || r.fresh; r.fresh = 0; if (back && r.lvl > 1) { r.lvl--; r.miss = 0; return -1; } }
    return 0;
  }
  root.Maths = { SKILLS, make, fresh, record, R, pick, NUM };
  if (typeof module !== 'undefined') module.exports = root.Maths;
})(typeof window !== 'undefined' ? window : globalThis);
