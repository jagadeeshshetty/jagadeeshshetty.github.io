// Search: the index over lessons, concepts and steps in every language, and the search palette.
// Ported from the reference's build; see AGENTS.md for how the files fit together.
"use strict";

var Op = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent) ? `⌘K` : `Ctrl K`,
  kp = { lesson: 6, concept: 5, step: 25 },
  Ap = [
    `a an the of to in on for and or is are be how what why when does do with vs versus my it by at as from into that this i`,
    `el la los las un una unos unas de del al y o u en es son ser que qué como cómo por para con sin se su sus lo le mi cuando cuándo donde dónde`,
    `os as um uma do da dos das no na nos nas e ou em é são por sem`,
    `le les une des du d l et est sont qui quoi comment pour par avec sans ce cette`,
    `il lo gli di della dello è sono che per senza`,
    `der die das den dem des ein eine einen und oder im ist sind wie was warum für mit ohne von zu zum zur`,
    `het een en of hoe wat waarom voor met zonder van te zijn`,
    `w na z do jak co czy dla jest się od po`,
    `ve veya bir bu ne nasıl neden için ile mi nedir`,
    `dan atau yang ke dari untuk dengan apa bagaimana adalah ini itu`,
    `là và của có một những các cho với như thế nào gì`,
    `ο η το οι τα ένα μια και ή σε του της των για με πώς τι είναι`,
    `и в на с по что как это для из к о а или не`,
    `і в на з по що як це для до та або не`,
    `का की के है और में से को एक क्या कैसे यह`,
    `في من على إلى و أو ما كيف هو هي هذا هذه عن مع`,
    `של ה ו ב ל מה איך זה עם על את או`,
  ],
  jp = { ł: `l`, ı: `i`, ß: `ss`, đ: `d`, ø: `o`, æ: `ae`, œ: `oe`, ς: `σ`, ى: `ي`, ة: `ه` },
  Mp = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー]/u,
  Np = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー]+/gu,
  Pp = (e) => Mp.test(e),
  Fp = {
    db: [`database`],
    dbs: [`database`],
    lb: [`balancer`],
    lbs: [`balancer`],
    k8s: [`kubernetes`],
    mq: [`queue`],
    msg: [`message`],
    msgs: [`message`],
    ws: [`websocket`],
    tx: [`transaction`],
    txn: [`transaction`],
    txns: [`transaction`],
    authn: [`authentication`],
    authz: [`authorization`],
    kv: [`keyvalue`],
    "2pc": [`twophase`],
    e2e: [`endtoend`],
    e2ee: [`endtoend`],
    perf: [`latency`, `performance`],
    ha: [`availability`],
    sso: [`single`],
    wal: [`writeahead`],
    lsm: [`logstructured`],
  },
  Ip = [
    D(`load balancer`),
    D(`cache`),
    D(`replication`),
    D(`consistent hashing`),
    D(`rate limit`),
    D(`websocket`),
    D(`sagas`),
    D(`quorum`),
  ],
  Lp = { amp: `&`, lt: `<`, gt: `>`, quot: `"`, apos: `'`, nbsp: ` ` },
  Rp = (e = ``) =>
    String(e)
      .replace(/<sup>[\s\S]*?<\/sup>/gi, ``)
      .replace(/<\/(li|tr)>/gi, ` · `)
      .replace(/<\/(p|td|th|div)>|<br\s*\/?>/gi, ` `)
      .replace(/<[^>]+>/g, ``)
      .replace(/&(#x?[0-9a-f]+|\w+);/gi, (e, t) =>
        t[0] === `#` ? String.fromCodePoint(t[1] === `x` ? parseInt(t.slice(2), 16) : +t.slice(1)) : (Lp[t] ?? e),
      )
      .replace(/(\s*·\s*)+$/, ``)
      .replace(/\s+/g, ` `)
      .trim(),
  zp = (e) => e.replace(/^[=!#] /, ``).replace(/\*\*/g, ``),
  Bp = (e) =>
    e
      .normalize(`NFKD`)
      .replace(/[\u0300-\u036f\u0591-\u05c7\u0640\u064b-\u065f\u0670]/g, ``)
      .normalize(`NFC`)
      .replace(/[’'‘`]/g, ``)
      .toLowerCase()
      .replace(/[łıßđøæœςىة]/g, (e) => jp[e]),
  Vp = new Set(Ap.join(` `).split(` `).map(Bp));

function Hp(e) {
  let t = Bp(e),
    n = [];
  for (let [e] of t.matchAll(/[\p{L}\p{M}\p{N}]+/gu)) {
    if (!Pp(e)) {
      n.push(e);
      continue;
    }
    let t = 0;
    for (let r of e.matchAll(Np)) {
      r.index > t && n.push(e.slice(t, r.index));
      let i = r[0];
      i.length === 1 && n.push(i);
      for (let e = 0; e + 1 < i.length; e++) n.push(i.slice(e, e + 2));
      t = r.index + i.length;
    }
    t < e.length && n.push(e.slice(t));
  }
  for (let e of t.match(/[\p{L}\p{M}\p{N}]+(?:[-–/][\p{L}\p{M}\p{N}]+)+/gu) || [])
    Pp(e) || n.push(e.replace(/[-–/]/g, ``));
  return n;
}

var Up = (e) => {
  if (e.length <= 4 || /\d/.test(e)) return e;
  let t = e.replace(/ies$/, `y`).replace(/(ing|ed|es|s|e)$/, ``);
  return t.length >= 3 ? t : e;
};

function Wp(e, t, n) {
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

function Gp(e, t, n, r) {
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

var Kp = (e) => String(e).replace(/&/g, `&amp;`).replace(/</g, `&lt;`).replace(/>/g, `&gt;`).replace(/"/g, `&quot;`);

function qp(e, t) {
  let n = [];
  if (!t || !t.size) return n;
  for (let r of e.matchAll(/[\p{L}\p{M}\p{N}’'‘`]+/gu)) t.has(Bp(r[0])) && n.push([r.index, r.index + r[0].length]);
  for (let r of t) if (Pp(r)) for (let t = e.indexOf(r); t >= 0; t = e.indexOf(r, t + 1)) n.push([t, t + r.length]);
  n.sort((e, t) => e[0] - t[0]);
  let r = [];
  for (let e of n) {
    let t = r[r.length - 1];
    t && e[0] <= t[1] ? (t[1] = Math.max(t[1], e[1])) : r.push([...e]);
  }
  return r;
}

function Jp(e, t) {
  let n = ``,
    r = 0;
  for (let [i, a] of qp(e, t)) ((n += `${Kp(e.slice(r, i))}<mark>${Kp(e.slice(i, a))}</mark>`), (r = a));
  return n + Kp(e.slice(r));
}

function Yp(e, t, n = 190) {
  let r = qp(e, t)[0]?.[0] ?? -1;
  if (r < 0 || r < 60) return e.length > n ? `${e.slice(0, e.lastIndexOf(` `, n))}…` : e;
  let i = e.lastIndexOf(` `, r - 34);
  i = i < 0 ? 0 : i + 1;
  let a = e.lastIndexOf(`. `, r);
  a >= 0 && a + 2 > i && a + 2 <= r && (i = a + 2);
  let o = i + n < e.length ? e.lastIndexOf(` `, i + n) : e.length,
    s = e.slice(i, o).replace(/^[\s·]+/, ``);
  return `${i ? `…` : ``}${s}${o < e.length ? `…` : ``}`;
}

function Xp(e, t) {
  let n = e.toLowerCase().indexOf(t.toLowerCase());
  if (n < 0) return e;
  let r = e.lastIndexOf(`. `, n),
    i = e.indexOf(`. `, n + t.length);
  return e.slice(r < 0 ? 0 : r + 2, i < 0 ? e.length : i + 1).trim();
}

function Zp(e) {
  let t = [],
    n = new Map(),
    r = 0;
  for (let { meta: i, lesson: a } of e)
    a &&
      (t.push({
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
          [O(i.module.title), 3, !0],
          [a.goals.map((e) => e.text).join(` `), 3, !0],
        ],
      }),
      a.steps.forEach((e, o) => {
        let s = e.body.map(Rp).join(` `),
          c = Object.values(e.scene.entities),
          l = c
            .filter((e) => e.type === `panel`)
            .map((e) =>
              [e.title, ...e.lines.map(zp), ...(e.bars || []).map((e) => `${e.label} ${e.note || ``}`)].join(` `),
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
            [Rp(e.callout?.text), 2, !0],
            [(e.changes || []).map((e) => e.replace(/^[+~−-]\s*/, ``)).join(` `), 1.5, !0],
            [l, 1.5, !0],
            [u, 1, !0],
            [a.title, 1, !1],
          ],
        });
        for (let t of e.body)
          for (let e of t.matchAll(/<span class="term">([\s\S]*?)<\/span>/g)) {
            let r = Rp(e[1]),
              s = Hp(r).map(Up).join(` `);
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
                  sentence: Xp(Rp(t), r),
                  lessons: new Set([a.id]),
                });
          }
      }));
  for (let e of n.values())
    t.push({
      kind: `concept`,
      lessonId: e.lessonId,
      step: e.step,
      order: r++,
      title: lr(e.term.charAt(0)) + e.term.slice(1),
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
    e.titleFold = Bp(e.title);
    let n = new Map();
    for (let [t, r, i] of e.fields)
      for (let e of Hp(t || ``)) {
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
    stems: a.map(Up),
    counts: {
      lessons: t.filter((e) => e.kind === `lesson`).length,
      steps: t.filter((e) => e.kind === `step`).length,
      concepts: n.size,
    },
  };
}

function Qp(e, t) {
  let n = new Map();
  if (
    ([t, ...(Fp[t] || [])].forEach((t, r) => {
      let i = Up(t),
        a = r ? 0.9 : 1;
      e.vocab.forEach((r, o) => {
        let s = Gp(r, e.stems[o], t, i) * a;
        s > (n.get(r) || 0) && n.set(r, s);
      });
    }),
    t.length >= 5 && ![...n.values()].some((e) => e >= 0.85))
  ) {
    let r = t.length >= 8 ? 2 : 1;
    for (let i of e.vocab) {
      if (i.length < t.length - r || n.get(i) >= 0.6) continue;
      let e = Wp(i, t, r);
      (e > r && i.length > t.length && (e = Wp(i.slice(0, t.length), t, r)), e <= r && n.set(i, e === 1 ? 0.6 : 0.45));
    }
  }
  return n;
}

function $p(e, t) {
  let n = [...new Set(Hp(t))],
    r = n.filter((e) => !Vp.has(e));
  if ((r.length && (n = r), !n.length)) return null;
  let i = n.map((t) => Qp(e, t)),
    a = new Set();
  for (let e of i) for (let t of e.keys()) a.add(t);
  let o = new Map();
  i.forEach((t, r) => {
    for (let [i, a] of t)
      for (let [t, s, c] of e.post.get(i)) {
        let e = o.get(t);
        e || o.set(t, (e = n.map(() => ({ s: 0, key: !1 }))));
        let i = a * s;
        (i > e[r].s && (e[r].s = i), c && (e[r].key = !0));
      }
  });
  let s = n.map(Pp),
    c = s.filter(Boolean).length,
    l = c <= 2 ? c : Math.ceil(c * 0.6),
    u = Bp(t).replace(/\s+/g, ` `).trim(),
    d = { lesson: [], concept: [], step: [] };
  for (let [t, n] of o) {
    if (n.some((e, t) => e.s === 0 && !s[t]) || !n.some((e) => e.key) || n.filter((e, t) => s[t] && e.s > 0).length < l)
      continue;
    let r = e.docs[t],
      i = n.reduce((e, t) => e + t.s, 0);
    (u.length > 2 && r.titleFold.includes(u) && (i += r.titleFold.startsWith(u) ? 12 : 8),
      r.titleFold === u && (i += 10),
      d[r.kind].push({ d: r, score: i }));
  }
  for (let e of Object.values(d)) e.sort((e, t) => t.score - e.score || e.d.order - t.d.order);
  return { found: d, matched: a };
}

var em = (e, t) => `#/${e}/${t + 1}`,
  tm = (e) => `${e.num} · ${O(e.title)}`;

function nm({ getState: e, onPick: t, lessons: n, prepare: a = () => Promise.resolve() }) {
  let c = document.createElement(`div`);
  ((c.className = `sx`),
    (c.hidden = !0),
    (c.innerHTML = `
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
    document.querySelector(`.window`).appendChild(c));
  let l = c.querySelector(`.sx__input`),
    u = c.querySelector(`.sx__list`),
    d = c.querySelector(`.sx__clear`),
    f = c.querySelector(`.sx__count`),
    p = null,
    m = null,
    h = [],
    g = 0,
    _ = !1,
    v = 0,
    y = `<kbd class="sx__enter">↵</kbd>`;
  function b(t, n, a, o) {
    let { done: s } = e(),
      c = o ?? tm(t.module),
      l = s.has(t.lessonId)
        ? i(`circleCheck`, { size: 16, stroke: 2, cls: `sx__done` })
        : `<span class="sx__steps">${Kp(O(`{n} steps`, { n: t.steps }))}</span>`;
    return `
      <a class="sx__item" role="option" id="sx-opt-${n}" data-i="${n}" href="${em(t.lessonId, t.step)}">
        <span class="sx__icon sx__icon--lesson">${r(t.module.color)}</span>
        <span class="sx__main">
          <span class="sx__title">${Jp(t.title, a)}${c ? `<span class="sx__meta">${Kp(c)}</span>` : ``}</span>
          <span class="sx__text">${Jp(t.text, a)}</span>
        </span>
        <span class="sx__side">${l}${y}</span>
      </a>`;
  }
  function x(e, t, n) {
    let r = `${e.lesson} · ${O(`step {n}`, { n: e.step + 1 })}${e.also ? ` · ${O(`+{n} more`, { n: e.also })}` : ``}`;
    return `
      <a class="sx__item" role="option" id="sx-opt-${t}" data-i="${t}" href="${em(e.lessonId, e.step)}">
        <span class="sx__icon sx__icon--concept">${i(`bookmark`, { size: 15, stroke: 2.1 })}</span>
        <span class="sx__main">
          <span class="sx__title">${Jp(e.title, n)}<span class="sx__meta">${Kp(r)}</span></span>
          <span class="sx__text">${Jp(Yp(e.text, n), n)}</span>
        </span>
        <span class="sx__side"><span class="sx__kind">${Kp(O(`Concept`))}</span>${y}</span>
      </a>`;
  }
  function ee(e, t, n) {
    let r = o[e.chapter] || o.insight;
    return `
      <a class="sx__item" role="option" id="sx-opt-${t}" data-i="${t}" href="${em(e.lessonId, e.step)}">
        <span class="sx__icon sx__icon--step chapter--${r.tone}">${e.step + 1}</span>
        <span class="sx__main">
          <span class="sx__title">${Jp(e.title, n)}<span class="sx__meta">${Kp(e.lesson)} · ${Kp(O(`step {n} of {total}`, { n: e.step + 1, total: e.steps }))}</span></span>
          <span class="sx__text">${Jp(Yp(e.text, n), n)}</span>
        </span>
        <span class="sx__side"><span class="sx__chip chapter--${r.tone}">${Kp(O(r.label))}</span>${y}</span>
      </a>`;
  }
  let S = (e, t, n = ``) =>
    `<div class="sx__group" role="presentation"><span>${Kp(e)}</span><span>${n || t}</span></div>`;
  function te() {
    let t = l.value;
    d.hidden = !t;
    let n = t.trim() ? $p(p, t) : null;
    h = [];
    let r = ``;
    if (n) {
      let { found: e, matched: i } = n,
        a = e.lesson.length + e.concept.length + e.step.length,
        o = (t, n) => (e[t].length ? e[t][0].score + n : -1),
        s = [
          [`lesson`, O(`Lessons`), b, o(`lesson`, 3)],
          [`concept`, O(`Concepts`), x, o(`concept`, 1)],
          [`step`, O(`Steps`), ee, o(`step`, 0)],
        ].sort((e, t) => t[3] - e[3]);
      for (let [t, n, a] of s) {
        let o = e[t];
        if (!o.length) continue;
        let s = o.slice(0, kp[t]);
        r += S(n, o.length, o.length > s.length ? O(`top {n} of {total}`, { n: s.length, total: o.length }) : ``);
        for (let { d: e } of s) ((r += a(e, h.length, i)), h.push(e));
      }
      (a ||
        (r = `
          <div class="sx__empty">
            <div class="sx__empty-title">${Kp(O(`Nothing matches “{q}”`, { q: t.trim() }))}</div>
            <p>${Kp(O(`Try a single word, or one of these:`))}</p>
            <div class="sx__chips">${Ip.map((e) => O(e))
              .map((e) => `<button type="button" data-q="${Kp(e)}">${Kp(e)}</button>`)
              .join(``)}</div>
          </div>`),
        (f.textContent = a === 1 ? O(`1 result`) : O(`{n} results`, { n: a })));
    } else {
      let { lessonId: t, recent: n, done: i } = e(),
        a = new Map(p.docs.filter((e) => e.kind === `lesson`).map((e) => [e.lessonId, e])),
        o = (e, t) => p.docs.find((n) => n.kind === `step` && n.lessonId === e && n.step === t),
        c = n.filter((e) => e.lessonId !== t && a.has(e.lessonId)).slice(0, 4);
      if (c.length) {
        r += S(O(`Recent`), c.length);
        for (let e of c) {
          let t = a.get(e.lessonId),
            n = o(e.lessonId, e.step),
            i = {
              ...t,
              step: e.step,
              text: n ? O(`Continue at step {n}: {title}`, { n: e.step + 1, title: n.title }) : t.text,
            };
          ((r += b(i, h.length, null, tm(t.module))), h.push(i));
        }
      }
      for (let e of s) {
        let t = e.lessons.map((e) => a.get(e.id)).filter(Boolean);
        if (t.length) {
          r += S(
            tm(e),
            t.length,
            O(`{n}/{total} done`, { n: t.filter((e) => i.has(e.lessonId)).length, total: t.length }),
          );
          for (let e of t) ((r += b(e, h.length, null, ``)), h.push(e));
        }
      }
      f.textContent = O(`{lessons} lessons · {steps} steps · {concepts} concepts`, p.counts);
    }
    ((u.innerHTML = r), (u.scrollTop = 0), ne(0, !1));
  }
  function ne(e, t = !0) {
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
  function re(e) {
    let n = h[e];
    if (!n) return;
    let r = em(n.lessonId, n.step);
    (ae(), t?.(n.lessonId, r), location.hash !== r && (location.hash = r));
  }
  function ie(e = ``) {
    if (_) l.select();
    else {
      if (((_ = !0), clearTimeout(v), (c.hidden = !1), (l.value = e), p)) te();
      else if (((u.innerHTML = `<div class="sx__empty"><p>${Kp(O(`Loading…`))}</p></div>`), !m)) {
        let e = (m = a().then(() => {
          m === e && ((m = null), (p = Zp(n())), _ && te());
        }));
      }
      (c.offsetWidth, c.classList.add(`is-open`), l.focus());
    }
  }
  function ae() {
    _ &&
      ((_ = !1),
      c.classList.remove(`is-open`),
      l.blur(),
      (v = setTimeout(() => {
        c.hidden = !0;
      }, 170)));
  }
  (l.addEventListener(`input`, () => p && te()),
    l.addEventListener(`keydown`, (e) => {
      if (e.key === `ArrowDown` || (e.key === `Tab` && !e.shiftKey) || (e.ctrlKey && e.key === `n`)) ne(g + 1);
      else if (e.key === `ArrowUp` || (e.key === `Tab` && e.shiftKey) || (e.ctrlKey && e.key === `p`)) ne(g - 1);
      else if (e.key === `PageDown`) ne(Math.min(h.length - 1, g + 6));
      else if (e.key === `PageUp`) ne(Math.max(0, g - 6));
      else if (e.key === `Enter`) re(g);
      else if (e.key === `Escape`) ae();
      else return;
      (e.preventDefault(), e.stopPropagation());
    }),
    d.addEventListener(`click`, () => {
      ((l.value = ``), te(), l.focus());
    }),
    c.querySelector(`.sx__dialog`).addEventListener(`mousedown`, (e) => {
      e.target !== l && e.preventDefault();
    }),
    u.addEventListener(`click`, (e) => {
      let t = e.target.closest(`[data-q]`);
      if (t) {
        ((l.value = t.dataset.q), te());
        return;
      }
      let n = e.target.closest(`.sx__item`);
      n && (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0 || (e.preventDefault(), re(+n.dataset.i)));
    }),
    u.addEventListener(`mousemove`, (e) => {
      let t = e.target.closest(`.sx__item`);
      t && +t.dataset.i !== g && ne(+t.dataset.i, !1);
    }),
    c.querySelector(`.sx__backdrop`).addEventListener(`mousedown`, ae),
    c.querySelector(`.sx__esc`).addEventListener(`click`, ae),
    window.addEventListener(
      `keydown`,
      (e) => {
        (e.metaKey || e.ctrlKey) && !e.altKey && e.key.toLowerCase() === `k`
          ? (e.preventDefault(), e.stopPropagation(), _ ? ae() : ie())
          : _
            ? (e.key === `Escape` && (e.preventDefault(), ae()), e.target !== l && e.stopPropagation())
            : e.key !== `/` ||
              e.metaKey ||
              e.ctrlKey ||
              e.altKey ||
              e.target.closest(`input, textarea, [contenteditable]`) ||
              (e.preventDefault(), ie());
      },
      !0,
    ));
  function C() {
    ((p = null), (m = null), oe());
  }
  function oe() {
    (c.querySelector(`.sx__dialog`).setAttribute(`aria-label`, O(`Search the course`)),
      (l.placeholder = O(`Search lessons, concepts, systems…`)),
      (d.textContent = O(`Clear`)),
      d.setAttribute(`aria-label`, O(`Clear search`)),
      c.querySelector(`.sx__esc`).setAttribute(`aria-label`, O(`Close search`)),
      u.setAttribute(`aria-label`, O(`Results`)));
    let e = c.querySelectorAll(`.sx__foot > span:not(.sx__count)`);
    ((e[0].lastChild.textContent = ` ${O(`move`)}`),
      (e[1].lastChild.textContent = ` ${O(`open`)}`),
      (e[2].lastChild.textContent = ` ${O(`close`)}`));
  }
  return (oe(), { open: ie, close: ae, isOpen: () => _, reset: C });
}
