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
        if run < 0: run ← 0     // a run in debt is dropped
    return best
`,
    steps: [
      {
        label: 'The best stretch', chip: 'Problem',
        body: ['Some of these numbers are gains and some are losses. Which unbroken stretch adds up to the most?', 'There are n² stretches to try. But one pass along the row is enough, if you carry the right two numbers with you.'],
        state: { key: 'k1', row: ROW }, facts: facts('–', '–'),
      },
      {
        label: 'Keep a running total', chip: 'Step',
        body: ['Walk along the row adding each number to a <strong>run</strong>. After the first cell the run is 3, and that is also the best seen so far.'],
        lines: [5, 6], state: { key: 'k2', row: ROW, marks: { here: 0 }, lit: span(0, 0), bands: [[0, 0]], say: { over: 0, text: 'run = 3' } }, facts: facts(3, 3),
      },
      {
        label: 'Drop a run in debt', chip: 'Step',
        body: ['Adding −4 takes the run to −1. A run that has gone negative can only drag down whatever comes next.', 'So forget it. The next cell starts a new run from nothing. The best so far is still 3.'],
        note: { label: 'The whole trick', icon: 'bulb', text: 'Anything that sums to less than zero is not worth carrying forward.' },
        lines: [7], state: { key: 'k3', row: ROW, marks: { here: 1 }, dim: span(0, 1), bands: [[0, 0]], say: { over: 1, text: 'run = −1: drop it' } }, facts: facts(-1, 3),
      },
      {
        label: 'Start afresh', chip: 'Step',
        body: ['5 begins a new run, and 5 beats the old best of 3.'],
        lines: [5, 6], state: { key: 'k4', row: ROW, marks: { here: 2 }, dim: span(0, 1), lit: span(2, 2), bands: [[2, 2]], say: { over: 2, text: 'run = 5' } }, facts: facts(5, 5),
      },
      {
        label: 'A dip can be worth it', chip: 'Step',
        body: ['−2 lowers the run to 3. That is still positive, so it is kept. Then 4 lifts it to 7: a new best.', 'A small loss was worth sitting through for what came after it.'],
        lines: [5, 6], state: { key: 'k5', row: ROW, marks: { here: 4 }, dim: span(0, 1), lit: span(2, 4), bands: [[2, 4]], say: { over: 4, text: 'run = 7' } }, facts: facts(7, 7),
      },
      {
        label: 'One pass', chip: 'Result',
        body: ['−6 and 1 leave the run at 2, which never beats 7. The best stretch is 5, −2, 4.', 'Every number was looked at once. This is Kadane’s algorithm, and it is dynamic programming in its smallest form: the best run ending here depends only on the best run ending one cell back.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(n) time and two variables of memory.' },
        lines: [8], state: { key: 'k6', row: ROW, marks: { here: 6 }, dim: span(0, 1), found: span(2, 4), lit: span(5, 6), bands: [[2, 4]], say: { over: 3, text: 'best = 7' } }, facts: facts(2, 7),
      },
    ],
  };
})();
