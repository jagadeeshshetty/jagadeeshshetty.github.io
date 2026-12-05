// Languages: the list, loading a translation chunk, S() to translate, RTL helpers.
// Ported from the reference's build; see AGENTS.md for how the files fit together.
"use strict";

const vu = "protocol-explorer:lang",
  qt = [
    { code: "en", name: "English", short: "EN", html: "en" },
    {
      code: "es",
      name: "Español",
      short: "ES",
      html: "es",
      load: () => Chunks.load("es"),
    },
    {
      code: "pt",
      name: "Português",
      short: "PT",
      html: "pt-BR",
      tag: "pt",
      load: () => Chunks.load("pt"),
    },
    {
      code: "fr",
      name: "Français",
      short: "FR",
      html: "fr",
      load: () => Chunks.load("fr"),
    },
    {
      code: "it",
      name: "Italiano",
      short: "IT",
      html: "it",
      load: () => Chunks.load("it"),
    },
    {
      code: "de",
      name: "Deutsch",
      short: "DE",
      html: "de",
      load: () => Chunks.load("de"),
    },
    {
      code: "nl",
      name: "Nederlands",
      short: "NL",
      html: "nl",
      load: () => Chunks.load("nl"),
    },
    {
      code: "pl",
      name: "Polski",
      short: "PL",
      html: "pl",
      load: () => Chunks.load("pl"),
    },
    {
      code: "sq",
      name: "Shqip",
      short: "SQ",
      html: "sq",
      load: () => Chunks.load("sq"),
    },
    {
      code: "tr",
      name: "Türkçe",
      short: "TR",
      html: "tr",
      load: () => Chunks.load("tr"),
    },
    {
      code: "id",
      name: "Bahasa Indonesia",
      short: "ID",
      html: "id",
      load: () => Chunks.load("id"),
    },
    {
      code: "vi",
      name: "Tiếng Việt",
      short: "VI",
      html: "vi",
      load: () => Chunks.load("vi"),
    },
    {
      code: "el",
      name: "Ελληνικά",
      short: "EL",
      html: "el",
      load: () => Chunks.load("el"),
    },
    {
      code: "uk",
      name: "Українська",
      short: "UA",
      html: "uk",
      load: () => Chunks.load("uk"),
    },
    {
      code: "ru",
      name: "Русский",
      short: "RU",
      html: "ru",
      load: () => Chunks.load("ru"),
    },
    {
      code: "zh",
      name: "简体中文",
      short: "ZH",
      badge: "简",
      html: "zh-CN",
      tag: "zh-Hans",
      load: () => Chunks.load("zh"),
    },
    {
      code: "zh-TW",
      name: "繁體中文",
      short: "TW",
      badge: "繁",
      html: "zh-TW",
      tag: "zh-Hant",
      load: () => Chunks.load("zh-TW"),
    },
    { code: "ja", name: "日本語", short: "JA", html: "ja", load: () => Chunks.load("ja") },
    { code: "ko", name: "한국어", short: "KO", html: "ko", load: () => Chunks.load("ko") },
    {
      code: "hi",
      name: "हिन्दी",
      short: "HI",
      html: "hi",
      load: () => Chunks.load("hi"),
    },
    { code: "kn", name: "ಕನ್ನಡ", short: "KN", html: "kn", load: () => Chunks.load("kn") },
    {
      code: "ar",
      name: "العربية",
      short: "AR",
      html: "ar",
      dir: "rtl",
      load: () => Chunks.load("ar"),
    },
    {
      code: "he",
      name: "עברית",
      short: "HE",
      html: "he",
      dir: "rtl",
      load: () => Chunks.load("he"),
    },
  ];

let Wr = "en",
  ao = null;

const ku = new Set(),
  sy = (e, t) => (t ? e.replace(/\{(\w+)\}/g, (s, n) => (n in t ? t[n] : s)) : e);

function S(e, t) {
  if (typeof e != "string" || !e) return e;
  let s = e;
  if (ao) {
    const n = ao.strings[e];
    if (n !== void 0) s = n;
    else
      for (const [o, a] of ao.patterns)
        if (o.test(e)) {
          s = e.replace(o, a);
          break;
        }
  }
  return ((s = sy(s, t)), ao?.post ? ao.post(s) : s);
}

const Ta = () => Wr,
  Sn = () => qt.find((e) => e.code === Wr).dir === "rtl",
  uo = (e) => (Sn() ? `⁦${e}⁩` : e),
  ny = /[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufefc]/,
  Pu = (e) => Sn() && !ny.test(e);

function as(e) {
  const t = qt.find((n) => n.code === Wr).html,
    s = e.toLocaleUpperCase(t);
  return t === "el"
    ? s
        .normalize("NFD")
        .replace(/\u0301/g, "")
        .normalize("NFC")
    : s;
}
