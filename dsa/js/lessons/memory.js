(function () {
  const { P, CELL, slab, slabShadow, plate, block, blockShadow, faceText, tag } = Iso;

  // The Arrays strip, with addresses 100–106 on its front edge instead of indices.
  const CAP = 7, PITCH = 2.5 * CELL, STRIP_H = 30, B_MID = 2.5 * CELL, BASE = 100;
  const STRIP = { a0: 0, a1: CAP * PITCH + 1.5 * CELL, b0: 0, b1: 5 * CELL, h: STRIP_H, r: 9 };
  const BOX = 55, BOX_H = 44, LIFT = 12;
  const cellA = (i) => 2 * CELL + i * PITCH;
  const topOf = (i) => P(cellA(i), B_MID, STRIP_H + BOX_H);
  const FALL = (d, g) => Math.sqrt((2 * d) / g);
  const G = 0.00144, DROP = FALL(140, G), HOVER_LAND = 1035 + FALL(70, 0.0017);
  const r2 = (v) => Math.round(v * 100) / 100;

  // Where each named thing lives. A slot holds a value block, or a pointer block holding an address.
  const SLOTS = [['x', 2], ['p', 5], ['q', 0]];
  const cellOf = Object.fromEntries(SLOTS);

  function strip(read) {
    let cells = '', idx = '';
    for (let i = 0; i < CAP; i++) {
      cells += plate({ ...Iso.rect(cellA(i), B_MID, 60, 60), r: 4.5 }, STRIP_H, 'class="cell"');
      idx += faceText(cellA(i), STRIP.b1, STRIP_H / 2, BASE + i, 't-index' + (read && i === cellOf.x ? ' is-read' : ''));
    }
    return slab({ ...STRIP, inner: cells, after: idx });
  }

  function slotBlock(name, v) {
    const i = cellOf[name], ptr = name !== 'x';
    const o = { a: cellA(i), b: B_MID, z: STRIP_H, w: BOX, h: BOX_H, text: v, textCls: ptr ? 't-value t-value--s' : 't-value t-value--m' };
    let svg = block(o);
    if (ptr) { const [x, y] = topOf(i); svg += `<ellipse class="node__socket" cx="${r2(x)}" cy="${r2(y)}" rx="6.41" ry="2.99"/>`; }
    return { key: name === 'x' ? 'v' + v : name + v, cls: ptr ? 'block is-pointer' : 'block', svg, shadow: blockShadow(o), bottom: P(o.a, o.b, o.z), anchor: topOf(i) };
  }

  // Pointer arrow from the top of cell `from` towards the top of cell `to`, stopping 15 short.
  function ends(from, to, lift = 0) {
    const [x0, y0] = topOf(from), [x1, y1a] = topOf(to), y1 = y1a - lift, len = Math.hypot(x1 - x0, y1 - y0);
    const ux = (x1 - x0) / len, uy = (y1 - y0) / len;
    return { x0, y0, ux, uy, len: len - 15 };
  }
  function arrow(from, to, k = 1, lift = 0) {
    const { x0, y0, ux, uy, len } = ends(from, to, lift), L = len * k;
    if (L < 0.5) return '<g class="ptr"></g>';
    const tx = x0 + ux * L, ty = y0 + uy * L, head = Math.min(10.5, L), bx = tx - ux * head, by = ty - uy * head;
    return `<g class="ptr"><path class="ptr__line" d="M${r2(x0)} ${r2(y0)}L${r2(bx)} ${r2(by)}"/>` +
      `<path class="ptr__head" d="M${r2(tx)} ${r2(ty)}L${r2(bx - uy * 4.8)} ${r2(by + ux * 4.8)}L${r2(bx + uy * 4.8)} ${r2(by - ux * 4.8)}Z"/></g>`;
  }
  const readerAt = () => { const e = ends(cellOf.p, cellOf.x); return [e.x0 + e.ux * e.len, e.y0 + e.uy * e.len - 12]; };

  // st = { x, p, q, read, say }: x is a value, p and q an address or 'null'. prev = state on stage, or null.
  function build(st, prev) {
    const fresh = !prev, exits = {};
    const strp = { key: 'strip', cls: 'strip', svg: strip(st.read), shadow: slabShadow(STRIP), bottom: P((STRIP.a0 + STRIP.a1) / 2, B_MID, 0) };
    if (fresh) strp.enter = { type: 'drop', at: 60, dist: 150, squash: 0.03 };
    else strp.shocks = [{ at: 55, A: 0.04 }];
    const actors = [strp], land = {};

    // Blocks: a new key drops in; one replacing another in the same cell hangs above it first.
    let k = 0;
    for (const [name] of SLOTS) {
      if (st[name] == null) continue;
      const b = slotBlock(name, st[name]), had = prev && prev[name] != null && prev[name] !== st[name];
      const kept = prev && prev[name] === st[name];
      if (fresh) { b.enter = { type: 'drop', at: 670 + k++ * 92, dist: 140, g: G, squash: 0.11 }; land[name] = b.enter.at + DROP; }
      else if (had) { b.enter = { type: 'hover', at: 345, dropAt: 1035 }; land[name] = HOVER_LAND; exits[slotBlock(name, prev[name]).key] = { type: 'rise', at: 20, dist: 74, dur: 500 }; }
      else if (!kept) { b.enter = { type: 'drop', at: 45, dist: 140, g: G, squash: 0.11 }; land[name] = 45 + DROP; }
      b.name = name;
      actors.push(b);
    }
    const settled = Math.max(0, ...Object.values(land));

    // Name tags under the strip, popping in as their block lands.
    for (const [name, i] of SLOTS) {
      if (st[name] == null) continue;
      const [x, y] = P(cellA(i), STRIP.b1, 0);
      const t = { key: 'name-' + name, cls: 'tag', svg: tag({ x, y, text: name, side: 'down', lead: 16, minW: 30 }), anchor: [x, y] };
      if (!prev || prev[name] == null) t.enter = { type: 'pop', at: land[name] ?? 45 };
      actors.push(t);
    }

    // Arrows from pointers that hold x's address. They grow out of the socket once it lands.
    for (const name of ['p', 'q']) {
      if (st[name] !== BASE + cellOf.x) continue;
      const a = { key: 'arrow-' + name, svg: arrow(cellOf[name], cellOf.x, 1, st.read ? LIFT : 0), name };
      if (!prev || prev[name] !== st[name]) {
        const at = (land[name] ?? 0) + 95;
        a.enter = { type: 'fade', at, dur: 200 };
        a.morph = { at, dur: 530, ease: 'outCubic', draw: (e) => arrow(cellOf[name], cellOf.x, e) };
      }
      actors.push(a);
    }
    for (const name of ['p', 'q']) if (prev && prev[name] === BASE + cellOf.x && st[name] !== prev[name]) exits['arrow-' + name] = { type: 'fade', at: 0, dur: 350 };

    // Following p: a marker leaves p's socket for the arrow tip, then x lifts and says what it holds.
    const xb = actors.find((b) => b.name === 'x');
    // An arrow at x bends up and down with it: x is lifted while it is being read.
    const tilt = (at, from, to) => actors.filter((a) => a.key.startsWith('arrow-') && !a.morph).forEach((a) => {
      a.morph = { at, dur: 450, ease: to ? 'backOut' : 'inOutCubic', draw: (e) => arrow(cellOf[a.name], cellOf.x, 1, from + (to - from) * e) };
    });
    if (st.read) {
      const [rx, ry] = readerAt();
      const sayAt = (at) => {
        const [x, y] = topOf(cellOf.x);
        actors.push({ key: 'say-' + st.x, cls: 'tag tag--coral', svg: tag({ x, y: y - LIFT, text: st.say, side: 'up', lead: 27 }), anchor: [x, y - LIFT], enter: { type: 'pop', at } });
      };
      xb.cls = 'block is-lifted is-active';
      if (!prev || !prev.read) {
        const t0 = fresh ? settled + 250 : xb.enter ? land.x + 150 : 110;
        const [sx, sy] = topOf(cellOf.p);
        actors.push({ key: 'reader', cls: 'runner', svg: `<circle cx="${r2(rx)}" cy="${r2(ry)}" r="6.5"/>`, anchor: [rx, ry],
          enter: { type: 'pop', at: t0 }, move: { from: [sx - rx, sy - 12 - ry], at: t0 + 270, dur: 600 } });
        xb.lift = { at: t0 + 870, L: LIFT, ramp: true, bob: false };
        xb.clsAt = t0 + 870;
        tilt(t0 + 870, 0, LIFT);
        strp.swapAt = t0 + 870;
        sayAt(t0 + 1260);
      } else {
        actors.push({ key: 'reader', cls: 'runner', svg: `<circle cx="${r2(rx)}" cy="${r2(ry)}" r="6.5"/>`, anchor: [rx, ry] });
        const at = xb.enter ? land.x + 150 : -1000; // a new x lifts once it lands; a kept one is already up
        xb.lift = { at, L: LIFT, ramp: true, bob: false };
        if (xb.enter) { xb.cls0 = 'block'; xb.clsAt = at; tilt(0, LIFT, LIFT); }
        sayAt(xb.enter ? at - 40 : 45);
      }
    } else if (prev && prev.read) {
      if (xb && !xb.enter) { xb.unlift = { at: 50, L: LIFT, dur: 350 }; tilt(50, LIFT, 0); }
      exits.reader = { type: 'fade', at: 20, dur: 330 };
    }
    if (prev && prev.read) {
      const old = 'say-' + prev.x;
      if (!st.read) exits[old] = { type: 'fade', at: 20, dur: 330 };
      else if (prev.x !== st.x) exits[old] = { type: 'pop', at: 30, dur: 210 };
    }
    return { actors, exits };
  }

  const facts = (st, active, note) => ({
    rows: [
      st.x != null && { k: 'x', small: 'at 102', v: st.x, active: active === 'x' },
      st.p != null && { k: 'p', small: 'at 105', v: st.p, active: active === 'p' },
      st.q != null && { k: 'q', small: 'at 100', v: st.q, active: active === 'q' },
    ].filter(Boolean),
    note,
  });
  const S = [
    {},
    { x: 42 },
    { x: 42, p: 102 },
    { x: 42, p: 102, read: true, say: 'value at p → 42' },
    { x: 7, p: 102, read: true, say: 'x is now 7' },
    { x: 7, p: 102, q: 102 },
    { x: 7, p: 'null', q: 102 },
  ];

  Lessons.memory = {
    build,
    side: { kind: 'facts', title: 'Who holds what' },
    code: [
      [0, 'x <op>←</op> 42'],
      [0, 'p <op>←</op> the address of x'],
      [0, 'read the value at p <cm>// 42</cm>'],
      [0, 'the value at p <op>←</op> 7 <cm>// x is now 7</cm>'],
      [0, 'q <op>←</op> p'],
      [0, 'p <op>←</op> nothing'],
    ],
    steps: [
      {
        label: 'Numbered cells', chip: 'Concept', title: 'Numbered cells',
        body: '<p>Memory is a long row of cells. Each cell holds one value and has its own number, called its <strong>address</strong>.</p><p>We are looking at seven cells, addresses 100 to 106. A real machine has billions of them.</p>',
        note: { label: 'Picture it', icon: 'bulb', text: 'Houses along a street: the house number says where, the house holds what.' },
        state: S[0], facts: facts(S[0], null, 'Nothing is stored yet.'),
      },
      {
        label: 'A named cell', chip: 'Store', title: 'A variable is a named cell',
        body: '<p><code>x ← 42</code> finds a free cell, writes 42 into it, and records that the name <strong>x</strong> means that cell.</p><p>From now on, whenever you write x, the computer goes to address 102.</p>',
        note: { label: 'Notice', icon: 'bulb', text: 'Names are for people. The machine only works with addresses.' },
        focus: [1, 1], state: S[1], facts: facts(S[1], 'x'),
      },
      {
        label: 'A pointer', chip: 'Point', title: 'A pointer holds an address',
        body: '<p>A cell holds a number, and an address is just a number. So one cell can hold the address of another cell. That is a <strong>pointer</strong>.</p><p>Here p sits at 105 and holds 102, which means it points at x.</p>',
        note: { label: 'Read it as', icon: 'bulb', text: '“p knows where x lives”, not “p is 42”.' },
        focus: [2, 2], state: S[2], facts: facts(S[2], 'p'),
      },
      {
        label: 'Follow it', chip: 'Read', title: 'Follow the pointer',
        body: '<p>Using a pointer means following it: read the address it holds, go to that cell, and take what you find.</p><p>Following p takes us to cell 102, where 42 is waiting.</p>',
        note: { label: 'Cost', icon: 'bolt', text: 'One extra hop. A linked list pays that hop at every node.' },
        focus: [3, 3], state: S[3], facts: facts(S[3], 'p'),
      },
      {
        label: 'Write through it', chip: 'Write', title: 'Write through it',
        body: '<p>You can store through a pointer too. Writing 7 “at p” goes to cell 102 and replaces what is there.</p><p>x was never mentioned, yet x is now 7, because it is the very same cell.</p>',
        note: { label: 'Watch out', icon: 'warn', text: 'This is how one part of a program changes data that another part believed was its own.' },
        focus: [4, 4], state: S[4], facts: facts(S[4], 'x'),
      },
      {
        label: 'Two pointers', chip: 'Copy', title: 'Two pointers, one cell',
        body: '<p>Copying a pointer copies the address, not the thing it points at. After <code>q ← p</code>, q holds 102 as well.</p><p>Both now lead to the same cell, so a change made through either one is seen by both.</p>',
        focus: [5, 5], state: S[5], facts: facts(S[5], 'q'),
      },
      {
        label: 'Pointing at nothing', chip: 'Null', title: 'Pointing at nothing',
        body: '<p>A pointer is allowed to point nowhere. A special value, usually called <strong>null</strong>, stands for “nothing”.</p><p>p is null now. q still points at x, and x has not changed.</p>',
        note: { label: 'Watch out', icon: 'warn', text: 'Following a null pointer is an error. It is also how a linked list marks its end.' },
        focus: [6, 6], state: S[6], facts: facts(S[6], 'p'),
      },
    ],
  };
})();
