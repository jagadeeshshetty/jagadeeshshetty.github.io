(function () {
  const K = Iso.K;
  const NUMS = [5, 3, 2, 6, 4, 8], VALUES = Object.fromEntries(NUMS.map((v) => ['v' + v, v]));
  const FLOOR = -40, H = 36, PITCH = 44, MID = 94, PAD = { at: 46, side: 96 }, size = (v) => 34 + v * 7;
  const TRAY = { side: 110, h: 26, r: 9 }, INBOX = { x: -192.5, y: 55 }, OUTBOX = { x: 275, y: 55 }, TRAY_Z = FLOOR + TRAY.h;
  const HOP = { dur: 700, arc: 60, ease: 'inOut', land: 0.11 }, DROP = { ease: 'drop', dur: 520, land: 0.12 }, POP = { from: { s: 0.3 }, ease: 'back', dur: 280 }, ROUND = 900;

  function scene(grid, svg) {
    const sc = Iso.Scene(grid, svg, { view: [0, -8, 664, 484], origin: [332, 162], floor: FLOOR, defs: K.DEFS, room: { above: 110 } });
    const ids = Object.keys(VALUES), w = (id) => size(VALUES[id]), tray = (label) => K.slab({ w: TRAY.side, d: TRAY.side, h: TRAY.h, r: TRAY.r, label, text: 't-tray' }), arrow = { y: 110, z: -27 };
    sc.add('platform', { depth: 0, pivot: K.pivot({ w: 220, d: 220 }), markup: K.slab({ w: 220, d: 220, h: 40, r: 16, label: 'WAITING STACK', top: Iso.Stack.platTop(40) }) });
    sc.add('inbox', { depth: 1, pivot: K.pivot({ w: TRAY.side, d: TRAY.side }), markup: tray('INPUT') });
    sc.add('outbox', { depth: 1, pivot: K.pivot({ w: TRAY.side, d: TRAY.side }), markup: tray('ANSWERED') });
    sc.add('feed-in', { depth: 2, markup: K.feed({ from: INBOX.x + TRAY.side, to: -33, ...arrow }) });
    sc.add('feed-out', { depth: 2, markup: K.feed({ from: 220, to: OUTBOX.x - 17, ...arrow }) });
    sc.add('pad', { depth: 3, markup: `<path class="f-ink s-ink" d="${K.plate({ x: 0, y: 0, z: 0, w: PAD.side, d: PAD.side }).d}"/>` });
    for (const id of ids) { const s = w(id); sc.add(id, { className: 'block', depth: 30, pivot: K.pivot({ w: s, d: s }), markup: K.block({ w: s, d: s, h: H, label: VALUES[id], text: 't-value t-value--m' }) }); }
    sc.add('top', { depth: 88, className: 'tag', markup: K.tag({ lines: ['top'], dx: -64, dy: -44, w: 42 }) });
    sc.add('verdict', { depth: 90, className: 'tag tag--coral', markup: K.tag({ lines: [''], dx: -40, dy: -62, w: 80 }), setText: K.tagText });
    sc.add('say-out', { depth: 90, className: 'tag', markup: K.tag({ lines: [''], dx: -82, dy: 16, w: 164 }), setText: K.tagText });
    const shown = (id) => sc.get(id).props.o > 0.001;
    const inTower = (id, k) => ({ x: MID - w(id) / 2, y: MID - w(id) / 2, z: k * PITCH, g: k ? (k - 1) * PITCH + H : 0, depth: 30 + k });
    const onTray = (id, t, depth) => ({ x: t.x + (TRAY.side - w(id)) / 2, y: t.y + (TRAY.side - w(id)) / 2, z: TRAY_Z, g: TRAY_Z, depth });
    const inSpot = (id) => onTray(id, INBOX, 15), outSpot = (id) => onTray(id, OUTBOX, 70);
    const topTag = (id, k) => ({ x: MID - w(id) / 2 + 8, y: MID + w(id) / 2 - 8, z: k * PITCH + H });
    const VERDICT = { x: INBOX.x + TRAY.side / 2, y: INBOX.y + TRAY.side / 2, z: TRAY_Z + H }, SAY = { x: OUTBOX.x + TRAY.side / 2, y: OUTBOX.y + TRAY.side, z: FLOOR };
    let prev = { stack: [], inbox: null, out: null };

    // st = { stack: [bottom→top], inbox, out, answer }.
    function targets({ stack, inbox = null, out = null, answer = '' }, intro) {
      const at = (v) => (intro ? v : 0);
      const t = {
        platform: { x: 0, y: 0, z: FLOOR, g: FLOOR, enter: { z: 150 }, ease: 'drop', dur: 600, land: 0.04 },
        inbox: { x: INBOX.x, y: INBOX.y, z: FLOOR, g: FLOOR, enter: { z: 130 }, ease: 'drop', dur: 540, delay: at(180), land: 0.06 },
        outbox: { x: OUTBOX.x, y: OUTBOX.y, z: FLOOR, g: FLOOR, enter: { z: 130 }, ease: 'drop', dur: 540, delay: at(300), land: 0.06 },
        'feed-in': { x: 0, y: 0, z: 0, enter: { x: -16 }, ease: 'out', dur: 380, delay: at(760) },
        'feed-out': { x: 0, y: 0, z: 0, enter: { x: -16 }, ease: 'out', dur: 380, delay: at(860) },
        pad: { x: PAD.at, y: PAD.at, z: 0, delay: at(500) },
      };
      const said = (id) => `next greater of ${VALUES[id]}: ${answer}`;
      const arrived = prev.inbox && shown(prev.inbox) && stack[stack.length - 1] === prev.inbox ? prev.inbox : null;
      const kept = arrived ? stack.slice(0, -1) : stack, popped = prev.stack.slice(kept.length).reverse();
      const follows = !intro && prev.stack.every(shown) && kept.every((id, k) => prev.stack[k] === id) && (popped.length ? out === popped[popped.length - 1] : out === null) &&
        (arrived !== null || stack.length === kept.length) && (inbox === null || !shown(inbox) || (inbox === prev.inbox && !arrived)) && (popped.length > 0 || arrived !== null);

      if (!follows) {
        // Not the next step in the story: lay everything out afresh.
        const place = new Map();
        stack.forEach((id, k) => place.set(id, inTower(id, k)));
        if (inbox) place.set(inbox, inSpot(inbox));
        if (out) place.set(out, outSpot(out));
        let n = 0;
        for (const id of ids) {
          const to = place.get(id), a = sc.get(id);
          if (!to) { if (shown(id)) t[id] = { o: 0, s: 0.5, z: a.props.z + 26, ease: 'in', dur: 280, cls: a.cls }; continue; }
          if (shown(id) && Math.abs(a.props.x - to.x) < 1 && Math.abs(a.props.z - to.z) < 1) { t[id] = { ...to, dur: 300 }; continue; }
          const fall = { ...to, enter: { z: 150 }, ...DROP, delay: at(820) + 340 + n++ * 150 };
          t[id] = shown(id) ? [{ o: 0, s: 0.5, ease: 'in', dur: 220, cls: a.cls }, { ...fall, delay: Math.max(0, fall.delay - 220) }] : fall;
        }
        const end = at(820) + 340 + n * 150 + DROP.dur;
        if (stack.length) t.top = { ...topTag(stack[stack.length - 1], stack.length - 1), ...POP, delay: end - 200 };
        if (out) t['say-out'] = { ...SAY, text: said(out), ...POP, delay: end - 100 };
        prev = { stack, inbox, out };
        return t;
      }

      const v = arrived ? VALUES[arrived] : null, verdicts = [], tagMoves = [], notes = [];
      if (prev.out && shown(prev.out) && prev.out !== out) { const a = sc.get(prev.out); t[prev.out] = { o: 0, s: 0.5, z: a.props.z + 26, ease: 'in', dur: 260, cls: a.cls }; }
      let last = 0;
      popped.forEach((id, n) => {
        const r = 200 + n * ROUND, go = r + (arrived ? 340 : 0);
        if (arrived) verdicts.push({ at: r, text: `${v} > ${VALUES[id]}` });
        const hop = { ...outSpot(id), ...HOP, delay: go };
        t[id] = id === out ? hop : [hop, { o: 0, s: 0.5, ease: 'in', dur: 220, delay: ROUND - HOP.dur + 150 }];
        notes.push({ at: go + HOP.dur - 80, text: said(id) });
        const below = prev.stack.length - 2 - n;
        tagMoves.push(below >= 0 ? { at: go + 120, ...topTag(prev.stack[below], below), ease: 'inOut', dur: 360 } : { at: go + 120, o: 0, s: 0.3, ease: 'in', dur: 160 });
        last = go + HOP.dur;
      });
      for (const id of kept) t[id] = { ...inTower(id, kept.indexOf(id)), dur: 300 };
      let end = last;
      if (arrived) {
        const k = stack.length - 1, under = kept[kept.length - 1];
        let go = popped.length ? last + 160 : 260;
        if (under) { const s = popped.length ? last - 240 : 160; verdicts.push({ at: s, text: `${v} < ${VALUES[under]}` }); go = s + 640; }
        t[arrived] = { ...inTower(arrived, k), ...HOP, delay: go };
        end = go + HOP.dur;
        tagMoves.push({ at: end - 300, ...topTag(arrived, k), ...(under ? { ease: 'inOut', dur: 360 } : POP) });
        if (verdicts.length) {
          const seq = [];
          verdicts.forEach((x, n) => { if (n) seq.push({ at: x.at - 130, o: 0, s: 0.3, ease: 'in', dur: 130 }); seq.push({ at: x.at, ...VERDICT, text: x.text, ...POP }); });
          seq.push({ at: go - 60, o: 0, s: 0.3, ease: 'in', dur: 160 });
          t.verdict = Iso.timeline(seq);
        }
      }
      if (tagMoves.length) t.top = Iso.timeline(tagMoves);
      else if (stack.length) t.top = { ...topTag(stack[stack.length - 1], stack.length - 1), dur: 0 };
      if (notes.length) {
        const seq = [];
        notes.forEach((x, n) => { if (n || shown('say-out')) seq.push({ at: Math.max(0, x.at - 130), o: 0, s: 0.3, ease: 'in', dur: 130 }); seq.push({ at: x.at, ...SAY, text: x.text, ...POP }); });
        t['say-out'] = Iso.timeline(seq);
      }
      if (inbox) t[inbox] = shown(inbox) ? { ...inSpot(inbox), dur: 300 } : { ...inSpot(inbox), enter: { z: 140 }, ...DROP, delay: end + 160 };
      prev = { stack, inbox, out };
      return t;
    }
    return { show: (s, { intro = false } = {}) => sc.set(targets(s, intro)), destroy: sc.destroy };
  }

  const facts = (read, waiting, answered, note) => ({
    rows: [
      { k: 'Input', chips: NUMS.map((text, i) => ({ text, tone: i < read ? 'quiet' : i === read ? 'best' : '' })) },
      { k: 'Waiting', chips: waiting.length ? waiting.map((text) => ({ text })) : [{ text: 'nothing', tone: 'quiet' }] },
      { k: 'Answered', chips: answered.length ? answered.map((text) => ({ text })) : [{ text: 'none yet', tone: 'quiet' }] },
    ],
    note,
  });
  const A1 = ['2 → 6', '3 → 6', '5 → 6'], A2 = [...A1, '4 → 8', '6 → 8'];

  Lessons['monotonic-stack'] = {
    scene,
    side: { kind: 'facts', title: 'Where it has got to' },
    code: `
next_greater(a):
    for each x in a:
        while the stack has a top smaller than x:
            pop it: its answer is x
        push x
    whatever is left has no answer
`,
    steps: [
      {
        label: 'Next greater', chip: 'Problem',
        body: ['For every number in 5, 3, 2, 6, 4, 8, find the <strong>next greater</strong> one: the first bigger number that comes after it. For 5 that is 6. For 4 it is 8.', 'Checking each number against everything after it works, but that is O(n²). A stack does it in one pass.'],
        note: { label: 'The idea', icon: 'bulb', text: 'Keep the numbers still waiting for an answer. A block here is as wide as its value is big.' },
        state: { stack: [], inbox: 'v5' }, facts: facts(0, [], []),
      },
      {
        label: 'Wait on the stack', chip: 'Push',
        body: ['5 has seen nothing bigger yet, because it has seen nothing at all. It goes on the stack to wait.', 'The stack holds exactly the numbers that have no answer so far.'],
        lines: [2, 5], state: { stack: ['v5'], inbox: 'v3' }, facts: facts(1, [5], []),
      },
      {
        label: 'Smaller ones wait', chip: 'Push',
        body: ['3 arrives. Is it the answer for 5? No, it is smaller. So 5 keeps waiting, and 3 starts waiting too, on top of it.'],
        lines: [3, 5], state: { stack: ['v5', 'v3'], inbox: 'v2' }, facts: facts(2, [5, 3], []),
      },
      {
        label: 'Always in order', chip: 'Invariant',
        body: ['2 is smaller again, so it waits as well. Look at the shape: every block is smaller than the one beneath it.', 'That is what <strong>monotonic</strong> means, and it is no accident. Anything that would break the order is dealt with before the new value goes on.'],
        note: { label: 'Notice', icon: 'bulb', text: 'The smallest waiting value is always on top, so it is the first one a new value should be compared with.' },
        lines: [3, 5], state: { stack: ['v5', 'v3', 'v2'], inbox: 'v6' }, facts: facts(3, [5, 3, 2], []),
      },
      {
        label: 'A bigger one arrives', chip: 'Pop',
        body: ['6 is bigger than the top, 2. So 6 is what 2 was waiting for: pop it, with its answer. The same goes for 3, and then for 5.', 'Three answers from one arrival. Then 6 itself goes on the stack to wait.'],
        lines: [3, 4, 5], state: { stack: ['v6'], inbox: 'v4', out: 'v5', answer: '6' }, facts: facts(4, [6], A1),
      },
      {
        label: 'And a smaller one', chip: 'Push',
        body: ['4 is smaller than 6, so nothing is answered. It waits on top, and the stack is in order again.'],
        lines: [3, 5], state: { stack: ['v6', 'v4'], inbox: 'v8' }, facts: facts(5, [6, 4], A1),
      },
      {
        label: 'Clear it again', chip: 'Pop',
        body: ['8 is bigger than 4 and bigger than 6: both come off, both with the answer 8.', 'Then 8 waits. It is the last value, so nothing is coming to answer it.'],
        lines: [3, 4, 5], state: { stack: ['v8'], out: 'v6', answer: '8' }, facts: facts(6, [8], A2),
      },
      {
        label: 'One pass', chip: 'Result',
        body: ['Whatever is still on the stack at the end never met anything bigger. 8 has no next greater value.', 'Every number was pushed once and popped once, however the pops were bunched together. That is 2n steps: <strong>O(n)</strong>.'],
        note: { label: 'Where you meet it', icon: 'bulb', text: 'Days until a warmer day, the span of a stock price, the largest rectangle in a histogram.' },
        lines: [6], state: { stack: [], out: 'v8', answer: 'none' }, facts: facts(6, [], [...A2, '8 → none'], 'Six values, six pushes, six pops.'),
      },
    ],
  };
})();
