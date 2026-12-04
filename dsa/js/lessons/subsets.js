(function () {
  const PATHS = ['', 'L', 'R', 'LL', 'LR', 'RL', 'RR', 'LLL', 'LLR', 'LRL', 'LRR', 'RLL', 'RLR', 'RRL', 'RRR'];
  // Going left at depth t takes letter t; a node's label is the letters taken so far.
  const name = (p) => [...p].map((c, t) => (c === 'L' ? 'ABC'[t] : '')).join('') || '∅';
  const LABELS = Object.fromEntries(PATHS.map((p, i) => ['s' + i, name(p)]));
  const upto = (n) => Object.fromEntries(PATHS.slice(0, n).map((p, i) => ['s' + i, p]));
  const LEAVES = PATHS.map((p, i) => (p.length === 3 ? 's' + i : null)).filter(Boolean);
  const NARROW = [192.5, 96.25], WIDE = [220, 110, 68.75];
  const facts = (decided, found, note) => ({ rows: [{ k: 'Items decided', small: 'of A, B, C', v: decided }, { k: 'Subsets found', v: found, active: true }], note });

  Lessons.subsets = {
    scene: (grid, svg) => Iso.Tree(grid, svg, { labels: LABELS, spread: NARROW, room: WIDE }),
    side: { kind: 'facts', title: 'Choices made' },
    code: `
subsets(items, chosen so far):
    if no items are left:
        record chosen
        return
    take the next item
    subsets(the rest, chosen + that item)
    put it back        // undo the choice
    subsets(the rest, chosen)
`,
    steps: [
      {
        label: 'Every possible choice', chip: 'Problem',
        body: ['List every subset of A, B, C: every way to pick some, all or none of them. Plenty of problems boil down to this: try every combination and keep the ones that work.', '<strong>Backtracking</strong> is the tidy way to do it. Begin with nothing chosen.'],
        state: { tree: upto(1), say: { at: 's0', text: 'nothing chosen yet' } }, facts: facts(0, 0),
      },
      {
        label: 'One decision at a time', chip: 'Choose',
        body: ['Take the first item and decide just one thing about it: is A in or out? Each answer leads somewhere different.', 'Left means take it. Right means leave it.'],
        lines: [5, 6, 8], state: { tree: upto(3), lit: ['s1', 's2'] }, facts: facts(1, 0),
      },
      {
        label: 'A tree of choices', chip: 'Choose',
        body: ['From each of those, decide about B the same way. Then C. Each decision doubles the number of ways things could go.'],
        state: { tree: upto(7) }, facts: facts(2, 0),
      },
      {
        label: 'The leaves are the answers', chip: 'Result',
        body: ['After three decisions nothing is left to decide. Each leaf is one full set of choices: one subset. There are eight, from ABC down to the empty set.', 'No subset is missed and none turns up twice, because every leaf is reached by a different run of decisions.'],
        lines: [2, 3], state: { tree: upto(15), spread: WIDE, found: LEAVES }, facts: facts(3, 8),
      },
      {
        label: 'Walking it: back up and retry', chip: 'Backtrack',
        body: ['The tree is never stored. A recursive function walks it depth first: head down taking items until a leaf, record it, then step <strong>back</strong> one decision, undo it, and take the other branch.', 'That step back is the backtrack. Only the current path is ever kept.'],
        note: { label: 'Cost', icon: 'warn', text: 'n items have 2ⁿ subsets. Backtracking earns its keep when whole branches can be ruled out early, as the next lesson shows.' },
        lines: [5, 6, 7, 8], state: { tree: upto(15), spread: WIDE, tour: 'pre' }, facts: facts(3, 8, 'Numbered in the order they’re reached.'),
      },
    ],
  };
})();
