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
    put it back                    // undo the choice
    subsets(the rest, chosen)
`,
    steps: [
      {
        label: 'Every possible choice', chip: 'Problem',
        body: ['List every subset of A, B, C: every way of choosing some, all or none of them. Many problems come down to this: try every combination, and keep the ones that work.', '<strong>Backtracking</strong> is the organised way to do it. Start with nothing chosen.'],
        state: { tree: upto(1), say: { at: 's0', text: 'nothing chosen yet' } }, facts: facts(0, 0),
      },
      {
        label: 'One decision at a time', chip: 'Choose',
        body: ['Take the first item and make one decision about it: is A in, or out? Each answer leads somewhere different.', 'Going left means taking it. Going right means leaving it.'],
        lines: [5, 6, 8], state: { tree: upto(3), lit: ['s1', 's2'] }, facts: facts(1, 0),
      },
      {
        label: 'A tree of choices', chip: 'Choose',
        body: ['From each of those, decide about B in the same way. Then C. Every decision doubles the number of ways things could have gone.'],
        state: { tree: upto(7) }, facts: facts(2, 0),
      },
      {
        label: 'The leaves are the answers', chip: 'Result',
        body: ['After three decisions there is nothing left to decide. Each leaf is one complete set of choices: one subset. There are eight, from ABC to the empty set.', 'No subset is missed and none appears twice, because every leaf is reached by a different run of decisions.'],
        lines: [2, 3], state: { tree: upto(15), spread: WIDE, found: LEAVES }, facts: facts(3, 8),
      },
      {
        label: 'Walking it: go back and try again', chip: 'Backtrack',
        body: ['The tree is never built in memory. A recursive function walks it depth first: go down taking items until a leaf, record it, then step <strong>back</strong> one decision, undo it, and take the other branch.', 'That step back is the backtrack. Only the current path is ever held.'],
        note: { label: 'Cost', icon: 'warn', text: 'n items have 2ⁿ subsets. Backtracking pays off when whole branches can be ruled out early, as in the next lesson.' },
        lines: [5, 6, 7, 8], state: { tree: upto(15), spread: WIDE, tour: 'pre' }, facts: facts(3, 8, 'Numbered in the order they are reached.'),
      },
    ],
  };
})();
