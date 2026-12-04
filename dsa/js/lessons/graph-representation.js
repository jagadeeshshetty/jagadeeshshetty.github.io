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
        body: ['A list puts things in a line. A tree puts them in a hierarchy. Most of the world is neither: towns joined by roads, people who know each other, pages that link to pages.', 'A <strong>graph</strong> is how to hold that. It starts with a set of things, called <strong>nodes</strong> (or vertices).'],
        state: { edges: [], weights: false }, facts: { rows: IDS.map((id) => ({ k: L(id), chips: [{ text: 'no neighbours', tone: 'quiet' }] })), note: 'Six nodes, with nothing linking them yet.' },
      },
      {
        label: '…and the links between them', chip: 'Concept',
        body: ['Then come the <strong>edges</strong>: each one joins two nodes. That is all a graph is. There is no first node, no root, no order.', 'A linked list is a graph where every node has one way on. A tree is a graph with no loops. Graphs are the general case.'],
        state: { weights: false }, facts: lists(null, 'Each row lists one node’s neighbours.'),
      },
      {
        label: 'Neighbours', chip: 'Concept',
        body: ['Two nodes joined by an edge are <strong>neighbours</strong>. B has three: A, D and E.', 'Nearly every graph algorithm comes down to one move, repeated: “for each neighbour of this node…”. So the way a graph is stored has to make that move quick.'],
        state: { weights: false, found: ['b'], lit: ['a', 'd', 'e'], hot: ['a-b', 'b-d', 'b-e'], cold: ['a-c', 'c-f', 'e-f'], dim: ['c', 'f'] }, facts: lists('b'),
      },
      {
        label: 'An adjacency list', chip: 'Storage',
        body: ['The usual way: for every node, keep a list of its neighbours. To visit E’s neighbours, go to E’s list and read it: B, F.', 'It takes space for each node and each edge and nothing more. For graphs where most pairs are <em>not</em> joined, which is almost all real ones, this is what you want.'],
        note: { label: 'Cost', icon: 'bolt', text: 'Space O(V + E). Listing a node’s neighbours takes as long as it has neighbours.' },
        state: { weights: false, found: ['e'], lit: ['b', 'f'], hot: ['b-e', 'e-f'], cold: ['a-b', 'a-c', 'b-d', 'c-f'], dim: ['a', 'c', 'd'] }, facts: lists('e'),
      },
      {
        label: 'An adjacency matrix', chip: 'Storage',
        body: ['The other way: a grid with a row and a column for every node, and a 1 wherever two are joined. “Is C joined to F?” is one look: row C, column F.', 'That answer is instant. But the grid has a cell for every possible pair, used or not, and finding a node’s neighbours means reading its whole row.'],
        note: { label: 'Cost', icon: 'bolt', text: 'Space O(V²). Good for small or dense graphs; wasteful for big sparse ones.' },
        state: { weights: false, found: ['c', 'f'], hot: ['c-f'], cold: ['a-b', 'a-c', 'b-d', 'b-e', 'e-f'], dim: ['a', 'b', 'd', 'e'] }, facts: matrix('c', 'Columns go from A to F, the same as the rows.'),
      },
      {
        label: 'Direction and weight', chip: 'Variations',
        body: ['Two things can be added to an edge. A <strong>weight</strong>: a number for what it costs to use, such as a distance or a time. And a <strong>direction</strong>: a one-way street, or “follows” on a social network.', 'Either store is easily extended. A list keeps the weight beside each neighbour; a matrix puts the weight where the 1 was.'],
        state: {}, facts: { rows: IDS.map((id) => ({ k: L(id), chips: EDGES.flatMap(([a, b, w]) => (a === id ? [{ text: `${L(b)} ${w}` }] : b === id ? [{ text: `${L(a)} ${w}` }] : [])) })), note: 'Each neighbour, with the weight of the edge leading to it.' },
      },
    ],
  };
})();
