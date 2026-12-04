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
        slide every bigger item before it one cell right
        drop it into the gap
`,
    steps: [
      {
        label: 'Put them in order', chip: 'Problem',
        body: ['Six numbers in no particular order. Sorting is one of computing’s oldest problems, and a sorted array is what lets binary search work at all.', 'The simple sorts share one idea: grow a sorted section at one end, an item at a time. They’re easy to write and easy to trust.'],
        state: { key: 's1', row: START }, facts: facts('–', 0),
      },
      {
        label: 'Selection: find the smallest', chip: 'Selection sort',
        body: ['Look at every item, remembering the smallest so far: 5, then 2, then 1. Swap it into the first cell.', 'Cell 0 now holds its final value. Nobody looks at it again.'],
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
        body: ['Repeat with what’s left. The smallest of the rest is 2, already where it belongs. Next comes 3, which trades places with 8.', 'Every pass scans the whole unsorted part and settles exactly one more cell.'],
        lines: [2, 3, 4],
        state: {
          key: 's3', after: 's2', row: ['v1', 'v2', 'v3', 'v8', 'v5', 'v6'],
          script: [{ look: ['v2'], mark: { min: 1 }, note: '2: already in place' }, { look: ['v8'], mark: { min: 2 } }, { look: ['v3'], mark: { min: 3 } }, { swap: ['v8', 'v3'] }],
          bands: [[0, 2]], found: ['v1', 'v2', 'v3'],
        },
        facts: facts('selection', 3),
      },
      {
        label: 'Until none are left', chip: 'Selection sort',
        body: ['Two more swaps and the row is in order.', 'Six items needed six passes, each scanning everything unsorted: 5 + 4 + 3 + 2 + 1 comparisons. Twice the items means four times the work.'],
        note: { label: 'Cost', icon: 'bolt', text: 'Always O(n²) comparisons. But never more than n swaps, which is its one strength.' },
        state: { key: 's4', after: 's3', row: DONE, script: [{ swap: ['v8', 'v5'] }, { swap: ['v8', 'v6'] }], bands: [[0, 5]], found: DONE },
        facts: facts('selection', 6, '15 comparisons for 6 items.'),
      },
      {
        label: 'Insertion: a sorted section', chip: 'Insertion sort',
        body: ['Start over with the same six and a different idea. Call the first item a sorted list of one.', 'Then take the rest one by one and slot each into its place in that list, the way most people sort a hand of cards.'],
        state: { key: 's5', row: START, bands: [[0, 0]], say: { over: 0, text: 'sorted, so far' } }, facts: facts('insertion', 1),
      },
      {
        label: 'Lift, slide, drop', chip: 'Insertion sort',
        body: ['Take 2. It’s smaller than 5, so lift it out, slide 5 one cell right, and drop 2 into the gap.', 'The sorted section is now two long.'],
        lines: [8, 9, 10],
        state: { key: 's6', after: 's5', row: ['v2', 'v5', 'v8', 'v3', 'v1', 'v6'], script: [{ look: ['v2'], note: '2 < 5' }, { lift: 'v2' }, { shift: 'v5' }, { hop: 'v2' }], bands: [[0, 1]] },
        facts: facts('insertion', 2),
      },
      {
        label: 'Only as far as it must', chip: 'Insertion sort',
        body: ['8 is already bigger than everything before it: one comparison, nothing moves. 3 has to pass back over 8 and 5, and stops when it reaches 2.', 'An item travels only as far as it’s out of place.'],
        lines: [9],
        state: { key: 's7', after: 's6', row: ['v2', 'v3', 'v5', 'v8', 'v1', 'v6'], script: [{ look: ['v8'], note: '8 > 5: stays' }, { look: ['v3'], note: '3 < 8' }, { lift: 'v3' }, { shift: 'v8' }, { shift: 'v5' }, { hop: 'v3' }], bands: [[0, 3]] },
        facts: facts('insertion', 4),
      },
      {
        label: 'Simple, and sometimes best', chip: 'Compare',
        body: ['1 travels all the way to the front, and 6 moves back one place. Sorted.', 'At its worst insertion sort is O(n²) as well. But on data that’s nearly sorted already it does almost nothing, close to O(n). That’s why real sorting libraries use it for small or nearly sorted pieces.'],
        note: { label: 'Also', text: 'Bubble sort, which swaps neighbours that are out of order, is the third simple sort. It’s O(n²) and seldom the right pick.' },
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
