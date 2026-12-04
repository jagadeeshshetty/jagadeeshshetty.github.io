(function () {
  const TEXT = [...'ABABAC'], PAT = [...'ABAC'];
  const VALUES = { ...Object.fromEntries(TEXT.map((c, i) => ['t' + i, c])), ...Object.fromEntries(PAT.map((c, i) => ['p' + i, c])) };
  const PILES = TEXT.map((_, i) => ['t' + i]);
  const at = (s) => TEXT.map((_, i) => (i >= s && i < s + PAT.length ? 'p' + (i - s) : null));
  const SLIDE = [PAT.map((_, i) => ({ shift: 'p' + i }))];
  const look = (p, t, note) => ({ look: ['p' + p, 't' + t], note });
  const ALL = ['p0', 'p1', 'p2', 'p3', 't2', 't3', 't4', 't5'];
  const facts = (start, compared, note) => ({ rows: [{ k: 'Pattern starts at', v: start, active: true }, { k: 'Letters compared', v: compared }], note });

  Lessons['pattern-matching'] = {
    scene: (grid, svg) => Iso.SortRow(grid, svg, { values: VALUES, cells: 6, behind: { cells: 6 } }),
    side: { kind: 'facts', title: 'The search' },
    code: `
find(text, pattern):
    for each place the pattern could start:
        compare it with the text, letter by letter
        if every letter matches: return this place
    return not found
`,
    steps: [
      {
        label: 'Find one string in another', chip: 'Problem',
        body: ['A string is an array of characters. The commonest thing to ask of one is whether it contains another: is ABAC somewhere in ABABAC?', 'The text is the row behind. The pattern starts lined up with its beginning.'],
        state: { key: 'p1', row: at(0), piles: PILES }, facts: facts(0, 0),
      },
      {
        label: 'Letter by letter', chip: 'Compare',
        body: ['Compare the pattern with the text beneath it, left to right. A and A, B and B, A and A: three matches.'],
        lines: [3], state: { key: 'p2', after: 'p1', row: at(0), piles: PILES, script: [look(0, 0, 'A = A'), look(1, 1, 'B = B'), look(2, 2, 'A = A')], lit: ['p0', 'p1', 'p2', 't0', 't1', 't2'] }, facts: facts(0, 3),
      },
      {
        label: 'A mismatch', chip: 'Compare',
        body: ['The fourth letter fails: the pattern wants C, and the text has B. The pattern is not here.'],
        lines: [3], state: { key: 'p3', after: 'p2', row: at(0), piles: PILES, script: [look(3, 3, 'C ≠ B')], lit: ['p0', 'p1', 'p2', 't0', 't1', 't2'], dim: ['p3', 't3'], say: { over: 3, text: 'C ≠ B' } }, facts: facts(0, 4),
      },
      {
        label: 'Slide along and start again', chip: 'Shift',
        body: ['The simple method moves the pattern one place to the right and begins again from its first letter. This time it fails at once: A against B.'],
        lines: [2, 3], state: { key: 'p4', after: 'p3', row: at(1), piles: PILES, script: [...SLIDE, look(0, 1, 'A ≠ B')], dim: ['p0', 't1'], say: { over: 1, text: 'A ≠ B' } }, facts: facts(1, 5),
      },
      {
        label: 'A match', chip: 'Result',
        body: ['One more place along, and all four letters agree. The pattern is in the text, starting at index 2.'],
        lines: [4], state: { key: 'p5', after: 'p4', row: at(2), piles: PILES, script: [...SLIDE, look(0, 2, 'A = A'), look(1, 3, 'B = B'), look(2, 4, 'A = A'), look(3, 5, 'C = C')], found: ALL, say: { over: 3, text: 'found at 2' } }, facts: facts(2, 9),
      },
      {
        label: 'Do not look twice', chip: 'Faster',
        body: ['Nine comparisons, and some were wasted. When the first try failed, three letters had already matched, so the text there was known to be A B A. Starting at the next place could never have worked.', 'Smarter methods use what has already matched to jump straight to the next place that could. The best known, KMP, never moves backwards in the text.'],
        note: { label: 'Cost', icon: 'bolt', text: 'Slide-and-retry is O(n × m) at worst. KMP is O(n + m).' },
        state: { key: 'p6', row: at(2), piles: PILES, found: ALL, bands: [[2, 5]], say: { over: 2, text: 'a jump of 2 would do' } }, facts: facts(2, 9, 'With the jump: 8 comparisons.'),
      },
    ],
  };
})();
