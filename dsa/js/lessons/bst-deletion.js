(function () {
  const LABELS = Object.fromEntries([20, 30, 40, 50, 60, 65, 70, 80].map((v) => ['n' + v, String(v)]));
  const FULL = { n50: '', n30: 'L', n70: 'R', n20: 'LL', n40: 'LR', n60: 'RL', n80: 'RR', n65: 'RLR' };
  const NO20 = { n50: '', n30: 'L', n70: 'R', n40: 'LR', n60: 'RL', n80: 'RR', n65: 'RLR' };
  const NO60 = { n50: '', n30: 'L', n70: 'R', n40: 'LR', n65: 'RL', n80: 'RR' };
  const NO50 = { n65: '', n30: 'L', n70: 'R', n40: 'LR', n80: 'RR' };
  const facts = (nodes, kind, note) => ({ rows: [{ k: 'Nodes', v: nodes }, { k: 'This case', v: kind, active: true }], note });

  Lessons['bst-deletion'] = {
    scene: (grid, svg) => Iso.Tree(grid, svg, { labels: LABELS, spread: [220, 110, 68.75] }),
    side: { kind: 'facts', title: 'Taking a node out' },
    code: `
delete(node):
    if it has no children:
        detach it
    else if it has one child:
        move that child into its place
    else:
        next ← the smallest node in its right subtree
        copy next's value into node
        delete next   // it has one child at most
`,
    steps: [
      {
        label: 'Three cases', chip: 'Problem',
        body: ['Removing a value from a binary search tree is trickier than adding one, because the gap must be filled without upsetting the order.', 'The method depends on how many children the node has: zero, one or two.'],
        state: { tree: FULL }, facts: facts(8, '–'),
      },
      {
        label: 'No children', chip: 'Case one',
        body: ['20 is a leaf. Nothing hangs beneath it, so nothing can be upset: detach it from its parent and it’s gone.'],
        lines: [2, 3], state: { tree: NO20, say: { at: 'n30', text: '20 detached' } }, facts: facts(7, 'a leaf'),
      },
      {
        label: 'One child', chip: 'Case two',
        body: ['60 has just one child, 65. Everything below 60 already belongs on this side of 70, so the child can move straight up into 60’s spot.'],
        lines: [4, 5], state: { tree: NO60, lit: ['n65'], say: { at: 'n65', text: 'replaces 60' } }, facts: facts(6, 'one child'),
      },
      {
        label: 'Two children: a stand-in', chip: 'Case three',
        body: ['Now remove 50, the root. It has two subtrees and just one spot to hang them from.', 'So keep the node and replace its <em>value</em> with the next one up in order: step right once, then left as far as you can. That gives 65, larger than everything on the left and smaller than the rest on the right.'],
        lines: [7], state: { tree: NO60, lit: ['n50'], walk: ['n70', 'n65'], notes: ['right once', 'then left to the end'], found: ['n65'] }, facts: facts(6, 'two children'),
      },
      {
        label: 'Move it in', chip: 'Case three',
        body: ['65 takes over the root. Removing the stand-in was itself easy: as the leftmost node of its subtree it had no left child, so it fell under one of the first two cases.'],
        lines: [8, 9], state: { tree: NO50, found: ['n65'] }, facts: facts(5, 'two children'),
      },
      {
        label: 'Order kept', chip: 'Result',
        body: ['Walk what remains in order: 30, 40, 65, 70, 80. Still sorted, so it’s still a search tree.', 'Every case followed at most one path down the tree.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(height), the same as search and insert.' },
        state: { tree: NO50, tour: 'in' }, facts: facts(5, '–', 'Three gone, order intact.'),
      },
    ],
  };
})();
