(function () {
  const NODES = { a: { label: 'A', at: [4, 0] }, b: { label: 'B', at: [0, 12] }, c: { label: 'C', at: [13, 5] }, d: { label: 'D', at: [13, 17] }, e: { label: 'E', at: [23, 1] }, f: { label: 'F', at: [23, 13] } };
  const EDGES = [['b', 'a'], ['d', 'c'], ['f', 'e'], ['c', 'a'], ['d', 'a']];
  const PAIRS = ['b-a', 'd-c', 'f-e'];
  const facts = (groups, note) => ({ rows: [{ k: 'Groups', chips: groups.map((text) => ({ text })), active: true }, { k: 'How many', v: groups.length }], note });

  Lessons['union-find'] = {
    scene: (grid, svg) => Iso.Graph(grid, svg, { nodes: NODES, edges: EDGES, directed: true }),
    side: { kind: 'facts', title: 'Who’s with whom' },
    code: `
find(x):
    while x has a parent:
        x ← its parent
    return x   // the root names the group

union(x, y):
    a ← find(x)
    b ← find(y)
    if a ≠ b: make a the parent of b

find with path compression(x):
    root ← find(x)
    point everything along the way straight at root
    return root
`,
    steps: [
      {
        label: 'Are these two linked?', chip: 'Problem',
        body: ['Links turn up one at a time: A with B, C with D… At any point you might be asked whether two items are connected, directly or via others.', 'Searching the graph for every question is too slow. <strong>Union-find</strong> tracks the groups themselves. At the start, each item is a group of one.'],
        state: { edges: [], found: ['a', 'b', 'c', 'd', 'e', 'f'] }, facts: facts(['A', 'B', 'C', 'D', 'E', 'F'], 'Every item is its own group.'),
      },
      {
        label: 'Union', chip: 'Union',
        body: ['To merge two groups, point one item at the other. B now points at A, D at C and F at E.', 'An item pointing at nothing is a <strong>root</strong>, and the root names its group. Three roots, three groups.'],
        lines: [6, 7, 8, 9], state: { edges: PAIRS, found: ['a', 'c', 'e'] }, facts: facts(['A B', 'C D', 'E F']),
      },
      {
        label: 'Find', chip: 'Find',
        body: ['Which group is D in? Follow its arrows until they run out: D leads to C, and C is a root. D’s group is C.', 'B’s arrow leads to A. Different roots, so B and D are <strong>not</strong> connected. That’s the entire test.'],
        lines: [1, 2, 3, 4], state: { edges: PAIRS, found: ['a', 'c', 'e'], lit: ['d'], hot: ['d-c'], tour: [{ to: 'd' }, { to: 'c' }], say: { at: 'c', text: 'D belongs to C' } }, facts: facts(['A B', 'C D', 'E F']),
      },
      {
        label: 'Merge two groups', chip: 'Union',
        body: ['Now link B and D. Find both roots, A and C, and point one at the other.', 'One arrow put four items in the same group. No one was relabelled: B and D never point at each other, yet they’re connected.'],
        lines: [6, 7, 8, 9], state: { edges: [...PAIRS, 'c-a'], found: ['a', 'e'], hot: ['c-a'] }, facts: facts(['A B C D', 'E F']),
      },
      {
        label: 'Chains get longer', chip: 'Find',
        body: ['Ask about D once more. Its path to the root is now two arrows: D, C, A.', 'Any union can lengthen some paths. Left alone, a group can turn into one long chain, and find slows to a crawl.'],
        lines: [1, 2, 3], state: { edges: [...PAIRS, 'c-a'], found: ['a', 'e'], lit: ['d', 'c'], hot: ['d-c', 'c-a'], tour: [{ to: 'd' }, { to: 'c' }, { to: 'a' }], say: { at: 'a', text: 'D belongs to A' } }, facts: facts(['A B C D', 'E F']),
      },
      {
        label: 'Path compression', chip: 'Speed-up',
        body: ['The fix is almost free. Having walked from D to the root, point D <em>directly at it</em>. Next time, D is a single step from the answer.', 'Every find flattens the path it used, so the trees stay shallow on their own.'],
        note: { label: 'Cost', icon: 'bolt', text: 'With this and one more small trick, find and union are effectively O(1) each.' },
        lines: [11, 12, 13, 14], state: { edges: ['b-a', 'f-e', 'c-a', 'd-a'], found: ['a', 'e'], lit: ['d'], hot: ['d-a'], say: { at: 'd', text: 'one step from its root' } }, facts: facts(['A B C D', 'E F'], 'Used in networking, clustering and building spanning trees.'),
      },
    ],
  };
})();
