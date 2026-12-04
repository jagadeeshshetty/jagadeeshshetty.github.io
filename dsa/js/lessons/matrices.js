(function () {
  const ROWS = 3, COLS = 4;
  const PLACES = Object.fromEntries(Array.from({ length: ROWS * COLS }, (_, i) => [`${Math.floor(i / COLS)},${i % COLS}`, i]));
  const row = (r) => Array.from({ length: COLS }, (_, c) => `${r},${c}`);
  const col = (c) => Array.from({ length: ROWS }, (_, r) => `${r},${c}`);
  const facts = (cell, place, note) => ({
    rows: [{ k: 'Size', v: '3 rows × 4 columns' }, { k: 'Cell', v: cell }, { k: 'Place in memory', small: 'row × 4 + column', v: place, active: true }],
    note,
  });

  Lessons.matrices = {
    scene: (grid, svg) => Iso.Table(grid, svg, { rows: ROWS, cols: COLS, across: ['0', '1', '2', '3'], down: ['row 0', 'row 1', 'row 2'] }),
    side: { kind: 'facts', title: 'Finding a cell' },
    steps: [
      {
        label: 'Rows and columns', chip: 'Concept',
        body: ['A plain array has one index. A <strong>matrix</strong>, or 2D array, has two: a row and a column. Images, game boards, spreadsheets and maps are all kept this way.', 'This one is 3 rows by 4 columns: twelve cells.'],
        state: { values: PLACES }, facts: facts('–', '–'),
      },
      {
        label: 'Two numbers pick a cell', chip: 'Access',
        body: ['Name a row and a column and you’ve got the cell: row 1, column 2. Just like a plain array, nothing is searched. Still O(1).'],
        state: { values: PLACES, lit: [...row(1), ...col(2)], found: ['1,2'], say: { at: '1,2', text: 'row 1, column 2' } }, facts: facts('1, 2', 6),
      },
      {
        label: 'Secretly one long row', chip: 'Storage',
        body: ['Memory has no second dimension. The rows are just placed end to end: row 0, then row 1, then row 2.', 'So a cell’s true position is <strong>row × width + column</strong>. Row 1, column 2 sits at 1 × 4 + 2 = 6, the number printed on it.'],
        state: { values: PLACES, lit: row(1), say: { at: '1,3', text: 'row 1 is 4 to 7' } }, facts: facts('1, 2', 6, 'Each cell’s number is its place in memory.'),
      },
      {
        label: 'The walking order matters', chip: 'Traverse',
        body: ['Going along a row visits cells that are neighbours in memory. Going down a column jumps four places every time.', 'Both reach every cell, but on a big matrix the row-by-row walk can be several times faster, because computers fetch memory in neighbouring chunks.'],
        note: { label: 'Rule of thumb', icon: 'bulb', text: 'Rows in the outer loop, columns in the inner one.' },
        state: { values: PLACES, lit: col(2), say: { at: '1,2', text: 'every fourth cell' } }, facts: facts('column 2', '2, 6, 10'),
      },
      {
        label: 'Neighbours', chip: 'Pattern',
        body: ['A cell’s neighbours are one step away in each direction: up, down, left and right. Add or subtract 1 from the row or the column.', 'That makes a grid into a graph without storing a single edge, which is how mazes, flood fills and many dynamic-programming tables work.'],
        state: { values: PLACES, lit: ['0,1', '2,1', '1,0', '1,2'], found: ['1,1'], say: { at: '1,1', text: 'four neighbours' } }, facts: facts('1, 1', 5, 'Mind the edges: corner cells have only two.'),
      },
    ],
  };
})();
