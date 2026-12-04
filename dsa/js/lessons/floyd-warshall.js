(function () {
  const I = '∞';
  const T0 = [[0, 3, 7, I], [I, 0, 1, I], [I, I, 0, 2], [2, I, I, 0]];
  const T1 = [[0, 3, 7, I], [I, 0, 1, I], [I, I, 0, 2], [2, 5, 9, 0]];
  const T2 = [[0, 3, 4, I], [I, 0, 1, I], [I, I, 0, 2], [2, 5, 6, 0]];
  const T3 = [[0, 3, 4, 6], [I, 0, 1, 3], [I, I, 0, 2], [2, 5, 6, 0]];
  const T4 = [[0, 3, 4, 6], [5, 0, 1, 3], [4, 7, 0, 2], [2, 5, 6, 0]];
  const cells = (t) => Object.fromEntries(t.flatMap((row, r) => row.map((v, c) => [`${r},${c}`, v])));
  const SELF = ['0,0', '1,1', '2,2', '3,3'], routes = (t) => t.flat().filter((v) => v !== I).length - 4;
  const facts = (via, t, note) => ({
    rows: [
      { k: 'Roads', chips: ['A→B 3', 'A→C 7', 'B→C 1', 'C→D 2', 'D→A 2'].map((text) => ({ text })) },
      { k: 'Stopovers allowed', chips: via.length ? via.map((text) => ({ text })) : [{ text: 'none', tone: 'quiet' }], active: true },
      { k: 'Pairs with a route', small: 'of 12', v: routes(t), meter: routes(t) / 12 },
    ],
    note,
  });

  Lessons['floyd-warshall'] = {
    scene: (grid, svg) => Iso.Table(grid, svg, { rows: 4, cols: 4, across: ['A', 'B', 'C', 'D'], down: ['from A', 'from B', 'from C', 'from D'] }),
    side: { kind: 'facts', title: 'The search' },
    code: `
all_pairs(graph):
    dist[i][j] ← the road from i to j, or ∞
    dist[i][i] ← 0
    for each node k:              // one more stopover allowed
        for each node i:
            for each node j:
                if dist[i][k] + dist[k][j] < dist[i][j]:
                    dist[i][j] ← dist[i][k] + dist[k][j]
`,
    steps: [
      {
        label: 'Every pair at once', chip: 'Problem',
        body: ['Dijkstra and Bellman–Ford give the distances from <em>one</em> start. A route planner wants the whole table: from every town to every other.', 'Start with what is certain: the direct roads. Each row is where a journey starts and each column where it ends. No road means infinity.'],
        lines: [2, 3], state: { values: cells(T0), dim: SELF, say: { at: '0,1', text: 'A to B: 3' } }, facts: facts([], T0),
      },
      {
        label: 'Allow one stopover', chip: 'Step',
        body: ['Now let journeys pass through A. For each pair, compare what is in the table with going to A and on from there.', 'Only D has a road into A. D to A is 2 and A to B is 3, so D to B is 5. The same way, D to C is 2 + 7 = 9.'],
        lines: [4, 5, 6, 7, 8], state: { values: cells(T1), dim: SELF, lit: ['3,0', '0,1'], found: ['3,1', '3,2'], say: { at: '3,1', text: '2 + 3 = 5' } }, facts: facts(['A'], T1),
      },
      {
        label: 'Then a second', chip: 'Step',
        body: ['Allow B as well. A to C was 7 by the direct road. Through B it is 3 + 1 = 4, so the 7 is replaced.', 'D to C improves too, from 9 to 6. That route goes D, A, B, C: it uses the stopover at A found a moment ago.'],
        lines: [7, 8], state: { values: cells(T2), dim: SELF, lit: ['0,1', '1,2'], found: ['0,2', '3,2'], say: { at: '0,2', text: '3 + 1 beats 7' } }, facts: facts(['A', 'B'], T2),
      },
      {
        label: 'And a third', chip: 'Step',
        body: ['Allow C. A to C is 4 and C to D is 2, so A can reach D at last, for 6. B reaches D for 1 + 2 = 3.', 'Each round only ever asks one question of each pair: is it better to go through the new town?'],
        lines: [7, 8], state: { values: cells(T3), dim: SELF, lit: ['0,2', '2,3'], found: ['0,3', '1,3'], say: { at: '0,3', text: '4 + 2 = 6' } }, facts: facts(['A', 'B', 'C'], T3),
      },
      {
        label: 'The last town fills the table', chip: 'Step',
        body: ['Allow D, the town with the road back to A. B to D is 3 and D to A is 2: B to A is 5. C gets to A for 4, and to B for 7.', 'Every town may now be a stopover, so every entry is a true shortest distance.'],
        lines: [7, 8], state: { values: cells(T4), dim: SELF, lit: ['1,3', '3,0'], found: ['1,0', '2,0', '2,1'], say: { at: '1,0', text: '3 + 2 = 5' } }, facts: facts(['A', 'B', 'C', 'D'], T4),
      },
      {
        label: 'Three loops', chip: 'Result',
        body: ['That is the whole algorithm: for each stopover, for each start, for each end, one comparison. It is dynamic programming, and the table after round k holds the best routes that use only the first k towns in between.', 'Negative roads are fine, as long as no loop has a negative total.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(V³) time, O(V²) memory. Good up to a few hundred nodes; beyond that, run Dijkstra from each one.' },
        state: { values: cells(T4), dim: SELF }, facts: facts(['A', 'B', 'C', 'D'], T4),
      },
    ],
  };
})();
