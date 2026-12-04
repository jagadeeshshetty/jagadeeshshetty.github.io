(function () {
  const LABELS = { a: '12', b: '20', c: '27', d: '33' };
  const START = { row: ['a', 'b', 'c'], next: { a: 'b', b: 'c', c: null }, back: { a: null, b: 'a', c: 'b' }, head: 'a', tail: 'c' };
  const COMPARE = [['Walk backwards', 'cannot', 'can'], ['Remove a node you hold', 'O(n)', 'O(1)'], ['Add or remove at the tail', 'O(n)', 'O(1)'], ['Pointers in every node', '1', '2']];
  const facts = (on, note = 'Left: singly linked. Right: doubly linked.') => ({
    rows: COMPARE.map(([k, one, two], i) => ({ k, active: i === on, chips: [{ text: one, tone: 'quiet' }, { text: two, tone: i === 3 ? '' : 'best' }] })),
    note,
  });

  Lessons['doubly-linked-lists'] = {
    scene: (grid, svg) => Iso.List(grid, svg, LABELS, { double: true }),
    side: { kind: 'facts', title: 'Singly or doubly' },
    code: `
walk_back():
    cur ← tail
    while cur is not nothing:
        visit cur
        cur ← cur.prev

remove(node):
    node.prev.next ← node.next
    node.next.prev ← node.prev

push_back(x):
    make a node n holding x
    n.prev ← tail
    tail.next ← n
    tail ← n
`,
    steps: [
      {
        label: 'A pointer each way', chip: 'Concept',
        body: ['A singly linked node only knows what follows it. A <strong>doubly linked</strong> node also keeps a <em>prev</em> pointer to the node before it.', 'The list remembers both ends too: <em>head</em> and <em>tail</em>. Now it can be read in either direction.'],
        note: { label: 'Picture it', icon: 'bulb', text: 'A train where each carriage is coupled to the one ahead and the one behind.' },
        state: START, facts: facts(null),
      },
      {
        label: 'Walk it backwards', chip: 'Traverse',
        body: ['Begin at the tail and follow the prev pointers: 27, then 20, then 12.', 'A singly linked list can’t do this at all. Its pointers only go one way.'],
        lines: [2, 3, 4, 5], state: { ...START, walk: ['c', 'b', 'a'] }, facts: facts(0),
      },
      {
        label: 'Holding a node', chip: 'Problem',
        body: ['Say you already have hold of 20 and want it out of the list.', 'With one pointer per node you’d be stuck: removing it means changing the node <em>before</em> it, and the only way to find that one is to walk from the head.'],
        state: { ...START, walk: ['b'] }, facts: facts(1),
      },
      {
        label: 'Unhook both sides', chip: 'Remove',
        body: ['Here 20 knows both neighbours. Tell the one before to skip forward and the one after to skip back: two pointers rewritten, no walking.', 'Nothing points to 20 any more, so it’s out of the list and the list closes up.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(1), wherever the node is. At either end, head or tail moves instead.' },
        lines: [7, 8, 9], state: { row: ['a', 'c'], off: { b: 61.875 }, next: { a: 'c', b: 'c', c: null }, back: { a: null, b: 'a', c: 'a' }, head: 'a', tail: 'c', dead: ['b'], fresh: ['a'], freshBack: ['c'] }, facts: facts(1),
      },
      {
        label: 'Add at the tail', chip: 'Insert',
        body: ['The tail pointer makes the far end as easy to reach as the near one. To add 33, hook it to the old tail in both directions and move tail along.', 'Taking the last node off is just as quick, because the tail knows what’s before it.'],
        lines: [11, 12, 13, 14, 15], state: { row: ['a', 'c', 'd'], next: { a: 'c', c: 'd', d: null }, back: { a: null, c: 'a', d: 'c' }, head: 'a', tail: 'd', fresh: ['c'], freshBack: ['d'] }, facts: facts(2),
      },
      {
        label: 'What it costs', chip: 'Trade-off',
        body: ['It isn’t free. Every node carries a second pointer, and every change has more pointers to keep straight: miss one and the list reads differently forwards and backwards.', 'Reach for one when you need to move both ways or remove from the middle: browser history, undo and redo, caches that evict the oldest entry.'],
        note: { label: 'Rule of thumb', icon: 'bulb', text: 'Singly linked if you only ever go forwards. Doubly linked if you don’t.' },
        state: { row: ['a', 'c', 'd'], next: { a: 'c', c: 'd', d: null }, back: { a: null, c: 'a', d: 'c' }, head: 'a', tail: 'd' }, facts: facts(3),
      },
    ],
  };
})();
