(function () {
  const LABELS = { f4: '4', f3: '3', f2a: '2', f1a: '1', f0a: '0', f1b: '1', f2b: '2', f1c: '1', f0b: '0' };
  const CALLS = { f4: '', f3: 'L', f2b: 'R', f2a: 'LL', f1b: 'LR', f1c: 'RL', f0b: 'RR', f1a: 'LLL', f0a: 'LLR' };
  const { f1c, f0b, ...PRUNED } = CALLS; // the memo hit on the right never makes these two calls
  const LEFT = { f1a: '1', f0a: '0', f2a: '1', f1b: '1', f3: '2' };
  const facts = (memo, calls, note) => ({
    rows: [{ k: 'Memo', small: 'n → fib(n)', chips: memo.length ? memo.map((text) => ({ text })) : [{ text: 'empty', tone: 'quiet' }], active: memo.length > 0 }, { k: 'Calls made', v: calls }],
    note,
  });

  Lessons.memoization = {
    scene: (grid, svg) => Iso.Tree(grid, svg, { labels: LABELS, spread: [220, 110, 68.75] }),
    side: { kind: 'facts', title: 'What’s remembered' },
    code: `
fib(n):
    if n < 2: return n
    if memo has n: return memo[n]    // seen it before
    answer ← fib(n − 1) + fib(n − 2)
    memo[n] ← answer                 // write it down
    return answer
`,
    steps: [
      {
        label: 'A recursion that branches', chip: 'Problem',
        body: ['Each Fibonacci number is the sum of the two before it: fib(n) = fib(n − 1) + fib(n − 2). As a recursive function, every call makes two more.', 'Here’s every call made to work out fib(4). Each node is one call, labelled with its n. Nine calls, for a tiny number.'],
        lines: [1, 2, 4], state: { tree: CALLS }, facts: facts([], 9),
      },
      {
        label: 'The same work, twice', chip: 'Problem',
        body: ['Look at the two calls for fib(2). They ask the same question, and each works out the same answer from scratch, with its own calls underneath.', 'It gets worse fast. fib(5) repeats the whole of fib(3) twice. fib(40) makes over 300 million calls, almost all of them repeats.'],
        note: { label: 'Cost', icon: 'warn', text: 'About 1.6 times as many calls for every step up in n: exponential.' },
        state: { tree: CALLS, lit: ['f2a', 'f2b'], dim: ['f4', 'f3', 'f1b'], say: { at: 'f2b', text: 'worked out again' } }, facts: facts([], 9, 'fib(2) is worked out twice, fib(1) three times.'),
      },
      {
        label: 'Write the answers down', chip: 'Fix',
        body: ['The fix is almost too simple. The first time a call finishes, store its answer in a table, the <strong>memo</strong>, under its n.', 'Follow the left side down and back up: fib(2) is 1, then fib(3) is 2. Both are now recorded.'],
        lines: [4, 5], state: { tree: CALLS, marks: LEFT, found: ['f2a', 'f3'] }, facts: facts(['2 → 1', '3 → 2'], 5),
      },
      {
        label: 'Look it up instead', chip: 'Fix',
        body: ['Now the right side asks for fib(2) again. Before doing any work, check the memo: the answer is already there.', 'That call returns straight away, and the calls it would have made never happen. A whole subtree disappears.'],
        lines: [3], state: { tree: PRUNED, marks: { ...LEFT, f2b: '1' }, found: ['f2a', 'f2b'], say: { at: 'f2b', text: 'from the memo' } }, facts: facts(['2 → 1', '3 → 2'], 6),
      },
      {
        label: 'Each question once', chip: 'Result',
        body: ['fib(4) is 2 + 1 = 3, from seven calls rather than nine. The saving grows quickly: with a memo, fib(40) takes 79 calls, not 300 million.', 'This is <strong>dynamic programming</strong>, top-down: ordinary recursion plus a table, so no subproblem is ever solved twice.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(n): there are only n + 1 distinct questions, and each is answered once.' },
        lines: [4, 5, 6], state: { tree: PRUNED, marks: { ...LEFT, f2b: '1', f4: '3' }, found: ['f4'], say: { at: 'f4', text: 'fib(4) = 3' } }, facts: facts(['2 → 1', '3 → 2', '4 → 3'], 7),
      },
      {
        label: 'When it helps', chip: 'Recognise',
        body: ['Memoization pays off when two things hold. The problem splits into smaller problems of the same kind. And those smaller problems <em>overlap</em>: the same ones keep coming up.', 'Fibonacci has both. Merge sort has only the first: its halves never repeat, so there’s nothing worth remembering.'],
        note: { label: 'Rule of thumb', text: 'A recursion that keeps asking the same questions wants a memo.' },
        state: { tree: PRUNED, marks: { ...LEFT, f2b: '1', f4: '3' }, lit: ['f2a', 'f2b'] }, facts: facts(['2 → 1', '3 → 2', '4 → 3'], 7, 'Overlapping subproblems are the giveaway.'),
      },
    ],
  };
})();
