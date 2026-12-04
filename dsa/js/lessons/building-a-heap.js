(function () {
  const PATHS = ['', 'L', 'R', 'LL', 'LR', 'RL'];
  const LABELS = Object.fromEntries([3, 4, 5, 7, 8, 9].map((v) => ['n' + v, String(v)]));
  const heap = (...vs) => Object.fromEntries(vs.map((v, i) => ['n' + v, PATHS[i]]));
  const facts = (arr, swaps, note) => ({ rows: [{ k: 'The array', chips: arr.map((text, i) => ({ text, tone: i === 0 ? 'best' : '' })), active: true }, { k: 'Swaps so far', v: swaps }], note });

  Lessons['building-a-heap'] = {
    scene: (grid, svg) => Iso.Tree(grid, svg, { labels: LABELS, spread: [192.5, 96.25], headroom: 112 }),
    side: { kind: 'facts', title: 'The array' },
    code: `
build_heap(a):
    for i from the last parent back to the root:
        sift a[i] down

sift_down(i):
    while a[i] is larger than a child:
        swap it with its smaller child
`,
    steps: [
      {
        label: 'Every array is a tree', chip: 'Problem',
        body: ['Read level by level, any array forms a complete binary tree. This one, 9 7 8 3 5 4, just isn’t a heap yet: parents are larger than their children all over.', 'Inserting the items one at a time would fix it in O(n log n). There’s a quicker way.'],
        state: { tree: heap(9, 7, 8, 3, 5, 4) }, facts: facts([9, 7, 8, 3, 5, 4], 0),
      },
      {
        label: 'Begin at the last parent', chip: 'Step',
        body: ['Leaves need nothing: a node without children can’t break the rule. So start with the last node that <em>has</em> a child, 8, and sift it down.', '8 is larger than its child 4. Swap them.'],
        lines: [2, 3], state: { tree: heap(9, 7, 4, 3, 5, 8), lit: ['n4', 'n8'], say: { at: 'n4', text: '8 > 4: swapped' } }, facts: facts([9, 7, 4, 3, 5, 8], 1),
      },
      {
        label: 'Go backwards', chip: 'Step',
        body: ['The parent before it is 7, with children 3 and 5; swap with the smaller one, 3.', 'Each little subtree becomes a heap before the node above it is considered.'],
        lines: [6, 7], state: { tree: heap(9, 3, 4, 7, 5, 8), lit: ['n3', 'n7'], say: { at: 'n3', text: '7 > 3: swapped' } }, facts: facts([9, 3, 4, 7, 5, 8], 2),
      },
      {
        label: 'The root sinks', chip: 'Step',
        body: ['Finally the root. 9 is larger than both children, 3 and 4, so it swaps with the smaller, 3.', 'Both subtrees are heaps already, so this is a normal sift-down.'],
        lines: [6, 7], state: { tree: heap(3, 9, 4, 7, 5, 8), lit: ['n9'], found: ['n3'], say: { at: 'n9', text: 'still too big' } }, facts: facts([3, 9, 4, 7, 5, 8], 3),
      },
      {
        label: 'As far as needed', chip: 'Step',
        body: ['9 is still larger than its new children, 7 and 5. Swap with 5 and it reaches the bottom.', 'Every parent is now smaller than its children: it’s a heap.'],
        lines: [6, 7], state: { tree: heap(3, 5, 4, 7, 9, 8), found: ['n3'], lit: ['n9'] }, facts: facts([3, 5, 4, 7, 9, 8], 4),
      },
      {
        label: 'Cheaper than it seems', chip: 'Result',
        body: ['Four swaps for six items. Why it’s fast: half the nodes are leaves and do nothing, a quarter can sink one level at most, an eighth two at most.', 'Only the root can travel the full height. Summed up, the work grows with n, not n log n.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(n) to turn an array into a heap. Heap sort starts with exactly this.' },
        state: { tree: heap(3, 5, 4, 7, 9, 8), found: ['n3'] }, facts: facts([3, 5, 4, 7, 9, 8], 4),
      },
    ],
  };
})();
