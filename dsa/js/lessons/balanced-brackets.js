(function () {
  const INPUT = ['(', '[', ']', ')'];
  const facts = (read, note) => ({
    rows: [
      { k: 'Input', chips: INPUT.map((text, i) => ({ text, tone: i < read ? 'quiet' : i === read ? 'best' : '' })), active: true },
      { k: 'Characters read', v: read },
    ],
    note,
  });

  Lessons['balanced-brackets'] = {
    scene: (grid, svg) => Iso.Stack(grid, svg, { round: '(', square: '[' }),
    side: { kind: 'facts', title: 'Reading along' },
    code: `
balanced(text):
    for each character c:
        if c opens a bracket: push it
        if c closes one:
            if the stack is empty: return no
            if the top does not match c: return no
            pop
    return whether the stack is empty
`,
    steps: [
      {
        label: 'Does every bracket close?', chip: 'Problem',
        body: ['Is ( [ ] ) balanced? Each opener needs a closer of the same kind, and they have to close in the reverse order they opened.', '“Most recent first” is exactly what a stack gives you. Read the text from left to right; the first character is waiting.'],
        state: { stack: [], inbox: 'round' }, facts: facts(0),
      },
      {
        label: 'Openers go on the stack', chip: 'Push',
        body: ['( opens a bracket. There’s nothing to check yet, so push it and move on. It waits there until its closer shows up.'],
        lines: [3], state: { stack: ['round'], inbox: 'square', op: 'push' }, facts: facts(1),
      },
      {
        label: 'The newest waits on top', chip: 'Push',
        body: ['[ opens another one. Push it. The stack now holds the brackets that are still open, the most recent on top.'],
        lines: [3], state: { stack: ['round', 'square'], op: 'push' }, facts: facts(2),
      },
      {
        label: 'A closer checks the top', chip: 'Pop',
        body: ['] closes a bracket. The one it has to close is whichever opened last: the top of the stack. That’s [, the same kind. Pop it.'],
        lines: [4, 5, 6, 7], state: { stack: ['round'], out: ['square'], op: 'pop', say: { out: '[ ] match' } }, facts: facts(3),
      },
      {
        label: 'Empty at the end', chip: 'Result',
        body: [') closes (, which is now on top. Pop it. The text is done and the stack is empty: every bracket found its partner.', 'One pass, one stack.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(n) time. The stack never grows beyond the deepest nesting.' },
        lines: [8], state: { stack: [], out: ['square', 'round'], op: 'pop', say: { out: '( ) match' } }, facts: facts(4, 'Balanced.'),
      },
      {
        label: 'Three ways to fail', chip: 'Watch out',
        body: ['Try ( ] instead. The closer ] checks the top and finds (, the wrong kind: not balanced.', 'The other two failures: a closer turns up while the stack is empty, or the text ends with something still on the stack.'],
        note: { label: 'Where it’s used', icon: 'bulb', text: 'Compilers, code editors, and anything that reads nested text such as HTML or JSON.' },
        lines: [6], state: { stack: ['round'], op: 'top', peek: true, say: { top: '] cannot close (' } }, facts: facts(1, 'Not balanced.'),
      },
    ],
  };
})();
