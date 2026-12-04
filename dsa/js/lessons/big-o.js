(function () {
  const { P, CELL, slab, slabShadow, block, tag } = Iso;

  // Back to front. Each platform keeps its front edge; bigger inputs grow it backwards.
  const PLATS = [
    { id: 'quad', name: 'O(n²)', sub: 'quadratic', h: 76, front: 0, count: (n) => n * n, grid: (n) => [n, n], minA: 3 },
    { id: 'lin', name: 'O(n)', sub: 'linear', h: 58, front: 3 * CELL, count: (n) => n, grid: (n) => [n, 1], minA: 3 },
    { id: 'log', name: 'O(log n)', sub: 'logarithmic', h: 40, front: 6 * CELL, count: (n) => Math.max(1, Math.log2(n)), grid: (n) => [Math.max(1, Math.log2(n)), 1], minA: 2.6 },
    { id: 'one', name: 'O(1)', sub: 'constant', h: 22, front: 9 * CELL, count: () => 1, grid: () => [1, 1], minA: 2 },
  ];
  const DROP = 130, BLOCK = 21, BLOCK_H = 16;
  const lerp = (a, b, e) => a + (b - a) * e;

  // Footprint for a (possibly fractional, mid-morph) grid of cols × rows.
  function geo(p, cols, rows) {
    const A = Math.max(cols + 1, p.minA) * CELL, B = (rows + 1) * CELL;
    return { box: { a0: -A / 2, a1: A / 2, b0: p.front - B, b1: p.front, h: p.h, r: 9 }, A, B, bMid: p.front - B / 2 };
  }
  const platSvg = (p, g) => slab({ ...g.box, label: { t: p.name, cls: 't-tray', z: p.h - 11 } });
  const countText = (v) => `${v} step${v > 1 ? 's' : ''}`;
  const countTag = (p, g, v) => { const [x, y] = P(g.A / 2, g.bMid, p.h - 11); return { x, y, svg: tag({ x, y, text: countText(v), side: 'right', minW: 74 }) }; };
  const nTag = (g, cols, rows, n) => { // points at the top of the back-left cube of the quadratic grid
    const [x, y] = P(-((cols - 1) / 2) * CELL, g.bMid - ((rows - 1) / 2) * CELL, PLATS[0].h + BLOCK_H + 7.2);
    return { x, y, svg: tag({ x, y, text: `n = ${n}`, side: 'upleft', minW: 74 }) };
  };

  // Blocks of one platform. Quadratic and linear grids keep their old cubes where they are;
  // the logarithmic row re-centres, so its cubes are keyed by order and slide.
  function cubes(p, n) {
    const [cols, rows] = p.grid(n), g = geo(p, cols, rows), out = [];
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const a = (col - (cols - 1) / 2) * CELL, b = g.bMid + ((rows - 1) / 2 - row) * CELL; // row 0 is the front row
        const key = p.id === 'log' ? `${p.id}-${col}` : `${p.id}:${(a / CELL).toFixed(1)}:${row}`;
        out.push({ key, a, b, ring: Math.floor(Math.abs(col - (cols - 1) / 2)) + row, at: P(a, b, p.h) });
      }
    }
    return out.sort((u, v) => u.a + u.b - (v.a + v.b)); // paint back to front
  }

  // st = { n, focus }. prev = the state on stage before this step, or null for a fresh build.
  function build(st, prev) {
    const actors = [], tags = [], exits = {};
    const grow = prev && st.n > prev.n;
    const MORPH = grow ? { at: 420, dur: 880 } : { at: 100, dur: 820 };
    PLATS.forEach((p, i) => {
      const [c1, r1] = p.grid(st.n), g1 = geo(p, c1, r1);
      const [c0, r0] = prev ? p.grid(prev.n) : [c1, r1];
      const changed = c0 !== c1 || r0 !== r1;
      const gAt = (e) => geo(p, lerp(c0, c1, e), lerp(r0, r1, e));
      const out = st.focus != null && st.focus !== i;
      const at = 230 + i * 150, land = at + Math.sqrt((2 * DROP) / 0.001);

      actors.push({
        key: 'plat-' + p.id,
        cls: 'plat' + (out ? ' is-out' : ''),
        svg: platSvg(p, g1),
        shadow: slabShadow(g1.box),
        enter: { type: 'drop', at, dist: DROP },
        morph: changed ? { ...MORPH, draw: (e) => platSvg(p, gAt(e)) } : null,
      });

      const now = cubes(p, st.n), before = new Map(prev ? cubes(p, prev.n).map((c) => [c.key, c]) : []);
      for (const c of now) {
        const was = before.get(c.key);
        actors.push({
          key: c.key,
          cls: 'block' + (out ? ' is-out' : ''),
          svg: block({ a: c.a, b: c.b, z: p.h, w: BLOCK, h: BLOCK_H, hair: true }),
          bottom: c.at,
          enter: { type: 'drop', at: prev ? 805 + c.ring * 55 : land + 70 + c.ring * 55, dist: 96, squash: 0.11 },
          move: was && (was.a !== c.a || was.b !== c.b) ? { from: [was.at[0] - c.at[0], was.at[1] - c.at[1]], at: grow ? 440 : 90, dur: 480 } : null,
        });
      }
      if (prev) for (const c of cubes(p, prev.n)) if (!now.some((x) => x.key === c.key)) exits[c.key] = { type: 'rise', at: 20 + c.ring * 12, dist: 40, dur: 300 };

      const v1 = p.count(st.n), v0 = prev ? p.count(prev.n) : v1, t1 = countTag(p, g1, v1);
      tags.push({
        key: 'count-' + p.id,
        cls: 'tag' + (st.focus == null ? '' : out ? ' tag--quiet' : ' tag--coral'),
        svg: t1.svg, anchor: [t1.x, t1.y],
        enter: { type: 'pop', at: 1050 + i * 145 },
        morph: changed ? { ...MORPH, draw: (e) => countTag(p, gAt(e), Math.round(lerp(v0, v1, e))).svg } : null,
      });

      if (i === 0) {
        const n1 = nTag(g1, c1, r1, st.n);
        tags.push({
          key: 'n', cls: 'tag tag--coral', svg: n1.svg, anchor: [n1.x, n1.y],
          enter: { type: 'pop', at: 1060 },
          morph: changed ? { ...MORPH, draw: (e, t) => nTag(gAt(e), lerp(c0, c1, e), lerp(r0, r1, e), t >= MORPH.at - 20 ? st.n : prev.n).svg } : null,
        });
      }
    });
    return { actors: actors.concat(tags), exits };
  }

  const facts = (n, focus) => ({
    rows: PLATS.slice().reverse().map((p, i) => ({ k: p.name, small: p.sub, v: p.count(n), active: focus === 3 - i })),
    note: `Steps for n = ${n} items.`,
  });

  const focusStep = (i, chip, title, body, focusLines, note) => ({
    label: title, chip, title, body, note, focus: focusLines,
    state: { n: 8, focus: i }, facts: facts(8, i),
  });

  Lessons['big-o'] = {
    build,
    side: { kind: 'facts', title: 'Steps taken' },
    code: [
      [0, 'first(a):'],
      [4, '<kw>return</kw> a[0]'],
      [0, ''],
      [0, 'search(a, x):'],
      [4, '<kw>repeat</kw>: check the middle, drop one half'],
      [0, ''],
      [0, 'total(a):'],
      [4, '<kw>for each</kw> item in a:'],
      [8, 'add it to the sum'],
      [0, ''],
      [0, 'any_pair(a):'],
      [4, '<kw>for each</kw> item in a:'],
      [8, '<kw>for each</kw> other item in a:'],
      [12, 'compare the pair'],
    ],
    steps: [
      {
        label: 'Count steps, not seconds', chip: 'Concept', title: 'Count steps, not seconds',
        body: '<p>How fast is an algorithm? Seconds depend on the machine. So instead we count <strong>steps</strong>, and ask how that count depends on the size of the input, <em>n</em>.</p><p>Here are four kinds of algorithm working on 2 items. Each block is one step of work. They look much the same.</p>',
        note: { label: 'Notice', icon: 'bulb', text: 'On small inputs almost anything is fast. The differences show when n grows.' },
        state: { n: 2 }, facts: facts(2),
      },
      {
        label: 'Double the input', chip: 'Grow', title: 'Double the input',
        body: '<p>Give them 4 items instead of 2. One platform has not changed. One gained a single block. One doubled. One is four times the size.</p><p>That reaction to growth is what Big-O describes.</p>',
        state: { n: 4 }, facts: facts(4),
      },
      {
        label: 'Double it again', chip: 'Grow', title: 'Double it again',
        body: '<p>8 items. The same thing happens again, each growing in its own way: not at all, by one, by double, by four times.</p><p>Big-O names the <strong>shape of the growth</strong>, and ignores the details. 2n steps and n + 5 steps are both just O(n).</p>',
        note: { label: 'Read it as', icon: 'bulb', text: '“O(n)” is “the work grows in step with n.”' },
        state: { n: 8 }, facts: facts(8),
      },
      focusStep(3, 'Constant', 'O(1): constant',
        '<p>The work does not depend on n at all. Reading an array cell by its index, pushing onto a stack: one step, for 8 items or 8 million.</p><p>This is as good as it gets.</p>', [1, 2]),
      focusStep(2, 'Logarithmic', 'O(log n): logarithmic',
        '<p>Each step throws away half of what is left, as binary search does. Doubling the input adds just <strong>one</strong> more step.</p><p>A million items take about 20 steps. A billion take about 30.</p>', [4, 5]),
      focusStep(1, 'Linear', 'O(n): linear',
        '<p>Every item is looked at once: adding up a list, or searching one that is not sorted. Twice the input, twice the work.</p><p>Often this is the best possible, because you cannot skip items you have never seen.</p>', [7, 9]),
      focusStep(0, 'Quadratic', 'O(n²): quadratic',
        '<p>Every item is compared with every other: a loop inside a loop. Twice the input, <strong>four times</strong> the work.</p><p>Fine for 8 items. For a million it is a trillion steps, and it is usually the first thing worth fixing.</p>', [11, 14],
        { label: 'Rule of thumb', icon: 'bolt', text: 'Much of this course is turning an O(n²) idea into O(n) or O(n log n).' }),
    ],
  };
})();
