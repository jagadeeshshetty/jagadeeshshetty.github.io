/* Translations. English is the source: every other language is a dictionary from the English
   string to its translation (js/i18n/<code>.js calls I18N.add). T(s) looks a string up whole,
   then with its spaces collapsed, then against the {placeholder} templates; a miss stays English. */
(function () {
  // [code, badge, native name, English name]
  const LANGS = [
    ['en', 'EN', 'English', 'English'], ['es', 'ES', 'Español', 'Spanish'], ['pt', 'PT', 'Português', 'Portuguese'],
    ['fr', 'FR', 'Français', 'French'], ['it', 'IT', 'Italiano', 'Italian'], ['de', 'DE', 'Deutsch', 'German'],
    ['nl', 'NL', 'Nederlands', 'Dutch'], ['pl', 'PL', 'Polski', 'Polish'], ['tr', 'TR', 'Türkçe', 'Turkish'],
    ['id', 'ID', 'Bahasa Indonesia', 'Indonesian'], ['vi', 'VI', 'Tiếng Việt', 'Vietnamese'], ['el', 'EL', 'Ελληνικά', 'Greek'],
    ['uk', 'UA', 'Українська', 'Ukrainian'], ['ru', 'RU', 'Русский', 'Russian'], ['zh-Hans', '简', '简体中文', 'Simplified Chinese'],
    ['zh-Hant', '繁', '繁體中文', 'Traditional Chinese'], ['ja', 'JA', '日本語', 'Japanese'], ['ko', 'KO', '한국어', 'Korean'],
    ['hi', 'HI', 'हिन्दी', 'Hindi'], ['kn', 'KN', 'ಕನ್ನಡ', 'Kannada'], ['ar', 'AR', 'العربية', 'Arabic'], ['he', 'HE', 'עברית', 'Hebrew'],
  ];
  const RTL = new Set(['ar', 'he']);
  const dicts = {};
  let dict = null, pats = [];

  const squash = (s) => s.replace(/\s+/g, ' ').trim();
  const fill = (s, vars) => s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));

  function t(s) {
    if (!dict || s == null || s === '') return s;
    s = String(s);
    let v = dict[s];
    if (v !== undefined) return v;
    const k = squash(s);
    if (k !== s && (v = dict[k]) !== undefined) return v;
    for (const [rx, tr] of pats) { const m = k.match(rx); if (m) return fill(tr, m.groups); }
    return s;
  }

  function use(code) {
    const d = code === 'en' ? null : dicts[code];
    if (code !== 'en' && !d) return false;
    I18N.lang = code;
    dict = d;
    // Templates with at least a word of fixed text, longest first so the most specific wins.
    pats = !d ? [] : Object.keys(d).filter((k) => /\{\w+\}/.test(k) && /[A-Za-z]{3}/.test(k.replace(/\{\w+\}/g, '')))
      .sort((a, b) => b.length - a.length)
      .flatMap((k) => {
        try { return [[new RegExp('^' + k.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{(\w+)\}/g, '(?<$1>.+?)') + '$'), d[k]]]; }
        catch { return []; } // e.g. a placeholder used twice
      });
    document.documentElement.lang = code;
    document.documentElement.dir = RTL.has(code) ? 'rtl' : 'ltr';
    return true;
  }

  // Load a language's dictionary once; resolves when it can be used.
  function load(code) {
    if (code === 'en' || dicts[code]) return Promise.resolve();
    return new Promise((ok, fail) => {
      const s = document.createElement('script');
      s.src = `js/i18n/${code}.js`;
      s.onload = ok; s.onerror = fail;
      document.head.append(s);
    });
  }

  const I18N = window.I18N = {
    LANGS, lang: 'en', t, use, load,
    add: (code, d) => { dicts[code] = d; },
    // T with {placeholders}: f('Step {n} of {total}', { n: 1, total: 7 })
    f: (key, vars) => fill(t(key), vars),
    // Translate the text nodes under el in place (for lesson-made cards that build their own DOM).
    tree: (el) => {
      if (!dict) return;
      const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let n; (n = w.nextNode());) { const s = n.nodeValue, k = s.trim(); if (k) { const v = t(k); if (v !== k) n.nodeValue = s.replace(k, v); } }
    },
    saved: () => { const c = localStorage.getItem('dsa-lang'); return LANGS.some((l) => l[0] === c) ? c : 'en'; },
  };
  window.T = t;

  // The saved language's dictionary loads before the app renders.
  const start = I18N.saved();
  if (start !== 'en') document.write(`<script src="js/i18n/${start}.js"><\/script>`);
})();
