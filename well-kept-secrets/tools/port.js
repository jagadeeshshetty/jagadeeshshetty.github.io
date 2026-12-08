// Ports a Vite-built vanilla-JS app (one ES-module bundle + lazy chunks) to plain classic scripts.
// usage: SRC=<folder> node tools/port.js tools/port.config.js   (needs prettier, acorn, acorn-walk on NODE_PATH)
// A development tool only: the app never loads it.
const fs = require('fs'), path = require('path'), acorn = require('acorn'), walk = require('acorn-walk');
const { execFileSync } = require('child_process');
const cfg = require(path.resolve(process.argv[2]));
const parse = (s, type = 'module') => acorn.parse(s, { ecmaVersion: 'latest', sourceType: type, locations: true });
const pretty = (s) => execFileSync(process.env.PRETTIER || 'prettier', ['--parser', 'babel', '--print-width', '120'], { input: s, maxBuffer: 1 << 30 }).toString();

function applyEdits(src, edits) {
  edits.sort((a, b) => b.start - a.start);
  for (let i = 1; i < edits.length; i++) if (edits[i].end > edits[i - 1].start) throw new Error('overlapping edits at ' + edits[i].start);
  for (const e of edits) src = src.slice(0, e.start) + e.text + src.slice(e.end);
  return src;
}
const fileOf = (node) => (node.source.type === 'Literal' ? node.source.value : node.source.quasis[0].value.cooked);
const baseName = (f) => f.replace(/^\.\//, '').replace(/-[A-Za-z0-9_-]{8}\.js$/, '');

// ---------- 1. the main bundle ----------
let src = fs.readFileSync(cfg.main, 'utf8');
let ast = parse(src);
const edits = [], chunkNames = {}; // file -> name
// a chunk's name: the "./xx/yy.json" key it sits under (SD), else its file name minus the hash (PE)
walk.ancestor(ast, {
  ImportExpression(node, anc) {
    const file = fileOf(node);
    const prop = [...anc].reverse().find((a) => a.type === 'Property');
    const key = prop && (prop.key.value ?? prop.key.name);
    const name = typeof key === 'string' && /^\.\/.*\.json$/.test(key) ? key.slice(2, -5) : baseName(file);
    chunkNames[path.basename(file)] = name;
    edits.push({ start: node.start, end: node.end, text: `Chunks.load(${JSON.stringify(name)})`, kind: 'import' });
  },
});
// preload helper calls H(() => import(..)..., deps) -> the arrow's body
walk.simple(ast, {
  CallExpression(node) {
    const f = node.arguments[0];
    if (node.callee.type === 'Identifier' && cfg.helper === node.callee.name && f && f.type === 'ArrowFunctionExpression') {
      const inner = edits.filter((e) => e.kind === 'import' && e.start >= f.body.start && e.end <= f.body.end);
      let body = src.slice(f.body.start, f.body.end);
      for (const e of inner.sort((a, b) => b.start - a.start)) body = body.slice(0, e.start - f.body.start) + e.text + body.slice(e.end - f.body.start);
      for (const e of inner) edits.splice(edits.indexOf(e), 1);
      edits.push({ start: node.start, end: node.end, text: body });
    }
  },
});
// drop the vite runtime: the modulepreload polyfill, __vite__mapDeps and the preload helper's declarators
const drop = new Set(cfg.dropNames);
for (const st of ast.body) {
  const text = src.slice(st.start, st.end);
  if (st.type === 'ExpressionStatement' && text.includes('modulepreload') && text.includes('relList')) edits.push({ start: st.start, end: st.end, text: '' });
  if (st.type === 'VariableDeclaration') {
    const ds = st.declarations, gone = ds.filter((d) => drop.has(d.id.name));
    gone.forEach((d) => drop.delete(d.id.name));
    if (!gone.length) continue;
    if (gone.length === ds.length) { edits.push({ start: st.start, end: st.end, text: '' }); continue; }
    // remove each dropped declarator with its comma: up to the next one, or (if last) from the previous one's end
    ds.forEach((d, i) => {
      if (!gone.includes(d)) return;
      if (i + 1 < ds.length) edits.push({ start: d.start, end: ds[i + 1].start, text: '' });
      else edits.push({ start: ds[i - 1].end, end: d.end, text: '' });
    });
  }
}
if (drop.size) throw new Error('not found: ' + [...drop]);
src = pretty(applyEdits(src, edits));
if (/import\.meta|\bimport\(|__vite/.test(src)) throw new Error('vite leftovers remain');

// ---------- 2. top-level await tail -> globals + async IIFE ----------
// One declaration holding hundreds of declarators can't be split into files: make one statement per declarator.
ast = parse(src);
src = pretty(ast.body.map((st) => (st.type === 'VariableDeclaration' && st.declarations.length > 1
  ? st.declarations.map((d) => `${st.kind} ${src.slice(d.start, d.end)};`).join('\n') : src.slice(st.start, st.end))).join('\n'));
ast = parse(src);
let firstAwait = ast.body.findIndex((st) => { let hit = false; walk.full(st, (n) => { if (n.type === 'AwaitExpression') hit = true; }, { ...walk.base, Function() {} }); return hit; });
const statements = ast.body.map((st) => ({ st, text: src.slice(st.start, st.end) }));
let tail = null;
if (firstAwait >= 0) {
  const names = [], body = [];
  const idsOf = (p, out) => { walk.full(p, (n) => { if (n.type === 'Identifier') out.push(n.name); }); return out; }; // shortcut: patterns here are plain ids/destructuring without defaults
  for (const { st, text } of statements.slice(firstAwait)) {
    if (st.type === 'FunctionDeclaration') continue; // stays top-level (hoisted)
    if (st.type === 'VariableDeclaration') {
      for (const d of st.declarations) {
        if (d.id.type === 'Identifier') names.push(d.id.name); else idsOf(d.id, names);
        if (d.init) body.push(`${d.id.type === 'Identifier' ? '' : '('}${src.slice(d.id.start, d.id.end)} = ${src.slice(d.init.start, d.init.end)}${d.id.type === 'Identifier' ? '' : ')'};`);
      }
    } else if (st.type === 'ClassDeclaration') { names.push(st.id.name); body.push(`${st.id.name} = ${text};`); }
    else body.push(text);
  }
  tail = { names, body, from: firstAwait };
}

// ---------- 3. split into files ----------
const firstName = (st) => (st.type === 'VariableDeclaration' ? st.declarations[0].id.name : st.id && st.id.name);
if (cfg.autoSplit) { // no anchors: cut at statement boundaries about every `bytes` characters
  cfg.files = []; cfg.autoStarts = [0];
  let acc = 0, n = 0;
  statements.forEach(({ text }, i) => { acc += text.length; if (acc >= cfg.autoSplit.bytes && i + 1 < statements.length) { cfg.autoStarts.push(i + 1); acc = 0; } });
  cfg.autoStarts.forEach((_, k) => cfg.files.push({ name: `${cfg.autoSplit.prefix}-${k + 1}.js`, about: `${cfg.autoSplit.about} (part ${k + 1} of ${cfg.autoStarts.length}).` }));
}
const starts = cfg.autoStarts || cfg.files.map((f) => {
  if (!f.from) return 0;
  const i = f.from.startsWith('after:') ? statements.findIndex(({ st }) => firstName(st) === f.from.slice(6)) + 1 : statements.findIndex(({ st }) => firstName(st) === f.from);
  if (i <= 0) throw new Error('anchor not found: ' + f.from);
  return i;
});
fs.mkdirSync(path.join(cfg.out, 'js'), { recursive: true });
cfg.files.forEach((f, k) => {
  const a = starts[k], b = k + 1 < starts.length ? starts[k + 1] : statements.length;
  let parts = [];
  for (let i = a; i < b; i++) {
    if (tail && i >= tail.from && statements[i].st.type !== 'FunctionDeclaration') continue;
    parts.push(statements[i].text);
  }
  if (tail && b === statements.length) {
    parts.push(`let ${tail.names.join(', ')};`);
    parts.push(`// The module's top-level await, as an async start-up: its names are declared above so every script can see them.\n(async () => {\n${tail.body.join('\n')}\n})();`);
  }
  const header = `// ${f.about}\n// Ported from the reference's build; see AGENTS.md for how the files fit together.\n'use strict';\n\n`;
  fs.writeFileSync(path.join(cfg.out, 'js', f.name), pretty(header + parts.join('\n\n') + '\n'));
  console.log(f.name, b - a, 'statements');
});

// ---------- 4. lazy chunks -> Chunks.define(name, deps, factory) ----------
const outDir = path.join(cfg.out, 'js', 'i18n');
let count = 0;
for (const file of fs.readdirSync(cfg.raw)) {
  const name = chunkNames[file] || baseName(file);
  const csrc = fs.readFileSync(path.join(cfg.raw, file), 'utf8');
  const cast = parse(csrc);
  const deps = [], head = [], cedits = [];
  let ret = '';
  for (const st of cast.body) {
    if (st.type === 'ImportDeclaration') {
      const dep = chunkNames[path.basename(st.source.value)] || baseName(st.source.value);
      deps.push(dep);
      head.push(`const { ${st.specifiers.map((s) => (s.imported.name === s.local.name ? s.local.name : `${s.imported.name}: ${s.local.name}`)).join(', ')} } = m${deps.length - 1};`);
      cedits.push({ start: st.start, end: st.end, text: '' });
    } else if (st.type === 'ExportNamedDeclaration') {
      ret = `return { ${st.specifiers.map((s) => `${JSON.stringify(s.exported.name ?? s.exported.value)}: ${s.local.name}`).join(', ')} };`;
      cedits.push({ start: st.start, end: st.end, text: '' });
    } else if (/^Export/.test(st.type)) throw new Error('unhandled export in ' + file);
  }
  const body = applyEdits(csrc, cedits).trim();
  const out = `// Translations (${name}), loaded on demand by Chunks.load.\nChunks.define(${JSON.stringify(name)}, ${JSON.stringify(deps)}, function (${deps.map((_, i) => 'm' + i).join(', ')}) {\n'use strict';\n${head.join('\n')}\n${body}\n${ret}\n});\n`;
  parse(out, 'script'); // must be a valid classic script
  const dest = path.join(outDir, name + '.js');
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, out);
  count++;
}
console.log('chunks', count);
