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
        body: ['An ordinary queue serves whoever has waited longest. A hospital does not work like that: the most urgent case is seen first, whenever it arrived.', 'A <strong>priority queue</strong> does the same. Every item has a priority, and the one that comes out is always the most urgent: here, the smallest number.'],
        note: { label: 'How it is built', icon: 'bulb', text: 'A priority queue says what it does. A heap is the usual way of doing it.' },
        state: { tree: { n3: '', n5: 'L', n4: 'R' }, found: ['n3'], say: { at: 'n3', text: 'served next' } }, facts: facts([5, 3, 4], []),
      },
      {
        label: 'Push: a routine case', chip: 'Push',
        body: ['A patient with priority 6 arrives. Less urgent than everyone already waiting, so after one comparison with its parent it stays at the bottom.', 'Nothing else moved.'],
        lines: [1, 2], state: { tree: FOUR, found: ['n3'], lit: ['n6'] }, facts: facts([5, 3, 4, 6], []),
      },
      {
        label: 'Push: an emergency', chip: 'Push',
        body: ['Now a priority 1 arrives, last of all. It starts at the bottom like anyone else, but it is more urgent than its parent, 5, so they swap.'],
        lines: [1, 2], state: { tree: { n3: '', n1: 'L', n4: 'R', n6: 'LL', n5: 'LR' }, found: ['n3'], lit: ['n1'], say: { at: 'n1', text: '1 < 5: move up' } }, facts: facts([5, 3, 4, 6, 1], []),
      },
      {
        label: 'Straight to the front', chip: 'Push',
        body: ['And it is more urgent than 3, so they swap too. Two swaps, and the last to arrive is the next to be served.', 'It did not push past everyone. It only compared itself with the two nodes on its own path to the root.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(log n): one comparison per level, however many are waiting.' },
        lines: [1, 2], state: { tree: { n1: '', n3: 'L', n4: 'R', n6: 'LL', n5: 'LR' }, found: ['n1'], say: { at: 'n1', text: 'served next' } }, facts: facts([5, 3, 4, 6, 1], []),
      },
      {
        label: 'Pop', chip: 'Pop',
        body: ['<strong>pop()</strong> takes the root: priority 1 is served. The last item, 5, fills the gap and sifts down past 3.', 'The heap has put the next most urgent case on top by itself. That is 3, which arrived before nearly everyone.'],
        lines: [4, 5, 6], state: { tree: FOUR, found: ['n3'], say: { at: 'n3', text: 'served next' } }, facts: facts([5, 3, 4, 6], [1]),
      },
      {
        label: 'Why a heap', chip: 'Trade-off',
        body: ['You could keep the waiting list unsorted: adding is instant, but finding the most urgent means checking everyone. Or keep it sorted: the most urgent is at the front, but every arrival has to be slotted in.', 'A heap is quick at both, because it keeps only as much order as the job needs.'],
        note: { label: 'Where you meet them', icon: 'bulb', text: 'Operating-system schedulers, event simulations, and the shortest-path search later in this course.' },
        state: { tree: FOUR, found: ['n3'] }, facts: facts([5, 3, 4, 6], [1], 'Both operations matter, so the heap comes out ahead.'),
      },
    ],
  };
})();
