(function () {
  const LABELS = { mid: 'M', n1: '1', n2: '2', n5: '5', n7: '7', n8: '8', n9: '9' };
  const facts = (low, high, median, note) => ({
    rows: [
      { k: 'Lower half', small: 'biggest on top', chips: low.map((text, i) => ({ text, tone: i === 0 ? 'best' : '' })) },
      { k: 'Upper half', small: 'smallest on top', chips: high.map((text, i) => ({ text, tone: i === 0 ? 'best' : '' })) },
      { k: 'Median', v: median, active: true },
    ],
    note,
  });

  Lessons['median-of-a-stream'] = {
    scene: (grid, svg) => Iso.Tree(grid, svg, { labels: LABELS, spread: [192.5, 96.25] }),
    side: { kind: 'facts', title: 'The two halves' },
    code: `
add(x):
    if x is no bigger than the top of low: push it on low
    else: push it on high
    if one heap has two more than the other:
        move its top across

median():
    if the heaps are the same size:
        return the average of their two tops
    return the top of the bigger heap
`,
    steps: [
      {
        label: 'The middle of a moving list', chip: 'Problem',
        body: ['Numbers arrive one at a time, and after each you may be asked for the <strong>median</strong>: the middle value. Sorting after every arrival is far too slow.', 'The trick is that the median only depends on the numbers either side of the middle. So keep the numbers in two halves, and watch where they meet.'],
        state: { tree: { mid: '' }, say: { at: 'mid', text: 'the middle' } }, facts: facts([], [], '–'),
      },
      {
        label: 'A heap each side', chip: 'Setup',
        body: ['After 5 and 2: the smaller goes on the left, the bigger on the right. The left side is a <em>max</em>-heap, so its biggest is on top. The right is a <em>min</em>-heap, with its smallest on top.', 'Those two tops are the numbers nearest the middle. With one each, the median is halfway between: 3.5.'],
        lines: [8, 9], state: { tree: { mid: '', n2: 'L', n5: 'R' }, found: ['n2', 'n5'], say: { at: 'mid', text: 'median 3.5' } }, facts: facts([2], [5], 3.5),
      },
      {
        label: 'Which side does it belong to?', chip: 'Add',
        body: ['8 arrives. It is bigger than the top of the lower half, so it goes on the right, and sinks below 5.', 'The right side now has one more. The median is the top of the bigger side: 5.'],
        lines: [3, 10], state: { tree: { mid: '', n2: 'L', n5: 'R', n8: 'RL' }, found: ['n5'], lit: ['n8'], say: { at: 'mid', text: 'median 5' } }, facts: facts([2], [5, 8], 5),
      },
      {
        label: 'Even again', chip: 'Add',
        body: ['1 arrives and belongs on the left, under 2. Two each: the median is the average of the tops again, 3.5.'],
        lines: [2, 8, 9], state: { tree: { mid: '', n2: 'L', n5: 'R', n8: 'RL', n1: 'LL' }, found: ['n2', 'n5'], lit: ['n1'], say: { at: 'mid', text: 'median 3.5' } }, facts: facts([2, 1], [5, 8], 3.5),
      },
      {
        label: 'Lopsided', chip: 'Add',
        body: ['9 and then 7 both belong on the right. That would leave four on the right against two on the left: the halves are no longer halves.'],
        lines: [3], state: { tree: { mid: '', n2: 'L', n5: 'R', n8: 'RL', n1: 'LL', n9: 'RR' }, found: ['n5'], lit: ['n9'], say: { at: 'mid', text: 'median 5' } }, facts: facts([2, 1], [5, 8, 9], 5, '7 is still to come.'),
      },
      {
        label: 'Pass one across', chip: 'Rebalance',
        body: ['So when 7 goes in on the right, the right’s top, 5, moves over to the left. It is the smallest of the upper half, which makes it the biggest of the lower.', 'Three each. The tops are 5 and 7, and the median is 6.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(log n) to add a number, O(1) to read the median.' },
        lines: [4, 5], state: { tree: { mid: '', n5: 'L', n2: 'LL', n1: 'LR', n7: 'R', n8: 'RL', n9: 'RR' }, found: ['n5', 'n7'], say: { at: 'mid', text: 'median 6' } }, facts: facts([5, 2, 1], [7, 8, 9], 6),
      },
    ],
  };
})();
