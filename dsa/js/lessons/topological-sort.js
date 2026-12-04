(function () {
  const NODES = { a: { label: 'A', at: [0, 2] }, b: { label: 'B', at: [0, 13] }, c: { label: 'C', at: [9, 5] }, d: { label: 'D', at: [9, 16] }, e: { label: 'E', at: [18, 3] }, f: { label: 'F', at: [22, 13] } };
  const EDGES = [['a', 'c'], ['b', 'c'], ['b', 'd'], ['c', 'e'], ['d', 'f'], ['e', 'f']];
  const facts = (order, ready, note) => ({
    rows: [
      { k: 'Order so far', chips: order.length ? order.map((text) => ({ text, tone: 'best' })) : [{ text: 'nothing yet', tone: 'quiet' }], active: true },
      { k: 'Ready now', chips: ready.length ? ready.map((text) => ({ text })) : [{ text: 'nothing', tone: 'quiet' }] },
    ],
    note,
  });
  const ALL = ['a-c', 'b-c', 'b-d', 'c-e', 'd-f', 'e-f'];

  Lessons['topological-sort'] = {
    scene: (grid, svg) => Iso.Graph(grid, svg, { nodes: NODES, edges: EDGES, directed: true }),
    side: { kind: 'facts', title: 'The order' },
    code: `
topological_order(graph):
    count the arrows coming into each node
    ready ← every node with none
    while ready isn't empty:
        take a node from ready and append it to the order
        for each node it points to:
            that node has one fewer arrow coming in
            if it has none left: add it to ready
    if a node was never taken: there's a loop
`,
    steps: [
      {
        label: 'What has to come first', chip: 'Problem',
        body: ['Six jobs, some depending on others: an arrow from A to C means A must finish before C can begin. Think of courses with prerequisites, build steps, or getting dressed.', 'A <strong>topological order</strong> lines the jobs up so every arrow points forwards: no job appears before something it relies on.'],
        state: {}, facts: facts([], []),
      },
      {
        label: 'Count what each waits on', chip: 'Setup',
        body: ['For each job, count the arrows coming <em>in</em>: how many things it’s still waiting for.', 'A and B wait for nothing, so they can start straight away.'],
        lines: [2, 3], state: { marks: { a: 0, b: 0, c: 2, d: 1, e: 1, f: 2 }, lit: ['a', 'b'] }, facts: facts([], ['A', 'B']),
      },
      {
        label: 'Do a ready one', chip: 'Step',
        body: ['Do A. Everything A pointed to now waits on one thing fewer: C goes from 2 to 1.', 'C is still waiting for B, so it isn’t ready yet.'],
        lines: [5, 6, 7], state: { found: ['a'], cold: ['a-c'], marks: { b: 0, c: 1, d: 1, e: 1, f: 2 }, lit: ['b'] }, facts: facts(['A'], ['B']),
      },
      {
        label: 'Finishing unlocks others', chip: 'Step',
        body: ['Do B. Its arrows lead to C and D, and both drop to zero.', 'Two more jobs just became ready. Nothing had to be searched for: finishing B is what revealed them.'],
        lines: [7, 8], state: { found: ['a', 'b'], cold: ['a-c', 'b-c', 'b-d'], marks: { c: 0, d: 0, e: 1, f: 2 }, lit: ['c', 'd'] }, facts: facts(['A', 'B'], ['C', 'D']),
      },
      {
        label: 'Keep going', chip: 'Step',
        body: ['Do C, which unlocks E. Do D, which leaves F waiting on one thing. Do E, and F is unlocked.', 'When several jobs are ready, any of them can go first, so there’s usually more than one valid order.'],
        lines: [4, 5], state: { found: ['a', 'b', 'c', 'd', 'e'], cold: ALL, marks: { f: 0 }, lit: ['f'] }, facts: facts(['A', 'B', 'C', 'D', 'E'], ['F']),
      },
      {
        label: 'All arrows point forwards', chip: 'Result',
        body: ['F goes last. The order is A, B, C, D, E, F, and every dependency is honoured.', 'If jobs were left over with none ready, they’d be waiting on one another in a circle: a loop, with no possible order. So this also detects dependency loops.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(V + E): each job is taken once and each arrow counted off once.' },
        lines: [9], state: { found: ['a', 'b', 'c', 'd', 'e', 'f'], hot: ALL }, facts: facts(['A', 'B', 'C', 'D', 'E', 'F'], [], 'Only possible on a graph without loops.'),
      },
    ],
  };
})();
