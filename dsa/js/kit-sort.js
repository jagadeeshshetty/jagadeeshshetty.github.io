/*
 * Iso.SortRow: a strip of value cubes that can be sorted in front of you (maximum subarray, the
 * sorting lessons). Optional `behind` strip (rows deep) holds piles; markers are named tags that
 * slide under cells; a `script` plays swaps, hops, shifts, lifts and looks one after another.
 */
(function () {
  const K = Iso.K, T = Iso.Strip;
  const HELD = T.BOX.h + 26, LANES = [T.BOX.h + 18, T.BOX.h * 2 + 32], SWAP = 760, HOP = 680;
  const cls = (...a) => a.filter(Boolean).join(' ');

  function SortRow(grid, svg, { values, cells, face, behind = null, markers = [] }) {
    const ids = Object.keys(values), w = T.width(Math.max(cells, behind?.cells ?? 0)), rows = behind?.rows ?? 1;
    const backD = behind ? T.ROW * 2 + rows * T.PITCH : 0, FY = behind ? backD + 55 : 0, d = w + FY + T.DEPTH;
    const origin = [Math.round((FY + T.DEPTH) * 0.9063 + 55), behind ? 150 : 210];
    const sc = Iso.Scene(grid, svg, { view: [0, 0, Math.round(d * 0.9063 + 110), Math.round(origin[1] + d * 0.4226 + 120)], origin, floor: -30, defs: K.DEFS, room: { above: 150 } });
    const st = T.strip({ cells, face });
    if (behind) {
      const bf = behind.face ?? ((i) => i), y = T.ROW + (rows - 1) * T.PITCH, bw = T.width(behind.cells);
      const top = Array.from({ length: behind.cells }, (_, i) => `<path class="cell" d="${K.plate({ x: T.PAD + i * T.PITCH + 3, y: y + 3, z: 30, w: T.PITCH - 6, d: T.PITCH - 6, r: 6 }).d}"/>`).join('');
      const labels = Array.from({ length: behind.cells }, (_, i) => `<text class="t-face t-index" transform="${K.onFace.left(K.P(T.PAD + (i + 0.5) * T.PITCH, backD, 15))}">${bf(i)}</text>`).join('');
      sc.add('behind', { depth: 0, pivot: K.pivot({ w: bw, d: backD }), markup: K.slab({ w: bw, d: backD, h: 30, r: 14, top, face: labels }) });
    }
    sc.add('front', { depth: 1, pivot: st.pivot, markup: st.markup });
    for (let i = 0; i < 3; i++) sc.add('band-' + i, { className: 'window', depth: 2, props: { x0: 0, x1: 0, y0: FY }, draw: T.band.draw, markup: T.band.markup });
    for (const id of ids) sc.add(id, { className: 'block', depth: 60, pivot: T.cubePivot, markup: T.cube(values[id], String(values[id]).length > 2 ? 't-value t-value--s' : 't-value t-value--m') });
    markers.forEach((m, i) => { const mw = m.length * 7.4 + 22; sc.add('mark-' + m, { className: 'tag', depth: 900 + i, markup: K.tag({ lines: [m], dx: -mw / 2, dy: 16 + i * 30, w: mw }) }); });
    sc.add('say', { className: 'tag tag--coral', depth: 910, markup: K.tag({ lines: [''], dx: -76, dy: -64, w: 152 }), setText: K.tagText });

    const shown = (id) => sc.get(id).props.o > 0.001;
    const SPOT = {
      main: ({ i }) => ({ ...T.cell(i, 0, FY), depth: 60 + i }),
      back: ({ k, level }) => ({ x: T.PAD + k * T.PITCH + T.INSET, y: T.ROW + (rows - 1 - level) * T.PITCH + T.INSET, z: 0, g: 0, depth: 20 + (rows - 1 - level) * 15 + k }),
      held: ({ i }) => ({ ...T.cell(i, 0, FY), z: HELD, depth: 95 }),
    };
    const spot = (p) => SPOT[p.kind](p), sig = (p) => `${p.kind}:${p.i ?? p.k}:${p.level ?? 0}`;
    let lastKey = null, last = new Map();

    // st = { key, after, row, piles, held: { id, over }, script, bands: [[a, b]], marks: { name: i }, lit, found, dim, say: { over, text } }.
    // `after` names the step this one continues from: when it matches, `script` plays from there.
    function targets(s, intro) {
      const { key = null, after = null, row = [], piles = [], held = null, script = null, bands = [], marks = {}, lit = [], found = [], dim = [], say = null } = s;
      const start = intro ? 700 : 0, drop = { z: -30, g: -30, enter: { z: 150 }, ease: 'drop', dur: 600, land: 0.04 };
      const t = { front: { x: 0, y: FY, ...drop, delay: behind && intro ? 160 : 0 } };
      if (behind) t.behind = { x: 0, y: 0, ...drop };
      const place = new Map();
      row.forEach((id, i) => id && place.set(id, { kind: 'main', i }));
      piles.forEach((p, k) => p.forEach((id, level) => place.set(id, { kind: 'back', k, level })));
      if (held) place.set(held.id, { kind: 'held', i: held.over });
      const look = (id) => cls(place.get(id)?.kind === 'held' && 'is-lifted', found.includes(id) && 'is-found', lit.includes(id) && 'is-active', dim.includes(id) && 'is-out');
      const rest = (id) => ({ ...spot(place.get(id)), cls: look(id), bob: place.get(id).kind === 'held' ? 3 : 0 });
      const notes = [], moved = {};
      let end = start;

      if (script !== null && after !== null && after === lastKey && [...place.keys()].every(shown)) {
        const pos = new Map([...last].filter(([id]) => shown(id)).map(([id, p]) => [id, spot(p)]));
        const segs = new Map(), fx = new Map(), push = (id, seg) => segs.set(id, [...(segs.get(id) ?? []), seg]);
        let at = 160;
        const play = (a) => {
          if (a.swap) {
            const [p, q] = a.swap, [P0, Q0] = [pos.get(p), pos.get(q)];
            [[p, P0, Q0, 0], [q, Q0, P0, 1]].forEach(([id, from, to, lane]) => {
              push(id, { at, x: to.x, y: to.y, z: to.z, g: 0, path: [[from.x, from.y, LANES[lane]], [to.x, to.y, LANES[lane]]], ease: 'inOut', dur: SWAP, land: 0.1, depth: 96 + lane, cls: 'is-lifted' });
              push(id, { at: at + SWAP, depth: to.depth, cls: '', dur: 1 });
            });
            pos.set(p, Q0).set(q, P0);
            return 900;
          }
          if (a.hop) {
            const from = pos.get(a.hop), to = spot(place.get(a.hop));
            push(a.hop, { at, x: to.x, y: to.y, z: to.z, g: 0, path: [[from.x, from.y, Math.max(from.z, HELD)], [to.x, to.y, HELD]], ease: 'inOut', dur: HOP, land: 0.1, depth: 95, cls: 'is-lifted' });
            push(a.hop, { at: at + HOP, depth: to.depth, cls: '', dur: 1 });
            pos.set(a.hop, to);
            return 760;
          }
          if (a.shift) {
            const to = a.to === undefined ? spot(place.get(a.shift)) : SPOT.main({ i: a.to });
            push(a.shift, { at, ...to, ease: 'inOut', dur: 300 });
            pos.set(a.shift, to);
            return 340;
          }
          if (a.lift) {
            const to = { ...pos.get(a.lift), z: HELD, depth: 95 };
            push(a.lift, { at, ...to, cls: 'is-lifted', ease: 'out', dur: 300 });
            pos.set(a.lift, to);
            return 340;
          }
          for (const id of a.look ?? []) fx.set(id, [...(fx.get(id) ?? []), { type: 'hop', at, amp: 7, dur: 260 }]);
          if (a.note) notes.push({ at, ...T.top(pos.get(a.look[0]), 12), text: a.note });
          for (const [m, i] of Object.entries(a.mark ?? {})) (moved[m] ??= []).push({ at, i });
          return 480;
        };
        for (const a of script) at += Array.isArray(a) ? Math.max(...a.map(play)) : play(a);
        end = at;
        for (const id of ids) {
          if (!place.has(id)) continue;
          const list = segs.get(id);
          if (!list) { t[id] = { ...rest(id), dur: 300, fx: fx.get(id) }; continue; }
          const tail = list[list.length - 1];
          list.push({ at: Math.max(end - 1, tail.at + tail.dur), ...rest(id), dur: 1 });
          const chain = Iso.timeline(list);
          chain[0] = { ...chain[0], fx: fx.get(id) };
          t[id] = chain;
        }
      } else {
        let n = 0;
        for (const id of ids) {
          if (!place.has(id)) continue;
          if (shown(id) && last.has(id) && sig(last.get(id)) === sig(place.get(id))) { t[id] = { ...rest(id), dur: 300 }; continue; }
          const at = start + 140 + n++ * (intro ? 90 : 70) + (shown(id) ? 220 : 0), fall = { ...rest(id), enter: { z: 140 }, ...T.DROP, delay: at };
          t[id] = shown(id) ? [{ o: 0, s: 0.5, ease: 'in', dur: 220, cls: sc.get(id).cls }, { ...fall, delay: Math.max(0, at - 220) }] : fall;
          end = Math.max(end, at + T.DROP.dur);
        }
      }
      for (const id of ids) {
        if (place.has(id) || !shown(id)) continue;
        const a = sc.get(id);
        t[id] = { z: a.props.z + 70, o: 0, ease: 'in', dur: 360, cls: a.cls };
      }
      bands.forEach(([a, b], i) => {
        const span = { ...T.band.span(a, b), y0: FY };
        t['band-' + i] = shown('band-' + i) ? { ...span, ease: 'inOut', dur: 520, delay: Math.max(0, end - 400) } : { ...span, from: { x1: span.x0 + 8 }, ease: 'out', dur: 560, delay: end };
      });
      for (const m of markers) {
        const id = 'mark-' + m, first = moved[m]?.[0]?.at ?? 0;
        const hops = (moved[m] ?? []).map(({ at, i }) => ({ at, ...T.under(i, 0, FY), ...(shown(id) || at > first ? { ease: 'inOut', dur: 300 } : T.POP) }));
        if (marks[m] === undefined) { if (hops.length) t[id] = Iso.timeline([...hops, { at: end, o: 0, s: 0.3, ease: 'in', dur: 180 }]); continue; }
        const to = T.under(marks[m], 0, FY);
        t[id] = hops.length ? Iso.timeline([...hops, { at: end, ...to, ease: 'inOut', dur: 300 }])
          : shown(id) ? { ...to, ease: 'inOut', dur: 400, delay: Math.max(0, end - 300) } : { ...to, ...T.POP, delay: end };
      }
      if (say) notes.push({ at: end + 100, ...T.top(T.cell(say.over, 0, FY), 12), text: say.text });
      if (notes.length) {
        const list = [];
        notes.forEach((n, i) => {
          if (i || shown('say')) list.push({ at: Math.max(0, n.at - 130), o: 0, s: 0.3, ease: 'in', dur: 130 });
          list.push({ ...n, ...T.POP });
        });
        if (!say) list.push({ at: end + 500, o: 0, s: 0.3, ease: 'in', dur: 180 });
        t.say = Iso.timeline(list);
      }
      last = place;
      lastKey = key;
      return t;
    }
    return { show: (s, { intro = false } = {}) => sc.set(targets(s, intro)), destroy: sc.destroy };
  }

  Iso.SortRow = SortRow;
})();
