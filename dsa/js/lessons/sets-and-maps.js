(function () {
  const H = Iso.Hash.key, CODE = { cat: 312, dog: 314 };
  const ask = (w) => H(w + '?', CODE[w], w);
  const KEYS = { cat: H('cat', 312), dog: H('dog', 314), owl: H('owl', 338), ant: H('ant', 323), qdog: ask('dog'), qcat: ask('cat'), qdog2: ask('dog') };
  const THREE = { 4: ['cat'], 6: ['dog'], 2: ['owl'] }, COUNTS = { cat: '2', dog: '1', owl: '5' };
  const facts = (kind, items, note) => ({ rows: [{ k: 'This is a', v: kind, active: true }, { k: 'Contents', chips: items.map((text) => ({ text })) }], note });

  Lessons['sets-and-maps'] = {
    scene: (grid, svg) => Iso.Hash(grid, svg, { keys: KEYS, cells: 7 }),
    side: { kind: 'facts', title: 'What it holds' },
    code: `
seen ← an empty set
for each animal that passes:
    if seen has it: skip it
    otherwise: add it to seen

count ← an empty map
for each animal that passes:
    if count has it: count[animal] ← count[animal] + 1
    otherwise: count[animal] ← 1
`,
    steps: [
      {
        label: 'A set', chip: 'Concept',
        body: ['You rarely build a hash table yourself. You use the two things made from one. The first is a <strong>set</strong>: a collection of keys and nothing else.', 'A set answers one question, fast: “is this in here?”. It has no order and no positions.'],
        state: { table: THREE }, facts: facts('set', ['cat', 'dog', 'owl']),
      },
      {
        label: 'Is it in?', chip: 'Set',
        body: ['Has a dog been seen? Hash the key, look in its bucket: yes.', 'That is the lookup from the hash table lesson, and it is the whole of what a set is for.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(1) on average, where searching a list is O(n).' },
        lines: [3], state: { table: THREE, tray: 'qdog', look: { path: [[6, 0]], found: true, note: 'yes' } }, facts: facts('set', ['cat', 'dog', 'owl']),
      },
      {
        label: 'No duplicates', chip: 'Set',
        body: ['Add cat again. It hashes to the bucket where cat already is, so there is nothing to do.', 'A set holds each key once, however often it is added. Pour a list into a set and the repeats are gone.'],
        lines: [3, 4], state: { table: THREE, tray: 'qcat', look: { path: [[4, 0]], found: true, note: 'already in' } }, facts: facts('set', ['cat', 'dog', 'owl'], 'Still just three keys.'),
      },
      {
        label: 'A map', chip: 'Concept',
        body: ['The second is a <strong>map</strong> (also called a dictionary): the same table, with a <strong>value</strong> kept beside each key.', 'The key says which bucket. The value rides along with it. Here each animal carries how many times it has been seen.'],
        state: { table: THREE, values: COUNTS }, facts: facts('map', ['cat → 2', 'dog → 1', 'owl → 5']),
      },
      {
        label: 'Update a value', chip: 'Map',
        body: ['Another dog goes by. Find dog by its key, read its value, write back one more.', 'Only the value changed. The key is still in the same bucket, because its hash has not changed.'],
        lines: [8], state: { table: THREE, values: { ...COUNTS, dog: '2' }, tray: 'qdog2', look: { path: [[6, 0]], found: true, note: 'dog: 1 → 2' } }, facts: facts('map', ['cat → 2', 'dog → 2', 'owl → 5']),
      },
      {
        label: 'Count anything', chip: 'Pattern',
        body: ['An ant, never seen before: it goes in with a count of 1. Those two cases, “seen it” and “new”, are the whole loop.', 'This is how words in a book are counted, how votes are tallied, how duplicates are found. One pass over the data, one quick step per item.'],
        note: { label: 'Rule of thumb', icon: 'bulb', text: 'Need “have I seen this?”: a set. Need “what goes with this?”: a map.' },
        lines: [9], state: { table: { ...THREE, 1: ['ant'] }, values: { ...COUNTS, dog: '2', ant: '1' } }, facts: facts('map', ['cat → 2', 'dog → 2', 'owl → 5', 'ant → 1']),
      },
    ],
  };
})();
