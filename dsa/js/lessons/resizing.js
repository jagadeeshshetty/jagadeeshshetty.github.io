(function () {
  const _ = null, piles = (m) => Array.from({ length: 8 }, (x, i) => (m[i] ? [m[i]] : []));
  const facts = (used, of, note) => ({ rows: [{ k: 'Buckets used', small: `of ${of}`, v: used, meter: used / of, active: true }, { k: 'Load factor', v: (used / of).toFixed(2) }], note });
  const BIG = piles({ 0: 'cat', 5: 'fox', 2: 'dog' }), BIG4 = piles({ 0: 'cat', 5: 'fox', 2: 'dog', 4: 'bee' });

  Lessons.resizing = {
    scene: (grid, svg) => Iso.SortRow(grid, svg, { values: { cat: 'cat', fox: 'fox', dog: 'dog', bee: 'bee' }, cells: 4, behind: { cells: 8 } }),
    side: { kind: 'facts', title: 'How full it is' },
    code: `
put(key):
    if too many buckets are taken:
        grow()
    store key at bucket[hash(key) mod size]

grow():
    make a table twice as big
    for each key in the old table:
        put it in its bucket in the new one   // usually a different bucket
    discard the old table
`,
    steps: [
      {
        label: 'Filling up', chip: 'Problem',
        body: ['The front table has four buckets holding three keys: cat in 0, fox in 1, dog in 2. It’s three-quarters full.', 'Keys divided by buckets is the table’s <strong>load factor</strong>. The row behind is a table twice as large, unused so far.'],
        state: { key: 'h1', row: ['cat', 'fox', 'dog', _] }, facts: facts(3, 4),
      },
      {
        label: 'More and more collisions', chip: 'Problem',
        body: ['Store bee. Its letters sum to 300, and 300 mod 4 is 0, which cat already holds.', 'With three of the four buckets taken, a new key collides three times in four. Chains grow, probes wander, and lookups are no longer O(1).'],
        lines: [2, 3], state: { key: 'h2', row: ['cat', 'fox', 'dog', _], lit: ['cat'], say: { over: 0, text: 'bee wants bucket 0 as well' } }, facts: facts(3, 4, 'Somewhere past 0.7 it’s time to grow.'),
      },
      {
        label: 'Into a bigger table', chip: 'Rehash',
        body: ['So the table doubles its buckets. The keys can’t simply be copied over, though: a key’s bucket depends on the table’s size, so each one is <strong>rehashed</strong>.', 'cat: 312 mod 8 = 0. fox: 333 mod 8 = 5. dog: 314 mod 8 = 2. fox has moved, from bucket 1 to bucket 5.'],
        lines: [6, 7, 8, 9], state: { key: 'h3', after: 'h2', row: [_, _, _, _], piles: BIG, script: [{ hop: 'cat' }, { hop: 'fox' }, { hop: 'dog' }] }, facts: facts(3, 8),
      },
      {
        label: 'Space again', chip: 'Result',
        body: ['Now bee: 300 mod 8 = 4, and bucket 4 is empty. The collision is gone, because the same keys are now spread across twice the buckets.'],
        lines: [4], state: { key: 'h4', row: [_, _, _, _], piles: BIG4, lit: ['bee'] }, facts: facts(4, 8),
      },
      {
        label: 'Costly, but rare', chip: 'Cost',
        body: ['Growing touches every key, so that single insert costs O(n). But each resize doubles the table, so they happen further and further apart.', 'Shared across all the inserts, the extra work comes to a constant amount each: insertion is O(1) <strong>amortized</strong>, by the same argument as for dynamic arrays.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(1) amortized per insert, with the occasional O(n) pause.' },
        state: { key: 'h5', row: [_, _, _, _], piles: BIG4, found: ['cat', 'fox', 'dog', 'bee'] }, facts: facts(4, 8, 'Half full: plenty of room.'),
      },
    ],
  };
})();
