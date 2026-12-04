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
        if the heap has fewer than k: insert x
        else if x > the heap's smallest:
            remove the smallest, insert x
        // otherwise x can't be in the top k: drop it
    return the heap's contents
`,
    steps: [
      {
        label: 'The three largest', chip: 'Problem',
        body: ['Numbers come in one by one: 5, 9, 2, 7, 1, 8… Keep track of the <strong>three largest</strong> seen so far.', 'Sorting everything works, but it’s far more work than needed, and a stream might never finish. The trick is to remember just three numbers, in a heap.'],
        state: { tree: { n5: '^' }, say: { at: 'n5', text: 'the first to arrive' } }, facts: facts(0, []),
      },
      {
        label: 'Fill the heap', chip: 'Setup',
        body: ['The first three go straight in. It’s a <strong>min</strong>-heap, so the smallest of them, 2, sits on top.', 'That looks upside down for finding the largest. But the one on top is the one in most danger: the weakest of the current top three.'],
        note: { label: 'The idea', icon: 'bulb', text: 'To join the top three, a newcomer only has to beat the weakest member.' },
        lines: [2, 4], state: { tree: { n2: '', n9: 'L', n5: 'R' }, found: ['n2'], say: { at: 'n2', text: 'weakest of the three' } }, facts: facts(3, [5, 9, 2]),
      },
      {
        label: 'A newcomer', chip: 'Compare',
        body: ['7 arrives. Compare it with the root and nothing else: 7 is larger than 2.', 'So 7 belongs in the top three, and 2 no longer does.'],
        lines: [5], state: { tree: { n2: '', n9: 'L', n5: 'R', n7: '^' }, found: ['n2'], lit: ['n7'], say: { at: 'n7', text: '7 > 2: it’s in' } }, facts: facts(3, [5, 9, 2]),
      },
      {
        label: 'Swap it in', chip: 'Replace',
        body: ['2 comes out and 7 goes in. The heap rearranges itself, and the new weakest member, 5, rises to the top.', 'The heap never holds more than three, however long the stream runs.'],
        lines: [6], state: { tree: { n5: '', n9: 'L', n7: 'R' }, found: ['n5'], say: { at: 'n5', text: 'weakest of the three' } }, facts: facts(4, [5, 9, 7]),
      },
      {
        label: 'Not enough', chip: 'Compare',
        body: ['1 arrives. It’s smaller than the root, 5, so it’s smaller than all three.', 'One comparison and it’s discarded. Most of a stream gets turned away this cheaply.'],
        lines: [7], state: { tree: { n5: '', n9: 'L', n7: 'R', n1: '^' }, found: ['n5'], dim: ['n1'], say: { at: 'n1', text: '1 < 5: dropped' } }, facts: facts(4, [5, 9, 7]),
      },
      {
        label: 'The answer so far', chip: 'Result',
        body: ['8 beats 5, so 5 leaves and 8 joins. The heap now holds 9, 8 and 7: the three largest of everything seen.', 'Stop the stream whenever you like and the answer is waiting.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(n log k) time and just O(k) memory, where sorting needs O(n log n) and all n items.' },
        lines: [8], state: { tree: { n7: '', n9: 'L', n8: 'R' }, lit: ['n7', 'n9', 'n8'], say: { at: 'n7', text: 'third largest' } }, facts: facts(6, [9, 8, 7], 'Six numbers seen, three kept.'),
      },
    ],
  };
})();
