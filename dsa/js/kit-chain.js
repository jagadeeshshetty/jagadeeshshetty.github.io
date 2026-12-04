/*
 * Iso.Chain: a fixed row of singly linked nodes with named cursors standing under them (fast and
 * slow pointers, reversing a list). Pointers to a neighbour are straight; any other pointer is a
 * wire routed over the back of the row. State: { next, head, cursors: { name: id | 'before' |
 * 'after' }, hops: { name: [ids] }, fresh, found, say: { at, text }, flow }.
 */
(function () {
  const K = Iso.K;
  const FLOOR = -30, H = 42, DEPTH = 220, BACK = -34, NODE = { w: 80, d: 52, split: 51 }, SOCKET = { x: 65.5, y: 26 }, LANDING = { x: 15, y: 26 };
  const DROP = { ease: 'drop', dur: 540, land: 0.12 }, POP = { from: { s: 0.3 }, ease: 'back', dur: 400 }, SWING = { ease: 'back', dur: 700, delay: 140 };
  const HOP = 460, FIRST = 240, ROUND = 1400;
  const r2 = (v) => Math.round(v * 100) / 100;

  // A pointer that grows along a route of points as t goes 0 → 1, with its head at the tip.
  function drawWire({ t }, el, { iso }, a) {
    const [line, head] = el.children, pts = (a.route ?? []).map((p) => iso.project(...p));
    if (pts.length < 2 || t <= 0.001) { line.setAttribute('d', ''); head.setAttribute('d', ''); return; }
    const lens = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
    let left = lens.reduce((s, v) => s + v, 0) * Math.min(1, t), from = pts[0];
    const walked = [pts[0]];
    for (let i = 0; i < lens.length && left > 0; i++) {
      const k = Math.min(1, left / lens[i]);
      from = pts[i];
      walked.push([pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k]);
      left -= lens[i];
    }
    K.aim(el, from, walked[walked.length - 1]);
    const lead = walked.slice(0, -1).map(([x, y], i) => `${i ? 'L' : 'M'}${r2(x)} ${r2(y)}`).join('');
    line.setAttribute('d', lead + (line.getAttribute('d') || '').replace(/^M/, walked.length > 2 ? 'L' : 'M'));
  }
  const nodeMarkup = (label) => {
    const p = K.prism({ x: 0, y: 0, w: NODE.w, d: NODE.d, h: H }), { C, S, P } = K, { split, w, d } = NODE;
    const front = K.path([P(split, d, 0), P(w, d, 0), P(w, d, H), P(split, d, H)]), seam = K.path([P(split, d, 0), P(split, d, H), P(split, 0, H)], false);
    const [cx, cy] = P(SOCKET.x, SOCKET.y, H), r = 5 * Math.SQRT2;
    return K.groundShadow({ w, d }) + `<path class="block__face" d="${p.left.d}"/><path class="node__cell" d="${front}"/>${K.sideFace(p.right.d)}` +
      `<path class="block__top" d="${p.top.d}"/><path class="node__cell" d="${K.plate({ x: split, y: 0, z: H, w: w - split, d }).d}"/><path class="s-ink s-hair" d="${seam}"/>` +
      `<path class="block__rim" d="${p.top.d}"/><path class="s-ink" d="${p.base}"/><path class="s-ink" d="${p.edges.left}"/><path class="s-ink" d="${p.edges.front}"/><path class="s-ink" d="${p.edges.right}"/>` +
      `<ellipse class="node__socket" cx="${r2(cx)}" cy="${r2(cy)}" rx="${r2(r * C)}" ry="${r2(r * S)}"/><text class="t-face t-node" transform="${K.onFace.left(P(split / 2, d, H / 2))}">${label}</text>`;
  };

  function Chain(grid, svg, { labels, pitch = 137.5, lead = 55, cursors = {} }) {
    const ids = Object.keys(labels), n = ids.length, w = (n - 1) * pitch + NODE.w + 85 + lead;
    const sc = Iso.Scene(grid, svg, { view: [0, 0, r2((w + DEPTH) * 0.9063 + 70), 426], origin: [r2((DEPTH / 2 + lead) * 0.9063 + 24), 96], floor: FLOOR, defs: K.DEFS });
    const idx = (id) => ids.indexOf(id), X = (i) => i * pitch;
    sc.add('platform', { depth: 0, pivot: K.pivot({ w, d: DEPTH }), markup: K.slab({ w, d: DEPTH, h: 30, r: 14, label: 'LINKED LIST' }) });
    ids.forEach((id) => {
      sc.add(id, { className: 'block node', depth: 300, pivot: K.pivot(NODE), markup: nodeMarkup(labels[id]) });
      sc.add('ptr-' + id, { className: 'ptr', depth: 600, props: { x1: 0, y1: 0, z1: 0, x2: 0, y2: 0, z2: 0 }, draw: K.pointer.draw, markup: K.pointer.markup });
    });
    sc.add('wire', { className: 'ptr', depth: 601, props: { t: 0 }, draw: drawWire, markup: K.pointer.markup });
    sc.add('null-after', { className: 'tag tag--quiet', depth: 590, markup: K.tag({ lines: ['null'], dx: 3, dy: -13.5, w: 42, lead: false }) });
    sc.add('null-before', { className: 'tag tag--quiet', depth: 590, markup: K.tag({ lines: ['null'], dx: -45, dy: -13.5, w: 42, lead: false }) });
    sc.add('head', { className: 'tag', depth: 900, markup: K.tag({ lines: ['head'], dx: -40, dy: -70, w: 52 }) });
    sc.add('say', { className: 'tag tag--coral', depth: 905, markup: K.tag({ lines: [''], dx: -30, dy: -74, w: 120 }), setText: K.tagText });
    for (const [name, { level = 0, tone = '', runner }] of Object.entries(cursors)) {
      const tw = name.length * 7.4 + 22;
      sc.add('cur-' + name, { className: `tag ${tone}`.trim(), depth: 910 + level, markup: K.tag({ lines: [name], dx: -tw / 2, dy: 17 + level * 32, w: tw }) });
      if (runner !== undefined) sc.add('run-' + name, { className: `runner ${runner}`.trim(), depth: 700 + level, markup: '<circle r="6.5"/>' });
    }
    const shown = (id) => sc.get(id).props.o > 0.001;
    const spotOf = (i) => ({ x: X(i), y: 0, z: 0, g: 0, depth: 300 + X(i) / 4 });
    const sock = (i) => [X(i) + SOCKET.x, SOCKET.y, H], land = (i) => [X(i) + LANDING.x, LANDING.y, H];
    const landBack = (i) => [X(i) + NODE.w - 2, SOCKET.y, H], landTop = (i) => [X(i) + LANDING.x, 8, H];
    const none = (i) => (i === 0 && n > 1 ? [X(0) - 34, SOCKET.y, H] : [X(i) + NODE.w + 34, SOCKET.y, H]);
    const over = (i, j) => [sock(i), [X(i) + SOCKET.x, BACK, H], [X(j) + LANDING.x, BACK, H], landTop(j)];
    function link(i, to) {
      if (to === null) return { kind: 'straight', tip: none(i), none: i === 0 && n > 1 ? 'before' : 'after' };
      const j = idx(to);
      return j === i + 1 ? { kind: 'straight', tip: land(j) } : j === i - 1 ? { kind: 'straight', tip: landBack(j) } : { kind: 'wire', route: over(i, j) };
    }
    const tipOf = ([x, y, z]) => ({ x2: x, y2: y, z2: z }), baseOf = ([x, y, z]) => ({ x1: x, y1: y, z1: z });
    const under = (at) => ({ x: at === 'before' ? X(0) - 55 : at === 'after' ? X(n - 1) + NODE.w + 55 : X(idx(at)) + NODE.split / 2, y: NODE.d, z: 0 });
    const stand = (id, level) => ({ x: X(idx(id)) + LANDING.x + 3, y: 17 + level * 18, z: H });
    const pathBetween = (name, from, to, st) => { const l = link(idx(from), st.next[from]); return l.kind === 'wire' ? l.route.slice(0, 3) : [sock(idx(from))]; };
    let lastAt = {};

    function plan(st, intro) {
      const { next = {}, head = null, cursors: at = {}, hops = {}, fresh = [], found = null, say = null } = st;
      const deal = intro ? 660 : 0, t = { platform: { x: -lead, y: -110, z: FLOOR, g: FLOOR, enter: { z: 150 }, ease: 'drop', dur: 600, land: 0.04 } };
      const fx = {}, spots = [], first = !shown(ids[0]), dealt = first ? deal + (n - 1) * 150 + DROP.dur : 0;
      let drawn = dealt, swung = 0, wire = null;
      const nulls = new Set(), hadWire = shown('wire');
      ids.forEach((id, i) => {
        const pid = 'ptr-' + id, a = sc.get(pid), to = next[id], l = to === undefined ? null : link(i, to), c = fresh.includes(id) ? 'is-fresh' : '';
        if (l?.none) nulls.add(l.none);
        if (l?.kind === 'wire') wire = { hop: l, cls: c };
        if (l?.kind !== 'straight') { if (shown(pid)) t[pid] = { ...baseOf(sock(i)), ...tipOf(sock(i)), o: 0, ease: 'in', dur: 300, cls: a.cls }; return; }
        const to2 = { ...baseOf(sock(i)), ...tipOf(l.tip) };
        if (shown(pid)) {
          if (Math.abs(a.props.x2 - to2.x2) > 1 || Math.abs(a.props.y2 - to2.y2) > 1) { t[pid] = { ...to2, ...SWING, cls: c }; swung = SWING.delay + SWING.dur; }
          else t[pid] = { ...to2, dur: 0, cls: c };
        } else {
          const when = first ? dealt + 90 + i * 220 : hadWire ? 460 : 160;
          t[pid] = { ...to2, from: tipOf(sock(i)), ease: 'out', dur: 480, delay: when, cls: c };
          drawn = Math.max(drawn, when + 480);
        }
      });
      const wa = sc.get('wire');
      if (wire) {
        wa.route = wire.hop.route;
        t.wire = hadWire ? { t: 1, dur: 0, cls: wire.cls } : { t: 1, from: { t: 0 }, ease: 'inOut', dur: 1000, delay: Math.max(drawn + 120, 380), cls: wire.cls };
        if (!hadWire) drawn = Math.max(drawn, 380) + 1120;
      } else if (hadWire) t.wire = { t: 0, o: 0, ease: 'in', dur: 420, cls: wa.cls };
      const ready = Math.max(drawn, swung);
      ids.forEach((id, i) => {
        const to = { ...spotOf(i), cls: found === id ? 'is-found' : '' };
        t[id] = first ? { ...to, enter: { z: 150 }, ...DROP, delay: deal + i * 150 } : { ...to, dur: 300 };
      });
      let end = ready;
      const landings = [];
      for (const [name, { level = 0, pace = 1, runner }] of Object.entries(cursors)) {
        const where = at[name];
        if (where === undefined) continue;
        if (where === 'before' || where === 'after') nulls.add(where);
        const tag = 'cur-' + name, run = 'run-' + name, path = hops[name];
        if (path && path.length > 1 && shown(tag) && lastAt[name] === path[0]) {
          const gap = pace === 1 ? ROUND : 700, times = path.slice(1).map((_, k) => 200 + k * gap + FIRST);
          t[tag] = Iso.timeline(path.slice(1).map((id, k) => ({ at: times[k], ...under(id), ease: 'inOut', dur: HOP })));
          if (runner !== undefined) t[run] = Iso.timeline(path.slice(1).map((id, k) => ({ at: times[k], ...stand(id, level), path: pathBetween(name, path[k], id, st), ease: 'inOut', dur: HOP })));
          path.slice(1).forEach((id, k) => landings.push({ id, at: times[k] + HOP }));
          end = Math.max(end, times[times.length - 1] + HOP);
        } else {
          const how = shown(tag) ? { ease: 'inOut', dur: 520, delay: swung } : { ...POP, delay: ready + 80 };
          t[tag] = { ...under(where), ...how };
          if (runner !== undefined && where !== 'before' && where !== 'after') t[run] = { ...stand(where, level), ...how };
          end = Math.max(end, (how.delay ?? 0) + how.dur);
        }
      }
      lastAt = { ...at };
      if (found && !first) t[found] = { ...t[found], delay: Math.max(0, end - 120) };
      for (const { id, at: when } of landings) {
        (fx[id] ??= []).push({ type: 'squash', at: when - 70, amp: 0.07 });
        spots.push({ x: X(idx(id)), y: 0, z: 0, w: NODE.w, d: NODE.d, depth: 1, at: when - 60 });
      }
      for (const [id, list] of Object.entries(fx)) t[id] = { ...t[id], fx: list };
      if (nulls.has('after')) { const [x, y, z] = none(n - 1); t['null-after'] = { x, y, z, ...POP, delay: first ? drawn - 120 : 0 }; }
      if (nulls.has('before')) { const [x, y, z] = none(0); t['null-before'] = { x, y, z, ...POP, delay: first ? drawn - 120 : 0 }; }
      if (head) {
        const to = { x: X(idx(head)) + 7, y: 9, z: H };
        t.head = shown('head') ? { ...to, ease: 'inOut', dur: 760, delay: ready ? ready + 60 : 0 } : { ...to, ...POP, delay: first ? deal + DROP.dur + 40 : 0 };
        if (shown('head') && Math.abs(sc.get('head').props.x - to.x) > 1) end = Math.max(end, ready + 820);
      }
      if (say) {
        const s = { x: X(idx(say.at)) + NODE.w / 2, y: NODE.d / 2, z: H, text: say.text, ...POP, delay: end + 80 };
        t.say = shown('say') ? [{ o: 0, s: 0.3, ease: 'in', dur: 150 }, { ...s, delay: Math.max(0, s.delay - 150) }] : s;
      }
      const flows = [];
      if (st.flow && head) {
        const seen = [], legs = [];
        let id = head;
        while (id && !seen.includes(id) && next[id] !== undefined) {
          const l = link(idx(id), next[id]);
          seen.push(id);
          legs.push(l.kind === 'wire' ? l.route : [sock(idx(id)), l.tip]);
          id = next[id];
        }
        const loop = id ? seen.indexOf(id) : -1, straight = legs.slice(0, loop < 0 ? legs.length : loop).flat();
        if (straight.length) flows.push({ route: [land(idx(head)), ...straight], rate: 0.62, speed: 135 });
        if (loop >= 0) flows.push({ route: [land(idx(id)), ...legs.slice(loop).flat()], rate: 0.62, speed: 135 });
      }
      return { t, spots, flows, settled: end };
    }
    return {
      show(st, { intro = false } = {}) {
        const { t, spots, flows, settled } = plan(st, intro);
        sc.set(t);
        spots.forEach(sc.spot);
        if (flows.length) sc.flow(flows, { after: settled + 260 });
      },
      destroy: sc.destroy,
    };
  }

  Iso.Chain = Chain;
})();
