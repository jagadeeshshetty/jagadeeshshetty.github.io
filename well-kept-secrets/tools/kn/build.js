// Builds js/i18n/kn/ui.js, kn/lessons/<id>.js, lessons-kn.js from <work>/ui.json and <work>/lessons/<id>.json
// (arrays aligned with <work>/keys/*.json), and rewrites the kn lesson list in js/app-7.js.
// Checks that {placeholders} and HTML-ish tags match the English. usage: node tools/kn/build.js <work-dir>
const fs = require('fs'), path = require('path');
const work = process.argv[2], i18n = path.join(__dirname, '../../js/i18n');
let bad = 0;
const ph = (s) => (s.match(/\{[a-zA-Z]+\}|<\/?[a-zA-Z][^>]*>/g) || []).sort().join('|');
const make = (what, keys, vals) => {
  if (keys.length !== vals.length) { console.log(`PROBLEM ${what}: ${vals.length} values for ${keys.length} keys`); bad++; return null; }
  const o = {};
  keys.forEach((k, i) => { if (ph(k) !== ph(vals[i])) { console.log(`PROBLEM ${what} #${i}: ${k.slice(0, 50)}`); bad++; } o[k] = vals[i]; });
  return o;
};
const wrap = (name, o) => `// Translations (${name}), loaded on demand by Chunks.load.\nChunks.define(${JSON.stringify(name)}, [], function () {\n'use strict';\n\nvar e=JSON.parse(${JSON.stringify(JSON.stringify(o))});\nreturn { "default": e };\n});\n`;
const rd = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
fs.mkdirSync(path.join(i18n, 'kn/lessons'), { recursive: true });
const ui = make('ui', rd(path.join(work, 'keys/ui.json')), rd(path.join(work, 'ui.json')));
if (ui) fs.writeFileSync(path.join(i18n, 'kn/ui.js'), wrap('kn/ui', { ...ui, Kannada: 'ಕನ್ನಡ' })); // plus the language's own name for the menu
const all = {}, ids = [];
const dir = path.join(work, 'lessons');
for (const f of fs.existsSync(dir) ? fs.readdirSync(dir).sort() : []) {
  const id = f.replace(/\.json$/, '');
  const o = make(id, rd(path.join(work, 'keys', f)), rd(path.join(dir, f)));
  if (!o) continue;
  all[id] = o; ids.push(id);
  fs.writeFileSync(path.join(i18n, 'kn/lessons', id + '.js'), wrap('kn/lessons/' + id, o));
}
fs.writeFileSync(path.join(i18n, 'lessons-kn.js'), wrap('lessons-kn', all));
const app = path.join(__dirname, '../../js/app-7.js');
let s = fs.readFileSync(app, 'utf8');
const block = ids.map((id) => `  "./kn/lessons/${id}.json": () => Chunks.load("kn/lessons/${id}").then((e) => e.default),`).join('\n');
s = s.replace(/(\/\/ kn-lessons:start\n)[\s\S]*?(\n\s*\/\/ kn-lessons:end)/, `$1${block}$2`);
fs.writeFileSync(app, s);
console.log(`kn: ui ${ui ? Object.keys(ui).length : 0}, ${ids.length}/80 lessons, ${bad} problems`);
