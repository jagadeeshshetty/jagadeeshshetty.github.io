const S = process.env.SRC, OUT = process.env.OUT || S + '/out';
module.exports = { main: S + '/main.pretty.js', raw: S + '/raw', out: OUT, helper: 'X',
  dropNames: ['Dj', 'Oj', 'kj', 'Aj', 'jj', 'X'],
  autoSplit: { prefix: 'app', bytes: 250000, about: 'The app: lesson content, drawing kit, stage, translations lookup, page shell and start-up' } };
