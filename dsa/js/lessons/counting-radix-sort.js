(function () {
  const VALUES = { ca: 3, cb: 1, cc: 4, cd: 1, ce: 0, cf: 3, r32: 32, r15: 15, r23: 23, r51: 51, r12: 12, r35: 35 };
  const EMPTY = [null, null, null, null, null, null], hops = (...ids) => ids.map((hop) => ({ hop }));
  const facts = (compared, moved, note) => ({ rows: [{ k: 'Comparisons', v: compared, active: true }, { k: 'Moves', v: moved }], note });
  const RADIX = ['r32', 'r15', 'r23', 'r51', 'r12', 'r35'], BY_ONES = ['r51', 'r32', 'r12', 'r23', 'r15', 'r35'], SORTED = ['r12', 'r15', 'r23', 'r32', 'r35', 'r51'];
  const COUNTED = ['ce', 'cb', 'cd', 'ca', 'cf', 'cc'];

  Lessons['counting-radix-sort'] = {
    scene: (grid, svg) => Iso.SortRow(grid, svg, { values: VALUES, cells: 6, behind: { cells: 6, rows: 2 } }),
    side: { kind: 'facts', title: 'The work' },
    code: `
counting_sort(a):
    for each item x in a:
        drop x into bucket x
    read the buckets back in order

radix_sort(a):
    for each digit, from the last to the first:
        drop each item into the bucket for that digit,
        keeping the order they arrive in
    read the buckets back in order
`,
    steps: [
      {
        label: 'Sorting with no comparisons', chip: 'Idea',
        body: ['Every sort so far has worked by comparing two items, and no sort like that can beat n log n. But comparing isn’t the only option.', 'When the items are small whole numbers, a number can serve as an <em>address</em>. Behind the row sits one bucket for each possible value, 0 to 5.'],
        state: { key: 'c1', row: ['ca', 'cb', 'cc', 'cd', 'ce', 'cf'] }, facts: facts(0, 0),
      },
      {
        label: 'Each into its own bucket', chip: 'Counting sort',
        body: ['Take the items in order and drop each one into the bucket with its number. 3 goes to bucket 3, 1 to bucket 1.', 'No item is ever compared with another. Each already knows where it goes.'],
        lines: [2, 3],
        state: { key: 'c2', after: 'c1', row: EMPTY, piles: [['ce'], ['cb', 'cd'], [], ['ca', 'cf'], ['cc'], []], script: hops('ca', 'cb', 'cc', 'cd', 'ce', 'cf') },
        facts: facts(0, 6),
      },
      {
        label: 'Read the buckets back', chip: 'Counting sort',
        body: ['Now empty the buckets left to right. The values come out in order, because the buckets <em>are</em> in order.', 'Two passes, and the work depends on how many items and how many buckets there are, not on n log n.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(n + k) for n items and k possible values. Only worth it when k is small.' },
        lines: [4],
        state: { key: 'c3', after: 'c2', row: COUNTED, script: hops(...COUNTED), found: COUNTED },
        facts: facts(0, 12),
      },
      {
        label: 'Bigger numbers', chip: 'Radix sort',
        body: ['These numbers go as high as 51. A bucket for every possible value would mean dozens of buckets, most of them empty, and millions for bigger numbers.', '<strong>Radix sort</strong> sticks with six buckets and sorts one digit at a time instead.'],
        state: { key: 'c4', row: RADIX }, facts: facts(0, 0),
      },
      {
        label: 'By the last digit', chip: 'Radix sort',
        body: ['First pass: ignore the tens and bucket each number by its <em>last</em> digit. 32 goes to bucket 2, 15 to bucket 5.', 'When two land in the same bucket, whichever arrived first stays in front: 32 ahead of 12.'],
        lines: [7, 8, 9],
        state: { key: 'c5', after: 'c4', row: EMPTY, piles: [[], ['r51'], ['r32', 'r12'], ['r23'], [], ['r15', 'r35']], script: hops(...RADIX) },
        facts: facts(0, 6),
      },
      {
        label: 'Read them back', chip: 'Radix sort',
        body: ['Empty the buckets in order, front of each bucket first. Now the row is sorted by last digit: 1, 2, 2, 3, 5, 5.', 'It doesn’t look sorted yet. One more pass.'],
        lines: [10],
        state: { key: 'c6', after: 'c5', row: BY_ONES, script: hops(...BY_ONES) },
        facts: facts(0, 12),
      },
      {
        label: 'Then by the first digit', chip: 'Radix sort',
        body: ['Second pass: bucket by the tens digit. 12 and 15 both go to bucket 1, and 12 gets there first because the previous pass put it first.', 'That’s the trick. Keeping arrival order means the earlier pass’s work isn’t thrown away.'],
        note: { label: 'The name for it', text: 'A sort that keeps equal items in their original order is called stable. Radix sort relies on it.' },
        lines: [7, 8, 9],
        state: { key: 'c7', after: 'c6', row: EMPTY, piles: [[], ['r12', 'r15'], ['r23'], ['r32', 'r35'], [], ['r51']], script: hops(...BY_ONES) },
        facts: facts(0, 18),
      },
      {
        label: 'Sorted, a digit at a time', chip: 'Result',
        body: ['Read the buckets back once more: 12, 15, 23, 32, 35, 51. Sorted, without a single comparison between two numbers.', 'Each pass is a counting sort on one digit, so the total is the number of digits times the size of the input.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(d × (n + k)) for d digits. Great for fixed-size keys like integers, dates and postcodes.' },
        lines: [10],
        state: { key: 'c8', after: 'c7', row: SORTED, script: hops(...SORTED), found: SORTED },
        facts: facts(0, 24, 'Two digits, so two passes.'),
      },
    ],
  };
})();
