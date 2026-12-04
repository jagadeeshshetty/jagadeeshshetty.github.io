(function () {
  const LABELS = { root: '·', c: 'C', a: 'A', t: 'T', r: 'R', d: 'D', o: 'O', g: 'G' };
  const CAT = { root: '', c: 'L', a: 'LL', t: 'LLL' }, CAR = { ...CAT, r: 'LLR' }, ALL = { ...CAR, d: 'R', o: 'RR', g: 'RRR' };
  const ENDS = ['t', 'r', 'o', 'g'];
  const facts = (words, letters, note) => ({ rows: [{ k: 'Words stored', chips: words.map((text) => ({ text })) }, { k: 'Letters stored', small: `of ${words.join('').length} written out`, v: letters }], note });

  Lessons.tries = {
    scene: (grid, svg) => Iso.Tree(grid, svg, { labels: LABELS, spread: [220, 110, 68.75] }),
    side: { kind: 'facts', title: 'What is stored' },
    code: `
insert(word):
    node ← root
    for each letter in word:
        if node has no child for it: add one
        node ← that child
    mark node as the end of a word

contains(word):
    node ← root
    for each letter in word:
        if node has no child for it: return no
        node ← that child
    return whether node is marked
`,
    steps: [
      {
        label: 'One letter per node', chip: 'Concept',
        body: ['A <strong>trie</strong> (say “try”) stores words by spelling them out down a tree, one letter per node. A word is a path from the root.', 'Here is CAT. The last letter is marked: that mark says “a word ends here”.'],
        note: { label: 'Picture it', icon: 'bulb', text: 'The way a dictionary’s page headers narrow down: C, then CA, then CAT.' },
        lines: [2, 3, 4, 5, 6], state: { tree: CAT, ends: ['t'] }, facts: facts(['cat'], 3),
      },
      {
        label: 'Shared beginnings', chip: 'Insert',
        body: ['Add CAR. Walk down from the root: C is already there, and so is A. Only R is new.', 'Words that start the same way share their first nodes. The beginning is stored once, however many words use it.'],
        lines: [3, 4, 5], state: { tree: CAR, ends: ['t', 'r'], walk: ['root', 'c', 'a'], notes: ['', 'C: already here', 'A: already here'], lit: ['r'] }, facts: facts(['cat', 'car'], 4),
      },
      {
        label: 'A word inside a word', chip: 'Insert',
        body: ['Add DO and DOG. Nothing starts with D yet, so a new branch grows from the root.', 'Both O and G are marked. DO ends at O even though the path carries on: the mark, not the end of the branch, is what makes it a word.'],
        lines: [4, 6], state: { tree: ALL, ends: ENDS }, facts: facts(['cat', 'car', 'do', 'dog'], 7),
      },
      {
        label: 'Look a word up', chip: 'Search',
        body: ['Is DOG in there? Follow D, O, G from the root. The path exists and ends on a marked node: yes.', 'Three letters, three steps. It makes no difference whether the trie holds four words or four million.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(length of the word). The number of words stored does not come into it.' },
        lines: [9, 10, 11, 12, 13], state: { tree: ALL, ends: ENDS, walk: ['root', 'd', 'o', 'g'], notes: ['', 'D', 'O', 'G: a word ends here'], found: ['g'] }, facts: facts(['cat', 'car', 'do', 'dog'], 7),
      },
      {
        label: 'A path is not a word', chip: 'Search',
        body: ['Is CA in there? C, then A: the path exists. But A is not marked, so no word ends there.', 'CA is not a word in this trie. It is a <strong>prefix</strong>: the start of words that are.'],
        lines: [13], state: { tree: ALL, ends: ENDS, walk: ['root', 'c', 'a'], notes: ['', 'C', 'A: no word ends here'] }, facts: facts(['cat', 'car', 'do', 'dog'], 7),
      },
      {
        label: 'Everything that starts with…', chip: 'Result',
        body: ['And that is what a trie is best at. Walk to the end of a prefix, and every word that starts with it is in the subtree below: CAT and CAR.', 'A hash table can tell you whether CAT is stored. It cannot tell you what begins with CA without checking every key.'],
        note: { label: 'Where you meet them', icon: 'bulb', text: 'Autocomplete, spell checkers, the routing tables that send packets across the internet.' },
        state: { tree: ALL, ends: ENDS, lit: ['c', 'a'], found: ['t', 'r'], dim: ['d', 'o', 'g'], say: { at: 'a', text: 'starts with CA' } }, facts: facts(['cat', 'car'], 7, 'The two words under C, A.'),
      },
    ],
  };
})();
