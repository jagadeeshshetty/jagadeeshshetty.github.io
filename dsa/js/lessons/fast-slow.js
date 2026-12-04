(function () {
  const OPTS = { labels: { a: '3', b: '8', c: '12', d: '20', e: '27' }, pitch: 110, cursors: { slow: { level: 0, pace: 1, runner: 'runner--quiet' }, fast: { level: 1, pace: 2, runner: '', tone: 'tag--coral' } } };
  const LINE = { a: 'b', b: 'c', c: 'd', d: 'e', e: null }, LOOP = { ...LINE, e: 'b' };
  const hops = (n) => `${n} hop${n === 1 ? '' : 's'}`;
  const facts = ([sv, sn], [fv, fn], note) => ({ rows: [{ k: 'slow is on', small: hops(sn), v: sv }, { k: 'fast is on', small: hops(fn), v: fv, active: true }], note });

  Lessons['fast-slow'] = {
    scene: (grid, svg) => Iso.Chain(grid, svg, OPTS),
    side: { kind: 'facts', title: 'The two cursors' },
    code: `
middle(head):
    slow ← head
    fast ← head
    while fast can make two more hops:
        slow ← slow.next
        fast ← fast.next.next
    return slow

has_loop(head):
    slow ← head
    fast ← head
    while fast can make two more hops:
        slow ← slow.next
        fast ← fast.next.next
        if slow = fast: return yes
    return no   // fast ran off the end
`,
    steps: [
      {
        label: 'Two cursors, two speeds', chip: 'Concept',
        body: ['A linked list has no indexes and doesn’t know how long it is. To find the middle you could walk it once to count, then again to the halfway mark.', 'Or send <strong>two cursors</strong> along it together: <em>slow</em> moves one hop at a time, <em>fast</em> moves two.'],
        note: { label: 'Also called', icon: 'bulb', text: 'The tortoise and the hare.' },
        lines: [2, 3], state: { next: LINE, head: 'a', cursors: { slow: 'a', fast: 'a' } }, facts: facts([3, 0], [3, 0], 'Both begin at the head.'),
      },
      {
        label: 'One round', chip: 'Step',
        body: ['Each round, slow follows one pointer and fast follows two.', 'After one round slow is on 8 and fast is on 12. Fast is always twice as far from the head as slow.'],
        lines: [5, 6], state: { next: LINE, head: 'a', cursors: { slow: 'b', fast: 'c' }, hops: { slow: ['a', 'b'], fast: ['a', 'b', 'c'] } }, facts: facts([8, 1], [12, 2]),
      },
      {
        label: 'The middle', chip: 'Result',
        body: ['One more round and fast is on the last node. It can’t make two more hops, so the walk ends.', 'Fast has covered the whole list and slow has covered half of it, so slow is standing on the <strong>middle</strong>.'],
        note: { label: 'Cost', icon: 'bolt', text: 'A single pass, no counting, and just two cursors of extra memory.' },
        lines: [4, 7], state: { next: LINE, head: 'a', cursors: { slow: 'c', fast: 'e' }, hops: { slow: ['b', 'c'], fast: ['c', 'd', 'e'] }, found: 'c', say: { at: 'c', text: 'the middle' } }, facts: facts([12, 2], [27, 4], 'Fast travelled twice as far.'),
      },
      {
        label: 'A list with a loop', chip: 'Problem',
        body: ['Now a bug: the last node points back into the list instead of to nothing. The list no longer has an end.', 'Anything that walks it “until null” will circle forever. How can a program notice, without remembering every node it has visited?'],
        state: { next: LOOP, head: 'a', cursors: { slow: 'a', fast: 'a' }, flow: true }, facts: facts([3, 0], [3, 0], 'Back at the head, ready to try.'),
      },
      {
        label: 'Send them round', chip: 'Step',
        body: ['Same two cursors. After two rounds slow is on 12 and fast is on 27, exactly as before.', 'Last time the walk stopped here. This time fast still has somewhere to go.'],
        lines: [12, 13, 14], state: { next: LOOP, head: 'a', cursors: { slow: 'c', fast: 'e' }, hops: { slow: ['a', 'b', 'c'], fast: ['a', 'b', 'c', 'd', 'e'] } }, facts: facts([12, 2], [27, 4]),
      },
      {
        label: 'Fast catches up from behind', chip: 'Step',
        body: ['Fast follows the pointer around the back and lands on 12, which slow has just left: slow is one node ahead, on 20.', 'Inside a loop nobody stays “ahead” for long. Each round, fast gains one node on slow.'],
        lines: [13, 14], state: { next: LOOP, head: 'a', cursors: { slow: 'd', fast: 'c' }, hops: { slow: ['c', 'd'], fast: ['e', 'b', 'c'] } }, facts: facts([20, 3], [12, 6], 'Fast is one node behind slow.'),
      },
      {
        label: 'They meet', chip: 'Result',
        body: ['One more round and they’re on the same node. Two cursors moving forward at different speeds can only meet if the list bends back on itself: <strong>there’s a loop</strong>.', 'Without one, fast would simply have hit the end, like it did before.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(n) time and no extra memory. Remembering every visited node would cost O(n) memory.' },
        lines: [15], state: { next: LOOP, head: 'a', cursors: { slow: 'e', fast: 'e' }, hops: { slow: ['d', 'e'], fast: ['c', 'd', 'e'] }, found: 'e', say: { at: 'e', text: 'they meet: a loop' } }, facts: facts([27, 4], [27, 8], 'Same node: the list has a loop.'),
      },
    ],
  };
})();
