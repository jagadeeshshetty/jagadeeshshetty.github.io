(function () {
  const TREE = { a: '', b: 'L', c: 'R', d: 'LL', e: 'LR', f: 'RL', g: 'RR' };
  const LABELS = { a: 'A', b: 'B', c: 'C', d: 'D', e: 'E', f: 'F', g: 'G' };
  const facts = (pair, lca, note) => ({ rows: [{ k: 'The two nodes', v: pair }, { k: 'Lowest common ancestor', v: lca, active: true }], note });

  Lessons['lowest-common-ancestor'] = {
    scene: (grid, svg) => Iso.Tree(grid, svg, { labels: LABELS, spread: [192.5, 96.25] }),
    side: { kind: 'facts', title: 'The question' },
    code: `
lca(node, p, q):
    if node is nothing, or is p, or is q:
        return node
    left ← lca(node.left, p, q)
    right ← lca(node.right, p, q)
    if both sides found something:
        return node   // p and q sit on different sides
    return whichever side did
`,
    steps: [
      {
        label: 'Where two paths meet', chip: 'Problem',
        body: ['In a family tree, which is the nearest ancestor two people have in common? In a folder tree, which is the smallest folder holding two given files?', 'It’s one question in two outfits: the <strong>lowest common ancestor</strong> of two nodes.'],
        state: { tree: TREE }, facts: facts('–', '–'),
      },
      {
        label: 'Ancestors', chip: 'Concept',
        body: ['A node’s ancestors are all the nodes on its way up to the root. For D, that’s B and then A.', 'A node also counts as its own ancestor.'],
        state: { tree: TREE, lit: ['d', 'b', 'a'], dim: ['c', 'e', 'f', 'g'], say: { at: 'd', text: 'D, B, A' } }, facts: facts('–', '–', 'Ancestors of D: D, B, A.'),
      },
      {
        label: 'The first one shared', chip: 'Answer',
        body: ['Pick D and G. D’s ancestors are D, B, A; G’s are G, C, A. Climbing from each, the first node on both lists is A.', 'D lies in A’s left subtree and G in its right. That’s the test: the lowest common ancestor is the node where the two fall on <em>opposite sides</em>.'],
        lines: [6, 7], state: { tree: TREE, lit: ['d', 'b', 'g', 'c'], found: ['a'], dim: ['e', 'f'], say: { at: 'a', text: 'they part here' } }, facts: facts('D and G', 'A'),
      },
      {
        label: 'Further down', chip: 'Answer',
        body: ['Now D and E. Both sit under B, one on each side. So B is their lowest common ancestor. A is a common ancestor too, just not the lowest.'],
        lines: [4, 5, 6, 7], state: { tree: TREE, lit: ['d', 'e'], found: ['b'], dim: ['a', 'c', 'f', 'g'], say: { at: 'b', text: 'they part here' } }, facts: facts('D and E', 'B'),
      },
      {
        label: 'One under the other', chip: 'Edge case',
        body: ['And B with E? E lies beneath B, so B is an ancestor of both, counting itself. The answer is B.', 'The search stops the moment it reaches either node: nothing further down can change the result.'],
        lines: [2, 3], state: { tree: TREE, lit: ['e'], found: ['b'], dim: ['a', 'c', 'd', 'f', 'g'], say: { at: 'b', text: 'its own ancestor' } }, facts: facts('B and E', 'B'),
      },
      {
        label: 'A single walk', chip: 'Result',
        body: ['One depth-first walk is enough: every node tells its parent whether either target turned up beneath it, and the first node to hear back from both sides is the answer.', 'A binary search tree makes it simpler again: go down from the root until the two values head in different directions.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(n) in any tree, O(height) in a search tree.' },
        state: { tree: TREE, found: ['a'], lit: ['d', 'g'] }, facts: facts('D and G', 'A'),
      },
    ],
  };
})();
