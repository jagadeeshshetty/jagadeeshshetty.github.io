(function () {
  const FEWEST = [0, 1, 2, 1, 1, 2, 2, 2];
  const upto = (n) => Object.fromEntries(FEWEST.slice(0, n).map((v, i) => [`0,${i}`, v]));
  const facts = (amount, fewest, note) => ({ rows: [{ k: 'Coins', chips: [1, 3, 4].map((text) => ({ text })) }, { k: 'Amount', v: amount }, { k: 'Fewest coins', v: fewest, active: true }], note });

  Lessons['coin-change'] = {
    scene: (grid, svg) => Iso.Table(grid, svg, { rows: 1, cols: 8, across: ['0', '1', '2', '3', '4', '5', '6', '7'], down: ['fewest'] }),
    side: { kind: 'facts', title: 'Making change' },
    code: `
fewest_coins(coins, amount):
    fewest[0] ← 0
    for a from 1 to amount:
        fewest[a] ← 1 + the smallest of fewest[a − c],
            over every coin c that is not bigger than a
    return fewest[amount]
`,
    steps: [
      {
        label: 'When greedy goes wrong', chip: 'Problem',
        body: ['With coins worth 1, 3 and 4, what is the fewest needed to make 6? The obvious method, biggest coin first, gives 4 + 1 + 1: three coins. But 3 + 3 does it in two.', 'Being greedy does not always work. Dynamic programming does: work out the answer for every smaller amount first. Making 0 takes no coins.'],
        lines: [2], state: { values: upto(1) }, facts: facts(0, 0),
      },
      {
        label: 'Build up from below', chip: 'Fill',
        body: ['For 1 and 2, only the 1-coin fits. So the answer is one coin plus the answer for one less.'],
        lines: [3, 4], state: { values: upto(3), lit: ['0,1'], say: { at: '0,2', text: '1 + 1 = 2' } }, facts: facts(2, 2),
      },
      {
        label: 'Try every last coin', chip: 'Decision',
        body: ['For 3 there is a choice. If the last coin is a 1, the rest is 2, which needs two coins: three in all. If the last coin is a 3, the rest is 0: one coin.', 'Whatever the best way is, it ends with <em>some</em> coin. Try each, and keep the best.'],
        lines: [4, 5], state: { values: upto(4), lit: ['0,0', '0,2'], found: ['0,3'], say: { at: '0,3', text: 'min(1 + 2, 1 + 0) = 1' } }, facts: facts(3, 1),
      },
      {
        label: 'Each cell reads back', chip: 'Fill',
        body: ['4 is a single coin. 5 looks back by 1, by 3 and by 4, at the cells for 4, 2 and 1, and takes the smallest: 4 and then 1.', 'Every cell is filled the same way, from cells already known.'],
        lines: [4, 5], state: { values: upto(6), lit: ['0,4', '0,2', '0,1'], say: { at: '0,5', text: '1 + 1 = 2' } }, facts: facts(5, 2),
      },
      {
        label: 'The case greedy missed', chip: 'Fill',
        body: ['6 looks back at 5, 3 and 2, which need 2, 1 and 2 coins. The best is through 3: one more coin makes two. That is 3 + 3.', 'Nothing was assumed about which coin is best. Every option was simply checked.'],
        lines: [4, 5], state: { values: upto(7), lit: ['0,5', '0,3', '0,2'], found: ['0,6'], say: { at: '0,6', text: 'min(3, 2, 3) = 2' } }, facts: facts(6, 2, 'Greedy would have used three.'),
      },
      {
        label: 'Any amount', chip: 'Result',
        body: ['7 is two coins as well, 3 + 4. The table can go on as far as is needed.', 'A greedy choice is quick and sometimes wrong. A table of subproblems is a little slower and always right.'],
        note: { label: 'Cost', icon: 'bolt', text: 'O(amount × number of coins).' },
        lines: [6], state: { values: upto(8), found: ['0,7'] }, facts: facts(7, 2),
      },
    ],
  };
})();
