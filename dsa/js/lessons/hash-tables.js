(function () {
  const H = Iso.Hash.key, CODE = { cat: 312, dog: 314, owl: 338, ant: 323 };
  const ask = (w) => H(w + '?', CODE[w], w);
  const KEYS = { cat: H('cat', 312), dog: H('dog', 314), owl: H('owl', 338), qdog: ask('dog'), qant: ask('ant') };
  const THREE = { 4: ['cat'], 6: ['dog'], 2: ['owl'] };
  const facts = (stored, looked, note) => ({
    rows: [
      { k: 'Keys stored', v: stored },
      { k: 'Buckets checked', small: 'on the last request', v: looked, active: looked !== '–' },
      { k: 'In a plain list', small: 'worst case', v: stored || '–' },
    ],
    note,
  });

  Lessons['hash-tables'] = {
    scene: (grid, svg) => Iso.Hash(grid, svg, { keys: KEYS, cells: 7 }),
    side: { kind: 'facts', title: 'Looking up a key' },
    code: `
hash(key):
    add up the letter codes of key
    return that sum mod the number of buckets

put(key):
    bucket[hash(key)] ← key

has(key):
    return bucket[hash(key)] = key
`,
    steps: [
      {
        label: 'Finding by name', chip: 'Problem',
        body: ['An array answers “what’s in cell 4?” instantly, but only by position. Most questions are about <em>names</em> instead: “is cat stored?”. In a list, that means checking one item after another.', 'A <strong>hash table</strong> gives any key the speed of an index. Underneath, it’s an ordinary array of <strong>buckets</strong>.'],
        state: {}, facts: facts(0, '–', 'Seven buckets, nothing in them yet.'),
      },
      {
        label: 'From key to number', chip: 'Hash',
        body: ['The secret is a <strong>hash function</strong>, a fixed recipe that turns any key into a number. This one adds up the code of each letter: for cat, 99 + 97 + 116 = 312.', 'There are only seven buckets, so keep the remainder after dividing by 7: 312 mod 7 = <strong>4</strong>.'],
        note: { label: 'The rule that matters', icon: 'bulb', text: 'A key must give the same number every time. No randomness, nothing that can change.' },
        lines: [1, 2, 3], state: { tray: 'cat' }, facts: facts(0, '–'),
      },
      {
        label: 'Put it in its bucket', chip: 'Put',
        body: ['The hash said 4, so cat goes straight into bucket 4. No other bucket was touched.'],
        lines: [5, 6], state: { table: { 4: ['cat'] } }, facts: facts(1, 1),
      },
      {
        label: 'Add a few more', chip: 'Put',
        body: ['Every key takes the same route to its own bucket: dog lands in 6, owl in 2.', 'Notice the order: there isn’t one. A hash table keeps its keys neither sorted nor in the order they came.'],
        lines: [5, 6], state: { table: THREE }, facts: facts(3, 1),
      },
      {
        label: 'Look a key up', chip: 'Lookup',
        body: ['Is dog stored? Hash it again. The recipe hasn’t changed, so the answer is 6 again. Check bucket 6: there it is.', 'A single bucket checked, no matter how many keys the table holds. That’s the point of it.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(1) on average to store and to find. A list needs O(n).' },
        lines: [8, 9], state: { table: THREE, tray: 'qdog', look: { path: [[6, 0]], found: true, note: 'dog: found' } }, facts: facts(3, 1),
      },
      {
        label: 'Misses are fast too', chip: 'Lookup',
        body: ['Is ant stored? It hashes to 1, and bucket 1 is empty. Had ant been put in, bucket 1 is the only place it could be.', 'So it’s not there, and one look was enough to say so.'],
        note: { label: 'Coming up', icon: 'bulb', text: 'What happens when two keys hash to the same bucket? That’s the next lesson.' },
        lines: [8, 9], state: { table: THREE, tray: 'qant', look: { path: [[1, 0]], found: false, note: 'empty: not here' } }, facts: facts(3, 1),
      },
    ],
  };
})();
