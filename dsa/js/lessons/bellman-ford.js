(function () {
  const NODES = { a: { label: 'A', at: [0, 8] }, b: { label: 'B', at: [10, 1] }, c: { label: 'C', at: [10, 15] }, d: { label: 'D', at: [20, 8] } };
  const EDGES = [['b', 'd', 2], ['c', 'b', '−3'], ['a', 'b', 4], ['a', 'c', 5]];
  const NAMES = ['A', 'B', 'C', 'D'];
  const facts = (pass, dist, changed, note) => ({ rows: [{ k: 'Pass', v: pass }, ...NAMES.map((k, i) => ({ k, v: dist[i], active: changed.includes(k) }))], note });

  Lessons['bellman-ford'] = {
    scene: (grid, svg) => Iso.Graph(grid, svg, { nodes: NODES, edges: EDGES, directed: true }),
    side: { kind: 'facts', title: 'Best known distance from A' },
    code: `
bellman_ford(start):
    best[start] ← 0, every other ← ∞
    repeat (number of nodes − 1) times:
        for each edge u → v with weight w:
            if best[u] + w < best[v]:
                best[v] ← best[u] + w
    if any edge can still improve something:
        there's a negative cycle
`,
    steps: [
      {
        label: 'A road that pays', chip: 'Problem',
        body: ['Dijkstra’s algorithm settles the closest node and never revisits it. Here it would settle B at 4, by the direct road.', 'But C to B costs −3, so going round through C costs 5 − 3 = 2. With a negative edge, a longer route can be cheaper, and settling early gets it wrong.'],
        state: { lit: ['a'], say: { at: 'b', text: '4, or 2?' } }, facts: facts('–', ['–', '–', '–', '–'], []),
      },
      {
        label: 'Settle nothing', chip: 'Setup',
        body: ['<strong>Bellman–Ford</strong> never commits early. It begins the same way: A is 0, everything else infinity.', 'Then it goes through <em>every edge</em>, asking each one the same thing: does this edge give its far end a better distance? And it repeats that full pass over and over.'],
        lines: [2], state: { lit: ['a'], marks: { a: 0, b: '∞', c: '∞', d: '∞' } }, facts: facts(0, [0, '∞', '∞', '∞'], ['A']),
      },
      {
        label: 'Pass one', chip: 'Pass',
        body: ['B to D and C to B achieve nothing yet, since B and C are still infinite. A to B gives B a distance of 4, and A to C gives C 5.', 'After one pass, everything one edge from A is known.'],
        lines: [4, 5, 6], state: { found: ['a'], lit: ['b', 'c'], marks: { a: 0, b: 4, c: 5, d: '∞' }, hot: ['a-b', 'a-c'] }, facts: facts(1, [0, 4, 5, '∞'], ['B', 'C']),
      },
      {
        label: 'Pass two', chip: 'Pass',
        body: ['B to D: 4 + 2 gives D a distance of 6. Then C to B: 5 − 3 = 2, which beats 4, so B improves.', 'D’s 6 came from B’s old distance, so it’s already stale. Nobody goes back to correct it; the next pass will.'],
        lines: [4, 5, 6], state: { found: ['a'], lit: ['b', 'd'], marks: { a: 0, b: 2, c: 5, d: 6 }, hot: ['c-b', 'b-d'] }, facts: facts(2, [0, 2, 5, 6], ['B', 'D']),
      },
      {
        label: 'Pass three', chip: 'Pass',
        body: ['B to D again: 2 + 2 = 4, better than 6. Nothing else changes.', 'Every pass carries correct distances one edge further. The cheapest route to D is three edges long, so it needed three passes.'],
        lines: [4, 5, 6], state: { found: ['a'], lit: ['d'], marks: { a: 0, b: 2, c: 5, d: 4 }, hot: ['a-c', 'c-b', 'b-d'] }, facts: facts(3, [0, 2, 5, 4], ['D']),
      },
      {
        label: 'Slow, but never fooled', chip: 'Result',
        body: ['A cheapest route never needs more than (nodes − 1) edges, so that many passes always suffice.', 'Run one more pass. If something <em>still</em> improves, there’s a loop whose total is negative: circle it forever and the cost keeps dropping. Bellman–Ford is how you detect that.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(V × E). Dijkstra is far faster, so save this for graphs where an edge can be negative.' },
        lines: [7, 8], state: { found: ['a', 'b', 'c', 'd'], marks: { a: 0, b: 2, c: 5, d: 4 }, hot: ['a-c', 'c-b', 'b-d'], cold: ['a-b'] }, facts: facts(3, [0, 2, 5, 4], []),
      },
    ],
  };
})();
