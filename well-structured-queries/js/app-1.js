// The app: icons, SQL engine, lesson content, page shell and start-up (part 1 of 4).
// Ported from the reference's build; see AGENTS.md for how the files fit together.
"use strict";

var e = {
  "panel-open": `<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/><path d="m14 9 3 3-3 3"/>`,
  "panel-close": `<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/><path d="m16 15-3-3 3-3"/>`,
  table: `<path d="M12 3v18"/><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18"/><path d="M3 15h18"/>`,
  rows: `<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M21 9H3"/><path d="M21 15H3"/>`,
  scissors: `<circle cx="6" cy="6" r="3"/><path d="M8.12 8.12 12 12"/><path d="M20 4 8.12 15.88"/><circle cx="6" cy="18" r="3"/><path d="M14.8 14.8 20 20"/>`,
  loader: `<path d="M21 12a9 9 0 1 1-6.219-8.56"/>`,
  lock: `<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>`,
  check: `<path d="M20 6 9 17l-5-5"/>`,
  inbox: `<polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>`,
  circle: `<circle cx="12" cy="12" r="10"/>`,
  box: `<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>`,
  book: `<path d="M12 5v16"/><path d="M20.001 19A2 2 0 0022 17V5a2 2 0 00-1.999-2L16 3.002A5 5 0 0012 5a5 5 0 00-4-2H4a2 2 0 00-2 2v12a2 2 0 001.999 2H8a5 5 0 014 2 5 5 0 014-2z"/>`,
  code: `<path d="m18 16 4-4-4-4"/><path d="m6 8-4 4 4 4"/><path d="m14.5 4-5 16"/>`,
  trophy: `<path d="M10 14.66V17a1 1 0 0 1-1 1 2 2 0 0 0-2 2v2"/><path d="M14 14.66V17a1 1 0 0 0 1 1 2 2 0 0 1 2 2v2"/><path d="M17.916 10H19.5A2.5 2.5 0 0 0 22 7.5V5a1 1 0 0 0-1-1h-3"/><path d="M4 22h16"/><path d="M6 9a6 6 0 0 0 12 0V3a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1z"/><path d="M6.084 10H4.5A2.5 2.5 0 0 1 2 7.5V5a1 1 0 0 1 1-1h3"/>`,
  chart: `<path d="M5 21v-6"/><path d="M12 21V3"/><path d="M19 21V9"/>`,
  "arrow-left": `<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>`,
  "arrow-right": `<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>`,
  search: `<path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/>`,
  globe: `<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>`,
  moon: `<path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"/>`,
  sun: `<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>`,
  "chev-down": `<path d="m6 9 6 6 6-6"/>`,
  "chev-right": `<path d="m9 18 6-6-6-6"/>`,
  "chev-left": `<path d="m15 18-6-6 6-6"/>`,
  eye: `<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>`,
  sigma: `<path d="M18 7V5a1 1 0 0 0-1-1H6.5a.5.5 0 0 0-.4.8l4.5 6a2 2 0 0 1 0 2.4l-4.5 6a.5.5 0 0 0 .4.8H17a1 1 0 0 0 1-1v-2"/>`,
  folder: `<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>`,
  "folder-open": `<path d="m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2"/>`,
  file: `<path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/>`,
  "file-text": `<path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>`,
  "file-check": `<path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/><path d="m9 15 2 2 4-4"/>`,
  focus: `<circle cx="12" cy="12" r="3"/><path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/>`,
  "circle-check": `<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>`,
  clock: `<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>`,
  history: `<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>`,
  scan: `<path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/>`,
  cart: `<path d="m2.05 2.05 1.099-.028a1 1 0 0 1 1.008.815l2.69 14.347A1 1 0 0 0 7.83 18H18"/><path d="M4.563 5h16.435a1 1 0 0 1 .981 1.204l-1.026 6.226A2 2 0 0 1 18.962 14H6.25"/><circle cx="18" cy="20" r="2"/><circle cx="8" cy="20" r="2"/>`,
  package: `<path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z"/><path d="M12 22V12"/><polyline points="3.29 7 12 12 20.71 7"/><path d="m7.5 4.27 9 5.15"/>`,
  filter: `<path d="M10 20a1 1 0 0 0 .553.895l2 1A1 1 0 0 0 14 21v-7a2 2 0 0 1 .517-1.341L21.74 4.67A1 1 0 0 0 21 3H3a1 1 0 0 0-.742 1.67l7.225 7.989A2 2 0 0 1 10 14z"/>`,
  sort: `<path d="m21 16-4 4-4-4"/><path d="M17 20V4"/><path d="m3 8 4-4 4 4"/><path d="M7 4v16"/>`,
  plus: `<path d="M5 12h14"/><path d="M12 5v14"/>`,
  minus: `<path d="M5 12h14"/>`,
  warn: `<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>`,
  coffee: `<path d="M10 2v2"/><path d="M14 2v2"/><path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"/><path d="M6 2v2"/>`,
  lamp: `<path d="M12 12v6"/><path d="M4.077 10.615A1 1 0 0 0 5 12h14a1 1 0 0 0 .923-1.385l-3.077-7.384A2 2 0 0 0 15 2H9a2 2 0 0 0-1.846 1.23Z"/><path d="M8 20a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1z"/>`,
  armchair: `<path d="M19 9V6a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v3"/><path d="M3 16a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v1.5a.5.5 0 0 1-.5.5h-9a.5.5 0 0 1-.5-.5V11a2 2 0 0 0-4 0z"/><path d="M5 18v2"/><path d="M19 18v2"/>`,
  sofa: `<path d="M20 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v3"/><path d="M2 16a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v1.5a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5V11a2 2 0 0 0-4 0z"/><path d="M4 18v2"/><path d="M20 18v2"/><path d="M12 4v9"/>`,
  ghost: `<path d="M15 10v1"/><path d="M7.528 20.472a1.6 1.6 0 012.277 0l1.057 1.056a1.6 1.6 0 002.276 0l1.057-1.056a1.6 1.6 0 012.277 0l1.114 1.114a1.4 1.4 0 002.414-1V10a8 8 0 00-16 0v10.586a1.4 1.4 0 002.414 1z"/><path d="M9 10v1"/>`,
  dashed: `<path d="M10.1 2.182a10 10 0 0 1 3.8 0"/><path d="M13.9 21.818a10 10 0 0 1-3.8 0"/><path d="M17.609 3.721a10 10 0 0 1 2.69 2.7"/><path d="M2.182 13.9a10 10 0 0 1 0-3.8"/><path d="M20.279 17.609a10 10 0 0 1-2.7 2.69"/><path d="M21.818 10.1a10 10 0 0 1 0 3.8"/><path d="M3.721 6.391a10 10 0 0 1 2.7-2.69"/><path d="M6.391 20.279a10 10 0 0 1-2.69-2.7"/>`,
  play: `<path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"/>`,
  pause: `<rect x="14" y="3" width="5" height="18" rx="1"/><rect x="5" y="3" width="5" height="18" rx="1"/>`,
  reset: `<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>`,
  "file-code": `<path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/><path d="M10 12.5 8 15l2 2.5"/><path d="m14 12.5 2 2.5-2 2.5"/>`,
};

var t = new Map();

function n(n, r = ``) {
  let i = n + `|` + r;
  if (t.has(i)) return t.get(i);
  let a = e[n];
  if (!a) return ``;
  let o = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${`ico ${r}`.trim()}" aria-hidden="true">${a}</svg>`;
  return (t.set(i, o), o);
}

var r = new Set(
  `SELECT FROM WHERE AND OR NOT INNER LEFT RIGHT FULL OUTER JOIN ON ORDER BY ASC DESC LIMIT OFFSET INSERT INTO VALUES UPDATE SET DELETE CREATE TABLE PRIMARY KEY REFERENCES IS NULL AS GROUP HAVING COUNT DISTINCT LIKE ILIKE IN BETWEEN CASE WHEN THEN ELSE END COALESCE ROUND SUM AVG MIN MAX FILTER AT TIME ZONE DATE_TRUNC`.split(
    ` `,
  ),
);

var i = new Set([`INT`, `TEXT`, `NUMERIC`]);

var a = (e) => e.replace(/[&<>]/g, (e) => ({ "&": `&amp;`, "<": `&lt;`, ">": `&gt;` })[e]);

function o(e, t = {}) {
  return e
    .split(
      `
`,
    )
    .map((e) => {
      let n = ``,
        o = /(--.*$)|('(?:[^']|'')*')|(\b\d+(?:\.\d+)?\b)|([A-Za-z_][A-Za-z0-9_]*)|(\s+)|([\s\S])/g,
        s,
        c = !1;
      for (; (s = o.exec(e));) {
        let [e, o, l, u, d] = s;
        if (o) n += `<span class="t-com">${a(o)}</span>`;
        else if (l) n += `<span class="t-str">${a(l)}</span>`;
        else if (u) n += `<span class="t-num">${u}</span>`;
        else if (d) {
          let e = d.toUpperCase();
          !c && r.has(e)
            ? (n += `<span class="t-kw">${d}</span>`)
            : i.has(e)
              ? (n += `<span class="t-type">${d}</span>`)
              : t[d]
                ? (n += `<span class="t-tbl tone-txt-${t[d]}">${d}</span>`)
                : (n += `<span class="t-id">${d}</span>`);
        } else n += a(e);
        c = e === `.`;
      }
      return n || ` `;
    });
}

var s = [
  [`FROM`, /\bFROM\b/i],
  [`JOIN`, /\bJOIN\b/i],
  [`WHERE`, /\bWHERE\b/i],
  [`GROUP BY`, /\bGROUP\s+BY\b/i],
  [`HAVING`, /\bHAVING\b/i],
  [`SELECT`, /\bSELECT\b/i],
  [`DISTINCT`, /\bDISTINCT\b/i],
  [`ORDER BY`, /\bORDER\s+BY\b/i],
  [`LIMIT`, /\bLIMIT\b/i],
];

function c(e, t) {
  let n = (e) => e.replace(/--.*$/gm, ``).replace(/FILTER\s*\(\s*WHERE[^)]*\)/gi, ``),
    r = n(e),
    i = n(t);
  return s.map(([e, t]) => ({ name: e, on: t.test(r), hot: t.test(i) }));
}

var g = {
  es: () => Chunks.load("es"),
  pt: () => Chunks.load("pt"),
  fr: () => Chunks.load("fr"),
  it: () => Chunks.load("it"),
  de: () => Chunks.load("de"),
  nl: () => Chunks.load("nl"),
  pl: () => Chunks.load("pl"),
  tr: () => Chunks.load("tr"),
  id: () => Chunks.load("id"),
  vi: () => Chunks.load("vi"),
  el: () => Chunks.load("el"),
  uk: () => Chunks.load("uk"),
  ru: () => Chunks.load("ru"),
  "zh-Hans": () => Chunks.load("zh-Hans"),
  "zh-Hant": () => Chunks.load("zh-Hant"),
  ja: () => Chunks.load("ja"),
  ko: () => Chunks.load("ko"),
  hi: () => Chunks.load("hi"),
  kn: () => Chunks.load("kn"),
  ar: () => Chunks.load("ar"),
  he: () => Chunks.load("he"),
};

var _ = null;

var v = (e) => (e === 1 ? `one` : `other`);

var y = `en`;

var b = new Set([`ar`, `he`]);

var x = () => (b.has(y) ? ` dir="rtl"` : ``);

var S = (e) => e === `en` || e in g;

async function C(e) {
  if (e && e !== `en` && g[e])
    try {
      ((_ = (await g[e]()).default), (y = e));
      let t = new Intl.PluralRules(e);
      v = (e) => t.select(e);
    } catch (t) {
      (console.warn(`[i18n] couldn't load "${e}", using English`, t), (_ = null), (y = `en`));
    }
  document.documentElement.lang = y;
}

var w = (e, t) => (t ? e.replace(/\{(\w+)\}/g, (e, n) => (n in t ? t[n] : e)) : e);

function T(e, t) {
  let n = _?.ui[e] ?? e;
  return w(typeof n == `object` ? n.other : n, t);
}

function E(e, t, n, r) {
  let i = _?.ui[n];
  return i && typeof i == `object` ? w(i[v(e)] ?? i.other, { n: e, ...r }) : T(e === 1 ? t : n, { n: e, ...r });
}

function D(e) {
  if (!_ || typeof e != `string` || !/[A-Za-z]/.test(e)) return e;
  let t = _.phrases[e];
  if (t != null) return t;
  let n = e.match(/^([✓!✗+?]\s+)(.+)$/) || e.match(/^()(.+?)(\s+✓)$/);
  if (n && n[2] !== e) {
    let e = D(n[2]);
    if (e !== n[2]) return `${n[1]}${e}${n[3] || ``}`;
  }
  for (let [t, n] of _.patterns) if (t.test(e)) return e.replace(t, n);
  return e;
}

function O(e) {
  return !_ || typeof e != `string`
    ? e
    : e.replace(/>([^<>]*[A-Za-z][^<>]*)</g, (e, t) => {
        let [, n, r, i] = t.match(/^(\s*)([\s\S]*?)(\s*)$/);
        return `>${n}${D(r)}${i}<`;
      });
}

function k(e) {
  return !_ || typeof e != `string`
    ? e
    : e.replace(/--( ?)(.+)$/gm, (e, t, n) => {
        let r = n.trim(),
          i = _.phrases[r] ?? _.phrases[`-- ${r}`]?.replace(/^--\s?/, ``);
        return i == null ? e : `--${t}${i}`;
      });
}

var ee = (e) => {
  if (!_ || !e) return e;
  let t = { ...e };
  for (let n of [`title`, `subtitle`, `status`]) t[n] = D(e[n]);
  return (
    (t.footer = O(e.footer)),
    e.chips && (t.chips = e.chips.map((e) => ({ ...e, text: D(e.text) }))),
    e.head && (t.head = e.head.map(D)),
    e.empty && (t.empty = { ...e.empty, title: D(e.empty.title), text: D(e.empty.text) }),
    e.dialog &&
      (t.dialog = {
        ...e.dialog,
        title: D(e.dialog.title),
        text: D(e.dialog.text),
        note: D(e.dialog.note),
        error: D(e.dialog.error),
        buttons: e.dialog.buttons?.map(D),
      }),
    e.items &&
      (t.items = e.items.map((e) => ({
        ...e,
        title: D(e.title),
        sub: D(e.sub),
        meta: D(e.meta),
        metaSub: D(e.metaSub),
        value: typeof e.value == `string` ? D(e.value) : e.value,
        placeholder: D(e.placeholder),
        error: D(e.error),
        badge: e.badge ? { ...e.badge, text: D(e.badge.text) } : e.badge,
        cols: e.cols?.map((e) => (typeof e == `string` ? D(e) : e)),
      }))),
    t
  );
};

function te(e, t) {
  if (!_) return { ...e, chapter: t };
  let n = _.lessons[e.id] || {};
  return {
    ...e,
    chapter: t,
    title: n.title ?? e.title,
    btree: e.btree ? { ...e.btree, label: D(e.btree.label), count: D(e.btree.count) } : e.btree,
    app: (t) => ee(e.app(t)),
    steps: e.steps.map((e, t) => {
      let [r, i] = n.steps?.[t] || [];
      return {
        ...e,
        title: r ?? e.title,
        body: i ?? e.body,
        ...(e.sql === void 0 ? {} : { sql: k(e.sql) }),
        ...(e.callouts ? { callouts: e.callouts.map((e) => ({ ...e, text: D(e.text) })) } : {}),
      };
    }),
  };
}

function A(e) {
  let t = e.map((e) => ({ ...e, title: _?.chapters[e.n] ?? e.title })),
    n = [];
  return (
    t.forEach((t, r) => {
      t.lessons = e[r].lessons.map((e) => {
        if (!e.lesson) return { title: D(e.title) };
        let r = te(e.lesson, t);
        return (n.push(r), { lesson: r });
      });
    }),
    { COURSE: t, LESSONS: n }
  );
}

function j(e) {
  if (!_) return e;
  for (let t of e.models) {
    t.ui?.status && (t.ui = { ...t.ui, status: D(t.ui.status) });
    let e = t.aside;
    (e &&
      (t.aside = {
        ...e,
        title: D(e.title),
        slots: e.slots?.map((e) => ({ ...e, text: D(e.text), label: D(e.label) })),
        tokens: e.tokens?.map((e) => ({ ...e, text: D(e.text) })),
        lines: e.lines?.map((e) => e.map((e) => (e.k === `note` ? { ...e, t: k(e.t) } : e))),
      }),
      (t.plan &&= {
        ...t.plan,
        title: D(t.plan.title),
        total: D(t.plan.total),
        nodes: t.plan.nodes.map((e) => ({ ...e, sub: D(e.sub), rows: D(e.rows) })),
      }));
    for (let e of t.tables)
      ((e.label = D(e.label)),
        (e.countLabel = D(e.countLabel)),
        e.rows.forEach((e) => (e.badge &&= { ...e.badge, text: D(e.badge.text) })),
        e.ghosts?.forEach((e) => (e.badge &&= { ...e.badge, text: D(e.badge.text) })));
  }
  return e;
}

var M = 1.15;

