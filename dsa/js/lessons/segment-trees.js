(function () {
  const LABELS = { top: '12', left: '7', right: '5', v0: '2', v1: '5', v2: '1', v3: '4', v1b: '6', leftb: '8', topb: '13' };
  const LEAVES = { v0: 'LL', v1: 'LR', v2: 'RL', v3: 'RR' }, BUILT = { top: '', left: 'L', right: 'R', ...LEAVES };
  const AFTER = { topb: '', leftb: 'L', right: 'R', v0: 'LL', v1b: 'LR', v2: 'RL', v3: 'RR' };
  const facts = (cells, touched, note) => ({ rows: [{ k: 'The array', chips: cells.map((text) => ({ text })) }, { k: 'Nodes touched', v: touched, active: true }], note });

  Lessons['segment-trees'] = {
    scene: (grid, svg) => Iso.Tree(grid, svg, { labels: LABELS, spread: [192.5, 96.25] }),
    side: { kind: 'facts', title: 'Work done' },
    code: `
build(node, range):
    if range is a single cell: node ← its value
    else: node ← build(left half) + build(right half)

query(node, range):
    if node's range lies inside range: return node
    if it lies outside: return 0
    return query(left child) + query(right child)

update(cell, value):
    change that leaf
    recompute each node on the way up to the root
`,
    steps: [
      {
        label: 'Range sums that keep changing', chip: 'Problem',
        body: ['Prefix sums answer “what do cells i to j total?” at once. But change a single value and every later total is wrong: each update costs O(n).', 'If the data keeps changing, we need something else. Begin with the array itself: 2, 5, 1, 4.'],
        state: { tree: LEAVES }, facts: facts([2, 5, 1, 4], '–'),
      },
      {
        label: 'Pair sums, then sums of pairs', chip: 'Build',
        body: ['Over each pair of cells, put their sum: 7 and 5. Over those two, their sum: 12.', 'Each node holds the total of the part of the array below it. That’s a <strong>segment tree</strong>.'],
        lines: [1, 2, 3], state: { tree: BUILT }, facts: facts([2, 5, 1, 4], 7, 'Built once, in O(n).'),
      },
      {
        label: 'Queries use whole nodes', chip: 'Query',
        body: ['What do cells 0 to 2 total? The node 7 covers cells 0 and 1 exactly, so take it whole. Cell 2 is the leaf 1.', '7 + 1 = 8, from two nodes rather than three cells. On a large array a query never needs more than about two nodes per level.'],
        lines: [5, 6, 7, 8], state: { tree: BUILT, found: ['left', 'v2'], dim: ['v0', 'v1', 'right', 'v3'], say: { at: 'left', text: '7 + 1 = 8' } }, facts: facts([2, 5, 1, 4], 2),
      },
      {
        label: 'Updates begin at a leaf', chip: 'Update',
        body: ['Change cell 1 from 5 to 6. Just one leaf holds that value.'],
        lines: [10, 11], state: { tree: { ...BUILT, v1: undefined, v1b: 'LR' }, lit: ['v1b'], say: { at: 'v1b', text: 'used to be 5' } }, facts: facts([2, 6, 1, 4], 1),
      },
      {
        label: 'Then mend the path above', chip: 'Update',
        body: ['The nodes covering cell 1 are the ones on its way up to the root: 7 becomes 8 and 12 becomes 13.', 'No other node covers that cell, so nothing else changes.'],
        lines: [12], state: { tree: AFTER, lit: ['v1b', 'leftb', 'topb'] }, facts: facts([2, 6, 1, 4], 3),
      },
      {
        label: 'Fast both ways', chip: 'Result',
        body: ['Queries and updates each touch a few nodes per level, and there are about log n levels.', 'Replace + with “smaller of” or “larger of” and the same tree answers range minimum or range maximum.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(log n) per query and per update. Prefix sums take O(1) and O(n).' },
        state: { tree: AFTER, found: ['topb'] }, facts: facts([2, 6, 1, 4], '–'),
      },
    ],
  };
})();
