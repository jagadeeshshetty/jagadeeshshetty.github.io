(function () {
  const N = 4, at = (r, c) => `${r},${c}`;
  // Queens in the first rows (one column per row); every square below that one of them attacks gets a ×.
  function board(...cols) {
    const values = {}, dim = [], found = [];
    cols.forEach((c, r) => { values[at(r, c)] = 'Q'; found.push(at(r, c)); });
    for (let r = cols.length; r < N; r++) for (let c = 0; c < N; c++) {
      if (cols.some((q, qr) => q === c || Math.abs(q - c) === r - qr)) { values[at(r, c)] = '×'; dim.push(at(r, c)); }
    }
    return { values, dim, found };
  }
  const facts = (placed, backed, note) => ({ rows: [{ k: 'Queens placed', small: 'of 4', v: placed, meter: placed / 4, active: true }, { k: 'Times backed up', v: backed }], note });

  Lessons['n-queens'] = {
    scene: (grid, svg) => Iso.Table(grid, svg, { rows: N, cols: N, across: ['a', 'b', 'c', 'd'], down: ['row 1', 'row 2', 'row 3', 'row 4'] }),
    side: { kind: 'facts', title: 'The search' },
    code: `
place(row):
    if row is past the last: a solution
    for each column in this row:
        if no queen attacks that square:
            put a queen there
            place(row + 1)
            take it off again    // backtrack
`,
    steps: [
      {
        label: 'Four queens, no attacks', chip: 'Problem',
        body: ['Place four queens on a 4 × 4 board so that no two share a row, a column or a diagonal.', 'Four queens can sit on sixteen squares in 1,820 ways. Backtracking finds a valid one while trying hardly any: one queen per row, and abandon a board the moment it can’t be finished.'],
        state: board(), facts: facts(0, 0),
      },
      {
        label: 'Place one, cross out its attacks', chip: 'Place',
        body: ['Put the first queen on the first square of row 1. Cross out every square below that it attacks: its column and its diagonal.', 'Those squares stay ruled out for as long as this queen stays.'],
        lines: [3, 4, 5], state: board(0), facts: facts(1, 0),
      },
      {
        label: 'The next row', chip: 'Place',
        body: ['Row 2 has two safe squares left. Take the first, c, and cross out what the new queen attacks.'],
        lines: [6], state: board(0, 2), facts: facts(2, 0),
      },
      {
        label: 'A dead end', chip: 'Dead end',
        body: ['Row 3 has no safe square at all. This board can never be completed, whatever happens in row 4.', 'So nothing more is tried on it. Everything that would have followed is skipped in one go: that’s what makes backtracking strong.'],
        lines: [4], state: { ...board(0, 2), say: { at: '2,1', text: 'nowhere is safe' } }, facts: facts(2, 0),
      },
      {
        label: 'Step back, try the next', chip: 'Backtrack',
        body: ['Lift the last queen and try the next square in its row, d. Now row 3 has a safe square, b. But then row 4 has none.', 'Both squares in row 2 have failed. The problem lies further back: with the very first queen.'],
        lines: [7], state: { ...board(0, 3, 1), say: { at: '3,2', text: 'nowhere is safe' } }, facts: facts(3, 1),
      },
      {
        label: 'A solution', chip: 'Result',
        body: ['Move the first queen to b and go again: d in row 2, a in row 3, c in row 4. Four queens, and none attacks another.', 'It took only a handful of placements, because each dead end was dropped as soon as it appeared.'],
        note: { label: 'The pattern', text: 'Choose, check, go deeper; when stuck, undo the last choice and try the next. Sudoku, mazes and timetables are solved the same way.' },
        lines: [2], state: board(1, 3, 0, 2), facts: facts(4, 3, 'b, d, a, c.'),
      },
    ],
  };
})();
