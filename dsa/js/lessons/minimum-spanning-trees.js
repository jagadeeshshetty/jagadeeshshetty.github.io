(function () {
  const NODES = { a: { label: 'A', at: [0, 8] }, b: { label: 'B', at: [9, 1] }, c: { label: 'C', at: [9, 15] }, d: { label: 'D', at: [19, 1] }, e: { label: 'E', at: [19, 15] } };
  const EDGES = [['a', 'b', 4], ['a', 'c', 1], ['c', 'b', 2], ['b', 'd', 3], ['c', 'e', 7], ['d', 'e', 1]];
  const SORTED = ['A–C 1', 'D–E 1', 'C–B 2', 'B–D 3', 'A–B 4', 'C–E 7'], ALL = ['a', 'b', 'c', 'd', 'e'], TREE = ['a-c', 'd-e', 'c-b', 'b-d'];
  const facts = (kept, skipped, total, note) => ({ rows: [{ k: 'Edges, cheapest first', chips: SORTED.map((text, i) => ({ text, tone: i < kept ? 'best' : skipped.includes(i) ? 'quiet' : '' })) }, { k: 'Cable laid', v: total, active: true }], note });

  Lessons['minimum-spanning-trees'] = {
    scene: (grid, svg) => Iso.Graph(grid, svg, { nodes: NODES, edges: EDGES }),
    side: { kind: 'facts', title: 'Kruskal’s algorithm' },
    code: `
spanning_tree(graph):
    sort the edges, cheapest first
    for each edge, in that order:
        if its two ends aren't connected yet:
            keep the edge   // union
        // otherwise it would close a loop: skip it
    stop once every node is connected
`,
    steps: [
      {
        label: 'Connect all, cheaply', chip: 'Problem',
        body: ['Five towns must be joined into one network. Cable can run along any road, at the cost shown. Which roads should we use so every town is connected and the total is as low as possible?', 'The answer never has a loop, because a loop always has one cable too many. So it’s a tree reaching every node: a <strong>minimum spanning tree</strong>.'],
        state: {}, facts: facts(0, [], 0),
      },
      {
        label: 'Cheapest edge first', chip: 'Step',
        body: ['Sort the roads by cost and work through them in order. The two cheapest cost 1 each: A to C and D to E. Neither makes a loop, so both stay.', 'That leaves two separate groups, plus B alone.'],
        lines: [2, 3, 4, 5], state: { hot: ['a-c', 'd-e'], found: ['a', 'c', 'd', 'e'] }, facts: facts(2, [], 2),
      },
      {
        label: 'Keep taking the cheapest', chip: 'Step',
        body: ['Next is C to B, at 2. B wasn’t connected to anything, so it stays. Then B to D, at 3: its ends lie in different groups, so it merges them.', 'Every town can now reach every other.'],
        lines: [4, 5], state: { hot: TREE, found: ALL }, facts: facts(4, [], 7),
      },
      {
        label: 'Skip anything that loops', chip: 'Step',
        body: ['A to B costs 4, but A and B are already linked through C, so it would just form a loop. Skip it, and the same for C to E.', '“Are these two already connected?” is precisely what union-find answers, which is why they’re used together.'],
        lines: [6], state: { hot: TREE, cold: ['a-b', 'c-e'], found: ALL, say: { at: 'b', text: 'A–B would make a loop' } }, facts: facts(4, [4, 5], 7),
      },
      {
        label: 'The cheapest network', chip: 'Result',
        body: ['Four edges link five towns, for a total of 7. No other set of roads connects everything for less.', 'Always taking the cheapest safe edge is a <strong>greedy</strong> approach, and here greed is provably correct.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(E log E), almost entirely the sorting.' },
        lines: [7], state: { hot: TREE, cold: ['a-b', 'c-e'], found: ALL }, facts: facts(4, [4, 5], 7, 'n towns always need n − 1 cables.'),
      },
    ],
  };
})();
