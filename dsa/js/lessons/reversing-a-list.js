(function () {
  const OPTS = { labels: { a: '12', b: '20', c: '27', d: '33' }, lead: 110, cursors: { prev: {}, cur: { tone: 'tag--coral' }, next: {} } };
  const N = (a, b, c, d) => ({ a, b, c, d });
  const facts = (done, left, note) => ({ rows: [{ k: 'Turned round', v: done, active: done !== 'nothing yet' }, { k: 'Still to do', v: left }], note });

  Lessons['reversing-a-list'] = {
    scene: (grid, svg) => Iso.Chain(grid, svg, OPTS),
    side: { kind: 'facts', title: 'Two halves' },
    code: `
reverse(head):
    prev ← nothing
    cur ← head
    while cur is not nothing:
        next ← cur.next      // remember the rest
        cur.next ← prev      // turn the pointer round
        prev ← cur           // step along
        cur ← next
    return prev              // the new head
`,
    steps: [
      {
        label: 'Turn every pointer round', chip: 'Problem',
        body: ['This list reads 12, 20, 27, 33. Reverse it, so it reads 33, 27, 20, 12.', 'With an array you would swap values. With a linked list the nodes can stay exactly where they are: only the <strong>pointers</strong> need to turn round.'],
        state: { next: N('b', 'c', 'd', null), head: 'a', flow: true }, facts: facts('nothing yet', '12 → 20 → 27 → 33'),
      },
      {
        label: 'Three cursors', chip: 'Setup',
        body: ['Turning 12’s pointer round would cut off the rest of the list, so first take hold of it: <em>next</em> remembers the node after <em>cur</em>.', '<em>prev</em> is what cur should point at instead. For the first node that is nothing at all: it will be the new end.'],
        note: { label: 'Watch out', icon: 'warn', text: 'Forget to save next and the rest of the list is unreachable the moment you rewrite the pointer.' },
        lines: [2, 3, 5], state: { next: N('b', 'c', 'd', null), head: 'a', cursors: { prev: 'before', cur: 'a', next: 'b' } }, facts: facts('nothing yet', '12 → 20 → 27 → 33'),
      },
      {
        label: 'Turn the pointer', chip: 'Rewrite',
        body: ['Now it is safe. <strong>cur.next ← prev</strong>: 12 stops pointing at 20 and points back at nothing.', 'The list is in two pieces for the moment, and the cursors are holding one end of each.'],
        lines: [6], state: { next: N(null, 'c', 'd', null), head: 'a', cursors: { prev: 'before', cur: 'a', next: 'b' }, fresh: ['a'] }, facts: facts('12', '20 → 27 → 33'),
      },
      {
        label: 'Step along', chip: 'Advance',
        body: ['All three cursors move one node on: prev takes cur’s place, cur takes next’s, and next looks one further.', 'Everything behind cur is already reversed. Everything from cur onwards is untouched.'],
        lines: [7, 8, 5], state: { next: N(null, 'c', 'd', null), head: 'a', cursors: { prev: 'a', cur: 'b', next: 'c' } }, facts: facts('12', '20 → 27 → 33'),
      },
      {
        label: 'Again', chip: 'Rewrite',
        body: ['The same two moves. 20’s pointer swings back to 12, then the cursors step along.', 'One node joins the reversed part each time.'],
        lines: [5, 6, 7, 8], state: { next: N(null, 'a', 'd', null), head: 'a', cursors: { prev: 'b', cur: 'c', next: 'd' }, fresh: ['b'] }, facts: facts('20 → 12', '27 → 33'),
      },
      {
        label: 'And again', chip: 'Rewrite',
        body: ['27 now points back at 20. Looking ahead, next finds nothing after 33: one node to go.'],
        lines: [5, 6, 7, 8], state: { next: N(null, 'a', 'b', null), head: 'a', cursors: { prev: 'c', cur: 'd', next: 'after' }, fresh: ['c'] }, facts: facts('27 → 20 → 12', '33'),
      },
      {
        label: 'Off the end', chip: 'Rewrite',
        body: ['33 turns to point at 27, and cur steps off the end of the list. There is nothing left to turn round, so the loop stops.', 'prev is standing on 33: the last node that was handled.'],
        lines: [4, 6, 7, 8], state: { next: N(null, 'a', 'b', 'c'), head: 'a', cursors: { prev: 'd', cur: 'after' }, fresh: ['d'] }, facts: facts('33 → 27 → 20 → 12', 'nothing'),
      },
      {
        label: 'A new head', chip: 'Result',
        body: ['One thing is still wrong: head points at 12, which is now the end. Move it to where prev is.', 'The list reads 33, 27, 20, 12. No node moved and none was copied: one pass, and three cursors of extra memory.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(n) time, O(1) extra space.' },
        lines: [9], state: { next: N(null, 'a', 'b', 'c'), head: 'd', flow: true }, facts: facts('33 → 27 → 20 → 12', 'nothing', 'Reversed in place.'),
      },
    ],
  };
})();
