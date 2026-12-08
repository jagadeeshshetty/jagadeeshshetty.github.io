// Dev tool (never loaded by the page). Dumps the English text that a language file translates: usage
// node tools/kn/extract.js <out.json>. English comes from the app's own data (js/app-1..3.js run in a stubbed vm);
// UI strings and phrases are the keys of the Hindi chunk, minus the ones Hindi leaves as they are.
const vm = require('vm'), fs = require('fs');
const P = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => '' : P), apply: () => P, construct: () => P, set: () => true });
const ctx = { document: P, localStorage: { getItem: () => null, setItem() {} }, navigator: { language: 'en' }, Intl, console, matchMedia: () => P, requestAnimationFrame() {}, setTimeout, clearTimeout, location: { hash: '', pathname: '/' }, performance: { now: () => 0 }, getComputedStyle: () => P, CSS: P, ResizeObserver: function () {}, IntersectionObserver: function () {}, MutationObserver: function () {}, HTMLElement: function () {}, Element: function () {}, Node: function () {}, SVGElement: function () {}, Event: function () {}, URL, Chunks: { define() {}, load: () => Promise.resolve({}) }, innerWidth: 1400, innerHeight: 900 };
ctx.window = ctx; vm.createContext(ctx);
vm.runInContext([1, 2, 3].map((i) => fs.readFileSync(`js/app-${i}.js`, 'utf8')).join('\n') + '\n;globalThis.__gc = gc;', ctx);
global.Chunks = { define: (n, d, f) => (global.D = global.D || {})[n] = f };
for (const f of ['patterns', 'hi']) new Function(fs.readFileSync(`js/i18n/${f}.js`, 'utf8'))();
const hi = D.hi(D.patterns()).default;
const out = { ui: Object.keys(hi.ui), chapters: {}, phrases: Object.keys(hi.phrases).filter((k) => hi.phrases[k] !== k), lessons: {} };
for (const c of ctx.__gc) {
  out.chapters[c.n] = c.title;
  for (const l of c.lessons) if (l.lesson) out.lessons[l.lesson.id] = { title: l.lesson.title, steps: l.lesson.steps.map((s) => [s.title, s.body]) };
}
fs.writeFileSync(process.argv[2], JSON.stringify(out, null, 1));
console.log(out.ui.length, 'ui', Object.keys(out.chapters).length, 'chapters', out.phrases.length, 'phrases', Object.keys(out.lessons).length, 'lessons');