var N = (e) => String(e).replace(/[&<>"]/g, (e) => ({ "&": `&amp;`, "<": `&lt;`, ">": `&gt;`, '"': `&quot;` })[e]);

var P = (e) => Math.round(e.w * M);

function ne(e, t) {
  return t
    ? String(e)
        .split(t)
        .map(N)
        .join(`<mark>${N(t)}</mark>`)
    : N(e);
}

var re = (e) =>
  typeof e == `number` ? Math.abs(e) % 6 : [...String(e)].reduce((e, t) => (e * 31 + t.charCodeAt(0)) % 9973, 7) % 6;

function F(e, t, n, r) {
  return e == null
    ? `<i class="null">NULL</i>`
    : n
      ? `<b class="key k${re(e)}">${N(e)}</b>`
      : t === `dec2` && typeof e == `number`
        ? `<span class="num">${e.toFixed(2)}</span>`
        : typeof e == `string`
          ? `<span class="str">${ne(e, r)}</span>`
          : `<span class="num">${N(e)}</span>`;
}

function ie(e, t) {
  let n = e.columns.map(P),
    r = n.reduce((e, t) => e + t, 0),
    i = e.countLabel || E(e.rows?.length ?? 0, `{n} row`, `{n} rows`),
    a = Math.max(250, Math.ceil(100 + String(e.label || e.name || ``).length * 9.6 + i.length * 7.6)),
    o = Math.max(1, (a - 24) / r),
    s = n.map((e) => Math.round(e * o)),
    c = s.reduce((e, t) => e + t, 0);
  return { w: c + 24, h: 74 + t * 36 + 12, cw: c, widths: s };
}

function ae(e) {
  return {
    w: Math.max(Math.round(e.resultWidth * M) + 24, 220, e.resultMinW || 0),
    h: 74 + e.resultRows * 36 + 12 + Math.max(e.cut ? 36 : 0, e.resultExtra || 0),
  };
}

var oe = 8;

var se = (e) => Math.round(String(e.title).length * 7.6 + (e.badge ? 34 : 0) + 46);

var ce = 78;

var le = (e, t) => {
  let [n, r] = t.split(`.`);
  return e[n] == null ? null : (e[n][r] ?? null);
};

function ue(e) {
  let t = e.rows || [],
    n = [],
    r = 0;
  return (
    t.forEach((i, a) => {
      let o = t[a - 1];
      (e.showCut && e.offset && a === e.offset && (r += 18),
        e.showCut && e.limit != null && a === e.offset + e.limit && (r += 18),
        o && e.bands && o.band?.id !== i.band?.id && (r += 10),
        o && e.showCut && i.cut === `qualify` && o.cut !== `qualify` && o.band?.id === i.band?.id && (r += 18),
        n.push(r));
    }),
    { offs: n, total: r }
  );
}

function de(e, t, n, r = {}) {
  if (e === `grid` || e === `kpi`) {
    let r = e === `kpi` ? 96 : 104,
      i = (n - 10) / 2;
    return t.map((e, t) => ({ x: (t % 2) * (i + 10), y: Math.floor(t / 2) * r, w: i, h: r - 10 }));
  }
  if (e === `bars`) {
    let e = r.scale || Math.max(1, ...t.map((e) => e.value || 0)),
      i = n - ce - 64;
    return t.map((t, n) => ({ x: 0, y: n * 42, w: ce + Math.max(6, ((t.value || 0) / e) * i), h: 32 }));
  }
  if (e === `lanes`) {
    let e = (n - 10) / 2;
    return t.map((t) => ({ x: t.lane * (e + 10), y: t.head ? 0 : 34 + t.row * 58, w: e, h: t.head ? 26 : 50 }));
  }
  if (e === `form`) {
    let e = 0;
    return t.map((t) => {
      let r = t.button ? 38 : t.banner ? 48 : t.error ? 74 : 56,
        i = { x: 0, y: e, w: n, h: r };
      return ((e += r + 6), i);
    });
  }
  if (e === `line`) {
    let e = Math.max(r.slots || 0, t.length, 1),
      i = (n - 10 * (e - 1)) / e,
      a = r.scale || Math.max(1, ...t.map((e) => Math.max(e.value || 0, e.point || 0)));
    return t.map((e, t) => {
      let n = (e.slot ?? t) * (i + 10),
        r = e.value == null ? 0 : Math.max(4, (e.value / a) * 176);
      return {
        x: n,
        y: 210 - r,
        w: i,
        h: r,
        dot: e.point == null ? null : { x: n + i / 2 - 6, y: 210 - (e.point / a) * 176 - 6 },
      };
    });
  }
  if (e === `columns`) {
    let e = Math.max(r.slots || 0, t.length, 1),
      i = (n - 10 * (e - 1)) / e,
      a = r.scale || Math.max(1, ...t.map((e) => e.value || 0));
    return t.map((e, t) => {
      let n = Math.max(4, ((e.value || 0) / a) * 180);
      return { x: (e.slot ?? t) * (i + 10), y: 210 - n, w: i, h: n };
    });
  }
  if (e === `table`) return t.map((e, t) => ({ x: 0, y: 30 + t * 34, w: n, h: 30 }));
  if (e === `tree`) {
    let e = {};
    t.forEach((t) => (e[t.level] = (e[t.level] || 0) + 1));
    let r = Math.max(1, ...Object.values(e)),
      i = Math.min(110, (n - 8 * (r - 1)) / r),
      a = {};
    return t.map((t) => {
      let r = e[t.level],
        o = (a[t.level] = (a[t.level] ?? -1) + 1);
      return { x: (n - (r * i + (r - 1) * 8)) / 2 + o * (i + 8), y: t.level * 78, w: i, h: 44 };
    });
  }
  if (e === `chips`) {
    let e = 0,
      r = 0;
    return t.map((t) => {
      let i = Math.min(se(t), n);
      e && e + i > n && ((e = 0), (r += 42));
      let a = { x: e, y: r, w: i, h: 34 };
      return ((e += i + oe), a);
    });
  }
  return t.map((e, t) => ({ x: 0, y: t * 54, w: n, h: 44 }));
}

function fe(e, t, n) {
  if (e === `columns` || e === `line`) return 236;
  if (e === `tree`) return 265.2;
  let r = de(e, t, 292, n).reduce((e, t) => Math.max(e, t.y + t.h + 10), 0);
  return Math.max(r, e === `chips` ? 84 : 108);
}

function pe(e) {
  return { w: 320, h: 136 + Math.max(e.uiBodyH ?? e.uiItems * 54, 108) + 56 };
}

var me = (e, t, n = e.map(P)) =>
  `<div class="tb-cols" style="left:12px;top:46px;height:28px">${e.map((e, r) => `<span class="${t(e, r)}" style="width:${n[r]}px">${N(e.label || e.name)}${(e.tags || []).map((e) => `<i class="ctag">${N(e)}</i>`).join(``)}</span>`).join(``)}</div>`;

function he(e, t, r, i, a) {
  let { w: o, h: s, cw: c, widths: l } = ie(t, a.maxRows),
    u = a.delay || 0,
    d = t.rows.filter((e) => e.state !== `deleted`).length,
    f = t.lanes,
    p = (e) => f && !f.includes(e);
  e.nodes.push({
    key: `tbl:${t.name}`,
    kind: `slab`,
    cls: `slab--table tone-${t.tone}${t.derived ? ` is-derived` : ``}`,
    html: `<div class="tb-head"><span class="tb-ico">${n(t.icon || (t.derived ? `sigma` : `table`))}</span><span class="tb-name">${N(t.label)}</span><span class="tb-count">${t.countLabel || E(d, `{n} row`, `{n} rows`)}</span></div>${me(t.columns, (e) => `${t.hlCols.includes(e.name) ? `hl` : ``}${p(e.name) ? ` c-off` : ``}`, l)}`,
    x: r,
    y: i,
    w: o,
    h: s,
    delay: u,
    enter: `rise`,
    enterFrom: t.cloneOf ? `tbl:${t.cloneOf}` : null,
    enterO: 1,
    exitTo: t.cloneOf ? `tbl:${t.cloneOf}` : null,
  });
  let m = {},
    h = 0;
  t.columns.forEach((e, t) => {
    ((m[e.name] = [r + 12 + h, l[t]]), (h += l[t]));
  });
  let g = {},
    _ = 0,
    v = t.scan,
    y = v ? new Map(v.rows.map((e, t) => [e, t])) : null,
    b = u + (v?.start ?? 200),
    x = v?.stagger ?? 90,
    S = new Set((t.ghosts || []).filter((e) => e.state === `merge`).map((e) => `${t.name}:${e.to}`));
  if (
    (t.rows.forEach((n, o) => {
      let s = [
          `row`,
          `tone-${t.tone}`,
          `st-${n.state}`,
          n.isNew && `is-new`,
          n.changed.length && `is-changed`,
          n.focus && `is-focus`,
          n.pending && `st-${n.pendingState}`,
          n.blocked && `is-blocked`,
          y?.has(n.key) && `is-visited flash-${v.id % 2 ? `a` : `b`}`,
          v?.found?.includes(n.key) && `is-found`,
        ]
          .filter(Boolean)
          .join(` `),
        d = (e) => {
          let r = F(n.values[e.name], e.fmt, a.keys?.includes(`${t.name}.${e.name}`), t.marks?.[e.name]);
          if (!n.pending || !(e.name in n.pending)) return r;
          let i = F(n.pending[e.name], e.fmt);
          return n.pendingState === `discarded`
            ? `<b class="pv-keep">${r}</b><s class="pv-new is-gone">${i}</s>`
            : `<s class="pv-old">${r}</s><b class="pv-new">${i}</b>`;
        },
        f =
          t.columns
            .map(
              (e, r) =>
                `<span class="c${t.hlCols.includes(e.name) ? ` hl` : ``}${n.changed.includes(e.name) && !(n.pending && e.name in n.pending) ? ` chg` : ``}${p(e.name) ? ` c-off` : ``}${n.pending && e.name in n.pending ? ` pv` : ``}" style="width:${l[r]}px">${d(e)}</span>`,
            )
            .join(``) + (n.badge ? `<span class="rbadge tone-${n.badge.tone || `ink`}">${N(n.badge.text)}</span>` : ``),
        m = n.copiedFrom ? 260 + _++ * 170 : 0,
        h = i + 46 + 28 + o * 36 + 3;
      ((g[n.key] = h),
        e.nodes.push({
          key: `row:${n.key}`,
          kind: `row`,
          cls: s,
          html: f,
          x: r + 12,
          y: h,
          w: c,
          h: 30,
          delay: y?.has(n.key) ? b + y.get(n.key) * x : u + o * 30 + m + (n.from ? 160 : 0) + (S.has(n.key) ? 900 : 0),
          enter: n.isNew ? `drop` : `rise`,
          enterFrom: t.cloneOf
            ? `row:${t.cloneOf}:${n.values.id}`
            : n.copiedFrom
              ? `row:${n.copiedFrom}`
              : n.from
                ? n.from
                : n.members?.length
                  ? n.members.map((e) => `row:${e}`)
                  : null,
          enterO: t.cloneOf || n.copiedFrom || n.from ? 1 : 0.5,
          exitTo: t.cloneOf ? `row:${t.cloneOf}:${n.values.id}` : null,
          exit: `lift`,
          groups: n.groups,
        }));
    }),
    v && v.cursor !== !1)
  ) {
    let n = v.rows.filter((e) => g[e] != null);
    if (n.length) {
      let i = (e) => ({ x: r - 16, y: g[e] + 15 - 9, w: 14, h: 18 }),
        a = i(n[n.length - 1]);
      e.nodes.push({
        key: `cursor:${t.name}:${v.id}`,
        kind: `cursor`,
        cls: `scan-cursor${v.found?.length ? ` has-found` : ``}`,
        html: ``,
        ...a,
        delay: b,
        dur: Math.max(1, x * (n.length - 1)),
        ease: `linear`,
        enterAt: i(n[0]),
        enterO: 1,
        exit: `pop`,
      });
    }
  }
  let C = t.rows.length;
  return (
    (t.ghosts || []).forEach((n, a) => {
      let o = n.state === `merge`,
        s = (o ? g[`${t.name}:${n.to}`] : null) ?? i + 46 + 28 + C++ * 36 + 3,
        d = u + 160 + a * 120,
        f = t.columns
          .map((e, t) => {
            let r = n.values[e.name];
            return `<span class="c${n.bad?.includes(e.name) ? ` gh-bad` : ``}" style="width:${l[t]}px">${r === void 0 ? `` : F(r, e.fmt)}</span>`;
          })
          .join(``);
      e.nodes.push({
        key: `ghost:${t.name}:${n.id ?? a}`,
        kind: `row`,
        cls: `row ghost gh-${n.state} tone-${t.tone}`,
        html: `<div class="gh-in" style="animation-delay:${d + 760}ms">${f}${n.badge ? `<span class="rbadge tone-${n.badge.tone || `warn`}">${N(n.badge.text)}</span>` : ``}</div>`,
        x: r + 12,
        y: s,
        w: c,
        h: 30,
        o: +!o,
        fadeLate: o,
        delay: d,
        enterFrom: n.from || null,
        enterO: 1,
        enter: `drop`,
        exit: `lift`,
      });
    }),
    f &&
      f.length &&
      f.forEach((n, r) => {
        let [a, o] = m[n];
        e.nodes.push({
          key: `lane:${t.name}.${n}`,
          kind: `lane`,
          cls: `lane tone-${t.tone}`,
          html: ``,
          x: a - 1,
          y: i + 46 + 2,
          w: o + 2,
          h: 28 + t.rows.length * 36 + 2,
          delay: u + 120 + r * 40,
          enter: `pop`,
        });
      }),
    {
      x: r,
      y: i,
      w: o,
      h: s,
      colX: m,
      rowY: g,
      cell(e, t) {
        let n = g[e],
          r = m[t];
        return n == null || !r ? null : { x: r[0], y: n, w: r[1], h: 30 };
      },
    }
  );
}

var ge = (e, t) => (e === `=` ? `c` : (t && t[e]) || `a`);

var _e = (e) => {
  let t = e.filter(Boolean);
  if (!t.length) return null;
  let n = Math.min(...t.map((e) => e.x)),
    r = Math.min(...t.map((e) => e.y));
  return { x: n, y: r, w: Math.max(...t.map((e) => e.x + e.w)) - n, h: Math.max(...t.map((e) => e.y + e.h)) - r };
};

function ve(e, t, r, i, a, o) {
  let s = ae(r),
    c = o.delay || 0,
    l = o.phase ?? 260,
    u = t ? t.columns : [],
    d = t && t.visible,
    f = d ? t.rows : [],
    p = !!o.cells,
    m = +!!o.copy,
    h = d && t.error,
    g = d
      ? h
        ? T(`error`)
        : t.showCut
          ? T(`{n} of {total} rows`, { n: t.count, total: t.total })
          : E(t.count, `{n} row`, `{n} rows`)
      : T(`no query yet`);
  e.nodes.push({
    key: `res`,
    kind: `slab`,
    cls: `slab--result`,
    html: `<div class="tb-head"><span class="tb-ico">${n(`rows`)}</span><span class="tb-name">${T(`result`)}</span><span class="tb-count">${g}</span></div>${p ? `` : me(u, (e) => `tone-txt-${ge(e.table, o.tones)}${e.hl ? ` hl` : ``}`)}${d ? `` : `<div class="tb-empty" style="top:74px">${T(t ? `The result appears here…` : `Run a query to fill the result`)}</div>`}${h ? `<div class="tb-empty is-error" style="top:74px">${n(`warn`)}<b>ERROR</b><span>${N(t.error)}</span></div>` : ``}`,
    x: i,
    y: a,
    w: s.w,
    h: s.h,
    delay: c + l - 60,
  });
  let _ = [],
    v = 0;
  u.forEach((e) => {
    (_.push(v), (v += P(e)));
  });
  let y = new Set(u.map((e) => e.ref)),
    b = (e, t) => (e.parts[t] ? `row:${t}:${e.parts[t].id}` : null),
    x = (e, t) => {
      let [n, r] = t.split(`.`);
      return e.parts[n] ? o.geo?.[n]?.cell(`${n}:${e.parts[n].id}`, r) : null;
    };
  t?.merged;
  let S = t?.grid;
  if (
    (p &&
      u.length &&
      !S &&
      u.forEach((t, n) => {
        (e.nodes.push({
          key: `hcell:${t.ref}`,
          kind: `hcell`,
          cls: `hcell tone-txt-${ge(t.table, o.tones)}${t.hl ? ` hl` : ``}`,
          html: N(t.label),
          x: i + 12 + _[n],
          y: a + 46,
          w: P(t),
          h: 28,
          delay: c + l - 40,
          enterFrom: t.from?.length ? t.from.map((e) => `hcell:${e}`) : null,
          enter: `pop`,
        }),
          t.from?.forEach((n) => !y.has(n) && (e.exitMap[`hcell:${n}`] = `hcell:${t.ref}`)));
      }),
    !d)
  )
    return s;
  let C = (e) => {
      let t = [];
      return (
        u.forEach((n, r) => {
          let i = e(r),
            a = t[t.length - 1];
          if (a && a.table === i) ((a.w += P(n)), a.cols.push(r));
          else {
            let e = t.filter((e) => e.table === i).length;
            t.push({ table: i, id: e ? `${i}#${e + 1}` : i, x: _[r], w: P(n), cols: [r] });
          }
        }),
        t
      );
    },
    w = C((e) => u[e].table),
    D = t.tables[0],
    { offs: O } = ue(t),
    k = new Map(f.map((e, t) => [e.key, a + 46 + 28 + t * 36 + 3 + O[t]])),
    ee = t.stagger ?? 90;
  if (t.bands) {
    let t = [];
    f.forEach((e) => {
      let n = t[t.length - 1];
      n && n.id === e.band?.id ? n.rows.push(e) : t.push({ id: e.band?.id, label: e.band?.label, rows: [e] });
    });
    let n = {};
    t.forEach((t, r) => {
      if (t.id == null) return;
      let a = (n[t.id] = (n[t.id] || 0) + 1),
        o = k.get(t.rows[0].key) - 5,
        u = k.get(t.rows[t.rows.length - 1].key) + 36 - 6 + 5,
        d = s.w - 12 - v - 10,
        f = t.label && d >= t.label.length * 7 + 12 ? `<span class="pb-lbl">${N(t.label)}</span>` : ``;
      e.nodes.push({
        key: `pband:${t.id}${a > 1 ? `#${a}` : ``}`,
        kind: `pband`,
        cls: `pband pb-${r % 4}`,
        html: f,
        x: i + 5,
        y: o,
        w: s.w - 10,
        h: u - o,
        delay: l + c + 100 + r * 90,
        enter: `pop`,
        groups: t.rows.map((e) => e.key),
      });
    });
  }
  if (
    (f.forEach((n, r) => {
      let d = k.get(n.key),
        h = l + c + 260 + ee * r,
        g = n.ownCols ? C((e) => n.ownCols[e]?.table ?? u[e].table) : w,
        T = l + c + r * 45,
        E = o.stale?.has(n.key) ? ` is-stale` : ``,
        O = o.prevMerged?.[n.key];
      if (p && S) {
        let t = (s.w - 24 - (S.nb - 1) * 6) / S.nb,
          r = S.ai[n.parts[S.a].id],
          u = S.bi[n.parts[S.b].id];
        e.nodes.push({
          key: `rowbg:${n.key}`,
          kind: `row`,
          cls: `row seg rowbg is-tile tone-${ge(D, o.tones)}`,
          html: `<span class="tile-lbl">${n.values.map((e) => N(e)).join(` · `)}</span>`,
          x: i + 12 + u * (t + 6),
          y: a + 46 + 28 + r * 36 + 3,
          w: t,
          h: 30,
          delay: l + c + r * 120 + u * 40,
          enterFrom: b(n, D),
          enterO: m,
          groups: [n.key],
        });
      } else if (p) {
        let r = ge(D, o.tones);
        (e.nodes.push({
          key: `rowbg:${n.key}`,
          kind: `row`,
          cls: `row seg rowbg tone-${r}${n.cut ? ` is-cut` : ``}${E}`,
          html: ``,
          x: i + 12,
          y: d,
          w: v,
          h: 30,
          delay: T,
          enterFrom: O ? `rowbg:${O}` : b(n, D),
          enterO: O ? 1 : m,
          exitTo: b(n, D),
          groups: [n.key],
        }),
          u.forEach((r, a) => {
            let s = !!r.case,
              c = n.gates?.[a],
              [l, p] = (r.from?.[0] || `.`).split(`.`),
              g = r.fill && n.parts[l] && n.parts[l][p] == null,
              v = null,
              b = null,
              S = m,
              C = T + 60;
            if (O) ((v = `cell:${O}:${r.ref}`), (S = 1));
            else if (o.fromTiles) ((v = `rowbg:${n.key}`), (S = 0), (C = T + 260));
            else if (r.win) {
              let e = n.win?.[r.as];
              if (e?.from && k.has(e.from)) {
                let t = u.findIndex((e) => e.ref === r.of);
                ((b = { x: i + 12 + _[t >= 0 ? t : a], y: k.get(e.from), w: P(r), h: 30 }), (S = 1));
              }
              C = h + (e?.members?.length ? 360 : 120);
            } else
              r.agg && o.buckets && n.group
                ? ((v = `slot:${n.group.id}`), (S = 1), (C = T + 380))
                : r.agg
                  ? (C = T + 520)
                  : s && o.slotRect && c != null
                    ? ((b = o.slotRect(c)), (S = 1), (C = T + 520))
                    : r.table === `=` && r.from.length
                      ? ((v = r.from.map((e) => `cell:${n.key}:${e}`)),
                        (b = _e(r.from.map((e) => x(n, e)))),
                        (S = 0.4),
                        r.post && (C = T + 760))
                      : (b = x(n, r.ref));
            (e.nodes.push({
              key: `cell:${n.key}:${r.ref}`,
              kind: `cell`,
              cls: `cell${r.hl ? ` hl` : ``}${r.table === `=` ? ` is-expr` : ``}${r.win ? ` is-win` : ``}${r.win && /rank|row_number/.test(r.win) && n.win?.[r.as]?.ties > 1 ? ` is-tie` : ``}${t.frame && t.frame.row === n.key && t.frame.col === r.as ? ` is-focus` : ``}${g ? ` filled` : ``}${s ? ` is-case` : ``}${r.table !== `=` && r.table !== D ? ` ct-${ge(r.table, o.tones)}` : ``}`,
              html: F(n.values[a], r.fmt, !1, r.mark),
              x: i + 12 + _[a],
              y: d,
              w: P(r),
              h: 30,
              delay: C,
              enterFrom: v,
              enterAt: b,
              enterO: S,
              enter: `pop`,
              groups: [n.key],
            }),
              r.from?.forEach((t) => !y.has(t) && (e.exitMap[`cell:${n.key}:${t}`] = `cell:${n.key}:${r.ref}`)));
            let w = r.win && n.win?.[r.as]?.members;
            if (w?.length) {
              let t = u.findIndex((e) => e.ref === r.of);
              t >= 0 &&
                w
                  .filter((e) => k.has(e))
                  .slice(-12)
                  .forEach((o, s) => {
                    let c = f.find((e) => e.key === o),
                      l = String(c.values[t] ?? `NULL`),
                      p = l.length * 7 + 16;
                    e.nodes.push({
                      key: `wfold:${n.key}:${r.ref}:${o}`,
                      kind: `token`,
                      cls: `token particle`,
                      html: N(l),
                      x: i + 12 + _[a] + (P(r) - p) / 2,
                      y: d + 2,
                      w: p,
                      h: 26,
                      o: 0,
                      enterAt: { x: i + 12 + _[t] + (P(u[t]) - p) / 2, y: k.get(o) + 2, w: p, h: 26 },
                      enterO: 1,
                      fadeLate: !0,
                      delay: h + s * 28,
                      groups: [n.key],
                    });
                  });
            }
            if (r.agg && n.group && !o.buckets) {
              let s = r.of === `*`,
                [c] = s ? [t.tables[0]] : r.of.split(`.`),
                l = s ? `id` : r.of.split(`.`)[1];
              n.group.combos
                .filter(
                  (e) => e[c] && (!r.filter || r.filter({ ...e, get: (t) => le(e, t) })) && (s || e[c][l] != null),
                )
                .slice(0, 14)
                .forEach((t, u) => {
                  let f = o.geo?.[c]?.cell(`${c}:${t[c].id}`, l);
                  if (!f) return;
                  let p = s ? `+1` : String(t[c][l]),
                    m = p.length * 7 + 16;
                  e.nodes.push({
                    key: `fold:${n.key}:${r.ref}:${c}:${t[c].id}`,
                    kind: `token`,
                    cls: `token particle`,
                    html: N(p),
                    x: i + 12 + _[a] + (P(r) - m) / 2,
                    y: d + 2,
                    w: m,
                    h: 26,
                    o: 0,
                    enterAt: { x: f.x + (f.w - m) / 2, y: f.y + 2, w: m, h: 26 },
                    enterO: 1,
                    fadeLate: !0,
                    delay: T + 40 + u * 45,
                    groups: [n.key],
                  });
                });
            }
          }));
      } else
        g.forEach((t, r) => {
          let a = n.parts[t.table],
            s = a ? b(n, t.table) : null,
            c = O ? `seg:${O}:${t.id}` : s,
            l = O ? 1 : m;
          (n.group &&
            t.table === `=` &&
            ((c = o.buckets ? `slot:${n.group.id}` : n.sources.map((e) => `row:${e}`)),
            (l = o.buckets ? 1 : 0.5),
            (s = null)),
            e.nodes.push({
              key: `seg:${n.key}:${t.id}`,
              kind: `row`,
              cls: `row seg tone-${ge(t.table, o.tones)}${a || t.table === `=` || n.group ? `` : ` is-null`}${n.cut ? ` is-cut` : ``}${r === 0 ? ` seg-first` : ``}${r === g.length - 1 ? ` seg-last` : ``}${E}`,
              html: t.cols
                .map(
                  (e) =>
                    `<span class="c${u[e].hl ? ` hl` : ``}" style="width:${P(u[e])}px">${F(n.values[e], u[e].fmt, !1, u[e].mark)}</span>`,
                )
                .join(``),
              x: i + 12 + t.x + (r ? 2 : 0),
              y: d,
              w: t.w - (r ? 2 : 0),
              h: 30,
              delay: T + r * 70 + (n.group && t.table === `=` && o.buckets ? 320 : 0),
              enterFrom: c,
              enterO: l,
              enter: a || n.group ? `drop` : `pop`,
              exitTo: s,
              groups: [n.key],
            }));
        });
      n.merged?.length &&
        (e.nodes.push({
          key: `cnt:${n.key}`,
          kind: `cnt`,
          cls: `cnt`,
          html: `×${n.merged.length + 1}`,
          x: i + 12 + v + 6,
          y: d + 5,
          w: 34,
          h: 20,
          delay: T + 520,
          enter: `pop`,
          groups: [n.key],
        }),
        n.merged.forEach((t) => {
          (p
            ? ((e.exitMap[`rowbg:${t}`] = `rowbg:${n.key}`),
              u.forEach((r) => (e.exitMap[`cell:${t}:${r.ref}`] = `cell:${n.key}:${r.ref}`)))
            : (w.forEach((r) => (e.exitMap[`seg:${t}:${r.id}`] = `seg:${n.key}:${r.id}`)),
              [...new Set(t.split(`+`).map((e) => e.split(`:`)[0]))].forEach(
                (r) => (e.exitMap[`seg:${t}:${r}`] ??= `seg:${n.key}:${g[0].id}`),
              )),
            (e.exitMap[`ui:${t}`] = `ui:${n.key}`));
        }));
    }),
    t.showCut)
  ) {
    let r = [];
    (t.offset && r.push({ i: t.offset, label: `OFFSET ${t.offset}`, k: `off`, g: 0 }),
      t.limit != null &&
        t.offset + t.limit < f.length &&
        r.push({ i: t.offset + t.limit, label: `LIMIT ${t.limit}`, k: `lim`, g: +!!t.offset }),
      r.forEach((t) => {
        e.nodes.push({
          key: `cut:${t.k}`,
          kind: `cut`,
          cls: `cutline`,
          html: `<span class="cut-lbl">${n(`scissors`)} ${t.label}</span>`,
          x: i + 4,
          y: a + 46 + 28 + t.i * 36 + t.g * 18 + 9 - 10,
          w: s.w - 8,
          h: 20,
          delay: l + c + 200,
          enter: `pop`,
        });
      }),
      f.forEach((r, a) => {
        let o = f[a - 1];
        o &&
          r.cut === `qualify` &&
          o.cut !== `qualify` &&
          o.band?.id === r.band?.id &&
          e.nodes.push({
            key: `cut:q:${r.band?.id ?? `all`}`,
            kind: `cut`,
            cls: `cutline`,
            html: `<span class="cut-lbl">${n(`scissors`)} ${N(t.cutLabel || `cut`)}</span>`,
            x: i + 8,
            y: k.get(r.key) - 3 - 9 - 10,
            w: s.w - 16,
            h: 20,
            delay: l + c + 260 + ee * a,
            enter: `pop`,
          });
      }));
  }
  if (t.frame) {
    let n = f.find((e) => e.key === t.frame.row),
      r = u.find((e) => e.as === t.frame.col),
      a = r ? u.findIndex((e) => e.ref === r.of) : -1,
      o = (n?.win?.[t.frame.col]?.members || []).filter((e) => k.has(e));
    if (o.length && a >= 0) {
      let t = o.map((e) => k.get(e)),
        n = Math.min(...t) - 4,
        r = Math.max(...t) + 36 - 6 + 4;
      e.nodes.push({
        key: `wframe`,
        kind: `wframe`,
        cls: `wframe`,
        html: ``,
        x: i + 12 + _[a] - 4,
        y: n,
        w: P(u[a]) + 8,
        h: r - n,
        delay: l + c + 300,
        enter: `pop`,
      });
    }
  }
  return s;
}

var ye = 360;

var be = 42;

var xe = 40;

var Se = 24;

var Ce = (e) => Math.round(String(e.text).length * 7 + 18);

var we = 7.6;

var Te = 32;

function Ee(e) {
  if (!e) return null;
  if (e.kind === `sqltext`) {
    let t = [],
      n = 0;
    return (
      e.lines.forEach((e, r) => {
        let i = 14;
        (e.forEach((e, n) => {
          let a = !!e.k && e.k !== `code` && e.k !== `note`,
            o = String(e.t).length * we + (a ? (e.k === `param` ? 34 : 16) : 0);
          (t.push({ ...e, li: r, pi: n, x: i, y: be + r * Te + (a ? 2 : 6), w: o, h: a ? 26 : 20, chip: a }),
            (i += o + (a ? 3 : 0)));
        }),
          (n = Math.max(n, i + 14)));
      }),
      { w: Math.max(ye, n), h: be + e.lines.length * Te + 12, parts: t, tokens: [], slots: [] }
    );
  }
  if (e.kind === `range`) {
    let t = (t) => 26 + ((t - e.min) / (e.max - e.min)) * 308,
      n = -1 / 0,
      r = 0;
    return {
      w: ye,
      h: 150,
      lineY: 104,
      px: t,
      tokens: [...e.tokens]
        .sort((e, t) => e.value - t.value)
        .map((i) => {
          let a = t(i.value);
          ((r = a - n < Ce(i) + 4 ? (r + 1) % 2 : 0), (n = a));
          let o = Ce(i);
          return { ...i, x: a - o / 2, y: 64 - r * 28, w: o, h: Se, ok: i.value >= e.lo && i.value <= e.hi, dot: a };
        }),
      slots: [],
    };
  }
  let t =
      Math.max(
        0,
        ...e.slots.map((e) => String(e.text).length * 7.2 + (e.label ? String(e.label).length * 7 + 34 : 0)),
      ) + 30,
    n = e.stack ? 22 : 12 + t + 10,
    r = e.stack ? 32 : 8,
    i = e.stack ? 316 : 336 - t - 10,
    a = be,
    o = [],
    s = e.slots.map((s) => {
      let c = e.tokens.filter((e) => e.slot === s.id),
        l = 0,
        u = 0;
      c.forEach((e) => {
        let t = Ce(e);
        (l && l + t > i && ((l = 0), u++),
          o.push({ ...e, x: n + l, y: a + r + u * 28, w: t, h: Se, ok: e.ok ?? s.ok !== !1 }),
          (l += t + 4));
      });
      let d = e.stack ? 30 + Math.max(1, c.length ? u + 1 : 1) * 28 + 8 : Math.max(xe, (u + 1) * 28 + 12),
        f = { ...s, x: 12, y: a, w: 336, h: d, lw: t };
      return ((a += d + 6), f);
    });
  return { w: ye, h: a + 6, tokens: o, slots: s };
}

function De(e, t, n) {
  let r = Ee(e);
  return (e) => {
    let i = r?.slots.find((t) => t.id === e);
    return !i || !i.label
      ? null
      : {
          x: t + i.x + 12 + String(i.text).length * 6.9 + 30,
          y: n + i.y + (i.h - 22) / 2,
          w: String(i.label).length * 7 + 16,
          h: 22,
        };
  };
}

function Oe(e, t, r, i, a) {
  let o = Ee(t),
    s = a.delay ?? 0;
  if (t.kind === `sqltext`)
    (e.nodes.push({
      key: `aside`,
      kind: `slab`,
      cls: `slab--aside slab--sql`,
      html: `<div class="as-head"><code>${N(t.title)}</code></div>`,
      x: r,
      y: i,
      w: o.w,
      h: o.h,
      delay: s,
      enter: `pop`,
    }),
      o.parts.forEach((t) => {
        e.nodes.push({
          key: `sq:${t.key || `${t.li}:${t.pi}`}`,
          kind: t.chip ? `token` : `sqpart`,
          cls: t.chip ? `token sq-chip sq-${t.k}` : `sqpart sq-${t.k || `code`}`,
          html: `${t.k === `param` ? n(`lock`) : ``}${N(t.t)}`,
          x: r + t.x,
          y: i + t.y,
          w: t.w,
          h: t.h,
          delay: s + (t.chip ? 380 : 120 + t.li * 50),
          enterFrom: t.from || null,
          enterO: +!!t.from,
          enter: `pop`,
        });
      }));
  else {
    if (t.kind === `range`) {
      let n = [];
      for (let e = t.min; e <= t.max; e += t.tick || 20) n.push(e);
      let a = `<svg class="axis" width="${ye}" height="150" viewBox="0 0 ${ye} 150">
      <line x1="${o.px(t.min)}" x2="${o.px(t.max)}" y1="${o.lineY}" y2="${o.lineY}"/>
      ${n.map((e) => `<line class="tk" x1="${o.px(e)}" x2="${o.px(e)}" y1="${o.lineY - 4}" y2="${o.lineY + 4}"/><text x="${o.px(e)}" y="${o.lineY + 20}">${e}</text>`).join(``)}
    </svg>`;
      (e.nodes.push({
        key: `aside`,
        kind: `slab`,
        cls: `slab--aside`,
        html: `<div class="as-head"><code>${N(t.title)}</code></div>${a}`,
        x: r,
        y: i,
        w: o.w,
        h: o.h,
        delay: s,
        enter: `pop`,
      }),
        e.nodes.push({
          key: `band`,
          kind: `band`,
          cls: `band`,
          html: ``,
          x: r + o.px(t.lo),
          y: i + o.lineY - 6,
          w: o.px(t.hi) - o.px(t.lo),
          h: 12,
          delay: s + 150,
          enter: `pop`,
        }));
    } else
      (e.nodes.push({
        key: `aside`,
        kind: `slab`,
        cls: `slab--aside`,
        html: `<div class="as-head"><code>${N(t.title)}</code></div>`,
        x: r,
        y: i,
        w: o.w,
        h: o.h,
        delay: s,
        enter: `pop`,
      }),
        o.slots.forEach((n, a) => {
          e.nodes.push({
            key: `slot:${n.id}`,
            kind: `slot`,
            cls: `slot${n.ok === !1 ? ` is-no` : ` is-ok`}${n.empty ? ` is-empty` : ``}`,
            html: `<span class="slot-lbl${t.stack ? ` is-stacked` : ``}" style="width:${t.stack ? n.w : n.lw}px"><code>${N(n.text)}</code>${n.count == null ? (n.label ? `<i class="slot-arrow">→</i><span class="slot-out tone-bg-${n.tone || `c`}">${N(n.label)}</span>` : ``) : `<i class="slot-arrow">→</i><span class="slot-out tone-bg-${n.tone || `c`}"><b class="cnum" data-count="${n.count}"${n.countDur ? ` data-dur="${n.countDur}"` : ``}${n.sep ? ` data-sep="1"` : ``}${n.suf ? ` data-suf="${N(n.suf)}"` : ``}${n.dec ? ` data-dec="${n.dec}"` : ``}>${n.sep ? Number(n.count).toLocaleString(`en-US`) : n.count}${N(n.suf || ``)}</b></span>`}</span>`,
            x: r + n.x,
            y: i + n.y,
            w: n.w,
            h: n.h,
            delay: s + 80 + a * 60,
            enter: `pop`,
          });
        }));
    o.tokens.forEach((n, o) => {
      let [c, l] = t.col ? [t.table, t.col.split(`.`)[1]] : [null, null];
      e.nodes.push({
        key: `tok:${n.key}`,
        kind: `token`,
        cls: `token${n.ok ? ` is-ok` : ` is-no`}${t.kind === `range` ? ` is-dot` : ``}${n.tone ? ` tone-tok-${n.tone}` : ``}`,
        html: `${N(n.text)}`,
        x: r + n.x,
        y: i + n.y,
        w: n.w,
        h: n.h,
        delay: s + 220 + o * 70,
        enterAt: c ? a.geo?.[c]?.cell(n.key, l) : null,
        enterFrom: n.from || null,
        enterO: 1,
        enter: `pop`,
        groups: a.groupsOf?.(n.key) || [],
      });
    });
  }
}

var ke = (e) => Math.round(String(e.text).length * 7.3 + 52);

function Ae(e, t, r, i) {
  return {
    key: `packet`,
    kind: `packet`,
    cls: `packet ${e.at === `app` ? `is-resp` : `is-req`}`,
    html: `<span class="pk-ico">${n(e.at === `app` ? `arrow-right` : `arrow-left`)}</span><code>${N(e.text)}</code>`,
    x: t,
    y: r,
    w: ke(e),
    h: 30,
    enterAt: i,
    enterO: 1,
  };
}

function je(e, t, r, i, a, o) {
  let { w: s, h: c } = pe(r),
    l = o.delay || 0,
    u = o.phase ?? 950,
    d = o.layout || `list`,
    f = t.ready ? t.items : [],
    p = (t.chips || [])
      .map((e) => `<span class="ui-chip${e.on ? ` on` : ``}">${e.icon ? n(e.icon) : ``}${N(e.text)}</span>`)
      .join(``),
    m = ``;
  (t.ready
    ? t.error
      ? (m = `<div class="ui-empty is-error">${n(`warn`)}<b>${T(`Something went wrong`)}</b><span>${N(t.error)}</span></div>`)
      : f.length
        ? d === `table` && t.head
          ? (m = `<div class="ui-thead">${t.head.map((e, n) => `<span style="width:${t.colsW?.[n] ?? 60}px"${n ? ` class="r"` : ``}>${N(e)}</span>`).join(``)}</div>`)
          : (d === `columns` || d === `line`) && (m = `<div class="ui-axis" style="top:210px"></div>`)
        : (m = `<div class="ui-empty">${n(t.empty?.icon || `inbox`)}<b>${N(t.empty?.title || T(`Nothing here`))}</b><span>${N(t.empty?.text || ``)}</span></div>`)
    : (m = `<div class="ui-skel ui-skel--${d}">${Array.from({ length: d === `grid` ? 4 : d === `chips` ? 5 : Math.min(r.uiItems, 4) }, () => `<div class="sk"><i></i><b></b><u></u></div>`).join(``)}<div class="ui-wait">${n(`loader`)} ${T(`waiting for data…`)}</div></div>`),
    e.nodes.push({
      key: `ui`,
      kind: `slab`,
      cls: `slab--ui`,
      html: `
      <div class="ui-chrome"><i></i><i></i><i></i><span class="ui-url">${n(`lock`)}${N(t.url || `app.local`)}</span></div>
      <div class="ui-head"><div class="ui-title">${N(t.title || ``)}</div><div class="ui-sub">${N(t.subtitle || ``)}</div></div>
      <div class="ui-chips">${p}</div>
      <div class="ui-body" style="top:136px">${m}</div>
      ${t.footer ? `<div class="ui-foot">${t.footer}</div>` : ``}`,
      x: i,
      y: a,
      w: s,
      h: c,
      delay: l + u - 80,
    }));
  let h = de(d, f, s - 28, t),
    g = (e, t = {}) =>
      typeof e == `number`
        ? `<b class="cnum" data-count="${e}" data-dec="${t.dec || 0}" data-pre="${N(t.pre || ``)}" data-suf="${N(t.suf || ``)}">${N(t.pre || ``)}${e.toFixed(t.dec || 0)}${N(t.suf || ``)}</b>`
        : `<b class="cnum">${N(e ?? ``)}</b>`;
  if (
    (f.forEach((r, s) => {
      let c = r.badge ? `<span class="it-badge tone-bg-${r.badge.tone || `c`}">${N(r.badge.text)}</span>` : ``,
        f = `<div class="it-av tone-bg-${r.tone || `a`}">${r.avatar ? N(r.avatar) : n(r.icon || `circle`)}</div>`,
        p;
      if (d === `kpi`)
        p = `<small class="kpi-lbl">${N(r.title)}</small>${g(r.value, r.fmt)}<span class="kpi-sub">${N(r.sub || ``)}</span>`;
      else if (d === `bars`)
        p = `<span class="bar-lbl" style="width:${ce}px">${N(r.title)}</span><span class="bar-fill"></span><span class="bar-val">${g(r.value, r.fmt)}</span>`;
      else if (d === `columns`)
        p = `<span class="col-val">${g(r.value, r.fmt)}</span><span class="col-lbl">${N(r.title)}</span>`;
      else if (d === `line`) p = `<span class="col-lbl">${N(r.title)}</span>`;
      else if (d === `lanes`)
        p = r.head
          ? `<div class="it-av tone-bg-${r.tone || `a`}">${N(r.avatar || ``)}</div><b class="ln-head">${N(r.title)}</b>`
          : `<div class="it-main"><div class="it-title">${N(r.title)}</div><div class="it-sub">${N(r.sub || ``)}</div></div>${r.meta ? `<div class="it-meta"><b>${N(r.meta)}</b></div>` : ``}`;
      else if (d === `form`) {
        if (r.button) p = `<span class="fi-btn${r.busy ? ` is-busy` : ``}">${N(r.title)}</span>`;
        else if (r.banner)
          p = `<div class="fi-banner tone-${r.banner}">${n(r.banner === `ok` ? `check` : `warn`)}<div><b>${N(r.title)}</b><span>${N(r.sub || ``)}</span></div></div>`;
        else {
          let e = r.value == null || r.value === ``;
          p = `<label class="fi-lbl">${N(r.title)}</label><div class="fi-box${r.error ? ` is-err` : ``}${e ? ` is-empty` : ``}">${N(e ? r.placeholder || `` : r.value)}</div>${r.error ? `<small class="fi-err">${n(`warn`)}${N(r.error)}</small>` : ``}`;
        }
      } else
        p =
          d === `tree`
            ? `<div class="it-av tone-bg-${r.tone || `a`}">${N(r.avatar || ``)}</div><div class="it-main"><div class="it-title">${N(r.title)}</div><div class="it-sub">${N(r.sub || ``)}</div></div>`
            : d === `table`
              ? (r.cols || [])
                  .map(
                    (e, n) =>
                      `<span style="width:${t.colsW?.[n] ?? 60}px"${n ? ` class="r"` : ``}>${e == null ? `<i class="null">NULL</i>` : N(e)}</span>`,
                  )
                  .join(``)
              : d === `grid`
                ? `${f}${c}<div class="it-title">${N(r.title)}</div><div class="it-sub">${N(r.sub || ``)}</div>${r.meta ? `<b class="it-price">${N(r.meta)}</b>` : ``}`
                : d === `chips`
                  ? `${r.swatch ? `<i class="swatch" style="background:${r.swatch}"></i>` : r.icon ? n(r.icon) : ``}<span>${N(r.title)}</span>${r.badge ? `<small>${N(r.badge.text)}</small>` : ``}`
                  : r.input
                    ? `${n(`search`)}<span class="sb-q">${N(r.title)}</span>${r.meta ? `<b class="sb-time${r.slow ? ` is-slow` : ``}">${N(r.meta)}</b>` : ``}`
                    : `${f}<div class="it-main"><div class="it-title">${N(r.title)}</div><div class="it-sub">${N(r.sub || ``)}</div></div><div class="it-meta">${c}${r.meta ? `<b>${N(r.meta)}</b>` : ``}${r.metaSub ? `<small>${N(r.metaSub)}</small>` : ``}</div>`;
      (e.nodes.push({
        key: `ui:${r.key}`,
        kind: `item`,
        cls: `ui-item ui-item--${d}${r.head ? ` is-head` : ``}${r.state ? ` st-${r.state}` : ``}${r.input ? ` is-input` : ``}${r.button ? ` is-button` : ``}${r.banner ? ` is-banner` : ``}${r.muted ? ` is-muted` : ``}${r.warn ? ` is-warn` : ``}${r.trend ? ` trend-${r.trend}` : ``}${o.stale?.has(r.key) ? ` is-stale` : ``}`,
        html: p,
        x: i + 14 + h[s].x,
        y: a + 136 + h[s].y,
        w: h[s].w,
        h: h[s].h,
        delay: u + l + s * 55,
        enterFrom: r.from ? o.cellNode?.(r.from) : o.rowNode ? o.rowNode(r.key) : null,
        enter: `drop`,
        groups: [r.group || r.key],
      }),
        h[s].dot &&
          e.nodes.push({
            key: `uidot:${r.key}`,
            kind: `dot`,
            cls: `ui-dot`,
            html: `<span class="dot-val">${g(r.point, r.fmt)}</span>`,
            x: i + 14 + h[s].dot.x,
            y: a + 136 + h[s].dot.y,
            w: 12,
            h: 12,
            delay: u + l + 120 + s * 55,
            enterFrom: o.rowNode ? o.rowNode(r.key) : null,
            enter: `pop`,
            groups: [r.group || r.key],
          }));
    }),
    t.dialog)
  ) {
    let r = t.dialog;
    e.nodes.push({
      key: `ui:scrim`,
      kind: `scrim`,
      cls: `ui-scrim`,
      html: ``,
      x: i + 2,
      y: a + 30,
      w: s - 4,
      h: c - 32,
      delay: u + l + 120,
      enter: `pop`,
    });
    let o = 150 + (r.error ? 34 : 0) + (r.note ? 22 : 0);
    e.nodes.push({
      key: `ui:dialog`,
      kind: `dialog`,
      cls: `ui-dialog${r.error ? ` has-err` : ``}`,
      html: `<b class="dg-title">${N(r.title)}</b><p class="dg-text">${N(r.text || ``)}</p>${r.note ? `<p class="dg-note">${N(r.note)}</p>` : ``}${r.error ? `<p class="dg-err">${n(`warn`)}<span>${N(r.error)}</span></p>` : ``}<div class="dg-btns">${(r.buttons || [`Cancel`, `OK`]).map((e, t) => `<span class="dg-btn${t ? ` is-main tone-${r.tone || `warn`}` : ``}">${N(e)}</span>`).join(``)}</div>`,
      x: i + 26,
      y: a + 136 + 6,
      w: s - 52,
      h: o,
      delay: u + l + 220,
      enter: `pop`,
      exit: `pop`,
    });
  }
  return (
    t.status &&
      e.callouts.push({
        key: `ui-status`,
        node: `ui`,
        side: `t`,
        dy: -24,
        html: `${n(t.ready ? `check` : `loader`)}<span>${N(t.status)}</span>`,
        kind: `bubble`,
        tone: t.ready ? `ok` : ``,
        delay: u + 200,
      }),
    { w: s, h: c }
  );
}

var Me = matchMedia(`(prefers-reduced-motion: reduce)`).matches;

var Ne = `cubic-bezier(0.2, 0.8, 0.2, 1)`;

var Pe = `cubic-bezier(0.4, 0, 1, 1)`;

function Fe(e, t, { axis: n = `y`, dir: r = 1, duration: i = 340 } = {}) {
  let a = e.lastElementChild;
  if (a && a.dataset.t === t) return;
  let o = document.createElement(`span`);
  ((o.dataset.t = t), (o.textContent = t), e.appendChild(o));
  for (let t of [...e.children]) t !== a && t !== o && !t._leaving && t.remove();
  if (!a || Me) {
    a && a.remove();
    return;
  }
  let s = (e) => (n === `x` ? `translateX(${e * 55}%)` : n === `y` ? `translateY(${e * 100}%)` : `none`);
  a._leaving = !0;
  let c = a.animate(
    [
      { transform: `none`, opacity: 1 },
      { transform: s(-r), opacity: 0 },
    ],
    { duration: i * 0.8, easing: Pe, fill: `forwards` },
  );
  ((c.onfinish = () => a.remove()),
    o.animate(
      [
        { transform: s(r), opacity: 0 },
        { transform: `none`, opacity: 1 },
      ],
      { duration: i, delay: i * 0.15, easing: Ne, fill: `backwards` },
    ));
}

function Ie(e, t, { out: n = 110, inn: r = 200 } = {}) {
  if (Me) return t();
  if (((e._pending = t), e._fading)) return;
  e._fading = !0;
  let i = e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: n, easing: Pe, fill: `forwards` });
  i.onfinish = () => {
    (e._pending(),
      (e._fading = !1),
      i.cancel(),
      e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: r, easing: Ne }));
  };
}

