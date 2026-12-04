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
        label: 'What must come first', chip: 'Problem',
        body: ['Six jobs, and some depend on others: an arrow from A to C means A has to be finished before C can start. Courses with prerequisites, steps in a build, getting dressed.', 'A <strong>topological order</strong> is a way to line the jobs up so that every arrow points forwards. No job comes before something it depends on.'],
        state: {}, facts: facts([], []),
      },
      {
        label: 'Count what each waits for', chip: 'Setup',
        body: ['For every job, count the arrows coming <em>in</em>: how many things it is still waiting for.', 'A and B are waiting for nothing. They can be done right away.'],
        lines: [2, 3], state: { marks: { a: 0, b: 0, c: 2, d: 1, e: 1, f: 2 }, lit: ['a', 'b'] }, facts: facts([], ['A', 'B']),
      },
      {
        label: 'Do one that is ready', chip: 'Step',
        body: ['Do A. Everything A pointed at now has one thing fewer to wait for: C drops from 2 to 1.', 'C is still waiting for B, so it is not ready yet.'],
        lines: [5, 6, 7], state: { found: ['a'], cold: ['a-c'], marks: { b: 0, c: 1, d: 1, e: 1, f: 2 }, lit: ['b'] }, facts: facts(['A'], ['B']),
      },
      {
        label: 'Finishing frees others', chip: 'Step',
        body: ['Do B. Its arrows go to C and D, and both drop to zero.', 'Two more jobs have just become ready. Nothing was searched for: finishing B is what revealed them.'],
        lines: [7, 8], state: { found: ['a', 'b'], cold: ['a-c', 'b-c', 'b-d'], marks: { c: 0, d: 0, e: 1, f: 2 }, lit: ['c', 'd'] }, facts: facts(['A', 'B'], ['C', 'D']),
      },
      {
        label: 'Keep going', chip: 'Step',
        body: ['Do C, which frees E. Do D, which leaves F waiting for one thing. Do E, and F is free.', 'Whenever more than one job is ready, either may go first. There is usually more than one valid order.'],
        lines: [4, 5], state: { found: ['a', 'b', 'c', 'd', 'e'], cold: ALL, marks: { f: 0 }, lit: ['f'] }, facts: facts(['A', 'B', 'C', 'D', 'E'], ['F']),
      },
      {
        label: 'Every arrow points forwards', chip: 'Result',
        body: ['F is last. The order is A, B, C, D, E, F, and every dependency is respected.', 'If jobs were left over with nothing ready, they would be waiting on each other in a circle: a loop, and no order exists. So this is also how dependency loops are detected.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(V + E): every job is taken once and every arrow is counted off once.' },
        lines: [9], state: { found: ['a', 'b', 'c', 'd', 'e', 'f'], hot: ALL }, facts: facts(['A', 'B', 'C', 'D', 'E', 'F'], [], 'Only possible on a graph without loops.'),
      },
    ],
  };
})();
