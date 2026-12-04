(function () {
  const OPS = ['push_front', 'push_back', 'pop_front', 'pop_back'];
  const glance = (on, note) => ({ rows: OPS.map((op) => ({ k: `${op}()`, v: 'O(1)', active: op === on })), note });
  const pal = (front, back, left, note) => ({ rows: [{ k: 'From the front', v: front }, { k: 'From the back', v: back }, { k: 'Letters left', v: left }], note });

  Lessons.deques = {
    scene: (grid, svg) => Iso.Deque(grid, svg, { d10: '10', d20: '20', d30: '30', d40: '40', d50: '50', l1: 'L', e1: 'E', v: 'V', e2: 'E', l2: 'L' }),
    side: { kind: 'facts', title: 'At a glance' },
    code: `
push_front(x):
    put x at the front

push_back(x):
    put x at the back

pop_front():
    take the front item off, return it

pop_back():
    take the back item off, return it

is_palindrome(word):
    put every letter in a deque
    while more than one is left:
        if pop_front() ≠ pop_back(): return no
    return yes
`,
    steps: [
      {
        label: 'Open at both ends', chip: 'Concept',
        body: ['A stack lets you in and out at one end. A queue lets you in at one end and out at the other. A <strong>deque</strong> (say “deck”) is a double-ended queue: you can add or remove at <em>either</em> end.', 'It has a front and a back, and a way in and out at each.'],
        note: { label: 'Picture it', icon: 'bulb', text: 'A train: carriages can be coupled or uncoupled at either end, never in the middle.' },
        state: { line: ['d20', 'd30', 'd40'], start: 1 }, facts: glance(null, 'Nothing in the middle is ever touched.'),
      },
      {
        label: 'push_back', chip: 'Operation',
        body: ['<strong>push_back(10)</strong> adds at the back. 10 becomes the new back; nothing else moves.', 'So far this is just a queue’s enqueue.'],
        lines: [4, 5], state: { line: ['d10', 'd20', 'd30', 'd40'], start: 0, say: { back: 'push_back(10)' } }, facts: glance('push_back'),
      },
      {
        label: 'push_front', chip: 'Operation',
        body: ['<strong>push_front(50)</strong> adds at the other end, in front of everything.', 'A queue cannot do this: nobody is allowed to join at the front of a line.'],
        lines: [1, 2], state: { line: ['d10', 'd20', 'd30', 'd40', 'd50'], start: 0, say: { front: 'push_front(50)' } }, facts: glance('push_front'),
      },
      {
        label: 'pop_front', chip: 'Operation',
        body: ['<strong>pop_front()</strong> takes the front item off and hands it back.', '50 went in at the front and came straight back out of it. Use only this end and a deque behaves as a <strong>stack</strong>.'],
        lines: [7, 8], state: { line: ['d10', 'd20', 'd30', 'd40'], start: 0, front: 'd50', say: { front: 'pop_front() → 50' } }, facts: glance('pop_front', 'In and out at one end: last in, first out.'),
      },
      {
        label: 'pop_back', chip: 'Operation',
        body: ['<strong>pop_back()</strong> takes from the back instead.', 'Push at one end and pop at the other and it is a <strong>queue</strong>. A deque is both, and every one of its four operations is O(1).'],
        note: { label: 'Cost', icon: 'bolt', text: 'Only the ends change, so the length of the deque never matters.' },
        lines: [10, 11], state: { line: ['d20', 'd30', 'd40'], start: 1, back: 'd10', say: { back: 'pop_back() → 10' } }, facts: glance('pop_back', 'In at one end, out at the other: first in, first out.'),
      },
      {
        label: 'Using both ends', chip: 'Example',
        body: ['Some jobs need both ends at once. Is LEVEL a <strong>palindrome</strong>, a word that reads the same backwards?', 'Put its letters in a deque. If it is one, the letter at the front must always match the letter at the back.'],
        lines: [13, 14], state: { line: ['l1', 'e1', 'v', 'e2', 'l2'], start: 0 }, facts: pal('–', '–', 5),
      },
      {
        label: 'Compare the ends', chip: 'Example',
        body: ['Pop one letter from each end and compare them. L and L: they match, so carry on with what is left.', 'Neither pop had to search for anything. Each took one step.'],
        lines: [15, 16], state: { line: ['e1', 'v', 'e2'], start: 1, back: 'l1', front: 'l2', say: { over: 'L = L' } }, facts: pal('L', 'L', 3, 'They match.'),
      },
      {
        label: 'Until one is left', chip: 'Result',
        body: ['Again: E and E. They match too. One letter is left, and a single letter has nothing to disagree with.', 'LEVEL is a palindrome, found by working inwards from both ends.'],
        note: { label: 'Where you meet them', icon: 'bulb', text: 'Undo histories with a size limit, sliding-window maximums, schedulers that take work from either end.' },
        lines: [15, 16, 17], state: { line: ['v'], start: 2, back: 'e1', front: 'e2', say: { over: 'E = E: palindrome' } }, facts: pal('E', 'E', 1, 'LEVEL is a palindrome.'),
      },
    ],
  };
})();
