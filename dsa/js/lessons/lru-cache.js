(function () {
  const LABELS = { a: 'A', b: 'B', c: 'C', d: 'D' };
  // A doubly linked row in the given order, head first.
  const list = (row, extra = {}) => ({
    row, head: row[0], tail: row[row.length - 1],
    next: Object.fromEntries(row.map((id, i) => [id, row[i + 1] ?? null])),
    back: Object.fromEntries(row.map((id, i) => [id, row[i - 1] ?? null])),
    ...extra,
  });
  const facts = (keys, recent, note) => ({
    rows: [
      { k: 'In the map', chips: keys.map((text) => ({ text })) },
      { k: 'Recently used', small: 'newest first', chips: recent.map((text, i) => ({ text, tone: i === 0 ? 'best' : '' })), active: true },
      { k: 'Room', v: `${keys.length} of 3` },
    ],
    note,
  });

  Lessons['lru-cache'] = {
    scene: (grid, svg) => Iso.List(grid, svg, LABELS, { double: true }),
    side: { kind: 'facts', title: 'The cache' },
    code: `
get(key):
    node ← map[key]   // straight to it
    unhook node, put it at the front
    return node.value

put(key, value):
    if the cache is full:
        remove the node at the back, and its key from the map
    put a new node at the front
    map[key] ← that node
`,
    steps: [
      {
        label: 'A cache with a limit', chip: 'Problem',
        body: ['A cache keeps recent answers close by so they don’t have to be worked out again. Its space is limited, so once it’s full something has to go. A sensible rule: discard whatever was used <strong>least recently</strong>.', 'This list holds three entries ordered by use. The head is the newest; the tail has gone untouched the longest.'],
        state: list(['c', 'b', 'a']), facts: facts(['A', 'B', 'C'], ['C', 'B', 'A']),
      },
      {
        label: 'Find it instantly', chip: 'Get',
        body: ['Ask for A. Walking the list to find it would be O(n). So next to the list sits a <strong>hash map</strong> from each key to its node, and the map jumps straight there.'],
        lines: [2], state: list(['c', 'b', 'a'], { walk: ['a'] }), facts: facts(['A', 'B', 'C'], ['C', 'B', 'A'], 'The map points to A’s node.'),
      },
      {
        label: 'Unhook it', chip: 'Get',
        body: ['A was just used, so it’s no longer the oldest. Lift it out of its spot: the list is doubly linked, so that takes two pointer changes and no searching.'],
        lines: [3], state: { row: ['c', 'b'], off: { a: 275 }, next: { c: 'b', b: null, a: null }, back: { c: null, b: 'c', a: 'b' }, head: 'c', tail: 'b', fresh: ['b'] }, facts: facts(['A', 'B', 'C'], ['C', 'B']),
      },
      {
        label: 'To the front', chip: 'Get',
        body: ['Put it back at the head. The list is ordered by use again, and B is now the one in danger.'],
        lines: [3, 4], state: list(['a', 'c', 'b'], { fresh: ['a'], freshBack: ['c'] }), facts: facts(['A', 'B', 'C'], ['A', 'C', 'B']),
      },
      {
        label: 'Full: evict the oldest', chip: 'Put',
        body: ['Now store D. There’s no room, so the least recently used entry leaves: whatever sits at the tail. That’s B, and its key comes out of the map as well.'],
        lines: [7, 8], state: { row: ['a', 'c'], off: { b: 275 }, next: { a: 'c', c: null, b: null }, back: { a: null, c: 'a', b: 'c' }, head: 'a', tail: 'c', dead: ['b'], fresh: ['c'] }, facts: facts(['A', 'C'], ['A', 'C'], 'B has been evicted.'),
      },
      {
        label: 'Two structures, one job', chip: 'Result',
        body: ['D goes in at the head. Neither structure could manage this alone: the map finds entries instantly but has no order, and the list keeps the order but can’t find anything quickly.', 'Together, every operation is one lookup plus a few pointer changes.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(1) for both get and put, no matter how big the cache gets.' },
        lines: [9, 10], state: list(['d', 'a', 'c'], { fresh: ['d'], freshBack: ['a'] }), facts: facts(['A', 'C', 'D'], ['D', 'A', 'C']),
      },
    ],
  };
})();
