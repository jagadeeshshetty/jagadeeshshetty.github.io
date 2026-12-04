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
        body: ['You seldom write a hash table yourself. Instead you use the two tools built on top of one. The first is a <strong>set</strong>: just a collection of keys.', 'A set is quick at exactly one question: “is this in it?”. It has no order and no positions.'],
        state: { table: THREE }, facts: facts('set', ['cat', 'dog', 'owl']),
      },
      {
        label: 'Is it there?', chip: 'Set',
        body: ['Has dog been seen? Hash the key and check its bucket: yes.', 'That’s the lookup from the hash table lesson, and it’s everything a set is for.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(1) on average, where a list search is O(n).' },
        lines: [3], state: { table: THREE, tray: 'qdog', look: { path: [[6, 0]], found: true, note: 'yes' } }, facts: facts('set', ['cat', 'dog', 'owl']),
      },
      {
        label: 'Never twice', chip: 'Set',
        body: ['Add cat a second time. It hashes to the bucket cat already occupies, so nothing needs doing.', 'A set keeps each key once, however many times it’s added. Pour a list into a set and its repeats disappear.'],
        lines: [3, 4], state: { table: THREE, tray: 'qcat', look: { path: [[4, 0]], found: true, note: 'already in' } }, facts: facts('set', ['cat', 'dog', 'owl'], 'Still just three keys.'),
      },
      {
        label: 'A map', chip: 'Concept',
        body: ['The second is a <strong>map</strong>, also called a dictionary: the same table, but each key has a <strong>value</strong> stored next to it.', 'The key decides the bucket, and the value travels with it. Here each animal carries how often it’s been spotted.'],
        state: { table: THREE, values: COUNTS }, facts: facts('map', ['cat → 2', 'dog → 1', 'owl → 5']),
      },
      {
        label: 'Change a value', chip: 'Map',
        body: ['Another dog passes. Find dog by its key, read its count, and write back one more.', 'Only the value changed. The key stays in its bucket, since its hash is the same as ever.'],
        lines: [8], state: { table: THREE, values: { ...COUNTS, dog: '2' }, tray: 'qdog2', look: { path: [[6, 0]], found: true, note: 'dog: 1 → 2' } }, facts: facts('map', ['cat → 2', 'dog → 2', 'owl → 5']),
      },
      {
        label: 'Counting things', chip: 'Pattern',
        body: ['An ant, not seen before, goes in with a count of 1. “Seen it” and “new”: those two cases are the entire loop.', 'This is how a book’s words get counted, how votes get tallied and how duplicates get spotted. One pass through the data, one quick step for each item.'],
        note: { label: 'Rule of thumb', icon: 'bulb', text: 'Asking “have I seen this?”: use a set. Asking “what goes with this?”: use a map.' },
        lines: [9], state: { table: { ...THREE, 1: ['ant'] }, values: { ...COUNTS, dog: '2', ant: '1' } }, facts: facts('map', ['cat → 2', 'dog → 2', 'owl → 5', 'ant → 1']),
      },
    ],
  };
})();
