const S = process.env.SRC, OUT = process.env.OUT || S + '/out';
module.exports = { main: S + '/main.pretty.js', raw: S + '/raw', out: OUT, helper: 'h',
  dropNames: ['__vite__mapDeps', 'l', 'u', 'd', 'f', 'p', 'm', 'h'],
  autoSplit: { prefix: 'app', bytes: 150000, about: 'The app: icons, SQL engine, lesson content, page shell and start-up' } };
