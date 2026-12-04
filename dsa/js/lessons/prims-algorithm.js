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
    while a node is outside the tree:
        choose the cheapest edge linking
        a node inside to a node outside
        add that edge, and its outside node,
        to the tree
`,
    steps: [
      {
        label: 'Grow a single tree', chip: 'Concept',
        body: ['Kruskal assembled the spanning tree from the cheapest edges wherever they lay, letting the pieces merge. <strong>Prim’s algorithm</strong> reaches the same tree differently: start at one node and grow outwards.', 'At every step the tree is one connected piece. The only question is which edge to grow along next.'],
        state: { found: ['a'], say: { at: 'a', text: 'start anywhere' } }, facts: facts(['A'], [], 0),
      },
      {
        label: 'Cheapest edge out of the tree', chip: 'Step',
        body: ['Two roads leave A: 4 to B and 1 to C. Take the cheaper, and C joins the tree.', 'The number over each outside node is the cheapest road joining it to the tree so far. B just improved: 2 via C beats 4 from A. D is out of reach for now.'],
        lines: [3, 4, 5, 6, 7], state: { found: ['a', 'c'], hot: ['a-c'], marks: { b: 2, d: '∞', e: 7 }, lit: ['b'] }, facts: facts(['A', 'C'], ['A–C 1'], 1),
      },
      {
        label: 'Again, from the whole tree', chip: 'Step',
        body: ['The cheapest way out of the tree is now the 2 to B. Take it.', 'A–B now has both ends inside, so it can never be used: it would only make a loop. Through B, D comes into reach at 3.'],
        lines: [3, 4, 5, 6, 7], state: { found: ['a', 'c', 'b'], hot: ['a-c', 'c-b'], cold: ['a-b'], marks: { d: 3, e: 7 }, lit: ['d'] }, facts: facts(['A', 'C', 'B'], ['A–C 1', 'C–B 2'], 3),
      },
      {
        label: 'A better offer appears', chip: 'Step',
        body: ['D is closer than E: 3 versus 7. D joins.', 'And D has a road to E costing just 1, so E’s number drops from 7 to 1.'],
        lines: [3, 4, 5, 6, 7], state: { found: ['a', 'c', 'b', 'd'], hot: ['a-c', 'c-b', 'b-d'], cold: ['a-b'], marks: { e: 1 }, lit: ['e'] }, facts: facts(['A', 'C', 'B', 'D'], ['A–C 1', 'C–B 2', 'B–D 3'], 6),
      },
      {
        label: 'Everyone’s in', chip: 'Step',
        body: ['E joins via the 1. No node remains outside, so the tree is complete: four edges, total cost 7.', 'It’s the very tree Kruskal found. Both methods always produce a cheapest tree. When several trees tie they might choose different ones, but the total is always the same.'],
        state: { found: ALL, hot: TREE, cold: ['a-b', 'c-e'] }, facts: facts(['A', 'C', 'B', 'D', 'E'], KEPT, 7),
      },
      {
        label: 'Related to Dijkstra', chip: 'Result',
        body: ['Keep the outside nodes in a min-heap ordered by their numbers, and each step is a pop plus a few updates.', 'That’s Dijkstra’s algorithm with one change. Dijkstra’s number is the distance from the <em>start</em>; Prim’s is the distance from the <em>tree</em>.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(E log V) with a heap, like Kruskal. Prim needs neither sorting nor union-find.' },
        state: { found: ALL, hot: TREE, cold: ['a-b', 'c-e'] }, facts: facts(['A', 'C', 'B', 'D', 'E'], KEPT, 7),
      },
    ],
  };
})();
