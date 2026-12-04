(function () {
  const FIRST = 5, WORKS = [false, false, true, true, true, true, true, true];
  const VALUES = Object.fromEntries(WORKS.map((ok, i) => ['t' + (i + FIRST), ok ? 'yes' : 'no']));
  const ALL = WORKS.map((_, i) => 't' + (i + FIRST));
  const tried = (...sizes) => ALL.map((id, i) => (sizes.includes(i + FIRST) ? id : null));
  const facts = (left, tests, note) => ({
    rows: [
      { k: 'Parcels', small: 'in this order', chips: [{ text: 5 }, { text: 3 }, { text: 4 }] },
      { k: 'Trips allowed', v: 2 },
      { k: 'Could still be', v: left, active: true },
      { k: 'Sizes tested', chips: tests.length ? tests.map(([n, ok]) => ({ text: n, tone: ok ? 'best' : 'quiet' })) : [{ text: 'none', tone: 'quiet' }] },
    ],
    note,
  });
  const T3 = [[8, true], [6, false], [7, true]];

  Lessons['binary-search-on-answer'] = {
    scene: (grid, svg) => Iso.SortRow(grid, svg, { values: VALUES, cells: 8, face: (i) => i + FIRST, markers: ['lo', 'hi'] }),
    side: { kind: 'facts', title: 'The search' },
    code: `
smallest_that_works(lo, hi):
    while lo < hi:
        mid ← halfway between lo and hi
        if works(mid):
            hi ← mid        // mid could be the answer
        else:
            lo ← mid + 1    // mid is too small
    return lo

works(size):
    load parcels in order, opening a new
    trip whenever the next one won't fit
    return trips used ≤ trips allowed
`,
    steps: [
      {
        label: 'Nothing to search', chip: 'Problem',
        body: ['Three parcels weighing 5, 3 and 4 must be delivered in order, using at most two trips. What’s the <strong>smallest lorry</strong> that manages it?', 'It has to carry the heaviest parcel, so it’s at least 5. A lorry of 12 takes the lot in one go. So the answer lies between 5 and 12, and nothing here is sorted.'],
        state: { key: 'a1', row: tried(), marks: { lo: 0, hi: 7 } }, facts: facts('5 to 12', []),
      },
      {
        label: 'Guess the middle, then check', chip: 'Step',
        body: ['Working out the best size directly is hard. <em>Checking</em> a single size is easy: keep loading until the next parcel won’t fit, then start another trip.', 'Try 8. Trip one carries 5 + 3, trip two carries 4. Two trips, so it works. Every bigger lorry works too, so hi drops to 8.'],
        lines: [3, 4, 5], state: { key: 'a2', row: tried(8), marks: { lo: 0, hi: 3 }, lit: ['t8'], bands: [[0, 3]], say: { over: 3, text: '5+3, then 4' } }, facts: facts('5 to 8', [[8, true]]),
      },
      {
        label: 'Too small', chip: 'Step',
        body: ['Halfway between 5 and 8: try 6. Trip one carries 5, trip two carries 3, and the 4 is still waiting. Three trips, so it fails.', 'Every smaller lorry fails too. lo jumps past it, to 7.'],
        lines: [6, 7], state: { key: 'a3', row: tried(8, 6), marks: { lo: 2, hi: 3 }, lit: ['t6'], dim: ['t8'], bands: [[2, 3]], say: { over: 1, text: '5, 3, 4: three trips' } }, facts: facts('7 to 8', [[8, true], [6, false]]),
      },
      {
        label: 'Closing in', chip: 'Step',
        body: ['Try 7. Trip one carries 5, trip two carries 3 + 4. It works, so hi drops to 7.', 'Now lo and hi meet. The smallest lorry is 7, found after three checks.'],
        lines: [4, 5, 8], state: { key: 'a4', row: tried(8, 6, 7), marks: { lo: 2, hi: 2 }, found: ['t7'], dim: ['t8', 't6'], bands: [[2, 2]], say: { over: 2, text: '5, then 3+4' } }, facts: facts('7', T3),
      },
      {
        label: 'The hidden sorted row', chip: 'Why it works',
        body: ['Write the answer to “does this size work?” under every size and the row reads no, no, yes, yes, yes… Every no comes before every yes.', 'That’s a sorted row, and binary search needs nothing else. It’s hunting for the spot where no turns into yes.'],
        state: { key: 'a5', row: ALL, found: ['t7'], dim: ['t5', 't6'], marks: { lo: 2, hi: 2 } }, facts: facts('7', T3, 'Never checked: 5, 9, 10, 11 and 12.'),
      },
      {
        label: 'Smallest that works', chip: 'Pattern',
        body: ['Watch for this shape: “the smallest X such that…” or “the largest X such that…”, where checking one X is easy and a bigger X can only help.', 'The slowest speed that still gets there on time. The widest gap you can leave between items. The smallest page count that splits a book into k volumes.'],
        note: { label: 'Cost', icon: 'bolt', text: 'Each check is O(n) and there are log(range) of them: O(n log range) overall.' },
        state: { key: 'a6', row: ALL, found: ['t7'], dim: ['t5', 't6'] }, facts: facts('7', T3),
      },
    ],
  };
})();
