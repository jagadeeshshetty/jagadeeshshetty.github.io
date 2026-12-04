(function () {
  const PLACE = (i) => 2 ** (7 - i), BITS = [128, 64, 32, 16, 8, 4, 2, 1];
  const VALUES = { hi: 1, lo: 1, eight: 1, four: 1, m8: 1, m2: 1, m1: 1 };
  const front = (at) => BITS.map((b) => at[b] ?? null);
  const behind = (...on) => BITS.map((b) => (on.includes(b) ? ['m' + b] : []));
  const byte = (n) => [...n.toString(2).padStart(8, '0')].map((d) => ({ text: d, tone: d === '1' ? 'best' : 'quiet' }));
  const facts = (x, trick, gives, note) => ({ rows: [{ k: 'x', small: `= ${x}`, chips: byte(x) }, { k: 'Trick', v: trick }, { k: 'Gives', v: gives, active: true }], note });

  Lessons['bit-tricks'] = {
    scene: (grid, svg) => Iso.SortRow(grid, svg, { values: VALUES, cells: 8, face: PLACE, behind: { cells: 8, face: PLACE } }),
    side: { kind: 'facts', title: 'The byte' },
    code: `
double(x):
    return x << 1

halve(x):
    return x >> 1

count_ones(x):
    count ← 0
    while x is not 0:
        x ← x AND (x − 1)    // drops the lowest 1
        count ← count + 1
    return count

is_power_of_two(x):
    return x is not 0 and (x AND (x − 1)) = 0
`,
    steps: [
      {
        label: 'Each place is worth double', chip: 'Recap',
        body: ['This is 5: the 4 bit and the 1 bit. Every place in the row is worth twice the place to its right.', 'So sliding the bits along the row does arithmetic. The row behind is spare for now.'],
        state: { key: 't1', row: front({ 4: 'hi', 1: 'lo' }), piles: behind(), say: { over: 5, text: '4 + 1 = 5' } }, facts: facts(5, '–', 5),
      },
      {
        label: 'Shift left to double', chip: 'Shift',
        body: ['<strong>x &lt;&lt; 1</strong> slides every bit one place left. Each lands on a place worth twice as much, so the whole number doubles: 10.', 'Shifting by k places multiplies by 2<sup>k</sup>.'],
        lines: [1, 2], state: { key: 't2', after: 't1', row: front({ 8: 'hi', 2: 'lo' }), piles: behind(), script: [[{ shift: 'hi' }, { shift: 'lo' }]], say: { over: 4, text: '8 + 2 = 10' } }, facts: facts(5, 'x << 1', 10),
      },
      {
        label: 'Shift right to halve', chip: 'Shift',
        body: ['<strong>x &gt;&gt; 1</strong> slides everything back to the right. Every bit is worth half what it was: 10 becomes 5.'],
        lines: [4, 5], state: { key: 't3', after: 't2', row: front({ 4: 'hi', 1: 'lo' }), piles: behind(), script: [[{ shift: 'hi' }, { shift: 'lo' }]], say: { over: 5, text: '4 + 1 = 5' } }, facts: facts(10, 'x >> 1', 5),
      },
      {
        label: 'What falls off the end', chip: 'Shift',
        body: ['Shift right once more. The 1 bit has nowhere to go, so it’s dropped. 5 becomes 2: halved, with the remainder thrown away.', 'That last bit tells you whether a number is odd. <strong>x AND 1</strong> reads it, and it’s the fastest odd-or-even test there is.'],
        lines: [4, 5], state: { key: 't4', after: 't3', row: front({ 2: 'hi' }), piles: behind(), script: [{ shift: 'hi' }], say: { over: 6, text: '5 ÷ 2 = 2' } }, facts: facts(5, 'x >> 1', 2, 'The remainder, 1, is lost.'),
      },
      {
        label: 'One less than a number', chip: 'Trick',
        body: ['A new number: 12, which is 8 + 4. Behind it stands 12 − 1 = 11.', 'Subtracting 1 always does the same thing to the bits. The lowest 1 switches off, and every 0 below it switches on. Everything above stays as it was.'],
        state: { key: 't5', row: front({ 8: 'eight', 4: 'four' }), piles: behind(8, 2, 1), lit: ['four', 'm2', 'm1'], say: { over: 5, text: 'the lowest 1' } }, facts: facts(12, 'x − 1', 11),
      },
      {
        label: 'AND them and the lowest 1 vanishes', chip: 'Trick',
        body: ['Now <strong>x AND (x − 1)</strong>. Above the lowest 1 the two rows match, so those bits survive. From the lowest 1 down, they never both have a block.', 'Exactly one bit disappears: 12 becomes 8.'],
        lines: [10], state: { key: 't6', row: front({ 8: 'eight' }), piles: behind(8, 2, 1), found: ['eight', 'm8'], say: { over: 4, text: '12 AND 11 = 8' } }, facts: facts(12, 'x AND (x − 1)', 8),
      },
      {
        label: 'Two things that buys you', chip: 'Result',
        body: ['To count the 1s in a number, keep knocking off the lowest until nothing’s left. The loop runs once per 1, not once per bit.', 'A power of two has exactly one bit on. So x is a power of two when knocking that bit off leaves 0, as it would here.'],
        note: { label: 'Worth knowing', text: 'Compilers already turn × 2 and ÷ 2 into shifts. Write the arithmetic you mean, and save these for when bits are the point.' },
        lines: [7, 8, 9, 10, 11, 12, 14, 15], state: { key: 't7', row: front({ 8: 'eight' }), piles: behind() }, facts: facts(8, 'x AND (x − 1)', 0, 'So 8 is a power of two.'),
      },
    ],
  };
})();
