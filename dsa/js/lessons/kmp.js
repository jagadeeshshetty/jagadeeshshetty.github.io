(function () {
  const TEXT = [...'ABABAC'], PAT = [...'ABAC'];
  const VALUES = { ...Object.fromEntries(TEXT.map((c, i) => ['t' + i, c])), ...Object.fromEntries(PAT.map((c, i) => ['p' + i, c])) };
  const PILES = TEXT.map((_, i) => ['t' + i]);
  const at = (s) => TEXT.map((_, i) => (i >= s && i < s + PAT.length ? 'p' + (i - s) : null));
  const SLIDE = [PAT.map((_, i) => ({ shift: 'p' + i }))];
  const look = (p, t, note) => ({ look: ['p' + p, 't' + t], note });
  const ALL = ['p0', 'p1', 'p2', 'p3', 't2', 't3', 't4', 't5'];
  const facts = (start, compared, note) => ({
    rows: [
      { k: 'Pattern starts at', v: start, active: true },
      { k: 'Letters compared', v: compared },
      { k: 'Fallback table', small: 'for A, AB, ABA, ABAC', chips: [0, 0, 1, 0].map((n) => ({ text: n, tone: n ? 'best' : '' })) },
    ],
    note,
  });

  Lessons.kmp = {
    scene: (grid, svg) => Iso.SortRow(grid, svg, { values: VALUES, cells: TEXT.length, behind: { cells: TEXT.length } }),
    side: { kind: 'facts', title: 'The search' },
    code: `
find(text, pattern):
    table ← for each beginning of pattern, the length of
        its longest start, short of the whole, that is also its end
    m ← 0                          // letters matched so far
    for each letter c of text:
        while m > 0 and c ≠ pattern[m]:
            m ← table[m − 1]       // fall back, re-read nothing
        if c = pattern[m]: m ← m + 1
        if m = length of pattern: return found
    return not found
`,
    steps: [
      {
        label: 'Never look twice', chip: 'Problem',
        body: ['The simple search found A B A C in this text with nine comparisons. Each time it failed it moved along one place and started the pattern again from its first letter, re-reading text it had already seen.', 'The <strong>Knuth–Morris–Pratt</strong> search, KMP, reads each letter of the text once and never goes back.'],
        state: { key: 'k1', row: at(0), piles: PILES }, facts: facts(0, 0),
      },
      {
        label: 'Three match, then a miss', chip: 'Step',
        body: ['It begins the same way. A, B, A all match. The fourth letter does not: the pattern wants C and the text has B.', 'The simple search would now throw those three matches away.'],
        lines: [5, 6], state: { key: 'k2', after: 'k1', row: at(0), piles: PILES, script: [look(0, 0, 'A = A'), look(1, 1, 'B = B'), look(2, 2, 'A = A'), look(3, 3, 'C ≠ B')], lit: ['p0', 'p1', 'p2', 't0', 't1', 't2'], dim: ['p3', 't3'], say: { over: 3, text: 'C ≠ B' } }, facts: facts(0, 4),
      },
      {
        label: 'What the matches already say', chip: 'Idea',
        body: ['Three letters matched, so the text there is known to be A B A, without looking at it again. Could a match start one place along? It would need B to equal A. No.', 'Two places along? It would need A to equal A. Yes. That works because the matched part <strong>ends the way it begins</strong>: with an A.'],
        lines: [2, 3], state: { key: 'k3', row: at(0), piles: PILES, found: ['p0', 'p2'], lit: ['p1', 't0', 't1', 't2'], dim: ['p3', 't3'], say: { over: 1, text: 'starts and ends with A' } }, facts: facts(0, 4, 'ABA: its longest start that is also its end has length 1.'),
      },
      {
        label: 'Slide so they line up', chip: 'Step',
        body: ['So slide the pattern two places, putting its first A under the A that ended the match. That letter is already known to match. It is not compared again.', 'One of the pattern’s letters is accounted for before a single new comparison is made.'],
        lines: [6, 7], state: { key: 'k4', after: 'k3', row: at(2), piles: PILES, script: [...SLIDE], found: ['p0', 't2'], say: { over: 2, text: 'known: no need to look' } }, facts: facts(2, 4),
      },
      {
        label: 'Carry on from where the text stopped', chip: 'Found',
        body: ['The text was at its fourth letter, and it stays there. Compare it with the pattern’s second letter: B = B. Then A = A, then C = C.', 'Found at place 2 with seven comparisons instead of nine, and no letter of the text read twice.'],
        lines: [8, 9], state: { key: 'k5', after: 'k4', row: at(2), piles: PILES, script: [look(1, 3, 'B = B'), look(2, 4, 'A = A'), look(3, 5, 'C = C')], found: ALL, say: { over: 3, text: 'found at 2' } }, facts: facts(2, 7),
      },
      {
        label: 'The table that makes it work', chip: 'Result',
        body: ['How far to fall back depends only on the pattern, so it is worked out once, before the search. For every beginning of the pattern, note the length of its longest start that is also its end: A is 0, AB is 0, ABA is 1, ABAC is 0.', 'After a miss with m letters matched, keep table[m − 1] of them and carry on.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(n + m) for a text of n letters and a pattern of m. The simple search is O(n × m) at worst.' },
        lines: [2, 3], state: { key: 'k6', row: at(2), piles: PILES, found: ALL }, facts: facts(2, 7),
      },
    ],
  };
})();
