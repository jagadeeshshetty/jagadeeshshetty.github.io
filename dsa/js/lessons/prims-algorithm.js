(function () {
  const NODES = { a: { label: 'A', at: [0, 8] }, b: { label: 'B', at: [9, 1] }, c: { label: 'C', at: [9, 15] }, d: { label: 'D', at: [19, 1] }, e: { label: 'E', at: [19, 15] } };
  const EDGES = [['a', 'b', 4], ['a', 'c', 1], ['c', 'b', 2], ['b', 'd', 3], ['c', 'e', 7], ['d', 'e', 1]];
  const facts = (inside, kept, cost, note) => ({ rows: [{ k: 'In the tree', chips: inside.map((text) => ({ text })), active: true }, { k: 'Edges kept', chips: kept.length ? kept.map((text) => ({ text })) : [{ text: 'none yet', tone: 'quiet' }] }, { k: 'Cost so far', v: cost }], note });
  const ALL = ['a', 'b', 'c', 'd', 'e'], TREE = ['a-c', 'c-b', 'b-d', 'd-e'], KEPT = ['A–C 1', 'C–B 2', 'B–D 3', 'D–E 1'];

  Lessons['prims-algorithm'] = {
    scene: (grid, svg) => Iso.Graph(grid, svg, { nodes: NODES, edges: EDGES }),
    side: { kind: 'facts', title: 'The tree' },
    code: `
prim(graph, start):
    tree ← { start }
    while some node is outside the tree:
        pick the cheapest edge that joins
        a node inside to a node outside
        add that edge, and its outside node,
        to the tree
`,
    steps: [
      {
        label: 'Grow one tree', chip: 'Concept',
        body: ['Kruskal built the spanning tree out of the cheapest edges wherever they were, and let the pieces join up. <strong>Prim’s algorithm</strong> reaches the same tree another way: start from one node and grow outward.', 'At every step the tree is a single connected piece. The only question is which edge to grow along next.'],
        state: { found: ['a'], say: { at: 'a', text: 'start anywhere' } }, facts: facts(['A'], [], 0),
      },
      {
        label: 'The cheapest edge leaving the tree', chip: 'Step',
        body: ['Two roads leave A: 4 to B, 1 to C. Take the cheaper, and C joins the tree.', 'The number over each outside node is the cheapest road linking it to the tree so far. B has just improved: 2 through C beats 4 from A. D cannot be reached yet.'],
        lines: [3, 4, 5, 6, 7], state: { found: ['a', 'c'], hot: ['a-c'], marks: { b: 2, d: '∞', e: 7 }, lit: ['b'] }, facts: facts(['A', 'C'], ['A–C 1'], 1),
      },
      {
        label: 'Again, from the whole tree', chip: 'Step',
        body: ['The cheapest way out of the tree is now the 2 to B. Take it.', 'A–B is left with both ends inside, so it can never be used: it would only close a loop. Through B, D comes within reach at 3.'],
        lines: [3, 4, 5, 6, 7], state: { found: ['a', 'c', 'b'], hot: ['a-c', 'c-b'], cold: ['a-b'], marks: { d: 3, e: 7 }, lit: ['d'] }, facts: facts(['A', 'C', 'B'], ['A–C 1', 'C–B 2'], 3),
      },
      {
        label: 'A better offer turns up', chip: 'Step',
        body: ['D is nearer than E: 3 against 7. D joins.', 'And D has a road to E that costs only 1. E’s number drops from 7 to 1.'],
        lines: [3, 4, 5, 6, 7], state: { found: ['a', 'c', 'b', 'd'], hot: ['a-c', 'c-b', 'b-d'], cold: ['a-b'], marks: { e: 1 }, lit: ['e'] }, facts: facts(['A', 'C', 'B', 'D'], ['A–C 1', 'C–B 2', 'B–D 3'], 6),
      },
      {
        label: 'Everyone is in', chip: 'Step',
        body: ['E joins by the 1. No node is left outside, so the tree is finished: four edges, total cost 7.', 'It is exactly the tree Kruskal found. Both methods are guaranteed a cheapest tree. Where several trees tie they may pick different ones, but the total always comes out the same.'],
        state: { found: ALL, hot: TREE, cold: ['a-b', 'c-e'] }, facts: facts(['A', 'C', 'B', 'D', 'E'], KEPT, 7),
      },
      {
        label: 'Dijkstra’s cousin', chip: 'Result',
        body: ['Keep the outside nodes in a min-heap, ordered by their number, and each step is a pop followed by a few updates.', 'That is Dijkstra’s algorithm with one change. Dijkstra’s number is the distance from the <em>start</em>. Prim’s is the distance from the <em>tree</em>.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(E log V) with a heap, the same as Kruskal. Prim needs no sorting and no union-find.' },
        state: { found: ALL, hot: TREE, cold: ['a-b', 'c-e'] }, facts: facts(['A', 'C', 'B', 'D', 'E'], KEPT, 7),
      },
    ],
  };
})();
