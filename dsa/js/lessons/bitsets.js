(function () {
  const ORDER = [7, 6, 5, 4, 3, 2, 1, 0];
  const VALUES = Object.fromEntries([...[1, 3, 4, 5, 6].map((k) => ['a' + k, 1]), ...[3, 4, 5].map((k) => ['b' + k, 1])]);
  const A = (...ks) => ORDER.map((k) => (ks.includes(k) ? 'a' + k : null));
  const B = (...ks) => ORDER.map((k) => (ks.includes(k) ? ['b' + k] : []));
  const cell = (k) => 7 - k, ids = (...ks) => ks.map((k) => 'a' + k);
  const chips = (list) => (list.length ? list.map((text) => ({ text })) : [{ text: 'empty', tone: 'quiet' }]);
  const facts = (a, b, op, result, note) => ({
    rows: [{ k: 'A', chips: chips(a) }, { k: 'B', chips: b ? chips(b) : [{ text: 'not yet', tone: 'quiet' }] }, { k: 'Operation', v: op }, { k: 'Result', chips: chips(result), active: true }],
    note,
  });

  Lessons.bitsets = {
    scene: (grid, svg) => Iso.SortRow(grid, svg, { values: VALUES, cells: 8, face: (i) => ORDER[i], behind: { cells: 8, face: (i) => ORDER[i] } }),
    side: { kind: 'facts', title: 'The sets' },
    code: `
contains(set, k):
    return bit k of set is on

add(set, k):
    switch bit k on

intersection(a, b):
    return a AND b

union(a, b):
    return a OR b

difference(a, b):
    return a AND (NOT b)
`,
    steps: [
      {
        label: 'A set in a single number', chip: 'Concept',
        body: ['To store a set of small numbers, give every possible member one bit: on if it is in the set, off if it is not. The cells are numbered 7 down to 0.', 'This row is the set {1, 3, 4}. Is 3 in it? Look at bit 3. No hashing, and no searching.'],
        lines: [1, 2], state: { key: 's1', row: A(1, 3, 4), piles: B(), say: { over: cell(3), text: '3 is in the set' } }, facts: facts([1, 3, 4], null, 'contains 3?', ['yes']),
      },
      {
        label: 'Add, remove, look up', chip: 'Step',
        body: ['These are the mask operations again. Adding 6 means switching bit 6 on. Removing a member switches its bit off. Asking is testing a bit.', 'Each is O(1), and all eight possible members fit in one byte.'],
        lines: [4, 5], state: { key: 's2', row: A(1, 3, 4, 6), piles: B(), lit: ['a6'], say: { over: cell(6), text: 'add 6' } }, facts: facts([1, 3, 4, 6], null, 'add 6', [1, 3, 4, 6]),
      },
      {
        label: 'A second set', chip: 'Setup',
        body: ['Behind is another set, B = {3, 4, 5}. Combining two sets usually means walking through the members of both.', 'Here each set is just a number, and the two rows line up bit for bit.'],
        state: { key: 's3', row: A(1, 3, 4, 6), piles: B(3, 4, 5) }, facts: facts([1, 3, 4, 6], [3, 4, 5], '–', []),
      },
      {
        label: 'Intersection is AND', chip: 'Combine',
        body: ['Which members are in <em>both</em>? AND the two numbers. A bit survives only where both rows have a block.', '1 and 6 drop out, leaving {3, 4}. Every member was handled at once, by one instruction.'],
        lines: [7, 8], state: { key: 's4', row: A(3, 4), piles: B(3, 4, 5), found: [...ids(3, 4), 'b3', 'b4'], say: { over: cell(3), text: 'in both' } }, facts: facts([1, 3, 4, 6], [3, 4, 5], 'A AND B', [3, 4]),
      },
      {
        label: 'Union is OR', chip: 'Combine',
        body: ['Put A back as it was. Which members are in <em>either</em> set? OR the two numbers: a bit is on if it is on in A or in B.', '5 arrives from B, giving {1, 3, 4, 5, 6}. Taking B’s members <em>out</em> of A is A AND (NOT B).'],
        lines: [10, 11], state: { key: 's5', row: A(1, 3, 4, 5, 6), piles: B(3, 4, 5), found: ids(1, 3, 4, 5, 6), say: { over: cell(5), text: 'from B' } }, facts: facts([1, 3, 4, 6], [3, 4, 5], 'A OR B', [1, 3, 4, 5, 6]),
      },
      {
        label: 'When the members are small numbers', chip: 'Result',
        body: ['A real bitset is an array of 64-bit words. A set over a million possible members is about 16,000 words, and a union is 16,000 ORs.', 'It only works when members are small whole numbers, or can be numbered. A Bloom filter is built on one; so are the “visited” marks of a graph search and the sieve for finding primes.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(1) per member. O(n ÷ 64) to combine two whole sets of n possible members.' },
        state: { key: 's6', row: A(1, 3, 4, 5, 6), piles: B(3, 4, 5) }, facts: facts([1, 3, 4, 6], [3, 4, 5], 'A OR B', [1, 3, 4, 5, 6]),
      },
    ],
  };
})();
