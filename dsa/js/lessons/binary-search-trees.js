(function () {
  const LABELS = { n50: '50', n30: '30', n70: '70', n20: '20', n40: '40', n60: '60', n80: '80', n45: '45', k10: '10', k20: '20', k30: '30', k40: '40' };
  const SEVEN = { n50: '', n30: 'L', n70: 'R', n20: 'LL', n40: 'LR', n60: 'RL', n80: 'RR' }, EIGHT = { ...SEVEN, n45: 'LRR' };
  const facts = (looked, nodes, note) => ({ rows: [{ k: 'Nodes in the tree', v: nodes }, { k: 'Nodes checked', v: looked, active: looked !== '–' }], note });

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
    if node is nothing: return a new node with x
    if x < node.value: node.left ← insert(node.left, x)
    else: node.right ← insert(node.right, x)
    return node
`,
    steps: [
      {
        label: 'Smaller left, larger right', chip: 'Concept',
        body: ['A <strong>binary search tree</strong> is a binary tree that keeps one rule: at each node, everything in its left subtree is smaller and everything in its right subtree is larger.', 'Try it: to the left of 50 sit 20, 30 and 40; to its right, 60, 70 and 80. It holds at 30 and at 70 too.'],
        note: { label: 'Notice', icon: 'bulb', text: 'The rule applies to entire subtrees, not only to the two children.' },
        state: { tree: SEVEN }, facts: facts('–', 7),
      },
      {
        label: 'Search', chip: 'Operation',
        body: ['To find 60, start at the root and compare. 60 is larger than 50, so it can only be to the right: the whole left half is ruled out in one go.', '60 is smaller than 70, so go left. Found it, after checking three of the seven nodes.'],
        note: { label: 'Cost', icon: 'bolt', text: 'One comparison per level: O(height). For a well-shaped tree, that’s O(log n).' },
        lines: [3, 4, 5], state: { tree: SEVEN, walk: ['n50', 'n70', 'n60'], notes: ['60 > 50: go right', '60 < 70: go left', 'found 60'], found: ['n60'] }, facts: facts(3, 7, 'It’s binary search, with the halving built into the tree’s shape.'),
      },
      {
        label: 'Not there', chip: 'Operation',
        body: ['Search for 45. Left at 50, right at 30, right at 40, and no node is there.', 'That empty spot is the one place 45 could have been, so it isn’t in the tree. Nowhere else needs checking.'],
        lines: [2, 4, 5], state: { tree: SEVEN, walk: ['n50', 'n30', 'n40'], notes: ['45 < 50: go left', '45 > 30: go right', '45 > 40: go right', 'nothing here'], ghost: 'LRR' }, facts: facts(3, 7),
      },
      {
        label: 'Insert', chip: 'Operation',
        body: ['Inserting is a search followed by filling the gap. The search for 45 finished at an empty spot under 40, and that’s exactly where 45 goes.', 'New nodes always join as leaves. Nothing else needs to move.'],
        lines: [8, 9, 10], state: { tree: EIGHT, walk: ['n50', 'n30', 'n40'], notes: ['45 < 50', '45 > 30', '45 > 40'], lit: ['n45'] }, facts: facts(3, 8),
      },
      {
        label: 'In order is sorted', chip: 'Property',
        body: ['Walk the tree in-order: left subtree, node, right subtree. Since smaller values are always to the left, they come out smallest first.', 'A binary search tree is a sorted collection that’s also quick to search and to add to.'],
        state: { tree: EIGHT, tour: 'in' }, facts: facts('–', 8, '20 30 40 45 50 60 70 80'),
      },
      {
        label: 'Shape matters', chip: 'Watch out',
        body: ['Now build a tree by inserting 10, 20, 30 and 40 in that order. Each is larger than all before it, so each lands to the right of the last.', 'It follows the rule and it’s useless: a linked list with spare pointers. Searching it costs O(n).'],
        note: { label: 'Coming up', icon: 'bulb', text: 'Keeping a tree short whatever order values arrive in is the job of balanced trees.' },
        state: { tree: { k10: '', k20: 'R', k30: 'RR', k40: 'RRR' }, levels: true }, facts: facts(4, 4, 'Finding 40 checks every node.'),
      },
    ],
  };
})();
