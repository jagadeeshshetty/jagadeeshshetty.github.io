(function () {
  const NUMS = [5, 2, 8, 3, 7, 1, 6, 4];
  const VALUES = Object.fromEntries(NUMS.map((v) => ['v' + v, v]));
  const row = (...vs) => vs.map((v) => 'v' + v);
  const facts = (pivot, left, looked, note) => ({
    rows: [{ k: 'Looking for', small: 'the 2nd smallest', v: 'cell 1' }, { k: 'Pivot landed in', v: pivot }, { k: 'Still searching', v: left, active: true }, { k: 'Items looked at', v: looked }],
    note,
  });

  Lessons.quickselect = {
    scene: (grid, svg) => Iso.SortRow(grid, svg, { values: VALUES, cells: 8 }),
    side: { kind: 'facts', title: 'The search' },
    code: `
select(a, k):
    p ← partition(a)      // as in quick sort
    if p = k: return a[p]
    if k < p:
        return select(the part before p, k)
    return select(the part after p, k)
`,
    steps: [
      {
        label: 'One item, not the full order', chip: 'Problem',
        body: ['Which is the 2nd smallest here? Or the median? You could sort the row and read off a cell, but that’s far more work than the question needs.', 'In a sorted row the 2nd smallest lives in cell 1. All that matters is what ends up in that single cell.'],
        state: { key: 's1', row: row(...NUMS), bands: [[1, 1]], say: { over: 1, text: 'what belongs here?' } }, facts: facts('–', 'cells 0 to 7', 0),
      },
      {
        label: 'Partition once', chip: 'Step',
        body: ['Run one quick sort partition around the last item, 4. Smaller items go to its left, bigger ones to its right, and 4 settles in cell 3.', 'That’s 4’s final cell. So 4 is the 4th smallest, and nothing has been sorted.'],
        lines: [2],
        state: { key: 's2', after: 's1', row: row(2, 3, 1, 4, 7, 8, 6, 5), script: [{ swap: ['v5', 'v2'] }, { swap: ['v5', 'v3'] }, { swap: ['v8', 'v1'] }, { swap: ['v5', 'v4'] }], found: ['v4'], say: { over: 3, text: 'the 4th smallest' } },
        facts: facts('cell 3', 'cells 0 to 7', 8),
      },
      {
        label: 'Discard one side', chip: 'Step',
        body: ['Cell 1 lies left of cell 3, so the answer is one of the three items on the left.', 'Quick sort would go on to sort <em>both</em> sides. Quickselect drops the right side for good: five items it never looks at again.'],
        lines: [4, 5], state: { key: 's3', row: row(2, 3, 1, 4, 7, 8, 6, 5), dim: ['v4', 'v7', 'v8', 'v6', 'v5'], bands: [[0, 2]], say: { over: 1, text: 'it’s in here' } },
        facts: facts('cell 3', 'cells 0 to 2', 8),
      },
      {
        label: 'Partition what remains', chip: 'Step',
        body: ['Do it again on those three, around the last one, 1. Nothing is smaller, so 1 swaps into cell 0.', 'This time cell 1 is to its right. Two items remain.'],
        lines: [2, 6],
        state: { key: 's4', after: 's3', row: row(1, 3, 2, 4, 7, 8, 6, 5), script: [{ swap: ['v2', 'v1'] }], found: ['v1'], dim: ['v4', 'v7', 'v8', 'v6', 'v5'], bands: [[1, 2]] },
        facts: facts('cell 0', 'cells 1 to 2', 11),
      },
      {
        label: 'The pivot hits the cell', chip: 'Found',
        body: ['Partition the last two around 2. It swaps into cell 1: precisely the cell in question.', 'The 2nd smallest is 2. The right side of the row is still jumbled, and that doesn’t matter.'],
        lines: [3],
        state: { key: 's5', after: 's4', row: row(1, 2, 3, 4, 7, 8, 6, 5), script: [{ swap: ['v3', 'v2'] }], found: ['v2'], dim: ['v1', 'v3', 'v4', 'v7', 'v8', 'v6', 'v5'], bands: [[1, 1]], say: { over: 1, text: '2nd smallest' } },
        facts: facts('cell 1', 'found', 13),
      },
      {
        label: 'Half the work each round', chip: 'Result',
        body: ['Each round only looks at what survived the one before: 8 items, then 3, then 2. On average the pile halves, and n + n/2 + n/4 + … never reaches 2n.', 'As with quick sort, a streak of bad pivots slows it down. A random pivot makes that very unlikely.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(n) on average, compared with O(n log n) to sort first. O(n²) at worst.' },
        state: { key: 's6', row: row(1, 2, 3, 4, 7, 8, 6, 5), found: ['v2'], dim: ['v7', 'v8', 'v6', 'v5'] }, facts: facts('cell 1', 'found', 13, 'Sorting would have looked at about 24.'),
      },
    ],
  };
})();
