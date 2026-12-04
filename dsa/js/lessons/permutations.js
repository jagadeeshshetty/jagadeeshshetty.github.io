(function () {
  const VALUES = { a: 'A', b: 'B', c: 'C' }, _ = null;
  const back = (...ids) => ['a', 'b', 'c'].map((id) => (ids.includes(id) ? [id] : []));
  const hops = (...ids) => ids.map((hop) => ({ hop }));
  const facts = (found, note) => ({
    rows: [
      { k: 'Found so far', chips: found.length ? found.map((text) => ({ text })) : [{ text: 'none yet', tone: 'quiet' }], active: true },
      { k: 'How many', small: 'of 6', v: found.length, meter: found.length / 6 },
    ],
    note,
  });

  Lessons.permutations = {
    scene: (grid, svg) => Iso.SortRow(grid, svg, { values: VALUES, cells: 3, face: (i) => ['1st', '2nd', '3rd'][i], behind: { cells: 3, face: (i) => 'ABC'[i] } }),
    side: { kind: 'facts', title: 'Arrangements' },
    code: `
permute(arrangement, unused):
    if nothing is unused:
        record the arrangement
        return
    for each item in unused:
        move it onto the end of arrangement   // choose
        permute(arrangement, the rest)        // explore
        move it back                          // un-choose
`,
    steps: [
      {
        label: 'Every possible order', chip: 'Problem',
        body: ['Three letters wait in the row behind. In how many different orders can they be laid out in front? Each order is a <strong>permutation</strong>.', 'There are 3 choices for the first place, 2 left for the second, 1 for the third: 3 × 2 × 1 = 6. The job is to produce all six without missing or repeating one.'],
        state: { key: 'p1', row: [_, _, _], piles: back('a', 'b', 'c') }, facts: facts([]),
      },
      {
        label: 'Choose, then choose again', chip: 'Step',
        body: ['Fill the places from the left, always taking the first unused letter. A goes first. Of what is left, B goes second. Only C remains for the third.', 'Nothing is unused, so this is a complete arrangement: A B C.'],
        lines: [5, 6, 7], state: { key: 'p2', after: 'p1', row: ['a', 'b', 'c'], piles: back(), script: hops('a', 'b', 'c'), found: ['a', 'b', 'c'], say: { over: 1, text: 'A B C' } }, facts: facts(['ABC']),
      },
      {
        label: 'Undo the last choices', chip: 'Backtrack',
        body: ['To get a different arrangement, take the last choice back. C comes off, but it was the only option for the third place. So B comes off too.', 'A stays where it is. The second place still has one option that has not been tried: C.'],
        lines: [8], state: { key: 'p3', after: 'p2', row: ['a', _, _], piles: back('b', 'c'), script: hops('c', 'b'), lit: ['a'], say: { over: 1, text: 'B is done here: try C' } }, facts: facts(['ABC']),
      },
      {
        label: 'Try the next option', chip: 'Step',
        body: ['C goes second this time, and B is all that is left for the third. A C B.', 'That is everything that starts with A.'],
        lines: [5, 6, 7], state: { key: 'p4', after: 'p3', row: ['a', 'c', 'b'], piles: back(), script: hops('c', 'b'), found: ['a', 'c', 'b'], say: { over: 1, text: 'A C B' } }, facts: facts(['ABC', 'ACB']),
      },
      {
        label: 'Back all the way', chip: 'Backtrack',
        body: ['Both options for the second place have been used, so the search backs up past it. Even A comes off.', 'The first place has two options it has not tried yet.'],
        lines: [8], state: { key: 'p5', after: 'p4', row: [_, _, _], piles: back('a', 'b', 'c'), script: hops('b', 'c', 'a'), say: { over: 0, text: 'A is done here: try B' } }, facts: facts(['ABC', 'ACB']),
      },
      {
        label: 'A new first letter', chip: 'Step',
        body: ['B goes first. The rest goes exactly as before, on the letters that are left: A then C gives B A C, and backing up one gives B C A.'],
        lines: [5, 6, 7], state: { key: 'p6', after: 'p5', row: ['b', 'a', 'c'], piles: back(), script: hops('b', 'a', 'c'), found: ['b', 'a', 'c'], say: { over: 1, text: 'B A C' } }, facts: facts(['ABC', 'ACB', 'BAC'], 'B C A comes next.'),
      },
      {
        label: 'Choose, explore, un-choose', chip: 'Result',
        body: ['With C first come C A B and C B A, and the search is over: six arrangements, each found once.', 'This is the whole shape of backtracking. Make a choice, follow it as far as it goes, then put things back exactly as they were and make the next choice.'],
        note: { label: 'Cost', icon: 'warn', text: 'n! arrangements. 10 items make 3.6 million; 15 make over a trillion.' },
        state: { key: 'p7', row: ['c', 'b', 'a'], piles: back(), found: ['c', 'b', 'a'] }, facts: facts(['ABC', 'ACB', 'BAC', 'BCA', 'CAB', 'CBA']),
      },
    ],
  };
})();
