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
    return no                // fast ran off the end
`,
    steps: [
      {
        label: 'Two cursors, two speeds', chip: 'Concept',
        body: ['A linked list has no indexes and does not know its own length. To find its middle you could walk it once to count, then again to the halfway point.', 'Or send <strong>two cursors</strong> down it together: <em>slow</em> takes one hop at a time, <em>fast</em> takes two.'],
        note: { label: 'Also known as', icon: 'bulb', text: 'The tortoise and the hare.' },
        lines: [2, 3], state: { next: LINE, head: 'a', cursors: { slow: 'a', fast: 'a' } }, facts: facts([3, 0], [3, 0], 'Both start at the head.'),
      },
      {
        label: 'One round', chip: 'Step',
        body: ['In each round slow follows one pointer and fast follows two.', 'After one round slow is on 8 and fast is on 12. Fast is always twice as far from the head as slow.'],
        lines: [5, 6], state: { next: LINE, head: 'a', cursors: { slow: 'b', fast: 'c' }, hops: { slow: ['a', 'b'], fast: ['a', 'b', 'c'] } }, facts: facts([8, 1], [12, 2]),
      },
      {
        label: 'The middle', chip: 'Result',
        body: ['Another round, and fast is on the last node: it cannot make two more hops, so the walk stops.', 'Fast has covered the whole list. Slow has covered half of it, so slow is standing on the <strong>middle</strong>.'],
        note: { label: 'Cost', icon: 'bolt', text: 'One pass, no counting, and only two cursors of extra memory.' },
        lines: [4, 7], state: { next: LINE, head: 'a', cursors: { slow: 'c', fast: 'e' }, hops: { slow: ['b', 'c'], fast: ['c', 'd', 'e'] }, found: 'c', say: { at: 'c', text: 'the middle' } }, facts: facts([12, 2], [27, 4], 'Fast went twice as far.'),
      },
      {
        label: 'A list with a loop', chip: 'Problem',
        body: ['Now a bug: the last node points back into the list instead of at nothing. There is no end any more.', 'Anything that walks this list “until null” will go round for ever. How can a program tell, without remembering every node it has seen?'],
        state: { next: LOOP, head: 'a', cursors: { slow: 'a', fast: 'a' }, flow: true }, facts: facts([3, 0], [3, 0], 'Back at the head, ready to try.'),
      },
      {
        label: 'Send them round', chip: 'Step',
        body: ['Use the same two cursors. After two rounds slow is on 12 and fast is on 27, just as before.', 'Last time the walk ended here. This time fast still has somewhere to go.'],
        lines: [12, 13, 14], state: { next: LOOP, head: 'a', cursors: { slow: 'c', fast: 'e' }, hops: { slow: ['a', 'b', 'c'], fast: ['a', 'b', 'c', 'd', 'e'] } }, facts: facts([12, 2], [27, 4]),
      },
      {
        label: 'Fast comes up behind', chip: 'Step',
        body: ['Fast follows the pointer round the back and lands on 12, where slow has just left: slow is one node ahead, on 20.', 'Inside a loop there is no “ahead” for long. Each round fast gains one node on slow.'],
        lines: [13, 14], state: { next: LOOP, head: 'a', cursors: { slow: 'd', fast: 'c' }, hops: { slow: ['c', 'd'], fast: ['e', 'b', 'c'] } }, facts: facts([20, 3], [12, 6], 'Fast is one node behind slow.'),
      },
      {
        label: 'They meet', chip: 'Result',
        body: ['One more round and they are on the same node. Two cursors moving forward at different speeds can only meet if the list bends back on itself: <strong>there is a loop</strong>.', 'If there were none, fast would simply have reached the end, as it did before.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(n) time and no extra memory. Remembering every visited node would cost O(n) memory.' },
        lines: [15], state: { next: LOOP, head: 'a', cursors: { slow: 'e', fast: 'e' }, hops: { slow: ['d', 'e'], fast: ['c', 'd', 'e'] }, found: 'e', say: { at: 'e', text: 'they meet: a loop' } }, facts: facts([27, 4], [27, 8], 'Same node: the list has a loop.'),
      },
    ],
  };
})();
