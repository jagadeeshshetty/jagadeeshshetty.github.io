(function () {
  const bits = (...on) => Array.from({ length: 8 }, (x, i) => (on.includes(i) ? 'b' + i : null));
  const facts = (added, asked, answer, note) => ({
    rows: [
      { k: 'Added', chips: added.length ? added.map((text) => ({ text })) : [{ text: 'nothing', tone: 'quiet' }] },
      { k: 'Asked about', v: asked },
      { k: 'Answer', v: answer, active: true },
    ],
    note,
  });

  Lessons['bloom-filters'] = {
    scene: (grid, svg) => Iso.SortRow(grid, svg, { values: { b1: 1, b4: 1, b6: 1 }, cells: 8, markers: ['h1', 'h2'] }),
    side: { kind: 'facts', title: 'The filter' },
    code: `
add(key):
    for each hash function h:
        bits[h(key)] ← 1

might_contain(key):
    for each hash function h:
        if bits[h(key)] = 0: return no   // certain
    return maybe   // probably
`,
    steps: [
      {
        label: 'A set without the keys', chip: 'Concept',
        body: ['A hash set answers “is this in it?” exactly, but it must keep every key. A <strong>Bloom filter</strong> answers the same question in a fraction of the memory by keeping no keys at all, just a row of bits.', 'The cost: it’s sometimes wrong, and only ever in one direction.'],
        state: { key: 'f1', row: bits() }, facts: facts([], '–', '–'),
      },
      {
        label: 'Adding sets bits', chip: 'Add',
        body: ['To add cat, feed it to two different hash functions. They return 1 and 4, so set those two bits to 1.', 'That’s all that’s kept of cat.'],
        lines: [2, 3], state: { key: 'f2', row: bits(1, 4), marks: { h1: 1, h2: 4 }, lit: ['b1', 'b4'], say: { over: 1, text: 'add cat' } }, facts: facts(['cat'], '–', '–'),
      },
      {
        label: 'Bits get shared', chip: 'Add',
        body: ['Add dog: its two hashes are 4 and 6. Bit 4 is already on from cat, and that’s fine. A bit only says that <em>something</em> turned it on.'],
        lines: [2, 3], state: { key: 'f3', row: bits(1, 4, 6), marks: { h1: 4, h2: 6 }, lit: ['b4', 'b6'], say: { over: 6, text: 'add dog' } }, facts: facts(['cat', 'dog'], '–', '–'),
      },
      {
        label: 'A zero is a no', chip: 'Query',
        body: ['Is bee in the set? It hashes to 3 and 6. Bit 3 is 0, and adding bee would have turned it on.', 'So bee is <strong>definitely absent</strong>. A Bloom filter never gives a wrong no.'],
        lines: [6, 7], state: { key: 'f4', row: bits(1, 4, 6), marks: { h1: 3, h2: 6 }, lit: ['b6'], say: { over: 3, text: '0: never added' } }, facts: facts(['cat', 'dog'], 'bee', 'no'),
      },
      {
        label: 'All ones is a maybe', chip: 'Query',
        body: ['Is owl in the set? It hashes to 1 and 6. Both bits are on, so the filter says yes. Yet owl was never added: cat turned on bit 1 and dog turned on bit 6.', 'That’s a <strong>false positive</strong>. A yes only ever means “maybe”.'],
        lines: [8], state: { key: 'f5', row: bits(1, 4, 6), marks: { h1: 1, h2: 6 }, found: ['b1', 'b6'], say: { over: 1, text: 'both on: maybe' } }, facts: facts(['cat', 'dog'], 'owl', 'maybe', 'This time it’s wrong.'),
      },
      {
        label: 'A cheap first check', chip: 'Trade-off',
        body: ['An error that only goes one way is very handy. Put the filter in front of something slow, like a disk read or a network request. A “no” skips the slow step completely; a “maybe” carries on to the real check.', 'More bits and more hash functions make false positives rarer. Keys can’t be removed, because a bit may belong to several of them.'],
        note: { label: 'Where it’s used', icon: 'bulb', text: 'Databases deciding whether a file might hold a key; browsers checking a link against a list of dangerous sites.' },
        state: { key: 'f6', row: bits(1, 4, 6) }, facts: facts(['cat', 'dog'], '–', '–', 'Three bits stand in for two keys of any length.'),
      },
    ],
  };
})();
