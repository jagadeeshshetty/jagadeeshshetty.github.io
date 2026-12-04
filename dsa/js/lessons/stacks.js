(function () {
  const { P, C, S, poly, slab, slabShadow, plate, block, blockShadow, tag, esc } = Iso;

  // World origin is the centre of the platform's footprint. Input sits behind it, output in front.
  const PLAT = { a0: -110, a1: 110, b0: -110, b1: 110, h: 40, r: 16 };
  const INBOX = { a0: -302.5, a1: -192.5, b0: -55, b1: 55, h: 26, r: 9 };
  const OUTBOX = { a0: 165, a1: 275, b0: -55, b1: 55, h: 26, r: 9 };
  const BASE_Z = 53.6, GUIDE_H = 222, BOX = 80, BOX_H = 41, PITCH = 53, ACTIVE_LIFT = 12;
  const stackZ = (k) => BASE_Z + k * PITCH;

  // Hatched dashes around the platform's top edge: [a0, a1, b0, b1, bold]
  const BANDS = [
    [-99, -52, 72, 99], [-48, 24, 72, 99, 1], [28, 99, 72, 99],
    [72, 99, 28, 99], [72, 99, -48, 24, 1], [72, 99, -99, -52],
    [-99, -72, 12, 68], [-99, -72, -99, 8], [-68, 6, -99, -72], [10, 68, -99, -72],
  ];
  // A blush ring (±99 outside, ±72 hole) with the hatched dashes clipped to it.
  const loop = (a0, a1, r) => poly(Iso.outline(a0, a1, a0, a1, r).pts.map(([a, b]) => P(a, b, PLAT.h)), true);
  const RING = loop(-99, 99, 10) + loop(-72, 72, 8);
  const platInner = `<clipPath id="sc-band"><path clip-rule="evenodd" d="${RING}"/></clipPath><path class="f-blush-soft" fill-rule="evenodd" d="${RING}"/>` +
    '<g clip-path="url(#sc-band)">' + BANDS.map(([a0, a1, b0, b1, bold]) => plate({ a0, a1, b0, b1, r: 3 }, PLAT.h, `fill="url(#sc-hatch-band${bold ? '-bold' : ''})"`)).join('') + '</g>';

  function arrow(a, line) { // flat arrow pointing along +a at height 13
    const [x0, y0] = P(a, 0, 13);
    const x1 = x0 + line * C, y1 = y0 + line * S;
    const tip = [x1 + 19 * C, y1 + 19 * S], n = [-10 * S, 10 * C];
    return `<g class="feed"><path class="s-arrow" d="${poly([[x0, y0], [x1, y1]])}"/><path class="f-ink s-ink" d="${poly([tip, [x1 + n[0], y1 + n[1]], [x1 - n[0], y1 - n[1]]], true)}"/></g>`;
  }

  function guide(height = GUIDE_H) {
    const corner = (a, b, z) => P(a, b, z);
    const top = BASE_Z + height;
    let s = `<path class="f-ink s-ink" d="${poly([corner(-48, 48, BASE_Z), corner(48, 48, BASE_Z), corner(48, -48, BASE_Z), corner(-48, -48, BASE_Z)], true)}"/>`;
    s += '<g class="s-dash">';
    s += `<path d="${poly([corner(-48, -48, top), corner(-48, -48, BASE_Z)])}"/>`;
    s += `<path d="${poly([corner(-48, 48, top), corner(48, 48, top), corner(48, -48, top), corner(-48, -48, top)], true)}"/>`;
    s += `<path d="${poly([corner(-48, 48, top), corner(-48, 48, BASE_Z)])}"/><path d="${poly([corner(48, -48, top), corner(48, -48, BASE_Z)])}"/>`;
    return s + '</g>';
  }

  const ICONS = [
    '<path d="M12 5v14"/><path d="M5 12h14"/>',
    '<path d="M5 12h14"/>',
    '<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="2.8"/>',
    '<path d="M4.5 9h15"/><path d="M4.5 15h15"/><path d="M10 4 8.5 20"/><path d="M15.5 4 14 20"/>',
    '<rect x="5" y="5" width="14" height="14" rx="2"/>',
  ];
  const OPS = ['Push (x)', 'Pop ()', 'Top ()', 'Size ()', 'Empty ()'];

  // Operations card, drawn flat beside the scene and wired to the guide's right edge.
  function ops(active) {
    const [dx, dy] = P(48, -48, 122);
    const px = 157, py = -302, hook = py + 96;
    let s = `<path class="s-lead s-lead--dash" d="M${dx} ${dy}H${dx + 30}"/>`;
    s += `<path class="s-lead" d="M${dx + 30} ${dy}H${px - 39}q9 0 9 -9V${hook + 9}q0 -9 9 -9H${px}"/>`;
    s += `<circle class="tag__dot" cx="${dx}" cy="${dy}" r="4.3"/>`;
    s += `<g class="ops"><rect class="ops__frame" x="${px}" y="${py}" width="147" height="226" rx="11"/>`;
    s += `<path class="ops__head" d="M${px} ${py + 30}V${py + 11}A11 11 0 0 1 ${px + 11} ${py}H${px + 136}A11 11 0 0 1 ${px + 147} ${py + 11}V${py + 30}Z"/>`;
    s += `<text class="ops__title" x="${px + 14}" y="${py + 16}">OPERATIONS</text>`;
    OPS.forEach((t, i) => {
      const y = py + 44 + i * 35.5;
      s += `<g class="ops__row${i === active ? ' is-active' : ''}"><rect x="${px + 14}" y="${y}" width="119" height="28" rx="6.5"/>` +
        `<svg class="ops__icon" x="${px + 24}" y="${y + 6.5}" width="15" height="15" viewBox="0 0 24 24">${ICONS[i]}</svg>` +
        `<text x="${px + 52}" y="${y + 14.5}">${esc(t)}</text></g>`;
    });
    s += `<rect class="ops__outline" x="${px}" y="${py}" width="147" height="226" rx="11"/></g>`;
    return s + `<circle class="tag__dot" cx="${px}" cy="${hook}" r="4.3"/>`;
  }

  const FALL = Math.sqrt((2 * 170) / 0.001);
  const HOP = { at: 110, dur: 700, ease: 'inOutQuad', h: 64, squash: 0.11 };
  const NUDGE = [15 * C, 15 * S]; // feed arrows push 15 units along their direction

  // Where every block sits in a state: key → { a, z, place, level, text }.
  function layout(s) {
    const m = new Map(), key = (v, k) => (s.words ? 'f' + (k + 1) : 'b' + v);
    s.stack.forEach((v, k) => m.set(key(v, k), { a: 0, z: stackZ(k), place: 'stack', level: k, text: v, top: k === s.stack.length - 1 }));
    if (s.inbox != null) m.set('b' + s.inbox, { a: -247.5, z: 26, place: 'in', level: 0, text: s.inbox, top: true });
    (s.outbox || []).forEach((v, k, all) => m.set('b' + v, { a: 220, z: 26 + k * PITCH, place: 'out', level: k, text: v, top: k === all.length - 1 }));
    return m;
  }
  const blockCls = (p, s) => {
    const peeked = s.peek && p.place === 'stack' && p.top;
    return ['block', (p.level > 0 || peeked) && 'is-lifted', !p.top && 'is-covered', peeked && 'is-active'].filter(Boolean).join(' ');
  };

  // s = { stack, inbox, outbox, active (op row), peek, popped, words }. prev = state on stage, or null.
  function build(s, prev) {
    const fresh = !prev;
    const actors = [
      { key: 'platform', cls: 'plat', svg: slab({ ...PLAT, inner: platInner, label: { t: 'STACK SYSTEM', cls: 't-plate' } }), shadow: slabShadow(PLAT), bottom: P(0, 0, 0), enter: { type: 'drop', at: 60, dist: 150, squash: 0.03 } },
      { key: 'inbox', cls: 'plat', svg: slab({ ...INBOX, label: { t: 'INPUT', cls: 't-tray' } }), shadow: slabShadow(INBOX), bottom: P(-247.5, 0, 0), enter: { type: 'drop', at: 200, dist: 130, squash: 0.03 } },
      { key: 'outbox', cls: 'plat', svg: slab({ ...OUTBOX, label: { t: 'OUTPUT', cls: 't-tray' } }), shadow: slabShadow(OUTBOX), bottom: P(220, 0, 0), enter: { type: 'drop', at: 310, dist: 130, squash: 0.03 } },
      { key: 'feed-in', svg: arrow(-192.5, 30.4), enter: { type: 'slide', at: 780, dx: -17.9, dy: -8.35, dur: 350 }, pulses: [] },
      { key: 'feed-out', svg: arrow(110, 19.1), enter: { type: 'slide', at: 860, dx: -17.9, dy: -8.35, dur: 350 }, pulses: [] },
      { key: 'guide', svg: guide(), enter: { type: 'fade', at: 650, dur: 300 } },
    ];
    const [lx, ly] = P(-48, 48, BASE_Z + GUIDE_H);
    actors.push({ key: 'lifo', cls: 'tag', svg: tag({ x: lx, y: ly, lines: ['Stack', '(LIFO)'], side: 'left', lead: 46 }), anchor: [lx, ly], enter: { type: 'pop', at: 1340 } });
    actors.push({ key: 'ops', svg: ops(s.active), enter: { type: 'slide', at: 1515, dx: 28, dy: 0, dur: 490 } });
    const [feedIn, feedOut] = [actors[3], actors[4]];

    const now = layout(s), before = prev ? layout(prev) : new Map(), exits = {};
    const blocks = [], landings = []; // landings: { at, place, level }
    const mk = (k, p) => {
      const o = { a: p.a, b: 0, z: p.z, w: BOX, h: BOX_H, text: p.text, textCls: s.words ? 't-word' : 't-value' };
      return { key: k, cls: blockCls(p, s), svg: block(o), shadow: blockShadow(o), bottom: P(p.a, 0, p.z), p };
    };
    const order = [...now.entries()].sort((x, y) => x[1].a - y[1].a || x[1].z - y[1].z); // paint left to right, bottom up

    if (fresh) {
      let at = 874;
      for (const place of ['stack', 'in', 'out']) {
        for (const [k, p] of order) {
          if (p.place !== place) continue;
          const b = mk(k, p);
          b.enter = { type: 'drop', at, dist: 170, squash: 0.11 };
          landings.push({ at: at + FALL, place, level: p.level });
          at += 245;
          blocks.push(b);
        }
      }
    } else {
      // Leaving blocks lift off and fade, top levels first.
      [...before.entries()].filter(([k]) => !now.has(k))
        .sort((x, y) => y[1].level - x[1].level || (x[1].place === 'stack' ? -1 : 1))
        .forEach(([k], i) => { exits[k] = { type: 'rise', at: 37 + i * 45, dist: 20, dur: 290 }; });
      const firstWords = s.words && !prev.words;
      let wordAt = 555, entering = 0;
      for (const [k, p] of order) {
        const b = mk(k, p), was = before.get(k);
        if (was && (was.a !== p.a || was.z !== p.z)) { // hops between trays and the pile
          const [x0, y0] = P(was.a, 0, was.z - (prev.peek && was.place === 'stack' && was.top ? -ACTIVE_LIFT : 0));
          b.move = { ...HOP, from: [x0 - b.bottom[0], y0 - b.bottom[1]] };
          landings.push({ at: HOP.at + HOP.dur, place: p.place, level: p.level });
          if (was.place === 'in') feedIn.pulses.push({ at: 26, dx: NUDGE[0], dy: NUDGE[1] });
          if (p.place === 'out') feedOut.pulses.push({ at: 415, dx: NUDGE[0], dy: NUDGE[1] });
        } else if (!was && firstWords) { // call frames arrive in the input tray, then get pushed one by one
          const [x0, y0] = P(-247.5, 0, 26);
          const appear = wordAt + p.level * 930;
          b.enter = { type: 'grow', at: appear };
          b.move = { ...HOP, at: appear + 455, dur: 760, from: [x0 - b.bottom[0], y0 - b.bottom[1]] };
          feedIn.pulses.push({ at: appear + 415, dx: NUDGE[0], dy: NUDGE[1] });
          landings.push({ at: appear + 455 + 760, place: p.place, level: p.level });
        } else if (!was) {
          const at = 450 + entering++ * 245;
          b.enter = { type: 'drop', at, dist: 170, squash: 0.11 };
          landings.push({ at: at + FALL, place: p.place, level: p.level });
        }
        blocks.push(b);
      }
      // Class changes, once every landing is known. A block gets covered when the one above lands on it.
      for (const b of blocks) {
        const p = b.p, was = before.get(b.key);
        const land = landings.find((l) => l.place === p.place && l.level === p.level + 1);
        if (!was) { // arrives plain, picks up its look on landing
          if (b.move) { b.cls0 = 'block'; b.clsAt = land ? land.at - 30 : b.move.at + b.move.dur; }
          continue;
        }
        if (!p.top && was.top && land) b.clsAt = land.at - 30;
        if (s.peek && !prev.peek && p.top && p.place === 'stack') { b.lift = { at: 17, L: ACTIVE_LIFT, ramp: true }; b.clsAt = 17; }
        if (prev.peek && was.top && was.place === 'stack' && !b.move) b.unlift = { at: 37, L: ACTIVE_LIFT, dur: 300 };
        if (!b.clsAt && b.cls !== blockCls(was, prev)) b.clsAt = 37;
      }
    }
    if (fresh && s.peek) { const b = blocks.find((x) => x.p.place === 'stack' && x.p.top); b.lift = { at: Math.max(...landings.map((l) => l.at)) + 100, L: ACTIVE_LIFT, ramp: true }; }

    // Each landing knocks the blocks underneath it.
    for (const b of blocks) {
      b.shocks = landings.filter((l) => l.place === b.p.place && l.level > b.p.level).map((l) => { const d = l.level - b.p.level - 1; return { at: l.at + (d ? 135 + 30 * d : 0), A: 0.03 }; });
    }
    actors.push(...blocks);
    const done = landings.length ? Math.max(...landings.map((l) => l.at)) : 0;

    // "top" points at the top of the pile and follows it. Drawn at the resting top; motion is offsets.
    const n = s.stack.length;
    const liftAt = (blocks.find((x) => x.lift) || {}).lift?.at;
    if (n) {
      const yOf = (k) => P(-40, 40, stackZ(k) + BOX_H / 2)[1];
      const [tx, ty] = P(-40, 40, stackZ(n - 1) + BOX_H / 2);
      const top = { key: 'top', cls: 'tag tag--coral', svg: tag({ x: tx, y: ty, text: 'top', side: 'left', lead: 29.9 }), anchor: [tx, ty] };
      const lands = landings.filter((l) => l.place === 'stack').sort((x, y) => x.at - y.at);
      const hadTop = prev && prev.stack.length;
      if (!hadTop) top.enter = { type: 'pop', at: (lands[0] ? lands[0].at : 0) - 160 };
      // The whole pile is replaced: the label fades out with it and comes back with the first new block.
      const replaced = hadTop && lands.length && !prev.stack.some((v, k) => now.has(prev.words ? 'f' + (k + 1) : 'b' + v) && now.get(prev.words ? 'f' + (k + 1) : 'b' + v).place === 'stack');
      if (replaced) {
        top.blink = { out: 37, in: lands[0].at };
        top.ride = { from: yOf(prev.stack.length - 1) - ty, keys: [{ at: 190, to: yOf(lands[0].level) - ty, dur: 1, ease: 'linear' }, ...lands.slice(1).map((l) => ({ at: l.at, to: yOf(l.level) - ty, dur: 360 }))] };
      }
      const from = hadTop ? yOf(prev.stack.length - 1) - (prev.peek ? ACTIVE_LIFT : 0) - ty : (lands[0] ? yOf(lands[0].level) - ty : 0);
      const keys = (hadTop ? lands : lands.slice(1)).map((l) => ({ at: l.at, to: yOf(l.level) - ty, dur: hadTop ? 360 : 300 }));
      if (!keys.length && Math.abs(from) > 0.01) keys.push({ at: 150, to: 0, dur: 380, ease: 'inOutCubic' });
      if (keys.length && !replaced) top.ride = { from, keys };
      if (s.peek) top.lift = { at: liftAt, L: ACTIVE_LIFT, ramp: true };
      actors.push(top);
    }
    if (s.peek) {
      const [x, y] = P(0, 0, stackZ(n - 1) + ACTIVE_LIFT + BOX_H);
      actors.push({ key: 'say-top', cls: 'tag', svg: tag({ x, y, text: `top() → ${s.stack[n - 1]}`, side: 'up', lead: 29 }), anchor: [x, y], enter: { type: 'pop', at: liftAt + 247 }, lift: { at: liftAt, L: ACTIVE_LIFT, ramp: false } });
    }
    if (prev && prev.peek && !s.peek) exits['say-top'] = { type: 'fade', at: 37, dur: 220 };
    if (s.popped != null) {
      const [x, y] = P(275, 0, 10);
      const say = { key: 'say-out', cls: 'tag', svg: tag({ x, y, text: `pop() → ${s.popped}`, side: 'down', lead: 16 }), anchor: [x, y], enter: { type: 'pop', at: fresh ? done + 150 : done + 40 } };
      if (prev && prev.popped != null) say.swapAt = done + 50;
      actors.push(say);
    }
    if (prev && prev.popped != null && s.popped == null) exits['say-out'] = { type: 'fade', at: 37, dur: 220 };
    return { actors, exits };
  }

  Lessons.stacks = {
    build,
    parts: { PLAT, BASE_Z, platInner, guide }, // the platform, reused by Recursion's call stack
    side: null,
    code: [
      [0, 'push(x):'],
      [4, 'put x on top'],
      [0, ''],
      [0, 'pop():'],
      [4, '<kw>if</kw> the stack is empty: <kw>error</kw>'],
      [4, 'take the top item off'],
      [4, '<kw>return</kw> it'],
      [0, ''],
      [0, 'top():'],
      [4, '<kw>return</kw> the top item, leave it in place'],
      [0, ''],
      [0, 'empty():'],
      [4, '<kw>return</kw> whether nothing is left'],
    ],
    steps: [
      {
        label: 'What is a stack?', chip: 'Concept', title: 'What is a stack?',
        body: '<p>A stack is a pile. You can add to the top and take from the top, and that is all.</p><p>So the last item you put on is the first one you get back: <strong>LIFO</strong>, last in, first out.</p>',
        note: { label: 'Picture it', icon: 'bulb', text: 'A pile of plates. Nobody pulls one out from the middle.' },
        state: { stack: [10, 20, 30], inbox: 40 },
      },
      {
        label: 'Push', chip: 'Operation', title: 'Push',
        body: '<p><strong>push(x)</strong> puts a new item on top. Here 40 leaves the input tray and lands on the pile.</p><p>Nothing underneath has to move, so a push costs the same whether the stack holds three items or three million.</p>',
        note: { label: 'Cost', icon: 'bolt', text: 'O(1): one step, however tall the stack is.' },
        focus: [1, 2], state: { stack: [10, 20, 30, 40], active: 0 },
      },
      {
        label: 'Top', chip: 'Operation', title: 'Top',
        body: '<p><strong>top()</strong> tells you what is on top without taking it off. You will also see it called <em>peek</em>.</p><p>The stack is exactly as it was afterwards.</p>',
        note: { label: 'Cost', icon: 'bolt', text: 'O(1): the top is always in the same place.' },
        focus: [9, 10], state: { stack: [10, 20, 30, 40], active: 2, peek: true },
      },
      {
        label: 'Pop', chip: 'Operation', title: 'Pop',
        body: '<p><strong>pop()</strong> removes the top item and hands it back. It is the only way to take anything out of a stack.</p><p>40 was the last block in, so it is the first one out.</p>',
        note: { label: 'Watch out', icon: 'warn', text: 'Popping an empty stack is an error. Check empty() first.' },
        focus: [4, 7], state: { stack: [10, 20, 30], outbox: [40], active: 1, popped: 40 },
      },
      {
        label: 'Last in, first out', chip: 'Idea', title: 'Last in, first out',
        body: '<p>Pop again and 30 comes out. The blocks went in as 10, 20, 30, 40 and they are leaving as 40, 30, …</p><p>A stack always gives things back in the reverse of the order they arrived.</p>',
        note: { label: 'Notice', icon: 'bulb', text: 'To reach 10 at the bottom, everything above it has to come off first.' },
        focus: [4, 7], state: { stack: [10, 20], outbox: [40, 30], active: 1, popped: 30 },
      },
      {
        label: 'Where you meet them', chip: 'In practice', title: 'Where you meet them',
        body: '<p>Each time a function calls another, the computer pushes a frame onto the <strong>call stack</strong>. When the function returns, its frame is popped and the caller carries on.</p><p>Undo history and the browser’s Back button work the same way.</p>',
        note: { label: 'By the way', icon: 'bulb', text: '“Stack overflow” is this stack running out of room, usually from recursion that never stops.' },
        state: { stack: ['main()', 'load()', 'parse()'], words: true },
      },
    ],
  };
})();
