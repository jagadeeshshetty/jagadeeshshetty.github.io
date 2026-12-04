(function () {
  const NUMS = [5, 2, 8, 3, 7, 1, 6, 4];
  const VALUES = Object.fromEntries(NUMS.map((v) => ['v' + v, v]));
  const row = (...vs) => vs.map((v) => (v ? 'v' + v : null));
  const out = (n) => Array.from({ length: n }, (_, i) => ['v' + (i + 1)]);
  const HALVES = [[0, 3], [4, 7]];
  const facts = (moved, note) => ({
    rows: [
      { k: 'Moved to the output', small: 'of 8', v: moved, meter: moved / 8, active: true },
      { k: 'Levels of halving', small: '8 → 4 → 2 → 1', v: 3 },
      { k: 'Moves per level', v: 8 },
    ],
    note,
  });

  Lessons['merge-sort'] = {
    scene: (grid, svg) => Iso.SortRow(grid, svg, { values: VALUES, cells: 8, behind: { cells: 8 } }),
    side: { kind: 'facts', title: 'The work' },
    code: `
merge_sort(a):
    if a has fewer than two items: return a
    left ← merge_sort(the first half)
    right ← merge_sort(the second half)
    return merge(left, right)

merge(left, right):
    while both still have items:
        move the smaller of their front items to the output
    move whatever remains to the output
`,
    steps: [
      {
        label: 'Divide and conquer', chip: 'Idea',
        body: ['The simple sorts need about n² steps. <strong>Merge sort</strong> does far better by borrowing an idea from recursion: one big sorting job is really two smaller sorting jobs.', 'Sort the left half. Sort the right half. Then combine two sorted halves into one, which turns out to be the easy part.'],
        state: { key: 'm1', row: row(...NUMS) }, facts: facts(0),
      },
      {
        label: 'Cut it in half', chip: 'Divide',
        body: ['Split the row down the middle. Nothing gets compared and nothing moves: the split is just two ranges of indexes.', 'Each half is a smaller version of the original problem.'],
        lines: [3, 4], state: { key: 'm2', row: row(...NUMS), bands: HALVES }, facts: facts(0),
      },
      {
        label: 'Sort each half the same way', chip: 'Recurse',
        body: ['Merge sort sorts each half by calling itself: split again and again until every piece is a single item. One item is already sorted, so that’s the base case.', 'Take the recursion on trust for now. What comes back is two sorted halves: 2 3 5 8 and 1 4 6 7.'],
        lines: [2, 3, 4], state: { key: 'm3', row: row(2, 3, 5, 8, 1, 4, 6, 7), bands: HALVES }, facts: facts(0, 'Each half is in order, but the whole row isn’t.'),
      },
      {
        label: 'Merge: compare the fronts', chip: 'Merge',
        body: ['Now the real work. The smallest item overall has to sit at the front of one half or the other, so compare only those two: 1 beats 2. Move it to the output.', 'Again: 2 against 4. Every move costs one comparison.'],
        lines: [8, 9],
        state: { key: 'm4', after: 'm3', row: row(0, 3, 5, 8, 0, 4, 6, 7), piles: out(2), script: [{ look: ['v2', 'v1'], note: '1 < 2' }, { hop: 'v1' }, { look: ['v2', 'v4'], note: '2 < 4' }, { hop: 'v2' }], bands: HALVES },
        facts: facts(2),
      },
      {
        label: 'Always take the smaller', chip: 'Merge',
        body: ['3, then 4, then 5, 6 and 7. Each time only the two front items are compared, since both halves are already in order.', 'Now the second half is empty.'],
        lines: [8, 9],
        state: { key: 'm5', after: 'm4', row: row(0, 0, 0, 8, 0, 0, 0, 0), piles: out(7), script: [{ hop: 'v3' }, { hop: 'v4' }, { hop: 'v5' }, { hop: 'v6' }, { hop: 'v7' }], bands: HALVES },
        facts: facts(7),
      },
      {
        label: 'n log n', chip: 'Result',
        body: ['Once one half is empty, whatever remains in the other goes straight across. Eight items, merged in eight moves.', 'Each level of splitting needs one such pass over all n items, and halving 8 down to 1 takes 3 levels, which is log₂ n. So the whole sort costs n × log n, whatever the input.'],
        note: { label: 'Cost', icon: 'bolt', text: 'Always O(n log n). The price is the second row: O(n) extra space.' },
        lines: [10],
        state: { key: 'm6', after: 'm5', row: row(0, 0, 0, 0, 0, 0, 0, 0), piles: out(8), script: [{ hop: 'v8' }], found: NUMS.map((v) => 'v' + v) },
        facts: facts(8, 'A million items need 20 levels, not a million passes.'),
      },
    ],
  };
})();
