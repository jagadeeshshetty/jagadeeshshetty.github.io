// Dev tool (never loaded by the page). Builds js/i18n/kn.js (Kannada) from the translation work files.
// usage: node tools/kn/build.js <work dir>     the work dir holds en.json (from extract.js) and
//   ui.json, chapters.json, phrases-*.json (arrays in en.json's order), patterns.txt, lessons/<id>.json ({title, steps}).
// Anything missing is left out, so the app shows English for it. Checks that {placeholders} and HTML tags match the English.
const fs = require('fs'), path = require('path');
const W = process.argv[2], en = JSON.parse(fs.readFileSync(path.join(W, 'en.json'), 'utf8'));
const rd = (f) => JSON.parse(fs.readFileSync(path.join(W, f), 'utf8'));
const has = (f) => fs.existsSync(path.join(W, f));
let problems = 0;
const bad = (m) => { problems++; console.log('PROBLEM', m); };
const ph = (s) => (s.match(/\{\w+\}|\$\d/g) || []).sort().join('|');
const tags = (s) => (s.match(/<\/?[a-zA-Z][^>]*>/g) || []).map((t) => t.replace(/\s.*|>/g, '')).sort().join(''); // the same tags, in any order: Kannada word order differs
const check = (what, a, b) => { if (ph(a) !== ph(b)) bad(`${what}: placeholders differ: ${a.slice(0, 60)}`); if (tags(a) !== tags(b)) bad(`${what}: tags differ: ${a.slice(0, 60)}`); };
const pair = (keys, vals, what) => {
  const o = {};
  if (vals.length !== keys.length) { bad(`${what}: ${vals.length} translated, ${keys.length} expected`); return o; }
  keys.forEach((k, i) => { check(`${what}[${i}]`, k, vals[i]); o[k] = vals[i]; });
  return o;
};
const ui = has('ui.json') ? pair(en.ui, rd('ui.json'), 'ui') : {};
const chapters = {};
if (has('chapters.json')) Object.keys(en.chapters).forEach((k, i) => (chapters[k] = rd('chapters.json')[i]));
let ph2 = [];
for (let i = 0; has(`phrases-${i}.json`); i++) ph2 = ph2.concat(rd(`phrases-${i}.json`));
const phrases = ph2.length ? pair(en.phrases, ph2, 'phrases') : {};
const lessons = {};
for (const [id, l] of Object.entries(en.lessons)) {
  if (!has(`lessons/${id}.json`)) continue;
  const k = rd(`lessons/${id}.json`);
  if (k.steps.length !== l.steps.length) { bad(`lesson ${id}: ${k.steps.length} steps, ${l.steps.length} expected`); continue; }
  check(`${id} title`, l.title, k.title);
  k.steps.forEach((s, i) => { check(`${id} step ${i + 1} title`, l.steps[i][0], s[0]); check(`${id} step ${i + 1} body`, l.steps[i][1], s[1]); });
  lessons[id] = k;
}
const pat = has('patterns.txt') ? fs.readFileSync(path.join(W, 'patterns.txt'), 'utf8').trim() : null;
const js = (o) => JSON.stringify(o);
const out = `// Translations (kn: Kannada), loaded on demand by Chunks.load. Written by hand; see PROGRESS.md.
Chunks.define("kn", ["patterns"], function (m0) {
'use strict';
const { t: e } = m0;
var t = (e, t) => ({ one: \`{n} \${e}\`, other: \`{n} \${t}\` });
return { "default": { ui: ${js(ui)}, chapters: ${js(chapters)}, phrases: ${js(phrases)}, patterns: ${pat || '[]'}, lessons: ${js(lessons)} } };
});
`;
new Function('Chunks', out.replace(/^\/\/.*\n/, '')); // must parse
fs.writeFileSync(path.join(__dirname, '../../js/i18n/kn.js'), out);
console.log(`kn.js: ${Object.keys(ui).length} ui, ${Object.keys(chapters).length} chapters, ${Object.keys(phrases).length} phrases, ${Object.keys(lessons).length}/${Object.keys(en.lessons).length} lessons, patterns ${pat ? 'yes' : 'no'}; ${problems} problems`);
