(function () {
  const { P, CELL, slab, slabShadow, plate, block, blockShadow, faceText, tag } = Iso;

  // Strip of 7 cells: 19 × 5 grid cells, 30 high. Cells sit 2.5 grid cells apart.
  const CAP = 7, PITCH = 2.5 * CELL, STRIP_H = 30, B_MID = 2.5 * CELL;
  const STRIP = { a0: 0, a1: CAP * PITCH + 1.5 * CELL, b0: 0, b1: 5 * CELL, h: STRIP_H, r: 9 };
  const BOX = 55, BOX_H = 44, LIFT = 12;
  const cellA = (i) => 2 * CELL + i * PITCH;
  const topOf = (i) => P(cellA(i), B_MID, STRIP_H + BOX_H); // centre of a block's top face
  const FALL = (d, g) => Math.sqrt((2 * d) / g);

  function strip(read) {
    let cells = '', idx = '';
    for (let i = 0; i < CAP; i++) {
      cells += plate({ ...Iso.rect(cellA(i), B_MID, 60, 60), r: 4.5 }, STRIP_H, 'class="cell"');
      idx += faceText(cellA(i), STRIP.b1, STRIP_H / 2, i, 't-index' + (i === read ? ' is-read' : ''));
    }
    return slab({ ...STRIP, inner: cells, after: idx });
  }
  const valueBlock = (v, i) => {
    const o = { a: cellA(i), b: B_MID, z: STRIP_H, w: BOX, h: BOX_H, text: v, textCls: 't-value t-value--m' };
    return { key: 'v' + v, svg: block(o), shadow: blockShadow(o), bottom: P(o.a, o.b, o.z) };
  };
  const readerSvg = (x, y) => `<circle cx="${x}" cy="${y}" r="6.5"/>`;

  // st = { vals, read, full }. prev = the state on stage before this step, or null for a fresh build.
  function build(st, prev) {
    const exits = {};
    const actors = [{
      key: 'strip', cls: 'strip', svg: strip(st.read), shadow: slabShadow(STRIP),
      bottom: P((STRIP.a0 + STRIP.a1) / 2, B_MID, 0),
      enter: { type: 'drop', at: 60, dist: 150, squash: 0.03 },
    }];
    const blocks = st.vals.map((v, i) => ({ ...valueBlock(v, i), cls: 'block', i }));
    let settled; // when the row is complete and still

    if (!prev) {
      blocks.forEach((b, i) => { b.enter = { type: 'drop', at: 670 + i * 92, dist: 140, squash: 0.11 }; });
      settled = 670 + (st.vals.length - 1) * 92 + FALL(140, 0.001) + 100;
    } else {
      const old = new Map(prev.vals.map((v, i) => [v, i]));
      const gone = prev.vals.filter((v) => !st.vals.includes(v));
      gone.forEach((v) => { exits['v' + v] = { type: 'rise', at: 23, dist: 74, dur: 520 }; });
      // Values that change cells shift one at a time, starting from the side they move towards.
      const movers = blocks.filter((b) => old.has(st.vals[b.i]) && old.get(st.vals[b.i]) !== b.i)
        .sort((x, y) => (old.get(st.vals[x.i]) < x.i ? y.i - x.i : x.i - y.i));
      const start = gone.length ? 460 : 435;
      movers.forEach((b, k) => {
        const [x0, y0] = P(cellA(old.get(st.vals[b.i])), B_MID, STRIP_H), [x1, y1] = b.bottom;
        b.move = { from: [x0 - x1, y0 - y1], at: start + k * 305, dur: 380, squash: 0.03 };
      });
      const movesEnd = movers.length ? start + (movers.length - 1) * 305 + 380 : 0;
      const dropAt = Math.max(740, movesEnd + 140);
      let landed = movesEnd;
      blocks.forEach((b) => {
        if (old.has(st.vals[b.i])) return;
        b.enter = { type: 'hover', at: 30, dropAt };
        landed = dropAt + FALL(70, 0.0017);
      });
      settled = landed ? landed + 100 : 0;
      // A block that was read comes back down.
      if (prev.read != null && st.read == null) {
        const b = blocks.find((x) => x.key === 'v' + prev.vals[prev.read]);
        if (b) { b.unlift = { at: 112, L: LIFT, dur: 300 }; b.clsAt = 112; }
        exits.reader = exits.say = { type: 'fade', at: 112, dur: 165 };
      }
    }

    // Reading a[i]: a marker pops on cell 0 and jumps straight to cell i, which lifts and hovers.
    if (st.read != null && (!prev || prev.read !== st.read)) {
      const t = settled + 140;
      const b = blocks[st.read], [sx, sy] = topOf(0), [tx, ty] = topOf(st.read);
      const ly = ty - LIFT;
      b.cls = 'block is-lifted is-active';
      b.clsAt = t + 897 - 140;
      b.lift = { at: t + 897 - 140, L: LIFT, ramp: true };
      blocks.push({
        key: 'reader', cls: 'runner', svg: readerSvg(r(tx), r(ly)), anchor: [tx, ly],
        enter: { type: 'pop', at: t }, move: { from: [sx - tx, sy - ly], at: t + 510, dur: 480, h: 44 },
        lift: { at: t + 757, L: LIFT, ramp: false },
      });
      blocks.push({
        key: 'say', cls: 'tag tag--coral', svg: tag({ x: tx, y: ly, text: `a[${st.read}] → ${st.vals[st.read]}`, side: 'up', lead: 25 }), anchor: [tx, ly],
        enter: { type: 'pop', at: t + 1080 }, lift: { at: t + 757, L: LIFT, ramp: false },
      });
    }

    // Full: a ripple runs along the row, then the label appears.
    if (st.full && (!prev || !prev.full)) {
      const t = settled + 60;
      blocks.forEach((b) => { if (b.i != null) b.waves = [{ at: t + b.i * 67, h: 9, dur: 290 }]; });
      const [x, y] = topOf(st.vals.length - 1);
      blocks.push({ key: 'full', cls: 'tag', svg: tag({ x, y, text: 'full', side: 'upright' }), anchor: [x, y], enter: { type: 'pop', at: t + 590 } });
    }
    if (prev && prev.full && !st.full) exits.full = { type: 'fade', at: 20, dur: 200 };
    return { actors: actors.concat(blocks), exits };
  }
  const r = (v) => Math.round(v * 100) / 100;

  const OPS = [['Read a[i]', 'O(1)'], ['Insert in the middle', 'O(n)'], ['Remove from the middle', 'O(n)'], ['Add at the end', 'O(1)']];
  const cost = (active, note) => ({ rows: OPS.map(([k, v], i) => ({ k, v, active: i === active })), note });

  Lessons.arrays = {
    build,
    side: { kind: 'cost', title: 'What it costs' },
    code: [
      [0, 'read(i):'],
      [4, '<kw>return</kw> a[i]'],
      [0, ''],
      [0, 'insert(i, x):'],
      [4, '<kw>for each</kw> item from the last one down to i:'],
      [8, 'shift it one cell right'],
      [4, 'a[i] <op>←</op> x'],
      [0, ''],
      [0, 'remove(i):'],
      [4, '<kw>for each</kw> item after i, left to right:'],
      [8, 'shift it one cell left'],
      [0, ''],
      [0, 'append(x):'],
      [4, 'put x in the first free cell'],
    ],
    steps: [
      {
        label: 'Cells in a row', chip: 'Concept', title: 'Cells in a row',
        body: '<p>An array is a single block of memory split into equal cells, numbered from 0. The values sit next to each other, in order, with no gaps.</p><p>This one has room for seven values and is holding five. We’ll call it <strong>a</strong>.</p>',
        note: { label: 'Picture it', icon: 'bulb', text: 'A row of numbered lockers, all exactly the same size.' },
        state: { vals: [7, 12, 19, 25, 31] }, facts: cost(-1, 'Step on to see what each one takes.'),
      },
      {
        label: 'Jump straight there', chip: 'Read', title: 'Jump straight there',
        body: '<p>Every cell is the same size, so the computer can work out where cell 3 lives: the start of the array, plus three cells. It goes <strong>straight there</strong>.</p><p>It never passes through cells 0, 1 and 2 on the way, however long the array is.</p>',
        note: { label: 'Cost', icon: 'bolt', text: 'O(1). A linked list would have to walk there one node at a time.' },
        focus: [1, 2], state: { vals: [7, 12, 19, 25, 31], read: 3 }, facts: cost(0, 'This time, nothing else had to move.'),
      },
      {
        label: 'Insert in the middle', chip: 'Insert', title: 'Insert in the middle',
        body: '<p>To put 15 at index 2, cell 2 has to be free first. So 31, 25 and 19 each shift one cell to the right, starting from the end.</p><p>Only then does 15 go in.</p>',
        note: { label: 'Cost', icon: 'bolt', text: 'O(n): the closer to the front you insert, the more there is to shift.' },
        focus: [4, 7], state: { vals: [7, 12, 15, 19, 25, 31] }, facts: cost(1, 'This time, 3 other values had to move.'),
      },
      {
        label: 'Remove from the middle', chip: 'Remove', title: 'Remove from the middle',
        body: '<p>Taking 12 out leaves a hole at index 1, and an array can’t have holes. So everything after it shifts one cell to the left to close the gap.</p>',
        note: { label: 'Cost', icon: 'bolt', text: 'O(n) again: four values moved so one could leave.' },
        focus: [9, 11], state: { vals: [7, 15, 19, 25, 31] }, facts: cost(2, 'This time, 4 other values had to move.'),
      },
      {
        label: 'Add at the end', chip: 'Append', title: 'Add at the end',
        body: '<p>Appending is the cheap case. 40 drops into the first free cell, and <strong>nothing else moves</strong>.</p>',
        note: { label: 'Cost', icon: 'bolt', text: 'O(1), as long as there is still a free cell.' },
        focus: [13, 14], state: { vals: [7, 15, 19, 25, 31, 40] }, facts: cost(3, 'This time, nothing else had to move.'),
      },
      {
        label: 'When it is full', chip: 'Limit', title: 'When it is full',
        body: '<p>Add 52 and every cell is taken. An array can’t grow where it stands: the memory just past it belongs to something else.</p><p>To hold more you need a <strong>bigger array</strong>, and a copy of everything in it. A dynamic array does that for you.</p>',
        note: { label: 'Rule of thumb', icon: 'bulb', text: 'Lots of “give me item i”: use an array. Lots of inserting in the middle: consider a linked list.' },
        focus: [13, 14], state: { vals: [7, 15, 19, 25, 31, 40, 52], full: true }, facts: cost(3, 'This time, nothing else had to move.'),
      },
    ],
  };
})();
