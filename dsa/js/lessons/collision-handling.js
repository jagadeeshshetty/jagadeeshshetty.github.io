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
        label: 'One bucket, two keys', chip: 'Problem',
        body: ['Now store bee. Its letters sum to 300, and 300 mod 7 is 6. But dog is already sitting in bucket 6.', 'That’s a <strong>collision</strong>. The hash function isn’t broken: there are vastly more possible keys than buckets, so some must end up sharing.'],
        state: { table: THREE, over: { id: 'bee', index: 6 } }, facts: facts(3, 1, 'Bucket 6 is occupied.'),
      },
      {
        label: 'Chaining', chip: 'Fix one',
        body: ['The first fix: let a bucket hold several keys. Each bucket starts a short linked list, and a key that collides is just added to it.', 'bee joins bucket 6’s chain, after dog.'],
        lines: [1, 2], state: { table: CHAIN }, facts: facts(4, 1),
      },
      {
        label: 'Walking a chain', chip: 'Lookup',
        body: ['To find bee, hash it to bucket 6 as before, then follow that bucket’s chain and compare: dog, no. bee, yes.', 'Only the keys that collided get checked, never the rest of the table.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(1) to reach the bucket, plus the chain’s length. Keep chains short and it stays fast.' },
        lines: [4, 5, 6, 7], state: { table: CHAIN, tray: 'qbee', look: { path: [[6, 0], [6, 1]], found: true, note: 'bee: found' } }, facts: facts(4, 2),
      },
      {
        label: 'Open addressing', chip: 'Fix two',
        body: ['The second fix keeps exactly one key per bucket, with no lists at all. Start over without bee and store fox: it hashes to 4, which cat already holds.', 'There’s no chain to join, so fox needs some other bucket.'],
        lines: [9, 10], state: { table: THREE, over: { id: 'fox', index: 4 } }, facts: facts(3, 1, 'Bucket 4 is occupied.'),
      },
      {
        label: 'Probe for a gap', chip: 'Fix two',
        body: ['The simplest rule is <strong>linear probing</strong>: try the following bucket, then the one after, until one is empty. Bucket 5 is free, so fox goes in there.', 'That isn’t where its hash pointed, and that’s fine, provided lookups follow the same rule.'],
        lines: [11, 12, 13], state: { table: PROBE, say: { at: [5, 0], text: 'next empty bucket' } }, facts: facts(4, 2),
      },
      {
        label: 'Find it the same way', chip: 'Lookup',
        body: ['Looking for fox: hash to 4, find cat, not a match. Step on to 5: fox. Reaching an empty bucket would have meant “not stored”.', 'With either fix, a fuller table means longer chains or longer probes. So tables keep an eye on how full they are, and move into a bigger array before it gets slow.'],
        note: { label: 'Rule of thumb', icon: 'bulb', text: 'Stay below roughly two-thirds full. Beyond that, grow the table and rehash every key.' },
        lines: [15, 16, 17, 18, 19], state: { table: PROBE, tray: 'qfox', look: { path: [[4, 0], [5, 0]], found: true, note: 'fox: found' } }, facts: facts(4, 2, 'Four of the seven buckets are used.'),
      },
    ],
  };
})();
