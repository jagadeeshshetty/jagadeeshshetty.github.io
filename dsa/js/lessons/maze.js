(function () {
  const WALLS = ['1,0', '1,2', '1,3', '2,3', '3,0', '3,1'], EXIT = '3,3';
  // Walls are blank blocks; the trail squares carry markers 1, 2, 3…
  const trail = (...sq) => ({ ...Object.fromEntries(WALLS.map((k) => [k, ''])), [EXIT]: 'exit', ...Object.fromEntries(sq.map((k, i) => [k, k === EXIT ? 'exit' : String(i + 1)])) });
  const facts = (len, stepped, backed, note) => ({ rows: [{ k: 'Trail', small: 'squares', v: len, active: true }, { k: 'Squares stepped on', v: stepped }, { k: 'Backed out of', v: backed }], note });
  const ROUTE = ['0,0', '0,1', '1,1', '2,1', '2,2', '3,2', EXIT];

  Lessons.maze = {
    scene: (grid, svg) => Iso.Table(grid, svg, { rows: 4, cols: 4, across: ['0', '1', '2', '3'], down: ['row 0', 'row 1', 'row 2', 'row 3'] }),
    side: { kind: 'facts', title: 'The walk' },
    code: `
solve(square):
    if square is the exit: return yes
    put square on the trail
    for each neighbour: right, forward, left, back:
        if it is open and not on the trail:
            if solve(neighbour): return yes
    take square off the trail      // dead end
    return no
`,
    steps: [
      {
        label: 'A way through', chip: 'Problem',
        body: ['The plain blocks are walls. A walker stands on square 1 at the back-left and has to reach the exit at the front-right, moving one square at a time.', 'It cannot see the maze from above. All it can do is try a direction and find out.'],
        state: { values: trail('0,0'), lit: ['0,0'], found: [EXIT] }, facts: facts(1, 1, 0),
      },
      {
        label: 'Pick an order and keep to it', chip: 'Step',
        body: ['The rule: at every square try <strong>right</strong> first, then forward, then left, then back. Take the first way that is open, and leave a numbered marker on each square.', 'Right is open three times running. Then there is a wall ahead and nothing new on any side.'],
        lines: [3, 4, 5, 6], state: { values: trail('0,0', '0,1', '0,2', '0,3'), lit: ['0,0', '0,1', '0,2', '0,3'], found: [EXIT], say: { at: '0,3', text: 'dead end' } }, facts: facts(4, 4, 0),
      },
      {
        label: 'Back up to the last choice', chip: 'Backtrack',
        body: ['Pick up marker 4 and step back. Square 3 has no other way out either, so pick that up too.', 'Square 2 is different. Right has been tried, but <strong>forward</strong> has not, and it is open.'],
        lines: [7, 8], state: { values: trail('0,0', '0,1'), lit: ['0,0', '0,1'], found: [EXIT], say: { at: '0,1', text: 'forward is untried' } }, facts: facts(2, 4, 2),
      },
      {
        label: 'Carry on from there', chip: 'Step',
        body: ['Forward, and forward again. Now right is open once more, and right is always tried first.', 'The markers are numbered 3, 4, 5: the old 3 and 4 were picked up, so the trail only ever shows the way that is still alive.'],
        lines: [4, 5, 6], state: { values: trail(...ROUTE.slice(0, 5)), lit: ROUTE.slice(0, 5), found: [EXIT] }, facts: facts(5, 7, 2),
      },
      {
        label: 'Out', chip: 'Found',
        body: ['A wall to the right, so forward. Then right, onto the exit.', 'The trail left on the floor is the route: seven squares, start to finish. The dead end is not part of it.'],
        lines: [2], state: { values: trail(...ROUTE), found: ROUTE }, facts: facts(7, 9, 2),
      },
      {
        label: 'The same search everywhere', chip: 'Result',
        body: ['The trail is the recursion stack: each marker is one call still waiting for an answer. Picking a marker up is that call returning “no”.', 'Sudoku is the same search with digits in place of directions: write one in, carry on, and if a square has no digit left to try, rub out the last one and try the next.'],
        note: { label: 'Good to know', text: 'This finds a way out, not the shortest. For the shortest, use breadth-first search.' },
        state: { values: trail(...ROUTE), found: ROUTE }, facts: facts(7, 9, 2, 'One square, row 2 column 0, was never visited.'),
      },
    ],
  };
})();
