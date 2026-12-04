(function () {
  const EDITS = [[0, 1, 2, 3], [1, 1, 2, 3], [2, 1, 2, 3], [3, 2, 1, 2]];
  // Rows up to n are filled; the top row and left column are always there.
  const upto = (n) => Object.fromEntries(EDITS.flatMap((row, r) => row.map((v, c) => [`${r},${c}`, v]).filter((_, c) => r === 0 || c === 0 || r <= n)));
  const WALK = ['3,3', '3,2', '2,1', '1,0', '0,0'];
  const OTHERS = Object.keys(upto(3)).filter((k) => !WALK.includes(k));
  const facts = (filled, edits, note) => ({ rows: [{ k: 'From', v: 'SEA' }, { k: 'To', v: 'EAT' }, { k: 'Rows filled', small: 'of 4', v: filled, meter: filled / 4 }, { k: 'Edits needed', v: edits, active: true }], note });

  Lessons['edit-distance'] = {
    scene: (grid, svg) => Iso.Table(grid, svg, { rows: 4, cols: 4, across: ['–', 'E', 'A', 'T'], down: ['–', 'S', 'SE', 'SEA'] }),
    side: { kind: 'facts', title: 'Two words' },
    code: `
edit_distance(a, b):
    edits[i][0] ← i, edits[0][j] ← j
    for each i, and each j:
        if a[i] = b[j]:
            edits[i][j] ← edits[i − 1][j − 1]
        else:
            edits[i][j] ← 1 + the smallest of
                edits[i − 1][j]        // delete
                edits[i][j − 1]        // insert
                edits[i − 1][j − 1]    // replace
    return edits[last i][last j]
`,
    steps: [
      {
        label: 'How far apart are two words?', chip: 'Problem',
        body: ['Turn SEA into EAT using three kinds of change: delete a letter, insert a letter, or replace one letter with another. The fewest changes needed is the <strong>edit distance</strong>.', 'The table has a cell for every pair of beginnings. The edges are easy: turning nothing into EAT takes three inserts, and turning SEA into nothing takes three deletes.'],
        note: { label: 'Where it shows up', text: 'Spell checkers, “did you mean…”, comparing files, matching DNA.' },
        lines: [2], state: { values: upto(0) }, facts: facts(1, '–'),
      },
      {
        label: 'When the letters differ', chip: 'Rule one',
        body: ['S into E. The letters differ, so one change is needed, on top of the cheapest of three smaller problems: the cell above (delete), the cell to the left (insert), or the cell diagonally back (replace).', 'The cheapest of those is 0, so the answer is 1: replace S with E.'],
        lines: [6, 7, 8, 9, 10], state: { values: upto(1), lit: ['0,0', '0,1', '1,0'], found: ['1,1'], say: { at: '1,1', text: '1 + min(0, 1, 1) = 1' } }, facts: facts(2, '–'),
      },
      {
        label: 'When they match', chip: 'Rule two',
        body: ['SE into E. The last letters are the same, so that letter costs nothing. The answer is whatever it took before it: the cell diagonally back, 1.', 'That 1 was “delete the S”, and it still is.'],
        lines: [4, 5], state: { values: upto(2), lit: ['1,0'], found: ['2,1'], say: { at: '2,1', text: 'E = E: still 1' } }, facts: facts(3, '–'),
      },
      {
        label: 'The whole table', chip: 'Fill',
        body: ['The last cell covers both full words. A and T differ, so it’s 1 plus the smallest of its three neighbours, which is the 1 on its left.', 'SEA becomes EAT in two changes.'],
        lines: [11], state: { values: upto(3), lit: ['2,2', '2,3', '3,2'], found: ['3,3'], say: { at: '3,3', text: '1 + min(2, 3, 1) = 2' } }, facts: facts(4, 2),
      },
      {
        label: 'Which two changes', chip: 'Trace back',
        body: ['Walk back from the corner, each time to the cell the answer came from. A step left is an insert, a step up is a delete, and a diagonal step is a match or a replace.', 'Left: insert T. Then two matches, A and E. Then up: delete S. Two changes, and the table has told us which.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(n × m) for words of length n and m.' },
        state: { values: upto(3), found: WALK, dim: OTHERS, say: { at: '2,1', text: 'delete S, insert T' } }, facts: facts(4, 2, 'SEA → EA → EAT'),
      },
    ],
  };
})();
