/*
 * Iso.Graph: nodes standing on the floor at grid points, joined by lines (or arrows when directed),
 * with optional weight labels. Used by the Graphs chapter.
 *
 * nodes: { id: { label, at: [col, row] } }; edges: [[a, b, weight?]] (key 'a-b').
 * State: { nodes: [ids shown], edges: [keys shown], lit, found, dim, marks: { id: text }, hot: [edge keys],
 *          cold: [edge keys], weights (show weight tags), tour: [{ to, from? }] (a runner walks it), say: { at, text } }.
 */
(function () {
  const K = Iso.K;
  const BOX = { w: 36, d: 36, h: 30 }, HALF = BOX.w / 2, CELL = 27.5;
  const DROP = { ease: 'drop', dur: 480, land: 0.12 }, POP = { from: { s: 0.3 }, ease: 'back', dur: 320 }, HOP = 380, PAUSE = 260;
  const r2 = (v) => Math.round(v * 100) / 100, cls = (...a) => a.filter(Boolean).join(' ');

  function Graph(grid, svg, { nodes, edges, directed = false }) {
    const ids = Object.keys(nodes);
    const pos = Object.fromEntries(ids.map((id) => [id, { x: ((nodes[id].at[1] + nodes[id].at[0]) / 2) * CELL, y: ((nodes[id].at[1] - nodes[id].at[0]) / 2) * CELL }]));
    const xs = ids.map((id) => nodes[id].at[0] * CELL * 0.9063), ys = ids.map((id) => nodes[id].at[1] * CELL * 0.4226);
    const sc = Iso.Scene(grid, svg, {
      view: [0, 0, r2(Math.max(...xs) - Math.min(...xs) + 280), r2(Math.max(...ys) - Math.min(...ys) + 250)],
      origin: [r2(140 - Math.min(...xs)), r2(150 - Math.min(...ys))], floor: 0, defs: K.DEFS, bare: true,
    });
    const pivot = K.pivot(BOX), mid = (id) => [pos[id].x + HALF, pos[id].y + HALF];
    const list = edges.map(([a, b, weight]) => ({ key: `${a}-${b}`, a, b, weight }));
    const find = (a, b) => list.find((e) => (e.a === a && e.b === b) || (!directed && e.a === b && e.b === a));
    for (const { key, a, b, weight } of list) {
      const [ax, ay] = mid(a), [bx, by] = mid(b), len = Math.hypot(bx - ax, by - ay), stop = directed ? 1 - 31 / len : 1;
      sc.add('edge-' + key, {
        className: 'ptr gedge', depth: 5, props: { t: 0 }, markup: K.pointer.markup,
        draw({ t }, el, { iso }) {
          const f = stop * t, p = iso.project(ax, ay, 0), q = iso.project(ax + (bx - ax) * f, ay + (by - ay) * f, 0);
          if (directed) return K.aim(el, p, q);
          el.firstElementChild.setAttribute('d', t > 0.001 ? `M${r2(p[0])} ${r2(p[1])}L${r2(q[0])} ${r2(q[1])}` : '');
        },
      });
      if (weight !== undefined) sc.add('weight-' + key, { className: 'tag tag--quiet', depth: 850, markup: K.tag({ lines: [String(weight)], dx: -12, dy: -12, w: 24, lead: false }) });
    }
    for (const id of ids) sc.add(id, { className: 'block', depth: 100, pivot, markup: K.block({ ...BOX, label: nodes[id].label, text: nodes[id].label.length > 1 ? 't-value t-value--s' : 't-value t-value--m' }) });
    for (const id of ids) sc.add('mark-' + id, { className: 'tag', depth: 900, markup: K.tag({ lines: [''], dx: -15, dy: -36, w: 30, lead: false }), setText: K.tagText });
    sc.add('runner', { className: 'runner', depth: 800, markup: '<circle r="6.500"/>' });
    sc.add('say', { className: 'tag tag--coral', depth: 910, markup: K.tag({ lines: [''], dx: -76, dy: -78, w: 152 }), setText: K.tagText });

    const shown = (id) => sc.get(id).props.o > 0.001;
    const place = (id) => ({ ...pos[id], z: 0, g: 0, depth: 100 + (pos[id].x + pos[id].y) / 4 });
    const topOf = (id) => ({ x: pos[id].x + HALF, y: pos[id].y + HALF, z: BOX.h });
    let lastMarks = {};

    function targets(st, intro) {
      const { nodes: on = ids, edges: eon = list.map((e) => e.key), lit = [], found = [], dim = [], marks = {}, hot = [], cold = [], weights = true, tour = null, say = null } = st;
      const start = intro ? 260 : 0, t = {}, spots = [], fresh = on.filter((id) => !shown(id)), arrive = {};
      for (const id of ids) {
        const a = sc.get(id);
        if (!on.includes(id)) { if (shown(id)) t[id] = { z: a.props.z + 60, o: 0, ease: 'in', dur: 380, cls: a.cls }; continue; }
        const look = cls(found.includes(id) && 'is-found', lit.includes(id) && 'is-active', dim.includes(id) && 'is-out');
        if (shown(id)) { t[id] = { ...place(id), cls: look, dur: 300 }; arrive[id] = 0; }
        else { const d = start + 120 + fresh.indexOf(id) * 130; t[id] = { ...place(id), cls: look, enter: { z: 130 }, ...DROP, delay: d }; arrive[id] = d + DROP.dur; }
      }
      let built = Math.max(start, ...Object.values(arrive)), n = 0;
      const edgeCls = (key) => cls(hot.includes(key) && 'is-hot', cold.includes(key) && 'is-out');
      for (const { key, a, b, weight } of list) {
        const e = 'edge-' + key, w = 'weight-' + key, show = eon.includes(key) && on.includes(a) && on.includes(b);
        const [ax, ay] = mid(a), [bx, by] = mid(b), centre = { x: (ax + bx) / 2, y: (ay + by) / 2, z: 0 };
        if (!show) { if (shown(e)) t[e] = { t: 0, o: 0, ease: 'in', dur: 300, cls: sc.get(e).cls }; continue; }
        if (shown(e)) {
          t[e] = { t: 1, dur: 0, cls: edgeCls(key) };
          if (weight !== undefined && weights) t[w] = shown(w) ? { ...centre, dur: 0 } : { ...centre, ...POP, delay: 120 + n++ * 90 };
          continue;
        }
        const d = Math.max(arrive[a], arrive[b]) + 80 + n++ * (fresh.length ? 70 : 220);
        t[e] = { t: 1, from: { t: 0 }, ease: 'out', dur: 420, delay: d, cls: edgeCls(key) };
        if (weight !== undefined && weights) t[w] = { ...centre, ...POP, delay: d + 300 };
        built = Math.max(built, d + 420);
      }

      const visitAt = {}, edgeAt = {};
      let toured = built;
      if (tour) {
        const run = [];
        let at = built + 300, here = null;
        tour.forEach(({ to, from }, i) => {
          const src = from ?? here;
          if (src === null || src === to) {
            if (here !== null) run.push({ at, o: 0, s: 0.4, ease: 'in', dur: 160 });
            run.push({ at: at + (here === null ? 0 : 180), ...topOf(to), ...POP });
            at += (here === null ? 0 : 180) + POP.dur;
          } else {
            if (src !== here) { run.push({ at, o: 0, s: 0.4, ease: 'in', dur: 160 }); run.push({ at: at + 180, ...topOf(src), ...POP, dur: 220 }); at += 400; }
            const e = find(src, to);
            if (e) edgeAt[e.key] ??= at + 40;
            run.push({ at, ...topOf(to), ease: 'inOut', dur: HOP, arc: 12 });
            at += HOP;
          }
          if (visitAt[to] === undefined) { visitAt[to] = at; spots.push({ ...pos[to], z: 0, w: BOX.w, d: BOX.d, depth: 4, at: at - 40 }); }
          here = to;
          at += i === tour.length - 1 ? 0 : PAUSE;
        });
        run.push({ at: at + 900, o: 0, s: 0.4, ease: 'in', dur: 240 });
        t.runner = Iso.timeline(run);
        toured = at + 200;
        for (const [id, at2] of Object.entries(visitAt)) {
          if (!t[id] || Array.isArray(t[id])) continue;
          const seg = t[id];
          t[id] = [{ ...seg, cls: cls(dim.includes(id) && 'is-out'), fx: [{ type: 'squash', at: at2 - 60, amp: 0.07 }] }, { cls: seg.cls, dur: 0, delay: Math.max(0, at2 - (seg.delay ?? 0) - seg.dur) }];
        }
        for (const [key, at2] of Object.entries(edgeAt)) {
          const seg = t['edge-' + key];
          if (seg && hot.includes(key)) t['edge-' + key] = [{ ...seg, cls: cls(cold.includes(key) && 'is-out') }, { cls: seg.cls, dur: 0, delay: Math.max(0, at2 - (seg.delay ?? 0) - seg.dur) }];
        }
      }

      const now = {};
      for (const id of on) {
        const text = marks[id];
        if (text === undefined) continue;
        now[id] = String(text);
        const m = 'mark-' + id, tone = found.includes(id) || lit.includes(id) ? 'tag--coral' : dim.includes(id) ? 'tag--quiet' : '';
        const seg = { ...topOf(id), text: String(text), cls: tone }, when = visitAt[id] ?? arrive[id];
        t[m] = !shown(m) ? { ...seg, ...POP, delay: when + 60 }
          : lastMarks[id] !== String(text) ? [{ o: 0, s: 0.3, ease: 'in', dur: 140, delay: Math.max(0, when - 140), cls: sc.get(m).cls }, { ...seg, ...POP, delay: 40 }]
          : visitAt[id] ? [{ ...seg, cls: sc.get(m).cls, dur: 0 }, { cls: tone, dur: 0, delay: visitAt[id] }] : { ...seg, dur: 0 };
      }
      lastMarks = now;
      if (say) {
        const seg = { ...topOf(say.at), text: say.text, ...POP, delay: Math.max(built, toured) + 120 };
        t.say = shown('say') ? [{ o: 0, s: 0.3, ease: 'in', dur: 140 }, { ...seg, delay: Math.max(0, seg.delay - 140) }] : seg;
      }
      return { t, spots };
    }

    return {
      show(st, { animate = true, intro = false } = {}) { const { t, spots } = targets(st, intro); sc.set(t, { animate }); if (animate) spots.forEach(sc.spot); },
      destroy: sc.destroy,
    };
  }

  Iso.Graph = Graph;
})();
