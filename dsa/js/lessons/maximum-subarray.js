(function () {
  const NUMS = [3, -4, 5, -2, 4, -6, 1];
  const VALUES = Object.fromEntries(NUMS.map((v, i) => ['c' + i, v < 0 ? `−${-v}` : v]));
  const ROW = NUMS.map((_, i) => 'c' + i), span = (a, b) => ROW.slice(a, b + 1);
  const facts = (run, best, note) => ({ rows: [{ k: 'Current run', v: run }, { k: 'Best so far', v: best, active: true }], note });

  Lessons['maximum-subarray'] = {
    scene: (grid, svg) => Iso.SortRow(grid, svg, { values: VALUES, cells: 7, markers: ['here'] }),
    side: { kind: 'facts', title: 'Totals' },
    code: `
max_subarray(a):
    run ← 0
    best ← the first item
    for each x in a:
        run ← run + x
        if run > best: best ← run
        if run < 0: run ← 0   // a run in debt is dropped
    return best
`,
    steps: [
      {
        label: 'The best stretch', chip: 'Problem',
        body: ['Some of these numbers are gains, some are losses. Which unbroken stretch has the biggest total?', 'There are about n² stretches to try. Yet one pass along the row is enough, as long as you carry the right two numbers with you.'],
        state: { key: 'k1', row: ROW }, facts: facts('–', '–'),
      },
      {
        label: 'Keep a running total', chip: 'Step',
        body: ['Walk the row, adding each number to a <strong>run</strong>. After the first cell the run is 3, which is also the best so far.'],
        lines: [5, 6], state: { key: 'k2', row: ROW, marks: { here: 0 }, lit: span(0, 0), bands: [[0, 0]], say: { over: 0, text: 'run = 3' } }, facts: facts(3, 3),
      },
      {
        label: 'Drop a run in debt', chip: 'Step',
        body: ['Adding −4 brings the run to −1. A run below zero can only drag down whatever follows it.', 'So drop it: the next cell starts a fresh run from nothing. The best so far stays 3.'],
        note: { label: 'The whole trick', icon: 'bulb', text: 'Anything that totals less than zero isn’t worth carrying forward.' },
        lines: [7], state: { key: 'k3', row: ROW, marks: { here: 1 }, dim: span(0, 1), bands: [[0, 0]], say: { over: 1, text: 'run = −1: drop it' } }, facts: facts(-1, 3),
      },
      {
        label: 'A fresh start', chip: 'Step',
        body: ['5 starts a new run, and 5 beats the old best of 3.'],
        lines: [5, 6], state: { key: 'k4', row: ROW, marks: { here: 2 }, dim: span(0, 1), lit: span(2, 2), bands: [[2, 2]], say: { over: 2, text: 'run = 5' } }, facts: facts(5, 5),
      },
      {
        label: 'A dip can pay off', chip: 'Step',
        body: ['−2 lowers the run to 3. Still positive, so it’s kept. Then 4 raises it to 7: a new best.', 'Sitting through a small loss was worth it for what came next.'],
        lines: [5, 6], state: { key: 'k5', row: ROW, marks: { here: 4 }, dim: span(0, 1), lit: span(2, 4), bands: [[2, 4]], say: { over: 4, text: 'run = 7' } }, facts: facts(7, 7),
      },
      {
        label: 'One pass', chip: 'Result',
        body: ['−6 and 1 leave the run at 2, which never beats 7. The best stretch is 5, −2, 4.', 'Each number was looked at once. This is <strong>Kadane’s algorithm</strong>, and it’s dynamic programming at its smallest: the best run ending here depends only on the best run ending one cell earlier.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(n) time and two variables of memory.' },
        lines: [8], state: { key: 'k6', row: ROW, marks: { here: 6 }, dim: span(0, 1), found: span(2, 4), lit: span(5, 6), bands: [[2, 4]], say: { over: 3, text: 'best = 7' } }, facts: facts(2, 7),
      },
    ],
  };
})();
