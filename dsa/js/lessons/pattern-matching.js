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
        label: 'One string inside another', chip: 'Problem',
        body: ['A string is just an array of characters. The most common question about one is whether it contains another: does ABAC appear in ABABAC?', 'The text is the row at the back. The pattern starts lined up with its beginning.'],
        state: { key: 'p1', row: at(0), piles: PILES }, facts: facts(0, 0),
      },
      {
        label: 'Letter by letter', chip: 'Compare',
        body: ['Check the pattern against the text behind it, left to right. A and A, B and B, A and A: three matches.'],
        lines: [3], state: { key: 'p2', after: 'p1', row: at(0), piles: PILES, script: [look(0, 0, 'A = A'), look(1, 1, 'B = B'), look(2, 2, 'A = A')], lit: ['p0', 'p1', 'p2', 't0', 't1', 't2'] }, facts: facts(0, 3),
      },
      {
        label: 'A mismatch', chip: 'Compare',
        body: ['The fourth letter fails: the pattern needs C but the text has B. The pattern isn’t here.'],
        lines: [3], state: { key: 'p3', after: 'p2', row: at(0), piles: PILES, script: [look(3, 3, 'C ≠ B')], lit: ['p0', 'p1', 'p2', 't0', 't1', 't2'], dim: ['p3', 't3'], say: { over: 3, text: 'C ≠ B' } }, facts: facts(0, 4),
      },
      {
        label: 'Shift along and retry', chip: 'Shift',
        body: ['The simple approach moves the pattern one place right and starts over from its first letter. This time it fails straight away: A against B.'],
        lines: [2, 3], state: { key: 'p4', after: 'p3', row: at(1), piles: PILES, script: [...SLIDE, look(0, 1, 'A ≠ B')], dim: ['p0', 't1'], say: { over: 1, text: 'A ≠ B' } }, facts: facts(1, 5),
      },
      {
        label: 'A match', chip: 'Result',
        body: ['One more place along, and all four letters line up. The pattern is in the text, starting at index 2.'],
        lines: [4], state: { key: 'p5', after: 'p4', row: at(2), piles: PILES, script: [...SLIDE, look(0, 2, 'A = A'), look(1, 3, 'B = B'), look(2, 4, 'A = A'), look(3, 5, 'C = C')], found: ALL, say: { over: 3, text: 'found at 2' } }, facts: facts(2, 9),
      },
      {
        label: 'Don’t look twice', chip: 'Faster',
        body: ['Nine comparisons, and some were wasted. When the first try failed, three letters had already matched, so that part of the text was known to be A B A. Starting at the very next place could never have worked.', 'Smarter searches use what already matched to jump straight to the next place that could work. The best known, KMP, never steps backwards in the text.'],
        note: { label: 'Cost', icon: 'bolt', text: 'Shift-and-retry is O(n × m) in the worst case. KMP is O(n + m).' },
        state: { key: 'p6', row: at(2), piles: PILES, found: ALL, bands: [[2, 5]], say: { over: 2, text: 'a jump of 2 would do' } }, facts: facts(2, 9, 'With the jump: 8 comparisons.'),
      },
    ],
  };
})();
