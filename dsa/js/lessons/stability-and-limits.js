(function () {
  const VALUES = { a3: '3a', one: '1', b3: '3b', two: '2' };
  const START = ['a3', 'one', 'b3', 'two'], DONE = ['one', 'two', 'a3', 'b3'];
  const good = (text) => ({ text, tone: 'best' }), meh = (text) => ({ text, tone: 'quiet' });
  const stable = (by, threes, note) => ({
    rows: [
      { k: 'Sorted with', v: by },
      { k: 'The two 3s', v: threes, active: true },
      { k: 'Stable', chips: ['insertion', 'merge', 'counting', 'radix'].map(good) },
      { k: 'Not stable', chips: ['selection', 'quick', 'heap'].map(meh) },
    ],
    note,
  });
  const limit = (note) => ({
    rows: [
      { k: 'Possible orders of 4 cards', v: 24 },
      { k: 'Left after each answer', small: 'at best', chips: [24, 12, 6, 3, 2, 1].map((text) => ({ text })), active: true },
      { k: 'Comparisons needed', small: 'at least', v: 5 },
      { k: 'For n items', v: 'about n log n' },
    ],
    note,
  });

  Lessons['stability-and-limits'] = {
    scene: (grid, svg) => Iso.SortRow(grid, svg, { values: VALUES, cells: 4 }),
    side: { kind: 'facts', title: 'At a glance' },
    steps: [
      {
        label: 'When two keys are equal', chip: 'Problem',
        body: ['Two of these cards carry a 3. They are different cards, 3a and 3b, and 3a came first.', 'A sort only cares about the number. So after sorting, which 3 should be in front? There are two honest answers, and sorts differ in which one they give.'],
        state: { key: 'u1', row: START, lit: ['a3', 'b3'], say: { over: 0, text: '3a came first' } }, facts: stable('–', '3a, then 3b'),
      },
      {
        label: 'A long swap jumps the queue', chip: 'Unstable',
        body: ['Selection sort: find the smallest and swap it to the front. 1 swaps with 3a. Then the next smallest, 2, swaps with 3a again.', 'That second swap carried 3a right over 3b. The row is sorted, but the two 3s have changed places. A sort that can do this is <strong>unstable</strong>.'],
        state: { key: 'u2', after: 'u1', row: ['one', 'two', 'b3', 'a3'], script: [{ look: ['one'], note: 'smallest: 1' }, { swap: ['a3', 'one'] }, { look: ['two'], note: 'next smallest: 2' }, { swap: ['a3', 'two'] }], lit: ['a3', 'b3'], say: { over: 2, text: '3b is in front now' } },
        facts: stable('selection sort', 'swapped'),
      },
      {
        label: 'Why anyone minds', chip: 'Why',
        body: ['Deal the same four again. Suppose the letter is a name and the number a grade, and the list arrives in name order. Sort it by grade with an unstable sort and the names inside each grade come out shuffled.', 'A <strong>stable</strong> sort keeps equal keys in the order they arrived. That is what makes “sort by name, then by grade” work.'],
        state: { key: 'u3', row: START, lit: ['a3', 'b3'] }, facts: stable('–', '3a, then 3b'),
      },
      {
        label: 'Insertion never passes an equal', chip: 'Stable',
        body: ['Insertion sort lifts each card and slides the <em>bigger</em> ones along to make room. 1 goes in front of 3a. 3b is not smaller than 3a, so it stays put.', '2 slides in under both 3s, which each move one place and keep their order. Nothing ever hops over a card equal to it.'],
        state: {
          key: 'u4', after: 'u3', row: DONE,
          script: [{ lift: 'one' }, { shift: 'a3', to: 1 }, { hop: 'one' }, { look: ['b3'], note: '3b: not smaller, stays' }, { lift: 'two' }, { shift: 'b3' }, { shift: 'a3' }, { hop: 'two' }],
          found: ['a3', 'b3'], say: { over: 2, text: 'still 3a, then 3b' },
        },
        facts: stable('insertion sort', '3a, then 3b'),
      },
      {
        label: 'Which sorts are which', chip: 'Summary',
        body: ['Sorts that only move cards past strictly bigger neighbours, or that merge taking from the left side first, are stable: insertion, merge, counting and radix.', 'Sorts that swap across a distance are not: selection, quick sort and heap sort. Any of them can be made stable by sorting on the pair (key, original position), at the cost of extra memory.'],
        state: { key: 'u5', row: DONE, found: DONE }, facts: stable('insertion sort', '3a, then 3b', 'Radix sort depends on it: no pass may undo the one before.'),
      },
      {
        label: 'How fast can sorting be?', chip: 'Limit',
        body: ['A different question about the same cards. A sort that works by comparing learns one thing per comparison: yes or no. Four cards can arrive in 24 different orders, and the sort has to find out which.', 'A yes-or-no answer can at best rule out half of the orders still possible. 24, 12, 6, 3, 2, 1: no method can be sure in fewer than five comparisons.'],
        state: { key: 'u6', row: DONE, say: { over: 1, text: 'one of 24 orders' } }, facts: limit(),
      },
      {
        label: 'n log n is the floor', chip: 'Result',
        body: ['For n items there are n! orders, and halving that down to one takes about n log n answers. So every comparison sort needs that many in its worst case. Merge sort and heap sort already achieve it: they cannot be beaten, only matched.', 'Counting and radix sort go faster only because they never compare. They read the keys directly, which is a different game with its own conditions.'],
        note: { label: 'The limit', icon: 'bolt', text: 'No comparison sort can do better than O(n log n) in the worst case.' },
        state: { key: 'u7', row: DONE, found: DONE }, facts: limit('Proved, not merely observed.'),
      },
    ],
  };
})();
