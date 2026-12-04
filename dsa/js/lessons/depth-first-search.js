(function () {
  const NODES = { a: { label: 'A', at: [0, 8] }, b: { label: 'B', at: [9, 2] }, c: { label: 'C', at: [9, 14] }, d: { label: 'D', at: [18, -2] }, e: { label: 'E', at: [18, 6] }, f: { label: 'F', at: [18, 14] } };
  const EDGES = [['a', 'b'], ['a', 'c'], ['b', 'd'], ['b', 'e'], ['c', 'f'], ['e', 'f']];
  const facts = (path, done, note) => ({
    rows: [
      { k: 'Path from the start', small: 'the stack', chips: path.length ? path.map((text, i) => ({ text, tone: i === path.length - 1 ? 'best' : '' })) : [{ text: 'empty', tone: 'quiet' }], active: true },
      { k: 'Finished', chips: done.length ? done.map((text) => ({ text })) : [{ text: 'none yet', tone: 'quiet' }] },
    ],
    note,
  });
  const ORDER = { a: 1, b: 2, d: 3, e: 4, f: 5, c: 6 }, ALL = ['a', 'b', 'c', 'd', 'e', 'f'], DONE = ['D', 'C', 'F', 'E', 'B', 'A'];

  Lessons['depth-first-search'] = {
    scene: (grid, svg) => Iso.Graph(grid, svg, { nodes: NODES, edges: EDGES }),
    side: { kind: 'facts', title: 'Where it has been' },
    code: `
dfs(node):
    mark node as seen
    for each neighbour of node:
        if it has not been seen:
            dfs(neighbour)        // go deeper
    // nothing left here: go back
`,
    steps: [
      {
        label: 'As far as it goes', chip: 'Concept',
        body: ['Breadth-first search spreads out evenly. <strong>Depth-first search</strong> does the opposite: pick a way and follow it as far as it goes, and only come back when there is nowhere new to go.', 'It is how you would explore a maze with a ball of string.'],
        state: { lit: ['a'], say: { at: 'a', text: 'start here' } }, facts: facts([], []),
      },
      {
        label: 'Go deep', chip: 'Step',
        body: ['From A take the first unseen neighbour, B. Do not look at A’s other neighbour yet. From B take its first unseen neighbour, D.', 'The numbers are the order nodes were first reached in.'],
        lines: [2, 3, 4, 5], state: { lit: ['a', 'b', 'd'], marks: { a: 1, b: 2, d: 3 }, hot: ['a-b', 'b-d'], tour: [{ to: 'a' }, { to: 'b' }, { to: 'd' }] }, facts: facts(['A', 'B', 'D'], []),
      },
      {
        label: 'Dead end: back up', chip: 'Step',
        body: ['D has no unseen neighbours, so it is finished. Go <strong>back</strong> the way you came, to B, and try B’s next neighbour: E.', 'Going back is the string being wound in. In code it is a function returning, or a stack being popped.'],
        lines: [6], state: { found: ['d'], lit: ['a', 'b', 'e'], marks: { a: 1, b: 2, d: 3, e: 4 }, hot: ['a-b', 'b-d', 'b-e'], tour: [{ to: 'd' }, { to: 'b' }, { to: 'e' }] }, facts: facts(['A', 'B', 'E'], ['D']),
      },
      {
        label: 'Deep again', chip: 'Step',
        body: ['From E on to F, and from F on to C. Each time the search just takes the next step it can.', 'Notice C: it is right next to A, and it is the last node reached.'],
        lines: [3, 4, 5], state: { found: ['d'], lit: ['a', 'b', 'e', 'f', 'c'], marks: ORDER, hot: ['a-b', 'b-d', 'b-e', 'e-f', 'c-f'], tour: [{ to: 'e' }, { to: 'f' }, { to: 'c' }] }, facts: facts(['A', 'B', 'E', 'F', 'C'], ['D']),
      },
      {
        label: 'Unwind', chip: 'Step',
        body: ['C’s only other neighbour is A, already seen. So back to F, to E, to B, to A, each with nothing new to offer.', 'Back at the start with nothing left: every node has been visited once.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(V + E), the same as breadth-first. Only the order differs.' },
        lines: [6], state: { found: ALL, marks: ORDER, hot: ['a-b', 'b-d', 'b-e', 'e-f', 'c-f'], cold: ['a-c'], tour: [{ to: 'c' }, { to: 'f' }, { to: 'e' }, { to: 'b' }, { to: 'a' }] }, facts: facts([], DONE, 'Finished deepest first.'),
      },
      {
        label: 'A way, not the best way', chip: 'Compare',
        body: ['Depth-first search reached C through B, E and F: four edges, when C is one edge from A. It finds <em>a</em> route, not the shortest one.', 'What it is good at is questions about structure: is there any way through, is there a loop, what has to come before what. And it needs only a stack, which recursion gives for free.'],
        note: { label: 'Rule of thumb', icon: 'bulb', text: 'Nearest or fewest steps: breadth-first. Everything, in some order, or anything about loops: depth-first.' },
        state: { found: ALL, marks: ORDER, hot: ['a-b', 'b-e', 'e-f', 'c-f'], cold: ['a-c', 'b-d'], say: { at: 'c', text: '4 edges, not 1' } }, facts: facts([], DONE),
      },
    ],
  };
})();
