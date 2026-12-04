(function () {
  const LABELS = { a1: '1', a4: '4', a6: '6', b2: '2', b3: '3', b5: '5' };
  const facts = (merged, a, b, note) => ({
    rows: [
      { k: 'Merged so far', chips: merged.length ? merged.map((text) => ({ text, tone: 'best' })) : [{ text: 'nothing yet', tone: 'quiet' }], active: true },
      { k: 'Front of list A', v: a },
      { k: 'Front of list B', v: b },
    ],
    note,
  });
  const START = { row: ['a1', 'a4', 'a6'], off: { b2: 68.75, b3: 206.25, b5: 343.75 }, next: { a1: 'a4', a4: 'a6', a6: null, b2: 'b3', b3: 'b5', b5: null }, head: 'a1' };
  const DONE = { a1: 'b2', b2: 'b3', b3: 'a4', a4: 'b5', b5: 'a6', a6: null }, ALL = ['a1', 'b2', 'b3', 'a4', 'b5', 'a6'];

  Lessons['merge-sorted-lists'] = {
    scene: (grid, svg) => Iso.List(grid, svg, LABELS),
    side: { kind: 'facts', title: 'The merge' },
    code: `
merge(a, b):
    tail ← a dummy node before the result
    while both lists have nodes:
        take whichever front node is smaller
        tail.next ← that node
        tail ← that node
    tail.next ← whatever list is left
    return the node after the dummy
`,
    steps: [
      {
        label: 'Two lists into one', chip: 'Problem',
        body: ['Two linked lists, each already in order: 1, 4, 6 in front and 2, 3, 5 behind. Combine them into one sorted list.', 'With arrays this needs a third array to copy into. With linked lists, no node is copied or moved in memory. Only pointers change.'],
        state: START, facts: facts([], 1, 2),
      },
      {
        label: 'Compare the fronts', chip: 'Step',
        body: ['Both lists are sorted, so the smallest node overall is at the front of one of them. 1 is smaller than 2: it becomes the head of the result.'],
        lines: [3, 4], state: { ...START, walk: ['a1'] }, facts: facts([1], 4, 2),
      },
      {
        label: 'Splice the smaller one in', chip: 'Step',
        body: ['Now the fronts are 4 and 2. 2 is smaller, so it comes next: point 1 at 2, and 2 on to whatever follows.', 'Two pointers were rewritten. The node itself is the same node it always was.'],
        lines: [5, 6], state: { row: ['a1', 'b2', 'a4', 'a6'], off: { b3: 206.25, b5: 343.75 }, next: { a1: 'b2', b2: 'a4', a4: 'a6', a6: null, b3: 'b5', b5: null }, head: 'a1', fresh: ['a1', 'b2'] }, facts: facts([1, 2], 4, 3),
      },
      {
        label: 'Again', chip: 'Step',
        body: ['4 against 3: 3 is next. It goes in after 2.'],
        lines: [4, 5, 6], state: { row: ['a1', 'b2', 'b3', 'a4', 'a6'], off: { b5: 481.25 }, next: { a1: 'b2', b2: 'b3', b3: 'a4', a4: 'a6', a6: null, b5: null }, head: 'a1', fresh: ['b2', 'b3'] }, facts: facts([1, 2, 3], 4, 5),
      },
      {
        label: 'Whichever is smaller', chip: 'Step',
        body: ['4 against 5: this time the node already in line wins, and nothing needs rewiring. Then 6 against 5: 5 goes in before 6.'],
        lines: [4, 5, 6], state: { row: ALL, next: DONE, head: 'a1', fresh: ['a4', 'b5'] }, facts: facts([1, 2, 3, 4, 5], 6, '–'),
      },
      {
        label: 'One list', chip: 'Result',
        body: ['When one list runs out, the rest of the other is already in order and already linked: attach it and stop.', 'Six nodes, one pass, and not one of them was copied. This is the merge step of merge sort, done on a linked list.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(n + m) time and O(1) extra space.' },
        lines: [7, 8], state: { row: ALL, next: DONE, head: 'a1' }, facts: facts([1, 2, 3, 4, 5, 6], '–', '–'),
      },
    ],
  };
})();
