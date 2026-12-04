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
        body: ['A list has one natural reading order. A tree doesn’t: each node offers two ways onward.', 'A <strong>traversal</strong> is a rule that visits every node exactly once. There are four standard ones, and the only difference between them is <em>when</em> a node takes its turn.'],
        state: { tree: TREE }, facts: facts(-1, 'Seven nodes, plenty of possible orders.'),
      },
      {
        label: 'Pre-order', chip: 'Depth first',
        body: ['Walk the tree depth first: down the left side as far as it goes, back up, then down the right.', '<strong>Pre-order</strong> counts a node as soon as the walk first arrives, before either of its subtrees. A parent always comes before its children.'],
        note: { label: 'Useful for', icon: 'bulb', text: 'Copying or saving a tree: each parent exists before its children need attaching.' },
        lines: [3, 4, 6], state: { tree: TREE, tour: 'pre' }, facts: facts(0),
      },
      {
        label: 'In-order', chip: 'Depth first',
        body: ['The walk itself is identical; follow the cursor and it takes the same route around the tree.', '<strong>In-order</strong> counts a node when the walk returns from its left subtree, before heading down the right: left, node, right.'],
        note: { label: 'Useful for', icon: 'bulb', text: 'Binary search trees: an in-order walk meets their values from smallest to largest.' },
        lines: [4, 5, 6], state: { tree: TREE, tour: 'in' }, facts: facts(1),
      },
      {
        label: 'Post-order', chip: 'Depth first',
        body: ['The same walk once more. <strong>Post-order</strong> counts a node only as the walk leaves it for the last time, once both subtrees are finished.', 'Children always come before their parent, so the root is last.'],
        note: { label: 'Useful for', icon: 'bulb', text: 'Deleting a tree or totting up sizes: a node is dealt with after everything beneath it.' },
        lines: [4, 6, 7], state: { tree: TREE, tour: 'post' }, facts: facts(2),
      },
      {
        label: 'Level-order', chip: 'Breadth first',
        body: ['The last order ignores the branches entirely. It reads the tree like a page of text: the top level first, then each level from left to right.', 'It uses a <strong>queue</strong> to remember whose children come next, where the depth-first walks rely on the call stack.'],
        note: { label: 'Useful for', icon: 'bulb', text: 'Finding whatever is closest to the root: nearer nodes are reached before farther ones.' },
        lines: [9, 10, 11, 12, 13], state: { tree: TREE, tour: 'level' }, facts: facts(3),
      },
    ],
  };
})();
