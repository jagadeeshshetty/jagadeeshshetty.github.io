(function () {
  const K = Iso.K, T = Iso.Strip;
  const FRONT = 192.5, MOVE = 700, HOP_GAP = 360;
  const VALUES = [5, 8, 13, 21, 34, 55], SMALL = 3, BIG = 6;

  function scene(grid, svg) {
    const sc = Iso.Scene(grid, svg, { view: [0, 0, 734, 456], origin: [311, 66], floor: -30, defs: K.DEFS });
    const strips = { small: T.strip({ cells: SMALL }), big: T.strip({ cells: BIG }) };
    sc.add('big', { depth: 0, pivot: strips.big.pivot, markup: strips.big.markup });
    sc.add('small', { depth: 1, pivot: strips.small.pivot, markup: strips.small.markup });
    for (const v of VALUES) sc.add('v' + v, { className: 'block', depth: 60, pivot: T.cubePivot, markup: T.cube(v) });
    for (const [k, n] of [['small', SMALL], ['big', BIG]]) sc.add('name-' + k, { className: 'tag', depth: 900, markup: K.tag({ lines: [`capacity ${n}`], dx: -100, dy: -46, w: 90, lead: false }) });
    sc.add('say', { className: 'tag tag--coral', depth: 910, markup: K.tag({ lines: [''], dx: -45, dy: -54, w: 90 }), setText: K.tagText });

    const shown = (id) => sc.get(id).props.o > 0.001;
    let homes = new Map(); // value id → where it sat last step: 'small:i', 'big:i' or 'wait'

    // st = { old, grown, waiting, full, say }: values in the small array, in the big one, and one held above.
    function targets({ old = null, grown = null, waiting = null, full = false, say = '' }, intro) {
      const t = {}, bigY = old ? 0 : FRONT, home = (id) => (shown(id) ? homes.get(id) : undefined);
      const bigMoves = shown('big') && grown !== null && Math.abs(sc.get('big').props.y - bigY) > 1;
      const smallGoes = shown('small') && old === null, smallComes = !shown('small') && old !== null;
      let start = intro ? 640 : 0;

      if (old !== null) {
        const bigBehind = shown('big') && sc.get('big').props.y > 1;
        const at = smallComes && bigBehind ? (bigMoves ? 520 : 300) : 0;
        t.small = { x: 0, y: FRONT, ...T.SLAB_DROP, delay: at };
        if (smallComes) start = Math.max(start, at + 640);
      } else if (smallGoes) t.small = { x: 0, y: FRONT, z: 40, g: -30, o: 0, ease: 'in', dur: 420 };

      let bigDone = 0;
      if (grown !== null) {
        const at = smallGoes ? 380 : 0;
        if (shown('big')) { t.big = { x: 0, y: bigY, z: -30, g: -30, ease: 'inOut', dur: MOVE, delay: at }; if (bigMoves) bigDone = at + MOVE; }
        else { t.big = { x: 0, y: bigY, ...T.SLAB_DROP, delay: at }; bigDone = at + 640; }
        start = Math.max(start, bigDone);
      }
      if (old !== null) t['name-small'] = { x: 0, y: FRONT, z: 0, ...T.POP, delay: t.small.delay + (smallComes ? 600 : 0) };
      if (grown !== null) t['name-big'] = shown('name-big') ? { x: 0, y: bigY, z: 0, ease: 'inOut', dur: MOVE, delay: t.big.delay } : { x: 0, y: bigY, z: 0, ...T.POP, delay: bigDone };

      const place = new Map();
      old?.forEach((v, i) => place.set('v' + v, { home: 'small:' + i, cell: i, at: T.cell(i, 0, FRONT), depth: 60 + i }));
      grown?.forEach((v, i) => place.set('v' + v, { home: 'big:' + i, cell: i, at: T.cell(i, 0, bigY), depth: (old ? 20 : 60) + i }));
      const n = (old?.length ?? 0) + (grown?.length ?? 0);
      if (waiting !== null) place.set('v' + waiting, { home: 'wait', cell: n, at: { ...T.cell(n, 0, FRONT), z: 26, g: -30 }, depth: 60 + n });

      // How each value gets to its place this step.
      const plan = VALUES.map((v) => {
        const id = 'v' + v, to = place.get(id), was = home(id);
        let kind = 'deal';
        if (!to) kind = shown(id) ? 'gone' : 'none';
        else if (was === to.home) kind = 'stay';
        else if (was === undefined) kind = to.home === 'wait' ? 'arrive' : 'new';
        else if (was === 'small:' + to.cell && to.home === 'big:' + to.cell && old !== null && !bigMoves && shown('big')) kind = 'hop';
        else if (was === 'wait' && to.home === 'big:' + to.cell && old === null) kind = 'land';
        return { id, to, kind };
      });
      const dealAll = intro || plan.some((p) => p.kind === 'deal') || plan.filter((p) => p.kind === 'new').length > 2;
      let hops = 0, news = 0, deals = 0, end = start;
      const upTo = (x) => (end = Math.max(end, x), x);
      for (const { id, to, kind } of plan) {
        const a = sc.get(id);
        if (kind === 'none') continue;
        if (kind === 'gone') { t[id] = { z: a.props.z + 74, o: 0, ease: 'in', dur: 380, cls: a.cls }; continue; }
        const held = to.home === 'wait', base = { ...to.at, depth: to.depth, cls: held ? 'is-lifted' : '', bob: held ? 3 : 0 };
        if (kind === 'stay') t[id] = { ...base, ease: 'inOut', dur: bigMoves ? MOVE : 360, delay: bigMoves ? t.big.delay : 0 };
        else if (kind === 'arrive') { t[id] = { ...base, enter: { z: 90 }, ease: 'out', dur: 480, delay: start, fx: [{ type: 'shake', at: start + 620, amp: 5, dur: 420 }] }; upTo(start + 480); }
        else if (kind === 'hop') { const at = start + 120 + hops++ * HOP_GAP; t[id] = { ...base, arc: 46, ease: 'inOut', dur: 560, land: 0.1, delay: at }; upTo(at + 560); }
        else if (kind === 'land') t[id] = { ...base, ease: 'drop', dur: 300, land: 0.13, delay: upTo(start + 420) - 300 };
        else if (kind === 'new' && !dealAll) {
          const at = start + news++ * 900;
          t[id] = [{ ...base, z: T.BOX.h + 26, cls: 'is-lifted', enter: { z: 110 }, ease: 'out', dur: 480, delay: at }, { ...base, ease: 'drop', dur: 300, delay: 140, land: 0.13 }];
          upTo(at + 920);
        } else {
          const at = start + 80 + deals++ * (intro ? 90 : 70);
          const fall = held ? { ...base, enter: { z: 90 }, ease: 'out', dur: 480, delay: at } : { ...base, enter: { z: 140 }, ...T.DROP, delay: at };
          t[id] = kind === 'deal' ? [{ o: 0, s: 0.5, ease: 'in', dur: 220, cls: a.cls }, { ...fall, delay: Math.max(0, at - 220) }] : fall;
          upTo(at + T.DROP.dur);
        }
      }
      // A full array ripples, then says so above its last value.
      const row = old?.length ? { list: old, y: FRONT } : { list: grown ?? [], y: bigY };
      if (full) row.list.forEach((v, i) => {
        const id = 'v' + v, fx = [{ type: 'hop', at: end + 200 + i * 110, amp: 9, dur: 300 }];
        if (Array.isArray(t[id])) t[id][0] = { ...t[id][0], fx }; else t[id] = { ...t[id], fx };
      });
      if (say && row.list.length) {
        t.say = { ...T.top(T.cell(row.list.length - 1, 0, row.y)), text: say, ...T.POP, delay: end + (full ? 200 + row.list.length * 110 : 120) };
        if (shown('say')) t.say = [{ o: 0, s: 0.3, ease: 'in', dur: 180 }, { ...t.say, delay: Math.max(0, t.say.delay - 180) }];
      }
      homes = new Map([...place].map(([id, p]) => [id, p.home]));
      return t;
    }
    return { show: (st, { intro = false } = {}) => sc.set(targets(st, intro)), destroy: sc.destroy };
  }

  const facts = (size, cap, appends, moved, note) => ({
    rows: [
      { k: 'Size', small: `of ${cap}`, v: size, meter: size / cap, active: size === cap },
      { k: 'Appends so far', v: appends },
      { k: 'Items moved', v: moved },
    ],
    note,
  });

  Lessons['dynamic-arrays'] = {
    scene,
    side: { kind: 'facts', title: 'Size and capacity' },
    code: `
append(x):
    if size = capacity:
        grow()
    a[size] ← x
    size ← size + 1

grow():
    get a new array, twice the size
    for each item:
        copy it over
    release the old array
`,
    steps: [
      {
        label: 'A fixed number of cells', chip: 'Concept',
        body: ['An array is given its cells when it is made, and it cannot be given more later: the memory after it may already belong to something else.', 'This one has room for three. Two are in use. That is its <strong>size</strong> (2) and its <strong>capacity</strong> (3).'],
        note: { label: 'The question', icon: 'bulb', text: 'How do lists that “just grow” work, if arrays cannot?' },
        state: { old: [5, 8] }, facts: facts(2, 3, 2, 0),
      },
      {
        label: 'Append, while there is room', chip: 'Append',
        body: ['Adding at the end is easy when a cell is free: put the value in the next one and count it.', '13 goes into cell 2. Nothing else has to move, so it is O(1). But now the array is full.'],
        lines: [1, 4, 5], state: { old: [5, 8, 13], full: true, say: 'full' }, facts: facts(3, 3, 3, 0),
      },
      {
        label: 'No room', chip: 'Problem',
        body: ['Now append 21. There is no cell 3: the array ends at cell 2, and it cannot be stretched.', 'The value has nowhere to go.'],
        lines: [1, 2], state: { old: [5, 8, 13], waiting: 21 }, facts: facts(3, 3, 3, 0, 'Size has reached capacity: time to grow.'),
      },
      {
        label: 'Make a bigger one', chip: 'Grow',
        body: ['The way out is to ask for a whole new array, somewhere there <em>is</em> room.', 'Not one cell bigger: <strong>twice as big</strong>. That choice is what makes this cheap, as you will see.'],
        note: { label: 'Why double', icon: 'bulb', text: 'One extra cell would mean moving everything again on the very next append.' },
        lines: [3, 7, 8], state: { old: [5, 8, 13], grown: [], waiting: 21 }, facts: facts(3, 3, 3, 0),
      },
      {
        label: 'Move everything across', chip: 'Grow',
        body: ['Every item is moved into the new array, one at a time, keeping its index.', 'This is the expensive part: three items, three moves. With a million items it would be a million.'],
        note: { label: 'Cost', icon: 'bolt', text: 'A grow is O(n). It is the price of the append that triggered it.' },
        lines: [9, 10], state: { old: [], grown: [5, 8, 13], waiting: 21 }, facts: facts(3, 6, 3, 3),
      },
      {
        label: 'Swap, then append', chip: 'Append',
        body: ['The old array is let go and the new one takes its place. To the rest of the program it is the same list: same items, same indexes.', 'And now there is a cell 3. 21 goes in.'],
        lines: [11, 4, 5], state: { grown: [5, 8, 13, 21] }, facts: facts(4, 6, 4, 3),
      },
      {
        label: 'Cheap again', chip: 'Result',
        body: ['34 and 55 go straight in: the doubling bought three free cells. Then it is full again, and the next grow will make 12.', 'Each grow is twice as far away as the last. Spread over all the appends, the moving comes to about one extra step each: appending is O(1) <strong>on average</strong>. Averaging a cost over a whole run of operations like this is called <strong>amortized</strong> analysis.'],
        note: { label: 'In real life', icon: 'bulb', text: 'This is the list in Python, the ArrayList in Java, the vector in C++.' },
        lines: [4, 5], state: { grown: [5, 8, 13, 21, 34, 55], full: true, say: 'full' }, facts: facts(6, 6, 6, 3, 'Six appends, three moves.'),
      },
    ],
  };
})();
