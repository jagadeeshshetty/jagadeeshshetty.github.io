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
        <button class="tree__row" aria-expanded="false">${icon(ICONS.caret, 'tree__caret')}${icon(ICONS.folder, 'tree__folder')}<span class="tree__title">${Iso.esc(c.title)}</span><span class="tree__count">${c.lessons.length}</span></button>
        <div class="tree__fold"><ul class="tree__lessons">${c.lessons.map((l) => {
          const st = (cur && cur.id === l.id ? ' is-active' : '') + (done.has(l.id) ? ' is-done' : Lessons[l.id] ? '' : ' is-soon');
          return `<li><a class="tree__lesson${st}"href="#/${l.id}/1" data-name="${Iso.esc(l.name.toLowerCase())}">${icon(done.has(l.id) ? ICONS.done : ICONS.file)}<span>${Iso.esc(l.name)}</span></a></li>`;
        }).join('')}</ul></div>
      </li>`).join('');
    document.querySelectorAll('.tree__chapter').forEach((li) => li.firstElementChild.setAttribute('aria-expanded', li.classList.contains('is-open')));
    $('lesson-count').textContent = `${all.length} lessons`;
    $('progress-count').textContent = `${done.size} / ${all.length}`;
    $('meter').style.width = (100 * done.size) / all.length + '%';
  }
  $('tree').addEventListener('click', (e) => {
    const row = e.target.closest('.tree__row');
    if (!row) return;
    const li = row.parentElement;
    row.setAttribute('aria-expanded', li.classList.toggle('is-open'));
  });

  $('search').addEventListener('input', (e) => {
    const q = e.target.value.trim().toLowerCase();
    document.querySelectorAll('.tree__chapter').forEach((li) => {
      let hits = 0;
      li.querySelectorAll('.tree__lesson').forEach((a) => {
        const hit = !q || a.dataset.name.includes(q);
        a.parentElement.hidden = !hit;
        hits += hit;
      });
      li.hidden = q && !hits;
      if (q) li.classList.toggle('is-open', hits > 0);
    });
    if (!q) renderTree();
  });
  $('search').addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    const a = document.querySelector('.tree__chapter:not([hidden]) li:not([hidden]) .tree__lesson');
    if (a) location.hash = a.getAttribute('href');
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
  const parseCode = (src) => src.replace(/^\n+|\s+$/g, '').split('\n').map((ln) => {
    const t = ln.trim(), cut = t.indexOf('//'), code = cut < 0 ? t : t.slice(0, cut);
    const html = Iso.esc(code).replace(KW, '<kw>$&</kw>').replace(/[←→]/g, '<op>$&</op>') + (cut < 0 ? '' : `<cm>${Iso.esc(t.slice(cut))}</cm>`);
    return [ln.length - ln.trimStart().length, html];
  });
  const chipHtml = (r) => r.none ? `<span class="order-card__none">${Iso.esc(r.none)}</span>`
    : r.muted ? `<span class="chip chip--muted">${Iso.esc(r.muted)}</span>`
    : r.chips ? r.chips.map((c) => `<span class="chip${c.tone ? ' is-' + c.tone : ''}">${c.text}</span>`).join('')
    : r.v === undefined ? '' : [].concat(r.v).map((v) => `<span class="chip">${Iso.esc(v)}</span>`).join('');
  const rowKey = (r) => (r.chips ? r.chips.map((c) => c.text).join(' ') : String(r.v));
  const noteHtml = (n) => n ? `<div class="note"><span class="note__icon">${icon(ICONS[n.icon] || ICONS.bulb)}</span><div><span class="eyebrow">${n.label}</span><p>${n.text}</p></div></div>` : '';

  function nextBuilt(l) {
    const i = all.indexOf(l);
    return all.slice(i + 1).find((x) => Lessons[x.id]);
  }

  function openLesson(l) {
    cur = l;
    lastFacts = null;
    curStep = -1;
    const L = Lessons[l.id], ch = Course[l.chapter];
    $('lesson-title').textContent = l.name;
    document.title = `${l.name} · Easy DSA`;
    $('trail-num').textContent = ch.num;
    $('trail-chapter').textContent = ch.title;
    $('trail-lesson').textContent = `Lesson ${l.index + 1} of ${ch.lessons.length}`;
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
    if (L.side) { side.className = `card ${L.side.kind}-card`; $('side-title').textContent = L.side.title; }

    const n = L.steps.length;
    $('steps').innerHTML = L.steps.map((s, i) =>
      `<li class="steps__item"><button data-step="${i}"><span class="steps__num">${i + 1}</span><span class="steps__label" data-label="${Iso.esc(s.label)}">${Iso.esc(s.label)}</span></button></li>`).join('');
    $('pages').innerHTML = L.steps.map((s, i) => `
      <div class="step-card__page" aria-hidden="true">
        <header class="step-card__head"><span class="eyebrow">Step ${i + 1} / ${n}</span><span class="chip chip--tag">${Iso.esc(s.chip)}</span></header>
        <h2 class="step-card__title">${s.title || s.label}</h2>
        <div class="step-card__body">${Array.isArray(s.body) ? s.body.map((p) => `<p>${p}</p>`).join('') : s.body}</div>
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
    $('step-of').innerHTML = `Step <span class="is-ticked">${i + 1}</span> of ${n}`;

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

    for (const c of extras) c.update(i);

    // Side card
    if (L.side && s.facts) {
      $('side-rows').innerHTML = s.facts.rows.map((r, k) => {
        const changed = lastFacts && k in lastFacts && lastFacts[k] !== rowKey(r);
        const meter = r.meter === undefined ? '' : `<span class="meter"><span style="width:${Math.round(r.meter * 100)}%"></span></span>`;
        return `<div class="${r.active ? 'is-active' : ''}${changed ? ' is-changed' : ''}"><dt>${Iso.esc(r.k)}${r.small ? `<small>${Iso.esc(r.small)}</small>` : ''}</dt><dd>${meter}${chipHtml(r)}</dd></div>`;
      }).join('');
      $('side-note').textContent = s.facts.note || '';
      lastFacts = s.facts.rows.map(rowKey);
    }

    // Buttons
    $('back').disabled = i === 0;
    const next = $('next'), label = next.querySelector('span');
    if (i < n - 1) { label.textContent = `Next: ${L.steps[i + 1].label}`; next.disabled = false; }
    else {
      const nl = nextBuilt(cur);
      label.textContent = nl ? `Next lesson: ${nl.name}` : 'You’re all caught up';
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
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); $('search').focus(); $('search').select(); return; }
    if (e.target.closest('input, textarea') || e.metaKey || e.ctrlKey || e.altKey || !Lessons[cur?.id]) return;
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
  // The tree the search filters lives in the drawer, so open it while searching.
  $('search').addEventListener('focus', () => narrow.matches && setMenu(true));
  $('search').addEventListener('input', () => narrow.matches && setMenu(true));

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

  /* ---------- Theme ---------- */
  const themeBtn = $('theme');
  const paintTheme = () => {
    const dark = document.documentElement.dataset.theme === 'dark';
    themeBtn.innerHTML = icon(dark ? ICONS.sun : ICONS.moon);
    themeBtn.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
  };
  themeBtn.addEventListener('click', () => {
    const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = t;
    localStorage.setItem('dsa-theme', t);
    paintTheme();
  });
  paintTheme();

  route();
})();
