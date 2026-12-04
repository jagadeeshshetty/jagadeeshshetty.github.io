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
        label: 'A node with two children', chip: 'Concept',
        body: ['A node in a linked list points to one other node. Give each node <strong>two</strong> pointers, <em>left</em> and <em>right</em>, and the list turns into a tree.', 'A is the <strong>root</strong>, the only node that nothing points to. B and C are its <strong>children</strong>, and A is their <strong>parent</strong>.'],
        note: { label: 'Picture it', icon: 'bulb', text: 'A family tree, drawn with the earliest ancestor at the top.' },
        lines: [1, 2, 3, 4], state: { tree: first(3), say: { at: 'a', text: 'the root' } }, facts: facts(3, 2, 1),
      },
      {
        label: 'Branching on down', chip: 'Concept',
        body: ['Every child may have two children too, and so on downwards.', 'A node without children is a <strong>leaf</strong>. Here the leaves are D, E, F and G: every path down from the root finishes at one.'],
        state: { tree: first(7), lit: ['d', 'e', 'f', 'g'], say: { at: 'd', text: 'a leaf' } }, facts: facts(7, 4, 2),
      },
      {
        label: 'Depth and height', chip: 'Measure',
        body: ['A node’s <strong>depth</strong> counts the branches between it and the root. The root sits at depth 0 and its children at depth 1.', 'The tree’s <strong>height</strong> is the depth of its lowest leaf, 2 here. Most of a tree’s running costs depend on its height.'],
        state: { tree: first(7), levels: true }, facts: facts(7, 4, 2),
      },
      {
        label: 'Trees within trees', chip: 'Concept',
        body: ['Look at B and only what lies under it. That’s a tree as well, rooted at B: a <strong>subtree</strong>.', 'Every node roots a subtree of its own. That’s why tree code is so often recursive: handle a node, then its left subtree, then its right.'],
        state: { tree: first(7), lit: ['b', 'd', 'e'], dim: ['a', 'c', 'f', 'g'], say: { at: 'b', text: 'a subtree' } }, facts: facts(3, 2, 1, 'Counting just the subtree under B.'),
      },
      {
        label: 'How much fits', chip: 'Growth',
        body: ['Each level holds up to twice as many nodes as the level above it: 1, 2, 4, 8. Adding a level about doubles the tree.', 'A full tree of height 3 has 15 nodes; one of height 20 has more than two million. Huge amounts of data sit only a few steps below the root.'],
        note: { label: 'Remember', icon: 'bolt', text: 'n nodes fit within a height of about log₂ n. That’s the source of a tree’s speed.' },
        state: { tree: first(15), spread: WIDE, levels: true }, facts: facts(15, 8, 3),
      },
      {
        label: 'Not always neat', chip: 'Watch out',
        body: ['No rule says a binary tree must be full. “Binary” only means <em>no more than</em> two children.', 'This tree has five nodes yet stands as tall as the fifteen-node one. Push it to the limit, one child at every node, and a tree is nothing but a linked list.'],
        state: { tree: { a: '', b: 'L', c: 'R', g: 'RR', o: 'RRR' }, spread: WIDE, levels: true }, facts: facts(5, 2, 3, 'The same height with a third of the nodes.'),
      },
    ],
  };
})();
