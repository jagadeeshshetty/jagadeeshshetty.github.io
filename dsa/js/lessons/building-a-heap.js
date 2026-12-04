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
    while a[i] is bigger than a child:
        swap it with its smaller child
`,
    steps: [
      {
        label: 'Any array is a tree', chip: 'Problem',
        body: ['Read level by level, any array is a complete binary tree. This one, 9 7 8 3 5 4, is just not a heap yet: parents are bigger than their children all over the place.', 'It could be fixed by inserting the items one at a time, at O(n log n). There is a faster way.'],
        state: { tree: heap(9, 7, 8, 3, 5, 4) }, facts: facts([9, 7, 8, 3, 5, 4], 0),
      },
      {
        label: 'Start at the last parent', chip: 'Step',
        body: ['The leaves need no work: a node with no children cannot break the rule. So begin with the last node that <em>has</em> a child, 8, and sift it down.', '8 is bigger than its child 4. Swap them.'],
        lines: [2, 3], state: { tree: heap(9, 7, 4, 3, 5, 8), lit: ['n4', 'n8'], say: { at: 'n4', text: '8 > 4: swapped' } }, facts: facts([9, 7, 4, 3, 5, 8], 1),
      },
      {
        label: 'Work backwards', chip: 'Step',
        body: ['The parent before that is 7. Its children are 3 and 5; swap with the smaller, 3.', 'Each small subtree is made into a heap before the node above it is looked at.'],
        lines: [6, 7], state: { tree: heap(9, 3, 4, 7, 5, 8), lit: ['n3', 'n7'], say: { at: 'n3', text: '7 > 3: swapped' } }, facts: facts([9, 3, 4, 7, 5, 8], 2),
      },
      {
        label: 'The root sinks', chip: 'Step',
        body: ['Last, the root. 9 is bigger than both children, 3 and 4. It swaps with the smaller, 3.', 'Both subtrees were already heaps, so this is an ordinary sift-down.'],
        lines: [6, 7], state: { tree: heap(3, 9, 4, 7, 5, 8), lit: ['n9'], found: ['n3'], say: { at: 'n9', text: 'still too big' } }, facts: facts([3, 9, 4, 7, 5, 8], 3),
      },
      {
        label: 'As far as it needs to', chip: 'Step',
        body: ['9 is still bigger than its new children, 7 and 5. Swap with 5, and it reaches the bottom.', 'Every parent is now smaller than its children. It is a heap.'],
        lines: [6, 7], state: { tree: heap(3, 5, 4, 7, 9, 8), found: ['n3'], lit: ['n9'] }, facts: facts([3, 5, 4, 7, 9, 8], 4),
      },
      {
        label: 'Cheaper than it looks', chip: 'Result',
        body: ['Four swaps for six items. The reason it is fast: half the nodes are leaves and do nothing, a quarter can sink at most one level, an eighth at most two.', 'Only the root can travel the whole height. Added up, the work is proportional to n, not n log n.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(n) to build a heap from an array. Heap sort begins with exactly this.' },
        state: { tree: heap(3, 5, 4, 7, 9, 8), found: ['n3'] }, facts: facts([3, 5, 4, 7, 9, 8], 4),
      },
    ],
  };
})();
