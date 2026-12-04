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
        body: ['Prefix sums answer “what do cells i to j add up to?” instantly. But change one value and every total after it is wrong: an update costs O(n).', 'When the data keeps changing, something else is needed. Start with the array itself: 2, 5, 1, 4.'],
        state: { tree: LEAVES }, facts: facts([2, 5, 1, 4], '–'),
      },
      {
        label: 'Sums of pairs, then pairs of pairs', chip: 'Build',
        body: ['Above each pair of cells put their sum: 7 and 5. Above those, their sum: 12.', 'Every node holds the total of the stretch of the array beneath it. This is a <strong>segment tree</strong>.'],
        lines: [1, 2, 3], state: { tree: BUILT }, facts: facts([2, 5, 1, 4], 7, 'Built once, in O(n).'),
      },
      {
        label: 'A query takes whole nodes', chip: 'Query',
        body: ['What do cells 0 to 2 add up to? Cells 0 and 1 are covered exactly by the node 7, so take it whole. Cell 2 is the leaf 1.', '7 + 1 = 8, from two nodes instead of three cells. On a big array a query never needs more than about two nodes per level.'],
        lines: [5, 6, 7, 8], state: { tree: BUILT, found: ['left', 'v2'], dim: ['v0', 'v1', 'right', 'v3'], say: { at: 'left', text: '7 + 1 = 8' } }, facts: facts([2, 5, 1, 4], 2),
      },
      {
        label: 'An update starts at a leaf', chip: 'Update',
        body: ['Change cell 1 from 5 to 6. Only one leaf holds that value.'],
        lines: [10, 11], state: { tree: { ...BUILT, v1: undefined, v1b: 'LR' }, lit: ['v1b'], say: { at: 'v1b', text: 'used to be 5' } }, facts: facts([2, 6, 1, 4], 1),
      },
      {
        label: 'Then fixes the path above it', chip: 'Update',
        body: ['The nodes that include cell 1 are the ones on the way up to the root: 7 becomes 8, and 12 becomes 13.', 'Nothing else in the tree covers that cell, so nothing else changes.'],
        lines: [12], state: { tree: AFTER, lit: ['v1b', 'leftb', 'topb'] }, facts: facts([2, 6, 1, 4], 3),
      },
      {
        label: 'Quick both ways', chip: 'Result',
        body: ['A query and an update each touch a handful of nodes per level, and there are about log n levels.', 'Swap the + for “smaller of” or “bigger of” and the same tree answers range minimum or range maximum.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(log n) to query and to update. Prefix sums are O(1) and O(n).' },
        state: { tree: AFTER, found: ['topb'] }, facts: facts([2, 6, 1, 4], '–'),
      },
    ],
  };
})();