var Le = {
  CONCEPT: `concept`,
  QUERY: `query`,
  RESULT: `result`,
  "WATCH OUT": `warn`,
  PROBLEM: `warn`,
  "DB CHANGE": `change`,
  PATTERN: `pattern`,
};

function Re(e) {
  e.innerHTML = `
    <div class="sc-top">
      <span class="step-no">${T(`STEP`)} <span class="roll sc-num"></span> / <span class="roll sc-total"></span></span>
      <span class="tag"><span class="roll sc-tag"></span></span>
    </div>
    <div class="sc-stage"><div class="sc-slide sc-measure" aria-hidden="true"></div></div>
    <div class="sc-nav">
      <button class="btn ghost" type="button" data-nav="back">${n(`arrow-left`)}${T(`Back`)}</button>
      <button class="btn primary" type="button" data-nav="next"><span class="roll sc-next"></span>${n(`arrow-right`)}</button>
    </div>`;
  let t = (t) => e.querySelector(t),
    r = t(`.sc-stage`),
    i = t(`.sc-measure`),
    a = t(`.tag`),
    o = t(`[data-nav="back"]`),
    s = t(`[data-nav="next"]`),
    c = [],
    l = null,
    u = null,
    d = 0,
    f = (e) => `<h2${x()}>${e.title}</h2><div class="sc-body"${x()}>${e.body}</div>`;
  function p() {
    let e = 0;
    for (let t of c) ((i.innerHTML = f(t)), (e = Math.max(e, i.offsetHeight)));
    ((i.innerHTML = ``), (r.style.height = `${Math.ceil(e)}px`));
  }
  return (
    new ResizeObserver(() => {
      c.length && r.clientWidth !== d && ((d = r.clientWidth), p());
    }).observe(r),
    document.fonts?.ready.then(() => c.length && p()),
    {
      setLesson(e, t) {
        ((c = e), (l = t), p());
      },
      show(e, n) {
        (Fe(t(`.sc-num`), String(e.index + 1), { axis: n ? `y` : `none`, dir: n || 1 }),
          Fe(t(`.sc-total`), String(c.length), { axis: `none` }),
          (a.className = `tag tag-${Le[e.tag] || `concept`}`),
          Fe(t(`.sc-tag`), T(e.tag), { axis: `none`, duration: 280 }));
        let i = document.createElement(`div`);
        ((i.className = `sc-slide`), (i.innerHTML = f(e)), r.appendChild(i));
        let d = u;
        if (((u = i), d)) {
          if ((d.classList.add(`is-leaving`), Me)) d.remove();
          else {
            let e = n
              ? [
                  { transform: `none`, opacity: 1 },
                  { transform: `translateX(${-n * 48}px)`, opacity: 0 },
                ]
              : [{ opacity: 1 }, { opacity: 0 }];
            d.animate(e, { duration: n ? 170 : 160, easing: Pe, fill: `forwards` }).onfinish = () => d.remove();
            let t = n
              ? [
                  { transform: `translateX(${n * 48}px)`, opacity: 0 },
                  { transform: `none`, opacity: 1 },
                ]
              : [
                  { transform: `translateY(8px)`, opacity: 0 },
                  { transform: `none`, opacity: 1 },
                ];
            i.animate(t, { duration: 380, delay: n ? 120 : 140, easing: Ne, fill: `backwards` });
          }
        }
        o.disabled = e.index === 0;
        let p = c[e.index + 1],
          m = p
            ? T(`Next: {title}`, { title: p.title })
            : l
              ? T(`Next lesson: {title}`, { title: l })
              : T(`Lesson complete`);
        (Fe(t(`.sc-next`), m, { axis: n ? `x` : `none`, dir: n || 1 }), (s.disabled = !p && !l));
      },
    }
  );
}

