(function () {
  const WAYS = [[1, 1, 1, 1], [1, 2, 3, 4], [1, 3, 6, 10]];
  const where = (keep) => Object.fromEntries(WAYS.flatMap((row, r) => row.map((v, c) => [`${r},${c}`, v]).filter((_, c) => keep(r, c))));
  const facts = (filled, routes, note) => ({ rows: [{ k: 'Grid', v: '3 × 4' }, { k: 'Squares filled', small: 'of 12', v: filled, meter: filled / 12 }, { k: 'Routes to the far corner', v: routes, active: true }], note });

  Lessons['grid-paths'] = {
    scene: (grid, svg) => Iso.Table(grid, svg, { rows: 3, cols: 4, across: ['0', '1', '2', '3'], down: ['row 0', 'row 1', 'row 2'] }),
    side: { kind: 'facts', title: 'Progress' },
    code: `
count_paths(rows, cols):
    ways[0][any c] ← 1, ways[any r][0] ← 1
    for r from 1 to rows − 1:
        for c from 1 to cols − 1:
            ways[r][c] ← ways[r − 1][c] + ways[r][c − 1]
    return ways[last r][last c]
`,
    steps: [
      {
        label: 'Only right, only forward', chip: 'Problem',
        body: ['A robot stands on the back-left square of a 3 × 4 grid. It can step one square right or one square forward, never back. How many different routes lead it to the opposite corner?', 'Begin with what’s certain: there’s exactly one way to be where it already stands.'],
        state: { values: where((r, c) => r === 0 && c === 0), say: { at: '0,0', text: 'start' } }, facts: facts(1, '–'),
      },
      {
        label: 'The edges are easy', chip: 'Base case',
        body: ['Along the back row the robot can only have kept moving right. Down the left column it can only have kept moving forward.', 'So there’s one route to each of those squares.'],
        lines: [2], state: { values: where((r, c) => r === 0 || c === 0) }, facts: facts(6, '–'),
      },
      {
        label: 'From behind or from the left', chip: 'Rule',
        body: ['Every other square can be entered in just two ways: from the square behind it, or from the square on its left.', 'So its routes are the routes to those two, added together. For this square, 1 + 1 = 2.'],
        lines: [5], state: { values: where((r, c) => r === 0 || c === 0 || (r === 1 && c === 1)), lit: ['0,1', '1,0'], found: ['1,1'], say: { at: '1,1', text: '1 + 1 = 2' } }, facts: facts(7, '–'),
      },
      {
        label: 'Fill the row', chip: 'Step',
        body: ['Continue along the row. Each square adds the one behind it and the one on its left, both already filled in.', '2 + 1 = 3, then 3 + 1 = 4.'],
        lines: [3, 4, 5], state: { values: where((r, c) => r < 2 || c === 0), lit: ['0,3', '1,2'], found: ['1,3'], say: { at: '1,3', text: '1 + 3 = 4' } }, facts: facts(9, '–'),
      },
      {
        label: 'The far corner', chip: 'Step',
        body: ['The front row goes the same way: 3, then 6, then the corner: 4 from behind plus 6 from the left.', 'Ten routes.'],
        lines: [5, 6], state: { values: where(() => true), lit: ['1,3', '2,2'], found: ['2,3'], say: { at: '2,3', text: '4 + 6 = 10' } }, facts: facts(12, 10),
      },
      {
        label: 'One table, many questions', chip: 'Result',
        body: ['Each square was filled once, from two neighbours. The same table copes with the usual variations.', 'A blocked square just gets 0. If squares have costs and you want the cheapest route, take the <em>smaller</em> of the two neighbours instead of adding them.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(rows × columns) time. Only the previous row is ever read, so one row of memory is enough.' },
        state: { values: where(() => true), found: ['2,3'] }, facts: facts(12, 10),
      },
    ],
  };
})();
