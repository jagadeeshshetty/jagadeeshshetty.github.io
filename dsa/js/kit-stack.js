/*
 * Iso.Stack: the stack system (platform, guide tower, input and output trays, operations panel)
 * as a Scene kit. State: { stack: [ids bottom→top], inbox, out: [ids], peek, say: { top, out }, cascade, op }.
 * Used by Balanced Brackets; the Stacks lesson itself still runs on Iso.Stage.
 */
(function () {
  const K = Iso.K;
  const FLOOR = -40, BOX = { w: 80, d: 80, h: 41 }, PITCH = 53, AT = 54, GUIDE = { at: 46, side: 96 }, LIFT = 12, GUIDE_H = 222;
  const TRAY = { side: 110, h: 26, r: 9 }, INBOX = { x: -192.5, y: 55 }, OUTBOX = { x: 275, y: 55 }, TRAY_Z = FLOOR + TRAY.h, INSET = (TRAY.side - BOX.w) / 2;
  const HOP = { dur: 900, arc: 64, ease: 'inOut', land: 0.11 }, DROP = { ease: 'drop', dur: 540, land: 0.12 }, CASCADE = { appear: 320, wait: 90, clear: 520 };
  const POP = { from: { s: 0.3 }, ease: 'back', dur: 400 };
  const cls = (...a) => a.filter(Boolean).join(' '), r1 = (v) => Math.round(v * 10) / 10;
  const ICONS = { push: '<path d="M12 5v14"/><path d="M5 12h14"/>', pop: '<path d="M5 12h14"/>', top: '<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="2.8"/>', size: '<path d="M4.5 9h15"/><path d="M4.5 15h15"/><path d="M10 4 8.5 20"/><path d="M15.5 4 14 20"/>', empty: '<rect x="5" y="5" width="14" height="14" rx="2"/>' };
  const OPS = [['push', 'Push (x)'], ['pop', 'Pop ()'], ['top', 'Top ()'], ['size', 'Size ()'], ['empty', 'Empty ()']];
  // Hatched dashes on the platform's ring, [x0, x1, y0, y1, bold] in platform-corner units.
  const BANDS = [[-99, -52, 72, 99], [-48, 24, 72, 99, 1], [28, 99, 72, 99], [72, 99, 28, 99], [72, 99, -48, 24, 1], [72, 99, -99, -52], [-99, -72, 12, 68], [-99, -72, -99, 8], [-68, 6, -99, -72], [10, 68, -99, -72]];
  function platTop(z) {
    const ring = K.plate({ x: 11, y: 11, z, w: 198, d: 198, r: 10 }).d + K.plate({ x: 38, y: 38, z, w: 144, d: 144, r: 8 }).d;
    return `<clipPath id="stack-band"><path d="${ring}" clip-rule="evenodd"/></clipPath><path class="f-blush-soft" d="${ring}" fill-rule="evenodd"/><g clip-path="url(#stack-band)">` +
      BANDS.map(([a0, a1, b0, b1, bold]) => K.band({ x: a0 + 110, y: b0 + 110, z, w: a1 - a0, d: b1 - b0, r: 3, bold: !!bold })).join('') + '</g>';
  }
  function opsPanel(iso) {
    const [t] = iso.project(GUIDE.at + GUIDE.side, GUIDE.at, 0), p = { x: r1(t + 70), y: 25, w: 147, h: 226, head: 30 }, hook = p.y + 96;
    const rows = OPS.map(([id, label], i) => {
      const y = 44 + i * 35.5;
      return `<g class="ops__row" data-op="${id}"><rect x="14" y="${y}" width="119" height="28" rx="6.5"/><svg class="ops__icon" x="24" y="${y + 6.5}" width="15" height="15" viewBox="0 0 24 24">${ICONS[id]}</svg><text x="52" y="${y + 14.5}">${T(label)}</text></g>`;
    }).join('');
    return `<path class="s-lead s-lead--dash" d="M${r1(t)} 205H${r1(t + 30)}"/><path class="s-lead" d="M${r1(t + 30)} 205H${p.x - 39}q9 0 9 -9V${hook + 9}q0 -9 9 -9H${p.x}"/><circle class="tag__dot" cx="${r1(t)}" cy="205" r="4.3"/>` +
      `<g class="ops" transform="translate(${p.x} ${p.y})"><rect class="ops__frame" width="${p.w}" height="${p.h}" rx="11"/><path class="ops__head" d="M0 ${p.head}V11A11 11 0 0 1 11 0H${p.w - 11}A11 11 0 0 1 ${p.w} 11V${p.head}Z"/>` +
      `<text class="ops__title" x="14" y="16">${T('OPERATIONS')}</text>${rows}<rect class="ops__outline" width="${p.w}" height="${p.h}" rx="11"/></g><circle class="tag__dot" cx="${p.x}" cy="${hook}" r="4.3"/>`;
  }
  function drawGuide(p, el, { iso }) {
    const [x, y] = iso.project(p.x ?? 0, p.y ?? 0, p.z ?? 0);
    el.setAttribute('transform', `translate(${r1(x)} ${r1(y)})`);
    const dash = el.lastElementChild.children;
    K.guide({ w: GUIDE.side, d: GUIDE.side, h: Math.max(p.h, 0.5) }).forEach((d, i) => dash[i].setAttribute('d', d));
  }
  // The feed arrow's nudge: out and back once per arrival.
  const nudges = (times) => { let t = 0; return times.flatMap((at) => { const s = [{ x: 15, ease: 'out', dur: 170, delay: Math.max(0, at - t) }, { x: 0, ease: 'inOut', dur: 340 }]; t = Math.max(at, t) + 510; return s; }); };

  function Stack(grid, svg, labels) {
    const sc = Iso.Scene(grid, svg, { view: [0, -8, 664, 484], origin: [342, 194], floor: FLOOR, defs: K.DEFS });
    const ids = Object.keys(labels), pivot = K.pivot(BOX), tray = (label) => K.slab({ w: TRAY.side, d: TRAY.side, h: TRAY.h, r: TRAY.r, label, text: 't-tray' }), arrowAt = { y: 110, z: -27 };
    sc.add('platform', { depth: 0, pivot: K.pivot({ w: 220, d: 220 }), markup: K.slab({ w: 220, d: 220, h: 40, r: 16, label: 'STACK SYSTEM', top: platTop(40) }) });
    sc.add('inbox', { depth: 1, pivot: K.pivot({ w: TRAY.side, d: TRAY.side }), markup: tray('INPUT') });
    sc.add('outbox', { depth: 1, pivot: K.pivot({ w: TRAY.side, d: TRAY.side }), markup: tray('OUTPUT') });
    sc.add('feed-in', { depth: 2, markup: K.feed({ from: INBOX.x + TRAY.side, to: -33, ...arrowAt }) });
    sc.add('feed-out', { depth: 2, markup: K.feed({ from: 220, to: OUTBOX.x - 17, ...arrowAt }) });
    sc.add('guide', { depth: 3, props: { h: 0 }, draw: drawGuide, markup: `<path class="f-ink s-ink" d="${K.plate({ x: 0, y: 0, z: 0, w: GUIDE.side, d: GUIDE.side }).d}"/><g class="s-dash"><path/><path/><path/><path/></g>` });
    sc.add('lifo', { depth: 4, className: 'tag', markup: K.tag({ lines: ['Stack', '(LIFO)'], dx: -112, dy: -40, w: 76 }) });
    const ops = sc.add('ops', { depth: 4, props: { tx: 0, ty: 0 }, draw: (p, el) => el.setAttribute('transform', `translate(${r1(p.tx ?? 0)} ${r1(p.ty ?? 0)})`), markup: opsPanel(sc.iso) });
    const press = (op) => { for (const r of ops.el.querySelectorAll('.ops__row')) r.classList.toggle('is-active', r.dataset.op === op); };
    sc.add('top', { depth: 88, className: 'tag tag--coral', markup: K.tag({ lines: ['top'], dx: -56, dy: -13.5, w: 38 }) });
    sc.add('say-top', { depth: 90, className: 'tag', markup: K.tag({ lines: [''], dx: -52, dy: -56, w: 104 }), setText: K.tagText });
    sc.add('say-out', { depth: 90, className: 'tag', markup: K.tag({ lines: [''], dx: -52, dy: 16, w: 104 }), setText: K.tagText });
    for (const id of ids) sc.add(id, { className: 'block', depth: 20, pivot, markup: K.block({ ...BOX, label: labels[id], text: labels[id].length <= 3 ? 't-value' : 't-word' }) });
    const where = (id) => { const p = sc.get(id).props; return p.o <= 0.001 ? 'nowhere' : p.x < -40 ? 'inbox' : p.x > 220 ? 'outbox' : 'tower'; };

    function plan({ stack, inbox = null, out = [], peek = false, say = {}, cascade = false }, intro) {
      const at = (v) => (intro ? v : 0), top = stack.length - 1, inSpot = { x: INBOX.x + INSET, y: INBOX.y + INSET, z: TRAY_Z, g: TRAY_Z };
      const fx = {}, addFx = (id, f) => (fx[id] ??= []).push(f), spots = [];
      sc.get('top').rides = sc.get('say-top').rides = peek ? stack[top] : null;
      const t = {
        platform: { x: 0, y: 0, z: FLOOR, g: FLOOR, enter: { z: 150 }, ease: 'drop', dur: 600, land: 0.04 },
        inbox: { x: INBOX.x, y: INBOX.y, z: FLOOR, g: FLOOR, enter: { z: 130 }, ease: 'drop', dur: 540, delay: at(180), land: 0.06 },
        outbox: { x: OUTBOX.x, y: OUTBOX.y, z: FLOOR, g: FLOOR, enter: { z: 130 }, ease: 'drop', dur: 540, delay: at(300), land: 0.06 },
        'feed-in': { x: 0, y: 0, z: 0, enter: { x: -20 }, ease: 'out', dur: 380, delay: at(760) },
        'feed-out': { x: 0, y: 0, z: 0, enter: { x: -20 }, ease: 'out', dur: 380, delay: at(860) },
        guide: { x: GUIDE.at, y: GUIDE.at, z: 0, h: GUIDE_H, from: { h: 0 }, ease: 'out', dur: 760, delay: at(620) },
        lifo: { x: GUIDE.at, y: GUIDE.at + GUIDE.side, z: GUIDE_H, ...POP, delay: at(1300) },
        ops: { tx: 0, ty: 0, from: { tx: 30 }, ease: 'out', dur: 560, delay: at(1450) },
      };
      const keep = new Set([...stack, ...out, inbox]);
      const gone = ids.filter((id) => !keep.has(id) && where(id) !== 'nowhere');
      gone.sort((a, b) => sc.get(b).props.z - sc.get(a).props.z).forEach((id, i) => { const a = sc.get(id); t[id] = { o: 0, s: 0.5, z: a.props.z + 26, ease: 'in', dur: 300, delay: i * 60, cls: a.cls }; });
      const from = at(840) + (gone.length ? 360 + (gone.length - 1) * 60 : 0);
      const goal = (id) => (stack.includes(id) ? 'tower' : out.includes(id) ? 'outbox' : 'inbox');
      const moving = [...stack, ...out, inbox].filter((id) => id && where(id) !== 'nowhere' && where(id) !== goal(id));
      const simple = moving.length <= 1 && moving.every((id) => where(id) === 'tower' || goal(id) === 'tower');
      let redrops = 0;
      const redrop = (to) => (redrops++, [{ o: 0, s: 0.5, ease: 'in', dur: 220 }, { ...to, enter: { z: 150 }, ...DROP, delay: 100 + redrops * 120 }]);
      const redropEnd = () => 320 + redrops * 120 + DROP.dur;
      const feeds = [], lands = [];
      let sent = false;
      stack.forEach((id, k) => {
        const lifted = peek && k === top;
        const to = { x: AT, y: AT, z: k * PITCH + (lifted ? LIFT : 0), g: k * PITCH, depth: 20 + k, cls: cls((k > 0 || lifted) && 'is-lifted', k < top && 'is-covered', lifted && 'is-active') };
        const w = where(id);
        if (w === 'tower') { const still = Math.abs(sc.get(id).props.z - to.z) < 0.5; t[id] = { ...to, ease: lifted ? 'back' : 'inOut', dur: still ? 0 : 440, bob: lifted ? 3 : 0 }; }
        else if (w === 'nowhere' && cascade) {
          const s = from + lands.length * (CASCADE.appear + CASCADE.wait + CASCADE.clear), go = s + CASCADE.appear + CASCADE.wait;
          t[id] = [{ ...inSpot, depth: 60, ...POP, dur: CASCADE.appear, delay: s }, { ...to, ...HOP, delay: CASCADE.wait }];
          feeds.push(go); lands.push({ slot: k, time: go + HOP.dur });
        } else if (w === 'nowhere') { const s = from + lands.length * 240; t[id] = { ...to, enter: { z: 170 }, ...DROP, delay: s }; lands.push({ slot: k, time: s + DROP.dur }); }
        else if (simple) { t[id] = { ...to, ...HOP }; if (w === 'inbox') feeds.push(0); lands.push({ slot: k, time: HOP.dur }); }
        else { t[id] = redrop(to); lands.push({ slot: k, time: redropEnd() }); }
      });
      // Each landing squashes the pile below it, and uncovers the block it lands on for a moment.
      for (const { slot, time } of lands) {
        stack.slice(0, slot).forEach((id, k) => { const n = slot - k - 1; addFx(id, { type: 'squash', at: time + n * 45, amp: 0.055 * 0.7 ** n }); });
        const under = stack[slot - 1];
        if (!under) continue;
        const segs = [].concat(t[under]), last = segs[segs.length - 1], c = last.cls, total = segs.reduce((s, g) => s + (g.delay ?? 0) + (g.dur ?? 0), 0);
        segs[segs.length - 1] = { ...last, cls: c.replace('is-covered', '').trim() };
        t[under] = [...segs, { cls: c, delay: Math.max(0, time - 130 - total) }];
      }
      out.forEach((id, k) => {
        const to = { x: OUTBOX.x + INSET, y: OUTBOX.y + INSET, z: TRAY_Z + k * PITCH, g: TRAY_Z + k * PITCH, depth: 50 + k, cls: cls(k > 0 && 'is-lifted', k < out.length - 1 && 'is-covered') };
        const w = where(id);
        if (w === 'outbox') t[id] = { ...to, dur: 420, delay: k < out.length - 1 ? HOP.dur - 150 : 0 };
        else if (w === 'nowhere') t[id] = { ...to, enter: { z: 150 }, ...DROP, delay: from + k * 220 };
        else if (simple) {
          t[id] = { ...to, ...HOP, arc: 56 };
          sent = true;
          out.slice(0, k).forEach((o, n) => addFx(o, { type: 'squash', at: HOP.dur + (k - n - 1) * 45, amp: 0.055 }));
          spots.push({ x: to.x, y: to.y, z: TRAY_Z, w: BOX.w, d: BOX.d, depth: 1.5, at: HOP.dur - 40 });
        } else t[id] = redrop(to);
      });
      if (sent) stack.slice().reverse().forEach((id, k) => addFx(id, { type: 'squash', at: 130 + k * 45, amp: -0.035 }));
      if (inbox) {
        const w = where(inbox);
        if (w === 'nowhere') {
          const s = intro ? 1800 : feeds.includes(0) ? 380 : 0;
          t[inbox] = { ...inSpot, depth: 40, enter: { z: 140 }, ...DROP, dur: 500, delay: s };
          spots.push({ x: inSpot.x, y: inSpot.y, z: TRAY_Z, w: BOX.w, d: BOX.d, depth: 1.5, at: s + 460 });
        } else t[inbox] = w === 'inbox' ? { ...inSpot, depth: 40 } : simple ? { ...inSpot, depth: 40, ...HOP } : redrop({ ...inSpot, depth: 40 });
      }
      if (feeds.length) t['feed-in'] = nudges(feeds);
      if (sent) t['feed-out'] = nudges([HOP.dur * 0.45]);
      if (stack.length) {
        const beside = (k) => ({ x: AT, y: AT + BOX.d, z: k * PITCH + BOX.h / 2, o: 1, s: 1 }), had = sc.get('top').props.o > 0.001;
        if (lands.length) {
          const segs = [];
          let now = 0;
          if (had && !stack.some((id) => where(id) === 'tower')) { segs.push({ o: 0, s: 0.3, ease: 'in', dur: 180 }); now = 180; }
          for (const { slot, time } of [...lands].sort((a, b) => a.time - b.time)) {
            const s = Math.max(now, time - 90);
            segs.push({ ...beside(slot), z: beside(slot).z + (peek && slot === top ? LIFT : 0), ...POP, dur: 360, delay: s - now });
            now = s + 360;
          }
          t.top = segs;
        } else {
          const to = { ...beside(top), z: beside(top).z + (peek ? LIFT : 0) };
          t.top = had ? { ...to, ease: 'inOut', dur: 420, delay: sent ? 120 : 0 } : { ...to, ...POP };
        }
      }
      const height = Math.max(stack.length, 1) * PITCH - (PITCH - BOX.h) + (peek ? LIFT : 0);
      if (say.top) t['say-top'] = { x: AT + BOX.w / 2, y: AT + BOX.d / 2, z: height, text: say.top, ...POP, delay: 260 };
      if (say.out) {
        const s = sent ? HOP.dur - 60 : 0;
        t['say-out'] = { x: OUTBOX.x + TRAY.side, y: OUTBOX.y + TRAY.side / 2, z: -30, text: say.out, ...POP, delay: s };
        if (sc.get('say-out').props.o > 0.5) addFx('say-out', { type: 'squash', at: s, amp: -0.16 });
      }
      for (const [id, list] of Object.entries(fx)) { const s = t[id]; if (s) { if (Array.isArray(s)) s[0] = { ...s[0], fx: list }; else t[id] = { ...s, fx: list }; } }
      return { t, spots };
    }
    return {
      show(st, { intro = false } = {}) { const { t, spots } = plan(st, intro); press(st.op ?? null); sc.set(t); spots.forEach(sc.spot); },
      destroy: sc.destroy,
    };
  }

  Iso.Stack = Stack;
  Iso.Stack.platTop = platTop;
})();
