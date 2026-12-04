(function () {
  const SAME = [[0, 0, 0, 0, 0], [0, 0, 0, 1, 1], [0, 1, 1, 1, 1], [0, 1, 2, 2, 2]];
  const rows = (n) => Object.fromEntries(SAME.slice(0, n).flatMap((row, r) => row.map((v, c) => [`${r},${c}`, v])));
  const ALL = Object.keys(rows(4)), except = (...keep) => ALL.filter((k) => !keep.includes(k));
  const WALK = ['3,4', '3,3', '3,2', '2,1', '1,0'];
  const facts = (filled, best, note) => ({ rows: [{ k: 'First word', v: 'TAN' }, { k: 'Second word', v: 'ANTS' }, { k: 'Rows filled', small: 'of 4', v: filled, meter: filled / 4 }, { k: 'Longest so far', v: best, active: true }], note });

  Lessons.sequences = {
    scene: (grid, svg) => Iso.Table(grid, svg, { rows: 4, cols: 5, across: ['–', 'A', 'N', 'T', 'S'], down: ['–', 'T', 'TA', 'TAN'] }),
    side: { kind: 'facts', title: 'Two words' },
    code: `
longest_common(a, b):
    same[0][any j] ← 0,  same[any i][0] ← 0
    for i from 1 to length of a:
        for j from 1 to length of b:
            if a[i] = b[j]:
                same[i][j] ← same[i − 1][j − 1] + 1
            else:
                same[i][j] ← the larger of
                    same[i − 1][j] and same[i][j − 1]
    return same[last i][last j]
`,
    steps: [
      {
        label: 'What two sequences share', chip: 'Problem',
        body: ['How alike are TAN and ANTS? One measure is their <strong>longest common subsequence</strong>: the longest run of letters that appears in both, in the same order, though not necessarily side by side. Here it is AN.', 'The table asks the question of every pair of beginnings: a row for each start of TAN, a column for each start of ANTS. Against an empty word, nothing is shared: 0.'],
        note: { label: 'Where you meet it', text: 'File comparison, spell checking, matching DNA.' },
        lines: [2], state: { values: rows(1) }, facts: facts(1, 0),
      },
      {
        label: 'When the letters match', chip: 'Rule one',
        body: ['Row T. Against A and against AN, T matches nothing: 0. Against ANT, the last letters are the same: T and T.', 'A match extends whatever the two words shared <em>before</em> those letters. That is the cell up and to the left, plus one: 0 + 1.'],
        lines: [5, 6], state: { values: rows(2), lit: ['0,2'], found: ['1,3'], say: { at: '1,3', text: 'T = T: 0 + 1' } }, facts: facts(2, 1),
      },
      {
        label: 'When they differ', chip: 'Rule two',
        body: ['Row TA, column A: a match again, so 1. Now the next cell, TA against AN. The last letters, A and N, differ, so one of them is no help.', 'Drop one or the other and take the better result: the cell above, or the cell to the left. Here, 1.'],
        lines: [7, 8, 9], state: { values: rows(3), lit: ['1,2', '2,1'], found: ['2,2'], say: { at: '2,2', text: 'A ≠ N: max(0, 1)' } }, facts: facts(3, 1),
      },
      {
        label: 'Fill the table', chip: 'Fill',
        body: ['Row TAN. Against AN, N matches N, and before those letters the words shared 1: so 2. After that the letters differ, and the 2 is carried along.', 'The bottom-right cell covers both whole words. The longest common subsequence has length 2.'],
        lines: [10], state: { values: rows(4), lit: ['2,1'], found: ['3,2', '3,4'], say: { at: '3,2', text: 'N = N: 1 + 1' } }, facts: facts(4, 2),
      },
      {
        label: 'Read the letters back', chip: 'Trace back',
        body: ['To recover the letters, walk back from the corner. Where the letters differ, step to whichever neighbour holds the same number. Where they match, that letter is part of the answer: step diagonally.', 'The walk passes two matches, N and then A. Read in order: AN.'],
        state: { values: rows(4), found: WALK, dim: except(...WALK), say: { at: '2,1', text: 'A, then N' } }, facts: facts(4, 'AN'),
      },
      {
        label: 'One pattern, many problems', chip: 'Result',
        body: ['Twenty cells, each filled by looking at three neighbours. Comparing every subsequence of one word with the other would double with every letter.', 'Change the rule in the cell and the same table measures other things: the fewest edits to turn one word into another, or the best way to line up two genes.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(n × m) for words of length n and m.' },
        state: { values: rows(4), found: ['3,4'] }, facts: facts(4, 'AN', 'Longest common subsequence: AN.'),
      },
    ],
  };
})();
