(function () {
  // The "In and out" card: who has joined and who has left, newest chips marked.
  let before = { joined: [], left: [] };
  const order = (joined, left) => {
    const fresh = (list, old) => (list.slice(0, old.length).join() === old.join() ? old.length : 0);
    const row = (k, list, old) => (list.length ? { k, chips: list.map((text, i) => ({ text, tone: i >= fresh(list, old) ? 'new' : '' })) } : { k, none: 'nobody yet' });
    const f = { rows: [row('Joined', joined, before.joined), row('Left', left, before.left)], note: left.length > 1 ? 'They leave in the order they joined.' : left.length ? 'The first to join is the first to leave.' : 'Nothing has left yet.' };
    before = { joined, left };
    return f;
  };
  before = { joined: [], left: [] };

  Lessons.queues = {
    scene: (grid, svg) => Iso.Queue(grid, svg, { q10: '10', q20: '20', q30: '30', q40: '40', j1: 'doc', j2: 'photo', j3: 'pdf' }),
    side: { kind: 'order', title: 'In and out' },
    code: `
enqueue(x):
    put x at the rear

dequeue():
    if the queue is empty: error
    take the front item off
    return it

front():
    return the front item, leaving it there
`,
    steps: [
      {
        label: 'What is a queue?', chip: 'Concept',
        body: ['A queue is a line. You join at the back and you leave from the front, and nobody jumps ahead.', 'So the first item in is the first one out: <strong>FIFO</strong>, first in, first out.'],
        note: { label: 'Picture it', icon: 'bulb', text: 'The line at a checkout. Whoever has waited longest is served next.' },
        state: { line: ['q10', 'q20', 'q30'], inbox: 'q40' }, facts: order(['10', '20', '30'], []),
      },
      {
        label: 'Enqueue', chip: 'Operation',
        body: ['<strong>enqueue(x)</strong> adds a new item at the <strong>rear</strong>. Here 40 leaves the input tray and joins the back of the line.', 'Nobody already waiting has to move.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(1): one step, however long the line is.' },
        lines: [1, 2], state: { line: ['q10', 'q20', 'q30', 'q40'] }, facts: order(['10', '20', '30', '40'], []),
      },
      {
        label: 'Front', chip: 'Operation',
        body: ['<strong>front()</strong> tells you who is next without taking them out of the line. You will also see it called <em>peek</em>.', 'The queue is exactly as it was afterwards.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(1): the front is always in the same place.' },
        lines: [9, 10], state: { line: ['q10', 'q20', 'q30', 'q40'], peek: true, say: { front: 'front() → 10' } }, facts: order(['10', '20', '30', '40'], []),
      },
      {
        label: 'Dequeue', chip: 'Operation',
        body: ['<strong>dequeue()</strong> removes the item at the <strong>front</strong> and hands it back. 10 has waited longest, so 10 goes.', 'Everyone behind moves up one place, and 20 is now at the front.'],
        note: { label: 'Watch out', icon: 'warn', text: 'Dequeuing from an empty queue is an error.' },
        lines: [4, 5, 6, 7], state: { line: ['q20', 'q30', 'q40'], out: 'q10', say: { out: 'dequeue() → 10' } }, facts: order(['10', '20', '30', '40'], ['10']),
      },
      {
        label: 'First in, first out', chip: 'Idea',
        body: ['Dequeue again and 20 comes out. They joined as 10, 20, 30, 40 and they are leaving as 10, 20, …', 'A queue gives things back in exactly the order they arrived. A stack gives them back in reverse.'],
        note: { label: 'Notice', icon: 'bulb', text: 'You add at one end and remove at the other. A stack does both at the same end.' },
        lines: [4, 5, 6, 7], state: { line: ['q30', 'q40'], out: 'q20', say: { out: 'dequeue() → 20' } }, facts: order(['10', '20', '30', '40'], ['10', '20']),
      },
      {
        label: 'Where you meet them', chip: 'In practice',
        body: ['Whenever work arrives faster than it can be done, it waits in a queue. Send three files to a printer and they come out in the order you sent them.', 'Requests to a web server, keys you have typed, messages between programs: all queued.'],
        note: { label: 'By the way', icon: 'bulb', text: 'Exploring a maze level by level, or a graph breadth-first, also runs on a queue.' },
        state: { line: ['j1', 'j2', 'j3'], cascade: true }, facts: order(['doc', 'photo', 'pdf'], []),
      },
    ],
  };
})();
