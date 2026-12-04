/*
 * Iso.List: a linked list on a platform. Nodes sit in a row 137.5 apart (or float off it), each
 * with a pointer per lane (next, and prev for doubly linked) that swings to whatever it points at.
 * State: { row, off: { id: x }, next, back, head, tail, prev, walk, dead, fresh, freshBack }.
 */
(function () {
  const K = Iso.K, { C, S, P, r2 } = K;
  const FLOOR = -30, PITCH = 137.5, PLAT = { x: -55, y: -110, d: 220, r: 14 }, platW = (n) => 82.5 + n * PITCH, H = 42, OFF = { y: -96.25, z: 12 };
  const ONE = { w: 80, d: 52, h: 42, split: 51 }, TWO = { w: 96, d: 52, h: 42, cell: 22 };
  const DROP = { ease: 'drop', dur: 540, land: 0.12 }, POP = { from: { s: 0.3 }, ease: 'back', dur: 400 }, GLIDE = { ease: 'inOut', dur: 720 };
  const SWING = { ease: 'back', dur: 700, delay: 140 }, HOP = 620, HOP_GAP = 300, SELF = 'self';
  const cls = (...a) => a.filter(Boolean).join(' ');
  const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const depthAt = (x, y) => 300 + (x + y) / 4;
  const socketDot = ({ x, y }) => { const [cx, cy] = P(x, y, H), r = 5 * Math.SQRT2; return `<ellipse class="node__socket" cx="${r2(cx)}" cy="${r2(cy)}" rx="${r2(r * C)}" ry="${r2(r * S)}"/>`; };
  const frontCell = (a, b, { d, h }) => K.path([P(a, d, 0), P(b, d, 0), P(b, d, h), P(a, d, h)]);
  const seam = (x, { d, h }) => K.path([P(x, d, 0), P(x, d, h), P(x, 0, h)], false);
  const box = (p) => `<path class="s-ink" d="${p.base}"/><path class="s-ink" d="${p.edges.left}"/><path class="s-ink" d="${p.edges.front}"/><path class="s-ink" d="${p.edges.right}"/>`;

  function oneNode(label) {
    const { w, d, h, split } = ONE, p = K.prism({ x: 0, y: 0, w, d, h });
    return K.groundShadow({ w, d }) + `<path class="block__face" d="${p.left.d}"/><path class="node__cell" d="${frontCell(split, w, ONE)}"/>${K.sideFace(p.right.d)}` +
      `<path class="block__top" d="${p.top.d}"/><path class="node__cell" d="${K.plate({ x: split, y: 0, z: h, w: w - split, d }).d}"/><path class="s-ink s-hair" d="${seam(split, ONE)}"/>` +
      `<path class="block__rim" d="${p.top.d}"/>${box(p)}${socketDot({ x: 65.5, y: 26 })}<text class="t-face t-node" transform="${K.onFace.left(P(split / 2, d, h / 2))}">${T(label)}</text>`;
  }
  const LANES2 = {
    next: { socket: { x: 85, y: 38 }, landing: { x: 4, y: 38 }, stand: { x: 13, y: 38 }, nothing: { x: TWO.w + 34, y: 38 } },
    back: { socket: { x: 11, y: 14 }, landing: { x: TWO.w - 4, y: 14 }, stand: { x: TWO.w - 13, y: 14 }, nothing: { x: -34, y: 14 } },
  };
  function twoNode(label) {
    const { w, d, h, cell } = TWO, p = K.prism({ x: 0, y: 0, w, d, h });
    return K.groundShadow({ w, d }) + `<path class="block__face" d="${p.left.d}"/><path class="node__cell" d="${frontCell(0, cell, TWO)}"/><path class="node__cell" d="${frontCell(w - cell, w, TWO)}"/>${K.sideFace(p.right.d)}` +
      `<path class="block__top" d="${p.top.d}"/><path class="node__cell" d="${K.plate({ x: 0, y: 0, z: h, w: cell, d }).d}"/><path class="node__cell" d="${K.plate({ x: w - cell, y: 0, z: h, w: cell, d }).d}"/>` +
      `<path class="s-ink s-hair" d="${seam(cell, TWO)}"/><path class="s-ink s-hair" d="${seam(w - cell, TWO)}"/><path class="block__rim" d="${p.top.d}"/>${box(p)}` +
      `${socketDot(LANES2.back.socket)}${socketDot(LANES2.next.socket)}<text class="t-face t-node" transform="${K.onFace.left(P(w / 2, d, h / 2))}">${T(label)}</text>`;
  }
  const SINGLE = { node: oneNode, w: ONE.w, mid: ONE.split / 2, label: 'LINKED LIST', lanes: { ptr: { socket: { x: 65.5, y: 26 }, landing: { x: 15, y: 26 }, stand: { x: 15, y: 26 }, nothing: { x: ONE.w + 34, y: 26 } } }, lead: 0, view: [0, 0, 793, 426], origin: [160, 96] };
  const DOUBLE = { node: twoNode, w: TWO.w, mid: TWO.w / 2, label: 'DOUBLY LINKED LIST', lanes: { ptr: LANES2.next, bak: LANES2.back }, lead: 41.25, view: [0, 0, 868, 426], origin: [197, 96] };

  // Where a point on a node's top sits right now (follows its tween and bob).
  const on = (a, { x, y }) => [a.props.x + x, a.props.y + y, a.props.z + H + a.offset.dz];
  function tip({ link, props }, get) {
    const owner = get(link.owner), { lane } = link;
    const end = (e) => (e === SELF ? on(owner, lane.socket) : e === null ? on(owner, lane.nothing) : Array.isArray(e) ? e : on(get(e), lane.landing));
    return lerp(end(link.a), end(link.b), props.t);
  }
  function drawPtr(props, el, { iso, get }, a) {
    if (a.link) K.aim(el, iso.project(...on(get(a.link.owner), a.link.lane.socket)), iso.project(...tip(a, get)));
  }

  function List(grid, svg, labels, { double = false } = {}) {
    const cfg = double ? DOUBLE : SINGLE, lanes = Object.entries(cfg.lanes);
    const sc = Iso.Scene(grid, svg, { view: cfg.view, origin: cfg.origin, floor: FLOOR, defs: K.DEFS });
    const ids = Object.keys(labels), pivot = K.pivot({ w: cfg.w, d: ONE.d }), width = (n) => platW(n) + cfg.lead * 2;
    sc.add('platform', { depth: 0, props: { w: width(3) }, pivot: K.pivot({ w: width(3), d: PLAT.d }), markup: K.slabParts({ label: cfg.label }), shape: (p, el) => K.sizeSlab(el, { w: p.w, d: PLAT.d, h: 30, r: PLAT.r }) });
    for (const id of ids) {
      sc.add(id, { className: 'block node', depth: 300, pivot, markup: cfg.node(labels[id]) });
      for (const [name, lane] of lanes) {
        const a = sc.add(`${name}-${id}`, { className: 'ptr', depth: 600, props: { t: 0 }, draw: drawPtr, tracks: [id], markup: '<path class="ptr__line"/><path class="ptr__head"/>' });
        a.link = { owner: id, a: SELF, b: null, lane };
      }
    }
    sc.add('null', { className: 'tag tag--quiet', depth: 590, markup: K.tag({ lines: ['null'], dx: 3, dy: -13.5, w: 42, lead: false }) });
    sc.add('head', { className: 'tag', depth: 900, markup: K.tag({ lines: ['head'], ...(double ? { dx: -58, dy: -80 } : { dx: -84, dy: -56 }), w: 52 }) });
    if (double) {
      sc.add('null-back', { className: 'tag tag--quiet', depth: 590, markup: K.tag({ lines: ['null'], dx: -45, dy: -13.5, w: 42, lead: false }) });
      sc.add('tail', { className: 'tag', depth: 900, markup: K.tag({ lines: ['tail'], dx: 32, dy: -62, w: 46 }) });
    }
    sc.add('cur', { className: 'tag tag--coral', depth: 910, markup: K.tag({ lines: ['cur'], dx: -27, dy: 17, w: 54 }), setText: K.tagText });
    sc.add('prev', { className: 'tag tag--coral', depth: 910, markup: K.tag({ lines: ['prev'], dx: -24, dy: 17, w: 48 }) });
    sc.add('runner', { className: 'runner', depth: 700, markup: '<circle r="6.5"/>' });
    const shown = (id) => sc.get(id).props.o > 0.001;
    const where = (id) => (shown(id) ? (sc.get(id).props.y < -40 ? 'off' : 'row') : 'nowhere');
    let lastTail = null;

    function plan(st, intro) {
      const { row, off = {}, next = {}, back = {}, head = null, tail = null, prev = null, walk = null, dead = [], fresh = [], freshBack = [] } = st;
      const all = [...row, ...Object.keys(off)], inRow = (id) => row.includes(id);
      const spotOf = (id) => (inRow(id) ? { x: row.indexOf(id) * PITCH, y: 0, z: 0, g: 0 } : { x: off[id], y: OFF.y, z: OFF.z, g: 0 });
      const at = (id, { x, y }) => [spotOf(id).x + x, spotOf(id).y + y, spotOf(id).z + H];
      const sock = (id, l = cfg.lanes.ptr) => at(id, l.socket), land = (id, l = cfg.lanes.ptr) => at(id, l.landing), none = (id, l = cfg.lanes.ptr) => at(id, l.nothing);
      const below = (id) => ({ x: spotOf(id).x + cfg.mid, y: spotOf(id).y + ONE.d, z: spotOf(id).z });
      const glow = (id, t) => ({ x: spotOf(id).x, y: spotOf(id).y, z: 0, w: cfg.w, d: ONE.d, depth: 1, at: t });
      const t = {}, fx = {}, addFx = (id, f) => (fx[id] ??= []).push(f), spots = [];
      let settled = 0;
      const mark = (v) => ((settled = Math.max(settled, v)), v);
      const chain = [];
      for (let id = head; id && all.includes(id) && !chain.includes(id); id = next[id]) chain.push(id);

      const was = Object.fromEntries(ids.map((id) => [id, where(id)]));
      const arriving = row.filter((id) => was[id] === 'nowhere'), leaving = row.filter((id) => was[id] === 'off');
      const stepping = Object.keys(off).filter((id) => was[id] === 'row');
      const sliding = row.filter((id) => was[id] === 'row' && Math.abs(sc.get(id).props.x - spotOf(id).x) > 1);
      const stay = row.filter((id) => was[id] === 'row');
      const reorder = stay.some((a, i) => stay.slice(i + 1).some((b) => sc.get(a).props.x > sc.get(b).props.x)) || (leaving.length > 0 && stepping.length > 0);
      const redrop = (id, to, when) => [{ o: 0, s: 0.5, ease: 'in', dur: 220, cls: sc.get(id).cls }, { ...to, enter: { z: 150 }, ...DROP, delay: Math.max(0, when - 220) }];
      const moves = (id) => Math.abs(sc.get(id).props.x - spotOf(id).x) > 1, arcOf = (id, h) => (moves(id) ? 96 : h);
      const deal = intro ? 660 : 0, dealt = arriving.length ? deal + (arriving.length - 1) * 170 + DROP.dur : 0;
      const landsAt = {};
      let swung = false, drawn = 0;

      for (const [name, lane] of lanes) {
        const fwd = name === 'ptr', map = fwd ? next : back, hot = fwd ? fresh : freshBack;
        for (const id of ids) {
          const pid = `${name}-${id}`, a = sc.get(pid), to = all.includes(id) ? map[id] : undefined, vis = shown(pid);
          const c = dead.includes(id) ? 'is-out' : hot.includes(id) ? 'is-fresh' : '';
          if (to === undefined) {
            if (vis) { a.link = { ...a.link, a: SELF }; t[pid] = { t: 0, o: 0, ease: 'in', dur: 340, cls: a.cls }; }
          } else {
            if (vis) {
              if (a.link.b === to) t[pid] = { t: 1, dur: 0, cls: c };
              else {
                a.link = { owner: id, a: tip(a, sc.get), b: to, lane };
                a.props.t = 0;
                t[pid] = { t: 1, ...SWING, cls: c };
                swung = true;
                if (to) landsAt[to] = SWING.delay + SWING.dur - 80;
              }
            } else {
              const k = chain.indexOf(id), order = k < 0 ? chain.length : fwd ? k : chain.length * 2 - 1 - k, when = dealt ? dealt + 90 + order * 260 : 180;
              a.link = { owner: id, a: SELF, b: to, lane };
              t[pid] = { t: 1, from: { t: 0 }, ease: 'out', dur: 480, delay: when, cls: c };
              drawn = Math.max(drawn, when + 480);
              if (to) landsAt[to] = when + 480;
            }
            a.tracks = [id, to].filter(Boolean);
          }
        }
      }
      mark(drawn);
      const swungEnd = swung ? mark(SWING.delay + SWING.dur) + 60 : 0, stepAt = swung ? 480 : 0;
      const slideAt = stepping.length ? stepAt + 520 : swungEnd, backAt = slideAt + (sliding.length ? 260 : 0);
      const widens = shown('platform') && width(row.length) > sc.get('platform').props.w + 1;
      t.platform = { x: PLAT.x - cfg.lead, y: PLAT.y, z: FLOOR, g: FLOOR, w: width(row.length), ...(shown('platform') ? { ...GLIDE, delay: slideAt } : { enter: { z: 150 }, ease: 'drop', dur: 600, land: 0.04 }) };

      for (const id of all) {
        const s = spotOf(id), to = { ...s, depth: depthAt(s.x, s.y), cls: cls(dead.includes(id) && 'is-out'), bob: inRow(id) ? 0 : 2.6 };
        if (arriving.includes(id)) {
          const after = stepping.length ? stepAt + 820 : sliding.length ? slideAt + GLIDE.dur - 160 : widens ? slideAt + GLIDE.dur - 220 : 0;
          const when = Math.max(deal, after) + arriving.indexOf(id) * 170;
          t[id] = { ...to, enter: { z: 150 }, ...DROP, delay: when };
          mark(when + DROP.dur);
        } else if (was[id] === 'nowhere') {
          t[id] = { ...to, enter: { z: 130 }, ease: 'out', dur: 860, delay: deal };
          mark(deal + 860);
        } else if (leaving.includes(id)) {
          const when = backAt + leaving.indexOf(id) * 140 + (moves(id) && sliding.length ? GLIDE.dur - 320 : 0);
          t[id] = reorder ? redrop(id, to, when + 240) : { ...to, ease: 'inOut', dur: 760, arc: arcOf(id, 30), delay: when, land: 0.13 };
          spots.push(glow(id, mark(when + 760)));
          delete landsAt[id];
        } else if (stepping.includes(id)) {
          t[id] = reorder ? redrop(id, to, stepAt + 460) : { ...to, ease: 'inOut', dur: 820, arc: arcOf(id, 34), delay: stepAt };
          mark(stepAt + 820);
          for (const [name] of lanes) { const p = t[`${name}-${id}`]; if (p) t[`${name}-${id}`] = { ...p, delay: stepAt }; }
        } else if (sliding.includes(id) && reorder) { t[id] = redrop(id, to, slideAt + 460); mark(slideAt + 460 + DROP.dur); }
        else if (sliding.includes(id)) { t[id] = { ...to, ...GLIDE, delay: slideAt }; mark(slideAt + GLIDE.dur); }
        else t[id] = { ...to, dur: 420 };
      }
      if (!intro) for (const [id, when] of Object.entries(landsAt)) {
        if (inRow(id) && was[id] === 'row') { addFx(id, { type: 'squash', at: when, amp: 0.07 }); spots.push({ ...glow(id, when + 20), x: sc.get(id).props.x }); }
      }
      for (const id of ids) {
        if (all.includes(id) || !shown(id)) continue;
        const a = sc.get(id);
        t[id] = { z: a.props.z + 96, o: 0, s: 0.86, ease: 'in', dur: 780, cls: a.cls };
      }
      const last = chain[chain.length - 1];
      if (head) t.head = { x: spotOf(head).x + 7, y: spotOf(head).y + 9, z: H, ...POP, delay: intro ? deal + DROP.dur + 40 : 0 };
      if (last && next[last] === null) {
        const [x, y, z] = none(last);
        t.null = { x, y, z, ...(shown('null') && sliding.includes(last) ? { ...GLIDE, delay: slideAt } : { ...POP, delay: drawn ? drawn - 120 : 0 }) };
      }
      if (double && head && back[head] === null) {
        const [x, y, z] = none(head, cfg.lanes.bak);
        t['null-back'] = { x, y, z, ...(shown('null-back') && sliding.includes(head) ? { ...GLIDE, delay: slideAt } : { ...POP, delay: drawn ? drawn - 120 : 0 }) };
      }
      if (double && tail) {
        const to = { x: spotOf(tail).x + cfg.w - 7, y: spotOf(tail).y + 9, z: H };
        t.tail = shown('tail') ? (lastTail === tail ? { ...to, ...GLIDE, delay: slideAt } : { ...to, ease: 'inOut', dur: 520, delay: Math.max(0, settled - 260) }) : { ...to, ...POP, delay: intro ? deal + DROP.dur + 200 : 0 };
      }
      lastTail = tail;
      if (prev) t.prev = { ...below(prev), ...(shown('prev') ? { ease: 'inOut', dur: 520 } : POP), delay: intro ? mark(drawn + 100) : 0 };
      if (walk) {
        const start = intro ? mark(drawn + 200) : 220;
        const [laneName, lane] = double && walk.length > 1 && row.indexOf(walk[1]) < row.indexOf(walk[0]) ? ['bak', cfg.lanes.bak] : ['ptr', cfg.lanes.ptr];
        const stand = (id) => { const [x, y, z] = at(id, lane.stand); return { x, y, z }; };
        t.cur = walk.map((id, n) => (n === 0 ? { ...below(id), text: 'cur', ...(shown('cur') ? { ease: 'inOut', dur: POP.dur } : POP), delay: start }
          : { ...below(id), text: `${n} hop${n > 1 ? 's' : ''}`, ease: 'inOut', dur: HOP, delay: HOP_GAP }));
        t.runner = walk.map((id, n) => (n === 0 ? { ...stand(id), ...(shown('runner') ? { ease: 'inOut', dur: POP.dur } : POP), delay: start }
          : { ...stand(id), path: [sock(walk[n - 1], lane)], ease: 'inOut', dur: HOP, delay: HOP_GAP }));
        walk.forEach((id, n) => {
          const when = start + POP.dur + n * 920;
          addFx(id, { type: 'squash', at: when - 70, amp: 0.075 });
          spots.push(glow(id, when - 60));
          const p = t[`${laneName}-${id}`];
          if (n < walk.length - 1 && p) t[`${laneName}-${id}`] = [p, { cls: 'is-walked', delay: Math.max(0, when + HOP_GAP - (p.delay ?? 0) - (p.dur ?? 0)) }];
          mark(when);
        });
      }
      for (const [id, list] of Object.entries(fx)) {
        const s = t[id];
        if (s) { if (Array.isArray(s)) s[0] = { ...s[0], fx: list }; else t[id] = { ...s, fx: list }; }
      }
      const flows = [];
      if (!walk && chain.length) {
        const route = [land(chain[0])];
        chain.forEach((id, n) => { route.push(sock(id)); route.push(n < chain.length - 1 ? land(chain[n + 1]) : next[id] === null ? none(id) : sock(id)); });
        flows.push({ route, rate: 0.62, speed: 135 });
      }
      if (double && tail && !walk) {
        const l = cfg.lanes.bak, route = [at(tail, l.stand)], seen = [];
        for (let id = tail; id && all.includes(id) && !seen.includes(id) && back[id] !== undefined; id = back[id]) {
          seen.push(id);
          route.push(sock(id, l), back[id] === null ? none(id, l) : land(back[id], l));
        }
        if (route.length > 1) flows.push({ route, rate: 0.62, speed: 135 });
      }
      return { t, spots, flows, settled };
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

  Iso.List = List;
})();
