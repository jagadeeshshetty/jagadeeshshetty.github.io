(function () {
  const LABELS = { root: '·', c: 'C', a: 'A', t: 'T', r: 'R', d: 'D', o: 'O', g: 'G' };
  const CAT = { root: '', c: 'L', a: 'LL', t: 'LLL' }, CAR = { ...CAT, r: 'LLR' }, ALL = { ...CAR, d: 'R', o: 'RR', g: 'RRR' };
  const ENDS = ['t', 'r', 'o', 'g'];
  const facts = (words, letters, note) => ({ rows: [{ k: 'Words stored', chips: words.map((text) => ({ text })) }, { k: 'Letters stored', small: `of ${words.join('').length} spelled out`, v: letters }], note });

  Lessons.tries = {
    scene: (grid, svg) => Iso.Tree(grid, svg, { labels: LABELS, spread: [220, 110, 68.75] }),
    side: { kind: 'facts', title: 'What it holds' },
    code: `
insert(word):
    node ← root
    for each letter in word:
        if node has no child for it: add one
        node ← that child
    mark node as a word's end

contains(word):
    node ← root
    for each letter in word:
        if node has no child for it: return no
        node ← that child
    return whether node is marked
`,
    steps: [
      {
        label: 'A letter per node', chip: 'Concept',
        body: ['A <strong>trie</strong> (pronounced “try”) stores words by spelling them down a tree, one letter in each node. Each word is a path from the root.', 'This is CAT. Its last letter carries a mark meaning “a word finishes here”.'],
        note: { label: 'Picture it', icon: 'bulb', text: 'Like the headings in a dictionary narrowing things down: C, then CA, then CAT.' },
        lines: [2, 3, 4, 5, 6], state: { tree: CAT, ends: ['t'] }, facts: facts(['cat'], 3),
      },
      {
        label: 'Shared starts', chip: 'Insert',
        body: ['Add CAR. Go down from the root: C exists already, and so does A. Only R is new.', 'Words that begin alike share their first nodes, so a beginning is stored once however many words use it.'],
        lines: [3, 4, 5], state: { tree: CAR, ends: ['t', 'r'], walk: ['root', 'c', 'a'], notes: ['', 'C: already here', 'A: already here'], lit: ['r'] }, facts: facts(['cat', 'car'], 4),
      },
      {
        label: 'Words within words', chip: 'Insert',
        body: ['Add DO and DOG. No word begins with D yet, so a fresh branch grows from the root.', 'O and G are both marked. DO finishes at O although the path continues: it’s the mark, not the branch ending, that makes a word.'],
        lines: [4, 6], state: { tree: ALL, ends: ENDS }, facts: facts(['cat', 'car', 'do', 'dog'], 7),
      },
      {
        label: 'Looking a word up', chip: 'Search',
        body: ['Is DOG stored? Follow D, O, G down from the root. The path is there and finishes on a marked node: yes.', 'Three letters, three steps, whether the trie holds four words or four million.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(word length). How many words are stored doesn’t matter.' },
        lines: [9, 10, 11, 12, 13], state: { tree: ALL, ends: ENDS, walk: ['root', 'd', 'o', 'g'], notes: ['', 'D', 'O', 'G: a word ends here'], found: ['g'] }, facts: facts(['cat', 'car', 'do', 'dog'], 7),
      },
      {
        label: 'A path isn’t a word', chip: 'Search',
        body: ['Is CA stored? C, then A: the path is there. But A has no mark, so no word finishes on it.', 'CA isn’t a word in this trie. It’s a <strong>prefix</strong>, the beginning of words that are.'],
        lines: [13], state: { tree: ALL, ends: ENDS, walk: ['root', 'c', 'a'], notes: ['', 'C', 'A: no word ends here'] }, facts: facts(['cat', 'car', 'do', 'dog'], 7),
      },
      {
        label: 'Everything starting with…', chip: 'Result',
        body: ['That’s where a trie shines. Walk to the end of a prefix and every word that begins with it lies in the subtree beneath: CAT and CAR.', 'A hash table can say whether CAT is stored, but not what starts with CA without checking every key.'],
        note: { label: 'Where it’s used', icon: 'bulb', text: 'Autocomplete, spell checkers, and the routing tables that steer packets across the internet.' },
        state: { tree: ALL, ends: ENDS, lit: ['c', 'a'], found: ['t', 'r'], dim: ['d', 'o', 'g'], say: { at: 'a', text: 'starts with CA' } }, facts: facts(['cat', 'car'], 7, 'The two words below C, A.'),
      },
    ],
  };
})();