var ze = 30;

var Be = 8;

function Ve(e, { onHoverRow: t } = {}) {
  e.innerHTML = `
    <div class="card-head">${n(`rows`, `tone-ico`)}<b>${T(`Result set`)}</b><span class="badge"><span class="roll rs-badge"></span></span></div>
    <div class="rs">
      <div class="rs-head"></div>
      <div class="rs-body"><div class="rs-list"></div><div class="rs-empty"></div></div>
    </div>`;
  let r = (t) => e.querySelector(t),
    i = r(`.rs-head`),
    a = r(`.rs-body`),
    o = r(`.rs-list`),
    s = r(`.rs-empty`),
    c = new Map(),
    l = {},
    u = null,
    d = null,
    f = ``;
  return (
    o.addEventListener(`pointerover`, (e) => t?.(e.target.closest(`.rr`)?.dataset.key)),
    o.addEventListener(`pointerleave`, () => t?.(null)),
    {
      setLesson({ maxRows: e, cut: t, tones: n }) {
        ((l = n), (a.style.height = `${Math.max(1, e) * ze + (t ? 16 : 0)}px`));
      },
      show(e) {
        let t = e.result,
          a = t && t.visible,
          p = a ? t.rows : [],
          m = t ? t.columns : [],
          h = m.map((e) => `minmax(0, ${e.w}fr)`).join(` `),
          g = a ? t.count : null,
          _ = t
            ? a
              ? t.error
                ? T(`error`)
                : t.showCut
                  ? T(`{n} of {total} rows`, { n: t.count, total: t.total })
                  : E(t.count, `{n} row`, `{n} rows`)
              : T(`not run yet`)
            : T(`no query`);
        (Fe(
          r(`.rs-badge`),
          _,
          g != null && d != null && g !== d ? { axis: `y`, dir: g > d ? 1 : -1 } : { axis: `none` },
        ),
          (d = g));
        let v = m.map((e) => e.label).join(`|`),
          y = () => {
            ((i.style.gridTemplateColumns = h),
              (i.innerHTML = m
                .map((e) => `<span class="tone-txt-${l[e.table]}${e.hl ? ` hl` : ``}">${e.label}</span>`)
                .join(``)));
          };
        v === u
          ? [...i.children].forEach((e, t) => e.classList.toggle(`hl`, !!m[t]?.hl))
          : (u === null ? y() : Ie(i, y), (u = v));
        let b = t
          ? a
            ? t.error
              ? `${n(`warn`)}<span><b>ERROR:</b> ${t.error}</span>`
              : p.length
                ? ``
                : `${n(`inbox`)}${T(`Zero rows.`)}`
            : `${n(`loader`)}${T(`Query written, not run yet.`)}`
          : `${n(`dashed`)}${T(`No query yet. The tables are just sitting there.`)}`;
        (b && b !== f && (s.innerHTML = b), b && (f = b), s.classList.toggle(`show`, !!b));
        let x = new Set(),
          S = 0;
        p.forEach((e, n) => {
          (t.showCut && t.offset && n === t.offset && (S += Be),
            t.showCut && t.limit != null && n === t.offset + t.limit && (S += Be));
          let r = n * ze + S,
            i = c.get(e.key),
            a = e.values
              .map((e, t) => `<span class="tone-cell-${l[m[t].table]}${m[t].hl ? ` hl` : ``}">${F(e, m[t].fmt)}</span>`)
              .join(``);
          (i
            ? i._html !== a &&
              i._vals !== e.values.join(`|`) &&
              !i.classList.contains(`leave`) &&
              (i.classList.remove(`flash`), i.offsetWidth, i.classList.add(`flash`))
            : ((i = document.createElement(`div`)),
              (i.className = `rr enter`),
              (i.dataset.key = e.key),
              (i.style.transform = `translateY(${r}px)`),
              o.appendChild(i),
              c.set(e.key, i),
              requestAnimationFrame(() => requestAnimationFrame(() => i.classList.remove(`enter`)))),
            i.classList.remove(`leave`),
            (i.style.gridTemplateColumns = h),
            (i.style.transform = `translateY(${r}px)`),
            (i.style.transitionDelay = `${200 + n * 30}ms`),
            i.classList.toggle(`is-cut`, !!e.cut),
            i._html !== a && (i.innerHTML = i._html = a),
            (i._vals = e.values.join(`|`)),
            x.add(e.key));
        });
        for (let [e, t] of c)
          x.has(e) ||
            (t.classList.add(`leave`),
            (t.style.transitionDelay = `0ms`),
            setTimeout(() => {
              t.classList.contains(`leave`) && (t.remove(), c.delete(e));
            }, 450));
      },
      mark(e) {
        let t = new Set(e);
        for (let [e, n] of c) n.classList.toggle(`is-rel`, t.has(e));
        o.classList.toggle(`is-hovering`, t.size > 0);
      },
    }
  );
}

var He = 22;

var Ue = 10;

var We = [`FROM`, `JOIN`, `WHERE`, `GROUP BY`, `HAVING`, `SELECT`, `DISTINCT`, `ORDER BY`, `LIMIT`];

function Ge(e) {
  e.innerHTML = `
    <div class="card-head">${n(`file-code`, `tone-ico`)}<b>SQL</b><span class="badge dark">postgres</span></div>
    <div class="code"><div class="code-in"><div class="hl-layer"></div><div class="lines"></div></div></div>
    <div class="order">
      <span class="og og-dml"><span class="cl hot"><span class="roll dml-kw"></span></span><i class="arr">${n(`chev-right`)}</i><span class="order-lbl">${T(`page re-runs`)}</span></span>
      <span class="og og-runs"><span class="order-lbl">${T(`Runs as`)}</span></span>
      <span class="og og-none"><span class="order-lbl">${T(`No query yet.`)}</span></span>
      ${We.map((e) => `<span class="og ck" data-c="${e}"><i class="arr">${n(`chev-right`)}</i><span class="cl">${e}</span></span>`).join(``)}
    </div>`;
  let t = (t) => e.querySelector(t),
    r = t(`.code`),
    i = t(`.lines`),
    a = t(`.hl-layer`),
    s = {},
    l = null,
    u = (e) => {
      i.innerHTML = o(e.sql, s)
        .map(
          (t, n) =>
            `<div class="ln${e.hl.includes(n + 1) ? ` on` : ``}"><span class="no">${n + 1}</span><span class="tx">${t}</span></div>`,
        )
        .join(``);
    };
  function d(e) {
    let t = [];
    [...e]
      .sort((e, t) => e - t)
      .forEach((e) => {
        let n = t[t.length - 1];
        n && e === n[1] + 1 ? (n[1] = e) : t.push([e, e]);
      });
    let n = [...a.children].filter((e) => !e._leaving);
    if (
      (t.forEach(([e, t], r) => {
        let i = n[r],
          o = Ue + (e - 1) * He,
          s = (t - e + 1) * He;
        i
          ? ((i.style.top = `${o}px`), (i.style.height = `${s}px`))
          : ((i = document.createElement(`div`)),
            (i.className = `hl-band`),
            (i.style.top = `${o}px`),
            (i.style.height = `${s}px`),
            (i.style.opacity = `0`),
            a.appendChild(i),
            requestAnimationFrame(() => (i.style.opacity = ``)));
      }),
      n.slice(t.length).forEach((e) => {
        ((e._leaving = !0), (e.style.opacity = `0`), setTimeout(() => e.remove(), 350));
      }),
      t.length)
    ) {
      let e = Ue + (t[0][0] - 1) * He,
        n = Ue + t[t.length - 1][1] * He;
      (e < r.scrollTop || n > r.scrollTop + r.clientHeight) &&
        r.scrollTo({ top: Math.max(0, e - 44), behavior: Me ? `auto` : `smooth` });
    }
  }
  function f(n) {
    let r = n.sql
        .split(
          `
`,
        )
        .filter((e, t) => n.hl.includes(t + 1)).join(`
`),
      i = n.sql.replace(/--.*$/gm, ``),
      a = i.match(/^\s*(INSERT|UPDATE|DELETE)\b/i),
      o = /\bSELECT\b/i.test(i),
      s = o ? c(i.slice(i.search(/\bSELECT\b/i)), a ? `` : r) : [];
    (t(`.og-dml`).classList.toggle(`off`, !a),
      a && Fe(t(`.dml-kw`), a[1].toUpperCase(), { axis: `none` }),
      t(`.og-runs`).classList.toggle(`off`, !!a || !o),
      t(`.og-none`).classList.toggle(`off`, o));
    let l = !0;
    for (let t of e.querySelectorAll(`.ck`)) {
      let e = s.find((e) => e.name === t.dataset.c);
      (t.classList.toggle(`off`, !e?.on),
        t.classList.toggle(`first`, !!e?.on && l),
        e?.on && (l = !1),
        t.querySelector(`.cl`).classList.toggle(`hot`, !!e?.hot));
    }
  }
  return {
    setLesson({ tones: e }) {
      s = e;
    },
    show(e) {
      (e.sql === l
        ? [...i.children].forEach((t, n) => t.classList.toggle(`on`, e.hl.includes(n + 1)))
        : (l === null ? u(e) : Ie(i, () => u(e)), (l = e.sql)),
        d(e.hl),
        f(e));
    },
  };
}

function Ke(e) {
  e.innerHTML = `
    <button class="sb-arrow prev" type="button" aria-label="${T(`Show earlier steps`)}">${n(`chev-left`)}</button>
    <div class="sb-scroller"><ol class="sb-steps"></ol></div>
    <button class="sb-arrow next" type="button" aria-label="${T(`Show later steps`)}">${n(`chev-right`)}</button>`;
  let t = e.querySelector(`.sb-scroller`),
    r = e.querySelector(`.sb-steps`),
    i = Me ? `auto` : `smooth`;
  function a() {
    let n = t.scrollWidth - t.clientWidth;
    (e.classList.toggle(`can-l`, t.scrollLeft > 2), e.classList.toggle(`can-r`, t.scrollLeft < n - 2));
  }
  let o = 0;
  (t.addEventListener(
    `scroll`,
    () => {
      (cancelAnimationFrame(o), (o = requestAnimationFrame(a)));
    },
    { passive: !0 },
  ),
    new ResizeObserver(a).observe(t),
    e.querySelector(`.prev`).addEventListener(`click`, () => t.scrollBy({ left: -t.clientWidth * 0.6, behavior: i })),
    e.querySelector(`.next`).addEventListener(`click`, () => t.scrollBy({ left: t.clientWidth * 0.6, behavior: i })),
    t.addEventListener(
      `wheel`,
      (e) => {
        t.scrollWidth <= t.clientWidth ||
          Math.abs(e.deltaX) > Math.abs(e.deltaY) ||
          (e.preventDefault(), (t.scrollLeft += e.deltaY));
      },
      { passive: !1 },
    ));
  function s(e, n) {
    let a = e.offsetLeft - r.offsetLeft,
      o = a + e.offsetWidth;
    if (a - 56 >= t.scrollLeft && o + 56 <= t.scrollLeft + t.clientWidth) return;
    let s = a - (t.clientWidth - e.offsetWidth) / 2;
    t.scrollTo({ left: Math.max(0, s), behavior: n ? i : `auto` });
  }
  return {
    setSteps(e) {
      ((r.innerHTML = e
        .map(
          (e, t) =>
            `<li><button type="button" data-step="${t}"><span class="dot">${t + 1}</span><span class="lbl">${e}</span></button></li>`,
        )
        .join(``)),
        (t.scrollLeft = 0),
        requestAnimationFrame(a));
    },
    setCurrent(e, { smooth: t = !0 } = {}) {
      [...r.children].forEach((t, n) => {
        (t.classList.toggle(`on`, n === e), t.classList.toggle(`past`, n < e));
        let r = t.firstElementChild;
        n === e ? r.setAttribute(`aria-current`, `step`) : r.removeAttribute(`aria-current`);
      });
      let n = r.children[e];
      (n && s(n, t), requestAnimationFrame(a));
    },
  };
}

