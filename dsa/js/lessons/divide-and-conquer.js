(function () {
  const { P, block, blockShadow, tag, pill, EASE } = Iso;

  // A problem of size 8 halved down to size 1, as a binary tree stored heap-style: node i has
  // children 2i+1 (drawn along +b) and 2i+2 (along +a). Everything stands on the floor; the tree
  // reads top to bottom only because deeper pieces sit nearer the viewer.
  const BOX = 36, BOX_H = 30, LEAF = 3;
  const SPREAD = { 0: [], 1: [192.5], 2: [220, 110], 3: [220, 110, 68.75] }; // child offsets per level, by tree depth
  const G = 0.0012, DIST = 130, FALL = Math.sqrt((2 * DIST) / G);
  const HOP = 125, DWELL = 60;
  const levelOf = (i) => Math.floor(Math.log2(i + 1));
  const count = (depth) => 2 ** (depth + 1) - 1;
  const PATH = [0, 1, 3, 7]; // the one branch binary search follows
  const r2 = (v) => Math.round(v * 100) / 100;

  function layout(depth) {
    const pos = [[0, 0]];
    for (let i = 1; i < count(depth); i++) {
      const [a, b] = pos[(i - 1) >> 1], D = SPREAD[depth][levelOf(i) - 1];
      pos.push(i % 2 ? [a, b + D] : [a + D, b]);
    }
    return pos;
  }
  const topOf = ([a, b]) => P(a, b, BOX_H);
  const edgeSvg = ([a0, b0], [a1, b1]) => { const [x0, y0] = P(a0, b0), [x1, y1] = P(a1, b1); return `<path d="M${r2(x0)} ${r2(y0)}L${r2(x1)} ${r2(y1)}"/>`; };

  function nodeCls(st, i) {
    const lv = levelOf(i);
    if (st.look === 'split' && lv === 1) return 'block is-active';
    if (st.look === 'leaves' && lv === LEAF) return 'block is-found';
    if (st.look === 'marks') return 'block is-active';
    if (st.look === 'branch') return PATH.includes(i) ? 'block is-active' : 'block is-out';
    return 'block';
  }
  const edgeCls = (st, i) => (st.look === 'branch' && !PATH.includes(i) ? 'branch is-out' : 'branch');

  // The combine walk: start at the root, go down to every leaf and back, finishing each piece
  // after both halves. Returns hop segments and the time each piece is finished.
  function walk(t) {
    const segs = [], done = [];
    let cur = 0;
    const go = (j) => { segs.push({ from: cur, to: j, at: t }); t += HOP; cur = j; };
    const visit = (i) => {
      if (levelOf(i) < LEAF) { go(2 * i + 1); visit(2 * i + 1); go(i); go(2 * i + 2); visit(2 * i + 2); go(i); }
      done.push({ i, at: t });
      t += DWELL;
    };
    visit(0);
    return { segs, done, end: t - DWELL };
  }
  function runnerAt(pos, segs, t) {
    let at = pos[0];
    for (const s of segs) {
      if (t < s.at) break;
      const p = Math.min(1, (t - s.at) / HOP), e = EASE.inOutCubic(p);
      const [x0, y0] = topOf(pos[s.from]), [x1, y1] = topOf(pos[s.to]);
      if (p < 1) return [x0 + (x1 - x0) * e, y0 + (y1 - y0) * e - 12 * 4 * p * (1 - p)];
      at = pos[s.to];
    }
    return topOf(at);
  }
  const dot = ([x, y]) => `<circle cx="${r2(x)}" cy="${r2(y)}" r="6.5"/>`;

  // st = { depth, look?, say? }. prev = state on stage, or null.
  function build(st, prev) {
    const fresh = !prev, exits = {};
    const pos = layout(st.depth), old = prev ? layout(prev.depth) : null, n = count(st.depth), had = prev ? count(prev.depth) : 0;
    const moved = prev && [...Array(Math.min(n, had)).keys()].some((i) => pos[i][0] !== old[i][0] || pos[i][1] !== old[i][1]);
    const MOVE = { at: had > n ? 300 : 600, dur: 700 };

    // New pieces drop in heap order: after the label clears, or after the tree has spread out.
    const base = fresh ? 60 : prev.say ? 310 : moved && n > had ? 660 : 45;
    const gap = n - had <= 2 && prev ? 240 : 150;
    const land = {}, nodes = [], edges = [];
    for (let i = 0; i < n; i++) {
      const [a, b] = pos[i];
      const o = { a, b, z: 0, w: BOX, h: BOX_H, text: 8 >> levelOf(i), textCls: 't-value t-value--m' };
      const nd = { key: 'p' + i, cls: nodeCls(st, i), svg: block(o), shadow: blockShadow(o), bottom: P(a, b), anchor: topOf(pos[i]) };
      if (i >= had) {
        const at = base + (i - had) * gap;
        nd.enter = { type: 'drop', at, dist: DIST, g: G, squash: 0.06 };
        land[i] = at + FALL;
      } else {
        if (moved) { const [x0, y0] = P(...old[i]), [x1, y1] = nd.bottom; nd.move = { from: [x0 - x1, y0 - y1], ...MOVE }; }
        if (prev.look === 'split' && st.look === 'leaves') nd.clsAt = 606;
      }
      nodes.push(nd);
      if (!i) continue;
      const parent = pos[(i - 1) >> 1], e = { key: 'edge-p' + i, cls: edgeCls(st, i), svg: edgeSvg(parent, pos[i]) };
      if (i >= had) e.enter = { type: 'fade', at: Math.max(nd.enter.at + 170, moved ? MOVE.at + MOVE.dur + 90 : 0), dur: 150 };
      else if (moved) {
        const p0 = old[(i - 1) >> 1], c0 = old[i], p1 = parent, c1 = pos[i];
        const mix = (u, v, k) => [u[0] + (v[0] - u[0]) * k, u[1] + (v[1] - u[1]) * k];
        e.morph = { ...MOVE, draw: (k) => edgeSvg(mix(p0, p1, k), mix(c0, c1, k)) };
      }
      edges.push(e);
    }
    for (let i = n; i < had; i++) exits['edge-p' + i] = { type: 'fade', at: 0, dur: 200 };
    const settled = Math.max(0, ...Object.values(land)) + 150;
    const extra = [];

    if (st.say) {
      const [x, y] = topOf(pos[0]);
      extra.push({ key: 'say', cls: 'tag tag--coral', svg: tag({ x, y, text: st.say, side: 'up', lead: 51 }), anchor: [x, y], enter: { type: 'pop', at: fresh ? settled : 45 } });
    }
    if (prev && prev.say && !st.say) exits.say = { type: 'fade', at: 0, dur: 300 };

    // Combine: a runner walks the tree; each piece lights up and gets its finishing number.
    if (st.look === 'marks' && (!prev || prev.look !== 'marks')) {
      const t0 = fresh ? settled + 300 : 350, { segs, done, end } = walk(t0 + 492);
      done.forEach(({ i, at }, k) => {
        const [x, y] = topOf(pos[i]);
        extra.push({ key: 'mark-p' + i, cls: 'tag tag--coral', svg: pill({ x, y: y - 9, text: k + 1, w: 30 }), anchor: [x, y - 9], enter: { type: 'pop', at } });
        const nd = nodes[i];
        nd.cls0 = 'block';
        nd.clsSteps = [{ at: 0, cls: nd.enter ? 'block' : prev && prev.look === 'leaves' ? nodeCls(prev, i) : 'block' }, { at: 44, cls: 'block' }, { at: Math.max(44, at - 300), cls: 'block is-active' }];
      });
      const home = topOf(pos[0]);
      extra.push({ key: 'runner', cls: 'runner', svg: dot(home), anchor: home, enter: { type: 'pop', at: t0 },
        morph: { at: t0, dur: end - t0, ease: 'linear', draw: (e, t) => dot(runnerAt(pos, segs, t)) }, leave: { at: end + 480, dur: 230 } });
    }
    if (prev && prev.look === 'marks' && st.look !== 'marks') for (let i = 0; i < had; i++) exits['mark-p' + i] = { type: 'fade', at: 20, dur: 250 };

    // Levels: each row hops in turn and gets a depth label on its left-most piece.
    if (st.look === 'levels') {
      const t0 = fresh ? settled : 200;
      for (let lv = 0; lv <= st.depth; lv++) {
        const at = t0 + lv * 400;
        nodes.forEach((nd, i) => { if (levelOf(i) === lv && !(prev && prev.look === 'levels')) nd.waves = [{ at, h: 8, dur: 280 }]; });
        const [a, b] = pos[2 ** lv - 1], [x, y] = P(a - BOX / 2, b + BOX / 2, BOX_H / 2);
        const t = { key: 'level-' + lv, cls: 'tag tag--quiet', svg: tag({ x, y, text: 'depth ' + lv, side: 'left', lead: 40 }), anchor: [x, y] };
        if (!prev || prev.look !== 'levels') t.enter = { type: 'pop', at };
        extra.push(t);
      }
    }
    if (prev && prev.look === 'levels' && st.look !== 'levels') for (let lv = 0; lv <= prev.depth; lv++) exits['level-' + lv] = { type: 'fade', at: 0, dur: 280 };

    return { actors: [...edges, ...nodes, ...extra], exits };
  }

  const shape = (pieces, size, levels, note) => ({
    rows: [
      { k: 'Pieces at the bottom', v: pieces },
      { k: 'Size of each', v: size },
      { k: 'Levels', v: levels, active: levels === 1 },
    ],
    note,
  });
  const strategies = (active) => ({
    rows: [
      { k: 'Merge sort', small: 'both halves, n to join', v: 'n log n', active: active === 0 },
      { k: 'Binary search', small: 'one half, 1 to choose', v: 'log n', active: active === 1 },
      { k: 'Quickselect', small: 'one part, n to split', v: 'about n', active: active === 2 },
    ],
  });

  Lessons['divide-and-conquer'] = {
    build,
    side: { kind: 'facts', title: 'The shape of the work' },
    code: [
      [0, 'solve(problem):'],
      [4, '<kw>if</kw> problem is small enough:'],
      [8, '<kw>return</kw> its answer directly <cm>// base case</cm>'],
      [4, 'split problem into smaller pieces <cm>// divide</cm>'],
      [4, 'solve each piece the same way <cm>// conquer</cm>'],
      [4, '<kw>return</kw> their answers, put together <cm>// combine</cm>'],
    ],
    steps: [
      {
        label: 'Too big to do at once', chip: 'Concept', title: 'Too big to do at once',
        body: '<p>Some problems are hard at full size and easy when they are tiny. Sorting eight cards takes thought. Sorting one card takes none.</p><p><strong>Divide and conquer</strong> is a recipe for getting from the first to the second: split the problem, solve the pieces, and join their answers.</p>',
        state: { depth: 0, say: 'a problem of size 8' }, facts: shape(1, 8, 1),
      },
      {
        label: 'Divide', chip: 'Step', title: 'Divide',
        body: '<p>Cut the problem into smaller problems of the same kind. Most often that means in half: two problems of size 4.</p><p>Nothing has been solved yet. But each half can now be handled by the very same method, which is where recursion comes in.</p>',
        focus: [4, 4], state: { depth: 1, look: 'split' }, facts: shape(2, 4, 2),
      },
      {
        label: 'Until it is trivial', chip: 'Step', title: 'Until it is trivial',
        body: '<p>Each half is halved again, and again, until the pieces cannot get smaller. A piece of size 1 needs no work: that is the <strong>base case</strong>.</p><p>Halving 8 reaches 1 in three cuts. Halving n takes log n.</p>',
        focus: [2, 5], state: { depth: 3, look: 'leaves' }, facts: shape(8, 1, 4),
      },
      {
        label: 'Combine on the way back', chip: 'Step', title: 'Combine on the way back',
        body: '<p>Now the answers travel upward. Two solved pieces are joined into the answer for the piece above them, and so on to the top.</p><p>The numbers show the order pieces are finished in. Both halves are always done before the whole they belong to.</p>',
        focus: [5, 6], state: { depth: 3, look: 'marks' }, facts: shape(8, 1, 4, 'In merge sort, this joining step is the merge.'),
      },
      {
        label: 'Add it up level by level', chip: 'Cost', title: 'Add it up level by level',
        body: '<p>How much work is that? Look across each level. However the 8 is cut up, the sizes on one level still add up to 8.</p><p>If joining takes time in proportion to the size of the piece, as merging does, every level costs n. There are log n + 1 levels, so the total is about n log n.</p>',
        state: { depth: 3, look: 'levels' },
        facts: { rows: [
          { k: 'Depth 0', v: '1 × 8 = 8' }, { k: 'Depth 1', v: '2 × 4 = 8' }, { k: 'Depth 2', v: '4 × 2 = 8' }, { k: 'Depth 3', v: '8 × 1 = 8' },
          { k: 'Total', v: '4 levels × 8 = 32', active: true },
        ] },
      },
      {
        label: 'Or follow only one branch', chip: 'Variation', title: 'Or follow only one branch',
        body: '<p>Some methods split the problem and then need only <em>one</em> of the pieces. Binary search looks at the middle and throws the other half away.</p><p>Then the work is one piece per level: log n in all. Counting pieces per level and work per piece is how every cost of this kind is found.</p>',
        state: { depth: 3, look: 'branch' }, facts: strategies(1),
      },
      {
        label: 'When it fits', chip: 'Result', title: 'When it fits',
        body: '<p>It works when the pieces are <strong>independent</strong>: solving one tells you nothing about another. Merge sort, quick sort, binary search and quickselect are all this recipe.</p><p>When the same small piece keeps turning up inside different big ones, solving it afresh each time is wasteful. That is the sign to switch to dynamic programming.</p>',
        note: { label: 'The four strategies', icon: 'bulb', text: 'Divide and conquer, greedy, backtracking and dynamic programming. Most algorithms in this course are one of them.' },
        state: { depth: 3 }, facts: strategies(-1),
      },
    ],
  };
})();
