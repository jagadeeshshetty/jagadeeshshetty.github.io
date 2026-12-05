// Read aloud: speech synthesis of the step text, voices per language.
// Ported from the reference's build; see AGENTS.md for how the files fit together.
"use strict";

var rm =
    { readAloud: !1 }.readAloud && typeof window < `u` && `speechSynthesis` in window ? window.speechSynthesis : null,
  im = !!rm && typeof window.SpeechSynthesisUtterance == `function`,
  am = [],
  om = new Set();

function sm() {
  am = rm.getVoices();
  for (let e of om) e();
}

im && (sm(), rm.addEventListener?.(`voiceschanged`, sm));

var cm = (e) => om.add(e),
  lm = {
    "zh-Hans": [`zh-cn`, `zh-sg`, `zh-hans`, `cmn-cn`, `cmn-hans`],
    "zh-Hant": [`zh-tw`, `zh-hk`, `zh-mo`, `zh-hant`, `cmn-tw`, `yue`],
    he: [`he`, `iw`],
    id: [`id`, `in`],
  },
  um = (e) =>
    String(e || ``)
      .replace(/_/g, `-`)
      .toLowerCase(),
  dm = (e, t) => {
    let n = um(e.lang);
    return (lm[t] || [t.toLowerCase()]).some((e) => n === e || n.startsWith(`${e}-`));
  };

function fm(e, t) {
  let n = um(t),
    r = (e) => (e.localService ? 0 : 4) + (um(e.lang) === n ? 0 : 2) + +!e.default;
  return am.filter((t) => dm(t, e)).sort((e, t) => r(e) - r(t) || e.name.localeCompare(t.name));
}

var pm = (e) =>
  e
    .replace(/[‎‏⁦-⁩]/g, ``)
    .replace(/\s*[→←⇒⇐↔↦]\s*/g, `, `)
    .replace(/\s+·\s+/g, `, `)
    .replace(/[✓✔✕✗]/g, ``)
    .replace(/\s+/g, ` `)
    .trim();

function mm(e, t) {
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

var hm = 0,
  gm = [],
  _m = 0,
  vm = null,
  ym = () => (vm ? (vm.paused ? `paused` : `speaking`) : `idle`);

function bm() {
  ((hm += 1), clearTimeout(_m), (gm = []), im && rm.cancel());
}

function xm() {
  (bm(), (vm = null));
}

function Sm(e, t, { paused: n = !1 } = {}) {
  if ((xm(), !im)) return;
  let r = e.flatMap((e) => mm(pm(e.text), t.lang).map((t) => ({ el: e.el, text: t })));
  r.length ? ((vm = { items: r, opts: t, pos: 0, paused: n }), n || Cm(0)) : t.onDone?.();
}

function Cm(e) {
  bm();
  let t = vm,
    n = hm,
    r = () => n === hm,
    { voice: i, lang: a, rate: o = 1, onBlock: s, onDone: c, onBlocked: l } = t.opts;
  ((t.paused = !1),
    (_m = setTimeout(() => {
      if (r()) {
        gm = t.items.slice(e).map((n, u) => {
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
              r() && d === t.items.length - 1 && ((gm = []), (vm = null), c?.());
            }),
            (f.onerror = (e) => {
              r() &&
                e.error !== `interrupted` &&
                e.error !== `canceled` &&
                (xm(), e.error === `not-allowed` ? l?.() : c?.());
            }),
            f
          );
        });
        for (let e of gm) rm.speak(e);
      }
    }, 90)));
}

function wm() {
  return ym() === `speaking` && (bm(), (vm.paused = !0), !0);
}

function Tm() {
  return ym() === `paused` && (Cm(vm.pos), !0);
}

function Em(e) {
  return vm ? (Object.assign(vm.opts, e), Cm(vm.pos), !0) : !1;
}

im && window.addEventListener(`pagehide`, () => rm.cancel());