var I = (e) =>
  String(e ?? ``).replace(/[&<>"]/g, (e) => ({ "&": `&amp;`, "<": `&lt;`, ">": `&gt;`, '"': `&quot;` })[e]);

var qe = (e) => e.replace(/[.*+?^${}()|[\]\\]/g, `\\$&`);

var Je = (e) =>
  String(e ?? ``)
    .toLowerCase()
    .replace(/[‘’]/g, `'`)
    .replace(/[“”]/g, `"`)
    .replace(/[–—]/g, `-`);

var Ye = (e) =>
  String(e ?? ``)
    .replace(/<[^>]+>/g, ``)
    .replace(/&lt;/g, `<`)
    .replace(/&gt;/g, `>`)
    .replace(/&amp;/g, `&`)
    .replace(/&quot;/g, `"`)
    .replace(/\s+/g, ` `)
    .trim();

function Xe(e) {
  return e.map((e, t) => {
    let n = ``,
      r = e.steps.map((e) => {
        n = e.sql ?? n;
        let t = Ye(e.body);
        return { title: e.title, body: t, sql: n, titleN: Je(e.title), bodyN: Je(t), sqlN: Je(n) };
      });
    return { def: e, order: t, titleN: Je(e.title), chapterN: Je(e.chapter.title), steps: r };
  });
}

var Ze = (e, t) => e.startsWith(t) || e.includes(` ` + t) || e.includes(`(` + t) || e.includes(`-` + t);

function Qe(e, t) {
  let n = Je(t).split(/\s+/).filter(Boolean);
  if (!n.length) return [];
  let r = n.join(` `),
    i = [];
  for (let t of e) {
    let e = 0,
      a = !0,
      o = !0,
      s = t.steps.map(() => 0);
    for (let r of n) {
      let n = 0;
      if (
        (t.titleN.includes(r) && (n = Ze(t.titleN, r) ? 100 : 60),
        t.chapterN.includes(r) && (n = Math.max(n, Ze(t.chapterN, r) ? 30 : 20)),
        n || (o = !1),
        t.steps.forEach((e, t) => {
          let i = 0;
          (e.titleN.includes(r)
            ? (i = Ze(e.titleN, r) ? 40 : 30)
            : e.sqlN.includes(r)
              ? (i = Ze(e.sqlN, r) ? 22 : 16)
              : e.bodyN.includes(r) && (i = Ze(e.bodyN, r) ? 14 : 10),
            (s[t] += i),
            (n = Math.max(n, i)));
        }),
        !n)
      ) {
        a = !1;
        break;
      }
      e += n;
    }
    if (!a) continue;
    n.length > 1 &&
      (t.titleN.includes(r) && (e += 120),
      t.steps.forEach((e, t) => {
        e.titleN.includes(r) ? (s[t] += 60) : e.sqlN.includes(r) ? (s[t] += 45) : e.bodyN.includes(r) && (s[t] += 30);
      }));
    let c = s.reduce((e, t, n) => (t > s[e] ? n : e), 0),
      l = s.filter(Boolean).length;
    i.push({ L: t, kind: o ? `lesson` : `step`, step: o ? 0 : c, score: e + s[c] / 4 + l });
  }
  return i.sort((e, t) => t.score - e.score || e.L.order - t.L.order);
}

function $e(e, t) {
  if (!t.length) return I(e);
  let n = new RegExp(
      t.map((e) => qe(e).replace(/'/g, `['‘’]`).replace(/"/g, `["“”]`).replace(/-/g, `[-–—]`)).join(`|`),
      `gi`,
    ),
    r = ``,
    i = 0;
  return (
    String(e).replace(n, (t, n) => ((r += I(e.slice(i, n)) + `<mark>${I(t)}</mark>`), (i = n + t.length), t)),
    r + I(e.slice(i))
  );
}

function et({ course: e, lessons: t, getRecent: r, getCurrent: i, isDone: a, onOpen: o }) {
  let s = Xe(t),
    c = new Map(s.map((e) => [e.def.id, e])),
    l = t.reduce((e, t) => e + t.steps.length, 0),
    u = document.createElement(`div`);
  ((u.className = `pal`),
    (u.hidden = !0),
    (u.innerHTML = `
    <div class="pal-scrim" data-pal-close></div>
    <div class="pal-box" role="dialog" aria-modal="true" aria-label="${T(`Search lessons`)}">
      <label class="pal-head">${n(`search`)}<input id="pal-q" type="text" placeholder="${T(`Search lessons, clauses, concepts…`)}" autocomplete="off" spellcheck="false"
        role="combobox" aria-expanded="true" aria-controls="pal-list" aria-autocomplete="list"/><kbd data-pal-close>esc</kbd></label>
      <div class="pal-list" id="pal-list" role="listbox" aria-label="${T(`Lessons`)}"></div>
      <div class="pal-foot">
        <span><kbd>↑</kbd><kbd>↓</kbd>${T(`move`)}</span><span><kbd>↵</kbd>${T(`open`)}</span><span><kbd>esc</kbd>${T(`close`)}</span>
        <b>${T(`{lessons} lessons · {steps} steps`, { lessons: t.length, steps: l })}</b>
      </div>
    </div>`),
    document.body.appendChild(u));
  let d = u.querySelector(`#pal-q`),
    f = u.querySelector(`#pal-list`),
    p = [],
    m = 0,
    h = null,
    g = 0,
    _ = (e, { L: t, step: r, sub: i, chapter: o = !0, hit: s = !1 }) => {
      let c = a(t.def.id);
      p.push({ id: t.def.id, step: r });
      let l = t.def.chapter;
      return `<a class="pal-row" id="pal-o-${e}" data-i="${e}" href="#/${t.def.id}/${r + 1}" role="option" aria-selected="false" tabindex="-1">
      <span class="pal-ico">${n(s ? `file-text` : `file`)}</span>
      <span class="pal-txt">
        <span class="pal-t"><b>${t.titleHtml ?? I(t.def.title)}</b>${o ? `<small>${l.n} · ${I(l.title)}</small>` : ``}</span>
        <span class="pal-s">${i}</span>
      </span>
      ${c ? `<span class="pal-done" title="${T(`Finished`)}">${n(`circle-check`)}</span>` : `<span class="pal-meta">${y(t.steps.length)}</span>`}
      <kbd class="pal-go">↵</kbd>
    </a>`;
    },
    v = (e, t = ``) => `<div class="pal-sec" role="presentation"><span>${I(e)}</span><span>${I(t)}</span></div>`,
    y = (e) => E(e, `{n} step`, `{n} steps`);
  function b() {
    let t = i(),
      n = ``,
      o = 0,
      s = r()
        .map((e) => ({ L: c.get(e.id), step: e.step }))
        .filter((e) => e.L && e.step < e.L.steps.length)
        .slice(0, 4);
    s.length &&
      ((n += v(T(`Recent`), String(s.length))),
      s.forEach(
        ({ L: e, step: t }) =>
          (n += _(p.length, {
            L: e,
            step: t,
            sub: I(T(`Continue at step {n}: {title}`, { n: t + 1, title: e.steps[t].title })),
          })),
      ));
    for (let r of e) {
      let e = r.lessons.filter((e) => e.lesson).map((e) => c.get(e.lesson.id));
      e.length &&
        ((n += v(
          `${r.n} · ${r.title}`,
          T(`{done}/{total} done`, { done: e.filter((e) => a(e.def.id)).length, total: r.lessons.length }),
        )),
        e.forEach((e) => {
          (t && t.id === e.def.id && (o = p.length),
            (n += _(p.length, { L: e, step: 0, sub: I(e.steps[0].title), chapter: !1 })));
        }));
    }
    return { html: n, pick: o };
  }
  function x(e) {
    let t = Je(e).split(/\s+/).filter(Boolean),
      r = Qe(s, e);
    if (!r.length)
      return {
        html: `<div class="pal-empty">${n(`search`)}<b>${I(T(`No lessons match “{q}”`, { q: e.trim() }))}</b><span>${I(T(`Try a clause like LEFT JOIN, or a word like null or index.`))}</span></div>`,
        pick: 0,
      };
    let i = ``,
      a = r.filter((e) => e.kind === `lesson`),
      o = r.filter((e) => e.kind === `step`),
      c = (e) => ({ ...e, titleHtml: $e(e.def.title, t) });
    return (
      a.length &&
        ((i += v(T(`Lessons`), String(a.length))),
        a.forEach(({ L: e }) => (i += _(p.length, { L: c(e), step: 0, sub: I(e.steps[0].title) })))),
      o.length &&
        ((i += v(T(`Steps`), String(o.length))),
        o.forEach(({ L: e, step: n }) => {
          i += _(p.length, {
            L: c(e),
            step: n,
            sub: `${I(T(`Step {n}`, { n: n + 1 }))} · ${$e(e.steps[n].title, t)}`,
            hit: !0,
          });
        })),
      { html: i, pick: 0 }
    );
  }
  function S() {
    p = [];
    let e = d.value,
      { html: t, pick: n } = e.trim() ? x(e) : b();
    ((f.innerHTML = t), (f.scrollTop = 0), C(n, { reveal: e.trim() ? `top` : `nearest` }));
  }
  function C(e, { reveal: t = `nearest` } = {}) {
    if (!p.length) {
      d.removeAttribute(`aria-activedescendant`);
      return;
    }
    ((m = Math.max(0, Math.min(p.length - 1, e))),
      f.querySelector(`.pal-row.is-sel`)?.classList.remove(`is-sel`),
      f.querySelector(`[aria-selected="true"]`)?.setAttribute(`aria-selected`, `false`));
    let n = f.querySelector(`#pal-o-${m}`);
    if (
      (n.classList.add(`is-sel`),
      n.setAttribute(`aria-selected`, `true`),
      d.setAttribute(`aria-activedescendant`, n.id),
      t === `top`)
    )
      return;
    if (t === `center`) {
      f.scrollTop = Math.max(0, n.offsetTop - f.clientHeight / 2 + n.offsetHeight / 2);
      return;
    }
    let r =
        ((n.previousElementSibling?.classList.contains(`pal-sec`) ? n.previousElementSibling : null) || n).offsetTop -
        6,
      i = n.offsetTop + n.offsetHeight + 6;
    r < f.scrollTop ? (f.scrollTop = r) : i > f.scrollTop + f.clientHeight && (f.scrollTop = i - f.clientHeight);
  }
  function w(e = m) {
    let t = p[e];
    t && (O({ restore: !1 }), o(t.id, t.step));
  }
  function D() {
    (u.hidden || !u.classList.contains(`is-open`)) &&
      (clearTimeout(g),
      (h = document.activeElement),
      (u.hidden = !1),
      (d.value = ``),
      S(),
      requestAnimationFrame(() => u.classList.add(`is-open`)),
      d.focus());
  }
  function O({ restore: e = !0 } = {}) {
    u.hidden ||
      (u.classList.remove(`is-open`),
      d.blur(),
      e && h?.focus?.({ preventScroll: !0 }),
      clearTimeout(g),
      (g = setTimeout(() => (u.hidden = !0), 160)));
  }
  let k = () => !u.hidden && u.classList.contains(`is-open`);
  return (
    d.addEventListener(`input`, S),
    d.addEventListener(`keydown`, (e) => {
      let t = Math.max(1, Math.floor(f.clientHeight / 66) - 1);
      if (e.key === `ArrowDown`) C(m + 1);
      else if (e.key === `ArrowUp`) C(m - 1);
      else if (e.key === `PageDown`) C(m + t);
      else if (e.key === `PageUp`) C(m - t);
      else if (e.key === `Enter`) w();
      else if (e.key === `Escape`) O();
      else if (e.key === `Tab`) C(m + (e.shiftKey ? -1 : 1));
      else return;
      (e.preventDefault(), e.stopPropagation());
    }),
    f.addEventListener(`mousemove`, (e) => {
      let t = e.target.closest(`.pal-row`);
      t && +t.dataset.i !== m && C(+t.dataset.i, { reveal: `top` });
    }),
    f.addEventListener(`click`, (e) => {
      let t = e.target.closest(`.pal-row`);
      t && (e.preventDefault(), w(+t.dataset.i));
    }),
    u.querySelector(`.pal-box`).addEventListener(`mousedown`, (e) => {
      e.target !== d && e.preventDefault();
    }),
    u.addEventListener(`click`, (e) => {
      e.target.closest(`[data-pal-close]`) && O();
    }),
    { open: D, close: O, isOpen: k, toggle: () => (k() ? O() : D()), search: (e) => Qe(s, e) }
  );
}

var tt = (e) =>
  String(e ?? ``).replace(/[&<>"]/g, (e) => ({ "&": `&amp;`, "<": `&lt;`, ">": `&gt;`, '"': `&quot;` })[e]);

function nt() {
  let e = document.createElement(`div`);
  ((e.className = `toasts`),
    e.setAttribute(`role`, `status`),
    e.setAttribute(`aria-live`, `polite`),
    document.body.appendChild(e));
  let t = null;
  function r(e) {
    e &&
      !e.classList.contains(`is-out`) &&
      (clearTimeout(e._t),
      e.classList.add(`is-out`),
      e.addEventListener(`transitionend`, () => e.remove(), { once: !0 }),
      setTimeout(() => e.remove(), 400),
      t === e && (t = null));
  }
  function i({ title: i, text: a = ``, icon: o = `clock`, ms: s = 2800 }) {
    r(t);
    let c = document.createElement(`div`);
    ((c.className = `toast`),
      (c.innerHTML = `<span class="toast-ico">${n(o)}</span><span class="toast-txt"><b>${tt(i)}</b>${a ? `<span>${tt(a)}</span>` : ``}</span>`),
      c.addEventListener(`click`, () => r(c)),
      e.appendChild(c),
      (t = c),
      requestAnimationFrame(() => requestAnimationFrame(() => c.classList.add(`is-in`))));
    let l = () => (c._t = setTimeout(() => r(c), s));
    (c.addEventListener(`pointerenter`, () => clearTimeout(c._t)), c.addEventListener(`pointerleave`, l), l());
  }
  return { show: i };
}

var rt = [
  { code: `EN`, lang: `en`, name: `English`, english: `English` },
  { code: `ES`, lang: `es`, name: `Español`, english: `Spanish` },
  { code: `PT`, lang: `pt`, name: `Português`, english: `Portuguese` },
  { code: `FR`, lang: `fr`, name: `Français`, english: `French` },
  { code: `IT`, lang: `it`, name: `Italiano`, english: `Italian` },
  { code: `DE`, lang: `de`, name: `Deutsch`, english: `German` },
  { code: `NL`, lang: `nl`, name: `Nederlands`, english: `Dutch` },
  { code: `PL`, lang: `pl`, name: `Polski`, english: `Polish` },
  { code: `TR`, lang: `tr`, name: `Türkçe`, english: `Turkish` },
  { code: `ID`, lang: `id`, name: `Bahasa Indonesia`, english: `Indonesian` },
  { code: `VI`, lang: `vi`, name: `Tiếng Việt`, english: `Vietnamese` },
  { code: `EL`, lang: `el`, name: `Ελληνικά`, english: `Greek` },
  { code: `UA`, lang: `uk`, name: `Українська`, english: `Ukrainian` },
  { code: `RU`, lang: `ru`, name: `Русский`, english: `Russian` },
  { code: `简`, lang: `zh-Hans`, name: `简体中文`, english: `Simplified Chinese` },
  { code: `繁`, lang: `zh-Hant`, name: `繁體中文`, english: `Traditional Chinese` },
  { code: `JA`, lang: `ja`, name: `日本語`, english: `Japanese` },
  { code: `KO`, lang: `ko`, name: `한국어`, english: `Korean` },
  { code: `HI`, lang: `hi`, name: `हिन्दी`, english: `Hindi` },
  { code: `KN`, lang: `kn`, name: `ಕನ್ನಡ`, english: `Kannada` },
  { code: `AR`, lang: `ar`, name: `العربية`, english: `Arabic`, rtl: !0 },
  { code: `HE`, lang: `he`, name: `עברית`, english: `Hebrew`, rtl: !0 },
];

function it(e) {
  try {
    let t = new Intl.DisplayNames([y], { type: `language` }).of(e.lang);
    if (t && t !== e.lang) return t.charAt(0).toLocaleUpperCase(y) + t.slice(1);
  } catch {}
  return e.english;
}

function at(e, { current: t, onPick: r }) {
  let i = document.createElement(`div`);
  ((i.className = `lang-menu`), (i.id = `lang-menu`), (i.hidden = !0), i.setAttribute(`role`, `menu`));
  let a = Math.ceil(rt.length / 2);
  (i.style.setProperty(`--rows`, a),
    i.setAttribute(`aria-label`, T(`Language`)),
    (i.innerHTML = `<div class="lm-head">${T(`Language`)}</div><div class="lm-grid">${rt
      .map(
        (
          e,
        ) => `<button type="button" class="lm-item${S(e.lang) ? `` : ` is-soon`}" role="menuitemradio" data-lang="${e.lang}" aria-checked="false" tabindex="-1">
      <span class="lm-code">${e.code}</span><span class="lm-tick">${n(`check`)}</span>
      <span class="lm-txt"><b lang="${e.lang}"${e.rtl ? ` dir="rtl"` : ``}>${e.name}</b><small>${it(e)}${S(e.lang) ? `` : ` · ${T(`soon`)}`}</small></span>
    </button>`,
      )
      .join(``)}</div>`),
    document.body.appendChild(i),
    e.setAttribute(`aria-haspopup`, `menu`),
    e.setAttribute(`aria-controls`, i.id),
    e.setAttribute(`aria-expanded`, `false`));
  let o = [...i.querySelectorAll(`.lm-item`)],
    s = () => !i.hidden;
  function c() {
    let t = e.getBoundingClientRect(),
      n = i.offsetWidth,
      r = Math.max(12, Math.min(window.innerWidth - n - 12, t.right - n));
    ((i.style.left = `${r}px`),
      (i.style.top = `${t.bottom + 8}px`),
      (i.style.maxHeight = `${window.innerHeight - t.bottom - 20}px`));
  }
  function l() {
    let e = t();
    o.forEach((t) => t.setAttribute(`aria-checked`, String(t.dataset.lang === e)));
  }
  function u() {
    s() ||
      (l(),
      (i.hidden = !1),
      c(),
      e.setAttribute(`aria-expanded`, `true`),
      requestAnimationFrame(() => i.classList.add(`is-open`)),
      (o.find((e) => e.getAttribute(`aria-checked`) === `true`) || o[0]).focus({ preventScroll: !0 }));
  }
  function d({ restore: t = !0 } = {}) {
    s() &&
      (i.classList.remove(`is-open`),
      (i.hidden = !0),
      e.setAttribute(`aria-expanded`, `false`),
      t && e.focus({ preventScroll: !0 }));
  }
  function f(e) {
    let t = rt.find((t) => t.lang === e.dataset.lang);
    (d(), r(t), l());
  }
  return (
    e.addEventListener(`click`, () => (s() ? d() : u())),
    i.addEventListener(`click`, (e) => {
      let t = e.target.closest(`.lm-item`);
      t && f(t);
    }),
    i.addEventListener(`keydown`, (e) => {
      e.stopPropagation();
      let t = o.indexOf(document.activeElement),
        n = null;
      if (e.key === `ArrowDown`) n = t + 1;
      else if (e.key === `ArrowUp`) n = t - 1;
      else if (e.key === `ArrowRight`) n = t + a;
      else if (e.key === `ArrowLeft`) n = t - a;
      else if (e.key === `Home`) n = 0;
      else if (e.key === `End`) n = o.length - 1;
      else if (e.key === `Escape`) d();
      else if (e.key === `Tab`) d({ restore: !1 });
      else return;
      (e.key !== `Tab` && e.preventDefault(), n != null && o[n] && o[n].focus());
    }),
    document.addEventListener(`pointerdown`, (t) => {
      s() && !i.contains(t.target) && !e.contains(t.target) && d({ restore: !1 });
    }),
    window.addEventListener(`resize`, () => s() && c()),
    { open: u, close: d, isOpen: s }
  );
}

var ot = {
  schema: {
    customers: {
      tone: `a`,
      columns: [
        { name: `id`, w: 40 },
        { name: `name`, w: 64 },
        { name: `city`, w: 64 },
      ],
    },
    orders: {
      tone: `b`,
      columns: [
        { name: `id`, w: 46 },
        { name: `customer_id`, w: 98 },
        { name: `item`, w: 60 },
        { name: `total`, w: 52 },
      ],
    },
  },
  db: {
    customers: {
      rows: [
        { id: 1, name: `Ava`, city: `Paris` },
        { id: 2, name: `Ben`, city: `Oslo` },
        { id: 3, name: `Cleo`, city: `Lima` },
        { id: 4, name: `Dan`, city: `Rome` },
      ],
    },
    orders: {
      rows: [
        { id: 101, customer_id: 1, item: `Lamp`, total: 40 },
        { id: 102, customer_id: 3, item: `Desk`, total: 120 },
        { id: 103, customer_id: 1, item: `Chair`, total: 75 },
        { id: 104, customer_id: null, item: `Mug`, total: 12 },
        { id: 105, customer_id: 2, item: `Rug`, total: 60 },
      ],
    },
  },
  fk: { from: `orders.customer_id`, to: `customers.id` },
};

var st = {
  schema: {
    products: {
      tone: `a`,
      columns: [
        { name: `id`, w: 38 },
        { name: `name`, w: 62 },
        { name: `category`, w: 84 },
        { name: `price`, w: 52 },
        { name: `rating`, w: 56 },
      ],
    },
  },
  db: {
    products: {
      rows: [
        { id: 1, name: `Lamp`, category: `Lighting`, price: 40, rating: 4.6 },
        { id: 2, name: `Desk`, category: `Furniture`, price: 120, rating: 4.8 },
        { id: 3, name: `Chair`, category: `Furniture`, price: 75, rating: 4.1 },
        { id: 4, name: `Mug`, category: `Kitchen`, price: 12, rating: 4.9 },
        { id: 5, name: `Rug`, category: `Decor`, price: 60, rating: 3.9 },
        { id: 6, name: `Shelf`, category: `Furniture`, price: 90, rating: 4.3 },
      ],
    },
  },
};

var ct = {
  schema: {
    cart_items: {
      tone: `a`,
      columns: [
        { name: `id`, w: 38 },
        { name: `product`, w: 72 },
        { name: `qty`, w: 44 },
        { name: `price`, w: 52 },
      ],
    },
  },
  db: {
    cart_items: {
      rows: [
        { id: 1, product: `Lamp`, qty: 1, price: 40 },
        { id: 2, product: `Desk`, qty: 1, price: 120 },
        { id: 3, product: `Chair`, qty: 2, price: 75 },
      ],
    },
  },
};

var lt = { Lighting: `lamp`, Furniture: `armchair`, Kitchen: `coffee`, Decor: `sofa` };

var L = (e) => (e ? e[0].toUpperCase() : `?`);

var ut = {
  schema: {
    cart_items: {
      tone: `a`,
      columns: [
        { name: `id`, w: 38 },
        { name: `product`, w: 72 },
        { name: `qty`, w: 44 },
        { name: `price`, w: 52 },
      ],
    },
  },
  db: {
    cart_items: {
      rows: [
        { id: 1, product: `Lamp`, qty: 1, price: 40 },
        { id: 2, product: `Desk`, qty: 1, price: 125 },
        { id: 3, product: `Chair`, qty: 2, price: 75 },
        { id: 4, product: `Mug`, qty: 3, price: 12 },
      ],
    },
  },
};

var dt = {
  Lamp: `lamp`,
  Desk: `package`,
  Chair: `armchair`,
  Mug: `coffee`,
  Rug: `sofa`,
  Shelf: `package`,
  Vase: `sofa`,
};

var ft = {
  schema: {
    customers: {
      tone: `a`,
      columns: [
        { name: `id`, w: 38 },
        { name: `name`, w: 62 },
        { name: `city`, w: 62 },
        { name: `points`, w: 62 },
      ],
    },
  },
  db: {
    customers: {
      rows: [
        { id: 1, name: `Ava`, city: `Paris`, points: 120 },
        { id: 2, name: `Ben`, city: `Oslo`, points: null },
        { id: 3, name: `Cleo`, city: `Lima`, points: 0 },
        { id: 4, name: `Dan`, city: `Rome`, points: null },
        { id: 5, name: `Eve`, city: `Kyiv`, points: 50 },
      ],
    },
  },
};

var R = (e, t) => `${e} row${e === 1 ? `` : `s`} → ${e} ${e === 1 ? t.replace(/s$/, ``) : t}`;

var pt = {
  schema: {
    sizes: {
      tone: `a`,
      columns: [
        { name: `id`, w: 38 },
        { name: `size`, w: 52 },
      ],
    },
    colours: {
      tone: `b`,
      columns: [
        { name: `id`, w: 38 },
        { name: `colour`, w: 70 },
      ],
    },
  },
  db: {
    sizes: {
      rows: [
        { id: 1, size: `S` },
        { id: 2, size: `M` },
        { id: 3, size: `L` },
      ],
    },
    colours: {
      rows: [
        { id: 1, colour: `Red` },
        { id: 2, colour: `Blue` },
        { id: 3, colour: `Green` },
        { id: 4, colour: `Black` },
      ],
    },
  },
};

var mt = { Red: `#e5544b`, Blue: `#4c8ef5`, Green: `#3fae6e`, Black: `#2a2825` };

var ht = {
  schema: {
    employees: {
      tone: `a`,
      columns: [
        { name: `id`, w: 38 },
        { name: `name`, w: 60 },
        { name: `role`, w: 92 },
        { name: `manager_id`, w: 96 },
      ],
    },
  },
  db: {
    employees: {
      rows: [
        { id: 1, name: `Maya`, role: `CEO`, manager_id: null },
        { id: 2, name: `Noah`, role: `Eng lead`, manager_id: 1 },
        { id: 3, name: `Olga`, role: `Design lead`, manager_id: 1 },
        { id: 4, name: `Pete`, role: `Engineer`, manager_id: 2 },
        { id: 5, name: `Quinn`, role: `Engineer`, manager_id: 2 },
        { id: 6, name: `Rosa`, role: `Designer`, manager_id: 3 },
      ],
    },
  },
  fk: { from: `employees.manager_id`, to: `employees.id` },
};

var gt = [
  { id: 101, customer_id: 1, total: 40, placed_at: `2026-03-02 10:15` },
  { id: 102, customer_id: 3, total: 120, placed_at: `2026-03-02 16:40` },
  { id: 103, customer_id: 1, total: 75, placed_at: `2026-03-03 09:05` },
  { id: 104, customer_id: 3, total: 45, placed_at: `2026-03-04 04:30` },
  { id: 105, customer_id: 2, total: 60, placed_at: `2026-03-04 13:20` },
  { id: 106, customer_id: 2, total: 35, placed_at: `2026-04-01 11:00` },
  { id: 107, customer_id: 1, total: 90, placed_at: `2026-04-02 18:45` },
  { id: 108, customer_id: 3, total: 25, placed_at: `2026-04-03 08:10` },
];

var _t = [
  { id: 1, name: `Ava`, city: `Paris` },
  { id: 2, name: `Ben`, city: `Oslo` },
  { id: 3, name: `Cleo`, city: `Lima` },
  { id: 4, name: `Dan`, city: `Rome` },
];

var vt = [
  { name: `id`, w: 46 },
  { name: `customer_id`, w: 98 },
  { name: `total`, w: 52 },
];

var yt = { name: `placed_at`, w: 130 };

var z = (e = !1) => ({
  schema: {
    customers: {
      tone: `a`,
      columns: [
        { name: `id`, w: 40 },
        { name: `name`, w: 64 },
      ],
    },
    orders: { tone: `b`, columns: e ? [...vt, yt] : vt },
  },
  db: { customers: { rows: _t }, orders: { rows: gt } },
  fk: { from: `orders.customer_id`, to: `customers.id` },
});

var bt = (e) => ({ schema: { orders: { tone: `b`, columns: e } }, db: { orders: { rows: gt } } });

function xt(e, t) {
  let [n, r] = e.split(` `),
    [i, a, o] = n.split(`-`).map(Number),
    [s, c] = r.split(`:`).map(Number),
    l = new Date(Date.UTC(i, a - 1, o, s + t, c)),
    u = (e) => String(e).padStart(2, `0`);
  return `${l.getUTCFullYear()}-${u(l.getUTCMonth() + 1)}-${u(l.getUTCDate())} ${u(l.getUTCHours())}:${u(l.getUTCMinutes())}`;
}

var St = [`Jan`, `Feb`, `Mar`, `Apr`, `May`, `Jun`, `Jul`, `Aug`, `Sep`, `Oct`, `Nov`, `Dec`];

var Ct = (e, t = !1) => (t ? St[e.slice(5, 7) - 1] : `${St[e.slice(5, 7) - 1]} ${+e.slice(8, 10)}`);

var wt = {
  schema: {
    orders: {
      tone: `b`,
      columns: [
        { name: `id`, w: 46 },
        { name: `customer_id`, w: 98 },
        { name: `total`, w: 52 },
      ],
    },
    customers: {
      tone: `a`,
      columns: [
        { name: `id`, w: 40 },
        { name: `name`, w: 64 },
      ],
    },
    payments: {
      tone: `c`,
      columns: [
        { name: `id`, w: 46 },
        { name: `customer_id`, w: 98 },
        { name: `amount`, w: 66 },
      ],
    },
  },
  db: {
    customers: {
      rows: [
        { id: 1, name: `Ava` },
        { id: 2, name: `Ben` },
        { id: 3, name: `Cleo` },
      ],
    },
    orders: {
      rows: [
        { id: 101, customer_id: 1, total: 40 },
        { id: 102, customer_id: 1, total: 75 },
        { id: 103, customer_id: 2, total: 60 },
        { id: 104, customer_id: 3, total: 120 },
      ],
    },
    payments: {
      rows: [
        { id: 201, customer_id: 1, amount: 40 },
        { id: 202, customer_id: 1, amount: 50 },
        { id: 203, customer_id: 1, amount: 25 },
        { id: 204, customer_id: 2, amount: 60 },
        { id: 205, customer_id: 3, amount: 60 },
        { id: 206, customer_id: 3, amount: 60 },
      ],
    },
  },
};

var Tt = {
  schema: {
    reviews: {
      tone: `a`,
      columns: [
        { name: `id`, w: 38 },
        { name: `author`, w: 70 },
        { name: `stars`, w: 58 },
      ],
    },
  },
  db: {
    reviews: {
      rows: [
        { id: 1, author: `Ava`, stars: 5 },
        { id: 2, author: `Ben`, stars: 4 },
        { id: 3, author: `Cleo`, stars: null },
        { id: 4, author: `Dan`, stars: 5 },
        { id: 5, author: `Eve`, stars: null },
        { id: 6, author: `Finn`, stars: 4 },
      ],
    },
  },
};

var Et = {
  schema: {
    sales: {
      tone: `a`,
      columns: [
        { name: `id`, w: 38 },
        { name: `product`, w: 66 },
        { name: `month`, w: 58 },
        { name: `units`, w: 54 },
      ],
    },
  },
  db: {
    sales: {
      rows: [
        { id: 1, product: `Lamp`, month: `Jan`, units: 30 },
        { id: 2, product: `Lamp`, month: `Feb`, units: 45 },
        { id: 3, product: `Lamp`, month: `Mar`, units: 40 },
        { id: 4, product: `Mug`, month: `Jan`, units: 12 },
        { id: 5, product: `Mug`, month: `Feb`, units: 20 },
        { id: 6, product: `Mug`, month: `Mar`, units: 18 },
        { id: 7, product: `Rug`, month: `Jan`, units: 8 },
        { id: 8, product: `Rug`, month: `Mar`, units: 15 },
      ],
    },
  },
};

var Dt = {
  schema: {
    products: {
      tone: `a`,
      columns: [
        { name: `id`, w: 38 },
        { name: `name`, w: 62 },
        { name: `price`, w: 52 },
        { name: `cost`, w: 48 },
        { name: `active`, w: 62 },
      ],
    },
  },
  db: {
    products: {
      rows: [
        { id: 1, name: `Lamp`, price: 40, cost: 18, active: !0 },
        { id: 2, name: `Desk`, price: 120, cost: 70, active: !0 },
        { id: 3, name: `Chair`, price: 75, cost: 40, active: !1 },
        { id: 4, name: `Mug`, price: 12, cost: 4, active: !0 },
        { id: 5, name: `Rug`, price: 60, cost: 31, active: !0 },
        { id: 6, name: `Shelf`, price: 90, cost: 52, active: !1 },
      ],
    },
  },
};

var Ot = {
  schema: {
    customers: {
      tone: `a`,
      columns: [
        { name: `id`, w: 38 },
        { name: `name`, w: 86 },
        { name: `email`, w: 120 },
      ],
    },
    suppliers: {
      tone: `b`,
      columns: [
        { name: `id`, w: 38 },
        { name: `company`, w: 86 },
        { name: `email`, w: 120 },
      ],
    },
  },
  db: {
    customers: {
      rows: [
        { id: 1, name: `Ava`, email: `ava@mail.com` },
        { id: 2, name: `Ben`, email: `ben@mail.com` },
        { id: 3, name: `Cleo`, email: `cleo@mail.com` },
      ],
    },
    suppliers: {
      rows: [
        { id: 1, company: `Lumen`, email: `hi@lumen.co` },
        { id: 2, company: `Ava Studio`, email: `ava@mail.com` },
        { id: 3, company: `Oak & Co`, email: `oak@oak.co` },
      ],
    },
  },
};

var kt = {
  schema: {
    wishlist: {
      tone: `a`,
      columns: [
        { name: `id`, w: 38 },
        { name: `product`, w: 76 },
      ],
    },
    purchases: {
      tone: `b`,
      columns: [
        { name: `id`, w: 38 },
        { name: `product`, w: 76 },
      ],
    },
  },
  db: {
    wishlist: {
      rows: [
        { id: 1, product: `Lamp` },
        { id: 2, product: `Rug` },
        { id: 3, product: `Vase` },
        { id: 4, product: `Mug` },
      ],
    },
    purchases: {
      rows: [
        { id: 1, product: `Lamp` },
        { id: 2, product: `Chair` },
        { id: 3, product: `Mug` },
      ],
    },
  },
};

var At = {
  schema: {
    players: {
      tone: `a`,
      columns: [
        { name: `id`, w: 38 },
        { name: `player`, w: 62 },
        { name: `score`, w: 56 },
        { name: `time`, w: 50 },
      ],
    },
  },
  db: {
    players: {
      rows: [
        { id: 1, player: `Kai`, score: 980, time: `2:41` },
        { id: 2, player: `Lia`, score: 950, time: `3:12` },
        { id: 3, player: `Max`, score: 950, time: `2:58` },
        { id: 4, player: `Noa`, score: 920, time: `3:05` },
        { id: 5, player: `Oli`, score: 900, time: `3:30` },
        { id: 6, player: `Pia`, score: 900, time: `3:21` },
        { id: 7, player: `Rex`, score: 870, time: `2:50` },
      ],
    },
  },
};

var jt = {
  schema: {
    products: {
      tone: `a`,
      columns: [
        { name: `id`, w: 38 },
        { name: `name`, w: 74 },
        { name: `category`, w: 84 },
        { name: `sold`, w: 48 },
      ],
    },
  },
  db: {
    products: {
      rows: [
        { id: 1, name: `Lamp`, category: `Lighting`, sold: 120 },
        { id: 2, name: `Chair`, category: `Furniture`, sold: 65 },
        { id: 3, name: `Mug`, category: `Kitchen`, sold: 210 },
        { id: 4, name: `Desk`, category: `Furniture`, sold: 40 },
        { id: 5, name: `Sconce`, category: `Lighting`, sold: 95 },
        { id: 6, name: `Bowl`, category: `Kitchen`, sold: 150 },
        { id: 7, name: `Stool`, category: `Furniture`, sold: 40 },
        { id: 8, name: `Pendant`, category: `Lighting`, sold: 60 },
        { id: 9, name: `Kettle`, category: `Kitchen`, sold: 90 },
        { id: 10, name: `Shelf`, category: `Furniture`, sold: 30 },
      ],
    },
  },
};

var Mt = {
  Lamp: `lamp`,
  Sconce: `lamp`,
  Pendant: `lamp`,
  Chair: `armchair`,
  Desk: `package`,
  Stool: `armchair`,
  Shelf: `package`,
  Mug: `coffee`,
  Bowl: `coffee`,
  Kettle: `coffee`,
};

var Nt = [
  { id: 1, month: `Jan`, quarter: `Q1`, revenue: 120 },
  { id: 2, month: `Feb`, quarter: `Q1`, revenue: 90 },
  { id: 3, month: `Mar`, quarter: `Q1`, revenue: 150 },
  { id: 4, month: `Apr`, quarter: `Q2`, revenue: 110 },
  { id: 5, month: `May`, quarter: `Q2`, revenue: 170 },
  { id: 6, month: `Jun`, quarter: `Q2`, revenue: 140 },
];

var Pt = (e = !1) => ({
  schema: {
    revenue: {
      tone: `a`,
      columns: [
        { name: `id`, w: 38 },
        { name: `month`, w: 54 },
        ...(e ? [] : [{ name: `quarter`, w: 66 }]),
        { name: `revenue`, w: 70 },
      ],
    },
  },
  db: {
    revenue: {
      rows: Nt.filter((t) => !e || t.id !== 4).map(({ quarter: t, ...n }) => (e ? n : { ...n, quarter: t })),
    },
  },
});

var Ft = {
  schema: {
    users: {
      tone: `a`,
      columns: [
        { name: `id`, w: 58, tags: [`PK`] },
        { name: `email`, w: 150, tags: [`UNIQUE`] },
        { name: `name`, w: 116, tags: [`NOT NULL`] },
        { name: `age`, w: 92, tags: [`CHECK`] },
      ],
    },
  },
  db: {
    users: {
      rows: [
        { id: 1, email: `ava@mail.com`, name: `Ava`, age: 34 },
        { id: 2, email: `ben@mail.com`, name: `Ben`, age: 27 },
        { id: 3, email: `cleo@mail.com`, name: `Cleo`, age: 41 },
      ],
    },
  },
};

var It = {
  schema: {
    accounts: {
      tone: `a`,
      columns: [
        { name: `id`, w: 38 },
        { name: `owner`, w: 64 },
        { name: `balance`, w: 120 },
      ],
    },
  },
  db: {
    accounts: {
      rows: [
        { id: 1, owner: `Ava`, balance: 500 },
        { id: 2, owner: `Ben`, balance: 200 },
      ],
    },
  },
};

var Lt = {
  from: `orders`,
  join: { type: `inner`, table: `customers`, on: [`orders.customer_id`, `customers.id`] },
  select: [`customers.name`, `customers.city`, `orders.item`, `orders.total`],
};

var Rt = `SELECT customers.name, customers.city,
       orders.item, orders.total
FROM orders
INNER JOIN customers
  ON orders.customer_id = customers.id;`;

var zt = `CREATE TABLE customers (
  id    INT PRIMARY KEY,
  name  TEXT,
  city  TEXT
);

CREATE TABLE orders (
  id          INT PRIMARY KEY,
  customer_id INT REFERENCES customers(id),
  item        TEXT,
  total       INT
);`;

var Bt = {
  id: `inner-join`,
  title: `INNER JOIN`,
  ...ot,
  tables: [`customers`, `orders`],
  app: ({ rows: e, ready: t }) => ({
    url: `shop.app/admin/orders`,
    title: `Recent orders`,
    subtitle: t ? `${e.length} orders with a customer` : `Needs: item, total, name, city`,
    chips: [{ text: `All orders`, on: !0 }, { text: `This week` }],
    ready: t,
    items: e.map((e) => ({
      key: e.key,
      avatar: L(e.get(`customers.name`)),
      tone: `a`,
      title: e.get(`orders.item`),
      sub: `${e.get(`customers.name`)} · ${e.get(`customers.city`)}`,
      meta: `$${e.get(`orders.total`)}`,
    })),
    footer: t ? `<span>Revenue</span><b>$${e.reduce((e, t) => e + t.get(`orders.total`), 0)}</b>` : ``,
    status: t ? R(e.length, `cards`) : `waiting for a query`,
  }),
  steps: [
    {
      title: `Two tables, one page`,
      tag: `CONCEPT`,
      query: null,
      sql: zt,
      hl: [9],
      show: { links: [`fk`] },
      focus: { cols: [`orders.customer_id`, `customers.id`] },
      body: `<p>The <b>Recent orders</b> page needs what was bought and for how much, from <code>orders</code>, and who bought it and from where, from <code>customers</code>. The arrows are the foreign keys from the last lesson.</p>
             <p>Ava has two orders, Cleo and Ben one each, Dan none, and order 104 came from a guest checkout, so it points at nobody. The page is waiting for a query that puts the two halves back together.</p>`,
      callouts: [{ at: `ui`, text: `needs columns from both tables`, dy: -64, tone: `ink` }],
    },
    {
      title: `Join on the key`,
      tag: `QUERY`,
      query: Lt,
      sql: Rt,
      hl: [3, 4, 5],
      show: { result: !1, ui: !1, links: [`match`] },
      focus: { cols: [`orders.customer_id`, `customers.id`] },
      body: `<p><code>INNER JOIN</code> pairs each order with the customer whose <code>id</code> matches its <code>customer_id</code>. Every line in the diagram is one of those pairs. Ava has two orders, so she is paired twice.</p>
             <p>Rows that find a partner rise up; rows that don’t stay flat. The pairs have been found, but they haven’t become result rows yet, so the page is still waiting.</p>`,
    },
    {
      title: `Each pair becomes a row`,
      tag: `RESULT`,
      hl: [1, 2],
      show: { result: !0, ui: !0 },
      focus: { cols: [] },
      body: `<p>Each pair is glued into one result row, with the customer’s columns on the left and the order’s on the right.</p>
             <p>The orders page knows nothing about tables or keys. It receives four rows and draws four cards, each with an item, a total, a name and a city. Hover any card, result row or table row to see which pieces it was built from.</p>`,
    },
    {
      title: `No partner, no row`,
      tag: `WATCH OUT`,
      hl: [4],
      focus: { rows: [`customers:4`, `orders:104`] },
      body: `<p>Two rows never reach the page. Dan has signed up but never ordered, so no order points at him. The guest order points at nobody, so there’s no customer to pair it with.</p>
             <p><code>INNER JOIN</code> keeps only complete pairs, and drops both without a word. That suits this page, since every card needs a name, but it’s a quiet way for data to go missing. The next lesson shows how to keep them.</p>`,
      callouts: [
        { at: `customers:4`, text: `no orders → dropped`, side: `l`, dx: -70, dy: 6, tone: `warn` },
        { at: `orders:104`, text: `no customer → dropped`, side: `r`, dx: 76, dy: -6, tone: `warn` },
      ],
    },
    {
      title: `New data, new card`,
      tag: `DB CHANGE`,
      apply: (e) => (e.orders.rows.push({ id: 106, customer_id: 4, item: `Vase`, total: 35 }), `1 row inserted`),
      sql: `INSERT INTO orders
VALUES (106, 4, 'Vase', 35);

-- the page runs its query again:
${Rt}`,
      hl: [1, 2],
      show: { links: [`match`, `feed`] },
      focus: { rows: [] },
      body: `<p>Dan finally buys a vase. The shop inserts one row into <code>orders</code> carrying his <code>id</code>, and nothing else changes.</p>
             <p>The next time the page runs its query, the join finds Dan a partner, the result grows by one row, and a new card appears with the revenue updated. Nobody told the page about Dan. It’s a picture of the query result, and the result follows the data.</p>`,
      callouts: [{ at: `orders:106`, text: `1 row inserted`, side: `r`, dx: 70, dy: -8, tone: `ok` }],
    },
  ],
};

var Vt = {
  from: `orders`,
  join: { type: `inner`, table: `customers`, on: [`orders.customer_id`, `customers.id`] },
  select: [`orders.id`, `orders.item`, `orders.total`, `customers.name`],
};

var Ht = `SELECT orders.id, orders.item, orders.total,
       customers.name
FROM orders
JOIN customers
  ON customers.id = orders.customer_id;`;

var Ut = {
  id: `keys`,
  title: `Keys & relationships`,
  ...ot,
  tables: [`customers`, `orders`],
  cells: !0,
  copy: !0,
  app: ({ rows: e, ready: t }) => ({
    url: `shop.app/admin/orders`,
    title: `Recent orders`,
    subtitle: t ? `${e.length} orders` : ``,
    chips: [{ text: `All orders`, on: !0 }],
    ready: t,
    items: e.map((e) => {
      let t = e.get(`customers.name`),
        n = e.get(`orders.customer_id`);
      return {
        key: e.key,
        avatar: t ? L(t) : `#`,
        tone: t ? `a` : `null`,
        title: e.get(`orders.item`),
        sub: t || (n == null ? `Guest checkout` : `Customer #${n}`),
        meta: `$${e.get(`orders.total`)}`,
      };
    }),
    status: t ? R(e.length, `cards`) : ``,
  }),
  steps: [
    {
      title: `“Customer #3” isn’t a name`,
      tag: `PROBLEM`,
      query: { from: `orders` },
      sql: `SELECT *
FROM orders;`,
      hl: [1],
      body: `<p>The admin’s <b>Recent orders</b> page reads the <code>orders</code> table and shows each order’s item and total. For the buyer, all it has is a number: “Customer #3”.</p>
             <p>The names are in another table, <code>customers</code>. To show them, the page needs to know how a row in one table points at a row in the other. That’s what keys are for.</p>`,
    },
    {
      title: `A primary key names one row`,
      tag: `CONCEPT`,
      sql: `CREATE TABLE customers (
  id   INT PRIMARY KEY,
  name TEXT,
  city TEXT
);`,
      hl: [2],
      lanes: [`customers.id`],
      body: `<p><code>customers.id</code> is the table’s <b>primary key</b>. The database guarantees every row has one and no two rows share it, so an id always names exactly one customer.</p>
             <p>Names can repeat and cities change, but id 3 will always mean Cleo. That makes it the safe thing for other tables to point at.</p>`,
      callouts: [{ at: `lane:customers.id`, text: `every id appears once`, side: `t`, dy: -36, tone: `ink` }],
    },
    {
      title: `A foreign key points at it`,
      tag: `CONCEPT`,
      sql: `CREATE TABLE orders (
  id          INT PRIMARY KEY,
  customer_id INT REFERENCES customers(id),
  item        TEXT,
  total       INT
);`,
      hl: [3],
      lanes: [`orders.customer_id`],
      show: { links: [`fk`] },
      body: `<p>Each order stores a <code>customer_id</code>, and <code>REFERENCES customers(id)</code> declares it a <b>foreign key</b>: a value that should match some customer’s primary key. Follow the arrows from each order to its customer.</p>
             <p>Two arrows land on Ava, because one customer can have many orders, and each order has just one customer. That shape, one-to-many, is the most common relationship there is.</p>`,
      callouts: [{ at: `orders:104`, text: `NULL: a guest, no customer`, side: `r`, dx: 96, dy: 0, tone: `warn` }],
    },
    {
      title: `Follow the key to the name`,
      tag: `QUERY`,
      query: Vt,
      sql: Ht,
      hl: [4, 5],
      lanes: null,
      body: `<p>Now the page can ask for each order together with the name its key points to. For every order, the database follows <code>customer_id</code> to the matching customer and brings the name back, so each name travels across into its order’s row.</p>
             <p>“Customer #3” becomes Cleo. This is a <b>join</b>, and the next lesson takes it apart. Notice the guest order didn’t make it: its key points at nobody.</p>`,
      callouts: [{ at: `orders:104`, text: `nothing to follow`, side: `r`, dx: 84, dy: 0, tone: `warn` }],
    },
    {
      title: `A key that points nowhere`,
      tag: `WATCH OUT`,
      apply: (e) => {
        e.orders.rows.push({ id: 106, customer_id: 9, item: `Vase`, total: 35 });
      },
      sql: `-- if customer_id weren't declared a foreign key:
INSERT INTO orders VALUES (106, 9, 'Vase', 35);

${Ht}`,
      hl: [2],
      badges: { "orders:106": { text: `?`, tone: `warn` } },
      body: `<p>Suppose <code>customer_id</code> had no <code>REFERENCES</code>. Then an order for customer 9, who doesn’t exist, goes straight in. Its arrow has nothing to land on, and the order silently drops off the page.</p>
             <p>With the foreign key declared, the database refuses that insert instead, so this can’t happen. You’ll see that refusal in the Changing Data chapter.</p>`,
      callouts: [{ at: `orders:106`, text: `customer 9 doesn’t exist`, side: `r`, dx: 96, dy: 0, tone: `warn` }],
    },
  ],
};

var Wt = [`orders.customer_id`, `customers.id`];

var Gt = [`customers.name`, `orders.item`, `orders.total`];

var Kt = (e) => ({ from: `customers`, join: { type: e, table: `orders`, on: Wt }, select: Gt });

var qt = (e) => `SELECT customers.name,
       orders.item, orders.total
FROM customers
${e} orders
  ON orders.customer_id = customers.id;`;

var Jt = ({ rows: e, ready: t, opts: n }) => ({
  url: n.url || `shop.app/admin/customers`,
  title: n.title || `Customers`,
  subtitle: t ? `${e.length} rows` : ``,
  chips: [{ text: n.chip || `With orders`, on: !0 }],
  ready: t,
  items: e.map((e) => {
    let t = e.get(`customers.name`),
      n = e.get(`orders.item`);
    return {
      key: e.key,
      avatar: t ? L(t) : null,
      icon: t ? null : `ghost`,
      tone: t ? `a` : `null`,
      title: t || `Guest checkout`,
      sub: n ? `${n} · $${e.get(`orders.total`)}` : `No orders yet`,
      muted: !n || !t,
      badge: !n || !t ? { text: `NULL`, tone: `null` } : null,
    };
  }),
  empty: { title: `Nothing to show`, text: `` },
  status: t ? R(e.length, `cards`) : `waiting for a query`,
});

var Yt = {
  id: `left-join`,
  title: `LEFT JOIN`,
  ...ot,
  tables: [`customers`, `orders`],
  app: Jt,
  steps: [
    {
      title: `Someone is missing`,
      tag: `PROBLEM`,
      query: Kt(`inner`),
      sql: qt(`INNER JOIN`),
      hl: [4],
      show: { links: [`match`] },
      body: `<p>The <b>Customers</b> page should list everyone who has signed up, along with what they bought. It was built with the same <code>INNER JOIN</code> as the orders page, and that’s a bug.</p>
             <p>Dan has no orders, so there’s nothing to pair him with and he never reaches the result. A real customer is missing from the page, and nothing on screen says so.</p>`,
      callouts: [{ at: `customers:4`, text: `Dan is not on the page!`, side: `l`, dx: -70, dy: 6, tone: `warn` }],
    },
    {
      title: `LEFT JOIN keeps every left row`,
      tag: `QUERY`,
      query: Kt(`left`),
      sql: qt(`LEFT JOIN`),
      hl: [3, 4],
      body: `<p>One word fixes it. <code>LEFT JOIN</code> keeps every row of the left table, the one named after <code>FROM</code>, whether or not it finds a match.</p>
             <p>Customers with orders come out exactly as before. Dan comes out too, as a single row with nothing on the order side, and now every customer is on the page.</p>`,
      callouts: [{ at: `res:customers:4+orders:∅`, text: `kept anyway`, side: `l`, dx: -66, dy: 4, tone: `ok` }],
    },
    {
      title: `NULL fills the gap`,
      tag: `CONCEPT`,
      hl: [2],
      focus: { cols: [`orders.item`, `orders.total`] },
      body: `<p>Dan’s row still has order columns, but there’s nothing to put in them, so they hold <code>NULL</code>.</p>
             <p>The page checks for it and shows <b>No orders yet</b> instead of an item and a price. Whenever a page reads the result of an outer join, it has to be ready for those NULLs.</p>`,
      callouts: [
        {
          at: `res:customers:4+orders:∅`,
          seg: `orders`,
          text: `no match → NULL`,
          side: `r`,
          dx: 70,
          dy: 0,
          tone: `ink`,
        },
      ],
    },
    {
      title: `At least once, not exactly once`,
      tag: `WATCH OUT`,
      hl: [4],
      focus: { cols: [] },
      body: `<p><code>LEFT JOIN</code> promises every left row <i>at least</i> once. Ava has two orders, so she appears twice; Dan has none, so he appears once, padded with NULLs.</p>
             <p>If the page needs exactly one row per customer, a join alone won’t give it. <code>EXISTS</code>, at the end of this chapter, and <code>GROUP BY</code>, in the next, both can.</p>`,
      callouts: [
        { at: `res:customers:1+orders:101`, text: `Ava, once…`, side: `l`, dx: -70, dy: 0, tone: `ink` },
        { at: `res:customers:1+orders:103`, text: `…and again`, side: `l`, dx: -70, dy: 0, tone: `ink` },
      ],
    },
  ],
};

var Xt = [`orders.customer_id`, `customers.id`];

var Zt = [`customers.name`, `orders.item`, `orders.total`];

var Qt = (e, t, n = {}) => ({
  from: e,
  join: { type: t, table: e === `customers` ? `orders` : `customers`, on: Xt },
  select: Zt,
  ...n,
});

var $t = (e, t, n = ``) => `SELECT customers.name,
       orders.item, orders.total
FROM ${e}
${t} ${e === `customers` ? `orders` : `customers`}
  ON orders.customer_id = customers.id${n ? `\n${n}` : ``};`;

var en = {
  id: `right-full-join`,
  title: `RIGHT & FULL OUTER JOIN`,
  ...ot,
  tables: [`customers`, `orders`],
  app: Jt,
  steps: [
    {
      title: `RIGHT JOIN keeps every order`,
      tag: `QUERY`,
      query: Qt(`customers`, `right`),
      sql: $t(`customers`, `RIGHT JOIN`),
      hl: [4],
      show: { links: [`match`] },
      ui: { title: `Orders & buyers`, chip: `Every order`, url: `shop.app/admin/audit` },
      body: `<p>An audit page wants every order, with its buyer where there is one. <code>RIGHT JOIN</code> keeps every row of the right table, <code>orders</code>, matched or not.</p>
             <p>The guest checkout shows up with NULL on the customer side. Dan is gone again: the left table no longer gets the promise.</p>`,
      callouts: [
        {
          at: `res:customers:∅+orders:104`,
          seg: `orders`,
          text: `guest order kept`,
          side: `r`,
          dx: 76,
          dy: 0,
          tone: `ok`,
        },
      ],
    },
    {
      title: `A RIGHT JOIN is a LEFT JOIN, turned around`,
      tag: `CONCEPT`,
      query: Qt(`orders`, `left`),
      sql: $t(`orders`, `LEFT JOIN`),
      hl: [3, 4],
      tableOrder: [`orders`, `customers`],
      body: `<p>Swap the two tables and say <code>LEFT JOIN</code>: now <code>orders</code> is on the left, and it keeps every row. The tables trade places, and the result holds exactly the same five rows, just in another order, since nothing asked for one.</p>
             <p>That’s why you rarely see <code>RIGHT JOIN</code> in the wild. Most people put the table they want to keep first and use <code>LEFT JOIN</code>, because it reads in the same order as the sentence in their head.</p>`,
    },
    {
      title: `FULL OUTER JOIN keeps both sides`,
      tag: `QUERY`,
      query: Qt(`customers`, `full`),
      sql: $t(`customers`, `FULL OUTER JOIN`),
      hl: [4],
      tableOrder: [`customers`, `orders`],
      ui: { chip: `Everything` },
      body: `<p><code>FULL OUTER JOIN</code> keeps the unmatched rows from both tables at once. The pairs come out as before, Dan arrives with an empty order side, and the guest order arrives with an empty customer side.</p>
             <p>Six rows, six cards: nothing is lost on either side. It’s the join for comparing two lists and seeing everything at once.</p>`,
    },
    {
      title: `Only the leftovers`,
      tag: `PATTERN`,
      query: Qt(`customers`, `full`, { where: (e) => e.get(`customers.id`) == null || e.get(`orders.id`) == null }),
      sql: $t(
        `customers`,
        `FULL OUTER JOIN`,
        `WHERE customers.id IS NULL
   OR orders.id IS NULL`,
      ),
      hl: [6, 7],
      show: { links: [] },
      ui: { title: `Doesn’t line up`, chip: `Unmatched only` },
      body: `<p>An audit usually wants the opposite: only the things that don’t line up. Keep the full join, then keep only rows where one side came back NULL.</p>
             <p>What’s left is a customer with no orders and an order with no customer: exactly the two cases worth a second look.</p>`,
    },
  ],
};

var tn = { from: `sizes`, join: { type: `cross`, table: `colours` }, select: [`sizes.size`, `colours.colour`] };

var nn = `SELECT sizes.size, colours.colour
FROM sizes
CROSS JOIN colours;`;

var rn = {
  id: `cross-join`,
  title: `CROSS JOIN`,
  ...pt,
  tables: [`sizes`, `colours`],
  cells: !0,
  copy: !0,
  uiLayout: `chips`,
  resultW: 380,
  app: ({ rows: e, ready: t }) => ({
    url: `shop.app/products/tee`,
    title: `Pick a variant`,
    subtitle: t ? `${e.length} combinations` : `Every size in every colour`,
    chips: [],
    ready: t,
    items: e.map((e) => ({
      key: e.key,
      swatch: mt[e.get(`colours.colour`)],
      title: `${e.get(`sizes.size`)} · ${e.get(`colours.colour`)}`,
    })),
    status: t ? R(e.length, `chips`) : `waiting for a query`,
  }),
  steps: [
    {
      title: `Two short lists`,
      tag: `CONCEPT`,
      query: null,
      sql: `-- the product page needs every size
-- in every colour`,
      hl: [],
      body: `<p>A T-shirt comes in three sizes and four colours, kept in two small tables. The product page needs one chip per variant: every size in every colour.</p>
             <p>There’s no key linking the tables, and there shouldn’t be: no size belongs to a colour. What the page wants is every possible pair.</p>`,
    },
    {
      title: `CROSS JOIN pairs everything`,
      tag: `QUERY`,
      query: tn,
      sql: nn,
      hl: [3],
      show: { links: [`match`], grid: !0 },
      body: `<p><code>CROSS JOIN</code> pairs every row on the left with every row on the right, with no condition at all. Each size sends a line to every colour.</p>
             <p>The pairs land in a grid, one row per size and one column per colour: S with all four colours, then M, then L.</p>`,
    },
    {
      title: `Still just rows`,
      tag: `RESULT`,
      show: { links: [], grid: !1 },
      hl: [1],
      body: `<p>The grid is only a way to picture it. The result is a plain list of 12 rows, each a size and a colour, and the page turns each one into a variant chip.</p>
             <p>The row count is always the two counts multiplied: 3 sizes × 4 colours = 12.</p>`,
    },
    {
      title: `It grows fast`,
      tag: `WATCH OUT`,
      apply: (e) => {
        e.sizes.rows.push({ id: 4, size: `XL` });
      },
      sql: `INSERT INTO sizes VALUES (4, 'XL');

${nn}`,
      hl: [1],
      body: `<p>Add one size and four more rows appear: 4 × 4 = 16. Two tables of a thousand rows each would give a million.</p>
             <p>That’s why an accidental cross join is dangerous. Leave out a join’s <code>ON</code> condition, or list two tables in <code>FROM</code> with no condition linking them, and you get every pair without asking for it.</p>`,
      callouts: [{ at: `table:sizes`, text: `4 × 4 = 16 rows`, side: `tr`, dx: 30, dy: -34, tone: `warn` }],
    },
  ],
};

var an = (e, t = {}) => ({
  from: `employees`,
  join: { type: e, table: `employees`, as: `boss`, on: [`employees.manager_id`, `boss.id`] },
  select: [`employees.name`, { ref: `boss.name`, as: `manager` }],
  ...t,
});

var on = (e, t = ``) => `SELECT employees.name,
       boss.name AS manager
FROM employees
${e} employees AS boss
  ON employees.manager_id = boss.id${t ? `\n${t}` : ``};`;

var sn = {
  id: `self-join`,
  title: `Self join`,
  ...ht,
  tables: [`employees`],
  cells: !0,
  copy: !0,
  app: ({ rows: e, ready: t, opts: n }) => ({
    url: `company.app/people` + (n.qs || ``),
    title: n.title || `People`,
    subtitle: t ? `${e.length} ${e.length === 1 ? `person` : `people`}` : ``,
    chips: [{ text: n.chip || `Everyone`, on: !0 }],
    ready: t,
    items: e.map((e) => {
      let t = e.get(`manager`),
        n = e.get(`employees.manager_id`),
        r = e.get(`employees.role`);
      return {
        key: e.key,
        avatar: L(e.get(`employees.name`)),
        tone: `a`,
        title: e.get(`employees.name`),
        sub: t
          ? `reports to ${t}`
          : n == null
            ? r
              ? `${r} · top of the org`
              : `top of the org`
            : `${r} · reports to #${n}`,
      };
    }),
    status: t ? R(e.length, `cards`) : ``,
  }),
  steps: [
    {
      title: `A key into the same table`,
      tag: `CONCEPT`,
      query: { from: `employees` },
      sql: `SELECT *
FROM employees;`,
      hl: [1],
      show: { links: [`fk`] },
      body: `<p>A company keeps everyone in one table, <code>employees</code>. Each person’s <code>manager_id</code> is the <code>id</code> of the person they report to, so the foreign key points back into the same table.</p>
             <p>Follow the arrows: Pete and Quinn report to Noah, Noah and Olga to Maya. Maya’s <code>manager_id</code> is NULL, because she’s the CEO. The directory on the right can only show numbers so far.</p>`,
    },
    {
      title: `Join the table to itself`,
      tag: `QUERY`,
      query: an(`inner`),
      sql: on(`JOIN`),
      hl: [4, 5],
      show: { links: [`match`] },
      body: `<p>To put a manager’s name next to each person, the query reads <code>employees</code> twice: once as the person, and once as their boss. <code>AS boss</code> gives the second copy its own name, so the two can be told apart.</p>
             <p>Now it’s an ordinary join between two tables that happen to hold the same rows. Each person’s <code>manager_id</code> finds its row in the copy, and that row’s name comes back as <code>manager</code>.</p>`,
      callouts: [{ at: `employees:1`, text: `no boss: dropped`, side: `l`, dx: -76, dy: 0, tone: `warn` }],
    },
    {
      title: `The CEO has no boss`,
      tag: `QUERY`,
      query: an(`left`),
      sql: on(`LEFT JOIN`),
      hl: [4],
      body: `<p>The inner join lost Maya, whose <code>manager_id</code> is NULL. A <code>LEFT JOIN</code> keeps her, with NULL as her manager.</p>
             <p>The directory shows her as the top of the org. Everything from the outer-join lessons applies here unchanged: a self join is just a join.</p>`,
    },
    {
      title: `Noah’s team`,
      tag: `PATTERN`,
      query: an(`inner`, { where: (e) => e.get(`boss.name`) === `Noah` }),
      sql: on(`JOIN`, `WHERE boss.name = 'Noah'`),
      hl: [6],
      ui: { title: `Noah’s team`, chip: `reports to Noah`, qs: `?manager=2` },
      body: `<p>Filtering on the boss side answers “who reports to Noah?”: <code>WHERE boss.name = 'Noah'</code> keeps the rows whose copy-side match is Noah.</p>
             <p>Pete and Quinn come back. The same table answers questions in both directions, depending on which copy you filter.</p>`,
    },
  ],
};

var cn = [`orders.customer_id`, `customers.id`];

var ln = [`customers.name`, `orders.item`, `orders.total`];

var un = (e) => e.get(`orders.total`) != null && e.get(`orders.total`) > 50;

var dn = (e) => ({
  kind: `slots`,
  stack: !0,
  title: `where the condition sits`,
  slots: [
    { id: `on`, text: `LEFT JOIN … ON customer_id = customers.id` },
    { id: `where`, text: `WHERE` },
  ],
  tokens: e,
});

var fn = (e) => ({ key: `cond`, text: `orders.total > 50`, slot: e, tone: `c` });

var pn = {
  id: `left-join-where`,
  title: `The WHERE that undoes a LEFT JOIN`,
  ...ot,
  tables: [`customers`, `orders`],
  app: (e) => ({ ...Jt(e), title: `Customers`, subtitle: e.ready ? `and their big orders` : `` }),
  steps: [
    {
      title: `Every customer, as before`,
      tag: `CONCEPT`,
      query: { from: `customers`, join: { type: `left`, table: `orders`, on: cn }, select: ln },
      sql: `SELECT customers.name, orders.item, orders.total
FROM customers
LEFT JOIN orders
  ON orders.customer_id = customers.id;`,
      hl: [3, 4],
      show: { links: [`match`] },
      ui: { chip: `Everyone` },
      aside: dn([]),
      body: `<p>The customers page lists everyone, with their orders. It uses a <code>LEFT JOIN</code>, so Dan, who has no orders, is on it.</p>
             <p>Now the page should show only <b>big</b> orders, over $50, but still list every customer. There are two places the new condition could go.</p>`,
    },
    {
      title: `Filter in WHERE`,
      tag: `WATCH OUT`,
      query: { from: `customers`, join: { type: `left`, table: `orders`, on: cn }, select: ln, where: un },
      sql: `SELECT customers.name, orders.item, orders.total
FROM customers
LEFT JOIN orders
  ON orders.customer_id = customers.id
WHERE orders.total > 50;`,
      hl: [5],
      ui: { chip: `Big orders` },
      aside: dn([fn(`where`)]),
      body: `<p>Putting it in <code>WHERE</code> runs it <i>after</i> the join. Dan’s row has NULL for <code>total</code>, NULL &gt; 50 is unknown, and the row is dropped. So is Ava’s $40 lamp.</p>
             <p>Dan is gone again. The <code>LEFT JOIN</code> kept him, and then the WHERE threw away exactly the rows it had kept: the query now behaves like an inner join.</p>`,
      callouts: [{ at: `customers:4`, text: `Dan is gone again`, side: `l`, dx: -76, dy: 0, tone: `warn` }],
    },
    {
      title: `Move it into ON`,
      tag: `QUERY`,
      query: { from: `customers`, join: { type: `left`, table: `orders`, on: cn, and: un }, select: ln },
      sql: `SELECT customers.name, orders.item, orders.total
FROM customers
LEFT JOIN orders
  ON orders.customer_id = customers.id
 AND orders.total > 50;`,
      hl: [5],
      aside: dn([fn(`on`)]),
      body: `<p>Moved into <code>ON</code>, the condition becomes part of the matching. Only orders over $50 count as a partner, so Ava’s lamp doesn’t pair with her any more.</p>
             <p>But a <code>LEFT JOIN</code> still keeps every customer, partner or not. Dan is back with NULLs, and Ava keeps just her chair. Every customer, with their big orders: what the page wanted.</p>`,
      callouts: [{ at: `customers:4`, text: `back, with NULLs`, side: `l`, dx: -72, dy: 0, tone: `ok` }],
    },
    {
      title: `Which filter goes where`,
      tag: `PATTERN`,
      query: {
        from: `customers`,
        join: { type: `left`, table: `orders`, on: cn, and: un },
        select: ln,
        where: (e) => e.get(`customers.city`) !== `Rome`,
      },
      sql: `SELECT customers.name, orders.item, orders.total
FROM customers
LEFT JOIN orders
  ON orders.customer_id = customers.id
 AND orders.total > 50
WHERE customers.city <> 'Rome';`,
      hl: [6],
      ui: { chip: `Not in Rome` },
      aside: dn([fn(`on`), { key: `city`, text: `customers.city <> 'Rome'`, slot: `where` }]),
      body: `<p>The rule of thumb: a condition on the <b>right</b> table of a LEFT JOIN goes in <code>ON</code>; a condition on the <b>left</b> table goes in <code>WHERE</code>.</p>
             <p>Filtering customers by city is a genuine choice about which customers to show, so it belongs in WHERE. Dan lives in Rome, so this time he’s meant to drop out.</p>`,
    },
  ],
};

var mn = [`orders.customer_id`, `customers.id`];

var hn = [`customers.name`, `customers.city`];

var gn = (e) => e.db.orders.rows.map((e) => e.customer_id);

var _n = (e) => ({
  kind: `slots`,
  stack: !0,
  title: `customers.id NOT IN (…)`,
  table: `orders`,
  col: `orders.customer_id`,
  token: (e) => (e.customer_id == null ? `NULL` : String(e.customer_id)),
  tone: (e) => (e.customer_id == null ? `warn` : null),
  assign: (t) => (e && t.customer_id == null ? null : `list`),
  slots: [{ id: `list`, text: e ? `customer_id … IS NOT NULL` : `SELECT customer_id FROM orders` }],
});

var vn = {
  id: `exists`,
  title: `EXISTS & NOT EXISTS`,
  ...ot,
  tables: [`customers`, `orders`],
  app: ({ rows: e, ready: t, opts: n }) => ({
    url: n.url || `shop.app/admin/customers?ordered=yes`,
    title: n.title || `Customers who ordered`,
    subtitle: t ? `${e.length} ${e.length === 1 ? `customer` : `customers`}` : ``,
    chips: [{ text: n.chip || `Has ordered`, on: !0, icon: `filter` }],
    ready: t,
    items: e.map((e) => ({
      key: e.key,
      avatar: L(e.get(`customers.name`)),
      tone: `a`,
      title: e.get(`customers.name`),
      sub: e.get(`customers.city`),
      badge: n.badge ? { text: n.badge, tone: `c` } : null,
    })),
    empty: { title: `Nobody to show`, text: `the list came back empty`, icon: `inbox` },
    status: t ? R(e.length, `cards`) : ``,
  }),
  steps: [
    {
      title: `The join way repeats people`,
      tag: `PROBLEM`,
      query: { from: `customers`, join: { type: `inner`, table: `orders`, on: mn }, select: hn },
      sql: `SELECT customers.name, customers.city
FROM customers
JOIN orders
  ON orders.customer_id = customers.id;`,
      hl: [3, 4],
      show: { links: [`match`] },
      body: `<p>Marketing wants a list of customers who have ordered at least once. Joining customers to orders finds them, but a join makes one row per <i>pair</i>.</p>
             <p>Ava has two orders, so she’s on the page twice. The question was about customers, yet the answer is shaped by orders.</p>`,
      callouts: [{ at: `res:customers:1+orders:103`, text: `Ava again`, side: `l`, dx: -70, dy: 0, tone: `warn` }],
    },
    {
      title: `EXISTS stops at the first match`,
      tag: `QUERY`,
      query: { from: `customers`, exists: { table: `orders`, on: mn }, select: hn },
      sql: `SELECT name, city
FROM customers
WHERE EXISTS (
  SELECT 1 FROM orders
  WHERE orders.customer_id = customers.id
);`,
      hl: [3, 4, 5, 6],
      show: { links: [] },
      body: `<p><code>EXISTS</code> asks a yes-or-no question per customer: is there at least one matching order? Each customer sends a probe into <code>orders</code>, and the probe stops at the first match.</p>
             <p>Ava is kept once, however many orders she has; her second order is never even looked at. Dan’s probe finds nothing, so he’s out.</p>`,
    },
    {
      title: `NOT EXISTS finds who has none`,
      tag: `PATTERN`,
      query: { from: `customers`, exists: { table: `orders`, on: mn, not: !0 }, select: hn },
      sql: `SELECT name, city
FROM customers
WHERE NOT EXISTS (
  SELECT 1 FROM orders
  WHERE orders.customer_id = customers.id
);`,
      hl: [3],
      ui: { title: `Win them back`, chip: `Never ordered`, badge: `Send coupon`, url: `shop.app/admin/win-back` },
      body: `<p>Flip it to <code>NOT EXISTS</code> and only the customers whose probe comes back empty are kept. That’s Dan.</p>
             <p>This is the cleanest way to ask “who has none?”, and it says exactly what it means. Marketing gets its <b>Win them back</b> list.</p>`,
    },
    {
      title: `NOT IN and the NULL trap`,
      tag: `WATCH OUT`,
      query: {
        from: `customers`,
        select: hn,
        where: (e) => {
          let t = gn(e);
          return !t.includes(e.get(`customers.id`)) && !t.includes(null);
        },
      },
      sql: `SELECT name, city
FROM customers
WHERE id NOT IN (
  SELECT customer_id FROM orders
);`,
      hl: [3, 4],
      badges: {
        "customers:1": { text: `✗`, tone: `warn` },
        "customers:2": { text: `✗`, tone: `warn` },
        "customers:3": { text: `✗`, tone: `warn` },
        "customers:4": { text: `?`, tone: `warn` },
      },
      aside: _n(!1),
      body: `<p>Someone writes the same list with <code>NOT IN</code> instead, and the page comes back empty. The list of ids includes a NULL, from the guest order.</p>
             <p>For Dan, “4 is not in (1, 3, 1, NULL, 2)” means 4 ≠ NULL, which is unknown, so the whole test is unknown and he’s dropped. One NULL in the list and nothing can ever pass.</p>`,
      callouts: [{ at: `customers:4`, text: `4 ≠ NULL is unknown`, side: `l`, dx: -80, dy: 0, tone: `warn` }],
    },
    {
      title: `Keep NULLs out of the list`,
      tag: `PATTERN`,
      query: {
        from: `customers`,
        select: hn,
        where: (e) =>
          !gn(e)
            .filter((e) => e != null)
            .includes(e.get(`customers.id`)),
      },
      sql: `SELECT name, city
FROM customers
WHERE id NOT IN (
  SELECT customer_id FROM orders
  WHERE customer_id IS NOT NULL
);`,
      hl: [5],
      badges: {
        "customers:1": { text: `✗`, tone: `warn` },
        "customers:2": { text: `✗`, tone: `warn` },
        "customers:3": { text: `✗`, tone: `warn` },
        "customers:4": { text: `✓`, tone: `ok` },
      },
      aside: _n(!0),
      body: `<p>Filtering the NULL out of the list brings Dan back: with no NULL left, “4 is not in (1, 3, 1, 2)” is simply true.</p>
             <p>It works, but you have to remember it every time. <code>NOT EXISTS</code> has no such trap, which is why it’s usually the better habit.</p>`,
    },
  ],
};

var yn = { as: `orders`, agg: `count`, of: `*`, w: 64 };

var bn = { as: `revenue`, agg: `sum`, of: `orders.total`, w: 72 };

var xn = [
  { as: `avg_order`, agg: `avg`, of: `orders.total`, w: 84, fmt: `dec2` },
  { as: `smallest`, agg: `min`, of: `orders.total`, w: 74 },
  { as: `largest`, agg: `max`, of: `orders.total`, w: 70 },
];

var Sn = [yn, bn, ...xn];

var Cn = {
  orders: { title: `Orders`, sub: `COUNT(*)` },
  revenue: { title: `Revenue`, sub: `SUM(total)`, fmt: { pre: `$` } },
  avg_order: { title: `Average order`, sub: `AVG(total)`, fmt: { pre: `$`, dec: 2 } },
  smallest: { title: `Smallest`, sub: `MIN(total)`, fmt: { pre: `$` } },
  largest: { title: `Largest`, sub: `MAX(total)`, fmt: { pre: `$` } },
};

var wn = (e, t = ``) => `SELECT ${e.join(`,
       `)}
FROM orders${t ? `\n${t}` : ``};`;

var Tn = [
  `COUNT(*) AS orders`,
  `SUM(total) AS revenue`,
  `AVG(total) AS avg_order`,
  `MIN(total) AS smallest`,
  `MAX(total) AS largest`,
];

var En = {
  id: `aggregates`,
  title: `COUNT, SUM, AVG, MIN, MAX`,
  ...bt(vt),
  tables: [`orders`],
  cells: !0,
  copy: !0,
  uiLayout: `kpi`,
  app: ({ rows: e, ready: t, opts: n }) => {
    let r = e[0];
    return {
      url: `shop.app/admin` + (n.qs || ``),
      title: n.title || `Dashboard`,
      subtitle: t ? n.subtitle || `All time` : `Loading…`,
      chips: [{ text: n.chip || `All customers`, on: !0 }],
      ready: t,
      items: (n.tiles || []).map((e) => {
        let t = Cn[e],
          i = r?.get(e),
          a = i == null;
        return {
          key: e,
          from: e,
          group: r?.key,
          title: t.title,
          value: a ? (n.dash ? `—` : `${t.fmt?.pre || ``}null`) : i,
          fmt: t.fmt,
          sub: t.sub,
          warn: a && !n.dash,
        };
      }),
      status: t ? `1 row → ${(n.tiles || []).length} tile${(n.tiles || []).length === 1 ? `` : `s`}` : ``,
    };
  },
  steps: [
    {
      title: `Many rows, one number`,
      tag: `QUERY`,
      query: { from: `orders`, select: [yn] },
      sql: wn([`COUNT(*) AS orders`]),
      hl: [1],
      ui: { tiles: [`orders`] },
      body: `<p>The admin dashboard opens with a row of headline numbers. The first is simply how many orders there are, and <code>COUNT(*)</code> answers it: each row is counted once, whatever it holds.</p>
             <p>Watch each order slide into a single cell. A query with an aggregate like this collapses all its rows into one, and the tile counts up to 8.</p>`,
    },
    {
      title: `SUM adds up a column`,
      tag: `QUERY`,
      query: { from: `orders`, select: [yn, bn] },
      sql: wn([`COUNT(*) AS orders`, `SUM(total) AS revenue`]),
      hl: [2],
      focus: { cols: [`orders.total`] },
      ui: { tiles: [`orders`, `revenue`] },
      body: `<p>Revenue is the sum of every order’s total. <code>SUM(total)</code> reads the <code>total</code> column from top to bottom, and every value slides together into one cell: $490.</p>
             <p>The result is still one row. Each aggregate in the <code>SELECT</code> becomes one column of it, and the dashboard turns each column into a tile.</p>`,
    },
    {
      title: `AVG, MIN and MAX`,
      tag: `QUERY`,
      query: { from: `orders`, select: Sn },
      sql: wn(Tn),
      hl: [3, 4, 5],
      ui: { tiles: [`orders`, `revenue`, `avg_order`, `smallest`, `largest`] },
      body: `<p>Three more aggregates fill out the dashboard: <code>AVG</code> for the average order, <code>MIN</code> and <code>MAX</code> for the smallest and largest. Each reads the same column and folds it into its own cell.</p>
             <p>One query, one pass over the table, five numbers. Asking for them together is cheaper than five separate queries, and they can’t disagree with each other.</p>`,
    },
    {
      title: `Nothing to add up`,
      tag: `WATCH OUT`,
      query: { from: `orders`, select: Sn, where: (e) => e.get(`orders.customer_id`) === 4 },
      sql: wn(Tn, `WHERE customer_id = 4`),
      hl: [7],
      focus: { cols: [`orders.customer_id`] },
      ui: { title: `Dan’s orders`, subtitle: `Customer #4`, chip: `customer_id = 4`, qs: `/customers/4` },
      body: `<p>The same dashboard, filtered to Dan, who has never ordered. No rows pass the <code>WHERE</code>, and you still get exactly one row back.</p>
             <p><code>COUNT</code> of nothing is 0. But <code>SUM</code>, <code>AVG</code>, <code>MIN</code> and <code>MAX</code> of nothing are <code>NULL</code>: there is no sum of no numbers. The page printed what it got, so Dan’s revenue reads “$null”.</p>`,
      callouts: [{ at: `ui:revenue`, text: `SUM of no rows is NULL`, side: `b`, dy: 44, tone: `warn` }],
    },
    {
      title: `COALESCE fills the gap`,
      tag: `PATTERN`,
      query: {
        from: `orders`,
        select: [yn, { ...bn, wrap: (e) => e ?? 0 }, ...xn],
        where: (e) => e.get(`orders.customer_id`) === 4,
      },
      sql: wn(
        [
          `COUNT(*) AS orders`,
          `COALESCE(SUM(total), 0) AS revenue`,
          `AVG(total) AS avg_order`,
          `MIN(total) AS smallest`,
          `MAX(total) AS largest`,
        ],
        `WHERE customer_id = 4`,
      ),
      hl: [2],
      ui: { dash: !0 },
      body: `<p>For revenue, “nothing” really does mean $0, so <code>COALESCE(SUM(total), 0)</code> swaps the NULL for a zero inside the query.</p>
             <p>An average of no orders isn’t zero, though; it simply doesn’t exist. For those the page shows a dash instead. Decide, number by number, what “no data” should look like.</p>`,
    },
  ],
};

var Dn = [{ name: `id`, w: 46 }, { name: `total`, w: 52 }, yt];

var On = { as: `revenue`, agg: `sum`, of: `orders.total`, w: 72 };

var kn = (e) => e.get(`orders.placed_at`);

var An = -5;

var jn = (e = 0) => ({
  from: `orders`,
  select: [{ as: `day`, expr: (t) => xt(kn(t), e).slice(0, 10), from: [`orders.placed_at`], w: 96 }, On],
  groupBy: [`day`],
  orderBy: [{ col: `day` }],
});

var Mn = {
  from: `orders`,
  select: [{ as: `month`, expr: (e) => `${kn(e).slice(0, 7)}-01`, from: [`orders.placed_at`], w: 96 }, On],
  groupBy: [`month`],
  orderBy: [{ col: `month` }],
};

var Nn = (e = 0) => ({
  kind: `buckets`,
  title: `GROUP BY`,
  table: `orders`,
  col: `orders.placed_at`,
  token: (t) => xt(t.placed_at, e).slice(11),
  label: (e) => e.group.id.slice(0, 10),
  value: (e) => `$${e.get(`revenue`)}`,
});

var Pn = {
  id: `dates`,
  title: `Working with dates`,
  ...bt(Dn),
  tables: [`orders`],
  uiLayout: `columns`,
  app: ({ rows: e, ready: t, opts: n }) => ({
    url: `shop.app/admin/sales` + (n.qs || ``),
    title: `Sales`,
    subtitle: t ? n.subtitle || `` : `Loading…`,
    chips: [
      { text: n.unit === `month` ? `By month` : n.unit === `exact` ? `By timestamp` : `By day`, on: !0 },
      { text: n.zone || `UTC`, on: !!n.zone, icon: `globe` },
    ],
    ready: t,
    items: e.map((e) => {
      let t = e.get(`day`) ?? e.get(`month`);
      return {
        key: e.key,
        title: t ? Ct(t, n.unit === `month`) : e.get(`orders.placed_at`).slice(11),
        value: e.get(`revenue`),
        fmt: { pre: `$` },
      };
    }),
    status: t ? R(e.length, `bars`) : ``,
  }),
  steps: [
    {
      title: `Every order is its own moment`,
      tag: `PROBLEM`,
      query: {
        from: `orders`,
        select: [`orders.placed_at`, On],
        groupBy: [`orders.placed_at`],
        orderBy: [{ col: `orders.placed_at` }],
      },
      sql: `SELECT placed_at,
       SUM(total) AS revenue
FROM orders
GROUP BY placed_at
ORDER BY placed_at;`,
      hl: [4],
      aside: { ...Nn(0), label: (e) => e.group.id },
      ui: { unit: `exact`, subtitle: `One bar per… order?` },
      body: `<p>The sales chart wants revenue per day. Grouping by <code>placed_at</code> doesn’t get there: it records the exact minute an order was placed, so no two orders land in the same bucket.</p>
             <p>Eight orders, eight buckets, eight thin bars. The timestamps are too precise to group on as they are.</p>`,
    },
    {
      title: `date_trunc snaps to the day`,
      tag: `QUERY`,
      query: jn(0),
      sql: `SELECT date_trunc('day', placed_at) AS day,
       SUM(total) AS revenue
FROM orders
GROUP BY day
ORDER BY day;`,
      hl: [1, 4],
      aside: Nn(0),
      ui: { unit: `day`, subtitle: `Revenue per day, UTC` },
      body: `<p><code>date_trunc('day', placed_at)</code> cuts each timestamp down to the start of its day, so 10:15 and 16:40 on 2 March both become 2 March.</p>
             <p>Orders that snap to the same day fall into the same bucket, and each bucket becomes one bar. Eight orders now make six days.</p>`,
    },
    {
      title: `Or to the month`,
      tag: `QUERY`,
      query: Mn,
      sql: `SELECT date_trunc('month', placed_at) AS month,
       SUM(total) AS revenue
FROM orders
GROUP BY month
ORDER BY month;`,
      hl: [1],
      aside: { ...Nn(0), label: (e) => e.group.id.slice(0, 7) },
      ui: { unit: `month`, subtitle: `Revenue per month, UTC` },
      body: `<p>Change one word and the same orders snap to the first of their month instead. The day buckets pour into two month buckets, March and April.</p>
             <p>The chart switches from six bars to two. Same rows underneath; only the size of the grid they snap to changed.</p>`,
    },
    {
      title: `Whose midnight?`,
      tag: `WATCH OUT`,
      query: jn(0),
      sql: `SELECT date_trunc('day', placed_at) AS day,
       SUM(total) AS revenue
FROM orders
GROUP BY day
ORDER BY day;`,
      hl: [1],
      aside: Nn(0),
      focus: { rows: [`orders:104`], cols: [`orders.placed_at`] },
      ui: { unit: `day`, subtitle: `Revenue per day, UTC` },
      body: `<p>The shop is in Lima. Cleo placed order 104 late on the evening of 3 March, yet the chart counts it on the 4th.</p>
             <p>Postgres stores these timestamps in UTC, and Lima is five hours behind. 23:30 on 3 March in Lima is already 04:30 on the 4th in UTC, and “day” here means a UTC day.</p>`,
      callouts: [{ at: `tok:orders:104`, text: `23:30 on Mar 3 in Lima`, side: `r`, dx: 96, dy: 0, tone: `warn` }],
    },
    {
      title: `Count days where the shop is`,
      tag: `PATTERN`,
      query: jn(An),
      sql: `SELECT date_trunc('day',
         placed_at AT TIME ZONE 'America/Lima') AS day,
       SUM(total) AS revenue
FROM orders
GROUP BY day
ORDER BY day;`,
      hl: [2],
      aside: Nn(An),
      focus: { rows: [], cols: [] },
      ui: { unit: `day`, zone: `Lima`, subtitle: `Revenue per day, Lima time`, qs: `?tz=America/Lima` },
      body: `<p><code>AT TIME ZONE 'America/Lima'</code> converts each timestamp to Lima’s clock before it is cut to a day. Every time in the buckets moves back five hours.</p>
             <p>For most orders the day stays the same, but order 104 jumps back to 3 March, and its bar moves with it. Decide which clock defines a “day” before you group by one.</p>`,
      callouts: [{ at: `tok:orders:104`, text: `back to Mar 3`, side: `r`, dx: 80, dy: 0, tone: `ok` }],
    },
  ],
};

var Fn = { type: `inner`, table: `customers`, on: [`orders.customer_id`, `customers.id`] };

var In = { as: `revenue`, agg: `sum`, of: `orders.total`, w: 72 };

var Ln = { as: `month`, expr: (e) => `${e.get(`orders.placed_at`).slice(0, 7)}-01`, from: [`orders.placed_at`], w: 96 };

var Rn = (e = {}) => ({ from: `orders`, join: Fn, select: [`customers.name`, In], groupBy: [`customers.name`], ...e });

var zn = {
  kind: `buckets`,
  title: `GROUP BY`,
  table: `orders`,
  col: `orders.total`,
  token: (e) => `$${e.total}`,
  label: (e) =>
    e.group.keyVals.length ? e.group.keyVals.map((e, t) => (t ? Ct(e, !0) : e)).join(` · `) : `all orders`,
  value: (e) => `$${e.get(`revenue`)}`,
};

var Bn = `SELECT customers.name,
       SUM(orders.total) AS revenue
FROM orders
JOIN customers ON customers.id = orders.customer_id
GROUP BY customers.name`;

var Vn = {
  id: `group-by`,
  title: `GROUP BY`,
  ...z(!0),
  tables: [`customers`, `orders`],
  uiLayout: `bars`,
  app: ({ rows: e, ready: t, opts: n }) => ({
    url: `shop.app/admin/revenue`,
    title: n.title || `Revenue per customer`,
    subtitle: t ? n.subtitle || `` : `Loading…`,
    chips: [{ text: n.chip || `By customer`, on: !0 }],
    ready: t,
    items: e.map((e) => {
      let t = e.get(`customers.name`),
        n = e.get(`month`);
      return {
        key: e.key,
        title: t ? (n ? `${t} · ${Ct(n, !0)}` : t) : `Everyone`,
        value: e.get(`revenue`),
        fmt: { pre: `$` },
      };
    }),
    status: t ? R(e.length, `bars`) : ``,
  }),
  steps: [
    {
      title: `One total for the whole shop`,
      tag: `CONCEPT`,
      query: { from: `orders`, select: [In] },
      sql: `SELECT SUM(total) AS revenue
FROM orders;`,
      hl: [1],
      aside: zn,
      ui: { chip: `Everyone`, title: `Revenue`, subtitle: `All time` },
      body: `<p>The revenue page should show one bar per customer. With just <code>SUM(total)</code>, every order falls into one big bucket, and the page gets a single number for the whole shop: $490.</p>
             <p>That’s what an aggregate does on its own: all the rows become one. To get one number <i>per customer</i>, the rows need to be sorted into separate buckets first.</p>`,
    },
    {
      title: `GROUP BY makes a bucket per customer`,
      tag: `QUERY`,
      query: Rn({ orderBy: [{ col: `customers.name` }] }),
      sql: `${Bn}
ORDER BY customers.name;`,
      hl: [5],
      show: { links: [`match`] },
      ui: { title: `Revenue per customer`, chip: `By customer`, subtitle: `All time` },
      body: `<p><code>GROUP BY customers.name</code> sorts the joined rows into one bucket per name. Each order follows the key to its customer and drops into that customer’s bucket.</p>
             <p>Then <code>SUM</code> runs once per bucket, and each bucket collapses into one result row: Ava $205, Cleo $190, Ben $95. Dan never ordered, so he has no bucket at all.</p>`,
    },
    {
      title: `Grouped or aggregated, nothing else`,
      tag: `WATCH OUT`,
      query: Rn({ select: [`customers.name`, `orders.total`], orderBy: [{ col: `customers.name` }] }),
      sql: `SELECT customers.name,
       orders.total
FROM orders
JOIN customers ON customers.id = orders.customer_id
GROUP BY customers.name
ORDER BY customers.name;`,
      hl: [2],
      show: { links: [] },
      body: `<p>Someone asks for <code>orders.total</code> as it is, without <code>SUM</code>. Postgres refuses. Ava’s bucket holds three totals, and the query hasn’t said which one to show.</p>
             <p>Every column in a grouped query must either be something you grouped by, which has one value per bucket, or an aggregate, which turns a bucket into one value.</p>`,
    },
    {
      title: `Biggest first`,
      tag: `QUERY`,
      query: Rn({ orderBy: [{ col: `revenue`, dir: `desc` }] }),
      sql: `${Bn}
ORDER BY revenue DESC;`,
      hl: [6],
      body: `<p>The chart reads better biggest first. <code>ORDER BY revenue DESC</code> sorts the buckets’ results by their totals. Sorting happens after grouping, so it can use the <code>revenue</code> alias.</p>
             <p>Ben drops to the bottom and Cleo moves up. The buckets haven’t changed, only the order their rows come out in.</p>`,
    },
    {
      title: `Two columns, smaller buckets`,
      tag: `QUERY`,
      query: {
        from: `orders`,
        join: Fn,
        select: [`customers.name`, Ln, In],
        groupBy: [`customers.name`, `month`],
        orderBy: [{ col: `customers.name` }, { col: `month` }],
      },
      sql: `SELECT customers.name,
       date_trunc('month', orders.placed_at) AS month,
       SUM(orders.total) AS revenue
FROM orders
JOIN customers ON customers.id = orders.customer_id
GROUP BY customers.name, month
ORDER BY customers.name, month;`,
      hl: [2, 6],
      ui: { title: `Revenue by month`, chip: `By customer and month` },
      body: `<p>Group by two columns and each bucket holds one customer in one month. Every customer’s bucket splits in two, March and April, and the orders move into the smaller buckets.</p>
             <p>Six buckets, six rows, six bars. Each extra <code>GROUP BY</code> column makes the buckets smaller and the result longer.</p>`,
    },
  ],
};
