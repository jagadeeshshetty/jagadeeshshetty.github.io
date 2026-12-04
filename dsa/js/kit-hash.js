/*
 * Iso.Hash: a hash table of numbered buckets (one row, or two deep for chaining) with a HASH tray in
 * front, where a key's letter sum is shown before it drops into its bucket. Used by Hash Tables,
 * Collision Handling, Sets & Maps.
 *
 * keys: { id: { label, sum: 'c + a + t = 312', index } }.
 * State: { table: { bucket: [ids, front first] }, tray: id, over: { id, index }, look: { path: [[bucket, row]], found, note },
 *          values: { id: text }, say: { at: [bucket, row], text } }.
 */
(function () {
  const K = Iso.K, T = Iso.Strip, B = T.BOX;
  const TRAY = { side: 96, h: 22, r: 9 }, TRAY_Z = -30 + TRAY.h, HELD = B.h + 26;
  const ARC = { ease: 'inOut', dur: 760, arc: 40 }, LAND = { ease: 'drop', dur: 300, land: 0.13 }, THINK = 1100, STEP = 380;
  const sumText = (t, el) => { const parts = t.split('|').map((x) => T(x)); el.querySelectorAll('text').forEach((e, i) => (e.textContent = parts[i] ?? '')); K.refit(el); };

  function Hash(grid, svg, { keys, cells, rows = 1 }) {
    const ids = Object.keys(keys), w = T.width(cells), d = T.ROW * 2 + rows * T.PITCH, tray = { x: w / 2 + 60, y: d + 60 };
    const sc = Iso.Scene(grid, svg, {
      view: [0, 0, Math.round((d + w) * 0.9063 + 110), Math.round(150 + (w / 2 + d + 312) * 0.4226 + 60)],
      origin: [Math.round(d * 0.9063 + 55), 150], floor: -30, defs: K.DEFS, room: { above: 110 },
    });
    const y0 = T.ROW + (rows - 1) * T.PITCH;
    const top = Array.from({ length: cells }, (_, i) => `<path class="cell" d="${K.plate({ x: T.PAD + i * T.PITCH + 3, y: y0 + 3, z: 30, w: T.PITCH - 6, d: T.PITCH - 6, r: 6 }).d}"/>`).join('');
    const face = Array.from({ length: cells }, (_, i) => `<text class="t-face t-index" transform="${K.onFace.left(K.P(T.PAD + (i + 0.5) * T.PITCH, d, 15))}">${i}</text>`).join('');
    sc.add('table', { depth: 0, pivot: K.pivot({ w, d }), markup: K.slab({ w, d, h: 30, r: 14, top, face }), update: ({ lit }, el) => T.markIndex(el, (i) => (i === lit ? 'is-read' : '')) });
    sc.add('tray', { depth: 1, pivot: K.pivot({ w: TRAY.side, d: TRAY.side }), markup: K.slab({ w: TRAY.side, d: TRAY.side, h: TRAY.h, r: TRAY.r, label: 'HASH', text: 't-tray' }) });
    for (const id of ids) sc.add(id, { className: 'block', depth: 20, pivot: T.cubePivot, markup: T.cube(keys[id].label, 't-word') });
    for (const id of ids) sc.add('val-' + id, { className: 'tag', depth: 880, markup: K.tag({ lines: [''], dx: -16, dy: -38, w: 32, lead: false }), setText: K.tagText });
    for (let i = 0; i < cells; i++) sc.add('link-' + i, { className: 'ptr', depth: 600, props: { x1: 0, y1: 0, z1: 0, x2: 0, y2: 0, z2: 0 }, draw: K.pointer.draw, markup: K.pointer.markup });
    sc.add('runner', { className: 'runner', depth: 800, markup: '<circle r="6.500"/>' });
    sc.add('sum', { className: 'tag', depth: 900, markup: K.tag({ lines: ['', ''], dx: -190, dy: -34, w: 156 }), setText: sumText });
    sc.add('say', { className: 'tag tag--coral', depth: 910, markup: K.tag({ lines: [''], dx: -66, dy: -62, w: 132 }), setText: K.tagText });

    const shown = (id) => sc.get(id).props.o > 0.001;
    const slot = (k, row = 0) => ({ x: T.PAD + k * T.PITCH + T.INSET, y: T.ROW + (rows - 1 - row) * T.PITCH + T.INSET, z: 0, g: 0, depth: 20 + (rows - row) * 20 + k });
    const inTray = { x: tray.x + (TRAY.side - B.w) / 2, y: tray.y + (TRAY.side - B.d) / 2, z: TRAY_Z, g: TRAY_Z, depth: 90 };
    const topOf = (p, up = 0) => ({ x: p.x + B.w / 2, y: p.y + B.d / 2, z: p.z + B.h + up });
    const hover = (k) => ({ ...slot(k), z: HELD, depth: 70 + k, cls: 'is-lifted', bob: 3 });
    const fadeIn = (seg) => (shown('say') ? [{ o: 0, s: 0.3, ease: 'in', dur: 140 }, { ...seg, delay: Math.max(0, seg.delay - 140) }] : seg);
    let homes = new Map(), lastValues = {};

    function targets({ table = {}, tray: inT = null, over = null, look = null, values = {}, say = null }, intro) {
      const start = intro ? 700 : 0;
      const t = { tray: { x: tray.x, y: tray.y, z: -30, g: -30, enter: { z: 130 }, ease: 'drop', dur: 540, delay: intro ? 200 : 0, land: 0.06 } };
      const tableDrop = { x: 0, y: 0, z: -30, g: -30, enter: { z: 150 }, ease: 'drop', dur: 600, land: 0.04 };
      const spots = [], was = (id) => (shown(id) ? homes.get(id) : undefined), place = new Map();
      for (const [k, list] of Object.entries(table)) list.forEach((id, row) => place.set(id, { home: `cell:${k}:${row}`, place: slot(+k, row), k: +k, row }));
      if (inT) place.set(inT, { home: 'tray', place: inTray });
      if (over) place.set(over.id, { home: `over:${over.index}`, place: hover(over.index), k: over.index });

      const moves = ids.map((id) => {
        const to = place.get(id), from = was(id);
        let kind = 'deal';
        if (!to) kind = from === undefined ? 'none' : 'gone';
        else if (from === to.home) kind = 'stay';
        else if (from === undefined) kind = to.home === 'tray' || inT || (intro && !to.home.startsWith('over')) ? 'new' : 'feed';
        else if (from === 'tray' && to.home !== 'tray') kind = 'cross';
        else if (from.startsWith('over') && to.home !== 'tray') kind = 'settle';
        return { id, to, from, kind };
      });
      const count = (...k) => moves.filter((m) => k.includes(m.kind)).length;
      const deal = count('deal') > 0 || count('cross', 'settle') > 1 || count('feed') > 2;
      const lits = [], sums = [], ends = new Map();
      let clock = start + (intro ? 900 : 120), n = 0;

      for (const { id, to, from, kind } of moves) {
        const a = sc.get(id);
        if (kind === 'none') continue;
        if (kind === 'gone') {
          t[id] = from === 'tray' || from.startsWith('over') ? { o: 0, s: 0.5, z: a.props.z + 20, ease: 'in', dur: 260, cls: a.cls } : { z: a.props.z + 70, o: 0, ease: 'in', dur: 380, cls: a.cls };
          continue;
        }
        const rest = { cls: '', bob: 0, ...to.place }, hovering = to.home.startsWith('over');
        const carry = (delay) => (hovering ? [{ ...rest, ...ARC, delay }] : [{ ...rest, z: HELD, cls: 'is-lifted', bob: 0, depth: 95, ...ARC, delay }, { ...rest, ...LAND, delay: 120 }]);
        const shake = (segs, at) => (hovering ? [{ ...segs[0], fx: [{ type: 'shake', at: at + 160, amp: 5, dur: 420 }] }, ...segs.slice(1)] : segs);
        if (kind === 'stay') { t[id] = { ...rest, dur: 300 }; ends.set(id, 0); }
        else if (deal || kind === 'new') {
          const at = start + 120 + n++ * 110;
          const seg = to.home === 'tray' ? { ...rest, enter: { z: 120 }, ...T.DROP, delay: Math.max(at, intro ? 760 : 0) }
            : hovering ? { ...rest, enter: { z: 90 }, ease: 'out', dur: 460, delay: at } : { ...rest, enter: { z: 140 }, ...T.DROP, delay: at };
          t[id] = from === undefined ? seg : [{ o: 0, s: 0.5, ease: 'in', dur: 220, cls: a.cls }, { ...seg, delay: Math.max(0, seg.delay - 220) }];
          ends.set(id, seg.delay + T.DROP.dur);
          if (to.home === 'tray') sums.push({ at: seg.delay + T.DROP.dur - 80, id });
        } else if (kind === 'feed') {
          const at = clock;
          ends.set(id, at + T.POP.dur + THINK + ARC.dur + (hovering ? 0 : 120 + LAND.dur));
          t[id] = shake([{ ...inTray, cls: '', ...T.POP, delay: at }, ...carry(THINK)], ends.get(id));
          sums.push({ at: at + 200, until: at + T.POP.dur + THINK, id });
          lits.push({ at: at + 700, lit: keys[id].index });
          clock = at + T.POP.dur + THINK + 520;
        } else if (kind === 'cross') {
          ends.set(id, clock - start + ARC.dur + (hovering ? 0 : 120 + LAND.dur));
          t[id] = shake(carry(clock - start), ends.get(id));
        } else {
          const same = Math.abs(a.props.x - rest.x) < 1 && Math.abs(a.props.y - rest.y) < 1;
          t[id] = hovering ? { ...rest, ease: 'inOut', dur: 460 } : same ? { ...rest, ...LAND } : [{ ...rest, z: HELD, cls: 'is-lifted', ease: 'inOut', dur: 460 }, { ...rest, ...LAND, delay: 140 }];
          ends.set(id, hovering ? 460 : same ? LAND.dur : 600 + LAND.dur);
          if (hovering) lits.push({ at: 200, lit: to.k });
        }
        if (kind !== 'stay' && to.home.startsWith('cell')) spots.push({ x: to.place.x, y: to.place.y, z: 0, w: B.w, d: B.d, depth: 1.5, at: ends.get(id) - 40 });
      }

      const settled = Math.max(start, ...ends.values());
      let done = settled;
      const end = look ? look.path[look.path.length - 1] : null, hit = look?.found ? table[end[0]]?.[end[1]] : null;
      if (look && inT) {
        const t0 = Math.max(settled, start) + (was(inT) === 'tray' ? 300 : 800), run = [{ at: t0, ...topOf(inTray), ...T.POP, dur: 260 }];
        let at = t0 + 420;
        look.path.forEach(([k, row], i) => {
          const there = table[k]?.[row], last = i === look.path.length - 1;
          run.push({ at, ...(there ? topOf(slot(k, row), 10) : { ...topOf(slot(k, row)), z: 8 }), ease: 'inOut', dur: i ? STEP : 620, arc: i ? 14 : 36 });
          at += i ? STEP : 620;
          if (!i) lits.push({ at: t0 + 200, lit: k });
          if (there && !(last && look.found)) t[there] = { ...t[there], fx: [{ type: 'shake', at: at + 40, amp: 4, dur: 360 }] };
          if (!there) spots.push({ x: slot(k, row).x, y: slot(k, row).y, z: 0, w: B.w, d: B.d, depth: 1.5, at });
          if (!last) at += 520;
        });
        done = at;
        run.push({ at: at + 1300, o: 0, s: 0.4, ease: 'in', dur: 240 });
        t.runner = Iso.timeline(run);
        if (hit) t[hit] = [].concat(t[hit], { ...place.get(hit).place, z: 12, cls: 'is-lifted is-found', ease: 'back', dur: 380, delay: Math.max(0, done - 300 - 80) });
        t.say = fadeIn({ ...topOf(slot(end[0], end[1]), table[end[0]]?.[end[1]] ? 12 : -B.h + 8), text: look.note, ...T.POP, delay: done + 160 });
        done += 400;
      } else if (say) {
        const [k, row] = say.at;
        t.say = fadeIn({ ...topOf(table[k]?.[row] ? slot(k, row) : { ...slot(k, row), z: -B.h + 8 }), text: say.text, ...T.POP, delay: settled + 120 });
      }

      if (sums.length) {
        const run = [];
        sums.forEach(({ at, until, id }, i) => {
          if (i || shown('sum')) run.push({ at: Math.max(0, at - 140), o: 0, s: 0.3, ease: 'in', dur: 140 });
          run.push({ at, ...topOf(inTray), text: `${keys[id].sum}|${keys[id].sum.split(' = ')[1]} mod ${cells} = ${keys[id].index}`, ...T.POP });
          if (until) run.push({ at: until, o: 0, s: 0.3, ease: 'in', dur: 160 });
          else lits.push({ at: at + 300, lit: keys[id].index });
        });
        t.sum = Iso.timeline(run);
      } else if (inT && shown('sum')) t.sum = { ...topOf(inTray), dur: 0 };

      if (over && !lits.length) lits.push({ at: 0, lit: over.index });
      if (inT && !lits.length) lits.push({ at: 0, lit: look ? look.path[0][0] : keys[inT].index });
      lits.sort((a, b) => a.at - b.at);
      const base = shown('table') ? { x: 0, y: 0, z: -30, g: -30, dur: 1 } : tableDrop;
      t.table = lits.length ? Iso.timeline([{ at: 0, ...base }, ...lits.map(({ at, lit }) => ({ at: Math.max(at, intro ? 640 : 2), data: { lit }, dur: 1 }))]) : { ...base, data: { lit: null } };

      for (let k = 0; k < cells; k++) {
        const list = table[k] ?? [];
        if (list.length < 2) continue;
        const a = topOf(slot(k, 0)), b = topOf(slot(k, 1)), seg = { x1: a.x, y1: a.y, z1: a.z, x2: b.x, y2: b.y + B.d / 2 - 5, z2: b.z };
        t['link-' + k] = shown('link-' + k) ? { ...seg, dur: 0 } : { ...seg, from: { x2: a.x, y2: a.y, z2: a.z }, ease: 'out', dur: 420, delay: (ends.get(list[1]) ?? 0) + 80 };
      }

      const now = {};
      for (const [id, text] of Object.entries(values)) {
        const p = place.get(id);
        if (!p || !p.home.startsWith('cell')) continue;
        now[id] = text;
        const v = 'val-' + id, seg = { ...topOf(p.place, id === hit ? 12 : 0), text }, at = Math.max(ends.get(id) ?? 0, id === hit ? done : 0);
        t[v] = !shown(v) ? { ...seg, ...T.POP, delay: at + 100 + Object.keys(now).length * 70 }
          : lastValues[id] === text ? { ...seg, ease: 'back', dur: 380, delay: id === hit ? Math.max(0, done - 700) : 0 }
          : [{ o: 0, s: 0.3, ease: 'in', dur: 150, delay: Math.max(0, at - 150) }, { ...seg, cls: 'tag--coral', ...T.POP, delay: 80 }];
      }
      lastValues = now;
      homes = new Map([...place].map(([id, { home }]) => [id, home]));
      return { t, spots };
    }

    return {
      show(st, { intro = false } = {}) { const { t, spots } = targets(st, intro); sc.set(t); spots.forEach(sc.spot); },
      destroy: sc.destroy,
    };
  }

  // A key whose letter codes add up to `total`; `word` spells the sum.
  Hash.key = (label, total, word = label, cells = 7) => ({ label, sum: `${[...word].join(' + ')} = ${total}`, index: total % cells });
  Iso.Hash = Hash;
})();
