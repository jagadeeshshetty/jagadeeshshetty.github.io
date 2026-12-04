(function () {
  const TREE = { a: '', b: 'L', c: 'R', d: 'LL', e: 'LR', f: 'RL', g: 'RR' };
  const LABELS = { a: 'A', b: 'B', c: 'C', d: 'D', e: 'E', f: 'F', g: 'G' };
  const ORDERS = [['Pre-order', 'A B D E C F G'], ['In-order', 'D B E A F C G'], ['Post-order', 'D E B F G C A'], ['Level-order', 'A B C D E F G']];
  const facts = (upto, note) => ({ rows: ORDERS.map(([k, v], i) => ({ k, v: i <= upto ? v : '–', active: i === upto })), note });

  Lessons['tree-traversals'] = {
    scene: (grid, svg) => Iso.Tree(grid, svg, { labels: LABELS, spread: [192.5, 96.25] }),
    side: { kind: 'facts', title: 'Visiting orders' },
    code: `
walk(node):
    if node is nothing: return
    visit node        // pre-order visits here
    walk(node.left)
    visit node        // in-order visits here
    walk(node.right)
    visit node        // post-order visits here

level_order(root):
    put root in a queue
    while the queue has nodes:
        take one from the front and visit it
        add its children at the back
`,
    steps: [
      {
        label: 'Visit every node', chip: 'Problem',
        body: ['A list has one obvious order to read it in. A tree does not: at every node there are two ways to go.', 'A <strong>traversal</strong> is a rule for visiting every node exactly once. There are four standard ones, and they differ only in <em>when</em> each node gets its turn.'],
        state: { tree: TREE }, facts: facts(-1, 'Seven nodes, plenty of possible orders.'),
      },
      {
        label: 'Pre-order', chip: 'Depth first',
        body: ['Walk the tree depth first: down the left as far as possible, back up, then down the right.', '<strong>Pre-order</strong> counts a node the moment the walk first reaches it, before either subtree. Parents always come before their children.'],
        note: { label: 'Good for', icon: 'bulb', text: 'Copying a tree, or writing it out: you meet each parent before you need to attach its children.' },
        lines: [3, 4, 6], state: { tree: TREE, tour: 'pre' }, facts: facts(0),
      },
      {
        label: 'In-order', chip: 'Depth first',
        body: ['The walk is exactly the same. Watch the cursor: it takes the same path round the tree.', '<strong>In-order</strong> counts a node on the way back up from its left subtree, before going down the right: left, node, right.'],
        note: { label: 'Good for', icon: 'bulb', text: 'A binary search tree: in-order visits its values from smallest to largest.' },
        lines: [4, 5, 6], state: { tree: TREE, tour: 'in' }, facts: facts(1),
      },
      {
        label: 'Post-order', chip: 'Depth first',
        body: ['Same walk a third time. <strong>Post-order</strong> counts a node only when the walk is leaving it for good, after both subtrees are done.', 'Children always come before their parent, and the root comes last.'],
        note: { label: 'Good for', icon: 'bulb', text: 'Deleting a tree, or adding up sizes: a node is handled once everything under it is finished.' },
        lines: [4, 6, 7], state: { tree: TREE, tour: 'post' }, facts: facts(2),
      },
      {
        label: 'Level-order', chip: 'Breadth first',
        body: ['The fourth order does not follow the branches at all. It reads the tree like a page: top level first, each level left to right.', 'It needs a <strong>queue</strong> to remember whose children are next, where the depth-first walks use the call stack.'],
        note: { label: 'Good for', icon: 'bulb', text: 'Finding the nearest thing to the root: it reaches closer nodes before farther ones.' },
        lines: [9, 10, 11, 12, 13], state: { tree: TREE, tour: 'level' }, facts: facts(3),
      },
    ],
  };
})();
