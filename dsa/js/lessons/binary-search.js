(function () {
  const K = Iso.K;
  const FLOOR = -30, SHELF = { x: -27.5, y: -55, w: 495, d: 137.5, r: 14 }, BOX = { w: 38, d: 38, h: 38 }, PITCH = 50;
  const OUT_Y = -44, HOVER = 16, OVER = 34, SETTLE = 520, LANE = { y: 48, d: 18 };
  const TRAY = { x: -137.5, y: 0, side: 82.5, h: 22, r: 8 }, TRAY_Z = FLOOR + TRAY.h;
  const DROP = { ease: 'drop', dur: 480, land: 0.11 }, POP = { from: { s: 0.3 }, ease: 'back', dur: 400 };
  const ARC = { ease: 'inOut', dur: 900, arc: 58 }, KNOCK = { ease: 'inOut', dur: 520, arc: 22, land: 0.07 };
  const X = (i) => 1 + i * PITCH, cls = (...a) => a.filter(Boolean).join(' ');

  function windowDraw({ x0, x1 }, el, { iso }) {
    const d = K.path([iso.project(x0, LANE.y, 0), iso.project(x1, LANE.y, 0), iso.project(x1, LANE.y + LANE.d, 0), iso.project(x0, LANE.y + LANE.d, 0)]);
    for (const c of el.children) c.setAttribute('d', d);
  }

  // A sorted shelf, a TARGET tray, low/high tags and a hatched search window.
  // State: { low, high, mid, over, say, out: [indexes knocked back], found, claimed }.
  function Shelf(grid, svg, { values, target }) {
    const sc = Iso.Scene(grid, svg, { view: [0, 0, 700, 376], origin: [213, 76], floor: FLOOR, defs: K.DEFS });
    const last = values.length - 1, pivot = K.pivot(BOX);
    const face = values.map((v, i) => `<text class="t-face t-index" transform="${K.onFace.left(K.P(X(i) - SHELF.x + BOX.w / 2, SHELF.d, 15))}">${i}</text>`).join('');
    const lane = K.plate({ x: X(0) - SHELF.x - 5, y: LANE.y - SHELF.y, z: 30, w: X(last) + BOX.w - X(0) + 10, d: LANE.d, r: 3 });
    sc.add('shelf', {
      depth: 0, pivot: K.pivot(SHELF), markup: K.slab({ w: SHELF.w, d: SHELF.d, h: 30, r: SHELF.r, top: `<path class="f-blush-soft" d="${lane.d}"/>`, face }),
      update: ({ low, high }, el) => el.querySelectorAll('.t-index').forEach((t, i) => t.classList.toggle('is-dim', i < low || i > high)),
    });
    sc.add('tray', { depth: -1, pivot: K.pivot({ w: TRAY.side, d: TRAY.side }), markup: K.slab({ w: TRAY.side, d: TRAY.side, h: TRAY.h, r: TRAY.r, label: 'TARGET', text: 't-tray' }) });
    sc.add('window', { className: 'window', depth: 2, props: { x0: X(0), x1: X(last) + BOX.w }, draw: windowDraw, markup: '<path class="f-blush"/><path fill="url(#sc-hatch-band-bold)"/><path class="window__rim"/>' });
    values.forEach((v, i) => sc.add('b' + i, { className: 'block', depth: 10 + i, pivot, markup: K.block({ ...BOX, label: v, text: 't-value t-value--s' }) }));
    sc.add('target', { className: 'block', depth: 40, pivot, markup: K.block({ ...BOX, label: target, text: 't-value t-value--s' }) });
    sc.add('low', { className: 'tag', depth: 900, markup: K.tag({ lines: ['low'], dx: -44, dy: 16, w: 40 }) });
    sc.add('high', { className: 'tag', depth: 900, markup: K.tag({ lines: ['high'], dx: 4, dy: 16, w: 44 }) });
    sc.add('say', { className: 'tag tag--coral', depth: 910, rides: 'target', markup: K.tag({ lines: [''], dx: -37, dy: -52, w: 74 }), setText: K.tagText });
    const shown = (id) => sc.get(id).props.o > 0.001;
    const spot = (i, o) => ({ x: X(i), y: 0, z: 0, w: BOX.w, d: BOX.d, depth: 3, ...o });

    function targets({ low, high, mid = null, over = null, say = '', out = [], found = null, claimed = false }, intro) {
      const windowed = low !== undefined, fx = {}, knock = (id, f) => (fx[id] ??= []).push(f), spots = [];
      const t = {
        shelf: { x: SHELF.x, y: SHELF.y, z: FLOOR, g: FLOOR, enter: { z: 150 }, ease: 'drop', dur: 600, land: 0.04, data: windowed ? { low, high } : { low: 0, high: last } },
        tray: { x: TRAY.x, y: TRAY.y, z: FLOOR, g: FLOOR, enter: { z: 130 }, ease: 'drop', dur: 540, delay: intro ? 220 : 0, land: 0.06 },
      };
      const deal = intro ? 640 : 0, dealt = intro ? deal + last * 60 + DROP.dur : 0, tgt = sc.get('target');
      const inTray = { x: TRAY.x + (TRAY.side - BOX.w) / 2, y: TRAY.y + (TRAY.side - BOX.d) / 2, z: TRAY_Z, g: TRAY_Z };
      const overShelf = shown('target') && tgt.props.x > X(0) - 20;
      let compare = 0, tag = null;
      if (claimed) {
        const rest = { x: X(found), y: 0, z: BOX.h, g: BOX.h, cls: 'is-lifted is-found' }, held = { x: X(found), y: 0, z: BOX.h + HOVER, g: BOX.h, cls: 'is-lifted' };
        const above = overShelf && Math.abs(tgt.props.x - X(found)) < 1;
        if (above && Math.abs(tgt.props.z - BOX.h) < 1) { t.target = rest; if (say) tag = { z: BOX.h * 2 }; }
        else if (overShelf) {
          const move = above ? 0 : 620;
          compare = 60 + move;
          const land = compare + SETTLE;
          t.target = [{ ...held, ease: 'inOut', dur: move, delay: 60 }, { ...rest, cls: 'is-lifted', ease: 'drop', dur: 300, delay: SETTLE, land: 0.14 }, { cls: rest.cls }];
          knock('b' + found, { type: 'squash', at: land + 300, amp: 0.1 });
          spots.push(spot(found, { at: land + 280, tone: 'is-hit' }), spot(found, { at: land + 560, tone: 'is-hit' }));
          if (say) tag = [{ z: BOX.h * 2 + HOVER, delay: compare + 60 }, { z: BOX.h * 2, ease: 'drop', dur: 300, delay: 460 - POP.dur }];
        } else if (shown('target')) {
          t.target = [{ ...held, ...ARC, delay: 200 }, { ...rest, ease: 'drop', dur: 300, delay: 160, land: 0.14 }];
          if (say) tag = { z: BOX.h * 2, delay: 200 + ARC.dur + 160 + 300 };
        } else {
          t.target = { ...rest, enter: { z: 150 }, ...DROP, delay: dealt + 120 };
          if (say) tag = { z: BOX.h * 2, delay: dealt + 120 + DROP.dur };
        }
      } else if (mid !== null) {
        const held = { x: X(mid), y: 0, z: BOX.h + HOVER, g: BOX.h, cls: 'is-lifted', bob: 3 };
        if (overShelf) { compare = 740; t.target = { ...held, ease: 'inOut', dur: 680, delay: 60 }; }
        else if (shown('target')) { compare = 300 + ARC.dur; t.target = { ...held, ...ARC, delay: 300 }; }
        else { compare = dealt + DROP.dur + 260 + ARC.dur; t.target = [{ ...inTray, enter: { z: 140 }, ...DROP, delay: dealt }, { ...held, ...ARC, delay: 260 }]; }
        if (say) tag = { z: BOX.h * 2 + HOVER, delay: compare + 90 };
      } else if (over !== null) {
        const held = { x: X(over), y: 0, z: BOX.h + OVER, g: 0, cls: 'is-lifted', bob: 3 };
        t.target = overShelf ? { ...held, ease: 'inOut', dur: 460 } : { ...held, ...ARC, delay: shown('target') ? 200 : dealt, enter: { z: 120 } };
      } else t.target = shown('target') ? { ...inTray, ...ARC } : { ...inTray, enter: { z: 140 }, ...DROP, delay: dealt + 140 };

      values.forEach((v, i) => {
        const id = 'b' + i, a = sc.get(id), gone = out.includes(i), y = gone ? OUT_Y : 0;
        const rest = { x: X(i), y, z: 0, g: 0, depth: 10 + i - (gone ? 0.88 : 0), cls: cls(gone && 'is-out', i === found ? 'is-found' : i === mid && 'is-active') };
        if (!shown(id)) t[id] = { ...rest, enter: { z: 140 }, ...DROP, delay: deal + i * 60 };
        else if (Math.abs(a.props.y - y) > 1) {
          const order = gone && windowed ? (i < low ? low - 1 - i : i - high - 1) : i;
          t[id] = { ...rest, ...KNOCK, arc: gone ? KNOCK.arc : 10, delay: (gone ? 200 : 0) + order * 70 };
        } else if (i === mid || i === found) t[id] = { ...rest, dur: 300, delay: Math.max(0, compare - 140) };
        else t[id] = { ...rest, dur: 300 };
      });
      if (mid !== null && !claimed) {
        spots.push(spot(mid, { at: compare - 40 }));
        if (found === null) knock('b' + mid, { type: 'shake', at: compare + 260, amp: 3.2, dur: 520 });
      }
      if (windowed) {
        const x0 = X(low) - 4, x1 = X(high) + BOX.w + 4, front = SHELF.y + SHELF.d, first = !shown('window'), at = first ? dealt + (intro ? 160 : 0) : 160;
        t.window = { x0, x1, from: { x1: x0 + 8 }, ease: first ? 'out' : 'inOut', dur: 660, delay: at };
        const glide = { ease: 'inOut', dur: 660, delay: at };
        t.low = { x: X(low) + 6, y: front, z: FLOOR, ...(shown('low') ? glide : { ...POP, delay: at }) };
        t.high = { x: X(high) + BOX.w - 6, y: front, z: FLOOR, ...(shown('high') ? glide : { ...POP, delay: at + 520 }) };
      }
      if (tag) {
        const at = claimed ? found : mid, [first, ...rest] = [].concat(tag);
        t.say = [{ x: X(at) + BOX.w / 2, y: BOX.d / 2, text: say, ...POP, ...first }, ...rest];
      }
      for (const [id, f] of Object.entries(fx)) if (t[id] && !Array.isArray(t[id])) t[id] = { ...t[id], fx: f };
      return { t, spots };
    }
    return {
      show(st, { animate = true, intro = false } = {}) { const { t, spots } = targets(st, intro); sc.set(t, { animate }); if (animate) spots.forEach(sc.spot); },
      destroy: sc.destroy,
    };
  }

  const VALUES = [4, 9, 15, 21, 28, 34, 42, 51, 60], LEFT = [0, 1, 2, 3, 4], BOTH = [0, 1, 2, 3, 4, 6, 7, 8];

  // Side cards: what is still possible, and how far the method scales.
  const searchCard = (L) => {
    const el = document.createElement('section');
    el.className = 'card search-card';
    el.innerHTML = `<header class="search-card__head"><h2 class="card__title">Search space</h2><span class="chip chip--tag" data-looks></span></header>
      <ol class="search-card__cells">${VALUES.map((v) => `<li>${v}</li>`).join('')}</ol>
      <p class="search-card__count"><strong data-left></strong> <span data-caption></span></p><ol class="search-card__trail" aria-hidden="true"></ol>`;
    const cells = [...el.querySelectorAll('.search-card__cells li')], n = VALUES.length;
    return {
      el,
      update(i) {
        const { out = [], mid = null, found = null, looks = 0 } = L.steps[i].search, left = n - out.length;
        cells.forEach((c, k) => { c.classList.toggle('is-out', out.includes(k)); c.classList.toggle('is-mid', k === mid && k !== found); c.classList.toggle('is-found', k === found); });
        el.querySelector('[data-looks]').textContent = `${looks} ${looks === 1 ? 'look' : 'looks'}`;
        el.querySelector('[data-left]').textContent = left;
        el.querySelector('[data-caption]').textContent = found === null ? (left === n ? `of ${n} might be it` : `of ${n} still possible`) : 'left, and it’s the one';
        const trail = [];
        for (const s of L.steps.slice(0, i + 1)) { const k = n - (s.search.out?.length ?? 0); if (k !== trail[trail.length - 1]) trail.push(k); }
        el.querySelector('.search-card__trail').innerHTML = trail.map((k) => `<li>${k}</li>`).join('');
      },
    };
  };
  const SCALE = [['9', 4], ['1,000', 10], ['1 million', 20], ['1 billion', 30]];
  const scaleCard = (L) => {
    const el = document.createElement('section');
    el.className = 'card scale-card';
    el.innerHTML = `<h2 class="card__title">How far it reaches</h2><p class="scale-card__lede">The most looks binary search can ever need:</p>
      <dl>${SCALE.map(([items, looks]) => `<div><dt>${items} <span>items</span></dt><dd><span class="meter"><span style="width:${(looks / 30) * 100}%"></span></span><b>${looks}</b></dd></div>`).join('')}</dl>`;
    return { el, update(i) { el.classList.toggle('is-lit', !!L.steps[i].search.scale); } };
  };

  Lessons['binary-search'] = {
    scene: (grid, svg) => Shelf(grid, svg, { values: VALUES, target: 34 }),
    cards: [searchCard, scaleCard],
    steps: [
      {
        label: 'A sorted shelf', chip: 'Concept',
        body: ['Nine numbers, in order from smallest to largest. We want to know where <strong>34</strong> is.', 'Checking every block from the left would get there in the end. Because the shelf is sorted, we can do far better.'],
        note: { label: 'Needs', icon: 'warn', text: 'Binary search only works when the data is sorted.' },
        state: {}, search: { looks: 0 },
      },
      {
        label: 'Look in the middle', chip: 'Compare',
        body: ['Mark the whole shelf as the search window, from <strong>low</strong> to <strong>high</strong>, and hold 34 up against the block in the middle.', 'It is 28. That is less than 34.'],
        note: { label: 'So', icon: 'bulb', text: 'On a sorted shelf, everything to the left of 28 is smaller still. 34 cannot be there.' },
        state: { low: 0, high: 8, mid: 4, say: '28 < 34' }, search: { mid: 4, looks: 1 },
      },
      {
        label: 'Throw away half', chip: 'Narrow',
        body: ['28 and everything to its left is ruled out in one go. Move <strong>low</strong> to just past the middle.', 'The window is now four blocks wide.'],
        note: { label: 'Notice', icon: 'bulb', text: 'One look removed five candidates. Checking one by one, it would have removed one.' },
        state: { low: 5, high: 8, out: LEFT, over: 4 }, search: { out: LEFT, looks: 1 },
      },
      {
        label: 'Middle again', chip: 'Compare',
        body: ['Do exactly the same thing on what is left. The middle of the window is now 42.', 'That is more than 34, so 42 and everything to its right is too big.'],
        note: { label: 'Notice', icon: 'bulb', text: 'That hop was half as long as the first. The next will be half as long again.' },
        state: { low: 5, high: 8, out: LEFT, mid: 6, say: '42 > 34' }, search: { out: LEFT, mid: 6, looks: 2 },
      },
      {
        label: 'And the other side', chip: 'Narrow',
        body: ['Move <strong>high</strong> to just before the middle. Low and high now point at the same block.', 'One candidate is left.'],
        state: { low: 5, high: 5, out: BOTH, over: 6 }, search: { out: BOTH, looks: 2 },
      },
      {
        label: 'Found', chip: 'Result',
        body: ['Hold it up one last time: <strong>34 = 34</strong>. Found at index 5, after three looks.', 'Had it been some other number, the window would have closed with nothing in it, and we would know 34 is not on the shelf.'],
        note: { label: 'Compare', icon: 'bulb', text: 'Going one by one from the left would have taken six looks.' },
        state: { low: 5, high: 5, out: BOTH, mid: 5, found: 5, say: '34 = 34', claimed: true }, search: { out: BOTH, found: 5, looks: 3 },
      },
      {
        label: 'Why it is fast', chip: 'Cost',
        body: ['Every look halves the window. So the number of looks depends on how many times you can halve n before one block is left: <strong>O(log n)</strong>.', 'Double the length of the shelf and the search needs just one more look.'],
        note: { label: 'Scale', icon: 'bolt', text: 'A million sorted items never take more than 20 looks.' },
        state: { found: 5, claimed: true }, search: { found: 5, looks: 3, scale: true },
      },
    ],
  };
})();
