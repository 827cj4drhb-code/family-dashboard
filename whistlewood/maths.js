/* The puzzles of Whistlewood: nine in chapter one, five harder ones in chapter two. Each maker returns plain data; puzzles.js draws it.
   Level 1 is early Year 2. Three first-try answers in a row moves a puzzle up a level, or only two while there has been no miss since the last move up. Two misses in a row moves it down. */
(function (root) {
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[R(0, a.length - 1)];
  const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = R(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const near = (ans, ds, lo = 0, n = 4) => { const s = [ans]; for (const d of shuf(ds)) if (s.length < n && ans + d >= lo && !s.includes(ans + d)) s.push(ans + d); let k = 1; while (s.length < n) { if (!s.includes(ans + k)) s.push(ans + k); k++; } return s.sort((a, b) => a - b); };
  const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const THINGS = ['berry', 'leaf', 'shell', 'feather'], MANY = { berry: 'berries', leaf: 'leaves', shell: 'shells', feather: 'feathers' };

  const TYPES = {
    path:    { name: 'Finding the way', about: 'Planning steps and turns on a grid', levels: ['Short trips with arrows', 'Around logs', 'Pick something up on the way', 'Forward, turn left, turn right'] },
    shape:   { name: 'Shape clues', about: 'Naming shapes from sides, corners and faces', levels: ['Counting sides and corners', 'Equal and unequal sides', 'Solid shapes', 'Corners altogether'] },
    mirror:  { name: 'Mirror wings', about: 'Making both halves match', levels: ['Small wings', 'Bigger wings', 'Two colours', 'Top and bottom, two colours'] },
    flash:   { name: 'Firefly flash', about: 'Seeing how many without counting by ones', levels: ['Up to 10', '11 to 20', 'Groups of fireflies', '21 to 40'] },
    line:    { name: 'Number trail', about: 'Placing a number on a line', levels: ['0 to 20', 'Tens and fives to 100', 'Any number to 100', 'Numbers to 200'] },
    clue:    { name: 'Number detective', about: 'Using clues to rule numbers out', levels: ['More than, less than', 'Even and odd', 'Tens and ones', 'Three clues'] },
    measure: { name: 'How long?', about: 'Measuring, and comparing lengths', levels: ['Counting leaves', 'Not starting at 0', 'How much longer', 'The broken ruler'] },
    graph:   { name: 'Nature graphs', about: 'Reading a picture graph', levels: ['Most, least, how many', 'How many more', 'Putting rows together', 'Each picture means 2'] },
    days:    { name: 'Days and dates', about: 'Days of the week and the calendar', levels: ['The next day', 'A few days on or back', 'Reading a calendar', 'Weeks and days between'] },
    team:    { ch: 2, name: 'Team power', about: 'Choosing friends whose strengths add to an exact total', levels: ['Two friends', 'Three friends', 'Part of a two-digit load is done', 'Bigger loads, three friends'] },
    map:     { ch: 2, name: 'Treasure map', about: 'Finding squares like C4 on a grid map', levels: ['Finding a square', 'Moves from a landmark', 'Two moves from a square', 'Three moves from a square'] },
    lock:    { ch: 2, name: 'Secret code', about: 'Working out a code from clues', levels: ['One step for each number', 'Doubles, halves and differences', 'Two clues at once', 'Three numbers'] },
    trade:   { ch: 2, name: 'Swap shop', about: 'Multiplying and dividing by swapping', levels: ['Groups of 2, 3, 5 and 10', 'How many do I need?', 'Two swaps in a row', 'Swap, then spend'] },
    order:   { ch: 2, name: 'Line up', about: 'Using clues to put friends in order', levels: ['Three friends', 'Four friends', 'Four friends, trickier clues', 'Five friends'] },
  };

  const FLAT = {
    circle: { n: 0, clue: ['I am round. I have no corners.'] }, triangle: { n: 3, clue: ['I have 3 straight sides.', 'I have 3 corners.'] },
    square: { n: 4, clue: ['I have 4 corners. My sides are all the same length.'] }, rectangle: { n: 4, clue: ['I have 4 corners. I have 2 long sides and 2 short sides.'] },
    pentagon: { n: 5, clue: ['I have 5 straight sides.', 'I have 5 corners.'] }, hexagon: { n: 6, clue: ['I have 6 straight sides.', 'I have 6 corners.'] },
  };
  const SOLID = {
    sphere: { clue: 'I have no flat faces. I can roll any way.', why: 'A sphere is round all over, like a ball.' }, cube: { clue: 'I have 6 flat faces. They are all squares.', why: 'A cube has 6 square faces, like a dice.' },
    cylinder: { clue: 'I have 2 flat faces. They are both circles.', why: 'A cylinder has a circle at each end, like a can.' }, cone: { clue: 'I have 1 flat face and 1 point.', why: 'A cone has a circle at one end and a point at the other.' },
    pyramid: { clue: 'My sides are triangles. They meet at a point.', why: 'A pyramid has triangle sides that meet at the top.' },
  };
  const DIR = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // up, right, down, left

  // Walks a list of moves. 'U','R','D','L' or, at level 4, 'F','<','>'.
  function walk(q, moves) {
    let [x, y] = q.start, d = q.face, got = !q.item, steps = [[x, y, d]];
    for (const m of moves) {
      if (m === '<') d = (d + 3) % 4; else if (m === '>') d = (d + 1) % 4;
      else {
        if (m !== 'F') d = 'URDL'.indexOf(m);
        const nx = x + DIR[d][0], ny = y + DIR[d][1];
        if (nx < 0 || ny < 0 || nx >= q.size || ny >= q.size || q.logs.some(l => l[0] === nx && l[1] === ny)) { steps.push([x, y, d, 'bump']); return { ok: false, bump: true, steps }; }
        x = nx; y = ny;
      }
      if (q.item && x === q.item[0] && y === q.item[1]) got = true;
      steps.push([x, y, d, got ? 'got' : '']);
    }
    return { ok: got && x === q.home[0] && y === q.home[1], steps, got };
  }
  function solve(q) { // fewest moves
    const key = s => s.join(), seen = new Set(), line = [[[q.start[0], q.start[1], q.face, q.item ? 0 : 1], '']];
    seen.add(key(line[0][0]));
    while (line.length) {
      const [[x, y, d, g], m] = line.shift();
      if (g && x === q.home[0] && y === q.home[1]) return m;
      for (const k of q.turns ? 'F<>' : 'URDL') {
        let s;
        if (k === '<' || k === '>') s = [x, y, (d + (k === '>' ? 1 : 3)) % 4, g];
        else { const e = q.turns ? d : 'URDL'.indexOf(k), nx = x + DIR[e][0], ny = y + DIR[e][1]; if (nx < 0 || ny < 0 || nx >= q.size || ny >= q.size || q.logs.some(l => l[0] === nx && l[1] === ny)) continue; s = [nx, ny, q.turns ? d : 0, g || (q.item && q.item[0] === nx && q.item[1] === ny) ? 1 : 0]; }
        if (!seen.has(key(s))) { seen.add(key(s)); line.push([s, m + k]); }
      }
    }
    return null;
  }

  const MAKE = {
    path(l) {
      const size = l === 3 ? 5 : 4, want = [[2, 4], [4, 6], [5, 8], [4, 6]][l - 1], logs = [0, 4, 5, 2][l - 1];
      for (; ;) {
        const cells = shuf(Array.from({ length: size * size }, (_, i) => [i % size, Math.floor(i / size)]));
        const q = { size, turns: l === 4, face: l === 4 ? R(0, 3) : 0, start: cells[0], home: cells[1], item: l === 3 ? cells[2] : null, logs: cells.slice(3, 3 + logs) };
        const s = solve(q); if (!s || s.length < want[0] || s.length > want[1]) continue;
        if (l === 4 && ![...s].some(m => m !== 'F')) continue;
        return { ...q, best: s, text: q.item ? 'Get the berry first. Then go home to the nest.' : l === 4 ? 'Plan the trip to the nest. Turn first, then go forward.' : 'Plan the trip to the nest. Then press Go.', hint: 'Follow the footprints.', why: 'This trip works. Press Go to see it.' };
      }
    },
    shape(l) {
      if (l <= 2) {
        let ans, opts;
        if (l === 1) { ans = pick(['circle', 'triangle', 'pentagon', 'hexagon', pick(['square', 'rectangle'])]); const seen = [FLAT[ans].n]; opts = [ans]; for (const k of shuf(Object.keys(FLAT))) if (opts.length < 4 && !seen.includes(FLAT[k].n)) { opts.push(k); seen.push(FLAT[k].n); } }
        else { ans = pick(['square', 'rectangle', 'square', 'rectangle', 'hexagon', 'pentagon']); opts = [...new Set(['square', 'rectangle', ans, ...shuf(['triangle', 'pentagon', 'hexagon'])])].slice(0, 4); }
        const clue = l === 1 && FLAT[ans].n === 4 ? pick(['I have 4 straight sides.', 'I have 4 corners.']) : pick(FLAT[ans].clue);
        return { clue, text: 'Which shape am I?', opts: shuf(opts), ans, dots: 1, hint: 'The dots show the corners. Count them.', why: `I am a ${ans}. ${FLAT[ans].n ? `I have ${FLAT[ans].n} sides and ${FLAT[ans].n} corners.` : 'I have no corners.'}` };
      }
      if (l === 3) { const ans = pick(Object.keys(SOLID)); return { clue: SOLID[ans].clue, text: 'Which shape am I?', opts: shuf([ans, ...shuf(Object.keys(SOLID).filter(k => k !== ans)).slice(0, 3)]), ans, names: 1, hint: 'Look at the flat parts of each shape.', why: SOLID[ans].why }; }
      const a = pick(['triangle', 'square', 'pentagon', 'hexagon']), b = pick(['triangle', 'square', 'rectangle', 'pentagon']), c = pick(['', '', 'triangle']), show = [a, b, c].filter(Boolean), ans = show.reduce((t, k) => t + FLAT[k].n, 0);
      return { show, text: 'How many corners altogether?', opts: near(ans, [1, -1, 2, -2, 3]), ans, hint: 'The dots show the corners. Count them all.', why: `${show.map(k => FLAT[k].n).join(' and ')} makes ${ans}.` };
    },
    mirror(l) {
      const rows = l === 1 ? 3 : 4, cols = l === 1 ? 2 : 3, two = l >= 3, flip = l === 4, n = [3, 4, 5, 5][l - 1], cells = shuf(Array.from({ length: rows * cols }, (_, i) => i)).slice(0, n);
      const half = Array(rows * cols).fill(0); cells.forEach((c, i) => { half[c] = two && i % 2 ? 2 : 1; });
      const ans = half.map((_, i) => { const r = Math.floor(i / cols), c = i % cols; return flip ? half[(rows - 1 - r) * cols + c] : half[r * cols + cols - 1 - c]; });
      return { rows, cols, two, flip, half, ans, text: `Paint the ${flip ? 'bottom' : 'other'} wing so both sides match.`, hint: 'Think of folding it on the line. Fix the red squares.', why: 'Now both wings match.' };
    },
    flash(l) {
      const n = l === 1 ? R(4, 10) : l === 2 ? R(11, 19) : l === 4 ? R(21, 39) : 0;
      if (l === 3) { const a = pick([[5, 5], [4, 4], [3, 3], [5, 4], [6, 5], [4, 4, 4], [5, 5, 2], [5, 5, 3], [6, 6], [3, 3, 3]]), t = a.reduce((x, y) => x + y); return { groups: a, n: t, ms: 2600, ans: t, opts: near(t, [1, -1, 2, -2]), text: 'How many fireflies did you see?', hint: 'Look at each group. Then add the groups.', why: `${a.join(' and ')} makes ${t}.` }; }
      const tens = Math.floor(n / 10), ones = n % 10;
      return { n, ms: [2200, 2800, 0, 3400][l - 1], ans: n, opts: near(n, l === 1 ? [1, -1, 2, -2] : [1, -1, 2, 10, -10], 1), text: 'How many fireflies did you see?', hint: l === 1 ? 'A full box is 10. A full row is 5.' : 'A full box is 10. Count the tens first.', why: l === 1 ? (n > 5 ? `5 and ${n - 5} makes ${n}.` : `There are ${n}.`) : `${tens} ${tens > 1 ? 'tens' : 'ten'} and ${ones} makes ${n}.` };
    },
    line(l) {
      const t = l === 1 ? pick([2, 3, 4, 6, 7, 8, 9, 11, 12, 13, 14, 16, 17, 18, 19]) : l === 2 ? 5 * pick([2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15, 16, 17, 18]) : l === 3 ? pick([R(12, 47), R(53, 92)]) : 5 * pick([R(4, 18), R(22, 36)]);
      return { ...[{ hi: 20, tick: 1, labels: [0, 10, 20], snap: 1, tol: 0 }, { hi: 100, tick: 10, labels: [0, 50, 100], snap: 5, tol: 0 }, { hi: 100, tick: 10, labels: [0, 50, 100], snap: 1, tol: 3 }, { hi: 200, tick: 20, labels: [0, 100, 200], snap: 1, tol: 7 }][l - 1],
        ans: t, text: `Slide me to ${t} on the trail.`, hint: l === 1 ? `Count on or back from ${t > 10 && t < 16 || t > 5 && t < 10 ? 10 : t > 15 ? 20 : 0}.` : 'Now more marks have numbers. Look again.', why: `This is where ${t} goes.` };
    },
    clue(l) {
      const even = n => n % 2 === 0, T = n => Math.floor(n / 10), O = n => n % 10;
      for (; ;) {
        const ans = l === 1 ? R(3, 18) : l === 2 ? R(4, 30) : R(21, 89), hi = l === 1 ? 20 : l === 2 ? 35 : 99;
        const more = (() => { const k = ans - R(1, l > 2 ? 9 : 4); return { s: `I am more than ${k}.`, t: n => n > k }; })(), less = (() => { const k = ans + R(1, l > 2 ? 9 : 4); return { s: `I am less than ${k}.`, t: n => n < k }; })();
        const par = { s: even(ans) ? 'I am an even number.' : 'I am an odd number.', t: n => even(n) === even(ans) };
        const tens = { s: `I have ${T(ans)} tens.`, t: n => T(n) === T(ans) }, ones = { s: `I have ${O(ans)} ones.`, t: n => O(n) === O(ans) }, sum = { s: `My two digits add up to ${T(ans) + O(ans)}.`, t: n => T(n) + O(n) === T(ans) + O(ans) };
        const clues = l === 1 ? [more, less] : l === 2 ? [pick([more, less]), par] : l === 3 ? pick([[tens, par], [tens, pick([more, less])], [ones, less], [ones, more]]) : pick([[sum, par, more], [sum, tens], [more, less, par], [ones, more, less]]);
        const pool = shuf(Array.from({ length: hi - (l > 2 ? 9 : 0) }, (_, i) => i + (l > 2 ? 10 : 1))).filter(n => n !== ans && !clues.every(c => c.t(n)));
        const others = []; for (const c of clues) { const d = pool.find(n => !others.includes(n) && !c.t(n) && clues.every(k => k === c || k.t(n))); if (d) others.push(d); }
        if (others.length < clues.length) continue;
        for (const n of pool) if (others.length < (l < 3 ? 3 : 4) && !others.includes(n) && Math.abs(n - ans) < (l > 2 ? 40 : 15)) others.push(n);
        const opts = [ans, ...others].sort((a, b) => a - b);
        return { clues: clues.map(c => c.s), opts, ans, out: opts.filter(n => !clues[0].t(n)), text: 'Which number am I?', hint: 'Use the first clue. The crossed numbers can not be right.', why: `Only ${ans} fits every clue.` };
      }
    },
    measure(l) {
      if (l === 1) { const ans = R(3, 9); return { unit: 'leaf', bars: [[0, ans]], max: 10, ans, opts: near(ans, [1, -1, 2, -2], 1), text: 'How many leaves long is the twig?', hint: 'Count the leaves under the twig.', why: `The twig is ${ans} leaves long.` }; }
      if (l === 3) { const a = R(4, 11), b = a - R(1, Math.min(5, a - 2)), ans = a - b, flip = Math.random() < .5; return { unit: 'cm', bars: flip ? [[0, b], [0, a]] : [[0, a], [0, b]], from: 0, max: 12, ans, gap: [b, a], opts: near(ans, [1, -1, 2, a - ans], 1), text: `How much longer is the ${flip ? 'red' : 'green'} twig?`, post: 'cm', hint: 'Count only the extra part. It is glowing.', why: `From ${b} to ${a} is ${ans}.` }; }
      const base = l === 2 ? 0 : R(4, 9), s = base + R(1, 3), ans = l === 2 ? R(3, 7) : R(4, 9), e = s + ans;
      return { unit: 'cm', bars: [[s, e]], from: base, max: 12 + (l === 4 ? 2 : 0), ans, opts: near(ans, [e - ans, 1, -1, 2], 1), text: 'How long is the twig?', post: 'cm', warn: l === 2 ? 'Look where it starts!' : 'This ruler is broken!', jumps: [s, e], hint: `Count the jumps from ${s} to ${e}.`, why: `From ${s} to ${e} is ${ans} jumps.` };
    },
    graph(l) {
      const k = l === 4 ? 2 : 1, cats = shuf(THINGS).slice(0, l === 1 ? 3 : 4), counts = shuf([1, 2, 3, 4, 5, 6, 7]).slice(0, cats.length), v = i => counts[i] * k, rows = cats.map((c, i) => [c, counts[i]]);
      const g = { rows, each: k };
      if (l === 1) {
        const w = R(0, 2); if (w < 2) { const t = w ? Math.min(...counts) : Math.max(...counts), ans = cats[counts.indexOf(t)]; return { ...g, pics: 1, opts: cats.slice(), ans, mark: [ans], text: `Which did I find the ${w ? 'least' : 'most'} of?`, hint: `Find the ${w ? 'shortest' : 'longest'} row.`, why: `The ${w ? 'shortest' : 'longest'} row is ${MANY[ans]}.` }; }
        const i = R(0, cats.length - 1); return { ...g, ans: v(i), opts: near(v(i), [1, -1, 2, -2], 1), mark: [cats[i]], text: `How many ${MANY[cats[i]]} did I find?`, hint: 'Count along the glowing row.', why: `There ${v(i) > 1 ? 'are' : 'is'} ${v(i)}.` };
      }
      const [i, j] = shuf(cats.map((_, i) => i)).slice(0, 2).sort((a, b) => counts[b] - counts[a]);
      if (l === 2 || (l === 4 && Math.random() < .4)) { const ans = v(i) - v(j); return { ...g, ans, opts: near(ans, k > 1 ? [1, 2, -2, 4, -1] : [1, -1, 2, v(i) - ans], 1), mark: [cats[i], cats[j]], more: 1, text: `How many more ${MANY[cats[i]]} than ${MANY[cats[j]]}?`, hint: 'Match them up. Count the ones with no partner.', why: `${v(i)} take away ${v(j)} is ${ans}.` }; }
      if (l === 4 && Math.random() < .5) return { ...g, ans: v(i), opts: near(v(i), [counts[i] - v(i), 1, 2, -2], 1), mark: [cats[i]], text: `How many ${MANY[cats[i]]} did I find?`, hint: 'Each picture means 2. Count by twos.', why: `${counts[i]} pictures, 2 each, is ${v(i)}.` };
      const ans = v(i) + v(j); return { ...g, ans, opts: near(ans, [1, -1, 2, -2], 1), mark: [cats[i], cats[j]], text: `How many ${MANY[cats[i]]} and ${MANY[cats[j]]} altogether?`, hint: k > 1 ? 'Each picture means 2. Count both glowing rows by twos.' : 'Count both glowing rows.', why: `${v(i)} and ${v(j)} makes ${ans}.` };
    },
    days(l) {
      if (l <= 2) {
        const d = R(0, 6), k = l === 1 ? pick([1, 1, -1]) : pick([2, 3, -2, 2, 3]), a = (d + k + 7) % 7, n = Math.abs(k), opts = shuf([...new Set([a, (d - k + 7) % 7, (a + 1) % 7, (a + 6) % 7, (a + 3) % 7])].filter(x => x !== d && x !== a).slice(0, 3).concat(a)).map(i => DAYS[i]);
        return { week: d, k, opts, ans: DAYS[a], text: l === 1 ? `What day comes just ${k > 0 ? 'after' : 'before'} ${DAYS[d]}?` : `What day is ${n} days ${k > 0 ? 'after' : 'before'} ${DAYS[d]}?`, hint: 'Hop along the days.', why: `It is ${DAYS[a]}.` };
      }
      const first = R(0, 6), len = pick([30, 31]), day = n => (first + n - 1) % 7, cal = { first, len };
      if (l === 3) { const n = R(4, 28), a = day(n); return { cal, mark: [n], ans: DAYS[a], opts: shuf([DAYS[a], ...shuf([1, 2, 5, 6].map(x => DAYS[(a + x) % 7])).slice(0, 3)]), text: `What day of the week is the ${n}${ord(n)}?`, hint: `Find ${n}. Then look up to the top.`, why: `The ${n}${ord(n)} is a ${DAYS[a]}.` }; }
      const a = R(2, 20);
      if (Math.random() < .5) { const ans = a + 7; return { cal, mark: [a], ans, opts: near(ans, [-1, 1, -2, 3]), text: `Today is the ${a}${ord(a)}. What date is it in one week?`, hint: 'One week is 7 days. Go down one row.', why: `${a} and 7 more is ${ans}.` }; }
      const ans = R(3, 9); return { cal, mark: [a, a + ans], ans, opts: near(ans, [1, -1, 2, -2], 1), text: `Today is the ${a}${ord(a)}. My party is on the ${a + ans}${ord(a + ans)}. How many sleeps to go?`, hint: `Start at ${a}. Count each hop to ${a + ans}.`, why: `From ${a} to ${a + ans} is ${ans} sleeps.` };
    },
  };
  Object.assign(MAKE, {
    team(l, { friends }) { // friends: [{ id, name, pow }], the ones who can help with this job
      const size = [2, 3, 2, 3][l - 1], f = shuf(friends).slice(0, l === 1 ? 4 : 6), sum = a => a.reduce((t, i) => t + f[i].pow, 0);
      const pickN = Math.min(size, f.length - 1), best = shuf(f.map((_, i) => i)).slice(0, pickN), need = sum(best), done = l < 3 ? 0 : l === 3 ? R(11, 30) : R(25, 60);
      return { friends: f, best, need, done, size: pickN, total: need + done, hint: done ? `First work out ${done + need} take away ${done}. That is ${need}.` : `Try ${f[best[0]].name} first. Then find who makes ${need}.`, why: `${best.map(i => f[i].pow).join(' and ')} makes ${need}.` };
    },
    map(l) {
      const N = 5, name = ([a, b]) => 'ABCDE'[a] + (b + 1), W = ['right', 'left', 'down', 'up'], D = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      const marks = shuf(Array.from({ length: 25 }, (_, i) => [i % 5, Math.floor(i / 5)])).slice(0, 3).map((p, i) => [['palm', 'rock', 'hut'][i], ...p]);
      if (l === 1) for (; ;) { const p = [R(0, 4), R(0, 4)]; if (marks.some(m => m[1] === p[0] && m[2] === p[1])) continue; return { N, marks, ans: p, trail: [p], text: `The treasure is in ${name(p)}. Tap that square.`, hint: `Find ${name(p)[0]} along the top. Then go down to ${name(p)[1]}.`, why: `This is ${name(p)}.` }; }
      for (; ;) {
        const s = l === 2 ? marks[0].slice(1) : [R(0, 4), R(0, 4)], n = l === 4 ? 3 : 2, trail = [s], say = []; let [a, b] = s, last = -1, ok = 1;
        for (let i = 0; i < n; i++) { const d = pick([0, 1, 2, 3].filter(k => last < 0 || (k > 1) !== (last > 1))), k = R(1, l === 2 ? 2 : 3); a += D[d][0] * k; b += D[d][1] * k; last = d; if (a < 0 || b < 0 || a > 4 || b > 4) { ok = 0; break; } trail.push([a, b]); say.push(`${k} ${W[d]}`); }
        if (!ok || (a === s[0] && b === s[1])) continue;
        return { N, marks, ans: [a, b], trail, text: `Start at ${l === 2 ? 'the palm tree' : name(s)}. Go ${say.slice(0, -1).join(', ')}, then ${say[say.length - 1]}. Tap the treasure square.`, hint: `The start and the first stop are marked. Now go ${say.slice(1).join(', then ')}.`, why: `The treasure is in ${name([a, b])}.` };
      }
    },
    lock(l) {
      const P = ['first', 'second', 'third'];
      for (; ;) {
        const n = l === 4 ? 3 : 2, a = Array.from({ length: n }, () => R(1, 9)), c = [];
        if (l === 1) { if (a[0] === a[1]) continue; const d = a[1] - a[0]; if (Math.abs(d) > 5) continue; c.push([`The first number is ${a[0]}.`, v => v[0] === a[0]], [`The second number is ${Math.abs(d)} ${d > 0 ? 'more' : 'less'} than the first.`, v => v[1] === v[0] + d]); }
        if (l === 2) { const k = pick([2, 0]), dbl = a[0] * 2; if (k ? dbl > 9 || a[1] !== dbl : a[0] % 2 || a[1] * 2 !== a[0]) continue; const m = R(2, 9); c.push(pick([[`The first number and ${10 - a[0]} make 10.`, v => v[0] === a[0]], [`The first number is ${m + a[0]} take away ${m}.`, v => v[0] === a[0]]]), [`The second number is ${k ? 'double' : 'half of'} the first.`, v => k ? v[1] === v[0] * 2 : v[1] * 2 === v[0]]); }
        if (l === 3) { const d = a[0] - a[1]; if (d < 1 || d > 5) continue; c.push([`Both numbers add up to ${a[0] + a[1]}.`, v => v[0] + v[1] === a[0] + a[1]], [`The first number is ${d} more than the second.`, v => v[0] - v[1] === d]); }
        if (l === 4) { const d = a[1] - a[0]; if (d < 1 || d > 5) continue; const t = a[0] + a[1] + a[2], k = pick([0, 1]); c.push(k ? [`The first number and ${10 - a[0]} make 10.`, v => v[0] === a[0]] : [`The first number is half of ${2 * a[0]}.`, v => v[0] === a[0]], [`The second number is ${d} more than the first.`, v => v[1] - v[0] === d], [`All three numbers add up to ${t}.`, v => v[0] + v[1] + v[2] === t]); }
        let hits = 0; for (let i = 0; i < 10 ** n; i++) { const v = String(i).padStart(n, '0').split('').map(Number); if (c.every(k => k[1](v))) hits++; }
        if (hits !== 1) continue;
        return { clues: c.map(k => k[0]), ans: a, text: 'Crack the code!', hint: l === 3 ? `Try pairs that add up to ${a[0] + a[1]}. Which pair is ${a[0] - a[1]} apart?` : `The first number is ${a[0]}. Now use the next clue.`, why: `The code is ${a.join(', ')}.` };
      }
    },
    trade(l) {
      if (l === 1) { const k = pick([2, 3, 5, 5, 10]), n = R(k === 2 ? 5 : 3, k === 3 ? 6 : 8); return { swaps: [['shell', 1, 'berry', k]], have: [['shell', n]], ans: n * k, opts: near(n * k, [k, -k, 1, -1, n], 1), show: [[n, k]], text: `I have ${n} shells. How many berries can I get?`, hint: `Count by ${k}s, one for each shell.`, why: `${n} groups of ${k} is ${n * k}.` }; }
      if (l === 2) { const k = pick([2, 3, 4, 5, 10]), n = R(3, k > 4 ? 9 : 7); return { swaps: [['shell', 1, 'berry', k]], ans: n, opts: near(n, [1, -1, 2, -2], 1), show: [[n, k]], text: `I want ${n * k} berries. How many shells do I need?`, hint: `Make groups of ${k} until you reach ${n * k}. How many groups?`, why: `${n} groups of ${k} is ${n * k}.` }; }
      const a = R(2, 4), b = pick([2, 3, 5]), n = l === 3 ? pick([1, 2, 2]) : 0;
      if (l === 3) { const t = n * a * b; return { swaps: [['feather', 1, 'shell', a], ['shell', 1, 'berry', b]], have: [['feather', n]], ans: t, opts: near(t, [b, -b, n * a + b - t, 2 * b], 1), show: [[n * a, b]], text: `I have ${n} feather${n > 1 ? 's' : ''}. How many berries can I get?`, hint: `First swap for shells. That is ${n * a} shells. Then count by ${b}s.`, why: `${n * a} shells, ${b} berries each, is ${n * a * b}.` }; }
      const k = pick([3, 4, 5, 10]), m = R(3, 6), c = R(4, k * m - 2), t = k * m; return { swaps: [['shell', 1, 'berry', k]], have: [['shell', m]], ans: t - c, opts: near(t - c, [1, -1, 10, c - (t - c), -2], 1), show: [[m, k]], text: `I swap ${m} shells for berries. Then I eat ${c} berries. How many are left?`, hint: `First find the berries. ${m} groups of ${k} is ${t}. Then take away ${c}.`, why: `${t} take away ${c} is ${t - c}.` };
    },
    order(l, { friends }) {
      const n = Math.min([3, 4, 4, 5][l - 1], friends.length), f = shuf(friends).slice(0, n), idx = f.map((_, i) => i), nm = i => f[i].name;
      const perms = a => a.length < 2 ? [a] : a.flatMap((v, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [v, ...p])), all = perms(idx);
      for (; ;) {
        const ans = pick(all), at = (p, i) => p.indexOf(i), C = [];
        for (const i of idx) for (const j of idx) if (i !== j) { if (at(ans, i) === at(ans, j) + 1) C.push([`${nm(i)} is just behind ${nm(j)}.`, p => at(p, i) === at(p, j) + 1]); else if (at(ans, i) < at(ans, j)) C.push([`${nm(i)} is somewhere in front of ${nm(j)}.`, p => at(p, i) < at(p, j)]); }
        for (const i of idx) { if (l !== 3) { if (at(ans, i) === 0) C.push([`${nm(i)} is first.`, p => p[0] === i]); if (at(ans, i) === n - 1) C.push([`${nm(i)} is last.`, p => p[n - 1] === i]); } else if (at(ans, i) > 0) C.push([`${nm(i)} is not first.`, p => p[0] !== i]); }
        let use = [], left = all; for (const c of shuf(C)) { const k = left.filter(c[1]); if (k.length < left.length) { use.push(c); left = k; } if (left.length === 1) break; }
        for (const c of use.slice()) { const r = use.filter(u => u !== c); if (all.filter(p => r.every(u => u[1](p))).length === 1) use = r; }
        if (left.length !== 1 || use.length > (l < 3 ? 3 : 4) || use.length < 2) continue;
        return { friends: f, ans, clues: use.map(c => c[0]), text: 'Put the friends in line.', hint: `${nm(ans[0])} is first. Now read the clues again.`, why: 'Put each friend on its own shadow.' };
      }
    },
  });
  const ord = n => n > 10 && n < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th';
  function make(type, level, ctx) { return { type, level, ...MAKE[type](level, ctx) }; }
  const fresh = () => Object.fromEntries(Object.keys(TYPES).map(k => [k, { lvl: 1, run: 0, miss: 0, seen: 0, first: 0 }]));
  function record(r, first) {
    r.seen++;
    if (first) { r.first++; r.miss = 0; if (++r.run >= (r.hot ? 2 : 3) && r.lvl < 4) { r.lvl++; r.run = 0; r.hot = 1; } }
    else { r.run = r.hot = 0; if (++r.miss >= 2 && r.lvl > 1) { r.lvl--; r.miss = 0; } }
  }
  root.Maths = { TYPES, FLAT, make, walk, solve, fresh, record, R, pick, shuf, DAYS, MANY, ord };
  if (typeof module !== 'undefined') module.exports = root.Maths;
})(typeof window !== 'undefined' ? window : globalThis);
