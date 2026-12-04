(function () {
  const $ = (id) => document.getElementById(id);
  const all = Course.flatMap((c) => c.lessons);
  const built = all.filter((l) => Lessons[l.id]);
  // Two engines: Iso.Stage for lessons with build(), Iso.Scene for lessons with scene().
  let stage = new Iso.Stage($('grid'), $('scene')), scene = null, intro = false;

  const icon = (d, cls = '') => `<svg class="icon ${cls}" viewBox="0 0 24 24">${d}</svg>`;
  const ICONS = {
    caret: '<path d="m9 18 6-6-6-6"/>',
    folder: '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.7-.9l-.8-1.2A2 2 0 0 0 7.9 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
    file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7z"/><path d="M14 2v5h6"/>',
    done: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7z"/><path d="M14 2v5h6"/><path d="m9 15 2 2 4-4"/>',
    bulb: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
    bolt: '<path d="M13 2 3 14h9l-1 8 10-12h-9z"/>',
    warn: '<path d="m21.7 18-8-14a2 2 0 0 0-3.5 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  };

  // shortcut: progress lives in localStorage only, fine for a single-browser learner.
  const done = new Set(JSON.parse(localStorage.getItem('done') || '[]'));
  const save = () => localStorage.setItem('done', JSON.stringify([...done]));

  let cur = null, curStep = -1, lastFacts = null, extras = [];

  /* ---------- Sidebar ---------- */
  function renderTree() {
    const open = new Set([...document.querySelectorAll('.tree__chapter.is-open')].map((li) => li.dataset.ch));
    $('tree').innerHTML = Course.map((c, i) => `
      <li class="tree__chapter${open.has(String(i)) || (cur && cur.chapter === i) ? ' is-open' : ''}${cur && cur.chapter === i ? ' is-current' : ''}" data-ch="${i}">
        <button class="tree__row" aria-expanded="false">${icon(ICONS.caret, 'tree__caret')}${icon(ICONS.folder, 'tree__folder')}<span class="tree__title">${Iso.esc(T(c.title))}</span><span class="tree__count">${c.lessons.length}</span></button>
        <div class="tree__fold"><ul class="tree__lessons">${c.lessons.map((l) => {
          const st = (cur && cur.id === l.id ? ' is-active' : '') + (done.has(l.id) ? ' is-done' : Lessons[l.id] ? '' : ' is-soon');
          return `<li><a class="tree__lesson${st}"href="#/${l.id}/1" ">${icon(done.has(l.id) ? ICONS.done : ICONS.file)}<span>${Iso.esc(T(l.name))}</span></a></li>`;
        }).join('')}</ul></div>
      </li>`).join('');
    document.querySelectorAll('.tree__chapter').forEach((li) => li.firstElementChild.setAttribute('aria-expanded', li.classList.contains('is-open')));
    $('lesson-count').textContent = I18N.f('{n} lessons', { n: all.length });
    $('progress-count').textContent = `${done.size} / ${all.length}`;
    $('meter').style.width = (100 * done.size) / all.length + '%';
  }
  $('tree').addEventListener('click', (e) => {
    const row = e.target.closest('.tree__row');
    if (!row) return;
    const li = row.parentElement;
    row.setAttribute('aria-expanded', li.classList.toggle('is-open'));
  });

  /* ---------- Lesson head ---------- */
  function renderStairs(l) {
    const ch = Course[l.chapter], n = ch.lessons.length, d = 58 / n, W = 18, { P, poly } = Iso;
    const at = (a, b, z) => { const [x, y] = P(a, b, z); return [x + 1.5, y + 46]; };
    let s = '';
    for (let i = n - 1; i >= 0; i--) {
      const h = (20 * (i + 1)) / n, b0 = -(i + 1) * d, b1 = -i * d;
      const st = i === l.index ? ' is-current' : done.has(ch.lessons[i].id) ? ' is-done' : '';
      const top = [at(0, b1, h), at(W, b1, h), at(W, b0, h), at(0, b0, h)];
      const riser = [at(0, b1, h), at(W, b1, h), at(W, b1, 0), at(0, b1, 0)];
      const side = [at(W, b1, h), at(W, b0, h), at(W, b0, 0), at(W, b1, 0)];
      s += `<g class="stairs__step${st}"><path class="stairs__riser s-ink" d="${poly(riser, true)}"/><path class="f-blush s-ink" d="${poly(side, true)}"/><path class="stairs__tread s-ink" d="${poly(top, true)}"/>`;
      if (i === l.index) { const [x, y] = at(W / 2, (b0 + b1) / 2, h); s += `<circle class="stairs__marker" cx="${x.toFixed(2)}" cy="${(y - 3.5).toFixed(2)}" r="3"/>`; }
      s += '</g>';
    }
    $('stairs').innerHTML = s;
  }

  /* ---------- Lesson ---------- */
  const codeHtml = (html) => html.replace(/<(\/?)(kw|op|cm)>/g, (_, c, t) => (c ? '</span>' : `<span class="tok-${t}">`));
  // Plain pseudocode: indentation from leading spaces, keywords, arrows and // comments marked up.
  const KW = /\b(?:for each|repeat|return|while|until|error|else|for|if)\b/g;
  // Pseudocode stays English unless the reader picks the page language for it.
  const codeInLang = () => localStorage.getItem('dsa-code-lang') === 'site';
  const parseCode = (src) => src.replace(/^\n+|\s+$/g, '').split('\n').map((ln) => {
    const t = codeInLang() ? T(ln.trim()) : ln.trim(), cut = t.indexOf('//'), code = cut < 0 ? t : t.slice(0, cut);
    const html = Iso.esc(code).replace(KW, '<kw>$&</kw>').replace(/[←→]/g, '<op>$&</op>') + (cut < 0 ? '' : `<cm>${Iso.esc(t.slice(cut))}</cm>`);
    return [ln.length - ln.trimStart().length, html];
  });
  const chipHtml = (r) => r.none ? `<span class="order-card__none">${Iso.esc(T(r.none))}</span>`
    : r.muted ? `<span class="chip chip--muted">${Iso.esc(T(r.muted))}</span>`
    : r.chips ? r.chips.map((c) => `<span class="chip${c.tone ? ' is-' + c.tone : ''}">${T(c.text)}</span>`).join('')
    : r.v === undefined ? '' : [].concat(r.v).map((v) => `<span class="chip">${Iso.esc(T(v))}</span>`).join('');
  const rowKey = (r) => (r.chips ? r.chips.map((c) => c.text).join(' ') : String(r.v));
  const noteHtml = (n) => n ? `<div class="note"><span class="note__icon">${icon(ICONS[n.icon] || ICONS.bulb)}</span><div><span class="eyebrow">${T(n.label)}</span><p>${T(n.text)}</p></div></div>` : '';
  const bodyHtml = (b) => Array.isArray(b) ? b.map((p) => `<p>${T(p)}</p>`).join('') : b.replace(/<p>([\s\S]*?)<\/p>/g, (_, p) => `<p>${T(p)}</p>`);

  function nextBuilt(l) {
    const i = all.indexOf(l);
    return all.slice(i + 1).find((x) => Lessons[x.id]);
  }

  function openLesson(l) {
    cur = l;
    lastFacts = null;
    curStep = -1;
    const L = Lessons[l.id], ch = Course[l.chapter];
    $('lesson-title').textContent = T(l.name);
    document.title = `${T(l.name)} · Easy DSA`;
    $('trail-num').textContent = ch.num;
    $('trail-chapter').textContent = T(ch.title);
    $('trail-lesson').textContent = I18N.f('Lesson {n} of {total}', { n: l.index + 1, total: ch.lessons.length });
    renderStairs(l);
    renderTree();
    document.querySelector('.tree__lesson.is-active')?.scrollIntoView({ block: 'nearest' });

    $('soon').hidden = !!L;
    document.querySelector('.steps').hidden = !L;
    document.querySelector('.rail').hidden = !L;
    if (!L) { if (scene) { scene.destroy(); scene = null; } stage.token++; stage.dead = true; $('scene').innerHTML = ''; return; }

    if (scene) { scene.destroy(); scene = null; }
    if (L.scene) { stage.token++; scene = L.scene($('grid'), $('scene')); intro = true; }
    else if (!stage.grid.isConnected || stage.dead) { stage = new Iso.Stage($('grid'), $('scene')); }
    if (L.scene) stage.dead = true;
    const code = typeof L.code === 'string' ? parseCode(L.code) : L.code || [];
    document.querySelector('.code-panel').hidden = !L.code;
    $('memory').hidden = !L.steps[0].memory;
    $('code').innerHTML = code.map(([ind, html], i) =>
      `<span class="code__line${ind === 0 && html ? ' is-head' : ''}" style="--indent:${ind}"><i>${i + 1}</i><span>${codeHtml(html) || ' '}</span></span>`).join('');
    // Lesson-made cards: L.cards = [(lesson) => ({ el, update(step) })], placed before the side card.
    document.querySelectorAll('.lesson-extra').forEach((el) => el.remove());
    extras = (L.cards || []).map((make) => make(L));
    for (const c of extras) { c.el.classList.add('lesson-extra'); $('side').before(c.el); }
    const side = $('side');
    side.hidden = !L.side;
    if (L.side) { side.className = `card ${L.side.kind}-card`; $('side-title').textContent = T(L.side.title); }

    const n = L.steps.length;
    $('steps').innerHTML = L.steps.map((s, i) =>
      `<li class="steps__item"><button data-step="${i}"><span class="steps__num">${i + 1}</span><span class="steps__label" data-label="${Iso.esc(T(s.label))}">${Iso.esc(T(s.label))}</span></button></li>`).join('');
    $('pages').innerHTML = L.steps.map((s, i) => `
      <div class="step-card__page" aria-hidden="true">
        <header class="step-card__head"><span class="eyebrow">${T('Step')} ${i + 1} / ${n}</span><span class="chip chip--tag">${Iso.esc(T(s.chip))}</span></header>
        <h2 class="step-card__title">${T(s.title || s.label)}</h2>
        <div class="step-card__body">${bodyHtml(s.body)}</div>
        ${noteHtml(s.note)}
      </div>`).join('');

    for (const el of [...document.querySelector('.rail').children, document.querySelector('.steps')]) {
      el.classList.remove('is-fresh');
      void el.offsetWidth; // restart the animation
      el.classList.add('is-fresh');
    }
  }

  function showStep(i) {
    const L = Lessons[cur.id], s = L.steps[i], n = L.steps.length;
    const fwd = i >= curStep;
    const pages = $('pages').children;

    if (curStep >= 0 && curStep !== i) {
      const old = pages[curStep];
      old.className = `step-card__page is-leaving ${fwd ? 'to-left' : 'to-right'}`;
      setTimeout(() => old.classList.remove('is-leaving', 'to-left', 'to-right'), 160);
    }
    [...pages].forEach((p, k) => { if (k !== curStep || curStep === i) p.classList.remove('is-current', 'from-left', 'from-right'); p.setAttribute('aria-hidden', k !== i); });
    pages[i].classList.add('is-current');
    if (curStep >= 0 && curStep !== i) pages[i].classList.add(fwd ? 'from-right' : 'from-left');

    [...$('steps').children].forEach((li, k) => {
      li.classList.toggle('is-done', k < i);
      li.classList.toggle('is-active', k === i);
    });
    { // centre the active step in the rail, as the reference does
      const rail = $('steps'), li = rail.children[i];
      rail.scrollTo({ left: li.offsetLeft - (rail.clientWidth - li.offsetWidth) / 2, behavior: curStep < 0 ? 'auto' : 'smooth' });
    }
    $('step-of').innerHTML = I18N.f('Step {n} of {total}', { n: `<span class="is-ticked">${i + 1}</span>`, total: n });

    // Code focus
    const code = $('code');
    const focus = s.lines || (s.focus ? Array.from({ length: s.focus[1] - s.focus[0] + 1 }, (_, k) => s.focus[0] + k) : []);
    code.classList.toggle('has-focus', focus.length > 0);
    [...code.children].forEach((ln, k) => ln.classList.toggle('is-focus', focus.includes(k + 1)));
    const lit = code.querySelectorAll('.is-focus');
    lit[lit.length - 1]?.scrollIntoView({ block: 'nearest' }); // whole block in view, first line winning
    lit[0]?.scrollIntoView({ block: 'nearest' });

    // Memory card: { head, rows: [{ addr, value, next, order, mark: new|here|next|dead }] }
    if (s.memory) {
      $('memory-head').textContent = s.memory.head;
      $('memory-rows').innerHTML = s.memory.rows.map((r) => `<tr class="${r.mark ? 'is-' + r.mark : ''}"><td>${r.addr}</td><td class="memory__value">${r.value}</td>` +
        `<td class="memory__next">${r.next === null ? '<span class="memory__null">null</span>' : r.next}</td><td class="memory__order">${r.order ?? '–'}</td></tr>`).join('');
    }

    for (const c of extras) { c.update(i); I18N.tree(c.el); }

    // Side card
    if (L.side && s.facts) {
      $('side-rows').innerHTML = s.facts.rows.map((r, k) => {
        const changed = lastFacts && k in lastFacts && lastFacts[k] !== rowKey(r);
        const meter = r.meter === undefined ? '' : `<span class="meter"><span style="width:${Math.round(r.meter * 100)}%"></span></span>`;
        return `<div class="${r.active ? 'is-active' : ''}${changed ? ' is-changed' : ''}"><dt>${Iso.esc(T(r.k))}${r.small ? `<small>${Iso.esc(T(r.small))}</small>` : ''}</dt><dd>${meter}${chipHtml(r)}</dd></div>`;
      }).join('');
      $('side-note').textContent = T(s.facts.note || '');
      lastFacts = s.facts.rows.map(rowKey);
    }

    // Buttons
    $('back').disabled = i === 0;
    const next = $('next'), label = next.querySelector('span');
    if (i < n - 1) { label.textContent = I18N.f('Next: {step}', { step: T(L.steps[i + 1].label) }); next.disabled = false; }
    else {
      const nl = nextBuilt(cur);
      label.textContent = nl ? I18N.f('Next lesson: {lesson}', { lesson: T(nl.name) }) : T('Lesson complete');
      next.disabled = !nl;
      if (!done.has(cur.id)) { done.add(cur.id); save(); renderTree(); renderStairs(cur); }
    }

    // Same lesson: animate from what is on stage. New lesson: build the scene from scratch.
    const prev = curStep >= 0 && curStep !== i ? L.steps[curStep].state : null;
    curStep = i;
    if (L.scene) { scene.show(s.state, { intro }); intro = false; return; }
    const { actors, exits } = L.build(s.state, prev);
    stage.play(actors, { fresh: !prev, exits });
  }

  /* ---------- Routing ---------- */
  function route() {
    const [, id = 'big-o', st = '1'] = location.hash.match(/^#\/([^/]+)\/?(\d+)?/) || [];
    const l = all.find((x) => x.id === id) || all[0];
    if (l !== cur) openLesson(l);
    if (!Lessons[l.id]) return;
    const n = Lessons[l.id].steps.length;
    const i = Math.min(n, Math.max(1, +st || 1)) - 1;
    if (i !== curStep) showStep(i);
    remember(l.id, i);
  }
  const go = (i) => { location.hash = `#/${cur.id}/${i + 1}`; };
  addEventListener('hashchange', route);

  $('steps').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) go(+b.dataset.step); });
  $('back').addEventListener('click', () => curStep > 0 && go(curStep - 1));
  $('next').addEventListener('click', () => {
    if (curStep < Lessons[cur.id].steps.length - 1) return go(curStep + 1);
    const nl = nextBuilt(cur);
    if (nl) location.hash = `#/${nl.id}/1`;
  });

  addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); Finder.open(); return; }
    if (Finder.isOpen() || !langs.hidden || e.target.closest('input, textarea') || e.metaKey || e.ctrlKey || e.altKey || !Lessons[cur?.id]) return;
    if (e.key === 'ArrowRight' && curStep < Lessons[cur.id].steps.length - 1) go(curStep + 1);
    if (e.key === 'ArrowLeft' && curStep > 0) go(curStep - 1);
  });

  /* ---------- Course drawer (narrow windows) ---------- */
  const app = document.querySelector('.app'), menuBtn = document.querySelector('[data-menu]');
  const narrow = matchMedia('(width <= 1259.98px)');
  const setMenu = (open) => { app.classList.toggle('is-menu-open', open); menuBtn.setAttribute('aria-expanded', open); };
  menuBtn.addEventListener('click', () => setMenu(!app.classList.contains('is-menu-open')));
  document.querySelector('[data-menu-close]').addEventListener('click', () => setMenu(false));
  addEventListener('hashchange', () => setMenu(false));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
  narrow.addEventListener('change', () => setMenu(false));

  /* ---------- Step rail arrows and edge fades ---------- */
  const rail = $('steps'), arrows = [...document.querySelectorAll('.steps__arrow')];
  const paintRail = () => {
    const over = rail.scrollWidth > rail.clientWidth + 1, x = Math.abs(rail.scrollLeft), max = rail.scrollWidth - rail.clientWidth;
    rail.classList.toggle('has-earlier', over && x > 1);
    rail.classList.toggle('has-later', over && x < max - 1);
    arrows.forEach((b) => { b.hidden = !over; b.disabled = +b.dataset.scroll < 0 ? x <= 1 : x >= max - 1; });
  };
  arrows.forEach((b) => b.addEventListener('click', () => rail.scrollBy({ left: +b.dataset.scroll * rail.clientWidth * 0.6, behavior: 'smooth' })));
  rail.addEventListener('scroll', paintRail, { passive: true });
  new ResizeObserver(paintRail).observe(rail);
  new MutationObserver(paintRail).observe(rail, { childList: true });

  /* ---------- Search palette (⌘K), modelled on the reference's finder ---------- */
  // shortcut: recent places live in localStorage only, like progress.
  const recent = () => JSON.parse(localStorage.getItem('dsa-recent') || '[]');
  const remember = (id, step) => localStorage.setItem('dsa-recent', JSON.stringify([{ id, step }, ...recent().filter((r) => r.id !== id)].slice(0, 5)));
  const strip = (h) => h.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
  const Finder = (() => {
    const root = document.querySelector('.finder'), searchBtn = document.querySelector('[data-search]');
    let rows = [], sel = 0, index = null;
    const ICON = { search: '<circle cx="11" cy="11" r="7"/><path d="m20.5 20.5-4.4-4.4"/>', check: '<path d="M20 6 9 17l-5-5"/>' };
    const total = () => built.reduce((a, l) => a + Lessons[l.id].steps.length, 0);
    const steps = (l) => Lessons[l.id].steps;
    const chapterTag = (l) => `${Course[l.chapter].num} · ${T(Course[l.chapter].title)}`;
    // Searchable text in the current language, built once per language.
    const build = () => built.map((l) => ({ l, name: T(l.name), steps: steps(l).map((st) => {
      const body = Array.isArray(st.body) ? st.body.map((p) => T(p)) : [...st.body.matchAll(/<p>([\s\S]*?)<\/p>/g)].map((m) => T(m[1]));
      return { title: T(st.title || st.label), text: strip(body.join(' ') + (st.note ? ` ${T(st.note.label)}: ${T(st.note.text)}` : '')) };
    }) }));
    const esc = Iso.esc;
    const hi = (text, q) => { if (!q) return esc(text); const i = text.toLowerCase().indexOf(q); return i < 0 ? esc(text) : esc(text.slice(0, i)) + `<mark>${esc(text.slice(i, i + q.length))}</mark>` + esc(text.slice(i + q.length)); };
    const row = (r, k) => `<li role="presentation"><a class="finder__row${k === sel ? ' is-selected' : ''}" id="finder-row-${k}" role="option" aria-selected="${k === sel}" tabindex="-1" href="${r.href}" data-row="${k}">` +
      `<span class="finder__tile${done.has(r.l.id) ? ' is-done' : ''}">${icon(done.has(r.l.id) ? ICONS.done : ICONS.file)}</span>` +
      `<span class="finder__text"><span class="finder__title"><b>${r.title}</b>${r.tag ? `<small>${esc(r.tag)}</small>` : ''}</span><span class="finder__sub">${r.sub}</span></span>` +
      `<span class="finder__meta">${done.has(r.l.id) ? `<span class="finder__done" role="img" aria-label="${esc(T('Finished'))}">${icon(ICON.check)}</span>` : esc(I18N.f('{n} steps', { n: steps(r.l).length }))}</span>` +
      `<kbd class="finder__enter" aria-hidden="true">↵</kbd></a></li>`;
    const section = (name, count) => `<li class="finder__section" role="presentation"><span>${esc(name)}</span><span>${esc(count)}</span></li>`;

    function results(q) {
      index ??= build();
      const out = [], seen = new Set();
      for (const x of index) if (x.name.toLowerCase().includes(q)) { out.push({ l: x.l, href: `#/${x.l.id}/1`, title: hi(x.name, q), tag: chapterTag(x.l), sub: esc(x.steps[0].title) }); seen.add(x.l.id); }
      for (const x of index) x.steps.forEach((st, i) => {
        if (st.title.toLowerCase().includes(q) && !seen.has(x.l.id) && !seen.has(x.l.id + '/' + i)) { seen.add(x.l.id + '/' + i); out.push({ l: x.l, href: `#/${x.l.id}/${i + 1}`, title: esc(x.name), tag: chapterTag(x.l), sub: I18N.f('Step {n}: {text}', { n: i + 1, text: hi(st.title, q) }) }); }
      });
      for (const x of index) x.steps.forEach((st, i) => {
        const at = st.text.toLowerCase().indexOf(q);
        if (at < 0 || seen.has(x.l.id) || seen.has(x.l.id + '/' + i)) return;
        seen.add(x.l.id + '/' + i);
        let from = at - 36, lead = '';
        if (from > 0) { from = st.text.indexOf(' ', from) + 1; lead = '… '; } else from = 0;
        out.push({ l: x.l, href: `#/${x.l.id}/${i + 1}`, title: esc(x.name), tag: chapterTag(x.l), sub: I18N.f('Step {n}: {text}', { n: i + 1, text: lead + hi(st.text.slice(from), q) }) });
      });
      return out.slice(0, 20);
    }

    function render() {
      const q = root.querySelector('input').value.trim().toLowerCase();
      let html = '';
      rows = [];
      if (q) {
        rows = results(q);
        html = rows.length ? section(T('Results'), rows.length) + rows.map(row).join('')
          : `<li class="finder__empty" role="presentation"><b>${esc(I18N.f('Nothing matches “{query}”.', { query: q }))}</b><span>${esc(T('Try a shorter word, or a topic such as “heap” or “shortest path”.'))}</span></li>`;
      } else {
        const rec = recent().filter((r) => r.id !== cur?.id && Lessons[r.id]).slice(0, 4).map((r) => {
          const l = all.find((x) => x.id === r.id), st = Lessons[r.id].steps[Math.min(r.step, Lessons[r.id].steps.length - 1)];
          return { l, href: `#/${l.id}/${r.step + 1}`, title: esc(T(l.name)), tag: chapterTag(l), sub: esc(I18N.f('Continue at step {n}: {step}', { n: r.step + 1, step: T(st.title || st.label) })) };
        });
        if (rec.length) { html += section(T('Recent'), rec.length) + rec.map((r, k) => row(r, k)).join(''); rows.push(...rec); }
        for (const c of Course) {
          const ls = c.lessons.filter((l) => Lessons[l.id]);
          if (!ls.length) continue;
          html += section(`${c.num} · ${T(c.title)}`, I18N.f('{done}/{total} done', { done: ls.filter((l) => done.has(l.id)).length, total: ls.length }));
          for (const l of ls) { const r = { l, href: `#/${l.id}/1`, title: esc(T(l.name)), sub: esc(T(steps(l)[0].title || steps(l)[0].label)) }; html += row(r, rows.length); rows.push(r); }
        }
      }
      root.querySelector('.finder__list').innerHTML = html;
      root.querySelector('input').setAttribute('aria-activedescendant', rows.length ? 'finder-row-' + sel : '');
    }
    function select(k) {
      if (!rows.length) return;
      sel = (k + rows.length) % rows.length;
      root.querySelectorAll('.finder__row').forEach((a) => { const on = +a.dataset.row === sel; a.classList.toggle('is-selected', on); a.setAttribute('aria-selected', on); });
      root.querySelector('input').setAttribute('aria-activedescendant', 'finder-row-' + sel);
      root.querySelector(`#finder-row-${sel}`)?.scrollIntoView({ block: 'nearest' });
    }
    function open() {
      root.innerHTML = `<div class="finder__panel" role="dialog" aria-modal="true" aria-label="${esc(T('Search the course'))}">
        <label class="finder__field">${icon(ICON.search)}<input type="search" role="combobox" aria-expanded="true" aria-controls="finder-list" aria-autocomplete="list" autocomplete="off" spellcheck="false" placeholder="${esc(T('Search lessons, concepts, algorithms…'))}" aria-label="${esc(T('Search lessons, concepts and algorithms'))}"><kbd>esc</kbd></label>
        <ul class="finder__list" id="finder-list" role="listbox" aria-label="${esc(T('Lessons'))}"></ul>
        <footer class="finder__foot"><span><kbd>↑</kbd><kbd>↓</kbd> ${esc(T('move'))}</span><span><kbd>↵</kbd> ${esc(T('open'))}</span><span><kbd>esc</kbd> ${esc(T('close'))}</span><span class="finder__count">${esc(I18N.f('{lessons} lessons · {steps} steps', { lessons: built.length, steps: total() }))}</span></footer>
      </div>`;
      root.hidden = false;
      sel = 0;
      render();
      const input = root.querySelector('input');
      input.addEventListener('input', () => { sel = 0; render(); });
      input.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); select(sel + (e.key === 'ArrowDown' ? 1 : -1)); }
        else if (e.key === 'Enter' && rows[sel]) { e.preventDefault(); go2(rows[sel].href); }
        else if (e.key === 'Escape') { e.preventDefault(); close(); }
      });
      input.focus();
    }
    const go2 = (href) => { close(); location.hash = href; };
    function close() { if (root.hidden) return; root.hidden = true; root.innerHTML = ''; searchBtn.focus(); }
    root.addEventListener('mousedown', (e) => { if (e.target === root) close(); });
    root.addEventListener('mousemove', (e) => { const a = e.target.closest('.finder__row'); if (a && +a.dataset.row !== sel) select(+a.dataset.row); });
    root.addEventListener('click', (e) => { const a = e.target.closest('.finder__row'); if (a) { e.preventDefault(); go2(a.getAttribute('href')); } });
    searchBtn.addEventListener('click', open);
    return { open, close, isOpen: () => !root.hidden, reset: () => { index = null; } };
  })();

  /* ---------- Language panel ---------- */
  const langs = document.querySelector('.langs'), langBtn = document.querySelector('[data-lang-menu]');
  function paintStatic() {
    document.querySelectorAll('[data-i18n]').forEach((el) => { el.dataset.en ??= el.textContent; el.textContent = T(el.dataset.en); });
    document.querySelectorAll('[data-i18n-aria]').forEach((el) => { el.dataset.enAria ??= el.getAttribute('aria-label'); el.setAttribute('aria-label', T(el.dataset.enAria)); });
    const SOON = { Practice: 'Practice is coming soon.', Cheatsheets: 'Cheatsheets are coming soon.', Challenges: 'Challenges are coming soon.', Progress: 'Progress is coming soon.' };
    document.querySelectorAll('.nav__item:not(.is-active)').forEach((el) => { el.title = T(SOON[el.querySelector('span').dataset.en]); });
    const L = I18N.LANGS.find((x) => x[0] === I18N.lang);
    $('lang-code').textContent = L[1];
    langBtn.setAttribute('aria-label', I18N.f('Language: {name}', { name: L[2] }));
    paintCodeLang();
  }
  // EN | <page language> switch for the pseudocode; hidden while the page is in English.
  const codeLangBox = $('code-lang');
  function paintCodeLang() {
    const L = I18N.LANGS.find((x) => x[0] === I18N.lang);
    codeLangBox.hidden = I18N.lang === 'en';
    const site = codeLangBox.querySelector('[data-code-lang="site"]');
    site.textContent = L[1]; site.title = L[2]; site.lang = L[0];
    const on = codeInLang() ? 'site' : 'en';
    codeLangBox.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.codeLang === on)));
  }
  codeLangBox.addEventListener('click', (e) => {
    const b = e.target.closest('[data-code-lang]');
    if (!b || b.getAttribute('aria-pressed') === 'true') return;
    localStorage.setItem('dsa-code-lang', b.dataset.codeLang);
    relang();
  });
  function openLangs() {
    const per = Math.ceil(I18N.LANGS.length / 2);
    langs.innerHTML = `<div class="langs__panel" role="dialog" aria-label="${Iso.esc(T('Language'))}"><h2 class="eyebrow langs__head">${Iso.esc(T('Language'))}</h2>
      <ul class="langs__list" style="--rows:${per}" role="listbox" aria-label="${Iso.esc(T('Language'))}">${I18N.LANGS.map(([code, badge, name, en]) => {
        const on = code === I18N.lang;
        return `<li role="presentation"><button class="langs__item${on ? ' is-current' : ''}" type="button" role="option" aria-selected="${on}" data-code="${code}"><span class="langs__badge" aria-hidden="true">${on ? icon('<path d="M20 6 9 17l-5-5"/>') : badge}</span><span class="langs__names"><b lang="${code}" dir="auto">${name}</b><small lang="en" dir="auto">${en}</small></span></button></li>`;
      }).join('')}</ul></div>`;
    langs.hidden = false;
    langBtn.setAttribute('aria-expanded', 'true');
    const panel = langs.firstElementChild, b = langBtn.getBoundingClientRect();
    panel.style.top = `${b.bottom + 8}px`;
    panel.style.left = `${Math.max(8, Math.min(b.right - panel.offsetWidth, innerWidth - panel.offsetWidth - 8))}px`;
    langs.querySelector('.is-current').focus();
  }
  function closeLangs() { if (langs.hidden) return; langs.hidden = true; langs.innerHTML = ''; langBtn.setAttribute('aria-expanded', 'false'); }
  langBtn.addEventListener('click', () => (langs.hidden ? openLangs() : closeLangs()));
  langs.addEventListener('mousedown', (e) => { if (e.target === langs) closeLangs(); });
  langs.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { closeLangs(); langBtn.focus(); }
    const items = [...langs.querySelectorAll('.langs__item')], k = items.indexOf(document.activeElement);
    if (k >= 0 && /^Arrow/.test(e.key)) { e.preventDefault(); const per = Math.ceil(items.length / 2), d = { ArrowDown: 1, ArrowUp: -1, ArrowRight: per, ArrowLeft: -per }[e.key]; items[Math.max(0, Math.min(items.length - 1, k + d))].focus(); }
  });
  langs.addEventListener('click', async (e) => {
    const b = e.target.closest('.langs__item');
    if (!b) return;
    const code = b.dataset.code;
    closeLangs();
    if (code === I18N.lang) return;
    await I18N.load(code);
    I18N.use(code);
    localStorage.setItem('dsa-lang', code);
    relang();
  });
  // Re-render everything in the new language: static text, tree, and the lesson (its scene included).
  function relang() {
    paintStatic();
    paintTheme();
    Finder.reset();
    const st = curStep;
    cur = null;
    curStep = -1;
    route();
    if (st >= 0 && st !== curStep && Lessons[cur.id]) showStep(st);
  }

  /* ---------- Theme ---------- */
  const themeBtn = $('theme');
  const paintTheme = () => {
    const dark = document.documentElement.dataset.theme === 'dark';
    themeBtn.innerHTML = icon(dark ? ICONS.sun : ICONS.moon);
    themeBtn.setAttribute('aria-label', T(dark ? 'Switch to the light theme' : 'Switch to the dark theme'));
  };
  themeBtn.addEventListener('click', () => {
    const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = t;
    localStorage.setItem('dsa-theme', t);
    paintTheme();
  });
  paintTheme();

  I18N.use(I18N.saved());
  paintStatic();
  route();
})();
