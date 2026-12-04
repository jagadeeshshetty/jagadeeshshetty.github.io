/*
 * Iso.Tree: nodes standing on the floor, each joined to its parent by a branch drawn on the ground.
 * A node's place comes from its path ('' = root, 'L', 'LR', …; '^' = a spot above the root), using
 * `spread[level]` per step down. Used by the Trees chapter (and heaps, which share the shape).
 *
 * State: { tree: { id: path }, spread, lit, found, dim, ends (covered), marks: { id: text }, levels,
 *          walk: [ids] (a runner visits them in order, with notes), notes, ghost: path (one step past the walk's end),
 *          tour: 'pre'|'in'|'post'|'level' (numbers nodes as a depth-first or level walk reaches them), say: { at, text } }.
 */
(function () {
  const K = Iso.K;
  const BOX = { w: 36, d: 36, h: 30 }, HALF = BOX.w / 2;
  const DROP = { ease: 'drop', dur: 480, land: 0.12 }, POP = { from: { s: 0.3 }, ease: 'back', dur: 320 }, GLIDE = { ease: 'inOut', dur: 820 };
  const HOP = 340, GHOST = 420;
  const r2 = (v) => Math.round(v * 100) / 100, cls = (...a) => a.filter(Boolean).join(' ');

  // Branch from the parent's centre towards the child's, drawn up to fraction t.
  function branch({ t }, el, { iso, get }, a) {
    const [child, parent] = (a.ends ?? []).map((id) => get(id)?.props), line = el.firstElementChild;
    if (!child || !parent || t <= 0.001) { line.setAttribute('d', ''); return; }
    const p = [parent.x + HALF, parent.y + HALF], q = [p[0] + (child.x + HALF - p[0]) * t, p[1] + (child.y + HALF - p[1]) * t];
    const [ax, ay] = iso.project(p[0], p[1], 0), [bx, by] = iso.project(q[0], q[1], 0);
    line.setAttribute('d', `M${r2(ax)} ${r2(ay)}L${r2(bx)} ${r2(by)}`);
  }

  function Tree(grid, svg, { labels, spread: baseSpread, room = baseSpread, waiting = false, headroom = null }) {
    const ids = Object.keys(labels), reach = room.reduce((a, b) => a + b, 0), extra = waiting ? room[0] * 0.4226 + 10 : 0;
    const sc = Iso.Scene(grid, svg, {
      view: [0, 0, r2((reach * 2 + BOX.w) * 0.9063 + 200), r2((reach + BOX.w * 2) * 0.4226 + BOX.h + 210 + extra)],
      origin: [r2(reach * 0.9063 + 100 + HALF * 0.9), BOX.h + 120 + extra], floor: 0, defs: K.DEFS, bare: true, room: headroom ? { above: headroom } : {},
    });
    const pivot = K.pivot(BOX);
    for (const id of ids) sc.add(id, { className: 'block', depth: 100, pivot, markup: K.block({ ...BOX, label: labels[id], text: labels[id].length > 1 ? 't-value t-value--s' : 't-value t-value--m' }) });
    for (const id of ids) {
      sc.add('edge-' + id, { className: 'branch', depth: 5, props: { t: 0 }, draw: branch, markup: '<path/>' }).ends = null;
      sc.add('mark-' + id, { className: 'tag tag--coral', depth: 900, markup: K.tag({ lines: [''], dx: -15, dy: -36, w: 30, lead: false }), setText: K.tagText });
    }
    for (let k = 0; k <= room.length; k++) {
      sc.add(`level-${k}`, { className: 'tag tag--quiet', depth: 890, markup: K.tag({ lines: [`depth ${k}`], dx: -92, dy: -13.5, w: 64 }) });
      sc.add(`level-${k}-r`, { className: 'tag tag--quiet', depth: 890, markup: K.tag({ lines: [`depth ${k}`], dx: 28, dy: -13.5, w: 64 }) });
    }
    sc.add('runner', { className: 'runner', depth: 800, markup: '<circle r="6.500"/>' });
    sc.add('say', { className: 'tag tag--coral', depth: 910, markup: K.tag({ lines: [''], dx: -76, dy: -78, w: 152 }), setText: K.tagText });

    const shown = (id) => sc.get(id).props.o > 0.001;
    let lastParent = {}, lastDepth = {}, lastMarks = {};

    function targets(st, intro) {
      const { tree, spread = baseSpread, lit = [], found = [], dim = [], ends = [], marks = {}, levels = false, walk = null, notes = [], ghost = null, tour = null, say = null } = st;
      const start = intro ? 260 : 0, t = {}, spots = [];
      const at = (path) => {
        if (path === '^') return { x: -spread[0] / 2, y: -spread[0] / 2 };
        let x = 0, y = 0;
        [...path].forEach((c, i) => (c === 'R' ? (x += spread[i]) : (y += spread[i])));
        return { x, y };
      };
      const place = (path) => ({ ...at(path), z: 0, g: 0, depth: 100 + (at(path).x + at(path).y) / 4 });
      const topOf = (path, up = 0) => ({ x: at(path).x + HALF, y: at(path).y + HALF, z: BOX.h + up });
      const byPath = Object.fromEntries(Object.entries(tree).map(([id, p]) => [p, id]));
      const live = ids.filter((id) => tree[id] !== undefined);
      const order = (a, b) => tree[a].length - tree[b].length || at(tree[a]).x - at(tree[a]).y - (at(tree[b]).x - at(tree[b]).y);
      const fresh = live.filter((id) => !shown(id)).sort(order), gap = intro || fresh.length > 2 ? 150 : 260;
      const walkOld = walk !== null && walk.every(shown);
      const built = fresh.length && !walkOld ? start + 260 + (fresh.length - 1) * gap + DROP.dur : start;
      const visits = [];
      let clock = built + 200;
      if (walk) walk.forEach((id, i) => { clock += i ? 760 : 0; visits.push({ id, at: clock + (i ? 0 : POP.dur), note: notes[i] }); });
      const walked = walk ? visits[visits.length - 1].at + (ghost ? 760 : 0) + 260 : 0;
      const arrive = {};
      let settled = start;

      const moves = live.filter(shown).map((id) => {
        const { x, y } = sc.get(id).props, to = at(tree[id]), up = to.x + to.y < x + y - 1, deeper = tree[id].length - (lastDepth[id] ?? tree[id].length);
        return { id, from: { x, y }, to, moves: Math.abs(x - to.x) > 1 || Math.abs(y - to.y) > 1, arc: up ? 48 : deeper > 1 ? 92 : 0 };
      });
      const arcs = Object.fromEntries(moves.map(({ id, arc }) => [id, arc]));
      const crash = moves.some((a, i) => moves.slice(i + 1).some((b) => {
        if (!a.moves && !b.moves) return false;
        for (let p = 0; p <= 1.001; p += 0.05) {
          const pos = (m) => ({ x: m.from.x + (m.to.x - m.from.x) * (m.moves ? p : 0), y: m.from.y + (m.to.y - m.from.y) * (m.moves ? p : 0), z: m.moves ? 4 * p * (1 - p) * m.arc : 0 });
          const [u, v] = [pos(a), pos(b)];
          if (Math.abs(u.x - v.x) < BOX.w && Math.abs(u.y - v.y) < BOX.d && Math.abs(u.z - v.z) < BOX.h + 3) return true;
        }
        return false;
      }));
      let redeal = 0;
      for (const id of ids) {
        const a = sc.get(id);
        if (tree[id] === undefined) { if (shown(id)) t[id] = { z: a.props.z + 60, o: 0, ease: 'in', dur: 380, cls: a.cls }; continue; }
        const to = place(tree[id]), look = cls(found.includes(id) && 'is-found', lit.includes(id) && 'is-active', dim.includes(id) && 'is-out', ends.includes(id) && 'is-covered');
        const moved = Math.abs(a.props.x - to.x) > 1 || Math.abs(a.props.y - to.y) > 1;
        if (!shown(id)) {
          const d = (walkOld ? walked : start) + 260 + fresh.indexOf(id) * gap;
          t[id] = { ...to, cls: look, enter: { z: 130 }, ...DROP, delay: d };
          arrive[id] = d + DROP.dur;
        } else if (crash && moved) {
          const d = 260 + redeal++ * 100;
          t[id] = [{ o: 0, s: 0.5, ease: 'in', dur: 220, cls: a.cls }, { ...to, cls: look, enter: { z: 130 }, ...DROP, delay: d - 220 }];
          arrive[id] = d + DROP.dur;
        } else if (moved) { t[id] = { ...to, cls: look, ...GLIDE, arc: arcs[id] ?? 0, delay: 160 }; arrive[id] = 160 + GLIDE.dur; }
        else { t[id] = { ...to, cls: look, dur: 300 }; arrive[id] = 0; }
        settled = Math.max(settled, arrive[id]);
      }

      const parents = {}, before = settled;
      let rewired = false;
      for (const id of ids) {
        const e = 'edge-' + id, edge = sc.get(e), parent = tree[id] && tree[id] !== '^' ? byPath[tree[id].slice(0, -1)] : undefined;
        if (!parent) { if (shown(e)) t[e] = { t: 0, o: 0, ease: 'in', dur: 260 }; continue; }
        parents[id] = parent;
        const c = dim.includes(id) ? 'is-out' : '', grow = { t: 1, from: { t: 0 }, ease: 'out', dur: 360, cls: c };
        if (shown(e)) {
          if (lastParent[id] === parent) t[e] = { t: 1, dur: 0, cls: c };
          else { t[e] = [{ t: 0, o: 0, ease: 'in', dur: 200 }, { ...grow, data: { ends: [id, parent] }, delay: Math.max(0, before - 260) }]; rewired = true; }
        } else { edge.ends = [id, parent]; t[e] = { ...grow, delay: Math.max(arrive[parent] ?? 0, shown(id) ? settled : arrive[id] - 300) }; }
        edge.tracks = [id, parent];
      }
      lastParent = parents;
      lastDepth = Object.fromEntries(live.map((id) => [id, tree[id].length]));
      if (rewired) settled = before + 320;

      const visitNo = {};
      let toured = 0;
      if (tour) {
        const t0 = Math.max(settled, start) + 320, run = [{ at: t0, ...topOf(''), ...POP }];
        let now = t0 + POP.dur + 120, n = 0;
        const mark = (id) => (visitNo[id] = { at: now, n: ++n });
        const pace = Math.max(150, Math.min(360, 4400 / Math.max(1, (live.length - 1) * (tour === 'level' ? 1 : 2))));
        const go = (id, arc = 12) => { run.push({ at: now + pace * 0.28, ...topOf(tree[id]), ease: 'inOut', dur: pace * 0.72, arc }); now += pace; };
        if (tour === 'level') [...live].sort(order).forEach((id, i) => { if (i) go(id, 24); mark(id); now += 160; });
        else {
          const rec = (id) => {
            const l = byPath[tree[id] + 'L'], r = byPath[tree[id] + 'R'];
            if (tour === 'pre') mark(id);
            if (l) { go(l); rec(l); go(id); }
            if (tour === 'in') mark(id);
            if (r) { go(r); rec(r); go(id); }
            if (tour === 'post') mark(id);
          };
          rec(byPath['']);
        }
        run.push({ at: now + 500, o: 0, s: 0.4, ease: 'in', dur: 240 });
        t.runner = Iso.timeline(run);
        toured = now + 300;
      }

      if (walk) {
        const run = visits.map(({ id, at: a }, i) => (i ? { at: a - HOP, ...topOf(tree[id]), ease: 'inOut', dur: HOP, arc: 12 } : { at: a - POP.dur, ...topOf(tree[id]), ...POP }));
        const says = visits.filter((v) => v.note).map(({ id, at: a, note }) => ({ at: a + 40, ...topOf(tree[id]), text: note }));
        let last = visits[visits.length - 1].at;
        if (ghost) {
          const g = { x: at(ghost).x + HALF, y: at(ghost).y + HALF, z: 4 };
          run.push({ at: last + GHOST, ...g, ease: 'inOut', dur: HOP, arc: 12 });
          last += 760;
          spots.push({ ...at(ghost), z: 0, w: BOX.w, d: BOX.d, depth: 4, at: last - 40 });
          if (notes[visits.length]) says.push({ at: last + 40, ...g, text: notes[visits.length] });
        }
        run.push({ at: last + (!fresh.length || ghost ? 1500 : 300), o: 0, s: 0.4, ease: 'in', dur: 240 });
        t.runner = Iso.timeline(run);
        if (says.length) {
          const seq = [];
          says.forEach((s, i) => { if (i || shown('say')) seq.push({ at: Math.max(0, s.at - 130), o: 0, s: 0.3, ease: 'in', dur: 130 }); seq.push({ ...s, ...POP }); });
          t.say = Iso.timeline(seq);
        }
        for (const { id, at: a } of visits) {
          const seg = t[id], calm = cls(dim.includes(id) && 'is-out', ends.includes(id) && 'is-covered');
          const hit = cls(found.includes(id) ? 'is-found' : 'is-active', ends.includes(id) && 'is-covered');
          t[id] = [{ ...seg, cls: calm, fx: [{ type: 'squash', at: a - 60, amp: 0.07 }] }, { cls: hit, dur: 0, delay: Math.max(0, a - (seg.delay ?? 0) - (seg.dur ?? 300)) }];
        }
      }

      const now = {};
      for (const id of live) {
        const text = visitNo[id] ? String(visitNo[id].n) : marks[id];
        if (text === undefined) continue;
        now[id] = text;
        const m = 'mark-' + id, seg = { ...topOf(tree[id]), text }, when = visitNo[id] ? visitNo[id].at : Math.max(arrive[id], walked);
        if (visitNo[id]) {
          const base = t[id];
          t[id] = [{ ...base, cls: cls(dim.includes(id) && 'is-out'), fx: [{ type: 'hop', at: when - 40, amp: 7, dur: 260 }] }, { cls: 'is-active', dur: 0, delay: Math.max(0, when - (base.delay ?? 0) - (base.dur ?? 300)) }];
          t[m] = shown(m) ? [{ o: 0, s: 0.3, ease: 'in', dur: 140 }, { ...seg, ...POP, delay: Math.max(0, when - 140) }] : { ...seg, ...POP, delay: when };
        } else {
          t[m] = !shown(m) ? { ...seg, ...POP, delay: when + 60 }
            : lastMarks[id] === text ? { ...seg, ...GLIDE, delay: arrive[id] ? 160 : 0 }
            : [{ o: 0, s: 0.3, ease: 'in', dur: 140 }, { ...seg, ...POP, delay: Math.max(0, when - 140) }];
        }
      }
      lastMarks = now;

      const end = Math.max(settled, walked, toured);
      if (levels) {
        const deepest = Math.max(...live.map((id) => tree[id].length));
        for (let k = 0; k <= deepest; k++) {
          const row = live.filter((id) => tree[id].length === k).sort(order);
          if (!row.length) continue;
          const p = at(tree[row[0]]), d = end + 200 + k * 420, right = tree[row[0]].endsWith('R'), tag = `level-${k}${right ? '-r' : ''}`;
          const pos = right ? { x: p.x + BOX.w, y: p.y, z: BOX.h / 2 } : { x: p.x, y: p.y + BOX.d, z: BOX.h / 2 };
          if (shown(tag)) t[tag] = { ...pos, ...GLIDE, delay: 160 };
          else {
            t[tag] = { ...pos, ...POP, delay: d };
            for (const id of row) if (!Array.isArray(t[id])) t[id] = { ...t[id], fx: [{ type: 'hop', at: d, amp: 8, dur: 280 }] };
          }
        }
      }
      if (say && !walk) {
        const seg = { ...topOf(tree[say.at] ?? say.at), text: say.text, ...POP, delay: end + 120 };
        t.say = shown('say') ? [{ o: 0, s: 0.3, ease: 'in', dur: 140 }, { ...seg, delay: Math.max(0, seg.delay - 140) }] : seg;
      }
      return { t, spots };
    }

    for (const id of ids) { const e = sc.get('edge-' + id); e.update = ({ ends }) => void (e.ends = ends ?? e.ends); }
    return {
      show(st, { animate = true, intro = false } = {}) {
        const { t, spots } = targets(st, intro);
        sc.set(t, { animate });
        if (!animate) for (const id of ids) if (lastParent[id]) sc.get('edge-' + id).ends = [id, lastParent[id]];
        if (animate) spots.forEach(sc.spot);
      },
      destroy: sc.destroy,
    };
  }

  Iso.Tree = Tree;
})();
