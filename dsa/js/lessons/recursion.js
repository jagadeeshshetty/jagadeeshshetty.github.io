(function () {
  const { P, slab, slabShadow, block, blockShadow, tag, pill } = Iso;
  const { PLAT, BASE_Z, platInner, guide } = Lessons.stacks.parts;

  const ROOM = 4, GUIDE_H = 158, BOX = 80, BOX_H = 30, PITCH = 38;
  const G = 0.00136, DIST = 150, FALL = Math.sqrt((2 * DIST) / G);
  const frameZ = (k) => BASE_Z + k * PITCH;
  const arg = (k) => String(4 - k).replace('-', '−'); // frame k (from the bottom) runs fact(4 - k)
  const argBelow = (k) => arg(k + 1);

  const frameCls = (st, k) => (k < st.frames - 1 ? 'block' : st.found ? 'block is-found' : 'block is-active');
  const noteCls = (st, k) => (k < st.frames - 1 ? 'tag tag--quiet' : 'tag tag--coral');
  const noteText = (st, k) => (k < st.frames - 1 ? `needs fact(${argBelow(k)})` : st.top || `needs fact(${argBelow(k)})`);
  const noteKey = (st, k) => `note-${k}-${noteText(st, k)}`;
  const noteAt = (k) => P(40, 0, frameZ(k) + BOX_H / 2);

  function frame(k) {
    const o = { a: 0, b: 0, z: frameZ(k), w: BOX, h: BOX_H, text: `fact(${arg(k)})`, textCls: 't-word' };
    return { key: 'frame-' + k, svg: block(o), shadow: blockShadow(o), bottom: P(0, 0, o.z) };
  }
  function note(st, k) {
    const [x, y] = noteAt(k);
    return { key: noteKey(st, k), cls: noteCls(st, k), svg: tag({ x, y, text: noteText(st, k), side: 'right', lead: 66, minW: 112 }), anchor: [x, y] };
  }

  // st = { frames, top?, found?, ret?, solo? }: frames on the stack, the top frame's note, the value
  // handed down, and whether only the top frame gets a note.
  function build(st, prev) {
    const fresh = !prev, exits = {};
    const plat = { key: 'platform', cls: 'plat', svg: slab({ ...PLAT, inner: platInner, label: { t: 'CALL STACK', cls: 't-plate' } }), shadow: slabShadow(PLAT), bottom: P(0, 0, 0) };
    if (fresh) plat.enter = { type: 'drop', at: 60, dist: 150, squash: 0.03 };
    else plat.shocks = [{ at: 45, A: 0.03 }];
    const [lx, ly] = P(-48, 48, BASE_Z + GUIDE_H);
    const actors = [
      plat,
      { key: 'guide', svg: guide(GUIDE_H), enter: { type: 'fade', at: 650, dur: 300 } },
      { key: 'limit', cls: 'tag', svg: tag({ x: lx, y: ly, lines: ['room for', `${ROOM} calls`], side: 'left', lead: 44 }), anchor: [lx, ly], enter: { type: 'pop', at: 1340 } },
    ];
    const had = prev ? prev.frames : 0;

    // New frames drop one after another. If the old top was showing a result, that clears first.
    const busy = prev && (prev.found || prev.ret != null);
    const t0 = fresh ? 874 : busy ? 410 : 40, gap = fresh ? 245 : busy ? 275 : 260;
    const frames = [], land = {};
    for (let k = 0; k < st.frames; k++) {
      const f = frame(k);
      f.cls = frameCls(st, k);
      if (k >= had) {
        const at = t0 + (k - had) * gap;
        f.enter = { type: 'drop', at, dist: DIST, g: G, squash: 0.11 };
        land[k] = at + FALL;
      } else if (prev && f.cls !== frameCls(prev, k)) f.clsAt = busy ? 410 : 25;
      frames.push(f);
    }
    const last = Math.max(0, ...Object.values(land));

    // Frames above the room left shake once the last one lands.
    const shakeAt = last + 157;
    frames.forEach((f, k) => { if (k >= ROOM && f.enter) f.shake = { at: shakeAt, A: 4.5, period: 170, dur: 520 }; });

    // Returning: the top frame lifts away, its answer drops onto the frame below as a pill.
    const returning = prev && st.ret != null && had === st.frames + 1;
    for (let k = st.frames; k < had; k++) {
      exits['frame-' + k] = returning ? { type: 'rise', at: 60, dist: 74, dur: 370, pow: 3, fpow: 2 } : { type: 'rise', at: 20, dist: 40, dur: 300 };
    }
    const notes = [];
    for (let k = st.solo ? st.frames - 1 : 0; k < st.frames; k++) {
      const n = note(st, k), same = prev && k < had && !(prev.solo && k < had - 1) && noteKey(prev, k) === n.key;
      if (!same) {
        if (k in land) n.enter = { type: 'pop', at: k >= ROOM && k === st.frames - 1 ? shakeAt + 90 : land[k] + 70 };
        else n.enter = { type: 'pop', at: returning ? 840 : busy ? (land[k + 1] ?? last) + 70 : 45 };
      } else if (prev && n.cls !== noteCls(prev, k)) n.clsAt = 25;
      notes.push(n);
    }
    if (prev) {
      for (let k = 0; k < had; k++) {
        if (prev.solo && k < had - 1) continue;
        const key = noteKey(prev, k);
        if (notes.some((n) => n.key === key)) continue;
        exits[key] = k >= st.frames ? { type: 'fade', at: 60, dur: 300 } : returning ? { type: 'pop', at: 600, dur: 184 } : { type: 'fade', at: busy ? 400 : 20, dur: 250 };
      }
    }
    if (returning) {
      const below = frames[st.frames - 1];
      below.clsAt = 784;
      below.shocks = [{ at: 784, A: 0.1 }];
      const [x0, y0] = P(0, 0, frameZ(st.frames) + BOX_H / 2), [x1, y1] = P(0, 0, frameZ(st.frames - 1) + BOX_H + 12);
      notes.push({ key: 'result-' + st.frames, cls: 'tag tag--coral', svg: pill({ x: x1, y: y1 + 13.5, text: st.ret, w: 34 }), anchor: [x1, y1],
        enter: { type: 'pop', at: 110 }, move: { from: [x0 - x1, y0 - y1], at: 280, dur: 260 }, leave: { at: 800, dur: 230 } });
    }
    return { actors: actors.concat(frames, notes), exits };
  }

  const facts = (st, note) => {
    const waiting = [];
    for (let k = 0; k < st.frames - 1; k++) waiting.push(`fact(${arg(k)})`);
    return {
      rows: [
        { k: 'Running', v: `fact(${arg(st.frames - 1)})`, active: true },
        waiting.length ? { k: 'Waiting', v: waiting } : { k: 'Waiting', v: '', muted: 'nobody' },
        { k: 'Frames on the stack', v: st.frames },
      ],
      note,
    };
  };
  const S = [
    { frames: 1 },
    { frames: 3 },
    { frames: 4, top: 'returns 1' },
    { frames: 3, top: '2 × 1 = 2', ret: 1 },
    { frames: 2, top: '3 × 2 = 6', ret: 2 },
    { frames: 1, top: '4 × 6 = 24', ret: 6, found: true },
    { frames: 6, top: 'stack overflow', solo: true }, // only the top frame is labelled
  ];

  Lessons.recursion = {
    build,
    side: { kind: 'facts', title: 'Who is waiting' },
    code: [
      [0, 'fact(n):'],
      [4, '<kw>if</kw> n = 1:'],
      [8, '<kw>return</kw> 1 <cm>// base case</cm>'],
      [4, '<kw>return</kw> n × fact(n - 1) <cm>// smaller copy</cm>'],
    ],
    steps: [
      {
        label: 'Calls itself', chip: 'Concept', title: 'A function that calls itself',
        body: '<p>4 factorial is 4 × 3 × 2 × 1. The tail of that, 3 × 2 × 1, is just 3 factorial, so <code>fact(4) = 4 × fact(3)</code>. The problem hides a smaller copy of itself.</p><p>A function written like that is <strong>recursive</strong>. Every call gets a frame on the call stack to keep its notes in while it runs.</p>',
        note: { label: 'Picture it', icon: 'bulb', text: 'A question you can only answer by asking the same question about something smaller.' },
        focus: [1, 4], state: S[0], facts: facts(S[0]),
      },
      {
        label: 'Calls pile up', chip: 'Call', title: 'Calls pile up',
        body: '<p>fact(4) can’t finish without fact(3), so it calls it and waits. fact(3) needs fact(2), and fact(2) needs fact(1). Each call puts another frame on top.</p><p>No multiplying has happened yet. The stack is only keeping track of who is waiting on whom.</p>',
        focus: [4, 4], state: S[1], facts: facts(S[1]),
      },
      {
        label: 'Base case', chip: 'Base case', title: 'The base case',
        body: '<p>fact(1) is the exception. It doesn’t call anything: its answer is simply 1. That is the <strong>base case</strong>, an input small enough to answer on the spot.</p><p>It is where the pile stops growing.</p>',
        note: { label: 'Remember', icon: 'bulb', text: 'Every recursion needs a base case, and every call has to get closer to it.' },
        focus: [2, 3], state: S[2], facts: facts(S[2]),
      },
      {
        label: 'Hand it back', chip: 'Return', title: 'Handing the answer back',
        body: '<p>fact(1) returns 1, and its frame leaves the stack. That 1 is exactly what fact(2) was waiting for.</p><p>fact(2) can now do its own small piece of work: 2 × 1 = 2.</p>',
        focus: [4, 4], state: S[3], facts: facts(S[3]),
      },
      {
        label: 'Unwinding', chip: 'Return', title: 'Unwinding',
        body: '<p>One frame lower, the same thing happens. fact(2) returns 2, and fact(3) finishes with 3 × 2 = 6.</p><p>The calls climbed up the stack. The answers come back down it, in the reverse order.</p>',
        note: { label: 'Notice', icon: 'bulb', text: 'Last called, first done. The call stack really is a stack.' },
        focus: [4, 4], state: S[4], facts: facts(S[4]),
      },
      {
        label: 'The answer', chip: 'Result', title: 'The answer',
        body: '<p>fact(3) hands 6 to the very first call, which has been waiting the whole time: 4 × 6 = 24.</p><p>Four calls needed four frames. Recursion uses memory in proportion to how deep it goes.</p>',
        focus: [4, 4], state: S[5], facts: facts(S[5], 'fact(4) = 24'),
      },
      {
        label: 'No base case', chip: 'Watch out', title: 'Without a base case',
        body: '<p>Remove the base case and fact(1) calls fact(0), which calls fact(−1), and so on forever. Nothing ever returns.</p><p>Every one of those calls still needs a frame, and the stack has limited room. When it fills up, the program is stopped: a <strong>stack overflow</strong>.</p>',
        note: { label: 'Watch out', icon: 'warn', text: 'Very deep recursion can overflow even with a base case. A loop needs only one frame, however long it runs.' },
        focus: [4, 4], state: S[6], facts: facts(S[6], 'More frames than the stack has room for'),
      },
    ],
  };
})();
