(function () {
  const PATHS = ['', 'L', 'R', 'LL', 'LR', 'RL', 'RR'];
  const LABELS = Object.fromEntries([3, 4, 5, 7, 8, 9, 12].map((v) => ['n' + v, String(v)]));
  const heap = (...vs) => Object.fromEntries(vs.map((v, i) => ['n' + v, PATHS[i]]));
  const facts = (arr, note) => ({ rows: [{ k: 'As an array', chips: arr.map((text, i) => ({ text, tone: i === 0 ? 'best' : '' })) }, { k: 'Smallest', v: arr[0], active: true }, { k: 'Items', v: arr.length }], note });

  Lessons['binary-heaps'] = {
    scene: (grid, svg) => Iso.Tree(grid, svg, { labels: LABELS, spread: [192.5, 96.25] }),
    side: { kind: 'facts', title: 'The heap' },
    code: `
insert(x):
    place x in the next free spot
    while x is smaller than its parent:
        swap them   // sift up

take_smallest():
    hold on to the root to return it
    move the last item up to the root
    while it is larger than a child:
        swap it with its smaller child   // sift down
    return what was held
`,
    steps: [
      {
        label: 'Smallest at the top', chip: 'Concept',
        body: ['A <strong>heap</strong> is a binary tree with a single rule: each node is smaller than its children. That puts the smallest value of all at the root.', 'Nothing more is promised. 9 sits on the left and 8 on the right: a heap isn’t sorted and isn’t a search tree. It has just enough order to find the minimum immediately.'],
        note: { label: 'Two flavours', icon: 'bulb', text: 'This is a min-heap. Flip the rule, parents larger than children, and you have a max-heap.' },
        state: { tree: heap(3, 5, 8, 9, 7, 12), found: ['n3'], say: { at: 'n3', text: 'the smallest' } }, facts: facts([3, 5, 8, 9, 7, 12]),
      },
      {
        label: 'Secretly an array', chip: 'Storage',
        body: ['A heap always fills level by level, left to right, with no gaps. Number the nodes in that order and the tree fits in an ordinary array, with no pointers whatsoever.', 'The node at index i has children at 2i + 1 and 2i + 2, and its parent at (i − 1) ÷ 2 rounded down. Index 1 holds 5; its children sit at 3 and 4: 9 and 7.'],
        state: { tree: heap(3, 5, 8, 9, 7, 12), marks: { n3: '0', n5: '1', n8: '2', n9: '3', n7: '4', n12: '5' } }, facts: facts([3, 5, 8, 9, 7, 12], 'Read the tree one level at a time.'),
      },
      {
        label: 'Add at the end', chip: 'Insert',
        body: ['To add 4, drop it into the next free spot: the end of the array, the next gap on the bottom row.', 'The shape is fine, but the rule isn’t: 4 is smaller than its parent, 8.'],
        lines: [1, 2], state: { tree: heap(3, 5, 8, 9, 7, 12, 4), lit: ['n4', 'n8'], say: { at: 'n4', text: '4 < 8: wrong way round' } }, facts: facts([3, 5, 8, 9, 7, 12, 4]),
      },
      {
        label: 'Sift up', chip: 'Insert',
        body: ['Swap 4 with its parent, then compare again a level higher: 4 is larger than 3, so it stops.', 'A new item only climbs its own path towards the root. The rest of the heap is left alone.'],
        note: { label: 'Cost', icon: 'bolt', text: 'No more than one swap per level: O(log n).' },
        lines: [3, 4], state: { tree: heap(3, 5, 4, 9, 7, 12, 8), lit: ['n4'], say: { at: 'n4', text: '4 > 3: stop' } }, facts: facts([3, 5, 4, 9, 7, 12, 8]),
      },
      {
        label: 'Remove the smallest', chip: 'Remove',
        body: ['The smallest is the root, so taking it is simple. But it leaves a gap at the top.', 'Fill it with the last item, 8. The shape stays complete, but the rule breaks again: 8 is larger than both children.'],
        lines: [7, 8], state: { tree: heap(8, 5, 4, 9, 7, 12), lit: ['n8', 'n5', 'n4'], say: { at: 'n8', text: 'too big to be on top' } }, facts: facts([8, 5, 4, 9, 7, 12], 'Returned: 3.'),
      },
      {
        label: 'Sift down', chip: 'Remove',
        body: ['Swap 8 with its <em>smaller</em> child, 4, so the new parent is smaller than both. Look again: 8 is smaller than 12, so it stops.', 'The next smallest value now sits on top, ready to be taken.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(log n) to insert or remove; O(1) to peek at the smallest.' },
        lines: [9, 10], state: { tree: heap(4, 5, 8, 9, 7, 12), found: ['n4'], lit: ['n8'], say: { at: 'n8', text: '8 < 12: stop' } }, facts: facts([4, 5, 8, 9, 7, 12]),
      },
    ],
  };
})();
