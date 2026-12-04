(function () {
  const NUMS = [4, 2, 5, 1, 3, 6], VALUES = Object.fromEntries(NUMS.map((v, i) => ['q' + i, v]));
  const ROW = NUMS.map((_, i) => 'q' + i), q = (...ks) => ks.map((k) => 'q' + k);
  const facts = (deque, maxes, note) => ({
    rows: [
      { k: 'Deque', small: 'front first', chips: deque.map((text, i) => ({ text, tone: i === 0 ? 'best' : '' })), active: true },
      { k: 'Maximums', chips: maxes.length ? maxes.map((text) => ({ text })) : [{ text: 'none yet', tone: 'quiet' }] },
    ],
    note,
  });

  Lessons['monotonic-queue'] = {
    scene: (grid, svg) => Iso.SortRow(grid, svg, { values: VALUES, cells: 6 }),
    side: { kind: 'facts', title: 'Candidates' },
    code: `
window_maximums(a, k):
    for each x in a, at index i:
        while the back of the deque is smaller than x:
            pop it from the back   // it can never win now
        push x at the back
        if the front has left the window: pop it from the front
        once the window is full: the front is its maximum
`,
    steps: [
      {
        label: 'The largest in every window', chip: 'Problem',
        body: ['Slide a window three wide along this row and report the largest value inside it each time.', 'Scanning every window from scratch costs three looks per window. A deque that keeps only values that could still win does it in one pass.'],
        state: { key: 'w1', row: ROW }, facts: facts([], []),
      },
      {
        label: 'Keep the candidates', chip: 'Step',
        body: ['4 arrives: a candidate. 2 arrives. It’s smaller than 4, but it’s also newer, so it will stay in the window after 4 has gone. It could be the maximum later. Keep both.'],
        lines: [5], state: { key: 'w2', row: ROW, bands: [[0, 1]], lit: q(0, 1), say: { over: 1, text: 'smaller, but newer' } }, facts: facts([4, 2], []),
      },
      {
        label: 'Bigger and newer beats both', chip: 'Step',
        body: ['5 arrives. It’s bigger than 2 and bigger than 4, and it will stay in the window longer than either. Neither can ever be the maximum again: discard them.', 'The window is full, and the front of the deque is its maximum: 5.'],
        note: { label: 'Why “monotonic”', icon: 'bulb', text: 'Whatever remains in the deque always runs from largest to smallest.' },
        lines: [3, 4, 5], state: { key: 'w3', row: ROW, bands: [[0, 2]], dim: q(0, 1), found: q(2), say: { over: 2, text: 'max = 5' } }, facts: facts([5], [5]),
      },
      {
        label: 'Slide', chip: 'Step',
        body: ['The window moves on and 1 arrives. It beats nothing, so it lines up behind 5. The maximum is still the front: 5.'],
        lines: [7], state: { key: 'w4', row: ROW, bands: [[1, 3]], dim: q(0, 1), found: q(2), lit: q(3), say: { over: 2, text: 'max = 5' } }, facts: facts([5, 1], [5, 5]),
      },
      {
        label: 'Out the back', chip: 'Step',
        body: ['3 arrives and knocks out 1, which is smaller and older. 5 is still in the window, and still the maximum.'],
        lines: [3, 4], state: { key: 'w5', row: ROW, bands: [[2, 4]], dim: q(0, 1, 3), found: q(2), lit: q(4), say: { over: 2, text: 'max = 5' } }, facts: facts([5, 3], [5, 5, 5]),
      },
      {
        label: 'One pass', chip: 'Result',
        body: ['6 arrives and clears the deque. 5 would have gone anyway: the window has moved past it, and values that leave the window are dropped from the front.', 'Every value entered the deque once and left it once.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(n) overall, whatever the window size.' },
        lines: [6, 7], state: { key: 'w6', row: ROW, bands: [[3, 5]], dim: q(0, 1, 2, 3, 4), found: q(5), say: { over: 5, text: 'max = 6' } }, facts: facts([6], [5, 5, 5, 6]),
      },
    ],
  };
})();
