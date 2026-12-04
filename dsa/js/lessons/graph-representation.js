(function () {
  const NODES = { a: { label: 'A', at: [0, 8] }, b: { label: 'B', at: [9, 2] }, c: { label: 'C', at: [9, 14] }, d: { label: 'D', at: [18, -2] }, e: { label: 'E', at: [18, 6] }, f: { label: 'F', at: [18, 14] } };
  const EDGES = [['a', 'b', 4], ['a', 'c', 2], ['b', 'd', 5], ['b', 'e', 3], ['c', 'f', 6], ['e', 'f', 1]];
  const IDS = Object.keys(NODES), L = (id) => NODES[id].label;
  const NEAR = Object.fromEntries(IDS.map((id) => [id, EDGES.flatMap(([a, b]) => (a === id ? [b] : b === id ? [a] : [])).sort()]));
  const lists = (on, note) => ({ rows: IDS.map((id) => ({ k: L(id), active: id === on, chips: NEAR[id].map((n) => ({ text: L(n) })) })), note });
  const matrix = (on, note) => ({ rows: IDS.map((id) => ({ k: L(id), active: id === on, chips: IDS.map((n) => (NEAR[id].includes(n) ? { text: '1', tone: 'best' } : { text: '0', tone: 'quiet' })) })), note });

  Lessons['graph-representation'] = {
    scene: (grid, svg) => Iso.Graph(grid, svg, { nodes: NODES, edges: EDGES }),
    side: { kind: 'facts', title: 'How it’s stored' },
    steps: [
      {
        label: 'Things…', chip: 'Concept',
        body: ['A list arranges things in a line and a tree in a hierarchy. Most of the world is neither: towns linked by roads, people who know one another, pages linking to pages.', 'A <strong>graph</strong> captures that. It begins with a set of things, called <strong>nodes</strong> (or vertices).'],
        state: { edges: [], weights: false }, facts: { rows: IDS.map((id) => ({ k: L(id), chips: [{ text: 'no neighbours', tone: 'quiet' }] })), note: 'Six nodes, with nothing linking them yet.' },
      },
      {
        label: '…and the links between', chip: 'Concept',
        body: ['Then the <strong>edges</strong>, each joining two nodes. That’s the whole of a graph: no first node, no root, no order.', 'A linked list is a graph where each node has one way onward; a tree is a graph without loops. Graphs are the general case.'],
        state: { weights: false }, facts: lists(null, 'Each row lists one node’s neighbours.'),
      },
      {
        label: 'Neighbours', chip: 'Concept',
        body: ['Nodes joined by an edge are <strong>neighbours</strong>. B has three: A, D and E.', 'Almost every graph algorithm boils down to one repeated move: “for each neighbour of this node…”. So however a graph is stored, that move must be fast.'],
        state: { weights: false, found: ['b'], lit: ['a', 'd', 'e'], hot: ['a-b', 'b-d', 'b-e'], cold: ['a-c', 'c-f', 'e-f'], dim: ['c', 'f'] }, facts: lists('b'),
      },
      {
        label: 'Adjacency list', chip: 'Storage',
        body: ['The common choice: for each node, keep a list of its neighbours. To visit E’s neighbours, look up E’s list and read it: B, F.', 'It uses space for each node and each edge and nothing else. For graphs where most pairs are <em>not</em> linked, which covers nearly all real ones, it’s the right pick.'],
        note: { label: 'Cost', icon: 'bolt', text: 'Space O(V + E). Listing a node’s neighbours takes as long as it has neighbours.' },
        state: { weights: false, found: ['e'], lit: ['b', 'f'], hot: ['b-e', 'e-f'], cold: ['a-b', 'a-c', 'b-d', 'c-f'], dim: ['a', 'c', 'd'] }, facts: lists('e'),
      },
      {
        label: 'Adjacency matrix', chip: 'Storage',
        body: ['The alternative: a grid with a row and a column per node, and a 1 wherever two are linked. “Is C linked to F?” takes one look: row C, column F.', 'That answer is immediate. But the grid has a cell for every possible pair, used or not, and listing a node’s neighbours means scanning its whole row.'],
        note: { label: 'Cost', icon: 'bolt', text: 'Space O(V²). Fine for small or dense graphs, wasteful for big sparse ones.' },
        state: { weights: false, found: ['c', 'f'], hot: ['c-f'], cold: ['a-b', 'a-c', 'b-d', 'b-e', 'e-f'], dim: ['a', 'b', 'd', 'e'] }, facts: matrix('c', 'Columns go from A to F, the same as the rows.'),
      },
      {
        label: 'Direction and weight', chip: 'Variations',
        body: ['An edge can carry two extras. A <strong>weight</strong>: a number for the cost of using it, like a distance or a time. And a <strong>direction</strong>: a one-way street, or “follows” on a social network.', 'Both stores stretch to fit. A list keeps the weight next to each neighbour; a matrix puts the weight where the 1 used to be.'],
        state: {}, facts: { rows: IDS.map((id) => ({ k: L(id), chips: EDGES.flatMap(([a, b, w]) => (a === id ? [{ text: `${L(b)} ${w}` }] : b === id ? [{ text: `${L(a)} ${w}` }] : [])) })), note: 'Each neighbour, with the weight of the edge leading to it.' },
      },
    ],
  };
})();
