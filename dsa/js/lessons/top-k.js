(function () {
  const STREAM = [5, 9, 2, 7, 1, 8];
  const LABELS = Object.fromEntries(STREAM.map((v) => ['n' + v, String(v)]));
  const facts = (read, top, note) => ({
    rows: [
      { k: 'Stream', chips: STREAM.map((text, i) => ({ text, tone: i < read ? 'quiet' : i === read ? 'best' : '' })) },
      { k: 'Top 3 so far', chips: top.length ? top.map((text) => ({ text })) : [{ text: 'none yet', tone: 'quiet' }] },
      { k: 'Smallest of them', v: top.length ? Math.min(...top) : '–', active: top.length > 0 },
    ],
    note,
  });

  Lessons['top-k'] = {
    scene: (grid, svg) => Iso.Tree(grid, svg, { labels: LABELS, spread: [192.5, 96.25], waiting: true }),
    side: { kind: 'facts', title: 'So far' },
    code: `
top_k(stream, k):
    heap ← an empty min-heap
    for each x in the stream:
        if the heap holds fewer than k: insert x
        else if x > the heap's smallest:
            take the smallest out, insert x
        // otherwise x is not in the top k: drop it
    return what the heap holds
`,
    steps: [
      {
        label: 'The three biggest', chip: 'Problem',
        body: ['Numbers arrive one at a time: 5, 9, 2, 7, 1, 8… Keep track of the <strong>three biggest</strong> seen so far.', 'Sorting everything works, but it does far too much, and a stream may never end. The trick is to remember only three numbers, in a heap.'],
        state: { tree: { n5: '^' }, say: { at: 'n5', text: 'the first to arrive' } }, facts: facts(0, []),
      },
      {
        label: 'Fill the heap', chip: 'Setup',
        body: ['The first three go straight in. It is a <strong>min</strong>-heap, so the smallest of the three, 2, sits on top.', 'That seems backwards for finding the biggest. But the one on top is the one most at risk: the weakest of the current top three.'],
        note: { label: 'The idea', icon: 'bulb', text: 'To stay in the top three, a newcomer only has to beat the weakest member.' },
        lines: [2, 4], state: { tree: { n2: '', n9: 'L', n5: 'R' }, found: ['n2'], say: { at: 'n2', text: 'weakest of the three' } }, facts: facts(3, [5, 9, 2]),
      },
      {
        label: 'A newcomer', chip: 'Compare',
        body: ['7 arrives. Compare it with the root, and only the root: 7 is bigger than 2.', 'So 7 belongs in the top three, and 2 no longer does.'],
        lines: [5], state: { tree: { n2: '', n9: 'L', n5: 'R', n7: '^' }, found: ['n2'], lit: ['n7'], say: { at: 'n7', text: '7 > 2: it’s in' } }, facts: facts(3, [5, 9, 2]),
      },
      {
        label: 'Swap it in', chip: 'Replace',
        body: ['2 is taken out and 7 inserted. The heap sorts itself out, and the new weakest member, 5, rises to the top.', 'The heap never grows past three items, however long the stream is.'],
        lines: [6], state: { tree: { n5: '', n9: 'L', n7: 'R' }, found: ['n5'], say: { at: 'n5', text: 'weakest of the three' } }, facts: facts(4, [5, 9, 7]),
      },
      {
        label: 'Not good enough', chip: 'Compare',
        body: ['1 arrives. It is smaller than the root, 5, so it is smaller than all three of them.', 'One comparison and it is gone. Most of a stream is dismissed this cheaply.'],
        lines: [7], state: { tree: { n5: '', n9: 'L', n7: 'R', n1: '^' }, found: ['n5'], dim: ['n1'], say: { at: 'n1', text: '1 < 5: dropped' } }, facts: facts(4, [5, 9, 7]),
      },
      {
        label: 'The answer so far', chip: 'Result',
        body: ['8 beats 5, so 5 goes and 8 comes in. The heap now holds 9, 8 and 7: the three biggest of everything seen.', 'Stop the stream at any moment and the answer is ready.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(n log k) time and only O(k) memory, where sorting needs O(n log n) and all n items.' },
        lines: [8], state: { tree: { n7: '', n9: 'L', n8: 'R' }, lit: ['n7', 'n9', 'n8'], say: { at: 'n7', text: 'third largest' } }, facts: facts(6, [9, 8, 7], 'Six numbers seen, three remembered.'),
      },
    ],
  };
})();
