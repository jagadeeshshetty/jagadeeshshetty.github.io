(function () {
  const NODES = { a: { label: 'A', at: [0, 8] }, b: { label: 'B', at: [8, 2] }, c: { label: 'C', at: [16, 8] }, d: { label: 'D', at: [8, 14] }, e: { label: 'E', at: [23, 2] } };
  const EDGES = [['a', 'b'], ['b', 'c'], ['c', 'e'], ['c', 'd'], ['d', 'b']];
  const chips = (xs) => (xs.length ? xs.map((text) => ({ text })) : [{ text: 'none', tone: 'quiet' }]);
  const facts = (path, done, cycle, note) => ({ rows: [{ k: 'On the path', chips: chips(path), active: true }, { k: 'Finished', chips: chips(done) }, { k: 'Cycle', v: cycle }], note });

  Lessons['cycle-detection'] = {
    scene: (grid, svg) => Iso.Graph(grid, svg, { nodes: NODES, edges: EDGES, directed: true }),
    side: { kind: 'facts', title: 'The search' },
    code: `
has_cycle(node):
    add node to the path
    for each arrow node → next:
        if next is on the path: return yes
        if next is new and has_cycle(next): return yes
    remove node from the path, mark it finished
    return no
`,
    steps: [
      {
        label: 'Going in circles', chip: 'Problem',
        body: ['If job B waits on D, D waits on C and C waits on B, none of them can ever begin. A loop like that is a <strong>cycle</strong>.', 'A build system must reject it, a spreadsheet must flag a circular reference, and a topological sort has no answer. So: does this graph contain one?'],
        state: {}, facts: facts([], [], '–'),
      },
      {
        label: 'Track the way you came', chip: 'Step',
        body: ['Search depth-first from A and keep a record of the <strong>path</strong>: the nodes between the start and where you are now.', 'A, then B, then C. All three are on the path.'],
        lines: [2, 3], state: { lit: ['a', 'b', 'c'], hot: ['a-b', 'b-c'], tour: [{ to: 'a' }, { to: 'b', from: 'a' }, { to: 'c', from: 'b' }] }, facts: facts(['A', 'B', 'C'], [], '–'),
      },
      {
        label: 'Dead ends are fine', chip: 'Step',
        body: ['From C, try E. No arrows leave it, so there’s nothing further to find. Mark it finished and step back to C.', 'E leaves the path. A finished node can never be part of a loop through where you stand now.'],
        lines: [6, 7], state: { lit: ['a', 'b', 'c'], dim: ['e'], hot: ['a-b', 'b-c'], cold: ['c-e'], tour: [{ to: 'e', from: 'c' }, { to: 'c', from: 'e' }], say: { at: 'e', text: 'finished' } }, facts: facts(['A', 'B', 'C'], ['E'], '–'),
      },
      {
        label: 'An arrow back to the path', chip: 'Found',
        body: ['C’s other arrow leads to D, and D’s arrow leads to B. But B is <em>on the path</em>: it’s one of the nodes that brought us here.', 'So there’s a way from B to D, and now an arrow from D back to B. That’s a cycle: B, C, D and round again.'],
        lines: [4], state: { lit: ['a'], found: ['b', 'c', 'd'], dim: ['e'], hot: ['b-c', 'c-d', 'd-b'], cold: ['c-e'], tour: [{ to: 'd', from: 'c' }, { to: 'b', from: 'd' }], say: { at: 'b', text: 'already on the path' } }, facts: facts(['A', 'B', 'C', 'D'], ['E'], 'B → C → D → B'),
      },
      {
        label: 'Seen isn’t enough', chip: 'Result',
        body: ['The rule needs three kinds of node: new, on the path, and finished. Meeting a finished node again does no harm, it’s just two routes to one place, like a diamond. Only an arrow to a node still on the path closes a loop.', 'Without arrows, with plain edges, it’s simpler: any visited node other than the one you just left means a cycle.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(V + E): a single depth-first search.' },
        state: { found: ['b', 'c', 'd'], dim: ['a', 'e'], hot: ['b-c', 'c-d', 'd-b'], cold: ['a-b', 'c-e'] }, facts: facts([], [], 'B → C → D → B'),
      },
    ],
  };
})();
