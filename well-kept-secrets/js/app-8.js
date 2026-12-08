// The app: lesson content, drawing kit, stage, translations lookup, page shell and start-up (part 8 of 8).
// Ported from the reference's build; see AGENTS.md for how the files fit together.
"use strict";

var Wj = [`en`, ...Object.keys(Hj).map((e) => e.split(`/`)[1])];

var Gj = new Map();

var Kj = new Map();

async function qj(e) {
  Wj.includes(e) || (e = `en`);
  let t = e === `en` ? {} : await Hj[`./${e}/ui.json`]();
  return (
    YD(e, t),
    Gj.clear(),
    Kj.clear(),
    (document.documentElement.lang = e),
    (document.documentElement.dir = VD(e) ? `rtl` : `ltr`),
    e
  );
}

var Jj = (e) => RD() === `en` || Gj.has(e);

async function Yj(e) {
  if (Jj(e)) return;
  let t = RD(),
    n = Uj[`./${t}/lessons/${e}.json`],
    r = n ? await n() : {};
  RD() === t && Gj.set(e, XD(r));
}

async function Xj(e) {
  let t = e.filter((e) => !Jj(e));
  if (t.length <= 1) return Promise.all(t.map(Yj));
  let n = RD(),
    r = Mj[n] ? await Mj[n]() : {};
  if (RD() === n) for (let e of t) Gj.has(e) || Gj.set(e, XD(r[e] || {}));
}

function Zj(e) {
  if (!e || RD() === `en`) return e;
  if (Kj.has(e.id)) return Kj.get(e.id);
  let t = Gj.get(e.id) || {},
    n = (e) => t[e] || BD(e) || e,
    r = Vj(e, n, void 0, QD);
  return ((r.title = BD(e.title) || r.title), (r.t = (e) => (Pj.test(e) ? n(e) : QD(e))), Kj.set(e.id, r), r);
}

var Qj = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent) ? `⌘K` : `Ctrl K`;

var $j = { lesson: 6, concept: 5, step: 25 };

var eM = {
  en: `a an the of to in on for and or is are be how what why when does do with vs versus my it by at as from into that this i`,
  es: `el la los las un una unos unas de del al y o u en es son ser que qué como cómo por para con sin se su sus lo le mi cuando cuándo donde dónde`,
  pt: `o a os as um uma do da dos das no na nos nas e ou em é são que como por para com sem`,
  fr: `le la les un une des du de d l et ou est sont qui que quoi comment pour par avec sans ce cette en`,
  it: `il lo la i gli le un una di del della dello e o è sono che come per con senza in`,
  de: `der die das den dem des ein eine einen und oder im in ist sind wie was warum für mit ohne von zu zum zur`,
  nl: `de het een en of in is hoe wat waarom voor met zonder van te zijn`,
  pl: `w na z do i jak co czy dla jest się od po`,
  tr: `ve veya bir bu ne nasıl neden için ile mi nedir`,
  id: `dan atau yang di ke dari untuk dengan apa bagaimana adalah ini itu`,
  vi: `là và của có một những các cho với như thế nào gì`,
  el: `ο η το οι τα ένα μια και ή σε του της των για με πώς τι είναι`,
  ru: `и в на с по что как это для из к о а или не`,
  uk: `і в на з по що як це для до та або не`,
  hi: `का की के है और में से को एक क्या कैसे यह`,
  kn: `ಮತ್ತು ಅಥವಾ ಏನು ಹೇಗೆ ಏಕೆ ಇದು ಒಂದು ಈ ಆ`,
  ar: `في من على إلى و أو ما كيف هو هي هذا هذه عن مع`,
  he: `של ה ו ב ל מה איך זה עם על את או`,
};

var tM = { ł: `l`, ı: `i`, ß: `ss`, đ: `d`, ø: `o`, æ: `ae`, œ: `oe`, ς: `σ`, ى: `ي`, ة: `ه` };

var nM = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー]/u;

var rM = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー]+/gu;

var iM = (e) => nM.test(e);

var aM = {
  pw: [`password`],
  pwd: [`password`],
  ssl: [`tls`],
  mitm: [`maninthemiddle`, `attacker`],
  aitm: [`phishing`],
  cert: [`certificate`],
  certs: [`certificate`],
  ca: [`certificate`, `authority`],
  pki: [`certificate`],
  dh: [`diffiehellman`],
  ecdh: [`diffiehellman`, `elliptic`],
  ecc: [`elliptic`],
  ecdsa: [`elliptic`, `signatures`],
  x25519: [`elliptic`, `x25519mlkem768`],
  aes: [`brute`, `keys`],
  des: [`brute`, `keys`],
  sha: [`hash`],
  sha256: [`hash`],
  md5: [`hash`],
  qc: [`quantum`],
  pq: [`postquantum`],
  pqc: [`postquantum`, `quantum`],
  qday: [`quantum`, `harvest`],
  hndl: [`harvest`],
  kyber: [`mlkem`],
  dilithium: [`postquantum`, `signatures`],
  mldsa: [`postquantum`, `signatures`],
  slhdsa: [`postquantum`, `signatures`],
  sphincs: [`postquantum`, `signatures`],
  btc: [`bitcoin`],
  defi: [`smart contracts`, `defi`],
  ethereum: [`smart contracts`],
  eth: [`smart contracts`],
  dao: [`smart contracts`],
  crypto: [`cryptocurrency`, `bitcoin`, `cryptography`],
  blockchain: [`blocks`, `bitcoin`],
  pow: [`proof`],
  satoshi: [`bitcoin`],
  llm: [`ai`],
  gpt: [`ai`],
  agent: [`agents`],
  deepfake: [`deepfakes`],
  "2fa": [`twofactor`],
  mfa: [`twofactor`],
  otp: [`twofactor`],
  totp: [`twofactor`],
  sqli: [`injection`],
  xss: [`crosssitescripting`],
  csrf: [`cookies`],
  psk: [`wpa2`],
  wpa3: [`wifi`],
  emv: [`chip`],
  nfc: [`contactless`],
  swift: [`bank`],
  oidc: [`oauth`],
  sso: [`google`],
  e2e: [`endtoend`],
  e2ee: [`endtoend`],
  ics: [`infrastructure`, `grid`],
  scada: [`infrastructure`, `grid`],
  ss7: [`phone`],
  gps: [`satellites`],
};

var oM = [
  G(`quantum`),
  `RSA`,
  `Bitcoin`,
  `X25519MLKEM768`,
  G(`can AI break encryption`),
  `HTTPS`,
  G(`power grid`),
  G(`wi-fi password`),
];

var sM = { amp: `&`, lt: `<`, gt: `>`, quot: `"`, apos: `'`, nbsp: ` ` };

