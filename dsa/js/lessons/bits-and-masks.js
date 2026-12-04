(function () {
  const PLACE = (i) => 2 ** (7 - i), BITS = [128, 64, 32, 16, 8, 4, 2, 1];
  const VALUES = Object.fromEntries([...[64, 32, 8, 4, 2, 1].map((b) => ['x' + b, 1]), ...BITS.map((b) => ['m' + b, 1])]);
  const front = (...on) => BITS.map((b) => (on.includes(b) ? 'x' + b : null));
  const mask = (...on) => BITS.map((b) => (on.includes(b) ? ['m' + b] : []));
  const byte = (n) => [...n.toString(2).padStart(8, '0')].map((d) => ({ text: d, tone: d === '1' ? 'best' : 'quiet' }));
  const facts = (x, m, op, result, note, inverted = false) => ({
    rows: [
      { k: 'x', small: `= ${x}`, chips: byte(x) },
      { k: 'mask', small: m === null ? undefined : inverted ? `= NOT ${255 - m}` : `= ${m}`, chips: m === null ? [{ text: 'none', tone: 'quiet' }] : byte(m) },
      { k: 'Operation', v: op },
      { k: 'Result', v: result, active: true },
    ],
    note,
  });

  Lessons['bits-and-masks'] = {
    scene: (grid, svg) => Iso.SortRow(grid, svg, { values: VALUES, cells: 8, face: PLACE, behind: { cells: 8, face: PLACE } }),
    side: { kind: 'facts', title: 'The byte' },
    code: `
test(x, k):
    mask ← only bit k switched on
    return (x AND mask) is not 0

set(x, k):
    return x OR mask

clear(x, k):
    return x AND (NOT mask)

toggle(x, k):
    return x XOR mask
`,
    steps: [
      {
        label: 'A number is a row of switches', chip: 'Concept',
        body: ['Inside the machine every number is a row of <strong>bits</strong>: switches that are on or off. Each is worth double the one to its right: 1, 2, 4, 8 and so on.', 'A block means that bit is on. Here that’s 32, 8, 4 and 1, so this byte holds 45. The empty row behind is for a second number.'],
        state: { key: 'b1', row: front(32, 8, 4, 1), piles: mask(), say: { over: 2, text: '32 + 8 + 4 + 1 = 45' } }, facts: facts(45, null, '–', 45),
      },
      {
        label: 'A mask picks out one bit', chip: 'Test',
        body: ['To ask about a single bit, build a second number with only that bit on: a <strong>mask</strong>.', '<strong>AND</strong> keeps a bit only where both rows have one. The 8 bit is on in both, so something survives: the bit is set.'],
        lines: [1, 2, 3], state: { key: 'b2', row: front(32, 8, 4, 1), piles: mask(8), found: ['x8', 'm8'], say: { over: 4, text: 'on in both' } }, facts: facts(45, 8, 'x AND mask', 'not 0: the bit is on'),
      },
      {
        label: 'OR switches a bit on', chip: 'Set',
        body: ['Now a mask with only the 64 bit. <strong>OR</strong> gives a 1 wherever either row has one.', 'The 64 bit switches on and nothing else changes. 45 becomes 109.'],
        lines: [5, 6], state: { key: 'b3', row: front(64, 32, 8, 4, 1), piles: mask(64), lit: ['x64', 'm64'], say: { over: 1, text: '45 + 64 = 109' } }, facts: facts(45, 64, 'x OR mask', 109),
      },
      {
        label: 'AND with the opposite switches it off', chip: 'Clear',
        body: ['To switch the 4 bit off, turn the mask inside out: every bit on <em>except</em> the 4. Then AND.', 'Every block in front has a partner behind it apart from the 4, so that’s the only one to go. 109 becomes 105.'],
        lines: [8, 9], state: { key: 'b4', row: front(64, 32, 8, 1), piles: mask(128, 64, 32, 16, 8, 2, 1), say: { over: 5, text: '109 − 4 = 105' } }, facts: facts(109, 251, 'x AND mask', 105, undefined, true),
      },
      {
        label: 'XOR flips', chip: 'Toggle',
        body: ['<strong>XOR</strong> gives a 1 where the two rows differ. Wherever the mask has a 1, the bit in front flips over.', 'This mask has the 2 and the 1. The 2 bit comes on and the 1 bit goes off. 105 becomes 106.'],
        lines: [11, 12], state: { key: 'b5', row: front(64, 32, 8, 2), piles: mask(2, 1), lit: ['x2', 'm2', 'm1'], say: { over: 6, text: 'both flipped' } }, facts: facts(105, 3, 'x XOR mask', 106),
      },
      {
        label: 'Eight answers in a byte', chip: 'Result',
        body: ['Each of these is a single machine instruction, and takes the same time whatever the number.', 'That makes bits perfect for flags: file permissions, feature switches, which keys are held down. One 64-bit number holds sixty-four yes-or-no answers.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(1) for every operation here.' },
        state: { key: 'b6', row: front(64, 32, 8, 2), piles: mask() }, facts: facts(106, null, '–', 106),
      },
    ],
  };
})();
