(function () {
  const SPANS = { A: [1, 3], B: [2, 4], C: [3, 5], D: [0, 6], E: [5, 8] };
  const NAMES = Object.keys(SPANS);
  // One cube per hour a meeting needs: 'row,col' → its letter.
  const HOURS = Object.fromEntries(NAMES.flatMap((n, r) => Array.from({ length: SPANS[n][1] - SPANS[n][0] }, (_, k) => [`${r},${SPANS[n][0] + k}`, n])));
  const of = (...ns) => Object.keys(HOURS).filter((k) => ns.includes(HOURS[k]));
  const chips = (list) => (list.length ? list.map((text) => ({ text })) : [{ text: 'none', tone: 'quiet' }]);
  const facts = (taken, refused, free, note) => ({ rows: [{ k: 'Taken', chips: chips(taken), active: true }, { k: 'Turned down', chips: chips(refused) }, { k: 'Room free from', v: free }], note });

  Lessons['interval-scheduling'] = {
    scene: (grid, svg) => Iso.Table(grid, svg, { rows: 5, cols: 8, across: ['0', '1', '2', '3', '4', '5', '6', '7'], down: NAMES }),
    side: { kind: 'facts', title: 'The room' },
    code: `
most_meetings(requests):
    sort them by when they finish
    free_from ← the start of the day
    for each request, in that order:
        if it starts at or after free_from:
            take it
            free_from ← when it finishes
`,
    steps: [
      {
        label: 'One room, five requests', chip: 'Problem',
        body: ['Five meetings want the same room. Each row is one request, and each block is an hour it needs. Two meetings cannot overlap.', 'Which ones should be accepted to fit in <strong>as many meetings as possible</strong>?'],
        state: { values: HOURS }, facts: facts([], [], 'hour 0'),
      },
      {
        label: 'A rule that sounds right', chip: 'Wrong turn',
        body: ['A <strong>greedy</strong> algorithm makes one simple choice after another and never takes one back. The whole question is which rule to choose by.', 'Try “whichever starts first”. That is D, and D holds the room for six hours. Every other request overlaps it: one meeting.'],
        state: { values: HOURS, found: of('D'), dim: of('A', 'B', 'C', 'E'), say: { at: '3,2', text: 'starts first, blocks four' } }, facts: facts(['D'], ['A', 'B', 'C', 'E'], 'hour 6'),
      },
      {
        label: 'Whichever finishes first', chip: 'Rule',
        body: ['The rule that works: take the meeting that <strong>finishes earliest</strong>. It hands the room back soonest, leaving the most time for everything else.', 'The rows are already in that order. A finishes first, at hour 3. Take it.'],
        lines: [2, 3, 6, 7], state: { values: HOURS, found: of('A'), say: { at: '0,1', text: 'finishes first' } }, facts: facts(['A'], [], 'hour 3'),
      },
      {
        label: 'Skip what overlaps', chip: 'Step',
        body: ['Go down the list. B starts at hour 2, while A still has the room. Turn it down.', 'C starts at hour 3, exactly as A leaves. Take it. The room is now busy until hour 5.'],
        lines: [4, 5, 6, 7], state: { values: HOURS, found: of('A', 'C'), dim: of('B'), say: { at: '2,3', text: 'starts as A ends' } }, facts: facts(['A', 'C'], ['B'], 'hour 5'),
      },
      {
        label: 'One pass to the end', chip: 'Step',
        body: ['D started back at hour 0: turned down. E starts at hour 5, as C leaves: taken.', 'Three meetings, A, C and E, and each request was looked at once.'],
        lines: [4, 5, 6, 7], state: { values: HOURS, found: of('A', 'C', 'E'), dim: of('B', 'D'), say: { at: '4,5', text: 'starts as C ends' } }, facts: facts(['A', 'C', 'E'], ['B', 'D'], 'hour 8'),
      },
      {
        label: 'Why it cannot be beaten', chip: 'Result',
        body: ['Take any best possible schedule and look at its first meeting. Swap it for A. A finishes no later, so nothing after it is disturbed, and the schedule is just as long.', 'So there is always a best schedule that starts with the greedy choice. The same argument then applies to whatever comes after A.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(n log n) to sort, then one pass.' },
        state: { values: HOURS, found: of('A', 'C', 'E'), dim: of('B', 'D') }, facts: facts(['A', 'C', 'E'], ['B', 'D'], 'hour 8', 'No schedule fits in four.'),
      },
    ],
  };
})();
