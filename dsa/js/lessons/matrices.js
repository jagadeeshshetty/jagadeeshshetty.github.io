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
        body: ['An array has one index. A <strong>matrix</strong>, or 2D array, has two: a row and a column. Images, game boards, spreadsheets and maps are all stored this way.', 'This one has 3 rows and 4 columns: twelve cells.'],
        state: { values: PLACES }, facts: facts('–', '–'),
      },
      {
        label: 'Two numbers find a cell', chip: 'Access',
        body: ['Give a row and a column and you have the cell: row 1, column 2. As with a plain array, nothing is searched. It is still O(1).'],
        state: { values: PLACES, lit: [...row(1), ...col(2)], found: ['1,2'], say: { at: '1,2', text: 'row 1, column 2' } }, facts: facts('1, 2', 6),
      },
      {
        label: 'Really one long row', chip: 'Storage',
        body: ['Memory has no second dimension. The rows are simply laid end to end: row 0, then row 1, then row 2.', 'So a cell’s real position is <strong>row × width + column</strong>. Row 1, column 2 is at 1 × 4 + 2 = 6, which is the number written on it.'],
        state: { values: PLACES, lit: row(1), say: { at: '1,3', text: 'row 1 is 4 to 7' } }, facts: facts('1, 2', 6, 'The number in each cell is its place in memory.'),
      },
      {
        label: 'Which way you walk matters', chip: 'Traverse',
        body: ['Walking along a row visits cells that sit side by side in memory. Walking down a column jumps four places each time.', 'Both visit every cell, but on a large matrix the row-by-row walk can be several times faster, because computers read memory in neighbouring chunks.'],
        note: { label: 'Rule of thumb', icon: 'bulb', text: 'Loop over rows on the outside, columns on the inside.' },
        state: { values: PLACES, lit: col(2), say: { at: '1,2', text: 'every fourth cell' } }, facts: facts('column 2', '2, 6, 10'),
      },
      {
        label: 'Neighbours', chip: 'Pattern',
        body: ['A cell’s neighbours are one step away in each direction: up, down, left, right. Add or subtract 1 from the row or the column.', 'That turns a grid into a graph without storing a single edge, which is how mazes, flood fills and many dynamic-programming tables are handled.'],
        state: { values: PLACES, lit: ['0,1', '2,1', '1,0', '1,2'], found: ['1,1'], say: { at: '1,1', text: 'four neighbours' } }, facts: facts('1, 1', 5, 'Check the edges: corner cells have only two.'),
      },
    ],
  };
})();
