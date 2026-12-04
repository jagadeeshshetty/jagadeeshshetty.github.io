(function () {
  const LABELS = { n50: '50', n30: '30', n70: '70', n20: '20', n40: '40', n60: '60', n80: '80', n45: '45', k10: '10', k20: '20', k30: '30', k40: '40' };
  const SEVEN = { n50: '', n30: 'L', n70: 'R', n20: 'LL', n40: 'LR', n60: 'RL', n80: 'RR' }, EIGHT = { ...SEVEN, n45: 'LRR' };
  const facts = (looked, nodes, note) => ({ rows: [{ k: 'Nodes in the tree', v: nodes }, { k: 'Nodes looked at', v: looked, active: looked !== '–' }], note });

  Lessons['binary-search-trees'] = {
    scene: (grid, svg) => Iso.Tree(grid, svg, { labels: LABELS, spread: [220, 110, 68.75] }),
    side: { kind: 'facts', title: 'Work done' },
    code: `
search(node, x):
    if node is nothing: return not found
    if x = node.value: return node
    if x < node.value: return search(node.left, x)
    return search(node.right, x)

insert(node, x):
    if node is nothing: return a new node holding x
    if x < node.value: node.left ← insert(node.left, x)
    else: node.right ← insert(node.right, x)
    return node
`,
    steps: [
      {
        label: 'Smaller left, bigger right', chip: 'Concept',
        body: ['A <strong>binary search tree</strong> is a binary tree with one rule. At every node, everything in its left subtree is smaller and everything in its right subtree is bigger.', 'Check it: left of 50 are 20, 30, 40. Right of it are 60, 70, 80. The same holds at 30 and at 70.'],
        note: { label: 'Notice', icon: 'bulb', text: 'The rule covers whole subtrees, not just the two children.' },
        state: { tree: SEVEN }, facts: facts('–', 7),
      },
      {
        label: 'Search', chip: 'Operation',
        body: ['To find 60, start at the root and compare. 60 is bigger than 50, so it can only be on the right: the entire left half is ruled out at once.', '60 is smaller than 70, so go left. There it is. Three nodes looked at, out of seven.'],
        note: { label: 'Cost', icon: 'bolt', text: 'One comparison per level: O(height). In a well-shaped tree that is O(log n).' },
        lines: [3, 4, 5], state: { tree: SEVEN, walk: ['n50', 'n70', 'n60'], notes: ['60 > 50: go right', '60 < 70: go left', 'found 60'], found: ['n60'] }, facts: facts(3, 7, 'It is binary search, with the halving built into the shape.'),
      },
      {
        label: 'A miss', chip: 'Operation',
        body: ['Look for 45. Left at 50, right at 30, right at 40, and there is no node there.', 'That empty place is the only one 45 could have been in, so it is not in the tree. No need to look anywhere else.'],
        lines: [2, 4, 5], state: { tree: SEVEN, walk: ['n50', 'n30', 'n40'], notes: ['45 < 50: go left', '45 > 30: go right', '45 > 40: go right', 'nothing here'], ghost: 'LRR' }, facts: facts(3, 7),
      },
      {
        label: 'Insert', chip: 'Operation',
        body: ['Inserting is searching, then filling the gap. The search for 45 ended at an empty place below 40: that is exactly where 45 belongs.', 'A new node always goes in as a leaf. Nothing else has to move.'],
        lines: [8, 9, 10], state: { tree: EIGHT, walk: ['n50', 'n30', 'n40'], notes: ['45 < 50', '45 > 30', '45 > 40'], lit: ['n45'] }, facts: facts(3, 8),
      },
      {
        label: 'In order means sorted', chip: 'Property',
        body: ['Walk the tree in-order: left subtree, node, right subtree. Because smaller is always left, the values come out from smallest to largest.', 'So a binary search tree is a sorted collection that is also quick to search and to add to.'],
        state: { tree: EIGHT, tour: 'in' }, facts: facts('–', 8, '20 30 40 45 50 60 70 80'),
      },
      {
        label: 'It depends on the shape', chip: 'Watch out',
        body: ['Now build a tree by inserting 10, 20, 30, 40 in that order. Each is bigger than everything before it, so each goes to the right of the last.', 'It obeys the rule, and it is useless: a linked list with extra pointers. Searching it is O(n).'],
        note: { label: 'Next', icon: 'bulb', text: 'Keeping a tree short however the values arrive is what balanced trees are for.' },
        state: { tree: { k10: '', k20: 'R', k30: 'RR', k40: 'RRR' }, levels: true }, facts: facts(4, 4, 'Finding 40 looks at every node.'),
      },
    ],
  };
})();
