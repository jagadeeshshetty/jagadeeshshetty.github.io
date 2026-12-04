(function () {
  const _ = null;
  const facts = (items, head, tail, note) => ({
    rows: [
      { k: 'In the queue', small: 'front first', chips: items.length ? items.map((text) => ({ text })) : [{ text: 'empty', tone: 'quiet' }], active: true },
      { k: 'head', v: head },
      { k: 'tail', v: tail },
    ],
    note,
  });

  Lessons['circular-buffer'] = {
    scene: (grid, svg) => Iso.SortRow(grid, svg, { values: { a: 'A', b: 'B', c: 'C', d: 'D', e: 'E', f: 'F', g: 'G' }, cells: 6, markers: ['head', 'tail'] }),
    side: { kind: 'facts', title: 'The buffer' },
    code: `
enqueue(x):
    if size = capacity: error
    buffer[tail] ← x
    tail ← (tail + 1) mod capacity
    size ← size + 1

dequeue():
    if size = 0: error
    x ← buffer[head]
    head ← (head + 1) mod capacity
    size ← size − 1
    return x
`,
    steps: [
      {
        label: 'A queue in an array', chip: 'Problem',
        body: ['A queue adds at one end and removes at the other. In a plain array, removing from the front means shuffling everything else down: O(n) each time.', 'A <strong>circular buffer</strong> never shuffles. It keeps two indexes instead: <em>head</em>, where the next item leaves, and <em>tail</em>, where the next one goes in.'],
        state: { key: 'r1', row: [_, _, _, _, _, _], marks: { head: 0, tail: 0 } }, facts: facts([], 0, 0),
      },
      {
        label: 'Enqueue: write at tail', chip: 'Enqueue',
        body: ['Each new item is written at tail, and tail moves one cell along. Four items in: tail is at 4.'],
        lines: [3, 4], state: { key: 'r2', row: ['a', 'b', 'c', 'd', _, _], marks: { head: 0, tail: 4 } }, facts: facts(['A', 'B', 'C', 'D'], 0, 4),
      },
      {
        label: 'Dequeue: read at head', chip: 'Dequeue',
        body: ['To remove, read the item at head and move head along. A and B leave. Nothing else moved: the queue just starts further in now.', 'Cells 0 and 1 are free again.'],
        lines: [9, 10], state: { key: 'r3', row: [_, _, 'c', 'd', _, _], marks: { head: 2, tail: 4 } }, facts: facts(['C', 'D'], 2, 4),
      },
      {
        label: 'Off the end, back to the start', chip: 'Wrap',
        body: ['Two more go in, at cells 4 and 5. Tail would now be 6, but there is no cell 6. It <strong>wraps round</strong> to 0.', 'That is the “mod capacity” in the code, and it is the whole idea: the end of the array is joined to its beginning.'],
        lines: [4], state: { key: 'r4', row: [_, _, 'c', 'd', 'e', 'f'], marks: { head: 2, tail: 0 } }, facts: facts(['C', 'D', 'E', 'F'], 2, 0),
      },
      {
        label: 'Reusing the space', chip: 'Wrap',
        body: ['G goes into cell 0, the space A left behind. In the array it looks out of order. Read from head, wrapping at the end, it is exactly right: C, D, E, F, G.'],
        lines: [3, 4], state: { key: 'r5', row: ['g', _, 'c', 'd', 'e', 'f'], marks: { head: 2, tail: 1 }, lit: ['g'] }, facts: facts(['C', 'D', 'E', 'F', 'G'], 2, 1),
      },
      {
        label: 'Round and round', chip: 'Result',
        body: ['C and D leave, and head moves on to 4. The live part of the queue now runs off the end of the array and back in at the start.', 'Nothing was ever shifted, and no memory was asked for after the start.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(1) for both operations, in a fixed block of memory. Used for audio, network packets and keyboard input.' },
        state: { key: 'r6', row: ['g', _, _, _, 'e', 'f'], marks: { head: 4, tail: 1 } }, facts: facts(['E', 'F', 'G'], 4, 1),
      },
    ],
  };
})();
