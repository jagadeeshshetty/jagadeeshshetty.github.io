/*
 * Iso.Queue and Iso.Deque: a lane of blocks with a tray at each end.
 * Queue state: { line: [front→rear], inbox, out, peek, say: { front, out }, cascade }.
 * Deque state: { line: [back→front], start, back, front, say: { back, front, over } }.
 */
(function () {
  const K = Iso.K;
  const LANE = { w: 412.5, d: 137.5, r: 14 }, FLOOR = -30, BOX = { w: 60, d: 60, h: 40 }, GAP = 76, TRAY = { side: 82.5, h: 22, r: 8 };
  const TRAY_Z = FLOOR + TRAY.h, INSET = (TRAY.side - BOX.w) / 2, LIFT = 12;
  const DROP = { ease: 'drop', dur: 520, land: 0.12 }, POP = { from: { s: 0.3 }, ease: 'back', dur: 400 };
  const cls = (...a) => a.filter(Boolean).join(' ');
  const tray = (label) => K.slab({ w: TRAY.side, d: TRAY.side, h: TRAY.h, r: TRAY.r, label, text: 't-tray' });
  // The lane's top: a blush ring with hatched dashes clipped to it.
  function laneTop(z) {
    const { w, d } = LANE, ring = K.plate({ x: 11, y: 11, z, w: w - 22, d: d - 22, r: 10 }).d + K.plate({ x: 33, y: 33, z, w: w - 66, d: d - 66, r: 8 }).d, y = d - 33;
    const dashes = [{ x: 11, y, w: 86, d: 22 }, { x: 101, y, w: 104, d: 22, bold: true }, { x: 209, y, w: 104, d: 22 }, { x: 317, y, w: w - 328, d: 22, bold: true },
      { x: 11, y: 11, w: 150, d: 22 }, { x: 165, y: 11, w: 120, d: 22 }, { x: 289, y: 11, w: w - 300, d: 22 }, { x: 11, y: 37, w: 22, d: d - 74 }, { x: w - 33, y: 37, w: 22, d: d - 74, bold: true }];
    return `<clipPath id="queue-band"><path d="${ring}" clip-rule="evenodd"/></clipPath><path class="f-blush-soft" d="${ring}" fill-rule="evenodd"/>` +
      `<g clip-path="url(#queue-band)">${dashes.map((b) => K.band({ ...b, z })).join('')}</g>`;
  }
  const nudges = (times) => { let t = 0; return times.flatMap((at) => { const s = [{ x: 12, ease: 'out', dur: 170, delay: Math.max(0, at - t) }, { x: 0, ease: 'inOut', dur: 340 }]; t = Math.max(at, t) + 510; return s; }); };
  const repop = (s, wasShown) => (wasShown ? [{ o: 0, s: 0.3, ease: 'in', dur: 150 }, { ...s, delay: Math.max(0, s.delay - 150) }] : s);

  function Queue(grid, svg, labels) {
    const IN = { x: -137.5, y: 27.5 }, OUT = { x: LANE.w + 55, y: 27.5 }, HOP = { dur: 900, arc: 54, ease: 'inOut', land: 0.11 };
    const SHIFT = { ease: 'inOut', dur: 440, gap: 110, after: 320 }, CASCADE = { appear: 320, wait: 90, clear: 520 };
    const FRONT_X = LANE.w - 26 - BOX.w, Y = (LANE.d - BOX.d) / 2;
    const sc = Iso.Scene(grid, svg, { view: [0, 0, 724, 424], origin: [236, 86], floor: FLOOR, defs: K.DEFS });
    const ids = Object.keys(labels), arrow = { y: LANE.d / 2, z: -19 };
    sc.add('lane', { depth: 0, pivot: K.pivot(LANE), markup: K.slab({ ...LANE, h: 30, label: 'QUEUE', top: laneTop(30) }) });
    sc.add('inbox', { depth: 1, pivot: K.pivot({ w: TRAY.side, d: TRAY.side }), markup: tray('INPUT') });
    sc.add('outbox', { depth: 1, pivot: K.pivot({ w: TRAY.side, d: TRAY.side }), markup: tray('OUTPUT') });
    sc.add('feed-in', { depth: 2, markup: K.feed({ from: IN.x + TRAY.side, to: -5, ...arrow }) });
    sc.add('feed-out', { depth: 2, markup: K.feed({ from: LANE.w, to: OUT.x - 5, ...arrow }) });
    for (const id of ids) sc.add(id, { className: 'block', depth: 20, pivot: K.pivot(BOX), markup: K.block({ ...BOX, label: labels[id], text: labels[id].length <= 2 ? 't-value t-value--m' : 't-word' }) });
    sc.add('front', { depth: 88, className: 'tag tag--coral', markup: K.tag({ lines: ['front'], dx: 12, dy: -50, w: 50 }) });
    sc.add('rear', { depth: 87, className: 'tag', markup: K.tag({ lines: ['rear'], dx: -58, dy: -50, w: 46 }) });
    sc.add('say-front', { depth: 90, className: 'tag', markup: K.tag({ lines: [''], dx: -56, dy: -58, w: 112 }), setText: K.tagText });
    sc.add('say-out', { depth: 90, className: 'tag', markup: K.tag({ lines: [''], dx: -64, dy: 16, w: 128 }), setText: K.tagText });
    const shown = (id) => sc.get(id).props.o > 0.001;
    const where = (id) => { if (!shown(id)) return 'nowhere'; const { x } = sc.get(id).props; return x < -40 ? 'inbox' : x > LANE.w ? 'outbox' : 'lane'; };

    function plan({ line, inbox = null, out = null, peek = false, say = {}, cascade = false }, intro) {
      const at = (v) => (intro ? v : 0), slot = (k) => ({ x: FRONT_X - k * GAP, y: Y, z: 0, g: 0, depth: 20 + (FRONT_X - k * GAP) / 10 });
      const inSpot = { x: IN.x + INSET, y: IN.y + INSET, z: TRAY_Z, g: TRAY_Z, depth: 15 }, outSpot = { x: OUT.x + INSET, y: OUT.y + INSET, z: TRAY_Z, g: TRAY_Z, depth: 70 };
      const topOf = (p, up = 0) => ({ x: p.x + BOX.w / 2, y: p.y + BOX.d / 2, z: p.z + BOX.h + up }), spots = [];
      sc.get('say-front').rides = peek ? line[0] : null;
      const t = {
        lane: { x: 0, y: 0, z: FLOOR, g: FLOOR, enter: { z: 150 }, ease: 'drop', dur: 600, land: 0.04 },
        inbox: { x: IN.x, y: IN.y, z: FLOOR, g: FLOOR, enter: { z: 130 }, ease: 'drop', dur: 540, delay: at(180), land: 0.06 },
        outbox: { x: OUT.x, y: OUT.y, z: FLOOR, g: FLOOR, enter: { z: 130 }, ease: 'drop', dur: 540, delay: at(300), land: 0.06 },
        'feed-in': { x: 0, y: 0, z: 0, enter: { x: -16 }, ease: 'out', dur: 380, delay: at(760) },
        'feed-out': { x: 0, y: 0, z: 0, enter: { x: -16 }, ease: 'out', dur: 380, delay: at(860) },
      };
      const was = Object.fromEntries(ids.map((id) => [id, where(id)])), xOf = (id) => sc.get(id).props.x;
      const keep = new Set([...line, inbox, out]), gone = ids.filter((id) => !keep.has(id) && was[id] !== 'nowhere');
      gone.forEach((id, i) => { const a = sc.get(id); t[id] = { o: 0, s: 0.5, z: a.props.z + 26, ease: 'in', dur: 300, delay: i * 60, cls: a.cls }; });
      const from = at(820) + (gone.length ? 360 + (gone.length - 1) * 60 : 0);
      const inLane = line.filter((id) => was[id] === 'lane'), laneAll = ids.filter((id) => was[id] === 'lane');
      const lead = laneAll.length ? laneAll.reduce((a, b) => (xOf(a) > xOf(b) ? a : b)) : null;
      const orderly = inLane.every((id) => xOf(id) <= slot(line.indexOf(id)).x + 1) && inLane.every((id, k) => k === 0 || xOf(inLane[k - 1]) > xOf(id)) &&
        line.every((id) => was[id] !== 'outbox') && (out === null || was[out] !== 'lane' || out === lead) && (inbox === null || was[inbox] === 'nowhere' || was[inbox] === 'inbox');
      let redrops = 0;
      const redrop = (to) => (redrops++, [{ o: 0, s: 0.5, ease: 'in', dur: 220 }, { ...to, enter: { z: 140 }, ...DROP, delay: 100 + redrops * 110 }]);
      const leaving = orderly && out !== null && was[out] === 'lane', feeds = [], ready = [];
      let shifts = 0, cascades = 0;
      line.forEach((id, k) => {
        const lifted = peek && k === 0, to = { ...slot(k), z: lifted ? LIFT : 0, cls: cls(lifted && 'is-lifted is-active'), bob: lifted ? 3 : 0 };
        if (was[id] === 'lane' && Math.abs(xOf(id) - to.x) < 1) { t[id] = { ...to, ease: lifted ? 'back' : 'inOut', dur: 440 }; ready[k] = 0; }
        else if (was[id] === 'lane' && orderly) { const s = (leaving ? SHIFT.after : 0) + shifts * SHIFT.gap; t[id] = { ...to, ease: SHIFT.ease, dur: SHIFT.dur, delay: s }; ready[k] = s + SHIFT.dur; shifts++; }
        else if (was[id] === 'inbox' && orderly) { t[id] = { ...to, ...HOP }; feeds.push(0); spots.push({ ...slot(k), w: BOX.w, d: BOX.d, depth: 1.5, at: HOP.dur - 40 }); ready[k] = HOP.dur; }
        else if (was[id] === 'nowhere' && cascade) {
          const s = from + cascades * (CASCADE.appear + CASCADE.wait + CASCADE.clear), go = s + CASCADE.appear + CASCADE.wait;
          t[id] = [{ ...inSpot, ...POP, dur: CASCADE.appear, delay: s }, { ...to, ...HOP, delay: CASCADE.wait }];
          feeds.push(go); ready[k] = go + HOP.dur; cascades++;
        } else if (was[id] === 'nowhere') { const s = from + k * 170; t[id] = { ...to, enter: { z: 150 }, ...DROP, delay: s }; ready[k] = s + DROP.dur; }
        else { t[id] = redrop(to); ready[k] = 320 + redrops * 110 + DROP.dur; }
      });
      if (out) {
        if (was[out] === 'outbox') t[out] = outSpot;
        else if (leaving) { t[out] = { ...outSpot, ...HOP }; spots.push({ x: outSpot.x, y: outSpot.y, z: TRAY_Z, w: BOX.w, d: BOX.d, depth: 1.5, at: HOP.dur - 40 }); t['feed-out'] = nudges([HOP.dur * 0.45]); }
        else t[out] = was[out] === 'nowhere' ? { ...outSpot, enter: { z: 140 }, ...DROP, delay: from } : redrop(outSpot);
      }
      if (inbox) {
        if (was[inbox] === 'inbox') t[inbox] = inSpot;
        else if (was[inbox] === 'nowhere') {
          const s = intro ? from + line.length * 170 + 420 : 0;
          t[inbox] = { ...inSpot, enter: { z: 140 }, ...DROP, delay: s };
          spots.push({ x: inSpot.x, y: inSpot.y, z: TRAY_Z, w: BOX.w, d: BOX.d, depth: 1.5, at: s + DROP.dur - 40 });
        } else t[inbox] = redrop(inSpot);
      }
      if (feeds.length) t['feed-in'] = nudges(feeds);
      const marker = (id, k, up = 0) => {
        const to = topOf(slot(k), up), vis = shown(id);
        if (was[line[k]] === 'lane') return vis ? { ...to, ease: 'inOut', dur: 420, delay: Math.max(0, ready[k] - 420) } : { ...to, ...POP, delay: ready[k] };
        if (id === 'rear' && vis && was[line[k]] === 'inbox' && orderly) return { ...to, ease: 'inOut', dur: 420, delay: ready[k] - 420 };
        return repop({ ...to, ...POP, delay: ready[k] - 60 }, vis);
      };
      if (line.length) {
        if (!peek) t.front = marker('front', 0);
        t.rear = marker('rear', line.length - 1, peek && line.length === 1 ? LIFT : 0);
      }
      if (say.front) t['say-front'] = { ...topOf(slot(0), LIFT), text: say.front, ...POP, delay: 260 };
      if (say.out) t['say-out'] = { x: OUT.x + TRAY.side, y: OUT.y + TRAY.side / 2, z: -20, text: say.out, ...POP, delay: leaving ? HOP.dur - 60 : 0 };
      return { t, spots };
    }
    return { show(st, { intro = false } = {}) { const { t, spots } = plan(st, intro); sc.set(t); spots.forEach(sc.spot); }, destroy: sc.destroy };
  }

  // A two-headed feed arrow between the lane and a tray.
  function both({ from, to, y, z }) {
    const u = [K.C, K.S], n = [-K.S, K.C];
    const head = (x, dir) => { const p = K.P(x, y, z), neck = [p[0] - dir * u[0] * 17, p[1] - dir * u[1] * 17]; return { neck, d: K.path([p, [neck[0] + n[0] * 10, neck[1] + n[1] * 10], [neck[0] - n[0] * 10, neck[1] - n[1] * 10]]) }; };
    const a = head(from, -1), b = head(to, 1);
    return `<g class="feed"><path class="s-arrow" d="${K.path([a.neck, b.neck], false)}"/><path class="f-ink s-ink" d="${a.d}"/><path class="f-ink s-ink" d="${b.d}"/></g>`;
  }

  function Deque(grid, svg, labels) {
    const TRAYS = { back: { x: -137.5, y: 27.5 }, front: { x: LANE.w + 55, y: 27.5 } }, HOP = { dur: 860, arc: 54, ease: 'inOut', land: 0.11 }, PUSH = { appear: 320, wait: 140 };
    const X0 = (LANE.w - 304 - BOX.w) / 2, Y = (LANE.d - BOX.d) / 2;
    const sc = Iso.Scene(grid, svg, { view: [0, 0, 750, 440], origin: [262, 96], floor: FLOOR, defs: K.DEFS });
    const ids = Object.keys(labels), arrow = { y: LANE.d / 2, z: -19 };
    sc.add('lane', { depth: 0, pivot: K.pivot(LANE), markup: K.slab({ ...LANE, h: 30, label: 'DEQUE', top: laneTop(30) }) });
    sc.add('tray-back', { depth: 1, pivot: K.pivot({ w: TRAY.side, d: TRAY.side }), markup: tray('BACK') });
    sc.add('tray-front', { depth: 1, pivot: K.pivot({ w: TRAY.side, d: TRAY.side }), markup: tray('FRONT') });
    sc.add('feed-back', { depth: 2, markup: both({ from: TRAYS.back.x + TRAY.side + 3, to: -3, ...arrow }) });
    sc.add('feed-front', { depth: 2, markup: both({ from: LANE.w + 3, to: TRAYS.front.x - 3, ...arrow }) });
    for (const id of ids) sc.add(id, { className: 'block', depth: 20, pivot: K.pivot(BOX), markup: K.block({ ...BOX, label: labels[id], text: 't-value t-value--m' }) });
    sc.add('mark-front', { depth: 88, className: 'tag tag--coral', markup: K.tag({ lines: ['front'], dx: 12, dy: -50, w: 50 }) });
    sc.add('mark-back', { depth: 87, className: 'tag tag--coral', markup: K.tag({ lines: ['back'], dx: -58, dy: -50, w: 46 }) });
    sc.add('say-back', { depth: 90, className: 'tag', markup: K.tag({ lines: [''], dx: -64, dy: 16, w: 128 }), setText: K.tagText });
    sc.add('say-front', { depth: 90, className: 'tag', markup: K.tag({ lines: [''], dx: -90, dy: 16, w: 128 }), setText: K.tagText });
    sc.add('say-over', { depth: 91, className: 'tag tag--coral', markup: K.tag({ lines: [''], dx: -60, dy: -134, w: 120, lead: false }), setText: K.tagText });
    const shown = (id) => sc.get(id).props.o > 0.001;
    const slot = (k) => ({ x: X0 + k * GAP, y: Y, z: 0, g: 0, depth: 20 + k });
    const onTray = (end) => ({ x: TRAYS[end].x + INSET, y: TRAYS[end].y + INSET, z: TRAY_Z, g: TRAY_Z, depth: end === 'back' ? 15 : 70 });
    const topOf = (p) => ({ x: p.x + BOX.w / 2, y: p.y + BOX.d / 2, z: p.z + BOX.h });
    let homes = new Map(), ends = { back: null, front: null };

    function plan({ line, start = 0, back = null, front = null, say = {} }, intro) {
      const at = (v) => (intro ? v : 0), spots = [], last = line.length - 1;
      const t = {
        lane: { x: 0, y: 0, z: FLOOR, g: FLOOR, enter: { z: 150 }, ease: 'drop', dur: 600, land: 0.04 },
        'tray-back': { x: TRAYS.back.x, y: TRAYS.back.y, z: FLOOR, g: FLOOR, enter: { z: 130 }, ease: 'drop', dur: 540, delay: at(180), land: 0.06 },
        'tray-front': { x: TRAYS.front.x, y: TRAYS.front.y, z: FLOOR, g: FLOOR, enter: { z: 130 }, ease: 'drop', dur: 540, delay: at(300), land: 0.06 },
        'feed-back': { x: 0, y: 0, z: 0, enter: { x: 14 }, ease: 'out', dur: 380, delay: at(760) },
        'feed-front': { x: 0, y: 0, z: 0, enter: { x: -14 }, ease: 'out', dur: 380, delay: at(860) },
      };
      const was = (id) => (shown(id) ? homes.get(id) : undefined), place = new Map();
      line.forEach((id, k) => place.set(id, { home: `slot:${start + k}`, spot: slot(start + k), end: k === last ? 'front' : k === 0 ? 'back' : null }));
      if (back) place.set(back, { home: 'back', spot: onTray('back'), end: 'back' });
      if (front) place.set(front, { home: 'front', spot: onTray('front'), end: 'front' });
      const moves = ids.map((id) => {
        const to = place.get(id), w = was(id);
        let kind = 'deal';
        if (!to) kind = w === undefined ? 'none' : 'gone';
        else if (w === to.home) kind = 'stay';
        else if (w === undefined) { const free = to.end === 'back' ? !back : !front; kind = to.home.startsWith('slot') && to.end && free && !intro ? 'push' : 'new'; }
        else if (to.home.startsWith('slot') && w === to.end) kind = 'in';
        else if ((w.startsWith('slot') && to.home === 'back' && ends.back === id) || (w.startsWith('slot') && to.home === 'front' && ends.front === id)) kind = 'out';
        return { id, to, kind };
      });
      const dealAll = moves.some((m) => m.kind === 'deal') || moves.filter((m) => m.kind === 'push').length > 2;
      const gone = moves.filter((m) => m.kind === 'gone');
      gone.forEach(({ id }, i) => { const a = sc.get(id); t[id] = { o: 0, s: 0.5, z: a.props.z + 26, ease: 'in', dur: 300, delay: i * 60, cls: a.cls }; });
      const from = at(820) + (gone.length ? 340 : 0), done = new Map();
      let n = 0;
      for (const { id, to, kind } of moves) {
        if (kind === 'none' || kind === 'gone') continue;
        const s = { ...to.spot, cls: '' };
        if (kind === 'stay') { t[id] = { ...s, dur: 300 }; done.set(id, 0); }
        else if ((kind === 'in' || kind === 'out') && !dealAll) { t[id] = { ...s, ...HOP, delay: from }; done.set(id, from + HOP.dur); }
        else if (kind === 'push' && !dealAll) { t[id] = [{ ...onTray(to.end), ...POP, dur: PUSH.appear, delay: from }, { ...s, ...HOP, delay: PUSH.wait }]; done.set(id, from + PUSH.appear + PUSH.wait + HOP.dur); }
        else {
          const when = from + 60 + n++ * (intro ? 150 : 90), fall = { ...s, enter: { z: 150 }, ...DROP, delay: when };
          t[id] = kind === 'new' || kind === 'push' ? fall : [{ o: 0, s: 0.5, ease: 'in', dur: 220, cls: sc.get(id).cls }, { ...fall, delay: Math.max(0, when - 220) }];
          done.set(id, when + DROP.dur);
        }
        if (kind !== 'stay') spots.push({ x: to.spot.x, y: to.spot.y, z: to.spot.z, w: BOX.w, d: BOX.d, depth: 1.5, at: done.get(id) - 40 });
      }
      const end = Math.max(0, ...done.values());
      const mark = (which, id) => {
        const tag = 'mark-' + which, to = topOf(place.get(id).spot), when = done.get(id) ?? 0, popIn = { ...to, ...POP, delay: Math.max(0, when - 60) };
        if (!shown(tag)) return popIn;
        return !dealAll && place.has(ends[which]) ? { ...to, ease: 'inOut', dur: 420, delay: Math.max(0, when - 420) } : repop(popIn, true);
      };
      if (line.length) { t['mark-front'] = mark('front', line[last]); if (line.length > 1) t['mark-back'] = mark('back', line[0]); }
      const sayAt = (end2) => (end2 === 'back' ? { x: TRAYS.back.x + TRAY.side / 2, y: TRAYS.back.y + TRAY.side, z: FLOOR } : { x: TRAYS.front.x + TRAY.side, y: TRAYS.front.y + TRAY.side / 2, z: -20 });
      for (const e of ['back', 'front']) if (say[e]) t['say-' + e] = repop({ ...sayAt(e), text: say[e], ...POP, delay: Math.max(120, end - 120) }, shown('say-' + e));
      if (say.over) t['say-over'] = repop({ x: LANE.w / 2, y: LANE.d / 2, z: 0, text: say.over, ...POP, delay: end + 60 }, shown('say-over'));
      homes = new Map([...place].map(([id, p]) => [id, p.home]));
      ends = { back: line[0] ?? null, front: line[last] ?? null };
      return { t, spots };
    }
    return { show(st, { intro = false } = {}) { const { t, spots } = plan(st, intro); sc.set(t); spots.forEach(sc.spot); }, destroy: sc.destroy };
  }

  Iso.Queue = Queue;
  Iso.Deque = Deque;
})();
