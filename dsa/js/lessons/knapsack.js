(function () {
  const BEST = [[0, 0, 0, 0, 0, 0], [0, 0, 3, 3, 3, 3], [0, 0, 3, 4, 4, 7], [0, 0, 3, 4, 5, 7]];
  const rows = (n) => Object.fromEntries(BEST.slice(0, n).flatMap((row, r) => row.map((v, c) => [`${r},${c}`, v])));
  const ITEMS = [['A', '2 kg', 'worth 3'], ['B', '3 kg', 'worth 4'], ['C', '4 kg', 'worth 5']];
  const facts = (current, packed, note) => ({
    rows: [...ITEMS.map(([n, kg, worth], i) => ({ k: `Item ${n}`, active: i === current, chips: [{ text: kg }, { text: worth, tone: packed.includes(n) ? 'best' : '' }] })), { k: 'The bag holds', v: '5 kg' }],
    note,
  });
  const PATH = ['3,5', '2,5', '1,2', '0,0'];
  const OTHERS = Object.keys(rows(4)).filter((k) => !PATH.includes(k));

  Lessons.knapsack = {
    scene: (grid, svg) => Iso.Table(grid, svg, { rows: 4, cols: 6, across: ['0', '1', '2', '3', '4', '5'], down: ['no items', 'A', 'A B', 'A B C'] }),
    side: { kind: 'facts', title: 'The items' },
    code: `
knapsack(items, capacity):
    best[0][any c] ← 0
    for each item i, of weight w and value v:
        for c from 0 to capacity:
            leave ← best[i − 1][c]
            if w ≤ c: take ← v + best[i − 1][c − w]
            best[i][c] ← the larger of leave and take
    return best[last item][capacity]
`,
    steps: [
      {
        label: 'What to pack', chip: 'Problem',
        body: ['A bag holds 5 kg. There are three items, each with a weight and a value, and each can be taken once or left behind. Which choice is worth the most?', 'Trying every combination doubles with each item. Instead, ask a smaller question many times: <em>the best from the first few items, in a bag of a given size</em>. The table has a cell for each. With no items, the answer is 0 for every size.'],
        lines: [2], state: { values: rows(1) }, facts: facts(null, []),
      },
      {
        label: 'One item', chip: 'Fill',
        body: ['Now allow item A: 2 kg, worth 3. In a bag of 0 or 1 kg it does not fit, so the best is still 0.', 'From 2 kg upwards it fits, and taking it is better than nothing: 3 all the way along.'],
        lines: [3, 4], state: { values: rows(2), say: { at: '1,2', text: 'A fits: worth 3' } }, facts: facts(0, []),
      },
      {
        label: 'Take it or leave it', chip: 'Decision',
        body: ['Add item B (3 kg, worth 4), and look at the 5 kg bag. Two choices. <strong>Leave</strong> B: the answer is the cell above, 3. <strong>Take</strong> B: that is 4, plus the best that fits in the 2 kg left over, which the row above already knows: 3.', '4 + 3 = 7 beats 3. Every cell in the table is filled by this same comparison.'],
        lines: [5, 6, 7], state: { values: rows(3), lit: ['1,5', '1,2'], found: ['2,5'], say: { at: '2,5', text: 'max(3, 4 + 3) = 7' } }, facts: facts(1, []),
      },
      {
        label: 'The last row', chip: 'Fill',
        body: ['Item C is 4 kg, worth 5. In the 5 kg bag, taking it leaves 1 kg, and the best for 1 kg is 0: so 5 in total. Leaving it keeps the 7 above.', '7 wins. The bottom-right cell is the answer to the whole problem.'],
        note: { label: 'Notice', text: 'Each row only ever reads the row above it.' },
        lines: [8], state: { values: rows(4), lit: ['2,5', '2,1'], found: ['3,5'], say: { at: '3,5', text: 'max(7, 5 + 0) = 7' } }, facts: facts(2, []),
      },
      {
        label: 'Which items, though?', chip: 'Trace back',
        body: ['The table gives the value. To find the items, walk back from the answer. If a cell equals the one above it, that item was left. If not, it was taken: move up a row and left by its weight.', '7 equals the 7 above: C was left. That 7 differs from the 3 above it: B was taken, leaving 2 kg. And 3 differs from 0: A was taken.'],
        state: { values: rows(4), found: PATH, dim: OTHERS, say: { at: '1,2', text: 'pack A and B' } }, facts: facts(null, ['A', 'B'], 'A and B: 5 kg, worth 7.'),
      },
      {
        label: 'What it cost', chip: 'Result',
        body: ['Three items and six bag sizes: 24 cells, each one comparison. With 100 items and a 1,000 kg bag it is 100,000 cells, where trying every combination would never finish.', 'This shape, a table over “how much of the input” and “how much room”, turns up in budgeting, cutting stock, and scheduling.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(items × capacity) in time and space; one row of space if only the value is wanted.' },
        state: { values: rows(4), found: ['3,5'] }, facts: facts(null, ['A', 'B'], 'A and B: 5 kg, worth 7.'),
      },
    ],
  };
})();
