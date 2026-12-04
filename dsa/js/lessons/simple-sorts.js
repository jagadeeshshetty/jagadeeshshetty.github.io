(function () {
  const VALUES = { v5: 5, v2: 2, v8: 8, v3: 3, v1: 1, v6: 6 };
  const START = ['v5', 'v2', 'v8', 'v3', 'v1', 'v6'], DONE = ['v1', 'v2', 'v3', 'v5', 'v6', 'v8'];
  const facts = (method, n, note) => ({ rows: [{ k: 'Method', v: method, active: true }, { k: 'In order so far', small: 'of 6', v: n, meter: n / 6 }], note });

  Lessons['simple-sorts'] = {
    scene: (grid, svg) => Iso.SortRow(grid, svg, { values: VALUES, cells: 6, markers: ['min'] }),
    side: { kind: 'facts', title: 'Progress' },
    code: `
selection_sort(a):
    for i from the first cell to the last:
        find the smallest item from i onwards
        swap it into cell i

insertion_sort(a):
    for each item, from the second onwards:
        lift it out
        shift every bigger item before it one cell right
        put it down in the gap
`,
    steps: [
      {
        label: 'Put them in order', chip: 'Problem',
        body: ['Six numbers, in no order. Sorting is one of the oldest problems in computing, and a sorted array is what makes binary search possible.', 'The simple sorts all work the same way: grow a sorted part at one end, one item at a time. They are easy to write and easy to trust.'],
        state: { key: 's1', row: START }, facts: facts('–', 0),
      },
      {
        label: 'Selection: find the smallest', chip: 'Selection sort',
        body: ['Look at every item and remember the smallest seen so far: 5, then 2, then 1. Swap it into the first cell.', 'Cell 0 now holds the right value for good. It is never looked at again.'],
        lines: [3, 4],
        state: {
          key: 's2', after: 's1', row: ['v1', 'v2', 'v8', 'v3', 'v5', 'v6'],
          script: [{ look: ['v5'], mark: { min: 0 } }, { look: ['v2'], mark: { min: 1 } }, { look: ['v8'] }, { look: ['v3'] }, { look: ['v1'], mark: { min: 4 } }, { look: ['v6'] }, { swap: ['v5', 'v1'] }],
          bands: [[0, 0]], found: ['v1'],
        },
        facts: facts('selection', 1),
      },
      {
        label: 'Then the next smallest', chip: 'Selection sort',
        body: ['Do the same with what is left. The smallest of the rest is 2, already in place. After it comes 3, which swaps with 8.', 'Each pass scans everything that is not yet sorted, and fixes exactly one more cell.'],
        lines: [2, 3, 4],
        state: {
          key: 's3', after: 's2', row: ['v1', 'v2', 'v3', 'v8', 'v5', 'v6'],
          script: [{ look: ['v2'], mark: { min: 1 }, note: '2: already in place' }, { look: ['v8'], mark: { min: 2 } }, { look: ['v3'], mark: { min: 3 } }, { swap: ['v8', 'v3'] }],
          bands: [[0, 2]], found: ['v1', 'v2', 'v3'],
        },
        facts: facts('selection', 3),
      },
      {
        label: 'Until nothing is left', chip: 'Selection sort',
        body: ['Two more swaps and the row is sorted.', 'Six items took six passes, and each pass looked at everything unsorted: 5 + 4 + 3 + 2 + 1 comparisons. Double the items and that is four times the work.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(n²) comparisons, always. At most n swaps, which is the one thing it is good at.' },
        state: { key: 's4', after: 's3', row: DONE, script: [{ swap: ['v8', 'v5'] }, { swap: ['v8', 'v6'] }], bands: [[0, 5]], found: DONE },
        facts: facts('selection', 6, '15 comparisons for 6 items.'),
      },
      {
        label: 'Insertion: a sorted part', chip: 'Insertion sort',
        body: ['Start again with the same six, and a different idea. Treat the first item as a sorted list of one.', 'Then take the items one at a time and slot each into its place in that list. It is how most people sort a hand of cards.'],
        state: { key: 's5', row: START, bands: [[0, 0]], say: { over: 0, text: 'sorted, so far' } }, facts: facts('insertion', 1),
      },
      {
        label: 'Lift, shift, drop', chip: 'Insertion sort',
        body: ['Take 2. It is smaller than 5, so lift it out, slide 5 one cell to the right, and put 2 down in the gap.', 'The sorted part is now two long.'],
        lines: [8, 9, 10],
        state: { key: 's6', after: 's5', row: ['v2', 'v5', 'v8', 'v3', 'v1', 'v6'], script: [{ look: ['v2'], note: '2 < 5' }, { lift: 'v2' }, { shift: 'v5' }, { hop: 'v2' }], bands: [[0, 1]] },
        facts: facts('insertion', 2),
      },
      {
        label: 'Only as far as needed', chip: 'Insertion sort',
        body: ['8 is already bigger than everything before it: one comparison, no moves. 3 has to go back past 8 and 5, and stops when it meets 2.', 'An item only travels as far as it is out of place.'],
        lines: [9],
        state: { key: 's7', after: 's6', row: ['v2', 'v3', 'v5', 'v8', 'v1', 'v6'], script: [{ look: ['v8'], note: '8 > 5: stays' }, { look: ['v3'], note: '3 < 8' }, { lift: 'v3' }, { shift: 'v8' }, { shift: 'v5' }, { hop: 'v3' }], bands: [[0, 3]] },
        facts: facts('insertion', 4),
      },
      {
        label: 'Simple, and sometimes right', chip: 'Compare',
        body: ['1 travels all the way to the front; 6 moves back one place. Sorted.', 'In the worst case insertion sort is O(n²) too. But on data that is already nearly sorted it does almost nothing, close to O(n), which is why real sorting libraries use it for small or nearly sorted pieces.'],
        note: { label: 'Also', text: 'Bubble sort, which swaps neighbours that are out of order, is the third simple sort. It is O(n²) and rarely the best choice.' },
        state: {
          key: 's8', after: 's7', row: DONE,
          script: [{ lift: 'v1' }, { shift: 'v8', to: 4 }, { shift: 'v5' }, { shift: 'v3' }, { shift: 'v2' }, { hop: 'v1' }, { lift: 'v6' }, { shift: 'v8' }, { hop: 'v6' }],
          bands: [[0, 5]], found: DONE,
        },
        facts: facts('insertion', 6),
      },
    ],
  };
})();
