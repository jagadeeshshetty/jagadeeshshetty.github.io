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
        label: 'A table filling up', chip: 'Problem',
        body: ['The table in front has four buckets and three keys: cat in 0, fox in 1, dog in 2. It is three-quarters full.', 'How full a table is, keys divided by buckets, is its <strong>load factor</strong>. The row behind is a table twice the size, not yet in use.'],
        state: { key: 'h1', row: ['cat', 'fox', 'dog', _] }, facts: facts(3, 4),
      },
      {
        label: 'Collisions get likelier', chip: 'Problem',
        body: ['Store bee. Its letters add up to 300, and 300 mod 4 is 0: where cat already is.', 'With three of four buckets taken, a new key has a three-in-four chance of colliding. Chains lengthen, probes wander, and lookups stop being O(1).'],
        lines: [2, 3], state: { key: 'h2', row: ['cat', 'fox', 'dog', _], lit: ['cat'], say: { over: 0, text: 'bee wants bucket 0 as well' } }, facts: facts(3, 4, 'Somewhere past 0.7 it’s time to grow.'),
      },
      {
        label: 'Move to a bigger table', chip: 'Rehash',
        body: ['So the table grows: twice the buckets. But the keys cannot just be copied across. A key’s bucket depends on the table size, so every one has to be <strong>rehashed</strong>.', 'cat: 312 mod 8 = 0. fox: 333 mod 8 = 5. dog: 314 mod 8 = 2. fox has moved from bucket 1 to bucket 5.'],
        lines: [6, 7, 8, 9], state: { key: 'h3', after: 'h2', row: [_, _, _, _], piles: BIG, script: [{ hop: 'cat' }, { hop: 'fox' }, { hop: 'dog' }] }, facts: facts(3, 8),
      },
      {
        label: 'Room again', chip: 'Result',
        body: ['Now bee: 300 mod 8 = 4. Bucket 4 is free. The collision has gone, because the same keys are spread over twice as many buckets.'],
        lines: [4], state: { key: 'h4', row: [_, _, _, _], piles: BIG4, lit: ['bee'] }, facts: facts(4, 8),
      },
      {
        label: 'Expensive, but rare', chip: 'Cost',
        body: ['A resize touches every key, so that one insert costs O(n). But the table doubles each time, so resizes come twice as far apart as the table grows.', 'Spread over all the inserts, the extra work averages out to a constant: the insert is O(1) <strong>amortized</strong>. It is the same argument as for a dynamic array.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(1) amortized per insert, with an occasional O(n) pause.' },
        state: { key: 'h5', row: [_, _, _, _], piles: BIG4, found: ['cat', 'fox', 'dog', 'bee'] }, facts: facts(4, 8, 'Half full: plenty of room.'),
      },
    ],
  };
})();
