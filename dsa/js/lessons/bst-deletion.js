(function () {
  const LABELS = Object.fromEntries([20, 30, 40, 50, 60, 65, 70, 80].map((v) => ['n' + v, String(v)]));
  const FULL = { n50: '', n30: 'L', n70: 'R', n20: 'LL', n40: 'LR', n60: 'RL', n80: 'RR', n65: 'RLR' };
  const NO20 = { n50: '', n30: 'L', n70: 'R', n40: 'LR', n60: 'RL', n80: 'RR', n65: 'RLR' };
  const NO60 = { n50: '', n30: 'L', n70: 'R', n40: 'LR', n65: 'RL', n80: 'RR' };
  const NO50 = { n65: '', n30: 'L', n70: 'R', n40: 'LR', n80: 'RR' };
  const facts = (nodes, kind, note) => ({ rows: [{ k: 'Nodes', v: nodes }, { k: 'This case', v: kind, active: true }], note });

  Lessons['bst-deletion'] = {
    scene: (grid, svg) => Iso.Tree(grid, svg, { labels: LABELS, spread: [220, 110, 68.75] }),
    side: { kind: 'facts', title: 'Removing a node' },
    code: `
delete(node):
    if it has no children:
        unhook it
    else if it has one child:
        put that child in its place
    else:
        next ← the smallest node in its right subtree
        copy next's value into the node
        delete next              // which has at most one child
`,
    steps: [
      {
        label: 'Three cases', chip: 'Problem',
        body: ['Taking a value out of a binary search tree is harder than putting one in, because the hole has to be filled without breaking the order.', 'What to do depends on how many children the node has: none, one or two.'],
        state: { tree: FULL }, facts: facts(8, '–'),
      },
      {
        label: 'No children', chip: 'Case one',
        body: ['20 is a leaf. Nothing hangs below it, so nothing can be disturbed: unhook it from its parent and it is gone.'],
        lines: [2, 3], state: { tree: NO20, say: { at: 'n30', text: '20 detached' } }, facts: facts(7, 'a leaf'),
      },
      {
        label: 'One child', chip: 'Case two',
        body: ['60 has a single child, 65. Everything under 60 already belongs on that side of 70, so the child can simply move up into its place.'],
        lines: [4, 5], state: { tree: NO60, lit: ['n65'], say: { at: 'n65', text: 'replaces 60' } }, facts: facts(6, 'one child'),
      },
      {
        label: 'Two children: find a stand-in', chip: 'Case three',
        body: ['Now delete 50, the root. It has two subtrees and only one place for them to hang.', 'So the node is kept and its <em>value</em> replaced, with the next value up in order: go right once, then left as far as possible. That is 65. It is bigger than everything on the left and smaller than everything else on the right.'],
        lines: [7], state: { tree: NO60, lit: ['n50'], walk: ['n70', 'n65'], notes: ['right once', 'then left to the end'], found: ['n65'] }, facts: facts(6, 'two children'),
      },
      {
        label: 'Swap it in', chip: 'Case three',
        body: ['65 takes the root’s place. The stand-in was itself easy to remove: being the leftmost of its subtree, it had no left child, so it was one of the first two cases.'],
        lines: [8, 9], state: { tree: NO50, found: ['n65'] }, facts: facts(5, 'two children'),
      },
      {
        label: 'Still in order', chip: 'Result',
        body: ['Walk what is left in order: 30, 40, 65, 70, 80. Still sorted, so it is still a search tree.', 'Each case walked at most one path down the tree.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(height), like search and insert.' },
        state: { tree: NO50, tour: 'in' }, facts: facts(5, '–', 'Three removed, order intact.'),
      },
    ],
  };
})();
