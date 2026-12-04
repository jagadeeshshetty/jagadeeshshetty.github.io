(function () {
  const NODES = { a: { label: 'A', at: [0, 6] }, b: { label: 'B', at: [9, 0] }, c: { label: 'C', at: [24, 6] }, d: { label: 'D', at: [9, 16] } };
  const EDGES = [['a', 'b', 4], ['b', 'c', 7], ['c', 'd', 6], ['d', 'a', 3], ['a', 'c', 9], ['b', 'd', 2]];
  const ALL = ['a', 'b', 'c', 'd'], RING = ['a-b', 'b-c', 'c-d', 'd-a'], ACROSS = ['a-c', 'b-d'];
  const route = (stops, cost, note) => ({
    rows: [{ k: 'Route', chips: stops.length ? stops.map((text) => ({ text })) : [{ text: 'none yet', tone: 'quiet' }] }, { k: 'Cost', v: cost, active: true }, { k: 'Round trips possible', small: 'for 4 towns', v: 3 }],
    note,
  });
  const growth = (note) => ({
    rows: [{ k: '4 towns', v: '3 round trips' }, { k: '5 towns', v: '12' }, { k: '10 towns', v: '181,440' }, { k: '15 towns', v: '43.6 billion' }, { k: '20 towns', v: '60 million billion', active: true }],
    note,
  });
  const BEST = { found: ALL, hot: RING, cold: ACROSS };

  Lessons['p-vs-np'] = {
    scene: (grid, svg) => Iso.Graph(grid, svg, { nodes: NODES, edges: EDGES }),
    side: { kind: 'facts', title: 'The round' },
    code: `
check(route, budget):
    total ← add up the roads along the route
    return total ≤ budget          // one pass: quick

find_best(towns):
    best ← nothing
    for each order the towns could be visited in:
        if that round trip is cheaper than best:
            best ← that round trip
    return best                    // every order: hopeless
`,
    steps: [
      {
        label: 'A delivery round', chip: 'Problem',
        body: ['A van leaves A, has to call at every town once, and come home. Which order makes the cheapest round trip?', 'It sounds like a shortest-path problem, and those were easy. This one is the <strong>travelling salesman problem</strong>, and it is not.'],
        state: {}, facts: route([], '–'),
      },
      {
        label: 'Checking an answer is quick', chip: 'Check',
        body: ['Someone hands you a route: A, D, B, C and home. Is it a round trip costing 21 or less? Follow it and add up: 3 + 2 + 7 + 9 = 21. Yes.', 'One pass along the route settles it. Checking a proposed answer is fast however many towns there are.'],
        lines: [1, 2, 3],
        state: { lit: ALL, hot: ['d-a', 'b-d', 'b-c', 'a-c'], cold: ['a-b', 'c-d'], tour: [{ to: 'a' }, { to: 'd', from: 'a' }, { to: 'b', from: 'd' }, { to: 'c', from: 'b' }, { to: 'a', from: 'c' }], say: { at: 'a', text: 'total 21' } },
        facts: route(['A', 'D', 'B', 'C', 'A'], 21),
      },
      {
        label: 'Finding the best is not', chip: 'Search',
        body: ['That route went to the nearest town each time, and it is not the best. Round the outside, A, B, C, D and home, costs 4 + 7 + 6 + 3 = 20.', 'How do you know 20 cannot be beaten? Only by ruling out every other order. Every known method that guarantees the best answer takes time that explodes as towns are added.'],
        lines: [5, 6, 7, 8, 9, 10], state: { ...BEST, say: { at: 'c', text: 'total 20' } }, facts: route(['A', 'B', 'C', 'D', 'A'], 20),
      },
      {
        label: 'The count explodes', chip: 'Scale',
        body: ['Four towns have only 3 different round trips. Each extra town multiplies the count: 12 for five towns, 181,440 for ten.', 'At twenty towns there are sixty million billion. A machine checking a billion routes a second would need about two years. At thirty towns, far longer than the age of the universe.'],
        state: BEST, facts: growth('(n − 1)! ÷ 2 round trips for n towns.'),
      },
      {
        label: 'P and NP', chip: 'Concept',
        body: ['<strong>P</strong> is the class of problems that can be <em>solved</em> in polynomial time: n, n², n³. Sorting, shortest paths, spanning trees: almost everything in this course.', '<strong>NP</strong> is the class whose answers can be <em>checked</em> in polynomial time. “Is there a round trip costing 20 or less?” is in NP. Everything in P is in NP too. Whether the two classes are really the same, whether quick to check always means quick to solve, is the most famous open question in computing.'],
        note: { label: 'Unsolved', icon: 'warn', text: 'Almost everyone believes P ≠ NP. No one has proved it. There is a million-dollar prize.' },
        state: BEST, facts: growth(),
      },
      {
        label: 'Knowing when to stop looking', chip: 'In practice',
        body: ['The hardest problems in NP are called <strong>NP-complete</strong>: a fast method for any one of them would give a fast method for all. This round trip question is one. So are timetabling, packing, colouring a map, and Sudoku on large grids.', 'When a problem turns out to be one of these, stop hunting for a fast exact algorithm. Use backtracking or dynamic programming if the input is small, or settle for a method that gets close to the best quickly.'],
        note: { label: 'Good to know', text: 'The knapsack table from earlier is fast only while the capacity is a small number.' },
        state: BEST, facts: growth(),
      },
    ],
  };
})();
