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
        label: 'Find without searching', chip: 'Problem',
        body: ['An array finds things instantly, but only by index: “what is in cell 4?”. Real questions are about <em>names</em>: “is cat in here?”. Answering that from a list means checking it item by item.', 'A <strong>hash table</strong> gets the speed of an index for any kind of key. It starts as a plain array of <strong>buckets</strong>.'],
        state: {}, facts: facts(0, '–', 'Seven buckets, nothing in them yet.'),
      },
      {
        label: 'Turn the key into a number', chip: 'Hash',
        body: ['The trick is a <strong>hash function</strong>: a fixed recipe that turns a key into a number. Here: add up the code numbers of the letters. For cat that is 99 + 97 + 116 = 312.', 'There is no bucket 312, so keep only the remainder after dividing by the number of buckets: 312 mod 7 = <strong>4</strong>.'],
        note: { label: 'The one rule', icon: 'bulb', text: 'The same key must always give the same number. Nothing random, nothing that changes.' },
        lines: [1, 2, 3], state: { tray: 'cat' }, facts: facts(0, '–'),
      },
      {
        label: 'Store it there', chip: 'Put',
        body: ['The hash says bucket 4, so cat goes in bucket 4. No other bucket was even looked at.'],
        lines: [5, 6], state: { table: { 4: ['cat'] } }, facts: facts(1, 1),
      },
      {
        label: 'More keys', chip: 'Put',
        body: ['Each key is hashed in the same way and goes straight to its own bucket: dog to 6, owl to 2.', 'The buckets fill in no particular order. A hash table does not keep its keys sorted, or in the order they arrived.'],
        lines: [5, 6], state: { table: THREE }, facts: facts(3, 1),
      },
      {
        label: 'Look one up', chip: 'Lookup',
        body: ['Is dog in the table? Hash it again. The recipe has not changed, so the answer is 6 again. Look in bucket 6: there it is.', 'One bucket checked, however many keys are stored. That is the whole point.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(1) on average, for storing and for finding. A list would be O(n).' },
        lines: [8, 9], state: { table: THREE, tray: 'qdog', look: { path: [[6, 0]], found: true, note: 'dog: found' } }, facts: facts(3, 1),
      },
      {
        label: 'A miss is just as quick', chip: 'Lookup',
        body: ['Is ant in the table? It hashes to 1, and bucket 1 is empty. If ant were stored, that is the only place it could be.', 'So it is not here. One look answered that too.'],
        note: { label: 'Next', icon: 'bulb', text: 'Two different keys can hash to the same bucket. What then is the next lesson.' },
        lines: [8, 9], state: { table: THREE, tray: 'qant', look: { path: [[1, 0]], found: false, note: 'empty: not here' } }, facts: facts(3, 1),
      },
    ],
  };
})();
