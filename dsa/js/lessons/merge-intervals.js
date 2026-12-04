(function () {
  const run = (r, a, b) => Array.from({ length: b - a + 1 }, (_, i) => `${r},${a + i}`);
  const fill = (r, a, b, v) => Object.fromEntries(run(r, a, b).map((k) => [k, v]));
  const BOOKED = { ...fill(0, 0, 2, 'A'), ...fill(1, 1, 4, 'B'), ...fill(2, 6, 7, 'C') };
  const facts = (merged, note) => ({
    rows: [
      { k: 'Intervals', chips: ['A 0–2', 'B 1–4', 'C 6–7'].map((text) => ({ text })) },
      { k: 'Merged', chips: merged.length ? merged.map((text) => ({ text, tone: 'best' })) : [{ text: 'nothing yet', tone: 'quiet' }], active: true },
    ],
    note,
  });

  Lessons['merge-intervals'] = {
    scene: (grid, svg) => Iso.Table(grid, svg, { rows: 4, cols: 8, across: ['0', '1', '2', '3', '4', '5', '6', '7'], down: ['A', 'B', 'C', 'merged'] }),
    side: { kind: 'facts', title: 'On the timeline' },
    code: `
merge(intervals):
    sort them by where they start
    run ← the first interval
    for each of the others:
        if it starts before run ends:
            stretch run to cover it
        else:
            keep run, and start a new one here
    keep the last run
`,
    steps: [
      {
        label: 'Overlapping stretches', chip: 'Problem',
        body: ['Three bookings on a timeline. Each row is one booking; the blocks are the hours it covers. Some overlap.', 'Combine any that overlap, so that what is left is a list of separate busy stretches. Calendars, memory allocators and genome tools all need this.'],
        state: { values: BOOKED }, facts: facts([]),
      },
      {
        label: 'Sort by start', chip: 'Setup',
        body: ['Put the intervals in order of where they begin. These already are: 0, 1, 6.', 'Sorted this way, anything that overlaps an interval must come straight after it. One pass will be enough.'],
        lines: [2], state: { values: BOOKED, lit: ['0,0', '1,1', '2,6'] }, facts: facts([]),
      },
      {
        label: 'Start a run', chip: 'Step',
        body: ['Begin the result with the first interval: a run from 0 to 2.'],
        lines: [3], state: { values: { ...BOOKED, ...fill(3, 0, 2, '1') }, lit: run(0, 0, 2) }, facts: facts(['0–2']),
      },
      {
        label: 'It overlaps: stretch', chip: 'Step',
        body: ['B starts at 1. The run does not end until 2, so they overlap. Stretch the run to wherever B ends: 4.', 'Only two numbers were compared: B’s start and the run’s end.'],
        lines: [5, 6], state: { values: { ...BOOKED, ...fill(3, 0, 4, '1') }, lit: run(1, 1, 4), say: { at: '1,1', text: 'starts inside the run' } }, facts: facts(['0–4']),
      },
      {
        label: 'A gap: start again', chip: 'Step',
        body: ['C starts at 6, after the run has ended at 4. There is a gap, so the run is finished. Keep it, and start a new one at C.'],
        lines: [7, 8], state: { values: { ...BOOKED, ...fill(3, 0, 4, '1'), ...fill(3, 6, 7, '2') }, lit: run(2, 6, 7), say: { at: '2,6', text: 'starts after it ended' } }, facts: facts(['0–4', '6–7']),
      },
      {
        label: 'Two stretches', chip: 'Result',
        body: ['Three bookings became two busy stretches. Each interval was looked at once, after sorting.', 'Sorting first is what makes it easy. Without it, every interval would have to be checked against every other.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(n log n) for the sort, then O(n) for the pass.' },
        lines: [9], state: { values: { ...BOOKED, ...fill(3, 0, 4, '1'), ...fill(3, 6, 7, '2') }, found: [...run(3, 0, 4), ...run(3, 6, 7)] }, facts: facts(['0–4', '6–7']),
      },
    ],
  };
})();
