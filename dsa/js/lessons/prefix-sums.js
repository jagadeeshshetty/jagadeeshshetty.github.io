(function () {
  const K = Iso.K, T = Iso.Strip;
  const FRONT = 192.5, VALUES = [3, 1, 4, 1, 5, 9];

  function scene(grid, svg) {
    const sc = Iso.Scene(grid, svg, { view: [0, 0, 734, 456], origin: [311, 66], floor: -30, defs: K.DEFS });
    const st = T.strip({ cells: VALUES.length }), totals = VALUES.map((_, i) => VALUES.slice(0, i + 1).reduce((a, b) => a + b, 0));
    sc.add('totals', { depth: 0, pivot: st.pivot, markup: st.markup });
    sc.add('values', { depth: 1, pivot: st.pivot, markup: st.markup });
    sc.add('window', { className: 'window', depth: 2, props: { x0: 0, x1: 0, y0: FRONT }, draw: T.band.draw, markup: T.band.markup });
    totals.forEach((v, i) => sc.add('t' + i, { className: 'block', depth: 20 + i, pivot: T.cubePivot, markup: T.cube(v) }));
    VALUES.forEach((v, i) => sc.add('v' + i, { className: 'block', depth: 60 + i, pivot: T.cubePivot, markup: T.cube(v) }));
    sc.add('name-totals', { className: 'tag', depth: 900, markup: K.tag({ lines: ['running totals'], dx: -118, dy: -46, w: 108, lead: false }) });
    sc.add('name-values', { className: 'tag', depth: 900, markup: K.tag({ lines: ['values'], dx: -70, dy: -46, w: 60, lead: false }) });
    sc.add('say-totals', { className: 'tag tag--coral', depth: 910, markup: K.tag({ lines: [''], dx: -52, dy: -54, w: 104 }), setText: K.tagText });
    sc.add('say-values', { className: 'tag tag--coral', depth: 910, markup: K.tag({ lines: [''], dx: -72, dy: -54, w: 144 }), setText: K.tagText });
    const shown = (id) => sc.get(id).props.o > 0.001;

    // st = { totals: how many totals are built, query: [i, j], slow: add the values one by one, say, recap }.
    function targets({ totals: built = 0, query = null, slow = false, say = '', recap = false }, intro) {
      const deal = intro ? 640 : 0, dealt = intro ? deal + (VALUES.length - 1) * 70 + T.DROP.dur : 0;
      const t = { values: { x: 0, y: FRONT, ...T.SLAB_DROP } }, [i0, j0] = query ?? [-1, -1], inQ = (i) => i >= i0 && i <= j0;
      const newRow = built > 0 && !shown('totals');
      if (built > 0) t.totals = { x: 0, y: 0, ...T.SLAB_DROP, delay: intro ? 160 : 0 };
      const from = dealt + (newRow ? 720 : 0);
      let n = 0;
      VALUES.forEach((_, i) => {
        const id = 'v' + i, on = slow && inQ(i), when = on ? dealt + 260 + (i - i0) * 260 : 0;
        const to = { ...T.cell(i, 0, FRONT), z: on ? 12 : 0, depth: 60 + i, cls: on ? 'is-lifted is-active' : '' };
        if (shown(id)) t[id] = { ...to, ease: on ? 'back' : 'inOut', dur: 380, delay: when };
        else {
          const fall = { ...to, z: 0, cls: '', enter: { z: 140 }, ...T.DROP, delay: deal + i * 70 };
          t[id] = on ? [fall, { ...to, ease: 'back', dur: 380, delay: Math.max(0, when - (deal + i * 70 + T.DROP.dur)) }] : fall;
        }
      });
      totals.forEach((_, i) => {
        const id = 't' + i;
        if (i >= built) return;
        const hit = !slow && i === j0, before = !slow && query !== null && i === i0 - 1, up = hit || before;
        const to = { ...T.cell(i), z: up ? 12 : 0, depth: 20 + i, cls: hit ? 'is-lifted is-found' : before ? 'is-lifted is-active' : '' };
        if (shown(id)) t[id] = { ...to, ease: up ? 'back' : 'inOut', dur: 380, delay: up ? 200 : 0 };
        else {
          const when = from + n++ * 280, fall = { ...to, z: 0, cls: '', enter: { z: 140 }, ...T.DROP, delay: when };
          t[id] = up ? [fall, { ...to, ease: 'back', dur: 380, delay: 300 }] : fall;
          const v = t['v' + i];
          if (!Array.isArray(v)) t['v' + i] = { ...v, fx: [{ type: 'hop', at: when + T.DROP.dur - 120, amp: 8, dur: 300 }] };
        }
      });
      const end = from + (n ? (n - 1) * 280 + T.DROP.dur : 0);
      if (query) {
        const span = T.band.span(i0, j0);
        t.window = { ...span, y0: FRONT, ...(shown('window') ? { ease: 'inOut', dur: 520 } : { from: { x1: span.x0 + 8 }, ease: 'out', dur: 600, delay: dealt + 100 }) };
      }
      t['name-values'] = { x: 0, y: FRONT, z: 0, ...T.POP, delay: dealt };
      if (built > 0) t['name-totals'] = { x: 0, y: 0, z: 0, ...T.POP, delay: newRow ? from - 200 : dealt };
      if (say && query) {
        if (slow) t['say-values'] = { ...T.top(T.cell(Math.floor((i0 + j0) / 2), 0, FRONT), 12), text: say, ...T.POP, delay: dealt + 260 + (j0 - i0) * 260 + 380 };
        else {
          const to = { ...T.top(T.cell(j0), 12), text: say };
          t['say-totals'] = shown('say-totals') ? { ...to, ease: 'inOut', dur: 520 } : { ...to, ...T.POP, delay: end + 520 };
        }
      }
      if (recap) totals.forEach((_, i) => { const id = 't' + i; if (!Array.isArray(t[id])) t[id] = { ...t[id], fx: [{ type: 'hop', at: end + 260 + i * 110, amp: 9, dur: 300 }] }; });
      return t;
    }
    return { show: (s, { intro = false } = {}) => sc.set(targets(s, intro)), destroy: sc.destroy };
  }

  const facts = (slow, fast, note) => ({ rows: [{ k: 'Adding them up', v: slow }, { k: 'Using the totals', v: fast, active: fast !== '–' }], note });

  Lessons['prefix-sums'] = {
    scene,
    side: { kind: 'facts', title: 'Check it' },
    code: `
build(a):
    total[0] ← a[0]
    for each i from 1 to the last:
        total[i] ← total[i − 1] + a[i]

sum(i, j):
    if i = 0: return total[j]
    return total[j] − total[i − 1]
`,
    steps: [
      {
        label: 'Summing a stretch', chip: 'Problem',
        body: ['What do cells 1 through 4 add up to? Go one at a time: 1 + 4 + 1 + 5 = 11.', 'Fine for one question. But for a hundred different stretches you’d be adding the same numbers over and over.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(n) per question: longer stretches mean more adding.' },
        state: { query: [1, 4], slow: true, say: '1 + 4 + 1 + 5 = 11' }, facts: facts('1 + 4 + 1 + 5 = 11', '–'),
      },
      {
        label: 'Keep a running total', chip: 'Build',
        body: ['Do all the adding once, in advance. Walk the row keeping a <strong>running total</strong>, and write it behind each value.', 'Each total is the previous total plus the value in front of it: 3, then 3 + 1 = 4, then 4 + 4 = 8, and on.'],
        note: { label: 'Read it as', icon: 'bulb', text: '“Everything from the beginning up to this cell.”' },
        lines: [1, 2, 3, 4], state: { totals: 6 }, facts: facts('–', '–', 'Six additions, made once.'),
      },
      {
        label: 'A single subtraction', chip: 'Query',
        body: ['Same question: cells 1 to 4. Everything up to cell 4 totals 14. Everything <em>before</em> cell 1 totals 3.', 'Subtract one from the other and exactly the stretch is left: 14 − 3 = 11.'],
        note: { label: 'Notice', icon: 'bulb', text: 'The values weren’t touched. Two totals were enough.' },
        lines: [6, 8], state: { totals: 6, query: [1, 4], say: '14 − 3 = 11' }, facts: facts('1 + 4 + 1 + 5 = 11', '14 − 3 = 11'),
      },
      {
        label: 'Any stretch at all', chip: 'Query',
        body: ['Cells 3 to 5: the total up to cell 5 is 23, and before cell 3 it’s 8.', '23 − 8 = 15, no matter how long the stretch is.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(1) per question.' },
        lines: [6, 8], state: { totals: 6, query: [3, 5], say: '23 − 8 = 15' }, facts: facts('1 + 5 + 9 = 15', '23 − 8 = 15'),
      },
      {
        label: 'Starting at zero', chip: 'Query',
        body: ['Cells 0 to 3 begin at the very start, so there’s nothing in front of them to subtract.', 'The answer is simply the total up to cell 3: 9.'],
        note: { label: 'Watch out', icon: 'warn', text: 'Skip this case and you’d reach for a total before the first one.' },
        lines: [6, 7], state: { totals: 6, query: [0, 3], say: 'total[3] = 9' }, facts: facts('3 + 1 + 4 + 1 = 9', '9'),
      },
      {
        label: 'The trade-off', chip: 'Recap',
        body: ['One pass builds the totals; after that every question is one subtraction.', 'The price is a second row of memory. And if a value changes, every total after it goes stale and must be rebuilt.'],
        note: { label: 'Rule of thumb', icon: 'bulb', text: 'Lots of questions about data that doesn’t change: prefix sums. Data that keeps changing: reach for something else.' },
        state: { totals: 6, recap: true }, facts: facts('–', '–', 'Build: O(n), once. Ask: O(1), each time.'),
      },
    ],
  };
})();