var cM = (e = ``) =>
  String(e)
    .replace(/<sup>[\s\S]*?<\/sup>/gi, ``)
    .replace(/<\/(li|tr)>/gi, ` · `)
    .replace(/<\/(p|td|th|div)>|<br\s*\/?>/gi, ` `)
    .replace(/<[^>]+>/g, ``)
    .replace(/&(#x?[0-9a-f]+|\w+);/gi, (e, t) =>
      t[0] === `#` ? String.fromCodePoint(t[1] === `x` ? parseInt(t.slice(2), 16) : +t.slice(1)) : (sM[t] ?? e),
    )
    .replace(/(\s*·\s*)+$/, ``)
    .replace(/\s+/g, ` `)
    .trim();

var lM = (e) => e.replace(/^[=!#] /, ``).replace(/\*\*/g, ``);

var uM = (e) =>
  e
    .normalize(`NFKD`)
    .replace(/[\u0300-\u036f\u0591-\u05c7\u0640\u064b-\u065f\u0670]/g, ``)
    .normalize(`NFC`)
    .replace(/[’'‘`]/g, ``)
    .toLowerCase()
    .replace(/[łıßđøæœςىة]/g, (e) => tM[e]);

var dM = new Map();

var fM = (e = RD()) => (
  dM.has(e) || dM.set(e, new Set(`${eM.en} ${e === `en` ? `` : eM[e] || ``}`.trim().split(` `).map(uM))),
  dM.get(e)
);

function pM(e) {
  let t = uM(e),
    n = [];
  for (let [e] of t.matchAll(/[\p{L}\p{M}\p{N}]+/gu)) {
    if (!iM(e)) {
      n.push(e);
      continue;
    }
    let t = 0;
    for (let r of e.matchAll(rM)) {
      r.index > t && n.push(e.slice(t, r.index));
      let i = r[0];
      i.length === 1 && n.push(i);
      for (let e = 0; e + 1 < i.length; e++) n.push(i.slice(e, e + 2));
      t = r.index + i.length;
    }
    t < e.length && n.push(e.slice(t));
  }
  for (let e of t.match(/[\p{L}\p{M}\p{N}]+(?:[-–/][\p{L}\p{M}\p{N}]+)+/gu) || [])
    iM(e) || n.push(e.replace(/[-–/]/g, ``));
  return n;
}

var mM = (e) => {
  if (e.length <= 4 || /\d/.test(e)) return e;
  let t = e.replace(/ies$/, `y`).replace(/(ing|ed|es|s|e)$/, ``);
  return t.length >= 3 ? t : e;
};

function hM(e, t, n) {
  if (Math.abs(e.length - t.length) > n) return n + 1;
  let r = null,
    i = Array.from({ length: t.length + 1 }, (e, t) => t);
  for (let a = 1; a <= e.length; a++) {
    let o = [a],
      s = a;
    for (let n = 1; n <= t.length; n++) {
      let c = Math.min(i[n] + 1, o[n - 1] + 1, i[n - 1] + (e[a - 1] === t[n - 1] ? 0 : 1));
      (r && a > 1 && n > 1 && e[a - 1] === t[n - 2] && e[a - 2] === t[n - 1] && (c = Math.min(c, r[n - 2] + 1)),
        (o[n] = c),
        (s = Math.min(s, c)));
    }
    if (s > n) return n + 1;
    ((r = i), (i = o));
  }
  return i[t.length];
}

function gM(e, t, n, r) {
  return e === n
    ? 1
    : t === r
      ? 0.95
      : e.startsWith(n)
        ? n.length < 3
          ? 0.6
          : 0.85
        : r.length >= 3 && t.startsWith(r)
          ? 0.75
          : t.length >= 6 && r.length - t.length <= 3 && r.startsWith(t)
            ? 0.7
            : n.length >= 4 && e.includes(n)
              ? 0.45
              : 0;
}

var _M = (e) => String(e).replace(/&/g, `&amp;`).replace(/</g, `&lt;`).replace(/>/g, `&gt;`).replace(/"/g, `&quot;`);

function vM(e, t) {
  let n = [];
  if (!t || !t.size) return n;
  for (let r of e.matchAll(/[\p{L}\p{M}\p{N}’'‘`]+/gu)) t.has(uM(r[0])) && n.push([r.index, r.index + r[0].length]);
  for (let r of t) if (iM(r)) for (let t = e.indexOf(r); t >= 0; t = e.indexOf(r, t + 1)) n.push([t, t + r.length]);
  n.sort((e, t) => e[0] - t[0]);
  let r = [];
  for (let e of n) {
    let t = r[r.length - 1];
    t && e[0] <= t[1] ? (t[1] = Math.max(t[1], e[1])) : r.push([...e]);
  }
  return r;
}

function yM(e, t) {
  let n = ``,
    r = 0;
  for (let [i, a] of vM(e, t)) ((n += `${_M(e.slice(r, i))}<mark>${_M(e.slice(i, a))}</mark>`), (r = a));
  return n + _M(e.slice(r));
}

function bM(e, t, n = 190) {
  let r = vM(e, t)[0]?.[0] ?? -1;
  if (r < 0 || r < 60) return e.length > n ? `${e.slice(0, e.lastIndexOf(` `, n))}…` : e;
  let i = e.lastIndexOf(` `, r - 34);
  i = i < 0 ? 0 : i + 1;
  let a = e.lastIndexOf(`. `, r);
  a >= 0 && a + 2 > i && a + 2 <= r && (i = a + 2);
  let o = i + n < e.length ? e.lastIndexOf(` `, i + n) : e.length,
    s = e.slice(i, o).replace(/^[\s·]+/, ``);
  return `${i ? `…` : ``}${s}${o < e.length ? `…` : ``}`;
}

function xM(e, t) {
  let n = e.toLowerCase().indexOf(t.toLowerCase());
  if (n < 0) return e;
  let r = e.lastIndexOf(`. `, n),
    i = e.indexOf(`. `, n + t.length);
  return e.slice(r < 0 ? 0 : r + 2, i < 0 ? e.length : i + 1).trim();
}

function SM(e) {
  let t = [],
    n = new Map(),
    r = 0;
  for (let { meta: i, lesson: a } of e)
    a
      ? (t.push({
          kind: `lesson`,
          lessonId: a.id,
          step: 0,
          order: r++,
          title: a.title,
          text: a.summary,
          module: i.module,
          steps: a.steps.length,
          fields: [
            [a.title, 10, !0],
            [a.summary, 4, !0],
            [K(i.module.title), 3, !0],
            [a.goals.map((e) => e.text).join(` `), 3, !0],
          ],
        }),
        a.steps.forEach((e, o) => {
          let s = e.body.map(cM).join(` `),
            c = Object.values(e.scene.entities),
            l = c
              .filter((e) => e.type === `panel`)
              .map((e) =>
                [e.title, ...e.lines.map(lM), ...(e.bars || []).map((e) => `${e.label} ${e.note || ``}`)].join(` `),
              )
              .join(` `),
            u = [
              ...c.flatMap((e) => [
                ...(Array.isArray(e.label) ? e.label : [e.label]),
                e.sub,
                ...(e.tags || []).map((e) => e.text),
              ]),
              ...Object.values(e.scene.links || {}).map((e) => e.label),
            ]
              .filter((e) => typeof e == `string` && e)
              .join(` `);
          t.push({
            kind: `step`,
            lessonId: a.id,
            step: o,
            order: r++,
            title: e.title,
            text: s,
            lesson: a.title,
            module: i.module,
            chapter: e.chapter,
            steps: a.steps.length,
            fields: [
              [e.title, 8, !0],
              [e.short, 6, !0],
              [s, 3, !0],
              [cM(e.callout?.text), 2, !0],
              [(e.changes || []).map((e) => e.replace(/^[+~−-]\s*/, ``)).join(` `), 1.5, !0],
              [l, 1.5, !0],
              [u, 1, !0],
              [a.title, 1, !1],
            ],
          });
          for (let t of e.body)
            for (let e of t.matchAll(/<span class="term">([\s\S]*?)<\/span>/g)) {
              let r = cM(e[1]),
                s = pM(r).map(mM).join(` `);
              if (!s) continue;
              let c = n.get(s);
              c
                ? c.lessons.add(a.id)
                : n.set(s, {
                    term: r,
                    lessonId: a.id,
                    step: o,
                    lesson: a.title,
                    module: i.module,
                    sentence: xM(cM(t), r),
                    lessons: new Set([a.id]),
                  });
            }
        }))
      : t.push({
          kind: `lesson`,
          soon: !0,
          lessonId: i.id,
          step: 0,
          order: r++,
          title: K(i.title),
          text: K(i.blurb || i.module.summary || ``),
          module: i.module,
          steps: 0,
          fields: [
            [K(i.title), 10, !0],
            [K(i.blurb || ``), 4, !0],
            [K(i.module.title), 3, !0],
          ],
        });
  for (let e of n.values())
    t.push({
      kind: `concept`,
      lessonId: e.lessonId,
      step: e.step,
      order: r++,
      title: HD(e.term.charAt(0)) + e.term.slice(1),
      text: e.sentence,
      lesson: e.lesson,
      module: e.module,
      also: e.lessons.size - 1,
      fields: [
        [e.term, 10, !0],
        [e.sentence, 1, !1],
      ],
    });
  let i = new Map();
  t.forEach((e, t) => {
    e.titleFold = uM(e.title);
    let n = new Map();
    for (let [t, r, i] of e.fields)
      for (let e of pM(t || ``)) {
        let t = n.get(e);
        (!t || r > t[0] || (r === t[0] && i && !t[1])) && n.set(e, [r, i]);
      }
    for (let [e, [r, a]] of n) (i.has(e) || i.set(e, []), i.get(e).push([t, r, a]));
  });
  let a = [...i.keys()];
  return {
    docs: t,
    post: i,
    vocab: a,
    stems: a.map(mM),
    counts: {
      lessons: t.filter((e) => e.kind === `lesson` && !e.soon).length,
      steps: t.filter((e) => e.kind === `step`).length,
      concepts: n.size,
    },
  };
}

function CM(e, t) {
  let n = new Map();
  if (
    ([t, ...(aM[t] || [])].forEach((t, r) => {
      let i = mM(t),
        a = r ? 0.9 : 1;
      e.vocab.forEach((r, o) => {
        let s = gM(r, e.stems[o], t, i) * a;
        s > (n.get(r) || 0) && n.set(r, s);
      });
    }),
    t.length >= 5 && ![...n.values()].some((e) => e >= 0.85))
  ) {
    let r = t.length >= 8 ? 2 : 1;
    for (let i of e.vocab) {
      if (i.length < t.length - r || n.get(i) >= 0.6) continue;
      let e = hM(i, t, r);
      (e > r && i.length > t.length && (e = hM(i.slice(0, t.length), t, r)), e <= r && n.set(i, e === 1 ? 0.6 : 0.45));
    }
  }
  return n;
}

function wM(e, t) {
  let n = [...new Set(pM(t))],
    r = fM(),
    i = n.filter((e) => !r.has(e));
  if ((i.length && (n = i), !n.length)) return null;
  let a = n.map((t) => CM(e, t)),
    o = new Set();
  for (let e of a) for (let t of e.keys()) o.add(t);
  let s = new Map();
  a.forEach((t, r) => {
    for (let [i, a] of t)
      for (let [t, o, c] of e.post.get(i)) {
        let e = s.get(t);
        e || s.set(t, (e = n.map(() => ({ s: 0, key: !1 }))));
        let i = a * o;
        (i > e[r].s && (e[r].s = i), c && (e[r].key = !0));
      }
  });
  let c = n.map(iM),
    l = c.filter(Boolean).length,
    u = l <= 2 ? l : Math.ceil(l * 0.6),
    d = uM(t).replace(/\s+/g, ` `).trim(),
    f = { lesson: [], concept: [], step: [] };
  for (let [t, n] of s) {
    if (n.some((e, t) => e.s === 0 && !c[t]) || !n.some((e) => e.key) || n.filter((e, t) => c[t] && e.s > 0).length < u)
      continue;
    let r = e.docs[t],
      i = n.reduce((e, t) => e + t.s, 0);
    (d.length > 2 && r.titleFold.includes(d) && (i += r.titleFold.startsWith(d) ? 12 : 8),
      r.titleFold === d && (i += 10),
      f[r.kind].push({ d: r, score: i }));
  }
  for (let e of Object.values(f)) e.sort((e, t) => t.score - e.score || e.d.order - t.d.order);
  return { found: f, matched: o };
}

var TM = (e, t) => `#/${e}/${t + 1}`;

var EM = (e) => `${e.num} · ${K(e.title)}`;

function DM({ getState: e, onPick: t, lessons: n, prepare: a = () => Promise.resolve() }) {
  let s = document.createElement(`div`);
  ((s.className = `sx`),
    (s.hidden = !0),
    (s.innerHTML = `
    <div class="sx__backdrop"></div>
    <div class="sx__dialog" role="dialog" aria-modal="true" aria-label="Search the course">
      <div class="sx__bar">
        ${i(`search`, { size: 19, stroke: 2.2, cls: `sx__glass` })}
        <input class="sx__input" type="text" role="combobox" aria-expanded="true" aria-controls="sx-list" aria-autocomplete="list"
          placeholder="Search lessons, concepts, systems…" spellcheck="false" autocomplete="off" />
        <button class="sx__clear" type="button" aria-label="Clear search" hidden>Clear</button>
        <button class="sx__esc" type="button" aria-label="Close search">esc</button>
      </div>
      <div class="sx__list" id="sx-list" role="listbox" aria-label="Results"></div>
      <div class="sx__foot">
        <span><kbd>↑</kbd><kbd>↓</kbd> move</span>
        <span><kbd>↵</kbd> open</span>
        <span><kbd>esc</kbd> close</span>
        <span class="sx__count"></span>
      </div>
    </div>`),
    document.querySelector(`.window`).appendChild(s));
  let l = s.querySelector(`.sx__input`),
    u = s.querySelector(`.sx__list`),
    d = s.querySelector(`.sx__clear`),
    f = s.querySelector(`.sx__count`),
    p = null,
    m = null,
    h = [],
    g = 0,
    _ = !1,
    v = 0,
    y = `<kbd class="sx__enter">↵</kbd>`;
  function b(t, n, a, o) {
    let { done: s } = e(),
      c = o ?? EM(t.module),
      l = t.soon
        ? `<span class="sx__steps">${_M(K(`Coming soon`))}</span>`
        : s.has(t.lessonId)
          ? i(`circleCheck`, { size: 16, stroke: 2, cls: `sx__done` })
          : `<span class="sx__steps">${_M(K(`{n} steps`, { n: t.steps }))}</span>`;
    return `
      <a class="sx__item${t.soon ? ` is-soon` : ``}" role="option" id="sx-opt-${n}" data-i="${n}" href="${t.soon ? `#` : TM(t.lessonId, t.step)}">
        <span class="sx__icon sx__icon--lesson">${r(t.module.color)}</span>
        <span class="sx__main">
          <span class="sx__title">${yM(t.title, a)}${c ? `<span class="sx__meta">${_M(c)}</span>` : ``}</span>
          <span class="sx__text">${yM(t.text, a)}</span>
        </span>
        <span class="sx__side">${l}${y}</span>
      </a>`;
  }
  function x(e, t, n) {
    let r = `${e.lesson} · ${K(`step {n}`, { n: e.step + 1 })}${e.also ? ` · ${K(`+{n} more`, { n: e.also })}` : ``}`;
    return `
      <a class="sx__item" role="option" id="sx-opt-${t}" data-i="${t}" href="${TM(e.lessonId, e.step)}">
        <span class="sx__icon sx__icon--concept">${i(`bookmark`, { size: 15, stroke: 2.1 })}</span>
        <span class="sx__main">
          <span class="sx__title">${yM(e.title, n)}<span class="sx__meta">${_M(r)}</span></span>
          <span class="sx__text">${yM(bM(e.text, n), n)}</span>
        </span>
        <span class="sx__side"><span class="sx__kind">${_M(K(`Concept`))}</span>${y}</span>
      </a>`;
  }
  function S(e, t, n) {
    let r = o[e.chapter] || o.insight;
    return `
      <a class="sx__item" role="option" id="sx-opt-${t}" data-i="${t}" href="${TM(e.lessonId, e.step)}">
        <span class="sx__icon sx__icon--step chapter--${r.tone}">${e.step + 1}</span>
        <span class="sx__main">
          <span class="sx__title">${yM(e.title, n)}<span class="sx__meta">${_M(e.lesson)} · ${_M(K(`step {n} of {total}`, { n: e.step + 1, total: e.steps }))}</span></span>
          <span class="sx__text">${yM(bM(e.text, n), n)}</span>
        </span>
        <span class="sx__side"><span class="sx__chip chapter--${r.tone}">${_M(K(r.label))}</span>${y}</span>
      </a>`;
  }
  let C = (e, t, n = ``) =>
    `<div class="sx__group" role="presentation"><span>${_M(e)}</span><span>${n || t}</span></div>`;
  function ee() {
    let t = l.value;
    d.hidden = !t;
    let n = t.trim() ? wM(p, t) : null;
    h = [];
    let r = ``;
    if (n) {
      let { found: e, matched: i } = n,
        a = e.lesson.length + e.concept.length + e.step.length,
        o = (t, n) => (e[t].length ? e[t][0].score + n : -1),
        s = [
          [`lesson`, K(`Lessons`), b, o(`lesson`, 3)],
          [`concept`, K(`Concepts`), x, o(`concept`, 1)],
          [`step`, K(`Steps`), S, o(`step`, 0)],
        ].sort((e, t) => t[3] - e[3]);
      for (let [t, n, a] of s) {
        let o = e[t];
        if (!o.length) continue;
        let s = o.slice(0, $j[t]);
        r += C(n, o.length, o.length > s.length ? K(`top {n} of {total}`, { n: s.length, total: o.length }) : ``);
        for (let { d: e } of s) ((r += a(e, h.length, i)), h.push(e));
      }
      (a ||
        (r = `
          <div class="sx__empty">
            <div class="sx__empty-title">${_M(K(`Nothing matches “{q}”`, { q: t.trim() }))}</div>
            <p>${_M(K(`Try a single word, or one of these:`))}</p>
            <div class="sx__chips">${oM
              .map((e) => K(e))
              .map((e) => `<button type="button" data-q="${_M(e)}">${_M(e)}</button>`)
              .join(``)}</div>
          </div>`),
        (f.textContent = a === 1 ? K(`1 result`) : K(`{n} results`, { n: a })));
    } else {
      let { lessonId: t, recent: n, done: i } = e(),
        a = new Map(p.docs.filter((e) => e.kind === `lesson`).map((e) => [e.lessonId, e])),
        o = (e, t) => p.docs.find((n) => n.kind === `step` && n.lessonId === e && n.step === t),
        s = n.filter((e) => e.lessonId !== t && a.has(e.lessonId)).slice(0, 4);
      if (s.length) {
        r += C(K(`Recent`), s.length);
        for (let e of s) {
          let t = a.get(e.lessonId),
            n = o(e.lessonId, e.step),
            i = {
              ...t,
              step: e.step,
              text: n ? K(`Continue at step {n}: {title}`, { n: e.step + 1, title: n.title }) : t.text,
            };
          ((r += b(i, h.length, null, EM(t.module))), h.push(i));
        }
      }
      for (let e of c) {
        let t = e.lessons.map((e) => a.get(e.id)).filter(Boolean);
        if (t.length) {
          r += C(
            EM(e),
            t.length,
            K(`{n}/{total} done`, { n: t.filter((e) => i.has(e.lessonId)).length, total: t.length }),
          );
          for (let e of t) ((r += b(e, h.length, null, ``)), h.push(e));
        }
      }
      f.textContent = K(`{lessons} lessons · {steps} steps · {concepts} concepts`, p.counts);
    }
    ((u.innerHTML = r), (u.scrollTop = 0), w(0, !1));
  }
  function w(e, t = !0) {
    if (!h.length) {
      ((g = -1), l.removeAttribute(`aria-activedescendant`));
      return;
    }
    g = (e + h.length) % h.length;
    let n = u.querySelector(`.sx__item.is-sel`);
    (n?.classList.remove(`is-sel`), n?.setAttribute(`aria-selected`, `false`));
    let r = u.querySelector(`#sx-opt-${g}`);
    if (
      r &&
      (r.classList.add(`is-sel`),
      r.setAttribute(`aria-selected`, `true`),
      l.setAttribute(`aria-activedescendant`, r.id),
      t)
    ) {
      let e = r.previousElementSibling;
      ((e && e.classList.contains(`sx__group`) ? e : r).scrollIntoView({ block: `nearest` }),
        e && e.classList.contains(`sx__group`) && r.scrollIntoView({ block: `nearest` }));
    }
  }
  function T(e) {
    let n = h[e];
    if (!n) return;
    if ((ne(), n.soon)) return t?.(n.lessonId, null);
    let r = TM(n.lessonId, n.step);
    (t?.(n.lessonId, r), location.hash !== r && (location.hash = r));
  }
  function te(e = ``) {
    if (_) l.select();
    else {
      if (((_ = !0), clearTimeout(v), (s.hidden = !1), (l.value = e), p)) ee();
      else if (((u.innerHTML = `<div class="sx__empty"><p>${_M(K(`Loading…`))}</p></div>`), !m)) {
        let e = (m = a().then(() => {
          m === e && ((m = null), (p = SM(n())), _ && ee());
        }));
      }
      (s.offsetWidth, s.classList.add(`is-open`), l.focus());
    }
  }
  function ne() {
    _ &&
      ((_ = !1),
      s.classList.remove(`is-open`),
      l.blur(),
      (v = setTimeout(() => {
        s.hidden = !0;
      }, 170)));
  }
  (l.addEventListener(`input`, () => p && ee()),
    l.addEventListener(`keydown`, (e) => {
      if (e.key === `ArrowDown` || (e.key === `Tab` && !e.shiftKey) || (e.ctrlKey && e.key === `n`)) w(g + 1);
      else if (e.key === `ArrowUp` || (e.key === `Tab` && e.shiftKey) || (e.ctrlKey && e.key === `p`)) w(g - 1);
      else if (e.key === `PageDown`) w(Math.min(h.length - 1, g + 6));
      else if (e.key === `PageUp`) w(Math.max(0, g - 6));
      else if (e.key === `Enter`) T(g);
      else if (e.key === `Escape`) ne();
      else return;
      (e.preventDefault(), e.stopPropagation());
    }),
    d.addEventListener(`click`, () => {
      ((l.value = ``), ee(), l.focus());
    }),
    s.querySelector(`.sx__dialog`).addEventListener(`mousedown`, (e) => {
      e.target !== l && e.preventDefault();
    }),
    u.addEventListener(`click`, (e) => {
      let t = e.target.closest(`[data-q]`);
      if (t) {
        ((l.value = t.dataset.q), ee());
        return;
      }
      let n = e.target.closest(`.sx__item`);
      n && (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0 || (e.preventDefault(), T(+n.dataset.i)));
    }),
    u.addEventListener(`mousemove`, (e) => {
      let t = e.target.closest(`.sx__item`);
      t && +t.dataset.i !== g && w(+t.dataset.i, !1);
    }),
    s.querySelector(`.sx__backdrop`).addEventListener(`mousedown`, ne),
    s.querySelector(`.sx__esc`).addEventListener(`click`, ne),
    window.addEventListener(
      `keydown`,
      (e) => {
        (e.metaKey || e.ctrlKey) && !e.altKey && e.key.toLowerCase() === `k`
          ? (e.preventDefault(), e.stopPropagation(), _ ? ne() : te())
          : _
            ? (e.key === `Escape` && (e.preventDefault(), ne()), e.target !== l && e.stopPropagation())
            : e.key !== `/` ||
              e.metaKey ||
              e.ctrlKey ||
              e.altKey ||
              e.target.closest(`input, textarea, [contenteditable]`) ||
              (e.preventDefault(), te());
      },
      !0,
    ));
  function re() {
    ((p = null), (m = null), ie());
  }
  function ie() {
    (s.querySelector(`.sx__dialog`).setAttribute(`aria-label`, K(`Search the course`)),
      (l.placeholder = K(`Search lessons, concepts, systems…`)),
      (d.textContent = K(`Clear`)),
      d.setAttribute(`aria-label`, K(`Clear search`)),
      s.querySelector(`.sx__esc`).setAttribute(`aria-label`, K(`Close search`)),
      u.setAttribute(`aria-label`, K(`Results`)));
    let e = s.querySelectorAll(`.sx__foot > span:not(.sx__count)`);
    ((e[0].lastChild.textContent = ` ${K(`move`)}`),
      (e[1].lastChild.textContent = ` ${K(`open`)}`),
      (e[2].lastChild.textContent = ` ${K(`close`)}`));
  }
  return (ie(), { open: te, close: ne, isOpen: () => _, reset: re });
}

var OM =
  { readAloud: !1 }.readAloud && typeof window < `u` && `speechSynthesis` in window ? window.speechSynthesis : null;

var kM = !!OM && typeof window.SpeechSynthesisUtterance == `function`;

var AM = [];

var jM = new Set();

function MM() {
  AM = OM.getVoices();
  for (let e of jM) e();
}

kM && (MM(), OM.addEventListener?.(`voiceschanged`, MM));

var NM = (e) => jM.add(e);

var PM = (e) =>
  String(e || ``)
    .replace(/_/g, `-`)
    .toLowerCase();

var FM = (e, t) => {
  let n = PM(e.lang);
  return n === t || n.startsWith(`${t}-`);
};

function IM(e, t) {
  let n = PM(t),
    r = (e) => (e.localService ? 0 : 4) + (PM(e.lang) === n ? 0 : 2) + +!e.default;
  return AM.filter((t) => FM(t, e)).sort((e, t) => r(e) - r(t) || e.name.localeCompare(t.name));
}

var LM = (e) =>
  e
    .replace(/[‎‏⁦-⁩]/g, ``)
    .replace(/\s*[→←⇒⇐↔↦]\s*/g, `, `)
    .replace(/\s+·\s+/g, `, `)
    .replace(/[✓✔✕✗]/g, ``)
    .replace(/\s+/g, ` `)
    .trim();

function RM(e, t) {
  let n =
      typeof Intl.Segmenter == `function`
        ? [...new Intl.Segmenter(t, { granularity: `sentence` }).segment(e)].map((e) => e.segment)
        : e.split(/(?<=[.!?。！？])\s+/),
    r = [],
    i = ``;
  for (let e of n) (i && (i + e).length > 220 && (r.push(i), (i = ``)), (i += e));
  return (
    i.trim() && r.push(i),
    r
      .flatMap((e) => {
        let t = [],
          n = e.trim();
        for (; n.length > 308;) {
          let e = Math.max(
              n.lastIndexOf(`, `, 220),
              n.lastIndexOf(`، `, 220),
              n.lastIndexOf(`，`, 220),
              n.lastIndexOf(`、`, 220),
            ),
            r = e > 220 / 3 ? e + 1 : n.lastIndexOf(` `, 220) > 220 / 3 ? n.lastIndexOf(` `, 220) : 220;
          (t.push(n.slice(0, r)), (n = n.slice(r).trim()));
        }
        return [...t, n];
      })
      .map((e) => e.trim())
      .filter(Boolean)
  );
}

var zM = 0;

var BM = [];

var VM = 0;

var HM = null;

var UM = () => (HM ? (HM.paused ? `paused` : `speaking`) : `idle`);

function WM() {
  ((zM += 1), clearTimeout(VM), (BM = []), kM && OM.cancel());
}

function GM() {
  (WM(), (HM = null));
}

function KM(e, t, { paused: n = !1 } = {}) {
  if ((GM(), !kM)) return;
  let r = e.flatMap((e) => RM(LM(e.text), t.lang).map((t) => ({ el: e.el, text: t })));
  r.length ? ((HM = { items: r, opts: t, pos: 0, paused: n }), n || qM(0)) : t.onDone?.();
}

function qM(e) {
  WM();
  let t = HM,
    n = zM,
    r = () => n === zM,
    { voice: i, lang: a, rate: o = 1, onBlock: s, onDone: c, onBlocked: l } = t.opts;
  ((t.paused = !1),
    (VM = setTimeout(() => {
      if (r()) {
        BM = t.items.slice(e).map((n, u) => {
          let d = e + u,
            f = new SpeechSynthesisUtterance(n.text);
          return (
            (f.lang = i ? i.lang : a),
            i && (f.voice = i),
            (f.rate = o),
            (f.onstart = () => {
              r() && ((t.pos = d), s?.(n.el));
            }),
            (f.onend = () => {
              r() && d === t.items.length - 1 && ((BM = []), (HM = null), c?.());
            }),
            (f.onerror = (e) => {
              r() &&
                e.error !== `interrupted` &&
                e.error !== `canceled` &&
                (GM(), e.error === `not-allowed` ? l?.() : c?.());
            }),
            f
          );
        });
        for (let e of BM) OM.speak(e);
      }
    }, 90)));
}

function JM() {
  return UM() === `speaking` && (WM(), (HM.paused = !0), !0);
}

function YM() {
  return UM() === `paused` && (qM(HM.pos), !0);
}

function XM(e) {
  return HM ? (Object.assign(HM.opts, e), qM(HM.pos), !0) : !1;
}

kM && window.addEventListener(`pagehide`, () => OM.cancel());

var ZM = [
  { id: `en`, code: `EN`, native: `English`, english: G(`English`) },
  { id: `es`, code: `ES`, native: `Español`, english: G(`Spanish`) },
  { id: `pt`, code: `PT`, native: `Português`, english: G(`Portuguese`) },
  { id: `fr`, code: `FR`, native: `Français`, english: G(`French`) },
  { id: `it`, code: `IT`, native: `Italiano`, english: G(`Italian`) },
  { id: `de`, code: `DE`, native: `Deutsch`, english: G(`German`) },
  { id: `nl`, code: `NL`, native: `Nederlands`, english: G(`Dutch`) },
  { id: `pl`, code: `PL`, native: `Polski`, english: G(`Polish`) },
  { id: `tr`, code: `TR`, native: `Türkçe`, english: G(`Turkish`) },
  { id: `id`, code: `ID`, native: `Bahasa Indonesia`, english: G(`Indonesian`) },
  { id: `vi`, code: `VI`, native: `Tiếng Việt`, english: G(`Vietnamese`) },
  { id: `el`, code: `EL`, native: `Ελληνικά`, english: G(`Greek`) },
  { id: `uk`, code: `UA`, native: `Українська`, english: G(`Ukrainian`) },
  { id: `ru`, code: `RU`, native: `Русский`, english: G(`Russian`) },
  { id: `zh-Hans`, code: `简`, native: `简体中文`, english: G(`Chinese (Simplified)`) },
  { id: `zh-Hant`, code: `繁`, native: `繁體中文`, english: G(`Chinese (Traditional)`) },
  { id: `ja`, code: `JA`, native: `日本語`, english: G(`Japanese`) },
  { id: `ko`, code: `KO`, native: `한국어`, english: G(`Korean`) },
  { id: `hi`, code: `HI`, native: `हिन्दी`, english: G(`Hindi`) },
  { id: `kn`, code: `KN`, native: `ಕನ್ನಡ`, english: G(`Kannada`) },
  { id: `ar`, code: `AR`, native: `العربية`, english: G(`Arabic`) },
  { id: `he`, code: `HE`, native: `עברית`, english: G(`Hebrew`) },
];

var QM = (e) => ZM.find((t) => t.id === e) || ZM[0];

var $M = ZM.filter((e) => Wj.includes(e.id));

var eN = [
  { label: G(`Learn`), icon: `book`, active: !0 },
  { label: G(`Challenges`), icon: `puzzle` },
  { label: G(`Sandbox`), icon: `boxes` },
  { label: G(`Case Files`), icon: `clipboard` },
];

var tN = {
  warn: { icon: `alert`, title: G(`Watch out`) },
  tip: { icon: `bulb`, title: G(`Good to know`) },
  insight: { icon: `sparkles`, title: G(`Key idea`) },
  next: { icon: `arrowRight`, title: G(`Coming up`) },
};

var nN = {
  req: [`<i class="lg lg--req"></i>`, G(`request`)],
  res: [`<i class="lg lg--res"></i>`, G(`response`)],
  slow: [`<i class="lg lg--slow"></i>`, G(`slow request`)],
  queue: [`<i class="lg lg--slow"></i>`, G(`waiting`)],
  heavy: [`<i class="lg lg--heavy"></i>`, G(`heavy request`)],
  mine: [`<i class="lg lg--mine"></i>`, G(`Alice’s request`)],
  write: [`<i class="lg lg--write"></i>`, G(`write`)],
  kill: [`<i class="lg lg--kill"></i>`, G(`invalidate`)],
  msg: [`<i class="lg lg--msg"></i>`, G(`message`)],
  poison: [`<i class="lg lg--poison"></i>`, G(`readable`)],
  push: [`<i class="lg lg--push"></i>`, G(`server push`)],
  empty: [`<i class="lg lg--empty"></i>`, G(`encrypted`)],
  retry: [`<i class="lg lg--slow"></i>`, G(`retry`)],
  telemetry: [`<i class="lg lg--write"></i>`, G(`telemetry`)],
  attack: [`<i class="lg lg--poison"></i>`, G(`attacker`)],
  ping: [`<i class="lg lg--ping"></i>`, G(`health check`)],
  fail: [`<i class="lg lg--fail">×</i>`, G(`failed request`)],
  letter: [Y(`letter`), G(`readable message`)],
  sealed: [Y(`sealed`), G(`encrypted message`)],
  tampered: [Y(`tampered`), G(`changed on the way`)],
  pq: [Y(`pq`), G(`post-quantum sealed`)],
  malware: [Y(`malware`), G(`malware`)],
  key: [Y(`key`), G(`key`)],
  coin: [Y(`coin`), G(`coin`)],
  cert: [Y(`cert`), G(`certificate`)],
  card: [Y(`card`), G(`card details`)],
  cash: [Y(`cash`), G(`money`)],
  ether: [Y(`ether`), G(`ether`)],
  route: [Y(`route`), G(`route announcement`)],
  badroute: [Y(`badroute`), G(`false route`)],
  signal: [Y(`signal`), G(`radio signal`)],
  noise: [Y(`noise`), G(`jamming`)],
  power: [Y(`power`), G(`electricity`)],
  update: [Y(`update`), G(`software update`)],
  badupdate: [Y(`badupdate`), G(`faulty update`)],
  qubit: [Y(`qubit`), G(`qubit`)],
  bit: [Y(`bit`), G(`ordinary bits`)],
  prompt: [Y(`prompt`), G(`instruction`)],
  order: [Y(`order`), G(`hidden instruction`)],
  voice: [Y(`voice`), G(`real voice`)],
  fakevoice: [Y(`fakevoice`), G(`cloned voice`)],
  weights: [Y(`weights`), G(`model weights`)],
  badweights: [Y(`badweights`), G(`tampered model`)],
  bug: [Y(`bug`), G(`bug report`)],
  patch: [Y(`patch`), G(`fix`)],
  fuzz: [Y(`fuzz`), G(`random input`)],
  doc: [Y(`doc`), G(`document`)],
  baddoc: [Y(`baddoc`), G(`poisoned document`)],
  onion3: [Y(`onion3`), G(`three layers`)],
  onion2: [Y(`onion2`), G(`two layers`)],
  onion1: [Y(`onion1`), G(`one layer`)],
};

var rN = (e) => ZD(Math.round(e));

var Z = (e) => (typeof e == `number` ? rN(e) : e);

var iN = (e) => (e === `yes` ? `good` : e === `no` ? `bad` : e == null || e === `—` ? `none` : `warn`);

var aN = (e) =>
  [`no`, `none`, `detected`, `blocked`].includes(e)
    ? `good`
    : e === `yes` || e === `all`
      ? `bad`
      : e == null || e === `—`
        ? `none`
        : `warn`;

var oN = {
  eveReads: { label: G(`Eve can read`), icon: `eye`, fmt: Z, level: aN },
  malloryChanges: { label: G(`Mallory can change it`), icon: `skull`, fmt: Z, level: aN },
  authentic: { label: G(`Proves who sent it`), icon: `userCheck`, fmt: Z, level: iN },
  keys: { label: G(`Possible keys`), icon: `key`, fmt: Z },
  crackTime: {
    label: G(`Time to crack`),
    icon: `timer`,
    fmt: Z,
    level: (e) =>
      /universe|centur|millenni/.test(e)
        ? `good`
        : /second|minute|hour|day|instant|lookup|crossword/.test(e)
          ? `bad`
          : `none`,
  },
  guessRate: { label: G(`Guesses / second`), icon: `zap`, fmt: Z },
  roundTrips: {
    label: G(`Round trips`),
    icon: `replay`,
    fmt: Z,
    level: (e) => (typeof e == `number` ? (e <= 1 ? `good` : `warn`) : `none`),
  },
  exposed: {
    label: G(`Records exposed`),
    icon: `database`,
    fmt: Z,
    level: (e) => (e === 0 || e === `none` ? `good` : typeof e == `number` ? `bad` : `none`),
  },
  quantumSafe: { label: G(`Quantum-safe`), icon: `atom`, fmt: Z, level: iN },
  pwned: {
    label: G(`Machines pwned`),
    icon: `skull`,
    fmt: Z,
    level: (e) => (e === 0 ? `good` : typeof e == `number` ? `bad` : `none`),
  },
  lockedLinks: { label: G(`Locked connections`), icon: `lock`, fmt: Z },
  qubits: { label: G(`Qubits`), icon: `atom`, fmt: Z },
  stones: {
    label: G(`Stones intact`),
    icon: `layers`,
    fmt: Z,
    level: (e) => (typeof e == `string` ? (e.startsWith(`4`) ? `good` : `bad`) : `none`),
  },
  hops: {
    label: G(`Hands it passes`),
    icon: `route`,
    fmt: Z,
    level: (e) => (typeof e == `number` && e > 1 ? `warn` : `none`),
  },
  goalsMet: {
    label: G(`Goals met`),
    icon: `listChecks`,
    fmt: Z,
    level: (e) => (typeof e == `string` ? (e.startsWith(`5`) ? `good` : e.startsWith(`0`) ? `bad` : `warn`) : `none`),
  },
  digits: { label: G(`Number size`), icon: `hash`, fmt: Z },
  year: { label: G(`Year`), icon: `clock`, fmt: (e) => (typeof e == `number` ? String(Math.round(e)) : e) },
  pattern: { label: G(`Pattern shows`), icon: `eye`, fmt: Z, level: aN },
  digestBits: { label: G(`Fingerprint size`), icon: `fingerprint`, fmt: Z },
  collision: { label: G(`Collision found`), icon: `merge`, fmt: Z, level: aN },
  secretSent: { label: G(`Secret sent on the wire`), icon: `send`, fmt: Z, level: aN },
  eveKnows: { label: G(`Eve has`), icon: `eye`, fmt: Z },
  sharedKey: {
    label: G(`Shared secret`),
    icon: `key`,
    fmt: Z,
    level: (e) =>
      typeof e == `number` || e === `agreed` ? `good` : typeof e == `string` && /Mallory|Eve/.test(e) ? `bad` : `none`,
  },
  modulus: { label: G(`Public number n`), icon: `hash`, fmt: Z },
  keyBits: { label: G(`Key size`), icon: `key`, fmt: Z },
  effort: { label: G(`Computer time`), icon: `cpu`, fmt: Z },
  rsaEquiv: { label: G(`As strong as RSA`), icon: `scale`, fmt: Z },
  signedBy: {
    label: G(`Signed by`),
    icon: `fileKey`,
    fmt: Z,
    level: (e) =>
      typeof e != `string` || e === `—` ? `none` : /Mallory|stolen|nobody|hacked/.test(e) ? `bad` : `good`,
  },
  addressBar: {
    label: G(`Address bar`),
    icon: `lock`,
    fmt: Z,
    level: (e) =>
      typeof e != `string` || e === `—`
        ? `none`
        : /Not secure|warning/i.test(e)
          ? `bad`
          : /padlock/.test(e)
            ? `good`
            : `warn`,
  },
  certLifetime: { label: G(`Longest certificate life`), icon: `timer`, fmt: Z },
  forwardSecrecy: { label: G(`Forward secrecy`), icon: `shieldCheck`, fmt: Z, level: iN },
  dnsAnswer: {
    label: G(`DNS answer`),
    icon: `signpost`,
    fmt: Z,
    level: (e) =>
      typeof e != `string` || e === `—`
        ? `none`
        : /fake|Mallory/.test(e)
          ? `bad`
          : /real|checked|signed/.test(e)
            ? `good`
            : `warn`,
  },
  firstRequest: {
    label: G(`First request`),
    icon: `send`,
    fmt: Z,
    level: (e) =>
      typeof e != `string` || e === `—` ? `none` : /^http:/.test(e) ? `bad` : /^https/.test(e) ? `good` : `warn`,
  },
  airLock: {
    label: G(`Over the air`),
    icon: `wifi`,
    fmt: Z,
    level: (e) =>
      typeof e != `string` || e === `—` ? `none` : /^(open|WEP)/.test(e) ? `bad` : /WPA3/.test(e) ? `good` : `warn`,
  },
  deviceId: {
    label: G(`Phone’s Wi-Fi ID`),
    icon: `fingerprint`,
    fmt: Z,
    level: (e) =>
      typeof e != `string` || e === `—`
        ? `none`
        : /fixed|same/.test(e)
          ? `bad`
          : /random|new/.test(e)
            ? `good`
            : `warn`,
  },
  phoneLeaks: { label: G(`Phone gives away`), icon: `radio`, fmt: Z, level: aN },
  ivRepeats: { label: G(`Keystream repeats`), icon: `refresh`, fmt: Z, level: aN },
  guessWhere: {
    label: G(`Each guess needs`),
    icon: `cpu`,
    fmt: Z,
    level: (e) =>
      typeof e != `string` || e === `—`
        ? `none`
        : /offline|GPU/.test(e)
          ? `bad`
          : /router|online/.test(e)
            ? `good`
            : `warn`,
  },
  trafficVia: {
    label: G(`Alice’s traffic goes via`),
    icon: `route`,
    fmt: Z,
    level: (e) =>
      typeof e != `string` || e === `—`
        ? `none`
        : /Mallory/.test(e)
          ? `bad`
          : /phone|VPN|own/.test(e)
            ? `good`
            : `warn`,
  },
  stored: {
    label: G(`Site stores`),
    icon: `database`,
    fmt: Z,
    level: (e) =>
      typeof e != `string` || e === `—`
        ? `none`
        : /plain|encrypted|fast/.test(e)
          ? `bad`
          : /bcrypt|Argon2|public key/.test(e)
            ? `good`
            : `warn`,
  },
  actsAsAlice: { label: G(`Mallory can be Alice`), icon: `idCard`, fmt: Z, level: aN },
  cookieFlags: {
    label: G(`Cookie flags`),
    icon: `shieldCheck`,
    fmt: Z,
    level: (e) =>
      typeof e != `string` || e === `—` ? `none` : e === `none` ? `bad` : /SameSite/.test(e) ? `good` : `warn`,
  },
  sessionLife: { label: G(`Cookie lasts`), icon: `clock`, fmt: Z },
  secondFactor: {
    label: G(`Second factor`),
    icon: `smartphone`,
    fmt: Z,
    level: (e) =>
      typeof e != `string` || e === `—` ? `none` : /none|SMS/.test(e) ? `bad` : /key|passkey/.test(e) ? `good` : `warn`,
  },
  phishable: { label: G(`Can be phished`), icon: `mail`, fmt: Z, level: aN },
  appGets: {
    label: G(`The app gets`),
    icon: `key`,
    fmt: Z,
    level: (e) =>
      typeof e != `string` || e === `—`
        ? `none`
        : /password|everything|email/.test(e)
          ? `bad`
          : /limited|scoped|only/.test(e)
            ? `good`
            : `warn`,
  },
  inputAs: {
    label: G(`Input read as`),
    icon: `code`,
    fmt: Z,
    level: (e) =>
      typeof e != `string` || e === `—` ? `none` : /^data/.test(e) ? `good` : e === `code` ? `bad` : `warn`,
  },
  canRead: {
    label: G(`Mallory can read`),
    icon: `eye`,
    fmt: Z,
    level: (e) =>
      typeof e != `string` || e === `—`
        ? `none`
        : /^nothing|product/.test(e)
          ? `good`
          : /every|first|admin/.test(e)
            ? `bad`
            : `warn`,
  },
  scriptRuns: { label: G(`Mallory’s script runs`), icon: `code`, fmt: Z, level: aN },
  defence: {
    label: G(`Defence`),
    icon: `shieldCheck`,
    fmt: Z,
    level: (e) =>
      typeof e != `string` || e === `—` ? `none` : /none/.test(e) ? `bad` : /CSP|Trusted/.test(e) ? `good` : `warn`,
  },
  boundsChecked: {
    label: G(`Lengths checked`),
    icon: `listChecks`,
    fmt: Z,
    level: (e) =>
      typeof e != `string` || e === `—` ? `none` : /^always|^yes/.test(e) ? `good` : /^no/.test(e) ? `bad` : `warn`,
  },
  malGets: {
    label: G(`Mallory gets`),
    icon: `skull`,
    fmt: Z,
    level: (e) => (typeof e != `string` || e === `—` ? `none` : /^nothing|own/.test(e) ? `good` : `bad`),
  },
  knownTo: {
    label: G(`Bug known to`),
    icon: `eye`,
    fmt: Z,
    level: (e) =>
      typeof e != `string` || e === `—`
        ? `none`
        : /everyone|maker/.test(e)
          ? `good`
          : /attacker|seller|buyer|Mallory/.test(e)
            ? `bad`
            : `warn`,
  },
  fix: {
    label: G(`Fix`),
    icon: `refresh`,
    fmt: Z,
    level: (e) =>
      typeof e != `string` || e === `—`
        ? `none`
        : /^none/.test(e)
          ? `bad`
          : /installed|blocked/.test(e)
            ? `good`
            : `warn`,
  },
  poisoned: {
    label: G(`Update contains`),
    icon: `package`,
    fmt: Z,
    level: (e) =>
      typeof e != `string` || e === `—`
        ? `none`
        : /backdoor|malware|hole/.test(e)
          ? `bad`
          : /only|checked|nothing/.test(e)
            ? `good`
            : `warn`,
  },
  reach: { label: G(`Installed by`), icon: `users`, fmt: Z },
  elapsed: { label: G(`Time so far`), icon: `timer`, fmt: Z },
  moneyMoved: { label: G(`Money moved`), icon: `banknote`, fmt: Z },
  cardSends: {
    label: G(`Card sends`),
    icon: `creditCard`,
    fmt: Z,
    level: (e) =>
      typeof e != `string` || e === `—` ? `none` : /same/.test(e) ? `bad` : /one-time|fresh/.test(e) ? `good` : `warn`,
  },
  copyWorks: { label: G(`A copied card works`), icon: `layers`, fmt: Z, level: aN },
  readFrom: {
    label: G(`Card answers from`),
    icon: `radio`,
    fmt: Z,
    level: (e) =>
      typeof e != `string` || e === `—`
        ? `none`
        : /km|across|metres|anywhere/.test(e)
          ? `bad`
          : /cm/.test(e)
            ? `good`
            : `warn`,
  },
  terminalGets: {
    label: G(`Shop receives`),
    icon: `creditCard`,
    fmt: Z,
    level: (e) =>
      typeof e != `string` || e === `—` ? `none` : /token/.test(e) ? `good` : /real|full/.test(e) ? `warn` : `none`,
  },
  shopHolds: {
    label: G(`Shop holds`),
    icon: `database`,
    fmt: Z,
    level: (e) =>
      typeof e != `string` || e === `—`
        ? `none`
        : /^nothing|token|order/.test(e)
          ? `good`
          : /card|number/.test(e)
            ? `bad`
            : `warn`,
  },
  checkedBy: {
    label: G(`Buyer checked by`),
    icon: `userCheck`,
    fmt: Z,
    level: (e) =>
      typeof e != `string` || e === `—`
        ? `none`
        : /^nobody|^nothing/.test(e)
          ? `bad`
          : /bank|app/.test(e)
            ? `good`
            : `warn`,
  },
  ordered: { label: G(`Orders sent`), icon: `send`, fmt: Z },
  lostFor: {
    label: G(`Gone for good`),
    icon: `banknote`,
    fmt: Z,
    level: (e) =>
      typeof e != `string` || e === `—` ? `none` : /^[$€£]0|^none|^nothing|^traced|^recovered/.test(e) ? `good` : `bad`,
  },
  ledgers: { label: G(`Copies of the ledger`), icon: `book`, fmt: Z },
  doubleSpend: {
    label: G(`Paying twice`),
    icon: `layers`,
    fmt: Z,
    level: (e) =>
      typeof e != `string` || e === `—`
        ? `none`
        : /^works|Mallory|both/.test(e)
          ? `bad`
          : /refused|stopped|too costly|caught/.test(e)
            ? `good`
            : `warn`,
  },
  blocks: { label: G(`Blocks in the chain`), icon: `boxes`, fmt: Z },
  target: { label: G(`Hash must start with`), icon: `hash`, fmt: Z },
  rewrite: {
    label: G(`To change an old payment`),
    icon: `hammer`,
    fmt: Z,
    level: (e) => (typeof e != `string` || e === `—` ? `none` : /^nothing|^just|^one/.test(e) ? `bad` : `good`),
  },
  privKey: {
    label: G(`Private key`),
    icon: `key`,
    fmt: Z,
    level: (e) =>
      typeof e != `string` || e === `—`
        ? `none`
        : /stolen|leaked|guessable|swapped|lost|typed/.test(e)
          ? `bad`
          : /device|only you|paper|offline/.test(e)
            ? `good`
            : `warn`,
  },
  pubKey: {
    label: G(`Public key`),
    icon: `eye`,
    fmt: Z,
    level: (e) => (typeof e != `string` || e === `—` ? `none` : /hidden/.test(e) ? `good` : `warn`),
  },
  fee: { label: G(`Fee`), icon: `receipt`, fmt: Z },
  confirms: {
    label: G(`Confirmations`),
    icon: `listChecks`,
    fmt: Z,
    level: (e) => (typeof e != `string` || e === `—` ? `none` : /^0|^none/.test(e) ? `warn` : `good`),
  },
  contractHolds: { label: G(`Contract holds`), icon: `box`, fmt: Z },
  supply: {
    label: G(`Bitcoin in existence`),
    icon: `bitcoin`,
    fmt: Z,
    level: (e) => (typeof e != `string` || e === `—` ? `none` : /billion/.test(e) ? `bad` : `good`),
  },
  hashShare: {
    label: G(`Attacker’s hash power`),
    icon: `cpu`,
    fmt: Z,
    level: (e) =>
      typeof e != `string` || e === `—` ? `none` : /^([5-9]\d|100)%|more than half/.test(e) ? `bad` : `good`,
  },
  stolen: {
    label: G(`Stolen`),
    icon: `skull`,
    fmt: Z,
    level: (e) => (typeof e != `string` || e === `—` ? `none` : /^none|^nothing|^\$0/.test(e) ? `good` : `bad`),
  },
  signerSees: { label: G(`Signers saw`), icon: `eye`, fmt: Z },
  reallySigned: {
    label: G(`They really signed`),
    icon: `fileKey`,
    fmt: Z,
    level: (e) => (typeof e != `string` || e === `—` ? `none` : /Mallory|attacker|control/.test(e) ? `bad` : `good`),
  },
  routeTo: {
    label: G(`Traffic goes to`),
    icon: `route`,
    fmt: Z,
    level: (e) =>
      typeof e != `string` || e === `—`
        ? `none`
        : /Mallory|wrong|nowhere|hijack|lost|phishing/.test(e)
          ? `bad`
          : `good`,
  },
  originCheck: {
    label: G(`Route origin checked`),
    icon: `shieldCheck`,
    fmt: Z,
    level: (e) =>
      typeof e != `string` || e === `—`
        ? `none`
        : /^no|nobody|^none|unchecked/.test(e)
          ? `bad`
          : /RPKI|signed|valid|dropped/.test(e)
            ? `good`
            : `warn`,
  },
  cablesCut: {
    label: G(`Cables cut`),
    icon: `unplug`,
    fmt: Z,
    level: (e) => (typeof e != `string` || e === `—` ? `none` : /^0|^none/.test(e) ? `good` : `bad`),
  },
  modemsWiped: {
    label: G(`Satellite modems wiped`),
    icon: `wifi`,
    fmt: Z,
    level: (e) => (typeof e != `string` || e === `—` ? `none` : /^0|^none/.test(e) ? `good` : `bad`),
  },
  gpsSays: {
    label: G(`GPS says`),
    icon: `map`,
    fmt: Z,
    level: (e) =>
      typeof e != `string` || e === `—`
        ? `none`
        : /airport|wrong|spoofed|jammed|no fix|lost/.test(e)
          ? `bad`
          : /right|true|checked|signed/.test(e)
            ? `good`
            : `warn`,
  },
  smsGoesTo: {
    label: G(`Your SMS codes go to`),
    icon: `message`,
    fmt: Z,
    level: (e) => (typeof e != `string` || e === `—` ? `none` : /Mallory|attacker|criminal/.test(e) ? `bad` : `good`),
  },
  locationTo: {
    label: G(`Your location, known to`),
    icon: `map`,
    fmt: Z,
    level: (e) =>
      typeof e != `string` || e === `—`
        ? `none`
        : /anyone|Mallory|attacker|any carrier|spies/.test(e)
          ? `bad`
          : /only|your carrier/.test(e)
            ? `good`
            : `warn`,
  },
  homesDark: {
    label: G(`Homes without power`),
    icon: `bulb`,
    fmt: Z,
    level: (e) => (typeof e != `string` || e === `—` ? `none` : /^0|^none/.test(e) ? `good` : `bad`),
  },
  breakersBy: {
    label: G(`Breakers controlled by`),
    icon: `toggle`,
    fmt: Z,
    level: (e) => (typeof e != `string` || e === `—` ? `none` : /Mallory|attacker|malware/.test(e) ? `bad` : `good`),
  },
  rotorSpeed: {
    label: G(`Centrifuge speed`),
    icon: `gauge`,
    fmt: Z,
    level: (e) => (typeof e != `string` || e === `—` ? `none` : /1,410|2 Hz|wrong/.test(e) ? `bad` : `good`),
  },
  screenShows: { label: G(`Operators’ screens show`), icon: `eye`, fmt: Z },
  filesLocked: {
    label: G(`Files locked`),
    icon: `lock`,
    fmt: Z,
    level: (e) => (typeof e != `string` || e === `—` ? `none` : /^0|^none|^no /.test(e) ? `good` : `bad`),
  },
  backups: {
    label: G(`Backups`),
    icon: `database`,
    fmt: Z,
    level: (e) =>
      typeof e != `string` || e === `—`
        ? `none`
        : /encrypted|^none|deleted|online/.test(e)
          ? `bad`
          : /offline|safe|restored|intact/.test(e)
            ? `good`
            : `warn`,
  },
  pcsDown: {
    label: G(`PCs down`),
    icon: `power`,
    fmt: Z,
    level: (e) => (typeof e != `string` || e === `—` ? `none` : /^0|^none/.test(e) ? `good` : `bad`),
  },
  rollout: {
    label: G(`Update reached`),
    icon: `send`,
    fmt: Z,
    level: (e) => (typeof e != `string` || e === `—` ? `none` : /^100%|^all|^every/.test(e) ? `bad` : `good`),
  },
  aiTarget: { label: G(`AI is aimed at`), icon: `target`, fmt: Z },
  aiSpeedup: {
    label: G(`What AI adds`),
    icon: `zap`,
    fmt: Z,
    level: (e) =>
      typeof e != `string` || e === `—`
        ? `none`
        : /^none|^nothing|^no /.test(e)
          ? `good`
          : /^some|^a little/.test(e)
            ? `warn`
            : `bad`,
  },
  bugsFound: { label: G(`Bugs found`), icon: `bug`, fmt: Z },
  foundFirstBy: {
    label: G(`Found first by`),
    icon: `search`,
    fmt: Z,
    level: (e) => (typeof e != `string` || e === `—` ? `none` : /attacker|Mallory|criminal/.test(e) ? `bad` : `good`),
  },
  exploitIn: { label: G(`Time to exploit`), icon: `timer`, fmt: Z },
  callerIs: {
    label: G(`The caller really is`),
    icon: `user`,
    fmt: Z,
    level: (e) =>
      typeof e != `string` || e === `—` ? `none` : /Mallory|AI|fake|scammer|clone/.test(e) ? `bad` : `good`,
  },
  verifiedBy: {
    label: G(`Checked by`),
    icon: `userCheck`,
    fmt: Z,
    level: (e) => (typeof e != `string` || e === `—` ? `none` : /^nothing|^nobody|^no /.test(e) ? `bad` : `good`),
  },
  botObeys: {
    label: G(`The Bot obeys`),
    icon: `bot`,
    fmt: Z,
    level: (e) =>
      typeof e != `string` || e === `—` ? `none` : /Mallory|page|email|hidden|stranger|issue/.test(e) ? `bad` : `good`,
  },
  dataLeaked: {
    label: G(`Data leaked`),
    icon: `eyeOff`,
    fmt: Z,
    level: (e) => (typeof e != `string` || e === `—` ? `none` : /^no|^none|^0|^nothing/.test(e) ? `good` : `bad`),
  },
  trifecta: {
    label: G(`Lethal trifecta`),
    icon: `alert`,
    fmt: Z,
    level: (e) => (typeof e != `string` || e === `—` ? `none` : /^3/.test(e) ? `bad` : /^2/.test(e) ? `warn` : `good`),
  },
  agentCan: { label: G(`The agent can`), icon: `key`, fmt: Z },
  keyLasts: {
    label: G(`Its key lasts`),
    icon: `hourglass`,
    fmt: Z,
    level: (e) => (typeof e != `string` || e === `—` ? `none` : /forever|never|year|month/.test(e) ? `bad` : `good`),
  },
  askFirst: {
    label: G(`Asks first before`),
    icon: `userCheck`,
    fmt: Z,
    level: (e) => (typeof e != `string` || e === `—` ? `none` : /^nothing|^none|^never/.test(e) ? `bad` : `good`),
  },
  modelFile: {
    label: G(`The model file`),
    icon: `file`,
    fmt: Z,
    level: (e) =>
      typeof e != `string` || e === `—`
        ? `none`
        : /runs code|malicious|tampered|unsigned/.test(e)
          ? `bad`
          : /safetensors|signed|verified|weights only/.test(e)
            ? `good`
            : `warn`,
  },
  poisonShare: {
    label: G(`Poisoned training data`),
    icon: `database`,
    fmt: Z,
    level: (e) => (typeof e != `string` || e === `—` ? `none` : /^0$|^none/.test(e) ? `good` : `bad`),
  },
  backdoor: {
    label: G(`Backdoor`),
    icon: `bug`,
    fmt: Z,
    level: (e) => (typeof e != `string` || e === `—` ? `none` : /^none|^no |removed|found/.test(e) ? `good` : `bad`),
  },
  weightsHeldBy: {
    label: G(`Weights held by`),
    icon: `lock`,
    fmt: Z,
    level: (e) =>
      typeof e != `string` || e === `—`
        ? `none`
        : /anyone|leaked|public|Mallory|everyone|rival|insider/.test(e)
          ? `bad`
          : `good`,
  },
  securityLevel: { label: G(`Security level`), icon: `shield`, fmt: Z },
  amplitudes: { label: G(`Amplitudes held`), icon: `layers`, fmt: Z },
  readout: { label: G(`Reading it gives`), icon: `eye`, fmt: Z },
  rightOdds: {
    label: G(`Chance of the right answer`),
    icon: `target`,
    fmt: Z,
    level: (e) =>
      typeof e != `string` || e === `—` ? `none` : /^(100|9\d)%/.test(e) ? `good` : /^0%/.test(e) ? `bad` : `warn`,
  },
  factorN: { label: G(`Number to factor`), icon: `hash`, fmt: Z },
  period: { label: G(`Period`), icon: `refresh`, fmt: Z },
  factors: {
    label: G(`Factors found`),
    icon: `split`,
    fmt: Z,
    level: (e) => (typeof e == `string` && /×/.test(e) ? `bad` : `none`),
  },
  searchSteps: { label: G(`Steps to find it`), icon: `search`, fmt: Z },
  errorRate: { label: G(`Error rate`), icon: `alert`, fmt: Z },
  logical: { label: G(`Logical qubits`), icon: `shieldCheck`, fmt: Z },
  runTime: { label: G(`Running time`), icon: `timer`, fmt: Z },
  bitsFactored: { label: G(`Number factored`), icon: `hash`, fmt: Z },
  scales: { label: G(`Does it scale?`), icon: `trendingUp`, fmt: Z, level: iN },
  shelfLife: { label: G(`Secret must last`), icon: `hourglass`, fmt: Z },
  btcExposed: {
    label: G(`Coins exposed`),
    icon: `bitcoin`,
    fmt: Z,
    level: (e) => (typeof e != `string` || e === `—` ? `none` : /^(0|none)/.test(e) ? `good` : `bad`),
  },
  sigSize: { label: G(`Signature size`), icon: `file`, fmt: Z },
  dims: { label: G(`Dimensions`), icon: `boxes`, fmt: Z },
  noise: { label: G(`Noise added`), icon: `waves`, fmt: Z },
  bestAttack: {
    label: G(`Best known attack`),
    icon: `hammer`,
    fmt: Z,
    level: (e) =>
      typeof e != `string` || e === `—`
        ? `none`
        : /instant|second|minute|hour|easy|laptop|weekend|works/.test(e)
          ? `bad`
          : /2\^|longer|hopeless|nothing|none|no speed/.test(e)
            ? `good`
            : `warn`,
  },
  sharedKey: {
    label: G(`Shared key`),
    icon: `key`,
    fmt: Z,
    level: (e) =>
      typeof e != `string` || e === `—`
        ? `none`
        : /match|agreed|same/.test(e)
          ? `good`
          : /wrong|differ|leak/.test(e)
            ? `bad`
            : `none`,
  },
  wireBytes: { label: G(`Bytes sent`), icon: `package`, fmt: Z },
  helloBytes: { label: G(`Key share sent (bytes)`), icon: `package`, fmt: Z },
  pqShare: { label: G(`Browser traffic post-quantum`), icon: `trendingUp`, fmt: Z },
  certSize: { label: G(`Signature data per handshake`), icon: `scroll`, fmt: Z },
  inventory: { label: G(`Crypto found so far`), icon: `listChecks`, fmt: Z },
  deadline: { label: G(`Deadline`), icon: `flag`, fmt: Z },
  migrated: { label: G(`Systems migrated`), icon: `packageCheck`, fmt: Z },
  threat: { label: G(`Threat on stage`), icon: `target`, fmt: Z },
  holding: { label: G(`Systems with no red`), icon: `shieldCheck`, fmt: Z },
  serverReads: { label: G(`The server can read`), icon: `server`, fmt: Z, level: aN },
  keysChecked: { label: G(`Keys checked by`), icon: `fingerprint`, fmt: Z },
  trustIn: { label: G(`You are trusting`), icon: `scale`, fmt: Z },
  linkedBy: { label: G(`Who can link you to the site`), icon: `eye`, fmt: Z },
  foothold: {
    label: G(`Attackers have reached`),
    icon: `keyhole`,
    fmt: Z,
    level: (e) => (typeof e != `string` || e === `—` ? `none` : e === `none` || /no further/.test(e) ? `good` : `bad`),
  },
  realKeys: {
    label: G(`Keys it can really make`),
    icon: `key`,
    fmt: Z,
    level: (e) => (typeof e == `string` ? (/2¹²⁸|2²⁵⁶|astronomical/.test(e) ? `good` : `bad`) : `none`),
  },
};

var sN = {
  get(e, t) {
    try {
      return JSON.parse(localStorage.getItem(`wks:${e}`)) ?? t;
    } catch {
      return t;
    }
  },
  set(e, t) {
    try {
      localStorage.setItem(`wks:${e}`, JSON.stringify(t));
    } catch {}
  },
};

var Q = {
  lessonId: null,
  step: 0,
  done: new Set(sN.get(`done`, []).filter((e) => f(e))),
  open: new Set(),
  metrics: {},
  recent: sN.get(`recent`, []).filter((e) => f(e.lessonId)),
  progressOpen: sN.get(`progressOpen`, !1),
  reveal: null,
  outline: !1,
};

var $ = (e) => document.querySelector(e);

var cN = (e) => {
  let t = e.lastIndexOf(` `);
  return t < 0 ? `<span>${e}</span>` : `${e.slice(0, t)} <span>${e.slice(t + 1)}</span>`;
};

document.querySelector(`#app`).innerHTML = `
  <div class="window">
    <header class="topbar">
      <button class="menu-btn" id="menu-btn" type="button" data-t-aria="Open the course menu" aria-label="Open the course menu" aria-expanded="false" aria-controls="sidebar">${i(`menu`, { size: 19, stroke: 2.2 })}</button>
      <a class="brand" href="#/" aria-label="${Ej} — home">
        <svg class="logo" width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
          <path d="M10.2 14.2V10.4A5.8 5.8 0 0 1 21.8 10.4V14.2" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>
          <rect x="5.4" y="13.6" width="21.2" height="15.4" rx="3.4" fill="#f6cd82" stroke="currentColor" stroke-width="1.8"/>
          <circle cx="16" cy="19.8" r="2.2" fill="currentColor"/>
          <path d="M16 21.2V24.6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
        <span class="brand__name">${cN(Ej)}</span>
      </a>
      ${`<nav class="nav">
        ${eN.map((e) => `<button class="nav__item ${e.active ? `btn-pop is-active` : ``}" type="button" data-nav="${e.label}">${i(e.icon, { size: 17 })}<span data-t="${e.label}">${e.label}</span></button>`).join(``)}
      </nav>`}
      <button class="search" id="search-open" type="button" data-t-aria="Search the course" aria-label="Search the course" aria-keyshortcuts="${Qj === `⌘K` ? `Meta+K` : `Control+K`}">
        ${i(`search`, { size: 16, stroke: 2 })}
        <span class="search__hint" data-t="Search lessons & concepts…">Search lessons & concepts…</span>
        <kbd>${Qj}</kbd>
      </button>
      <div class="lang">
        <button class="lang__btn" id="lang-btn" type="button" aria-haspopup="menu" aria-expanded="false" aria-label="Language: English">
          ${i(`globe`, { size: 16, stroke: 2 })}<span class="lang__code">EN</span>${i(`chevronDown`, { size: 14, stroke: 2.2, cls: `lang__chev` })}
        </button>
        <div class="lang__menu${$M.length > 6 ? ` lang__menu--wide` : ``}" id="lang-menu" role="menu" data-t-aria="Language" aria-label="Language" style="--rows:${Math.ceil($M.length / 2)}" hidden>
          <div class="lang__head" data-t="Language">Language</div>
          <div class="lang__grid">
            ${$M
              .map(
                (
                  e,
                ) => `<button class="lang__item ${e.id === `en` ? `is-on` : ``}" type="button" role="menuitemradio" aria-checked="${e.id === `en`}" data-lang="${e.id}">
                <span class="lang__tile">${e.id === `en` ? i(`check`, { size: 14, stroke: 3 }) : e.code}</span>
                <span class="lang__names"><b dir="auto" lang="${e.id}">${e.native}</b><span data-t="${e.english}">${e.english}</span></span>
              </button>`,
              )
              .join(``)}
          </div>
        </div>
      </div>
      <button class="theme-btn" id="theme-btn" type="button"></button>
      <a class="credit" href="https://x.com/DilumSanjaya" target="_blank" rel="noopener" data-t-title="Dilum Sanjaya on X" title="Dilum Sanjaya on X">
        <span class="credit__x" aria-hidden="true"><svg width="13" height="13" viewBox="0 0 24 24"><path fill="currentColor" d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg></span>
        <span class="credit__text"><small data-t="designed by">designed by</small><b><span>@DilumSanjaya</span></b></span>
      </a>
    </header>

    <div class="body">
      <aside class="sidebar" id="sidebar" data-t-aria="Course" aria-label="Course">
        ${`<nav class="drawer-nav">
          ${eN.map((e) => `<button class="nav__item ${e.active ? `btn-pop is-active` : ``}" type="button" data-nav="${e.label}">${i(e.icon, { size: 16 })}<span data-t="${e.label}">${e.label}</span></button>`).join(``)}
        </nav>`}
        <div class="tree-root">
          <svg width="22" height="18" viewBox="0 0 20 16" aria-hidden="true"><path d="M1 3a2 2 0 0 1 2-2h4.3l2 2.2H17a2 2 0 0 1 2 2V13a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2Z" fill="currentColor"/></svg>
          <span data-t="Course">Course</span>
          <span class="tree-root__meta" data-t="{n} lessons" data-n="${d.length}">${d.length} lessons</span>
          <button class="drawer-close" id="drawer-close" type="button" data-t-aria="Close the course menu" aria-label="Close the course menu">${i(`close`, { size: 18, stroke: 2.2 })}</button>
        </div>
        <nav class="course" id="course"></nav>
        <section class="card progress" id="progress"></section>
        <div class="drawer-foot">
          <button class="lang__btn" id="lang-btn-2" type="button" aria-haspopup="menu" aria-label="Language: English">${i(`globe`, { size: 16, stroke: 2 })}<span class="lang__code">English</span></button>
          <a class="credit" href="https://x.com/DilumSanjaya" target="_blank" rel="noopener" data-t-title="Dilum Sanjaya on X" title="Dilum Sanjaya on X">
        <span class="credit__x" aria-hidden="true"><svg width="13" height="13" viewBox="0 0 24 24"><path fill="currentColor" d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg></span>
        <span class="credit__text"><small data-t="designed by">designed by</small><b><span>@DilumSanjaya</span></b></span>
      </a>
        </div>
      </aside>
      <div class="drawer-backdrop" id="drawer-backdrop"></div>

      <main class="sheet">
        <div class="lesson-head" id="head"></div>
        <section class="card stage">
          <div class="stage__hud" id="hud"></div>
          <div class="stage__tools">
            <button class="tool tool--fit" id="fit" data-t-title="Back to the whole diagram (0)" title="Back to the whole diagram (0)" hidden>${i(`zoomOut`, { size: 15, stroke: 2 })}<span data-t="Fit">Fit</span></button>
            <button class="tool" id="replay" data-t-title="Replay this step (R)" title="Replay this step (R)">${i(`replay`, { size: 15, stroke: 2 })}<span data-t="Replay">Replay</span></button>
            <button class="tool" id="pause" title="Pause traffic (Space)">${i(`pause`, { size: 15, stroke: 2 })}<span>Pause</span></button>
            <button class="tool tool--expand" id="expand" title="Full screen" aria-label="Show the diagram full screen">${i(`expand`, { size: 15, stroke: 2 })}</button>
          </div>
          <div class="stage__canvas" id="canvas"></div>
          <div class="stage__legend" id="legend"></div>
          <div class="stage__step" id="stage-step">
            <button class="btn-ghost" id="fs-back" type="button" data-t-aria="Back" aria-label="Back">${i(`arrowLeft`, { size: 15, stroke: 2.2 })}</button>
            <div class="stage__step-text"><small id="fs-count"></small><b id="fs-title"></b></div>
            <button class="btn-pop btn-next" id="fs-next" type="button"><span class="btn-next__label" data-t="Next">Next</span>${i(`arrowRight`, { size: 15, stroke: 2.2 })}</button>
          </div>
          <div class="stage__turn" aria-hidden="true">${i(`smartphone`, { size: 15, stroke: 2 })}<span data-t="Turn sideways for a bigger view">Turn sideways for a bigger view</span></div>
        </section>
        <section class="card timeline" id="timeline"></section>
      </main>

      <aside class="rail">
        <section class="card guide" id="guide"></section>
        <section class="card goals" id="goals"></section>
      </aside>
    </div>

  </div>`;

var lN = new Tj($(`#canvas`));

lN.onCards = (e) => document.documentElement.classList.toggle(`cards-inline`, !e);

var uN = (e) =>
  Q.done.has(e)
    ? i(`circleCheck`, { size: 16, stroke: 2, cls: `lesson__mark lesson__mark--done` })
    : i(bD[e] ? `file` : `lock`, { size: 15, stroke: 1.5, cls: `lesson__mark` });

function dN() {
  (($(`#course`).innerHTML = c
    .map(
      (e) => `
      <section class="mod" data-mod="${e.id}">
        <button class="mod__head" data-mod="${e.id}" aria-expanded="false">
          ${i(`chevronRight`, { size: 15, stroke: 2.2, cls: `mod__chev` })}
          ${r(e.color)}
          <span class="mod__title" title="${K(e.title)}">${e.num}. ${K(e.title)}</span>
          <span class="mod__count"></span>
        </button>
        <div class="mod__body"><div class="mod__clip">
          <ul class="mod__lessons">
            ${e.lessons
              .map((e) => {
                let t = !!bD[e.id],
                  n = `<span class="lesson__markbox">${uN(e.id)}</span><span class="lesson__title" title="${K(e.title)}">${K(e.title)}</span>`;
                return `<li class="lesson ${t ? `` : `is-soon`}" data-lesson="${e.id}">
                  ${t ? `<a href="#/${e.id}/1">${n}</a>` : `<span title="${K(`{blurb} (coming soon)`, { blurb: K(e.blurb) }).replace(/"/g, `&quot;`)}">${n}</span>`}
                </li>`;
              })
              .join(``)}
          </ul>
        </div></div>
      </section>`,
    )
    .join(``)),
    ($(`#progress`).innerHTML = `
    <button class="progress__head" type="button" aria-expanded="false" aria-controls="progress-body">
      <span class="eyebrow">${K(`Progress`)}</span>
      <span class="progress__pct"></span>
      ${i(`chevronRight`, { size: 14, stroke: 2.2, cls: `progress__chev` })}
    </button>
    <div class="progress__body" id="progress-body"><div class="progress__clip">
      <div class="bar"><span></span></div>
      <ul class="progress__list">
        ${l.map((e) => `<li data-mod="${e.id}"><span class="check">${i(`check`, { size: 11, stroke: 3 })}</span><span class="progress__label">${K(e.title)}</span><span class="progress__count"></span></li>`).join(``)}
      </ul>
    </div></div>`));
}

function fN() {
  for (let e of c) {
    let t = $(`#course .mod[data-mod="${e.id}"]`),
      n = Q.open.has(e.id);
    (t.classList.toggle(`is-open`, n), t.querySelector(`.mod__head`).setAttribute(`aria-expanded`, n));
    let r = e.lessons.filter((e) => Q.done.has(e.id)).length;
    t.querySelector(`.mod__count`).textContent = `${r}/${e.lessons.length}`;
    for (let n of e.lessons) {
      let e = t.querySelector(`.lesson[data-lesson="${n.id}"]`),
        r = n.id === Q.lessonId;
      (e.classList.toggle(`is-current`, r), e.querySelector(`a`)?.classList.toggle(`btn-pop`, r));
      let i = Q.done.has(n.id);
      e.dataset.done !== String(i) &&
        ((e.dataset.done = i), (e.querySelector(`.lesson__markbox`).innerHTML = uN(n.id)));
    }
  }
  let e = d.length,
    t = d.filter((e) => Q.done.has(e.id)).length,
    n = Math.round((t / e) * 100),
    r = $(`#progress`);
  (r.classList.toggle(`is-open`, Q.progressOpen),
    r.querySelector(`.progress__head`).setAttribute(`aria-expanded`, Q.progressOpen),
    (r.querySelector(`.progress__pct`).textContent = `${t} / ${e}`),
    (r.querySelector(`.bar span`).style.width = `${Math.max(n, 2)}%`));
  for (let e of l) {
    let t = r.querySelector(`li[data-mod="${e.id}"]`),
      n = e.lessons.filter((e) => Q.done.has(e.id)).length,
      i = n === e.lessons.length,
      a = t.querySelector(`.check`);
    (a.classList.toggle(`is-on`, i),
      a.classList.toggle(`is-part`, !i && n > 0),
      (t.querySelector(`.progress__count`).textContent = `${n}/${e.lessons.length}`));
  }
}

function pN(e, t) {
  let n = 0;
  for (let r = e; r && r !== t; r = r.offsetParent) n += r.offsetTop;
  return n;
}

var mN = 0;

function hN(e, t = !1) {
  let n = f(e);
  if (!n) return;
  (!Q.open.has(n.module.id) || Q.open.size > 1) && ((Q.open = new Set([n.module.id])), fN());
  let r = $(`#course`),
    i = r.querySelector(`.lesson[data-lesson="${e}"]`);
  cancelAnimationFrame(mN);
  let a = r.scrollTop,
    o = performance.now(),
    s = () => {
      let e = pN(i, r),
        n = r.scrollHeight - r.clientHeight,
        o = (e) => Math.max(0, Math.min(n, e));
      return t
        ? o(e - 6)
        : e >= a + 4 && e + i.offsetHeight <= a + r.clientHeight - 4
          ? a
          : o(e < a ? e - 6 : e + i.offsetHeight - r.clientHeight + 10);
    },
    c = (e) => {
      let t = Math.min(1, (e - o) / 640),
        n = t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
      ((r.scrollTop = a + (s() - a) * n), t < 1 && (mN = requestAnimationFrame(c)));
    };
  mN = requestAnimationFrame(c);
}

(dN(),
  $(`#course`).addEventListener(`click`, (e) => {
    let t = e.target.closest(`.mod__head`);
    if (!t) return;
    let n = t.dataset.mod;
    ((Q.open = Q.open.has(n) ? new Set() : new Set([n])), fN());
  }),
  $(`#course`).addEventListener(`wheel`, () => cancelAnimationFrame(mN), { passive: !0 }),
  $(`#progress`).addEventListener(`click`, (e) => {
    e.target.closest(`.progress__head`) &&
      ((Q.progressOpen = !Q.progressOpen), sN.set(`progressOpen`, Q.progressOpen), fN());
  }));

var gN = { beginner: G(`Beginner`), intermediate: G(`Intermediate`), advanced: G(`Advanced`) };

function _N(e, t) {
  (($(`#head`).innerHTML = `
    <div class="crumb">${t.module.num}. ${K(t.module.title)} <span>/</span> ${K(`Lesson {n} of {total}`, { n: t.index, total: t.of })}</div>
    <div class="lesson-head__row">
      <h1 class="title">${e.title}</h1>
      <div class="tags">
        <span class="tag tag--sand">${i(`clock`, { size: 13, stroke: 2 })}${K(`{n} min`, { n: e.minutes })}</span>
        <span class="tag tag--mint">${i(`signal`, { size: 13, stroke: 2 })}${K(gN[e.level] || e.level)}</span>
        <span class="tag tag--violet">${i(`listOrdered`, { size: 13, stroke: 2 })}${K(`{n} steps`, { n: e.steps.length })}</span>
      </div>
    </div>
    <p class="subtitle" title="${e.summary.replace(/"/g, `&quot;`)}">${e.summary}</p>`),
    yN());
}

function vN(e, t) {
  if (!e) return;
  e.style.fontSize = ``;
  let n = e.scrollWidth / e.clientWidth;
  if (!(n > 1.002)) return;
  let r = parseFloat(getComputedStyle(e).fontSize);
  e.style.fontSize = `${(r * Math.max(t, 1 / n) - 0.05).toFixed(2)}px`;
}

function yN() {
  (vN($(`#head .title`), 0.8), vN($(`#head .subtitle`), 0.88));
}

function bN(e) {
  $(`#legend`).innerHTML = e.legend
    .map((e) => {
      let [t, n] = Array.isArray(e) ? e : [e, K(nN[e][1])];
      return `<span>${nN[t][0]}${n}</span>`;
    })
    .join(``);
}

function xN(e) {
  let t = e.steps.length;
  $(`#timeline`).innerHTML = `
    <div class="timeline__head">
      <span class="eyebrow">${K(`In this lesson`)}</span>
      <span class="timeline__count" id="tl-count"></span>
    </div>
    <div class="timeline__track" style="--n:${t}">
      <div class="timeline__rail"><span id="tl-fill"></span></div>
      <ol class="timeline__steps">
        ${e.steps
          .map(
            (e, t) => `<li><button data-step="${t}" title="${e.title}">
              <span class="timeline__dot chapter-dot--${o[e.chapter].tone}">${t + 1}</span>
              <span class="timeline__label">${e.short}</span>
            </button></li>`,
          )
          .join(``)}
      </ol>
    </div>`;
}

function SN(e, t) {
  let n = e.steps.length;
  (document.querySelectorAll(`.timeline__steps li`).forEach((e, n) => {
    (e.classList.toggle(`is-current`, n === t), e.classList.toggle(`is-done`, n < t));
  }),
    ($(`#tl-fill`).style.width = `${(t / (n - 1)) * 100}%`),
    ($(`#tl-count`).textContent = K(`Step {n} of {total}`, { n: t + 1, total: n })),
    CN());
}

function CN() {
  let e = document.querySelector(`.timeline__steps`);
  if (!e) return;
  let t = e.clientWidth / Math.max(1, e.children.length);
  $(`#timeline`).classList.toggle(`is-tight`, t > 0 && t < 70);
}

$(`#timeline`).addEventListener(`click`, (e) => {
  let t = e.target.closest(`[data-step]`);
  t && MN(Q.lessonId, +t.dataset.step);
  let n = e.target.closest(`[data-mod]`);
  n && BN(n.dataset.mod);
});

var wN = (e) => {
  let t = e.startsWith(`+`) ? `add` : e.startsWith(`−`) || e.startsWith(`-`) ? `del` : `mod`;
  return `<li class="chg chg--${t}"><b>${{ add: `+`, del: `−`, mod: `~` }[t]}</b><span>${e.slice(2)}</span></li>`;
};

function TN(e) {
  let t = Object.values(e.scene.entities).find((e) => e.type === `panel`);
  if (!t) return ``;
  let n = Sk.panel({ ...Ck.panel, ...t, x: 0, y: 0, z: 0, dx: 0, dy: 0, lift: 0 }),
    { w: r, h: i } = n.size;
  return `<svg viewBox="-2 -2 ${r + 6} ${i + 8}" width="${r + 6}" role="img" aria-label="${t.title.replace(/"/g, `&quot;`)}">${qD(zk(n.over))}</svg>`;
}

var EN = (e) => {
  let t = TN(e);
  return t ? `<figure class="guide__card">${t}</figure>` : ``;
};

var DN = /^<(p|ul|ol|table|div|figure|pre|h\d)\b/i;

function ON(e, t) {
  let n = e.steps[t],
    r = e.steps.length,
    a = o[n.chapter],
    s = t === r - 1,
    c = p(e.id),
    l = c && bD[c.id],
    u,
    d = c ? K(c.title) : ``;
  u = s
    ? l
      ? d.length <= 15
        ? K(`Next: {title}`, { title: d })
        : d
      : K(`Finish lesson`)
    : K(`Next: {title}`, { title: e.steps[t + 1].short });
  let f = n.callout
      ? `<div class="callout callout--${n.callout.kind}">
         <div class="callout__icon">${i(tN[n.callout.kind].icon, { size: 16, stroke: 2 })}</div>
         <div><div class="callout__title">${K(tN[n.callout.kind].title)}</div><p>${n.callout.text}</p></div>
       </div>`
      : ``,
    m = n.changes?.length
      ? `<div class="changes"><div class="eyebrow">${K(`What changed`)}</div><ul>${n.changes.map(wN).join(``)}</ul></div>`
      : ``;
  (($(`#guide`).innerHTML = `
    <div class="guide__meta">
      <span class="eyebrow">${K(`Step {n} / {total}`, { n: t + 1, total: r })}</span>
      <div class="guide__meta-end"><span class="chapter chapter--${a.tone}">${K(a.label)}</span></div>
    </div>
    <div class="guide__content">
      <h2 class="guide__title">${n.title}</h2>
      <div class="guide__body">${n.body.map((e) => (DN.test(e) ? e : `<p>${e}</p>`)).join(``)}</div>
      ${EN(n)}
      ${f}
      ${m}
    </div>
    <div class="guide__nav">
      <button class="btn-ghost" id="back" ${t === 0 ? `disabled` : ``}>${i(`arrowLeft`, { size: 15, stroke: 2.2 })}${K(`Back`)}</button>
      <button class="btn-pop btn-next${u.length > 21 ? ` is-long` : ``}" id="next" title="${s && l ? K(`Next lesson: {title}`, { title: d }) : ``}"><span class="btn-next__label">${u}</span>${i(s && !l ? `check` : `arrowRight`, { size: 15, stroke: 2.2 })}</button>
    </div>
    <div class="guide__hint">${i(`keyboard`, { size: 14, stroke: 1.8 })}<span><kbd>←</kbd> <kbd>→</kbd> ${K(`step`)} · <kbd>R</kbd> ${K(`replay`)} · <kbd>Space</kbd> ${K(`pause`)}</span></div>`),
    kM && $(`#guide .guide__meta-end`).append(sP),
    ($(`#fs-count`).textContent = K(`Step {n} / {total}`, { n: t + 1, total: r })),
    ($(`#fs-title`).textContent = n.title),
    ($(`#fs-back`).disabled = t === 0),
    ($(`#fs-next`).disabled = s && !l),
    ($(`#back`).onclick = () => MN(e.id, t - 1)),
    ($(`#next`).onclick = () => {
      s ? l && MN(c.id, 0) : MN(e.id, t + 1);
    }),
    $(`#goals`)
      .querySelectorAll(`li`)
      .forEach((n, r) => {
        let i = t >= e.goals[r].step;
        (n.classList.toggle(`is-hit`, i), n.querySelector(`.check`).classList.toggle(`is-on`, i));
      }));
}

function kN(e) {
  $(`#goals`).innerHTML = `
    <div class="eyebrow">${K(`You’ll learn`)}</div>
    <ul>${e.goals.map((e) => `<li><span class="check">${i(`check`, { size: 11, stroke: 3 })}</span>${e.text}</li>`).join(``)}</ul>`;
}

function AN(e) {
  (($(`#hud`).innerHTML = e.metrics
    .map(
      (e) => `<div class="chip" data-k="${e}">
        <span class="chip__label">${i(oN[e].icon, { size: 12, stroke: 2 })}${K(oN[e].label)}</span>
        <span class="chip__value">–</span>
      </div>`,
    )
    .join(``)),
    (Q.metrics = {}));
}

function jN(e, t, n) {
  for (let r of e.metrics) {
    let i = oN[r],
      a = (t) => (typeof t == `string` && e.t ? e.t(t) : i.fmt(t)),
      o = document.querySelector(`.chip[data-k="${r}"]`),
      s = o.querySelector(`.chip__value`),
      c = t[r],
      l = Q.metrics[r];
    ((o.dataset.level = i.level ? i.level(c) : `none`), (Q.metrics[r] = c));
    let u = l !== void 0 && l !== c;
    u && n && (o.classList.remove(`is-changed`), o.offsetWidth, o.classList.add(`is-changed`));
    let d = o.offsetWidth;
    ((o.style.width = ``), (s.textContent = a(c)));
    let f = o.offsetWidth,
      p = n && typeof l == `number` && typeof c == `number` && l !== c;
    if (
      (n && u && !p && (s.classList.remove(`is-swap`), s.offsetWidth, s.classList.add(`is-swap`)),
      !n || (!p && d === f))
    ) {
      o.anim = null;
      continue;
    }
    (p && (s.textContent = a(l)), (o.style.width = `${d}px`));
    let m = (o.anim = {}),
      h = performance.now(),
      g = p ? 900 : 480,
      _ = (e) => {
        if (o.anim !== m) return;
        let t = Math.min(1, (e - h) / g),
          n = 1 - (1 - t) ** 3;
        (p && (s.textContent = i.fmt(l + (c - l) * n)),
          (o.style.width = `${d + (f - d) * n}px`),
          t < 1 ? requestAnimationFrame(_) : ((o.style.width = ``), (s.textContent = a(c))));
      };
    requestAnimationFrame(_);
  }
}

function MN(e, t) {
  location.hash = `#/${e}/${t + 1}`;
}

function NN() {
  let e = /^#\/([\w-]+)\/(\d+)$/.exec(location.hash);
  if (e && bD[e[1]] && f(e[1])) {
    let t = bD[e[1]].steps.length;
    return { lessonId: e[1], step: Math.max(0, Math.min(t - 1, e[2] - 1)) };
  }
  let t = sN.get(`last`, null);
  if (t && bD[t.lessonId] && f(t.lessonId)) return t;
  let n = d.find((e) => bD[e.id]);
  return { lessonId: n ? n.id : null, step: 0 };
}

var PN = null;

var FN = (e) => Zj(bD[e]);

function IN() {
  let { lessonId: e, step: t } = NN();
  if (!e) return VN();
  if (!Jj(e)) {
    Yj(e).then(() => NN().lessonId === e && IN());
    return;
  }
  let n = FN(e),
    r = f(e),
    i = e !== Q.lessonId,
    a = Q.step;
  if (
    ((Q.lessonId = e),
    (Q.step = t),
    sN.set(`last`, { lessonId: e, step: t }),
    (Q.recent = [{ lessonId: e, step: t }, ...Q.recent.filter((t) => t.lessonId !== e)].slice(0, 8)),
    sN.set(`recent`, Q.recent),
    t === n.steps.length - 1 && !Q.done.has(e) && (Q.done.add(e), sN.set(`done`, [...Q.done])),
    i)
  ) {
    ((Q.open = new Set([r.module.id])), _N(n, r), bN(n), xN(n), AN(n), kN(n));
    for (let e of [$(`#head`), $(`#legend`), $(`#timeline`), $(`#hud`), $(`#goals`)])
      (e.classList.remove(`is-fresh`), e.offsetWidth, e.classList.add(`is-fresh`));
    (lN.clear(), lN.frame(n.steps.map((e) => e.scene)), lN.goTo(n.steps[t].scene));
  } else t !== a && lN.goTo(n.steps[t].scene);
  (fN(), Q.reveal ? hN(e, !0) : i && hN(e, !1), (Q.reveal = null), SN(n, t));
  let o = i || a == null ? 0 : Math.sign(t - a),
    s = o ? $(`#guide .guide__content`) : null,
    c = s && s.cloneNode(!0),
    l = s && {
      top: s.offsetTop,
      left: s.offsetLeft,
      width: s.offsetWidth,
      height: s.offsetHeight,
      scroll: s.scrollTop,
    };
  ($(`#guide`)
    .querySelectorAll(`.guide__ghost`)
    .forEach((e) => e.remove()),
    ON(n, t),
    jN(n, Object.assign({}, ...n.steps.slice(0, t + 1).map((e) => e.metrics || {})), !i),
    NP(),
    setTimeout(NP, 950),
    LN(o));
  let u = $(`#guide .guide__content`);
  (u.style.setProperty(`--slide`, `${o * 36}px`), u.classList.remove(`is-in`), u.offsetWidth, u.classList.add(`is-in`));
  let d = $(`#guide .guide__meta .chapter`);
  (o && PN !== n.steps[t].chapter && (d.style.setProperty(`--slide`, `${o * 14}px`), d.classList.add(`is-in`)),
    (PN = n.steps[t].chapter),
    c &&
      ((c.className = `guide__content guide__ghost`),
      (c.style.cssText = `top:${l.top}px;left:${l.left}px;width:${l.width}px;height:${l.height}px;--slide:${-o * 36}px`),
      $(`#guide`).appendChild(c),
      (c.scrollTop = l.scroll),
      setTimeout(() => c.remove(), 200)),
    (document.title = `${n.title} · ${Ej}`),
    xP());
}

window.addEventListener(`hashchange`, IN);

function LN(e) {
  if (!e || document.documentElement.dataset.layout !== `stack`) return;
  let t = $(`.stage`);
  if (t.classList.contains(`is-full`)) return;
  let n =
      getComputedStyle(t).position === `sticky`
        ? t.getBoundingClientRect().bottom
        : $(`.topbar`).getBoundingClientRect().bottom,
    r = $(`#guide`).getBoundingClientRect().top;
  if (r < n - 1) {
    let e = window.matchMedia(`(prefers-reduced-motion: reduce)`).matches;
    window.scrollBy({ top: r - n - 10, behavior: e ? `auto` : `smooth` });
  }
}

var RN = {
  metrics: [`eveReads`],
  values: { eveReads: `no` },
  legend: [
    [`mine`, `Alice’s traffic`],
    [`empty`, `what Eve records: noise, for now`],
  ],
  scene: {
    entities: {
      alice: v(0, -14, { label: `Alice · café Wi-Fi` }),
      router: m(0, -3, { s: 3, h: 30, color: `slab`, glyph: `wifi`, label: [] }),
      bank: m(0, 8, { glyph: `building`, label: [`Bank`] }),
      eve: v(-12, 1, {
        label: `Eve · recording`,
        tags: [{ text: `can’t read it… yet`, tone: `amber`, icon: `hourglass` }],
      }),
    },
    links: {
      ar: _(`alice`, `router`, [`alice`, `router`], { heads: `both` }),
      rb: _(`router`, `bank`, [`router`, `bank`], { heads: `both`, label: `encrypted` }),
      re: _(`router`, `eve`, [`router`, `eve`], { style: `dashed` }),
    },
    flows: [
      { route: [`ar`, `rb`], kind: `mine`, rate: 0.9, bounce: !0 },
      { route: [`re`], kind: `empty`, rate: 0.9 },
    ],
  },
};

var zN = [
  G(`How the locks under the internet work: AES, hashes, RSA and elliptic curves`),
  G(`What protects a website, a card payment and a Bitcoin transfer`),
  G(`How power grids, phone networks and undersea cables get attacked`),
  G(`What AI can and can’t break, and the new attacks on AI itself`),
  G(`Why quantum computers threaten RSA, how close they are, and the fix (X25519MLKEM768)`),
];

function BN(e) {
  let t = c.find((t) => t.id === e);
  t &&
    (document.documentElement.dataset.layout !== `desktop` && FP(!0),
    (Q.open = new Set([e])),
    fN(),
    hN(t.lessons[0].id, !0));
}

function VN() {
  if (Q.outline) return;
  ((Q.outline = !0), (Q.lessonId = null));
  let e = d.filter((e) => bD[e.id]).length;
  (($(`#head`).innerHTML = `
    <div class="crumb">${K(`Course outline`)}</div>
    <div class="lesson-head__row">
      <h1 class="title">${K(`What could break it?`)}</h1>
      <div class="tags">
        <span class="tag tag--sand">${i(`layers`, { size: 13, stroke: 2 })}${K(`{n} modules`, { n: l.length })}</span>
        <span class="tag tag--mint">${i(`listOrdered`, { size: 13, stroke: 2 })}${K(`{n} lessons`, { n: d.length })}</span>
        <span class="tag tag--violet">${i(`clock`, { size: 13, stroke: 2 })}${K(`{n} ready`, { n: e })}</span>
      </div>
    </div>
    <p class="subtitle">${K(`How the world is kept secure, from the first secret codes to Bitcoin, AI and quantum computers, step by step.`)}</p>`),
    yN(),
    bN(RN),
    AN(RN),
    jN(RN, RN.values, !1),
    ($(`#timeline`).innerHTML = `
    <div class="timeline__head">
      <span class="eyebrow">${K(`Modules`)}</span>
      <span class="timeline__count">${K(`{n} lessons`, { n: d.length })}</span>
    </div>
    <div class="timeline__track" style="--n:${l.length}">
      <div class="timeline__rail"><span id="tl-fill" style="width:0"></span></div>
      <ol class="timeline__steps">
        ${l
          .map(
            (e, t) => `<li><button data-mod="${e.id}" title="${K(e.summary)}">
            <span class="timeline__dot">${t + 1}</span>
            <span class="timeline__label">${K(e.title)}</span>
          </button></li>`,
          )
          .join(``)}
      </ol>
    </div>`),
    CN(),
    ($(`#guide`).innerHTML = `
    <div class="guide__meta">
      <span class="eyebrow">${K(`Course outline`)}</span>
      <div class="guide__meta-end"><span class="chapter chapter--sand">${K(`Coming soon`)}</span></div>
    </div>
    <div class="guide__content is-in">
      <h2 class="guide__title">${K(`The first lessons are on their way`)}</h2>
      <div class="guide__body">
        <p>${K(`Every lesson is a diagram you step through, like the one here. Alice’s traffic to her bank is encrypted, so Eve, listening on the same café Wi-Fi, records only noise. For now: a big enough quantum computer could open those recordings years later.`)}</p>
        <p>${K(`The course starts from the basics and works up to Bitcoin, AI and quantum computers. The full outline is in the course menu, and lessons open there as they are written.`)}</p>
        
      </div>
    </div>
    <div class="guide__nav">
      <button class="btn-pop btn-next" id="next"><span class="btn-next__label">${K(`Browse the course`)}</span>${i(`arrowRight`, { size: 15, stroke: 2.2 })}</button>
    </div>`),
    kM && $(`#guide .guide__meta-end`).append(sP),
    ($(`#next`).onclick = () => BN(l[0].id)),
    ($(`#goals`).innerHTML = `
    <div class="eyebrow">${K(`You’ll learn`)}</div>
    <ul>${zN.map((e) => `<li><span class="check">${i(`check`, { size: 11, stroke: 3 })}</span>${K(e)}</li>`).join(``)}</ul>`));
  for (let e of [$(`#head`), $(`#legend`), $(`#timeline`), $(`#hud`), $(`#goals`)]) e.classList.add(`is-fresh`);
  (lN.clear(), lN.frame([RN.scene]), lN.goTo(RN.scene), fN(), (document.title = Ej), xP());
}

var HN = {
  Challenges: G(`Challenges are coming soon`),
  Sandbox: G(`Sandbox is coming soon`),
  "Case Files": G(`Case Files are coming soon`),
};

var UN = document.createElement(`div`);

((UN.className = `toast`),
  UN.setAttribute(`role`, `status`),
  UN.setAttribute(`aria-live`, `polite`),
  document.querySelector(`.window`).appendChild(UN));

var WN = 0;

function GN(e, t = `sparkles`) {
  ((UN.innerHTML = `
    <span class="toast__icon">${i(t, { size: 16, stroke: 2 })}</span>
    <b class="toast__text">${e}</b>`),
    UN.classList.remove(`is-on`),
    UN.offsetWidth,
    UN.classList.add(`is-on`),
    clearTimeout(WN),
    (WN = setTimeout(() => UN.classList.remove(`is-on`), 2800)));
}

document.querySelector(`.topbar`).addEventListener(`click`, (e) => {
  let t = e.target.closest(`[data-nav]`);
  if (!t || t.classList.contains(`is-active`)) return;
  let n = eN.find((e) => e.label === t.dataset.nav);
  GN(K(HN[t.dataset.nav] || G(`{name} is coming soon`), { name: K(t.dataset.nav) }), n ? n.icon : `sparkles`);
});

var KN = $(`#theme-btn`);

var qN = () => (document.documentElement.dataset.theme === `dark` ? `dark` : `light`);

function JN() {
  let e = qN() === `dark`;
  ((KN.innerHTML = i(e ? `sun` : `moon`, { size: 16, stroke: 2 })),
    KN.setAttribute(`aria-label`, K(e ? `Switch to light theme` : `Switch to dark theme`)),
    (KN.title = K(e ? `Light theme` : `Dark theme`)));
}

function YN() {
  document
    .querySelector(`meta[name="theme-color"]`)
    ?.setAttribute(
      `content`,
      getComputedStyle(document.documentElement).getPropertyValue(`--paper`).trim() || `#f4ebe0`,
    );
}

function XN(e) {
  ((document.documentElement.dataset.theme = e), sN.set(`scheme`, e), YN(), lN.retheme(), JN());
  let t = $(`#guide .guide__content .guide__card`);
  t && bD[Q.lessonId] && (t.innerHTML = TN(FN(Q.lessonId).steps[Q.step]));
}

(KN.addEventListener(`click`, () => {
  let e = qN() === `dark` ? `light` : `dark`,
    t = window.matchMedia(`(prefers-reduced-motion: reduce)`).matches;
  if (!document.startViewTransition || t) {
    XN(e);
    return;
  }
  let n = KN.getBoundingClientRect(),
    r = n.left + n.width / 2,
    i = n.top + n.height / 2,
    a = Math.hypot(Math.max(r, innerWidth - r), Math.max(i, innerHeight - i));
  document
    .startViewTransition(() => XN(e))
    .ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${r}px ${i}px)`, `circle(${a}px at ${r}px ${i}px)`] },
        { duration: 560, easing: `cubic-bezier(0.4, 0, 0.2, 1)`, pseudoElement: `::view-transition-new(root)` },
      );
    });
}),
  JN(),
  YN());

var ZN = $(`#lang-btn`);

var QN = $(`#lang-menu`);

var $N = 0;

function eP(e) {
  (e !== !QN.hidden || QN.classList.contains(`is-leaving`)) &&
    (clearTimeout($N),
    ZN.setAttribute(`aria-expanded`, e),
    ZN.classList.toggle(`is-open`, e),
    e
      ? ((QN.hidden = !1),
        QN.classList.remove(`is-leaving`),
        QN.offsetWidth,
        QN.classList.add(`is-open`),
        QN.querySelector(`.lang__item.is-on`)?.focus({ preventScroll: !0 }))
      : (QN.classList.remove(`is-open`),
        QN.classList.add(`is-leaving`),
        ($N = setTimeout(() => {
          ((QN.hidden = !0), QN.classList.remove(`is-leaving`));
        }, 160))));
}

var tP = () => !QN.hidden && QN.classList.contains(`is-open`);

(ZN.addEventListener(`click`, () => eP(!tP())),
  QN.addEventListener(`click`, (e) => {
    let t = e.target.closest(`[data-lang]`);
    t && (eP(!1), ZN.focus({ preventScroll: !0 }), WP(t.dataset.lang));
  }),
  document.addEventListener(`mousedown`, (e) => {
    tP() && !e.target.closest(`.lang, #lang-btn-2`) && eP(!1);
  }),
  QN.addEventListener(`keydown`, (e) => {
    let t = [...QN.querySelectorAll(`.lang__item`)],
      n = t.indexOf(document.activeElement),
      r = QN.classList.contains(`lang__menu--wide`) ? Math.ceil(t.length / 2) : 0,
      i = { ArrowDown: n + 1, ArrowUp: n - 1, ...(r ? { ArrowRight: n + r, ArrowLeft: n - r } : {}) }[e.key];
    if (e.key === `Escape`) (eP(!1), ZN.focus({ preventScroll: !0 }));
    else if (i !== void 0 && t[i]) t[i].focus();
    else return;
    (e.preventDefault(), e.stopPropagation());
  }));

var nP = DM({
  getState: () => ({ lessonId: Q.lessonId, step: Q.step, done: Q.done, recent: Q.recent }),
  lessons: () => u.map((e) => ({ meta: e, lesson: bD[e.id] && FN(e.id) })),
  prepare: () => Xj(u.filter((e) => bD[e.id]).map((e) => e.id)),
  onPick: (e, t) => {
    if (
      (!t && document.documentElement.dataset.layout !== `desktop` && FP(!0),
      !t || location.hash === t ? hN(e, !0) : (Q.reveal = e),
      !t)
    ) {
      let t = $(`#course .lesson[data-lesson="${e}"]`);
      (t.classList.remove(`is-found`), t.offsetWidth, t.classList.add(`is-found`));
    }
  },
});

$(`#search-open`).addEventListener(`click`, () => nP.open());

function rP() {
  let e = bD[Q.lessonId] && FN(Q.lessonId);
  if (!e) {
    (lN.clear(), lN.goTo(RN.scene));
    return;
  }
  let t = e.steps[Q.step - 1];
  (t ? lN.goTo(t.scene, { instant: !0 }) : lN.clear(), lN.goTo(e.steps[Q.step].scene));
}

function iP() {
  (($(`#pause`).innerHTML = lN.paused
    ? `${i(`play`, { size: 15, stroke: 2 })}<span>${K(`Play`)}</span>`
    : `${i(`pause`, { size: 15, stroke: 2 })}<span>${K(`Pause`)}</span>`),
    ($(`#pause`).title = lN.paused ? K(`Play traffic (Space)`) : K(`Pause traffic (Space)`)),
    $(`#pause`).classList.toggle(`is-on`, lN.paused));
}

function aP() {
  ((lN.paused = !lN.paused), iP());
}

(($(`#replay`).onclick = rP),
  ($(`#pause`).onclick = aP),
  window.addEventListener(`keydown`, (e) => {
    if (nP.isOpen() || tP() || DP() || e.target.closest(`input, textarea`)) return;
    let t = bD[Q.lessonId];
    t && e.key === `ArrowRight` && Q.step < t.steps.length - 1
      ? MN(Q.lessonId, Q.step + 1)
      : t && e.key === `ArrowLeft` && Q.step > 0
        ? MN(Q.lessonId, Q.step - 1)
        : e.key === `r` || e.key === `R`
          ? rP()
          : e.key === `0`
            ? lN.fit()
            : e.key === ` ` && (e.preventDefault(), aP());
  }));

var oP = {
  on: kM && sN.get(`speak`, !1),
  voices: sN.get(`voices`, sN.get(`voice`, null) ? { en: sN.get(`voice`, null) } : {}),
  waiting: !1,
};

var sP = document.createElement(`div`);

((sP.className = `speak`),
  (sP.innerHTML = `
  <button class="speak__btn" type="button" aria-pressed="false"></button>
  <button class="speak__voice" type="button" aria-haspopup="menu" aria-expanded="false"></button>
  <div class="voice-menu" role="menu" hidden></div>`));

var cP = sP.querySelector(`.speak__btn`);

var lP = sP.querySelector(`.speak__voice`);

var uP = sP.querySelector(`.voice-menu`);

var dP = (e) => String(e).replace(/[&<>"]/g, (e) => ({ "&": `&amp;`, "<": `&lt;`, ">": `&gt;`, '"': `&quot;` })[e]);

var fP = () => zD().split(`-u-`)[0];

var pP = () => IM(RD(), fP());

function mP() {
  let e = pP();
  return e.find((e) => e.voiceURI === oP.voices[RD()]) || e[0] || null;
}

var hP = ``;

function gP() {
  if (!kM) return;
  let e = oP.on && UM() === `paused`;
  (sP.classList.toggle(`is-paused`, e), $(`#guide`).classList.toggle(`is-paused`, e));
  let t = `${oP.on}|${e}|${RD()}`;
  if (t === hP) return;
  hP = t;
  let n = oP.on ? K(`Stop reading`) : K(`Read aloud`);
  ((cP.innerHTML = i(e ? `pause` : oP.on ? `volume2` : `volumeX`, { size: 14, stroke: 2 })),
    cP.classList.toggle(`is-on`, oP.on),
    cP.setAttribute(`aria-pressed`, oP.on),
    cP.setAttribute(`aria-label`, n),
    (cP.title = `${n} (L) · ${K(`Pause`)} / ${K(`Play`)} (P)`),
    (lP.innerHTML = i(`chevronDown`, { size: 12, stroke: 2.4, cls: `speak__chev` })),
    lP.setAttribute(`aria-label`, K(`Choose a voice`)),
    (lP.title = K(`Choose a voice`)),
    uP.setAttribute(`aria-label`, K(`Voice`)));
}

var _P = null;

function vP(e) {
  if (
    (_P?.classList.remove(`is-reading`),
    (_P = e && e.isConnected ? e : null),
    sP.classList.toggle(`is-speaking`, !!e),
    !_P)
  )
    return;
  _P.classList.add(`is-reading`);
  let t = $(`#guide .guide__content`);
  if (!t || t.scrollHeight <= t.clientHeight + 1) return;
  let n = pN(_P, t),
    r = _P.offsetHeight;
  if (n < t.scrollTop || n + r > t.scrollTop + t.clientHeight) {
    let e = window.matchMedia(`(prefers-reduced-motion: reduce)`).matches;
    t.scrollTo({ top: Math.max(0, n - 18), behavior: e ? `auto` : `smooth` });
  }
}

function yP() {
  let e = $(`#guide .guide__content`);
  if (!e) return [];
  let t = (e) => {
      if (!e) return ``;
      let t = e.cloneNode(!0);
      return (
        t.querySelectorAll(`sup`).forEach((e) => e.remove()),
        t.querySelectorAll(`br`).forEach((e) => e.replaceWith(` `)),
        t.textContent.trim()
      );
    },
    n = [],
    r = e.querySelector(`.guide__title`);
  r && n.push({ el: r, text: t(r) });
  for (let r of e.querySelectorAll(`.guide__body > *`))
    if (r.matches(`ul, ol`)) for (let e of r.children) n.push({ el: e, text: t(e) });
    else if (r.matches(`table`))
      for (let e of r.querySelectorAll(`tbody tr`)) {
        let [r, ...i] = [...e.cells].map(t).filter(Boolean);
        r && n.push({ el: e, text: i.length ? `${r}: ${i.join(`, `)}` : r });
      }
    else n.push({ el: r, text: t(r) });
  let i = e.querySelector(`.callout`);
  return (
    i && n.push({ el: i, text: `${t(i.querySelector(`.callout__title`))}: ${t(i.querySelector(`p`))}` }),
    n.filter((e) => e.text)
  );
}

function bP(e, t = !1) {
  (t && vP(null),
    KM(
      e,
      {
        voice: mP(),
        lang: fP(),
        onBlock: (e) => {
          (vP(e), gP());
        },
        onDone: () => {
          (vP(null), gP());
        },
        onBlocked: CP,
      },
      { paused: t },
    ),
    gP());
}

function xP() {
  oP.on && !oP.waiting && bP(yP(), UM() === `paused`);
}

function SP() {
  if (!oP.on) return wP(!0);
  let e = UM();
  (e === `speaking` ? JM() : e === `paused` ? YM() : bP(yP()), gP());
}

function CP() {
  if ((vP(null), oP.waiting)) return;
  oP.waiting = !0;
  let e = (t) => {
    (window.removeEventListener(`click`, e, !0),
      window.removeEventListener(`keydown`, e, !0),
      (oP.waiting = !1),
      (t.type === `keydown` && [`KeyL`, `KeyP`].includes(t.code)) || xP());
  };
  (window.addEventListener(`click`, e, !0), window.addEventListener(`keydown`, e, !0));
}

function wP(e) {
  ((oP.on = e), sN.set(`speak`, e), gP(), e ? ((oP.waiting = !1), xP()) : (GM(), vP(null), gP()));
}

function TP() {
  let e = pP(),
    t = mP(),
    n = e
      .map((e) => {
        let n = e === t;
        return `<button class="voice-menu__item ${n ? `is-on` : ``}" type="button" role="menuitemradio" aria-checked="${n}" data-voice="${dP(e.voiceURI)}">
        <span class="voice-menu__tick">${n ? i(`check`, { size: 12, stroke: 3 }) : ``}</span>
        <span class="voice-menu__names"><b dir="auto">${dP(e.name)}</b><span>${dP(e.lang.replace(/_/g, `-`))} · ${e.localService ? K(`on this device`) : K(`online`)}</span></span>
      </button>`;
      })
      .join(``);
  uP.innerHTML = `
    <div class="voice-menu__head">${K(`Voice`)}</div>
    ${e.length ? `<div class="voice-menu__list">${n}</div>` : `<p class="voice-menu__empty">${RD() === `en` ? K(`No English voice on this device. Your system’s speech settings can add one.`) : K(`No voice for this language on this device. Your system’s speech settings can add one.`)}</p>`}
    ${e.some((e) => !e.localService) ? `<p class="voice-menu__note">${K(`Online voices send the text to their provider to be spoken.`)}</p>` : ``}`;
}

var EP = 0;

var DP = () => !uP.hidden && uP.classList.contains(`is-open`);

function OP(e) {
  e !== DP() &&
    (clearTimeout(EP),
    lP.setAttribute(`aria-expanded`, e),
    e
      ? (TP(),
        (uP.hidden = !1),
        uP.classList.remove(`is-leaving`),
        uP.offsetWidth,
        uP.classList.add(`is-open`),
        (uP.querySelector(`.voice-menu__item.is-on`) || uP.querySelector(`.voice-menu__item`))?.focus({
          preventScroll: !0,
        }))
      : (uP.classList.remove(`is-open`),
        uP.classList.add(`is-leaving`),
        (EP = setTimeout(() => {
          ((uP.hidden = !0), uP.classList.remove(`is-leaving`));
        }, 160))));
}

kM &&
  (cP.addEventListener(`click`, () => wP(!oP.on)),
  lP.addEventListener(`click`, () => OP(!DP())),
  uP.addEventListener(`click`, (e) => {
    let t = e.target.closest(`[data-voice]`);
    if (t) {
      if (
        ((oP.voices = { ...oP.voices, [RD()]: t.dataset.voice }),
        sN.set(`voices`, oP.voices),
        OP(!1),
        lP.focus({ preventScroll: !0 }),
        XM({ voice: mP() }))
      )
        gP();
      else if (oP.on) xP();
      else {
        let e = yP()[0];
        e && bP([e]);
      }
    }
  }),
  uP.addEventListener(`keydown`, (e) => {
    let t = [...uP.querySelectorAll(`.voice-menu__item`)],
      n = t.indexOf(document.activeElement);
    if (e.key === `Escape`) (OP(!1), lP.focus({ preventScroll: !0 }));
    else if (e.key === `ArrowDown` && t[n + 1]) t[n + 1].focus();
    else if (e.key === `ArrowUp` && t[n - 1]) t[n - 1].focus();
    else return;
    (e.preventDefault(), e.stopPropagation());
  }),
  document.addEventListener(`mousedown`, (e) => {
    DP() && !sP.contains(e.target) && OP(!1);
  }),
  NM(() => {
    DP() && TP();
  }),
  window.addEventListener(`keydown`, (e) => {
    e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      nP.isOpen() ||
      tP() ||
      DP() ||
      e.target.closest(`input, textarea`) ||
      (e.code === `KeyL` || e.key === `l` || e.key === `L`
        ? wP(!oP.on)
        : (e.code === `KeyP` || e.key === `p` || e.key === `P`) && SP());
  }),
  gP());

var kP = { w: 1672, h: 920 };

var AP = document.querySelector(`.window`);

var jP = (e, t) => (e >= 1200 && t >= 560 ? `desktop` : e >= 960 && t >= 600 ? `tablet` : `stack`);

function MP() {
  let e = jP(window.innerWidth, window.innerHeight);
  if (((document.documentElement.dataset.layout = e), e === `desktop`)) {
    let e = Math.min(1, window.innerWidth / kP.w, window.innerHeight / kP.h);
    ((AP.style.zoom = e),
      (AP.style.width = `${window.innerWidth / e}px`),
      (AP.style.height = `${window.innerHeight / e}px`),
      FP(!1),
      LP(!1));
  } else (e !== `stack` && LP(!1), (AP.style.zoom = ``), (AP.style.width = ``), (AP.style.height = ``));
  (CN(), yN(), lN.refit(), NP());
}

function NP() {
  for (let e of [$(`#hud`), $(`#legend`)]) {
    if (!e) continue;
    let t = e.scrollWidth > e.clientWidth + 2 && e.scrollLeft + e.clientWidth < e.scrollWidth - 2;
    e.classList.toggle(`is-more`, t);
  }
}

($(`#hud`).addEventListener(`scroll`, NP, { passive: !0 }),
  $(`#legend`).addEventListener(`scroll`, NP, { passive: !0 }));

var PP = $(`#menu-btn`);

function FP(e) {
  e !== document.documentElement.classList.contains(`is-drawer`) &&
    (document.documentElement.classList.toggle(`is-drawer`, e),
    PP.setAttribute(`aria-expanded`, e),
    e
      ? (hN(Q.lessonId, !1), setTimeout(() => $(`#drawer-close`).focus({ preventScroll: !0 }), 50))
      : document.activeElement && $(`#sidebar`).contains(document.activeElement) && PP.focus({ preventScroll: !0 }));
}

(PP.addEventListener(`click`, () => FP(!0)),
  $(`#drawer-close`).addEventListener(`click`, () => FP(!1)),
  $(`#drawer-backdrop`).addEventListener(`click`, () => FP(!1)),
  $(`#lang-btn-2`).addEventListener(`click`, () => {
    (FP(!1), eP(!0));
  }),
  window.addEventListener(`hashchange`, () => FP(!1)),
  window.addEventListener(`keydown`, (e) => {
    e.key === `Escape` && document.documentElement.classList.contains(`is-drawer`) && !tP() && FP(!1);
  }),
  $(`#sidebar`).addEventListener(`click`, (e) => {
    let t = e.target.closest(`[data-nav]`);
    if (!t || t.classList.contains(`is-active`)) return;
    let n = eN.find((e) => e.label === t.dataset.nav);
    GN(K(HN[t.dataset.nav] || G(`{name} is coming soon`), { name: K(t.dataset.nav) }), n ? n.icon : `sparkles`);
  }));

var IP = $(`#expand`);

function LP(e) {
  let t = $(`.stage`);
  t.classList.contains(`is-full`) !== e &&
    (t.classList.toggle(`is-full`, e),
    document.documentElement.classList.toggle(`has-full`, e),
    t.classList.remove(`is-turn-hint`),
    e && window.innerHeight > window.innerWidth && (t.offsetWidth, t.classList.add(`is-turn-hint`)),
    BP(),
    lN.refit(),
    NP());
}

var RP = !1;

function zP() {
  let e = (
    screen.orientation?.type || (Math.abs(window.orientation || 0) === 90 ? `landscape` : `portrait`)
  ).startsWith(`landscape`);
  if (!(Math.min(screen.width, screen.height) < 520) || (document.documentElement.dataset.layout !== `stack` && !RP))
    return;
  let t = $(`.stage`).classList.contains(`is-full`);
  e && !t && !document.documentElement.classList.contains(`is-drawer`) && !document.querySelector(`.sx:not([hidden])`)
    ? ((RP = !0), LP(!0))
    : !e && t && RP && ((RP = !1), LP(!1));
}

(screen.orientation?.addEventListener
  ? screen.orientation.addEventListener(`change`, () => setTimeout(zP, 120))
  : window.addEventListener(`orientationchange`, () => setTimeout(zP, 120)),
  $(`#fs-back`).addEventListener(`click`, () => $(`#back`)?.click()),
  $(`#fs-next`).addEventListener(`click`, () => $(`#next`)?.click()));

function BP() {
  let e = $(`.stage`).classList.contains(`is-full`);
  ((IP.innerHTML = i(e ? `collapse` : `expand`, { size: 15, stroke: 2 })),
    (IP.title = K(e ? `Exit full screen` : `Full screen`)),
    IP.setAttribute(`aria-label`, K(e ? `Exit full screen` : `Show the diagram full screen`)));
}

(IP.addEventListener(`click`, () => {
  ((RP = !1), LP(!$(`.stage`).classList.contains(`is-full`)));
}),
  window.addEventListener(`keydown`, (e) => {
    e.key === `Escape` && $(`.stage`).classList.contains(`is-full`) && LP(!1);
  }),
  (lN.onSwipe = (e) => {
    let t = bD[Q.lessonId];
    if (!t) return;
    let n = Q.step + e;
    n >= 0 && n < t.steps.length && MN(Q.lessonId, n);
  }));

var VP = $(`#fit`);

((lN.onView = (e) => {
  VP.hidden = !e;
}),
  VP.addEventListener(`click`, () => lN.fit()),
  MP(),
  window.addEventListener(`resize`, MP));

function HP() {
  for (let e of document.querySelectorAll(`[data-t]`))
    e.textContent = K(e.dataset.t, e.dataset.n ? { n: e.dataset.n } : void 0);
  for (let e of document.querySelectorAll(`[data-t-aria]`)) e.setAttribute(`aria-label`, K(e.dataset.tAria));
  for (let e of document.querySelectorAll(`[data-t-title]`)) e.title = K(e.dataset.tTitle);
  (UP(), JN(), iP(), BP(), kM && gP());
}

function UP() {
  let e = QM(RD());
  (($(`#lang-btn .lang__code`).textContent = e.code), ($(`#lang-btn-2 .lang__code`).textContent = e.native));
  for (let t of [$(`#lang-btn`), $(`#lang-btn-2`)])
    t.setAttribute(`aria-label`, K(`Language: {name}`, { name: e.native }));
  for (let t of QN.querySelectorAll(`.lang__item`)) {
    let n = t.dataset.lang === e.id;
    (t.classList.toggle(`is-on`, n),
      t.setAttribute(`aria-checked`, n),
      (t.querySelector(`.lang__tile`).innerHTML = n ? i(`check`, { size: 14, stroke: 3 }) : QM(t.dataset.lang).code));
  }
}

async function WP(e) {
  e !== RD() &&
    Wj.includes(e) &&
    (kM && OP(!1),
    sN.set(`lang`, e),
    await qj(e),
    Q.lessonId && (await Yj(Q.lessonId)),
    HP(),
    dN(),
    nP.reset(),
    (Q.lessonId = null),
    (Q.outline = !1),
    IN());
}

function GP() {
  let e = new URLSearchParams(location.search).get(`lang`);
  if ((e && Wj.includes(e) && sN.set(`lang`, e), e)) {
    let e = new URL(location.href);
    (e.searchParams.delete(`lang`), history.replaceState(null, ``, e.pathname + e.search + e.hash));
  }
  return sN.get(`lang`, null) || document.documentElement.dataset.startLang || `en`;
}

async function KP() {
  let e = GP();
  if (e !== `en` && Wj.includes(e))
    try {
      await qj(e);
      let { lessonId: t } = NN();
      (t && (await Yj(t)), HP(), dN(), nP.reset());
    } catch {
      (await qj(`en`), HP(), dN(), nP.reset());
    }
  else document.documentElement.lang = `en`;
  (document.documentElement.removeAttribute(`data-lang-pending`), IN());
}

KP();
