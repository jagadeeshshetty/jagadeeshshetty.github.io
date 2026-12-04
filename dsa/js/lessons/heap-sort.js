(function () {
  const PATHS = ['', 'L', 'R', 'LL', 'LR', 'RL'];
  const LABELS = Object.fromEntries([3, 4, 5, 7, 8, 9].map((v) => ['n' + v, String(v)]));
  const heap = (...vs) => Object.fromEntries(vs.map((v, i) => ['n' + v, PATHS[i]]));
  const facts = (arr, sorted, note) => ({ rows: [{ k: 'The array', chips: arr.map((text, i) => ({ text, tone: i >= arr.length - sorted ? 'best' : '' })), active: true }, { k: 'Still a heap', v: arr.length - sorted }, { k: 'Sorted', v: sorted }], note });

  Lessons['heap-sort'] = {
    scene: (grid, svg) => Iso.Tree(grid, svg, { labels: LABELS, spread: [192.5, 96.25] }),
    side: { kind: 'facts', title: 'In the array' },
    code: `
heap_sort(a):
    arrange a into a max-heap
    for end from the last cell down to the second:
        swap a[0] with a[end]   // the largest moves to the end
        sift a[0] down, ignoring cells from end on
`,
    steps: [
      {
        label: 'A heap knows its largest', chip: 'Idea',
        body: ['This is a <strong>max-heap</strong>: each parent is larger than its children, so the largest value is at the root.', 'Sorting with it is easy to describe: take the largest, then the largest of what’s left, and so on. The clever bit is where the taken values go.'],
        lines: [2], state: { tree: heap(9, 7, 8, 3, 5, 4), found: ['n9'], say: { at: 'n9', text: 'the largest' } }, facts: facts([9, 7, 8, 3, 5, 4], 0),
      },
      {
        label: 'Swap it to the end', chip: 'Step',
        body: ['Swap the root with the heap’s last item. 9 now sits in the array’s last cell, exactly where the largest value belongs.', 'Fence that cell off. The heap is one smaller, and its root is out of place.'],
        lines: [4], state: { tree: heap(4, 7, 8, 3, 5, 9), dim: ['n9'], lit: ['n4'], say: { at: 'n9', text: 'in its final place' } }, facts: facts([4, 7, 8, 3, 5, 9], 1),
      },
      {
        label: 'Fix the heap', chip: 'Step',
        body: ['Sift the new root down, as when removing from any heap: 4 swaps with its larger child, 8. The fenced cell is ignored.', 'The largest of what remains is on top again.'],
        lines: [5], state: { tree: heap(8, 7, 4, 3, 5, 9), dim: ['n9'], found: ['n8'] }, facts: facts([8, 7, 4, 3, 5, 9], 1),
      },
      {
        label: 'Once more', chip: 'Step',
        body: ['Swap 8 to the end of the heap, next to 9, and fence it off. Sift 5 down past 7.', 'The sorted part grows from the back of the array while the heap shrinks from the front.'],
        lines: [3, 4, 5], state: { tree: heap(7, 5, 4, 3, 8, 9), dim: ['n8', 'n9'], found: ['n7'] }, facts: facts([7, 5, 4, 3, 8, 9], 2),
      },
      {
        label: 'And again', chip: 'Step',
        body: ['7 goes to the end of the heap and is fenced off. 3, now at the top, sifts down past 5.', 'Half the array is sorted and the heap is down to three.'],
        lines: [3, 4, 5], state: { tree: heap(5, 3, 4, 7, 8, 9), dim: ['n7', 'n8', 'n9'], found: ['n5'] }, facts: facts([5, 3, 4, 7, 8, 9], 3),
      },
      {
        label: 'Until no heap is left', chip: 'Result',
        body: ['Two more rounds and the heap is empty. Read the tree level by level, which is the array’s order: 3, 4, 5, 7, 8, 9.', 'No second array was needed: the heap and the sorted part shared one array the whole time.'],
        note: { label: 'Cost', icon: 'bolt', text: 'Always O(n log n), with O(1) extra memory. Equal items may not keep their original order.' },
        state: { tree: heap(3, 4, 5, 7, 8, 9), found: ['n3', 'n4', 'n5', 'n7', 'n8', 'n9'] }, facts: facts([3, 4, 5, 7, 8, 9], 6),
      },
    ],
  };
})();
