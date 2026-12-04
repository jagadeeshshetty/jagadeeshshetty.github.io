(function () {
  const LABELS = { top: '5', left: '7', right: '3', ll: '1', lr: '2', rl: '9', rr: '8' };
  const TREE = { top: '', left: 'L', right: 'R', ll: 'LL', lr: 'LR', rl: 'RL', rr: 'RR' };
  const facts = (greedy, gTotal, best, bTotal, note) => ({
    rows: [
      { k: 'Greedy path', chips: greedy.map((text) => ({ text })) },
      { k: 'Greedy total', v: gTotal, active: bTotal === '–' },
      { k: 'Best path', chips: best.length ? best.map((text) => ({ text, tone: 'best' })) : [{ text: 'not looked for', tone: 'quiet' }] },
      { k: 'Best total', v: bTotal, active: bTotal !== '–' },
    ],
    note,
  });

  Lessons['when-greedy-fails'] = {
    scene: (grid, svg) => Iso.Tree(grid, svg, { labels: LABELS, spread: [192.5, 96.25] }),
    side: { kind: 'facts', title: 'Two walks' },
    code: `
greedy_walk(node):
    total ← node.value
    while node has children:
        node ← the child with the bigger value
        total ← total + node.value
    return total

best_walk(node):
    if node is nothing: return 0
    return node.value + the larger of
        best_walk(node.left) and best_walk(node.right)
`,
    steps: [
      {
        label: 'Take the best on offer', chip: 'Concept',
        body: ['Every greedy algorithm has the same shape: at each step take whatever looks best right now, and never go back on it. That is what makes them fast, and simple to write.', 'Here is a test for the idea. Walk from the top node to the bottom, adding up the numbers you pass. The biggest total wins.'],
        state: { tree: TREE, lit: ['top'], say: { at: 'top', text: 'start with 5' } }, facts: facts([5], 5, [], '–'),
      },
      {
        label: 'The bigger number', chip: 'Step',
        body: ['Below the top are 7 and 3. Greedy does not hesitate: 7 is bigger. The total is 12.', 'The whole right-hand side of the tree has just been given up, without a look at what is in it.'],
        lines: [3, 4, 5], state: { tree: TREE, lit: ['top', 'left'], dim: ['right', 'rl', 'rr'], say: { at: 'left', text: '7 beats 3' } }, facts: facts([5, 7], 12, [], '–'),
      },
      {
        label: 'Stuck with what is left', chip: 'Step',
        body: ['Under 7 the choice is between 1 and 2. Greedy takes 2 and finishes with 14.', 'Every single choice was the best one available at the time.'],
        lines: [3, 4, 5, 6], state: { tree: TREE, lit: ['top', 'left', 'lr'], dim: ['right', 'rl', 'rr', 'll'], say: { at: 'lr', text: 'total 14' } }, facts: facts([5, 7, 2], 14, [], '–'),
      },
      {
        label: 'What it never saw', chip: 'Counterexample',
        body: ['Go right at the top instead. 3 looks like the worse choice, but it leads to 9: a total of 17.', 'Greedy missed it because the 9 was hidden behind a small number. One good-looking choice at the start closed off the best answer for good.'],
        state: { tree: TREE, found: ['top', 'right', 'rl'], lit: ['left', 'lr'], dim: ['ll', 'rr'], say: { at: 'rl', text: 'total 17' } }, facts: facts([5, 7, 2], 14, [5, 3, 9], 17),
      },
      {
        label: 'Looking at everything', chip: 'Fix',
        body: ['To be sure of the best, every path has to be accounted for. Work upwards: the best total from each node is its own number plus the better of its two children’s totals.', 'From 7 the best is 9. From 3 it is 12. So from the top it is 5 + 12 = 17. That is dynamic programming, and it looks at every node once.'],
        lines: [8, 9, 10, 11], state: { tree: TREE, found: ['top', 'right', 'rl'], marks: { ll: 1, lr: 2, rl: 9, rr: 8, left: 9, right: 12, top: 17 } }, facts: facts([5, 7, 2], 14, [5, 3, 9], 17),
      },
      {
        label: 'When greedy is right', chip: 'Rule of thumb',
        body: ['Greedy is only safe when you can argue that the best-looking choice is always part of <em>some</em> best answer. Earliest finish in interval scheduling passes that test. So do Huffman’s two rarest, and Kruskal’s cheapest edge.', 'Giving change with the largest coin first works for 1, 5, 10, 25 and fails for 1, 3, 4. Before trusting a greedy rule, hunt for a small case that breaks it.'],
        note: { label: 'If one turns up', icon: 'warn', text: 'Fall back on dynamic programming or backtracking: slower, but they consider every option.' },
        state: { tree: TREE, found: ['top', 'right', 'rl'], lit: ['left', 'lr'], dim: ['ll', 'rr'] }, facts: facts([5, 7, 2], 14, [5, 3, 9], 17),
      },
    ],
  };
})();
