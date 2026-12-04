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
    if both found something:
        return node            // p and q are on different sides
    return whichever one did
`,
    steps: [
      {
        label: 'Where two paths join', chip: 'Problem',
        body: ['In a family tree, who is the closest ancestor two people share? In a folder tree, what is the smallest folder that contains two files?', 'Both are the same question: the <strong>lowest common ancestor</strong> of two nodes.'],
        state: { tree: TREE }, facts: facts('–', '–'),
      },
      {
        label: 'Ancestors', chip: 'Concept',
        body: ['A node’s ancestors are everything on the way from it up to the root. For D that is B, then A.', 'Every node counts as an ancestor of itself.'],
        state: { tree: TREE, lit: ['d', 'b', 'a'], dim: ['c', 'e', 'f', 'g'], say: { at: 'd', text: 'D, B, A' } }, facts: facts('–', '–', 'D’s ancestors: D, B, A.'),
      },
      {
        label: 'The first one they share', chip: 'Answer',
        body: ['Take D and G. D’s ancestors are D, B, A. G’s are G, C, A. Going up from each, the first node on both lists is A.', 'D is in A’s left subtree and G in its right. That is the test: the lowest common ancestor is where the two nodes fall on <em>different sides</em>.'],
        lines: [6, 7], state: { tree: TREE, lit: ['d', 'b', 'g', 'c'], found: ['a'], dim: ['e', 'f'], say: { at: 'a', text: 'they part here' } }, facts: facts('D and G', 'A'),
      },
      {
        label: 'Lower down', chip: 'Answer',
        body: ['Now D and E. Both are under B, one on each side of it. So B is their lowest common ancestor. A is also a common ancestor, but it is not the lowest.'],
        lines: [4, 5, 6, 7], state: { tree: TREE, lit: ['d', 'e'], found: ['b'], dim: ['a', 'c', 'f', 'g'], say: { at: 'b', text: 'they part here' } }, facts: facts('D and E', 'B'),
      },
      {
        label: 'One above the other', chip: 'Edge case',
        body: ['What about B and E? E is underneath B, so B is an ancestor of both, itself included. The answer is B.', 'The search stops as soon as it reaches either node: whatever is below it cannot change the answer.'],
        lines: [2, 3], state: { tree: TREE, lit: ['e'], found: ['b'], dim: ['a', 'c', 'd', 'f', 'g'], say: { at: 'b', text: 'its own ancestor' } }, facts: facts('B and E', 'B'),
      },
      {
        label: 'One walk of the tree', chip: 'Result',
        body: ['A single depth-first walk answers it: each node reports upward whether one of the two was found beneath it, and the first node to hear from both sides is the answer.', 'In a binary search tree it is easier still: walk down from the root until the two values fall on opposite sides.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(n) in any tree, O(height) in a search tree.' },
        state: { tree: TREE, found: ['a'], lit: ['d', 'g'] }, facts: facts('D and G', 'A'),
      },
    ],
  };
})();
