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
        label: 'Start from the bottom', chip: 'Concept',
        body: ['Memoization starts with the big question and works down, saving answers as it goes. <strong>Tabulation</strong> turns that round: answer the smallest questions first, and build up.', 'There is no recursion. There is just a table, with one cell for each subproblem, filled in an order that makes sure everything a cell needs is already there.'],
        state: {}, facts: facts(0, 'One cell for each of fib(0) to fib(7).'),
      },
      {
        label: 'The base cases', chip: 'Setup',
        body: ['Two answers need no working out: fib(0) is 0 and fib(1) is 1. Write them in.', 'These are the same base cases the recursion had. Here they are simply where the table starts.'],
        lines: [2, 3], state: { values: upto(2) }, facts: facts(2),
      },
      {
        label: 'Each from the two before', chip: 'Fill',
        body: ['fib(2) is fib(1) + fib(0). Both are already in the table, so it is one addition: 1.', 'Nothing was called and nothing was looked for. The two cells to its left were simply read.'],
        lines: [4, 5], state: { values: upto(3), lit: ['0,0', '0,1'], say: { at: '0,2', text: '0 + 1 = 1' } }, facts: facts(3),
      },
      {
        label: 'Left to right', chip: 'Fill',
        body: ['Carry on along the row. Each new cell reads its two neighbours on the left and adds them: 2, then 3, then 5.', 'The order matters. Going left to right means a cell is never read before it has been written.'],
        lines: [4, 5], state: { values: upto(6), lit: ['0,3', '0,4'], say: { at: '0,5', text: '2 + 3 = 5' } }, facts: facts(6),
      },
      {
        label: 'The answer is the last cell', chip: 'Result',
        body: ['Two more and the table is full: fib(7) is 13.', 'Eight cells, six additions. The recursive version, with nothing saved, makes 41 calls to get the same number.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(n) time: one pass along the table, constant work per cell.' },
        lines: [6], state: { values: upto(8), lit: ['0,5', '0,6'], found: ['0,7'], say: { at: '0,7', text: '5 + 8 = 13' } }, facts: facts(8),
      },
      {
        label: 'Keep only what you need', chip: 'Refine',
        body: ['Look at what each cell actually read: only the two before it. Everything further left is never used again.', 'So the whole table can be replaced by two variables. Seeing which cells are still needed is something a table makes easy, and recursion hides.'],
        note: { label: 'Memo or table?', text: 'Same idea, same speed. The table avoids deep recursion; the memo only solves the subproblems it meets.' },
        state: { values: upto(8), dim: ['0,0', '0,1', '0,2', '0,3', '0,4', '0,5'], lit: ['0,6'], found: ['0,7'] }, facts: facts(8, 'Memory: O(1) instead of O(n).'),
      },
    ],
  };
})();
