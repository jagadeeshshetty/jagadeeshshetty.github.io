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
    node ← map[key]          // straight to it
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
        body: ['A cache keeps recent answers to hand so they need not be worked out again. It has limited room, so when it is full something must go. A good rule: throw out whatever was used <strong>least recently</strong>.', 'This list holds three entries in order of use. The head is the newest, the tail the one that has gone longest untouched.'],
        state: list(['c', 'b', 'a']), facts: facts(['A', 'B', 'C'], ['C', 'B', 'A']),
      },
      {
        label: 'Find it at once', chip: 'Get',
        body: ['Ask for A. Walking the list to find it would be O(n). So beside the list there is a <strong>hash map</strong> from each key to its node, and the map goes straight there.'],
        lines: [2], state: list(['c', 'b', 'a'], { walk: ['a'] }), facts: facts(['A', 'B', 'C'], ['C', 'B', 'A'], 'The map points at A’s node.'),
      },
      {
        label: 'Unhook it', chip: 'Get',
        body: ['A has just been used, so it is no longer the oldest. Take it out of its place: because the list is doubly linked, that is two pointer changes, with no searching.'],
        lines: [3], state: { row: ['c', 'b'], off: { a: 275 }, next: { c: 'b', b: null, a: null }, back: { c: null, b: 'c', a: 'b' }, head: 'c', tail: 'b', fresh: ['b'] }, facts: facts(['A', 'B', 'C'], ['C', 'B']),
      },
      {
        label: 'To the front', chip: 'Get',
        body: ['Put it back at the head. The list is in order of use again, and B is now the one at risk.'],
        lines: [3, 4], state: list(['a', 'c', 'b'], { fresh: ['a'], freshBack: ['c'] }), facts: facts(['A', 'B', 'C'], ['A', 'C', 'B']),
      },
      {
        label: 'Full: evict the oldest', chip: 'Put',
        body: ['Now store D. There is no room, so the least recently used entry goes: whatever is at the tail. That is B. Its key is removed from the map too.'],
        lines: [7, 8], state: { row: ['a', 'c'], off: { b: 275 }, next: { a: 'c', c: null, b: null }, back: { a: null, c: 'a', b: 'c' }, head: 'a', tail: 'c', dead: ['b'], fresh: ['c'] }, facts: facts(['A', 'C'], ['A', 'C'], 'B has been evicted.'),
      },
      {
        label: 'Two structures, one job', chip: 'Result',
        body: ['D goes in at the head. Neither structure could do this alone: the map finds an entry instantly but has no order, and the list keeps the order but cannot find anything quickly.', 'Together, every operation is a lookup and a few pointer changes.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(1) for get and for put, however big the cache is.' },
        lines: [9, 10], state: list(['d', 'a', 'c'], { fresh: ['d'], freshBack: ['a'] }), facts: facts(['A', 'C', 'D'], ['D', 'A', 'C']),
      },
    ],
  };
})();
