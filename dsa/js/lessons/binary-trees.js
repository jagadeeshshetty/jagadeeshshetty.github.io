(function () {
  const PATHS = ['', 'L', 'R', 'LL', 'LR', 'RL', 'RR', 'LLL', 'LLR', 'LRL', 'LRR', 'RLL', 'RLR', 'RRL', 'RRR'];
  const id = (i) => String.fromCharCode(97 + i);
  const LABELS = Object.fromEntries(PATHS.map((p, i) => [id(i), id(i).toUpperCase()]));
  const first = (n) => Object.fromEntries(PATHS.slice(0, n).map((p, i) => [id(i), p]));
  const NARROW = [192.5, 96.25], WIDE = [220, 110, 68.75];
  const facts = (nodes, leaves, height, note) => ({ rows: [{ k: 'Nodes', v: nodes }, { k: 'Leaves', small: 'no children', v: leaves }, { k: 'Height', small: 'longest path down', v: height }], note });

  Lessons['binary-trees'] = {
    scene: (grid, svg) => Iso.Tree(grid, svg, { labels: LABELS, spread: NARROW, room: WIDE }),
    side: { kind: 'facts', title: 'This tree' },
    code: `
node:
    value
    left    // another node, or nothing
    right   // another node, or nothing

tree:
    root    // the only node without a parent
`,
    steps: [
      {
        label: 'One node, two children', chip: 'Concept',
        body: ['A linked-list node points at one other node. Give a node <strong>two</strong> pointers, <em>left</em> and <em>right</em>, and the list becomes a tree.', 'A is the <strong>root</strong>: the one node nothing points at. B and C are its <strong>children</strong>, and A is their <strong>parent</strong>.'],
        note: { label: 'Picture it', icon: 'bulb', text: 'A family tree drawn with the oldest ancestor at the top.' },
        lines: [1, 2, 3, 4], state: { tree: first(3), say: { at: 'a', text: 'the root' } }, facts: facts(3, 2, 1),
      },
      {
        label: 'It keeps branching', chip: 'Concept',
        body: ['Each child can have two children of its own, and so on down.', 'A node with no children is a <strong>leaf</strong>. D, E, F and G are the leaves here: every way down from the root ends at one.'],
        state: { tree: first(7), lit: ['d', 'e', 'f', 'g'], say: { at: 'd', text: 'a leaf' } }, facts: facts(7, 4, 2),
      },
      {
        label: 'Depth and height', chip: 'Measure',
        body: ['A node’s <strong>depth</strong> is how many branches lie between it and the root. The root is at depth 0, its children at depth 1.', 'The tree’s <strong>height</strong> is the depth of its deepest leaf: here, 2. Most of what a tree costs to use depends on its height.'],
        state: { tree: first(7), levels: true }, facts: facts(7, 4, 2),
      },
      {
        label: 'Trees inside trees', chip: 'Concept',
        body: ['Look only at B and everything below it. That is a tree too, with B as its root: a <strong>subtree</strong>.', 'Every node is the root of its own subtree. This is why so much tree code is recursive: do the job for a node, then for its left subtree, then its right.'],
        state: { tree: first(7), lit: ['b', 'd', 'e'], dim: ['a', 'c', 'f', 'g'], say: { at: 'b', text: 'a subtree' } }, facts: facts(3, 2, 1, 'Counting just the subtree under B.'),
      },
      {
        label: 'How much fits', chip: 'Growth',
        body: ['Every level can hold twice as many nodes as the one above: 1, 2, 4, 8. One more level roughly doubles the whole tree.', 'So a full tree of height 3 holds 15 nodes, and one of height 20 holds over two million. A lot of data is only a few steps from the root.'],
        note: { label: 'Remember', icon: 'bolt', text: 'n nodes can fit in a height of about log₂ n. That is where tree speed comes from.' },
        state: { tree: first(15), spread: WIDE, levels: true }, facts: facts(15, 8, 3),
      },
      {
        label: 'Not always tidy', chip: 'Watch out',
        body: ['Nothing says a binary tree must be full. “Binary” only promises <em>at most</em> two children.', 'This one has five nodes and is as tall as the fifteen-node tree was. Taken to the extreme, with one child everywhere, a tree is just a linked list.'],
        state: { tree: { a: '', b: 'L', c: 'R', g: 'RR', o: 'RRR' }, spread: WIDE, levels: true }, facts: facts(5, 2, 3, 'The same height with a third of the nodes.'),
      },
    ],
  };
})();
