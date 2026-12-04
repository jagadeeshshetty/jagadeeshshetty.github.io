(function () {
  const LABELS = { n1: '1', n3: '3', n4: '4', n5: '5', n6: '6' };
  const COSTS = [['Unsorted list', 'O(1)', 'O(n)'], ['Sorted list', 'O(n)', 'O(1)'], ['Heap', 'O(log n)', 'O(log n)']];
  const facts = (waiting, served, note = null) => ({
    rows: [
      { k: 'Waiting', chips: waiting.length ? waiting.map((text) => ({ text })) : [{ text: 'nobody', tone: 'quiet' }] },
      { k: 'Served', chips: served.length ? served.map((text) => ({ text, tone: 'best' })) : [{ text: 'nobody yet', tone: 'quiet' }] },
      ...(note === null ? [] : COSTS.map(([k, push, pop], i) => ({ k, active: i === 2, chips: [{ text: `push ${push}`, tone: i === 2 ? 'best' : 'quiet' }, { text: `pop ${pop}`, tone: i === 2 ? 'best' : 'quiet' }] }))),
    ],
    note: note ?? 'Waiting is shown in order of arrival.',
  });
  const FOUR = { n3: '', n5: 'L', n4: 'R', n6: 'LL' };

  Lessons['priority-queues'] = {
    scene: (grid, svg) => Iso.Tree(grid, svg, { labels: LABELS, spread: [192.5, 96.25] }),
    side: { kind: 'facts', title: 'Who’s next' },
    code: `
push(item, priority):
    insert it into the heap

pop():
    take the smallest out of the heap
    return it

peek():
    return the root, leaving it in place
`,
    steps: [
      {
        label: 'Most urgent first', chip: 'Concept',
        body: ['A normal queue serves whoever has waited longest. A hospital doesn’t: the most urgent case goes first, whenever it turned up.', 'A <strong>priority queue</strong> does likewise. Each item carries a priority, and the one that comes out is always the most urgent, here the smallest number.'],
        note: { label: 'How it’s built', icon: 'bulb', text: 'A priority queue describes the behaviour. A heap is the usual way to get it.' },
        state: { tree: { n3: '', n5: 'L', n4: 'R' }, found: ['n3'], say: { at: 'n3', text: 'served next' } }, facts: facts([5, 3, 4], []),
      },
      {
        label: 'Push: a routine case', chip: 'Push',
        body: ['A patient with priority 6 arrives, less urgent than everyone waiting. After one comparison with its parent, it stays at the bottom.', 'Nothing else moved.'],
        lines: [1, 2], state: { tree: FOUR, found: ['n3'], lit: ['n6'] }, facts: facts([5, 3, 4, 6], []),
      },
      {
        label: 'Push: an emergency', chip: 'Push',
        body: ['Then a priority 1 arrives, last of all. It begins at the bottom like everyone, but it’s more urgent than its parent, 5, so they swap.'],
        lines: [1, 2], state: { tree: { n3: '', n1: 'L', n4: 'R', n6: 'LL', n5: 'LR' }, found: ['n3'], lit: ['n1'], say: { at: 'n1', text: '1 < 5: move up' } }, facts: facts([5, 3, 4, 6, 1], []),
      },
      {
        label: 'Right to the front', chip: 'Push',
        body: ['It’s more urgent than 3 as well, so they swap again. Two swaps, and the latest arrival is next in line.', 'It didn’t barge past everyone; it only compared itself with the two nodes on its own path to the root.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(log n): a comparison per level, however many are waiting.' },
        lines: [1, 2], state: { tree: { n1: '', n3: 'L', n4: 'R', n6: 'LL', n5: 'LR' }, found: ['n1'], say: { at: 'n1', text: 'served next' } }, facts: facts([5, 3, 4, 6, 1], []),
      },
      {
        label: 'Pop', chip: 'Pop',
        body: ['<strong>pop()</strong> removes the root: priority 1 is served. The last item, 5, fills the gap and sifts down below 3.', 'The heap has lifted the next most urgent case to the top on its own: 3, which arrived before almost everyone.'],
        lines: [4, 5, 6], state: { tree: FOUR, found: ['n3'], say: { at: 'n3', text: 'served next' } }, facts: facts([5, 3, 4, 6], [1]),
      },
      {
        label: 'Why a heap', chip: 'Trade-off',
        body: ['You could leave the waiting list unsorted: adding is instant, but finding the most urgent means checking everyone. Or keep it sorted: the most urgent is at the front, but every arrival must be slotted into place.', 'A heap is fast at both, because it keeps only the order the job needs.'],
        note: { label: 'Where it’s used', icon: 'bulb', text: 'Operating-system schedulers, event simulations, and the shortest-path search later in this course.' },
        state: { tree: FOUR, found: ['n3'] }, facts: facts([5, 3, 4, 6], [1], 'Both operations matter, so the heap comes out ahead.'),
      },
    ],
  };
})();
