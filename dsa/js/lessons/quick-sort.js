(function () {
  const NUMS = [5, 2, 8, 3, 7, 1, 6, 4];
  const VALUES = Object.fromEntries(NUMS.map((v) => ['v' + v, v]));
  const row = (...vs) => vs.map((v) => 'v' + v), DONE = row(1, 2, 3, 4, 5, 6, 7, 8);
  const chips = (list, none) => (list.length ? list.map((text) => ({ text })) : [{ text: none, tone: 'quiet' }]);
  const facts = (small, big, note) => ({
    rows: [{ k: 'Pivot', v: 4, active: true }, { k: 'Smaller, to its left', chips: chips(small, 'none yet') }, { k: 'Bigger, to its right', chips: chips(big, 'none yet') }],
    note,
  });

  Lessons['quick-sort'] = {
    scene: (grid, svg) => Iso.SortRow(grid, svg, { values: VALUES, cells: 8, markers: ['i', 'j'] }),
    side: { kind: 'facts', title: 'Around the pivot' },
    code: `
quick_sort(a):
    if a has fewer than two items: return
    p ← partition(a)
    quick_sort(everything before p)
    quick_sort(everything after p)

partition(a):
    pivot ← the last item
    i ← the first cell
    for each item before the pivot, at j:
        if it's smaller than the pivot:
            swap it into cell i, then move i on
    swap the pivot into cell i
    return i
`,
    steps: [
      {
        label: 'Choose a pivot', chip: 'Idea',
        body: ['Merge sort splits without looking and does its work while combining. <strong>Quick sort</strong> does the work up front: it splits <em>by value</em>, so nothing needs combining afterwards.', 'Pick one item as the <strong>pivot</strong>, here the last one, 4. The goal is to get every smaller item to its left and every bigger item to its right.'],
        lines: [8], state: { key: 'q1', row: row(...NUMS), found: ['v4'], say: { over: 7, text: 'the pivot' } }, facts: facts([], []),
      },
      {
        label: 'Small items go left', chip: 'Partition',
        body: ['Walk along with j. Cell i marks where the next small item belongs. 5 is bigger than the pivot, so leave it. 2 is smaller, so swap it into cell i and move i on.'],
        lines: [9, 10, 11, 12],
        state: {
          key: 'q2', after: 'q1', row: row(2, 5, 8, 3, 7, 1, 6, 4),
          script: [{ look: ['v5'], mark: { i: 0, j: 0 }, note: '5 > 4: leave it' }, { look: ['v2'], mark: { j: 1 }, note: '2 < 4: goes left' }, { swap: ['v5', 'v2'] }],
          marks: { i: 1, j: 1 }, found: ['v4'], lit: ['v2'],
        },
        facts: facts([2], [5]),
      },
      {
        label: 'Keep walking', chip: 'Partition',
        body: ['8 stays. 3 is small, so swap it into cell i. 7 stays. 1 is small: swap. 6 stays.', 'Now everything before i is smaller than the pivot, and everything from i up to the pivot is bigger. Neither group is sorted, and that’s fine.'],
        lines: [10, 11, 12],
        state: {
          key: 'q3', after: 'q2', row: row(2, 3, 1, 5, 7, 8, 6, 4),
          script: [{ look: ['v8'], mark: { j: 2 } }, { look: ['v3'], mark: { j: 3 }, note: '3 < 4' }, { swap: ['v5', 'v3'] }, { look: ['v7'], mark: { i: 2, j: 4 } }, { look: ['v1'], mark: { j: 5 }, note: '1 < 4' }, { swap: ['v8', 'v1'] }, { look: ['v6'], mark: { i: 3, j: 6 } }],
          marks: { i: 3, j: 6 }, found: ['v4'], lit: ['v2', 'v3', 'v1'],
        },
        facts: facts([2, 3, 1], [5, 7, 8, 6]),
      },
      {
        label: 'The pivot settles', chip: 'Partition',
        body: ['Last of all, swap the pivot into cell i, between the two groups.', '4 now sits exactly where it will be in the sorted row: three smaller items before it, four bigger after. It never moves again.'],
        lines: [13, 14],
        state: { key: 'q4', after: 'q3', row: row(2, 3, 1, 4, 7, 8, 6, 5), script: [{ swap: ['v5', 'v4'] }], found: ['v4'], lit: ['v2', 'v3', 'v1'], bands: [[3, 3]], say: { over: 3, text: 'in its final place' } },
        facts: facts([2, 3, 1], [7, 8, 6, 5]),
      },
      {
        label: 'Repeat on each side', chip: 'Recurse',
        body: ['Now sort the left group and the right group the same way: choose a pivot, partition, repeat. Each partition fixes one more item in place and leaves two smaller jobs.', 'Once the pieces are one item long, the whole row is sorted. There’s nothing to merge.'],
        lines: [3, 4, 5], state: { key: 'q5', row: DONE, found: DONE, bands: [[0, 7]] }, facts: facts([1, 2, 3], [5, 6, 7, 8]),
      },
      {
        label: 'Usually fast', chip: 'Cost',
        body: ['If the pivot lands near the middle, the row halves every time: log n levels of n work, like merge sort, but in place and with less copying. In practice it’s often the fastest sort available.', 'If the pivot is always the smallest or biggest, one side is empty and nothing halves. On a row that’s already sorted, “take the last item” does exactly that.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(n log n) on average, O(n²) at worst. A random pivot makes the worst case extremely unlikely.' },
        state: { key: 'q6', row: DONE, found: DONE, bands: [[0, 7]], say: { over: 3, text: 'sorted in place' } }, facts: facts([1, 2, 3], [5, 6, 7, 8], 'No second row was needed.'),
      },
    ],
  };
})();
