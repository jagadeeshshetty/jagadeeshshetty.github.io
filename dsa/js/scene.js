/*
 * Iso.Scene: the tween-target stage used by lessons from Dynamic Arrays onward.
 *
 * Where Iso.Stage diffs drawings between steps, a Scene keeps one long-lived actor per id and, for
 * each step, is told where every actor should end up:
 *
 *   const sc = Iso.Scene(gridSvg, sceneSvg, { origin, floor, defs, room });
 *   sc.add('box', { className: 'block', markup, props: { w: 1 }, depth, pivot, shape, setText });
 *   sc.set({ box: { x, y, z, cls: 'is-active', delay: 200, dur: 560, ease: 'inOut' } });
 *
 * A target is one segment or an array of segments played back to back. Segment keys:
 *   props      any numbers (x, y, z, o, s, g, and whatever a `shape` reads), tweened from the current
 *              values; o and s default to 1, so naming an actor shows it
 *   delay, dur (560), ease (linear|in|out|inOut|back|drop), arc (hop height), path ([[x,y,z]…] to pass
 *              through), land (squash on arrival), bob (hover amplitude once settled)
 *   enter      offsets added to the start values of an actor that is appearing (e.g. { z: 130 } drops)
 *   from       start values for an appearing actor (e.g. { s: 0.3 } pops)
 *   fx         [{ type: squash|shake|hop, at, amp, dur }] knocks played from the start of the step
 *   cls, text, depth   applied when the segment starts; cls defaults to '' (classes are per step)
 *   data       handed to the actor's update(data, el) at once
 * Actors missing from a step fade out over 260 ms. Fresh scenes and reduced motion jump to the end.
 *
 * Actor drawing: markup is drawn around the actor's own origin; props.x/y/z place that origin
 * through the projection, s scales about `pivot`, and a child `.shadow` stays on the ground at g.
 * `shape(props, el)` redraws from props each frame (growing plates, morphing paths).
 *
 * The camera frames everything visible (tags included) with room around it, zooming in no further
 * than 2 px per unit. When the next step needs a wider view, every tween waits 380 ms for it.
 */
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const DEG = Math.PI / 180, C = Math.cos(25 * DEG), S = Math.sin(25 * DEG), CELL = 27.5;
  const DUR = 560, SPEED = 150;
  const BOB = { period: 3.4, rise: 0.45, fall: 0.16 };
  const ROOM = { side: 34, above: 70, below: 38 }, MAX_ZOOM = 2;
  const r2 = (v) => Math.round(v * 100) / 100;
  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const EASE = {
    linear: (p) => p,
    in: (p) => p * p,
    out: (p) => 1 - (1 - p) ** 3,
    inOut: (p) => (p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2),
    back: (p) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2,
    drop: (p) => p ** 2.3,
  };
  const CONTROL = new Set(['delay', 'dur', 'ease', 'arc', 'path', 'land', 'bob', 'enter', 'from', 'fx', 'data', 'cls', 'text', 'depth', 'at']);
  const NO_OFFSET = { dz: 0, dx: 0, sx: 1, sy: 1 };
  const FLOATING = /\b(tag|runner)\b/;
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hidden = (a) => a.props.o <= 0.001;
  const propsOf = (seg) => { const o = {}; for (const k in seg) if (!CONTROL.has(k)) o[k] = seg[k]; return o; };
  const same = (a, b) => { for (const k in b) if (Math.abs((a[k] ?? 0) - b[k]) > 0.001) return false; return true; };

  // A polyline in 3D with cumulative lengths, for tweens that follow a path.
  function polyline(pts) {
    const len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]));
    return { pts, len, total: len[len.length - 1] };
  }
  function along({ pts, len, total }, p) {
    if (!total) return pts[pts.length - 1];
    const d = clamp01(p) * total;
    let i = 1;
    while (i < pts.length - 1 && len[i] < d) i++;
    const k = (d - len[i - 1]) / (len[i] - len[i - 1] || 1);
    return pts[i - 1].map((v, j) => lerp(v, pts[i][j], k));
  }

  function Scene(grid, svg, opts = {}) {
    const origin = opts.origin || [0, 0];
    const room = { ...ROOM, ...(opts.room || {}) };
    const project = (x, y, z = 0) => [origin[0] + (x - y) * C, origin[1] + (x + y) * S - z];
    const iso = { C, S, project };

    // Floor grid aligned with the scene's floor height.
    const gw = 2 * CELL * C, gh = 2 * CELL * S, [fx, fy] = project(0, 0, opts.floor || 0), r3 = (v) => Math.round(v * 1000) / 1000;
    grid.innerHTML = `<defs><pattern id="sc-floor" x="${r3(fx)}" y="${r3(fy - gh / 2)}" width="${r3(gw)}" height="${r3(gh)}" patternUnits="userSpaceOnUse"><path d="M0 ${r3(gh / 2)}L${r3(gw / 2)} 0L${r3(gw)} ${r3(gh / 2)}L${r3(gw / 2)} ${r3(gh)}Z"/></pattern></defs><rect x="-4000" y="-3000" width="9000" height="7000" fill="url(#sc-floor)"/>`;
    svg.innerHTML = `<defs>${opts.defs || ''}</defs>`;
    svg.classList.toggle('scene--bare', !!opts.bare);

    const actors = new Map();
    let view = (opts.view || [0, 0, 760, 456]).slice(), lastFrame = null, started = false, camRaf = 0, raf = 0, tLast = 0, reorder = false, lead = 0;
    let timers = [], flows = [], beads = [];
    const extras = new Set();
    const beadLayer = { depth: opts.flowDepth ?? 650, el: document.createElementNS(NS, 'g') };
    beadLayer.el.setAttribute('class', 'beads');
    svg.append(beadLayer.el);
    extras.add(beadLayer);
    const later = (fn, ms) => timers.push(setTimeout(fn, ms));
    const setView = () => { const s = view.map(r2).join(' '); svg.setAttribute('viewBox', s); grid.setAttribute('viewBox', s); };
    setView();

    /* ---------- Camera ---------- */
    const host = svg.parentElement;
    function fit(b) {
      const W = host.clientWidth || view[2], H = host.clientHeight || view[3];
      const w = b.w + room.side * 2, h = b.h + room.above + room.below;
      const k = Math.min(W / w, H / h, MAX_ZOOM), vw = W / k, vh = H / k;
      return [b.x - room.side + (w - vw) / 2, b.y - room.above + (h - vh) / 2, vw, vh];
    }
    const inside = (b, v, m = 6) => b.x >= v[0] + m && b.y >= v[1] + m && b.x + b.w <= v[0] + v[2] - m && b.y + b.h <= v[1] + v[3] - m;
    function frameTo(box, instant) {
      if (!box) return;
      const { all, solid } = box, prev = lastFrame && lastFrame.solid;
      const tol = (k) => Math.max(4, (k === 'x' || k === 'w' ? solid?.w : solid?.h) * 0.015);
      const moved = !prev || !solid || ['x', 'y', 'w', 'h'].some((k) => Math.abs(solid[k] - prev[k]) > tol(k));
      lastFrame = box;
      const to = fit(all), sameAspect = Math.abs(to[2] / to[3] - view[2] / view[3]) < 0.01;
      const close = sameAspect && to.every((v, i) => Math.abs(v - view[i]) < view[2] * 0.01);
      if (!instant && (close || (!moved && inside(all, view) && sameAspect && to[2] >= view[2] * 0.9))) return;
      pan(to, instant);
    }
    function pan(to, instant) {
      cancelAnimationFrame(camRaf);
      if (instant || reduced()) { view = to; setView(); return; }
      const from = view.slice(), t0 = performance.now(), dur = to[2] > from[2] ? 620 : 860;
      const step = (now) => {
        const p = Math.min(1, (now - t0) / dur), e = EASE.inOut(p);
        view = from.map((v, i) => v + (to[i] - v) * e);
        setView();
        if (p < 1) camRaf = requestAnimationFrame(step);
      };
      camRaf = requestAnimationFrame(step);
    }
    const toBox = (v) => ({ x: v[0], y: v[1], w: v[2], h: v[3] });
    function measure() {
      const m = svg.getScreenCTM();
      if (!m) return null;
      const grow = (b, r) => (b ? [Math.min(b[0], r[0]), Math.min(b[1], r[1]), Math.max(b[2], r[2]), Math.max(b[3], r[3])] : r);
      let all = null, solid = null;
      for (const a of actors.values()) {
        if (a.props.o < 0.5) continue;
        const r = a.el.getBoundingClientRect();
        if (!r.width && !r.height) continue;
        const b = [(r.left - m.e) / m.a, (r.top - m.f) / m.d, (r.right - m.e) / m.a, (r.bottom - m.f) / m.d];
        all = grow(all, b);
        if (!FLOATING.test(a.base)) solid = grow(solid, b);
      }
      const box = (b) => b && { x: b[0], y: b[1], w: b[2] - b[0], h: b[3] - b[1] };
      return all && { all: box(all), solid: box(solid) };
    }
    // Bounding box of the scene as it will be once `finals` (actor → final props or null) apply.
    function measureFinal(finals) {
      const saved = [...finals.keys()].map((a) => [a, a.props, a.offset]);
      for (const [a, p] of finals) { a.props = p ?? { ...a.props, o: 0 }; a.offset = NO_OFFSET; }
      for (const a of finals.keys()) render(a);
      const box = measure();
      for (const [a, p, o] of saved) { a.props = p; a.offset = o; }
      for (const a of finals.keys()) render(a);
      return box;
    }
    const union = (a, b) => { const x = Math.min(a.x, b.x), y = Math.min(a.y, b.y); return { x, y, w: Math.max(a.x + a.w, b.x + b.w) - x, h: Math.max(a.y + a.h, b.y + b.h) - y }; };
    function camera(next, now, instant, firstMove, lastEnd) {
      if (!next || !now) return frameTo(next, instant);
      const wait = (fn, ms) => (ms > 30 ? later(fn, ms) : fn());
      const pre = lead || firstMove === Infinity ? 0 : Math.max(0, firstMove - 240);
      const grows = ['x', 'y'].some((k) => now.all[k] < next.all[k] - 6) || now.all.x + now.all.w > next.all.x + next.all.w + 6 || now.all.y + now.all.h > next.all.y + next.all.h + 6;
      if (!grows) return wait(() => frameTo(next), pre);
      wait(() => { const u = union(now.all, next.all); if (!inside(u, view)) pan(fit(u)); }, pre);
      wait(() => frameTo(next), lastEnd + 80);
    }
    new ResizeObserver(() => { if (lastFrame) frameTo(lastFrame, true); }).observe(host);

    /* ---------- Actors ---------- */
    function draw(p, el, ctx, a) {
      const { offset, pivot } = a, ride = a.rides ? actors.get(a.rides)?.offset.dz ?? 0 : 0;
      const z = (p.z ?? 0) + offset.dz + ride, [x, y] = project(p.x ?? 0, p.y ?? 0, z);
      if (a.shadow) {
        const up = Math.max(0, z - (p.g ?? z)), k = Math.min(1, up / 10) * (1 - Math.min(1, up / 170) * 0.75);
        a.shadow.style.display = k < 0.02 ? 'none' : '';
        a.shadow.setAttribute('transform', `translate(0 ${r2(up)})`);
        a.shadow.style.opacity = r2(k);
      }
      let tf = `translate(${r2(x + offset.dx)} ${r2(y)})`;
      const sx = p.s * offset.sx, sy = p.s * offset.sy;
      if (Math.abs(sx - 1) > 0.002 || Math.abs(sy - 1) > 0.002) tf += ` translate(${pivot[0]} ${pivot[1]}) scale(${Math.round(sx * 1000) / 1000} ${Math.round(sy * 1000) / 1000}) translate(${-pivot[0]} ${-pivot[1]})`;
      el.setAttribute('transform', tf);
    }
    function render(a) {
      const o = a.props.o;
      a.el.style.display = o <= 0.001 ? 'none' : '';
      a.el.style.opacity = o >= 0.999 ? '' : r2(o);
      a.draw(a.props, a.el, ctx, a);
      if (a.shape) a.shape(a.props, a.el, ctx, a);
    }
    function add(id, o = {}) {
      const el = document.createElementNS(NS, 'g');
      el.innerHTML = o.markup || '';
      const a = {
        id, el, base: `actor ${o.className || ''}`.trim(), cls: '', text: undefined,
        props: { o: 0, s: 1, ...(o.props || {}) }, depth: o.depth || 0, pivot: (o.pivot || [0, 0]).map(r2),
        draw: o.draw || draw, shape: o.shape, tracks: o.tracks || [], rides: o.rides || null, setText: o.setText, update: o.update,
        tween: null, queue: [], fx: [], bob: 0, bobNow: 0, bobPhase: 0, bobSign: 1, linger: 0, offset: NO_OFFSET, live: false,
        shadow: el.querySelector(':scope > .shadow'),
      };
      el.setAttribute('class', a.base);
      el.dataset.actor = id;
      svg.append(el);
      actors.set(id, a);
      reorder = true;
      render(a);
      return a;
    }
    function sortByDepth() {
      reorder = false;
      const list = [...actors.values(), ...extras].sort((a, b) => a.depth - b.depth);
      let prev = svg.firstElementChild, moved = false;
      for (const a of list) { if (prev.nextElementSibling !== a.el) moved = true; prev = a.el; }
      if (moved) svg.append(...list.map((a) => a.el));
    }
    function dress(a, { cls, text, depth }) {
      if (cls !== undefined && cls !== a.cls) { a.cls = cls; a.el.setAttribute('class', `${a.base} ${cls}`.trim()); }
      if (text !== undefined && text !== a.text) { a.text = text; a.setText?.(text, a.el); }
      if (depth !== undefined && depth !== a.depth) { a.depth = depth; reorder = true; }
    }
    function setBob(a, amp, sign = 1) {
      if (amp && a.bobNow < 0.01) { a.bobPhase = 0; a.bobSign = sign; }
      a.bob = amp;
    }
    function next(a, t) {
      const seg = a.queue.shift();
      if (!seg) { a.tween = null; return; }
      const { cls, depth, text, data, delay = 0, dur = DUR, ease = 'inOut', arc = 0, path, land = 0, bob = 0, enter, from } = seg;
      const to = { ...a.props, o: 1, s: 1, ...propsOf(seg) };
      if (hidden(a) && to.o > 0) {
        a.props = { ...to, ...from, o: 0 };
        if (enter) for (const k in enter) a.props[k] += enter[k];
      }
      const still = same(a.props, to);
      if (!still) a.bob = 0;
      const start = { ...a.props };
      a.tween = {
        from: start, to, start: t + delay, dur: still ? 0 : dur, ease: EASE[ease] || EASE.inOut, arc,
        line: path && !still ? polyline([[start.x, start.y, start.z], ...path, [to.x, to.y, to.z]]) : null,
        land, bob, dress: { cls, text, depth }, begun: false,
      };
      if (data !== undefined) a.update?.(data, a.el);
    }
    function tweenAt(a, tw, p) {
      const { from, to } = tw, e = tw.ease(p);
      for (const k in to) if (k !== 'o') a.props[k] = lerp(from[k] ?? to[k], to[k], e);
      if (tw.line) [a.props.x, a.props.y, a.props.z] = along(tw.line, e);
      if (tw.arc) a.props.z += tw.arc * Math.sin(Math.PI * clamp01(e));
      a.props.o = to.o >= from.o ? lerp(from.o, to.o, clamp01(p / 0.4)) : lerp(from.o, to.o, p);
      tw.falling = a.props.z < tw.height;
      tw.height = a.props.z;
    }
    // Knocks and hover, added on top of the tweened position.
    function effects(a, now, dt) {
      if (!a.fx.length && !a.bob && !a.bobNow) { a.offset = NO_OFFSET; return false; }
      let dz = 0, dx = 0, sx = 1, sy = 1;
      a.fx = a.fx.filter((f) => now < f.start + f.dur);
      for (const f of a.fx) {
        const e = (now - f.start) / f.dur;
        if (e < 0) continue;
        const rest = 1 - e;
        if (f.type === 'squash') { const q = Math.exp(-4.5 * e) * Math.sin(e * Math.PI * 3.5) * 1.5 * rest; sy *= 1 - f.amp * q; sx *= 1 + f.amp * 0.5 * q; }
        else if (f.type === 'shake') dx += f.amp * Math.sin(e * Math.PI * 6) * rest;
        else if (f.type === 'hop') dz += f.amp * Math.sin(Math.PI * e);
      }
      if (a.bob || a.bobNow) {
        const gap = a.bob - a.bobNow;
        a.bobNow += gap * (1 - Math.exp(-dt / (gap > 0 ? BOB.rise : BOB.fall)));
        if (Math.abs(a.bob - a.bobNow) < 0.01) a.bobNow = a.bob;
        a.bobPhase += (dt / BOB.period) * Math.PI * 2;
        dz += a.bobNow * a.bobSign * Math.sin(a.bobPhase);
      }
      a.offset = { dz, dx, sx, sy };
      return a.fx.length > 0 || a.bob !== 0 || a.bobNow !== 0;
    }

    /* ---------- Beads: dots streaming along routes ---------- */
    function tickBeads(dt) {
      for (const f of flows) {
        for (f.due += dt * f.rate; f.due >= 1; f.due--) {
          const el = document.createElementNS(NS, 'circle');
          el.setAttribute('class', `bead ${f.cls}`.trim());
          el.setAttribute('r', f.size);
          beadLayer.el.append(el);
          beads.push({ flow: f, el, d: 0 });
        }
      }
      beads = beads.filter((b) => {
        const { line, speed, burst } = b.flow;
        b.d += speed * dt;
        const [x, y] = along(line, b.d / line.total);
        if (b.d >= line.total) { b.el.remove(); if (burst) pop(x, y); return false; }
        b.el.setAttribute('transform', `translate(${r2(x)} ${r2(y)})`);
        b.el.style.opacity = r2(Math.min(1, b.d / 14, (line.total - b.d) / 10 + 0.35));
        return true;
      });
    }
    function pop(x, y) {
      const el = document.createElementNS(NS, 'circle');
      el.setAttribute('class', 'bead-pop');
      el.setAttribute('cx', r2(x)); el.setAttribute('cy', r2(y)); el.setAttribute('r', 5);
      beadLayer.el.append(el);
      setTimeout(() => el.remove(), 520);
    }

    function frame(now) {
      const dt = Math.min(0.05, (now - tLast) / 1000);
      tLast = now;
      let busy = flows.length > 0 || beads.length > 0;
      if (busy) tickBeads(dt);
      for (const a of actors.values()) {
        let moved = false;
        while (a.tween) {
          const tw = a.tween;
          if (now < tw.start) { busy = true; break; }
          if (!tw.begun) { tw.begun = true; dress(a, tw.dress); }
          moved = true;
          const p = tw.dur > 0 ? (now - tw.start) / tw.dur : 1;
          if (p < 1) { tweenAt(a, tw, p); busy = true; break; }
          a.props = { ...tw.to };
          a.linger = 2;
          if (tw.land) a.fx.push({ type: 'squash', amp: tw.land, start: now, dur: 460 });
          if (!a.queue.length) setBob(a, tw.bob, tw.falling ? -1 : 1);
          next(a, tw.start + tw.dur);
        }
        const follows = a.tracks.some((id) => actors.get(id)?.live) || (a.rides !== null && actors.get(a.rides)?.live === true);
        const shaking = effects(a, now, dt), lingering = a.linger > 0;
        if (lingering) a.linger--;
        if (shaking || follows || lingering) busy = true;
        if (moved || shaking || follows || a.live) render(a);
        a.live = shaking || a.tween !== null || lingering;
      }
      if (reorder) sortByDepth();
      raf = busy ? requestAnimationFrame(frame) : 0;
    }
    const wake = () => { if (!raf) { tLast = performance.now(); raf = requestAnimationFrame(frame); } };

    function stopExtras() {
      timers.forEach(clearTimeout);
      timers = [];
      flows = [];
      for (const b of beads) { b.el.classList.add('is-leaving'); setTimeout(() => b.el.remove(), 260); }
      beads = [];
    }

    // targets: { id: segment | [segments] }. Actors not named fade out.
    function set(targets, { animate = true } = {}) {
      const now = performance.now(), jump = !animate || reduced();
      stopExtras();
      const finals = new Map();
      let firstMove = Infinity, lastEnd = 0;
      for (const a of actors.values()) {
        const t = targets[a.id], segs = t ? [].concat(t) : hidden(a) ? [] : [{ o: 0, dur: 260 }];
        let fin = t ? a.props : null;
        for (const seg of t ? segs : []) fin = { ...fin, o: 1, s: 1, ...propsOf(seg) };
        finals.set(a, fin);
        const end = fin ?? { ...a.props, o: 0 };
        if (!FLOATING.test(a.base) && Object.keys(end).some((k) => typeof end[k] === 'number' && Math.abs(end[k] - (a.props[k] ?? 0)) > 0.5)) {
          firstMove = Math.min(firstMove, segs[0]?.delay ?? 0);
          lastEnd = Math.max(lastEnd, segs.reduce((s, g) => s + (g.delay ?? 0) + (g.dur ?? DUR), 0));
        }
      }
      const fresh = jump || !started;
      const nextBox = measureFinal(finals), nowBox = fresh ? null : measure();
      const wide = nowBox && nextBox ? fit(union(nowBox.all, nextBox.all)) : null;
      lead = wide && wide[2] > view[2] * 1.05 ? 380 : 0;
      for (const a of actors.values()) {
        const t = targets[a.id];
        if (!t && hidden(a)) { a.tween = null; a.queue = []; a.fx = []; continue; }
        const segs = t ? (Array.isArray(t) ? t.slice() : [t]) : [{ o: 0, dur: 260 }];
        if (t) segs[0] = { cls: '', ...segs[0] };
        if (lead) segs[0] = { ...segs[0], delay: (segs[0].delay ?? 0) + lead };
        if (jump) {
          for (const seg of segs) {
            a.props = { ...a.props, o: 1, s: 1, ...propsOf(seg) };
            dress(a, seg);
            if (seg.data !== undefined) a.update?.(seg.data, a.el);
          }
          a.tween = null; a.queue = []; a.fx = []; a.bob = 0; a.bobNow = 0; a.offset = NO_OFFSET;
          render(a);
        } else {
          a.fx = a.fx.filter((f) => f.start <= now);
          for (const f of segs[0].fx || []) a.fx.push({ dur: 460, amp: 0.08, ...f, start: now + lead + (f.at ?? 0) });
          a.queue = segs;
          next(a, now);
        }
      }
      if (reorder) sortByDepth();
      camera(nextBox, nowBox, fresh, firstMove + lead, lastEnd + lead);
      started = true;
      if (!jump) wake();
    }

    // A brief glowing plate under something (CSS animates .spot).
    function spot({ x, y, z = 0, w, d, depth = 1, at = 0, tone = '' }) {
      if (reduced()) return;
      later(() => {
        const el = document.createElementNS(NS, 'path');
        el.setAttribute('class', `spot ${tone}`.trim());
        el.setAttribute('d', Iso.plateD({ x: x - 7, y: y - 7, z, w: w + 14, d: d + 14, r: 9 }, project));
        const item = { depth, el };
        extras.add(item);
        svg.append(el);
        sortByDepth();
        setTimeout(() => { el.remove(); extras.delete(item); }, 1500);
      }, at + lead);
    }
    // Streams of dots along routes ([[x, y, z], …]) until the next step.
    function flow(routes, { after = 0 } = {}) {
      if (reduced()) return;
      later(() => {
        flows = routes.map(({ route, rate = 0.8, speed = SPEED, size = 4.6, cls = '', burst = true }) => ({
          line: polyline(route.map(([x, y, z]) => [...project(x, y, z), 0])), rate, speed, size, cls, burst, due: 0.999,
        }));
        wake();
      }, after + lead);
    }
    function destroy() {
      stopExtras();
      cancelAnimationFrame(camRaf);
      cancelAnimationFrame(raf);
      raf = 0;
      actors.clear();
      svg.innerHTML = '';
      svg.classList.remove('scene--bare');
    }
    const ctx = { iso, get: (id) => actors.get(id) };
    return { iso, add, set, spot, flow, get: (id) => actors.get(id), has: (id) => actors.has(id), destroy };
  }

  Iso.Scene = Scene;
  // [{ at, dur, … }] on one clock → chained segments with delays (each starts after the last ends).
  Iso.timeline = (list) => {
    let t = 0;
    return list.map(({ at, ...s }) => { const delay = Math.max(0, at - t); t = Math.max(at, t) + s.dur; return { ...s, delay }; });
  };
})();
