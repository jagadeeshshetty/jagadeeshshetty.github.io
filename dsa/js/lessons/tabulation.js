(function () {
  const FIB = [0, 1, 1, 2, 3, 5, 8, 13];
  const upto = (n) => Object.fromEntries(FIB.slice(0, n).map((v, i) => [`0,${i}`, v]));
  const facts = (filled, note) => ({ rows: [{ k: 'Cells filled', small: 'of 8', v: filled, meter: filled / 8, active: true }, { k: 'Calls made', v: 1 }, { k: 'Additions', v: Math.max(0, filled - 2) }], note });

  Lessons.tabulation = {
    scene: (grid, svg) => Iso.Table(grid, svg, { rows: 1, cols: 8, across: ['0', '1', '2', '3', '4', '5', '6', '7'], down: ['fib'] }),
    side: { kind: 'facts', title: 'The table' },
    code: `
fib(n):
    table[0] ← 0
    table[1] ← 1
    for i from 2 to n:
        table[i] ← table[i − 1] + table[i − 2]
    return table[n]
`,
    steps: [
      {
        label: 'Start at the bottom', chip: 'Concept',
        body: ['Memoization begins with the big question and works down, saving answers on the way. <strong>Tabulation</strong> flips that: answer the smallest questions first, then build upwards.', 'There’s no recursion, just a table with one cell per subproblem, filled in an order that guarantees whatever a cell needs is already there.'],
        state: {}, facts: facts(0, 'One cell for each of fib(0) to fib(7).'),
      },
      {
        label: 'The base cases', chip: 'Setup',
        body: ['Two answers need no working: fib(0) is 0 and fib(1) is 1. Write them in.', 'They’re the same base cases the recursion had. Here they’re simply where the table begins.'],
        lines: [2, 3], state: { values: upto(2) }, facts: facts(2),
      },
      {
        label: 'Each from the two before', chip: 'Fill',
        body: ['fib(2) is fib(1) + fib(0). Both are already in the table, so it’s a single addition: 1.', 'Nothing was called and nothing was searched for. The two cells to its left were just read.'],
        lines: [4, 5], state: { values: upto(3), lit: ['0,0', '0,1'], say: { at: '0,2', text: '0 + 1 = 1' } }, facts: facts(3),
      },
      {
        label: 'Left to right', chip: 'Fill',
        body: ['Keep going along the row. Each new cell reads its two left-hand neighbours and adds them: 2, then 3, then 5.', 'The order matters. Working left to right means no cell is ever read before it’s been written.'],
        lines: [4, 5], state: { values: upto(6), lit: ['0,3', '0,4'], say: { at: '0,5', text: '2 + 3 = 5' } }, facts: facts(6),
      },
      {
        label: 'The answer is the last cell', chip: 'Result',
        body: ['Two more and the table is full: fib(7) is 13.', 'Eight cells and six additions. The plain recursive version, saving nothing, makes 41 calls for the same number.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(n) time: one pass along the table, constant work per cell.' },
        lines: [6], state: { values: upto(8), lit: ['0,5', '0,6'], found: ['0,7'], say: { at: '0,7', text: '5 + 8 = 13' } }, facts: facts(8),
      },
      {
        label: 'Keep only what you need', chip: 'Refine',
        body: ['Look at what each cell really read: just the two before it. Everything further left is never touched again.', 'So the whole table can shrink to two variables. A table makes it easy to see which cells are still needed; recursion hides it.'],
        note: { label: 'Memo or table?', text: 'Same idea, same speed. The table avoids deep recursion; the memo only solves the subproblems it actually meets.' },
        state: { values: upto(8), dim: ['0,0', '0,1', '0,2', '0,3', '0,4', '0,5'], lit: ['0,6'], found: ['0,7'] }, facts: facts(8, 'Memory: O(1) instead of O(n).'),
      },
    ],
  };
})();
