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
        label: 'When two keys tie', chip: 'Problem',
        body: ['Two of these cards show a 3. They’re different cards, 3a and 3b, and 3a came first.', 'A sort only looks at the number. So once sorted, which 3 belongs in front? Both answers are reasonable, and different sorts give different ones.'],
        state: { key: 'u1', row: START, lit: ['a3', 'b3'], say: { over: 0, text: '3a came first' } }, facts: stable('–', '3a, then 3b'),
      },
      {
        label: 'A long swap jumps the queue', chip: 'Unstable',
        body: ['Selection sort: find the smallest and swap it to the front. 1 swaps with 3a. Then the next smallest, 2, swaps with 3a again.', 'That second swap carried 3a straight over 3b. The row is sorted, but the two 3s have traded places. A sort that can do this is <strong>unstable</strong>.'],
        state: { key: 'u2', after: 'u1', row: ['one', 'two', 'b3', 'a3'], script: [{ look: ['one'], note: 'smallest: 1' }, { swap: ['a3', 'one'] }, { look: ['two'], note: 'next smallest: 2' }, { swap: ['a3', 'two'] }], lit: ['a3', 'b3'], say: { over: 2, text: '3b is in front now' } },
        facts: stable('selection sort', 'swapped'),
      },
      {
        label: 'Why it matters', chip: 'Why',
        body: ['Deal the same four again. Imagine the letter is a name and the number a grade, and the list arrives sorted by name. Sort it by grade with an unstable sort and the names within each grade come out scrambled.', 'A <strong>stable</strong> sort keeps equal keys in the order they arrived. That’s what makes “sort by name, then by grade” work.'],
        state: { key: 'u3', row: START, lit: ['a3', 'b3'] }, facts: stable('–', '3a, then 3b'),
      },
      {
        label: 'Insertion never passes an equal', chip: 'Stable',
        body: ['Insertion sort lifts each card and slides only the <em>bigger</em> ones along to make space. 1 goes in front of 3a. 3b isn’t smaller than 3a, so it stays where it is.', '2 slips in under both 3s, which each shift one place and keep their order. No card ever jumps over one equal to it.'],
        state: {
          key: 'u4', after: 'u3', row: DONE,
          script: [{ lift: 'one' }, { shift: 'a3', to: 1 }, { hop: 'one' }, { look: ['b3'], note: '3b: not smaller, stays' }, { lift: 'two' }, { shift: 'b3' }, { shift: 'a3' }, { hop: 'two' }],
          found: ['a3', 'b3'], say: { over: 2, text: 'still 3a, then 3b' },
        },
        facts: stable('insertion sort', '3a, then 3b'),
      },
      {
        label: 'Which sorts are which', chip: 'Summary',
        body: ['Sorts that only move cards past strictly bigger neighbours, or that merge by taking from the left side first, are stable: insertion, merge, counting and radix.', 'Sorts that swap across a distance aren’t: selection, quick sort and heap sort. Any of them can be made stable by sorting on the pair (key, original position), at the price of extra memory.'],
        state: { key: 'u5', row: DONE, found: DONE }, facts: stable('insertion sort', '3a, then 3b', 'Radix sort depends on it: no pass may undo the one before.'),
      },
      {
        label: 'How fast can sorting get?', chip: 'Limit',
        body: ['A different question about the same cards. A comparison sort learns one thing per comparison: yes or no. Four cards can arrive in 24 different orders, and the sort must work out which one it has.', 'A yes-or-no answer can at best rule out half the orders still possible. 24, 12, 6, 3, 2, 1: no method can be certain in fewer than five comparisons.'],
        state: { key: 'u6', row: DONE, say: { over: 1, text: 'one of 24 orders' } }, facts: limit(),
      },
      {
        label: 'n log n is the floor', chip: 'Result',
        body: ['n items have n! possible orders, and halving that down to one takes about n log n answers. So every comparison sort needs that many in its worst case. Merge sort and heap sort already reach it: they can be matched, never beaten.', 'Counting and radix sort are faster only because they never compare. They read the keys directly, which is a different game with its own rules.'],
        note: { label: 'The limit', icon: 'bolt', text: 'No comparison sort beats O(n log n) in the worst case.' },
        state: { key: 'u7', row: DONE, found: DONE }, facts: limit('Proved, not merely observed.'),
      },
    ],
  };
})();
