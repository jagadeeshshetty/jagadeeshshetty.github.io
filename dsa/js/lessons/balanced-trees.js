(function () {
  const LABELS = { n10: '10', n20: '20', n30: '30', n40: '40', n50: '50', n60: '60' };
  const SIX = { n40: '', n20: 'L', n50: 'R', n10: 'LL', n30: 'LR', n60: 'RR' };
  const facts = (nodes, height, best, note) => ({ rows: [{ k: 'Nodes', v: nodes }, { k: 'Height', v: height, active: true }, { k: 'Lowest possible', v: best }], note });

  Lessons['balanced-trees'] = {
    scene: (grid, svg) => Iso.Tree(grid, svg, { labels: LABELS, spread: [220, 110, 68.75] }),
    side: { kind: 'facts', title: 'How tall' },
    code: `
insert(x):
    insert x as in any search tree
    then, at each node on the way back up:
        if one side is two levels taller than the other:
            rotate the node towards the shorter side

rotate_left(node):
    child ← node.right
    node.right ← child.left   // the middle subtree swaps sides
    child.left ← node
    return child   // it takes over node's place
`,
    steps: [
      {
        label: 'A lopsided tree', chip: 'Problem',
        body: ['Insert 10, 20 and 30 into a search tree and you get a chain, as tall as a tree of three can possibly be.', 'Every search tree operation costs its height, so this is the shape to avoid. A <strong>balanced</strong> tree corrects its own shape as it grows.'],
        state: { tree: { n10: '', n20: 'R', n30: 'RR' }, marks: { n10: '+2' }, say: { at: 'n10', text: 'right side 2 taller' } }, facts: facts(3, 2, 1),
      },
      {
        label: 'A rotation', chip: 'Repair',
        body: ['The repair is a <strong>rotation</strong>: 20 rises to become the root and 10 drops to be its left child.', 'The order survives: 10 is still left of 20 and 30 still right of it. Same search tree, one level shorter.'],
        note: { label: 'Cost', icon: 'bolt', text: 'A rotation changes a few pointers: O(1), however big the tree.' },
        lines: [7, 8, 9, 10, 11], state: { tree: { n20: '', n10: 'L', n30: 'R' }, found: ['n20'] }, facts: facts(3, 1, 1),
      },
      {
        label: 'Insert, then check', chip: 'Insert',
        body: ['Keep going: insert 40, then 50. Both land at the bottom right, as normal.', 'After 50, look at 30: its right side is two levels deep and its left is empty. It’s out of balance.'],
        lines: [1, 2, 3, 4], state: { tree: { n20: '', n10: 'L', n30: 'R', n40: 'RR', n50: 'RRR' }, marks: { n30: '+2' }, say: { at: 'n30', text: 'right side 2 taller' } }, facts: facts(5, 3, 2),
      },
      {
        label: 'Fix where it broke', chip: 'Repair',
        body: ['Rotate at 30, the lowest node out of balance. 40 rises into its spot, with 30 and 50 on either side.', 'Only that corner of the tree changed; everything above is untouched.'],
        lines: [4, 5], state: { tree: { n20: '', n10: 'L', n40: 'R', n30: 'RL', n50: 'RR' }, found: ['n40'] }, facts: facts(5, 2, 2),
      },
      {
        label: 'A subtree switches sides', chip: 'Repair',
        body: ['Insert 60 and now the root is lopsided: one level on its left, three on its right. Rotate at 20.', '40 becomes the root. It already had a left child, 30, and 20 now needs that spot. So 30 moves across to hang beneath 20, exactly where a value between 20 and 40 belongs.'],
        lines: [8, 9, 10], state: { tree: SIX, found: ['n40'], lit: ['n30'] }, facts: facts(6, 2, 2),
      },
      {
        label: 'Short, whatever the order', chip: 'Result',
        body: ['Six values arrived already sorted, the worst order for a plain search tree, and the tree is as short as six nodes allow.', 'With the repair built into insert and delete, the height stays close to log₂ n. A million values: around 20 levels.'],
        note: { label: 'In practice', icon: 'bulb', text: 'AVL trees and red-black trees work like this, and they sit behind most sorted maps and sets.' },
        state: { tree: SIX, levels: true }, facts: facts(6, 2, 2, 'Without the repairs this would be a chain of height 5.'),
      },
    ],
  };
})();
