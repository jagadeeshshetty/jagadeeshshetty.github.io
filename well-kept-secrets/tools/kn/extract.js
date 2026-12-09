// Writes <work>/keys/ui.json and <work>/keys/<lesson>.json: the English strings the Hindi chunks translate
// (keys whose Hindi value differs from the key). A Kannada file is an array of the same length.
// usage: node tools/kn/extract.js <work-dir>
const fs = require('fs'), path = require('path');
const work = process.argv[2], i18n = path.join(__dirname, '../../js/i18n');
const load = (f) => { let o; global.Chunks = { define: (n, d, fn) => { o = fn().default; } }; eval(fs.readFileSync(f, 'utf8')); return o; };
const keys = (o) => Object.keys(o).filter((k) => k !== o[k]);
fs.mkdirSync(path.join(work, 'keys'), { recursive: true });
fs.writeFileSync(path.join(work, 'keys/ui.json'), JSON.stringify(keys(load(path.join(i18n, 'hi/ui.js')))));
for (const f of fs.readdirSync(path.join(i18n, 'hi/lessons')))
  fs.writeFileSync(path.join(work, 'keys', f.replace(/\.js$/, '.json')), JSON.stringify(keys(load(path.join(i18n, 'hi/lessons', f)))));
