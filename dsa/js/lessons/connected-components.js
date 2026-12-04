(function () {
  const NODES = { a: { label: 'A', at: [0, 5] }, b: { label: 'B', at: [7, 0] }, c: { label: 'C', at: [7, 10] }, d: { label: 'D', at: [15, 1] }, e: { label: 'E', at: [15, 11] }, f: { label: 'F', at: [23, 6] } };
  const EDGES = [['a', 'b'], ['a', 'c'], ['b', 'c'], ['d', 'e']];
  const facts = (groups, note) => ({ rows: [{ k: 'Groups found', chips: groups.length ? groups.map((text) => ({ text })) : [{ text: 'none yet', tone: 'quiet' }], active: true }, { k: 'How many', v: groups.length }], note });
  const ALL = ['a', 'b', 'c', 'd', 'e', 'f'], MARKS = { a: 1, b: 1, c: 1, d: 2, e: 2, f: 3 }, HOT = ['a-b', 'a-c', 'd-e'];

  Lessons['connected-components'] = {
    scene: (grid, svg) => Iso.Graph(grid, svg, { nodes: NODES, edges: EDGES }),
    side: { kind: 'facts', title: 'The pieces' },
    code: `
components(graph):
    count ← 0
    for each node:
        if it has no label yet:
            count ← count + 1
            spread out from it, giving everything
            it reaches the label count
    return count
`,
    steps: [
      {
        label: 'How many pieces?', chip: 'Problem',
        body: ['A graph doesn’t have to be in one piece. This one obviously isn’t, but a program can’t see that at a glance: all it has is a list of edges.', 'Each piece, where every node can reach every other, is a <strong>connected component</strong>.'],
        state: {}, facts: facts([]),
      },
      {
        label: 'Spread from any node', chip: 'Step',
        body: ['Take a node without a label, A, and search outwards from it, breadth-first or depth-first, either works. Everything it reaches gets label 1.', 'The search stops on its own when the piece runs out.'],
        lines: [3, 4, 5, 6, 7], state: { found: ['a', 'b', 'c'], marks: { a: 1, b: 1, c: 1 }, hot: ['a-b', 'a-c'], tour: [{ to: 'a' }, { to: 'b', from: 'a' }, { to: 'c', from: 'a' }] }, facts: facts(['A B C']),
      },
      {
        label: 'Next without a label', chip: 'Step',
        body: ['Keep going down the node list. B and C have labels, so skip them. D doesn’t: it begins piece 2, and searching from it finds E.'],
        lines: [3, 4, 5], state: { found: ['a', 'b', 'c'], lit: ['d', 'e'], marks: { a: 1, b: 1, c: 1, d: 2, e: 2 }, hot: HOT, tour: [{ to: 'd' }, { to: 'e' }] }, facts: facts(['A B C', 'D E']),
      },
      {
        label: 'A piece of one', chip: 'Step',
        body: ['F has no label and no edges. It’s a component on its own: piece 3.'],
        lines: [5], state: { found: ['a', 'b', 'c', 'd', 'e'], lit: ['f'], marks: MARKS, hot: HOT, say: { at: 'f', text: 'by itself' } }, facts: facts(['A B C', 'D E', 'F']),
      },
      {
        label: 'The paint bucket', chip: 'Result',
        body: ['Three pieces. Each node was labelled once and each edge checked twice.', 'On a grid, where a cell’s neighbours are the cells next to it, this is <strong>flood fill</strong>: the paint-bucket tool, counting islands on a map, finding the rooms in a floor plan.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(V + E). Union-find answers the same question when edges turn up one at a time.' },
        lines: [8], state: { found: ALL, marks: MARKS, hot: HOT }, facts: facts(['A B C', 'D E', 'F']),
      },
    ],
  };
})();
