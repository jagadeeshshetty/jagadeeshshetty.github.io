(function () {
  const H = Iso.Hash.key, CODE = { cat: 312, dog: 314, owl: 338, bee: 300, fox: 333 };
  const ask = (w) => H(w + '?', CODE[w], w);
  const KEYS = { cat: H('cat', 312), dog: H('dog', 314), owl: H('owl', 338), bee: H('bee', 300), fox: H('fox', 333), qbee: ask('bee'), qfox: ask('fox') };
  const THREE = { 4: ['cat'], 6: ['dog'], 2: ['owl'] }, CHAIN = { ...THREE, 6: ['dog', 'bee'] }, PROBE = { ...THREE, 5: ['fox'] };
  const facts = (stored, looked, note) => ({
    rows: [
      { k: 'Keys stored', small: 'in 7 buckets', v: stored, meter: stored / 7 },
      { k: 'Places checked', small: 'on the last request', v: looked, active: true },
    ],
    note,
  });

  Lessons['collision-handling'] = {
    scene: (grid, svg) => Iso.Hash(grid, svg, { keys: KEYS, cells: 7, rows: 2 }),
    side: { kind: 'facts', title: 'Fullness and distance' },
    code: `
put, chaining(key):
    append key to the list at bucket[hash(key)]

has, chaining(key):
    for each item in the list at bucket[hash(key)]:
        if item = key: return yes
    return no

put, probing(key):
    i ← hash(key)
    while bucket[i] is occupied:
        i ← the next bucket
    bucket[i] ← key

has, probing(key):
    i ← hash(key)
    while bucket[i] is occupied:
        if bucket[i] = key: return yes
        i ← the next bucket
    return no
`,
    steps: [
      {
        label: 'Two keys, one bucket', chip: 'Problem',
        body: ['Store bee. Its letters add up to 300, and 300 mod 7 is 6. But dog is already in bucket 6.', 'This is a <strong>collision</strong>. It is not a bug in the hash function: there are far more possible keys than buckets, so some are bound to share.'],
        state: { table: THREE, over: { id: 'bee', index: 6 } }, facts: facts(3, 1, 'Bucket 6 is occupied.'),
      },
      {
        label: 'Chaining', chip: 'Fix one',
        body: ['One answer: let a bucket hold more than one key. Each bucket is the head of a small linked list, and a colliding key is simply added to it.', 'bee joins the chain at bucket 6, behind dog.'],
        lines: [1, 2], state: { table: CHAIN }, facts: facts(4, 1),
      },
      {
        label: 'Looking along a chain', chip: 'Lookup',
        body: ['To find bee, hash it to bucket 6 as usual, then walk that bucket’s chain comparing keys: dog, no; bee, yes.', 'Only the keys that collided are checked, never the whole table.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(1) to reach the bucket, plus the length of its chain. Short chains keep it fast.' },
        lines: [4, 5, 6, 7], state: { table: CHAIN, tray: 'qbee', look: { path: [[6, 0], [6, 1]], found: true, note: 'bee: found' } }, facts: facts(4, 2),
      },
      {
        label: 'Open addressing', chip: 'Fix two',
        body: ['The other answer keeps one key per bucket, with no lists. Start again without bee, and store fox: it hashes to 4, where cat already is.', 'With nowhere to chain, fox must find a different bucket.'],
        lines: [9, 10], state: { table: THREE, over: { id: 'fox', index: 4 } }, facts: facts(3, 1, 'Bucket 4 is occupied.'),
      },
      {
        label: 'Probe for a free bucket', chip: 'Fix two',
        body: ['The simplest rule is <strong>linear probing</strong>: try the next bucket along, and the next, until one is free. Bucket 5 is empty, so fox goes there.', 'It is not where its hash said. That is fine, as long as lookups follow the same rule.'],
        lines: [11, 12, 13], state: { table: PROBE, say: { at: [5, 0], text: 'next empty bucket' } }, facts: facts(4, 2),
      },
      {
        label: 'Find it the same way', chip: 'Lookup',
        body: ['Looking for fox: hash to 4, find cat, not it. Move along to 5: fox. An empty bucket would have meant “not stored”.', 'Either way, the fuller the table, the longer the chains or the probing. So tables watch how full they are, and move everything into a bigger array before it hurts.'],
        note: { label: 'Rule of thumb', icon: 'bulb', text: 'Keep it under about two-thirds full. Past that, grow and re-hash every key.' },
        lines: [15, 16, 17, 18, 19], state: { table: PROBE, tray: 'qfox', look: { path: [[4, 0], [5, 0]], found: true, note: 'fox: found' } }, facts: facts(4, 2, 'Four of the seven buckets are used.'),
      },
    ],
  };
})();
