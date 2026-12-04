(function () {
  const K = Iso.K, T = Iso.Strip;
  const VALUES = [1, 4, 5, 7, 10, 12, 15], TARGET = 14, PAIRS = (VALUES.length * (VALUES.length - 1)) / 2;

  function scene(grid, svg) {
    const sc = Iso.Scene(grid, svg, { view: [0, 0, 640, 430], origin: [140, 86], floor: -30, defs: K.DEFS });
    const st = T.strip({ cells: VALUES.length });
    sc.add('strip', { depth: 0, pivot: st.pivot, markup: st.markup, update: ({ out }, el) => T.markIndex(el, (i) => (out.includes(i) ? 'is-dim' : '')) });
    VALUES.forEach((v, i) => sc.add('b' + i, { className: 'block', depth: 20 + i, pivot: T.cubePivot, markup: T.cube(v) }));
    sc.add('target', { className: 'tag', depth: 900, markup: K.tag({ lines: [`target ${TARGET}`], dx: -96, dy: -62, w: 80, lead: false }) });
    sc.add('left', { className: 'tag tag--coral', depth: 900, markup: K.tag({ lines: ['left'], dx: -21, dy: 16, w: 42 }) });
    sc.add('right', { className: 'tag tag--coral', depth: 900, markup: K.tag({ lines: ['right'], dx: -24, dy: 16, w: 48 }) });
    sc.add('say', { className: 'tag', depth: 910, markup: K.tag({ lines: [''], dx: -78, dy: -14, w: 156, lead: false }), setText: K.tagText });
    const shown = (id) => sc.get(id).props.o > 0.001;

    // st = { left, right, out, say, found, recap }: marker positions, values ruled out, the sum shown.
    function targets({ left = null, right = null, out = [], say = '', found = false, recap = false }, intro) {
      const deal = intro ? 640 : 0, dealt = intro ? deal + (VALUES.length - 1) * 70 + T.DROP.dur : 0;
      const t = { strip: { x: 0, y: 0, ...T.SLAB_DROP, data: { out } } };
      VALUES.forEach((_, i) => {
        const id = 'b' + i, on = i === left || i === right;
        const to = { ...T.cell(i), z: on ? 12 : 0, depth: 20 + i, cls: on ? (found ? 'is-lifted is-found' : 'is-lifted is-active') : out.includes(i) ? 'is-out' : '' };
        if (shown(id)) t[id] = { ...to, ease: on ? 'back' : 'inOut', dur: 420, delay: on ? 160 : 0 };
        else {
          const fall = { ...to, z: 0, cls: out.includes(i) ? 'is-out' : '', enter: { z: 140 }, ...T.DROP, delay: deal + i * 70 };
          t[id] = on ? [fall, { ...to, ease: 'back', dur: 420, delay: dealt - (deal + i * 70 + T.DROP.dur) + 200 }] : fall;
        }
      });
      t.target = { x: 0, y: 0, z: 0, ...T.POP, delay: dealt };
      if (left !== null) t.left = { ...T.under(left), ...(shown('left') ? { ease: 'inOut', dur: 520 } : { ...T.POP, delay: dealt + 60 }) };
      if (right !== null) t.right = { ...T.under(right), ...(shown('right') ? { ease: 'inOut', dur: 520 } : { ...T.POP, delay: dealt + 160 }) };
      if (say && left !== null && right !== null) {
        const at = { x: (T.cell(left).x + T.cell(right).x) / 2 + T.BOX.w / 2, y: T.cell(0).y + T.BOX.d / 2, z: T.BOX.h + 12 + 66 }, was = shown('say');
        t.say = { ...at, text: say, cls: found ? 'tag--coral' : '', ...(was ? { ease: 'inOut', dur: 520, delay: 120 } : { ...T.POP, delay: dealt + 420 }), fx: was ? [{ type: 'squash', at: 560, amp: -0.14 }] : [] };
      }
      if (recap) out.forEach((i, k) => { t['b' + i] = { ...t['b' + i], fx: [{ type: 'hop', at: 260 + k * 200, amp: 10, dur: 320 }] }; });
      return t;
    }
    return { show: (s, { intro = false } = {}) => sc.set(targets(s, intro)), destroy: sc.destroy };
  }

  const facts = (looks, note) => ({ rows: [{ k: 'Looks so far', v: looks, active: looks > 0 }, { k: 'Pairs there are', v: PAIRS }], note });

  Lessons['two-pointers'] = {
    scene,
    side: { kind: 'facts', title: 'How many looks' },
    code: `
find_pair(a, target):
    left ← 0, right ← last index
    while left < right:
        sum ← a[left] + a[right]
        if sum = target: return left, right
        if sum < target: left ← left + 1
        else: right ← right − 1
    return not found
`,
    steps: [
      {
        label: 'A sorted row', chip: 'Problem',
        body: ['Seven numbers, already in order. Which two of them add up to <strong>14</strong>?', 'Checking every pair means 21 tries. Because the row is sorted, two markers can find it in just a few looks.'],
        note: { label: 'Needs', icon: 'warn', text: 'Just like binary search, this only works when the data is sorted.' },
        state: {}, facts: facts(0, 'Checking every pair is O(n²).'),
      },
      {
        label: 'Start at both ends', chip: 'Compare',
        body: ['Place <strong>left</strong> on the smallest value and <strong>right</strong> on the largest, then add them.', '1 + 15 = 16, which is more than 14.'],
        note: { label: 'So', icon: 'bulb', text: '15 can’t be part of the answer: even paired with the smallest value it overshoots.' },
        lines: [2, 4], state: { left: 0, right: 6, say: '1 + 15 = 16 · too big' }, facts: facts(1),
      },
      {
        label: 'Too big: step right in', chip: 'Narrow',
        body: ['So 15 is ruled out for good. Move <strong>right</strong> one place inward and add again.', '1 + 12 = 13. Now the sum is less than 14.'],
        note: { label: 'So', icon: 'bulb', text: '1 is too small to pair with anything still in play.' },
        lines: [7], state: { left: 0, right: 5, out: [6], say: '1 + 12 = 13 · too small' }, facts: facts(2),
      },
      {
        label: 'Too small: step left in', chip: 'Narrow',
        body: ['1 is ruled out. Move <strong>left</strong> one place inward.', '4 + 12 = 16. Too big again, so now right moves.'],
        lines: [6], state: { left: 1, right: 5, out: [6, 0], say: '4 + 12 = 16 · too big' }, facts: facts(3),
      },
      {
        label: 'Found', chip: 'Result',
        body: ['12 is ruled out, and <strong>right</strong> steps in to 10.', '4 + 10 = 14. That’s the pair, at indexes 1 and 4.', 'If the markers had met without a match, no such pair would exist.'],
        lines: [5], state: { left: 1, right: 4, out: [6, 0, 5], say: '4 + 10 = 14', found: true }, facts: facts(4, 'Four looks, instead of as many as 21.'),
      },
      {
        label: 'Why it is fast', chip: 'Cost',
        body: ['Every look ruled one value out for good, and neither marker ever moves backwards.', 'So the markers meet after at most n looks: <strong>O(n)</strong>, compared with O(n²) for checking every pair.'],
        note: { label: 'Elsewhere', icon: 'bulb', text: 'The same squeeze from both ends reverses a list in place and tests for palindromes.' },
        state: { left: 1, right: 4, out: [6, 0, 5], say: '4 + 10 = 14', found: true, recap: true }, facts: facts(4, 'Four looks, instead of as many as 21.'),
      },
    ],
  };
})();
