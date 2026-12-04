(function () {
  const LABELS = { a: '12', b: '27', c: '45', n: '33' }, OFF = { n: 192.5, b: 55 };
  const ADDR = { a: '0x2C', b: '0x58', c: '0x14', n: '0x70' };
  const NEXT = { a: 'b', b: 'c', c: null };
  // The memory table: rows in address order, with each node's place in the list.
  const mem = (next, order, mark = {}) => ({
    head: ADDR.a,
    rows: ['c', 'a', 'b', 'n'].filter((k) => k in next).map((k) => ({ addr: ADDR[k], value: LABELS[k], next: next[k] ? ADDR[next[k]] : null, order: order.includes(k) ? `${order.indexOf(k) + 1}` : null, mark: mark[k] })),
  });

  Lessons['linked-lists'] = {
    scene: (grid, svg) => Iso.List(grid, svg, LABELS),
    code: `
node:
    value
    next → the node after it, or nothing

get(head, k):
    cur ← head
    repeat k times:
        cur ← cur.next
    return cur

insert_after(prev, value):
    node ← a new node holding value
    node.next ← prev.next
    prev.next ← node

delete_after(prev):
    prev.next ← prev.next.next
`,
    steps: [
      {
        label: 'A chain of nodes', chip: 'Concept',
        body: ['A linked list stores every value in its own <strong>node</strong>. Beside the value, each node holds a pointer to the node after it.', 'The list itself only knows where the first node is: the <strong>head</strong>. The last node points to nothing.', 'The beads trace the reading order: start at the head, then follow one pointer after another.'],
        note: { label: 'Picture it', icon: 'bulb', text: 'A treasure hunt, where every clue tells you where the next one is hidden.' },
        lines: [1, 2, 3], state: { row: ['a', 'b', 'c'], next: NEXT, head: 'a' }, memory: mem(NEXT, ['a', 'b', 'c']),
      },
      {
        label: 'Follow the pointers', chip: 'Traversal',
        body: ['Nodes don’t have index numbers. To get to the third one, start at the head and hop from pointer to pointer, one node at a time.', 'Check the table: the nodes aren’t even next to each other in memory. Only the pointers put them in order.'],
        note: { label: 'Cost', icon: 'bolt', text: 'Getting to item k takes k hops: O(n). An array goes straight there.' },
        lines: [5, 6, 7, 8, 9], state: { row: ['a', 'b', 'c'], next: NEXT, head: 'a', walk: ['a', 'b', 'c'] }, memory: mem(NEXT, ['a', 'b', 'c'], { c: 'here' }),
      },
      {
        label: 'A new node', chip: 'Insert · 1 of 3',
        body: ['Let’s put <strong>33</strong> after 27. Start by making a node for it.', 'It can sit anywhere in memory. Nothing points to it yet, so it isn’t in the list: it floats to one side, and the beads go right past it.'],
        note: { label: 'Notice', icon: 'bulb', text: 'No one had to make space for it. Every other node stays where it is.' },
        lines: [12], state: { row: ['a', 'b', 'c'], off: { n: OFF.n }, next: NEXT, head: 'a', prev: 'b' }, memory: mem({ ...NEXT, n: null }, ['a', 'b', 'c'], { n: 'new' }),
      },
      {
        label: 'Aim it forward', chip: 'Insert · 2 of 3',
        body: ['Copy 27’s pointer into the new node, so 33 points to 45.', 'The list still reads 12 → 27 → 45. Nothing is broken, and nothing can see 33 yet.'],
        note: { label: 'Order matters', icon: 'warn', text: 'Do this step first. Re-aim 27 first and you lose your only route to 45.' },
        lines: [13], state: { row: ['a', 'b', 'c'], off: { n: OFF.n }, next: { ...NEXT, n: 'c' }, head: 'a', prev: 'b', fresh: ['n'] }, memory: mem({ ...NEXT, n: 'c' }, ['a', 'b', 'c'], { n: 'next' }),
      },
      {
        label: 'Re-link', chip: 'Insert · 3 of 3',
        body: ['Now aim 27 at the new node. 33 is in the list, so it takes its place in line: 12 → 27 → 33 → 45.', 'The drawing shuffles to make room, but the table shows no node changed address. Two pointer writes did everything. An array would have had to move 45 in memory.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(1), once you’re standing at the right spot.' },
        lines: [14], state: { row: ['a', 'b', 'n', 'c'], next: { a: 'b', b: 'n', n: 'c', c: null }, head: 'a', prev: 'b', fresh: ['b'] }, memory: mem({ a: 'b', b: 'n', n: 'c', c: null }, ['a', 'b', 'n', 'c'], { b: 'next' }),
      },
      {
        label: 'Delete by skipping', chip: 'Delete',
        body: ['To remove 27, point the node before it right past it: 12 now points to 33.', '27 still points to 33, but nothing points to 27. It falls out of line, and the list closes up behind it.'],
        note: { label: 'Cost', icon: 'bolt', text: 'A single pointer write: O(1), again once you’re at the spot.' },
        lines: [17], state: { row: ['a', 'n', 'c'], off: { b: OFF.b }, next: { a: 'n', b: 'n', n: 'c', c: null }, head: 'a', prev: 'a', fresh: ['a'], dead: ['b'] }, memory: mem({ a: 'n', b: 'n', n: 'c', c: null }, ['a', 'n', 'c'], { a: 'next', b: 'dead' }),
      },
      {
        label: 'The trade-off', chip: 'Recap',
        body: ['The unreachable node drifts away to be cleaned up, leaving 12 → 33 → 45.', 'Linked lists make inserting and removing cheap. The price is slow lookups and an extra pointer for every item.'],
        note: { label: 'Rule of thumb', icon: 'bulb', text: 'Plenty of inserting and removing in the middle: linked list. Plenty of “give me item k”: array.' },
        state: { row: ['a', 'n', 'c'], next: { a: 'n', n: 'c', c: null }, head: 'a' }, memory: mem({ a: 'n', n: 'c', c: null }, ['a', 'n', 'c']),
      },
    ],
  };
})();
