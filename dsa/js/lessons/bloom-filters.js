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
        if bits[h(key)] = 0: return no     // certain
    return maybe                           // probably
`,
    steps: [
      {
        label: 'A set that forgets the keys', chip: 'Concept',
        body: ['A hash set answers “is this in here?” exactly, but it has to store every key. A <strong>Bloom filter</strong> answers the same question in a sliver of the memory, by storing no keys at all: only a row of bits.', 'The price is that it is sometimes wrong, in one direction only.'],
        state: { key: 'f1', row: bits() }, facts: facts([], '–', '–'),
      },
      {
        label: 'Adding sets a few bits', chip: 'Add',
        body: ['To add cat, run it through two different hash functions. They give 1 and 4. Set those two bits to 1.', 'Nothing else about cat is kept.'],
        lines: [2, 3], state: { key: 'f2', row: bits(1, 4), marks: { h1: 1, h2: 4 }, lit: ['b1', 'b4'], say: { over: 1, text: 'add cat' } }, facts: facts(['cat'], '–', '–'),
      },
      {
        label: 'Bits are shared', chip: 'Add',
        body: ['Add dog: its two hashes are 4 and 6. Bit 4 was already set by cat. That is fine: a bit only records that <em>something</em> set it.'],
        lines: [2, 3], state: { key: 'f3', row: bits(1, 4, 6), marks: { h1: 4, h2: 6 }, lit: ['b4', 'b6'], say: { over: 6, text: 'add dog' } }, facts: facts(['cat', 'dog'], '–', '–'),
      },
      {
        label: 'A zero means no', chip: 'Query',
        body: ['Is bee in the set? Its hashes are 3 and 6. Bit 3 is 0. If bee had ever been added, that bit would be 1.', 'So bee is <strong>definitely not</strong> there. A Bloom filter never says no by mistake.'],
        lines: [6, 7], state: { key: 'f4', row: bits(1, 4, 6), marks: { h1: 3, h2: 6 }, lit: ['b6'], say: { over: 3, text: '0: never added' } }, facts: facts(['cat', 'dog'], 'bee', 'no'),
      },
      {
        label: 'All ones means maybe', chip: 'Query',
        body: ['Is owl in the set? Its hashes are 1 and 6. Both bits are 1, so the filter says yes. But owl was never added: cat set bit 1 and dog set bit 6.', 'This is a <strong>false positive</strong>. A yes only ever means “maybe”.'],
        lines: [8], state: { key: 'f5', row: bits(1, 4, 6), marks: { h1: 1, h2: 6 }, found: ['b1', 'b6'], say: { over: 1, text: 'both on: maybe' } }, facts: facts(['cat', 'dog'], 'owl', 'maybe', 'Wrong this time.'),
      },
      {
        label: 'A cheap first check', chip: 'Trade-off',
        body: ['That one-sided error is very useful. Put the filter in front of something slow, such as a disk or a network call. A “no” skips the slow step entirely; a “maybe” goes on to the real check.', 'More bits and more hash functions make false positives rarer. Keys cannot be removed, since a bit may belong to several.'],
        note: { label: 'Where you meet them', icon: 'bulb', text: 'Databases checking whether a file could hold a key; browsers checking a URL against a list of unsafe sites.' },
        state: { key: 'f6', row: bits(1, 4, 6) }, facts: facts(['cat', 'dog'], '–', '–', 'Three bits stand for two keys of any size.'),
      },
    ],
  };
})();
