/*
 * Isometric scene kit.
 *
 * World units: a runs right-down, b runs left-down, z runs up. One grid cell is 27.5 units.
 * Projection is a 25° dimetric view: screen = ((a - b)·cos25, (a + b)·sin25 - z).
 *
 * Shape helpers return SVG strings in absolute scene coordinates. Stage.play() takes a step's
 * actors ({ key, cls, svg, shadow, bottom, anchor, enter, move, lift, … }) and diffs them by key
 * against what is on stage: new keys enter, kept keys animate only what changed, missing keys exit.
 */
(function () {
  const DEG = Math.PI / 180;
  const C = Math.cos(25 * DEG), S = Math.sin(25 * DEG), CELL = 27.5;
  const G = 0.001; // fall acceleration, units per ms²
  const P = (a, b, z = 0) => [(a - b) * C, (a + b) * S - z];
  const r2 = (v) => Math.round(v * 100) / 100;
  const poly = (pts, close) => 'M' + pts.map((p) => r2(p[0]) + ' ' + r2(p[1])).join('L') + (close ? 'Z' : '');
  const down = (pts, h) => pts.map(([x, y]) => [x, y + h]);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- Geometry ---------- */

  // Outline of a rounded rectangle in world (a, b), starting at the left-most corner and
  // walking through the front corner (F) and the right-most corner (R).
  function outline(a0, a1, b0, b1, r) {
    r = Math.max(0, Math.min(r, (a1 - a0) / 2, (b1 - b0) / 2));
    const arcs = [[a0 + r, b1 - r, 135, 90], [a1 - r, b1 - r, 90, 0], [a1 - r, b0 + r, 0, -90], [a0 + r, b0 + r, -90, -180], [a0 + r, b1 - r, 180, 135]];
    const pts = [];
    let F = 0, R = 0;
    for (const [ca, cb, t0, t1] of arcs) {
      for (let t = t0; t >= t1; t -= 15) {
        if (t === 45) F = pts.length;
        if (t === -45) R = pts.length;
        pts.push([ca + r * Math.cos(t * DEG), cb + r * Math.sin(t * DEG)]);
      }
    }
    pts.pop(); // the last arc ends where the first began
    return { pts, F, R };
  }
  const flat = (o, z) => outline(o.a0, o.a1, o.b0, o.b1, o.r ?? 0).pts.map(([a, b]) => P(a, b, z));
  const rect = (a, b, w, d) => ({ a0: a - w / 2, a1: a + w / 2, b0: b - d / 2, b1: b + d / 2 });

  // Text lying on the left (dark) face, centred on world point (a, b, z).
  function faceText(a, b, z, text, cls) {
    const [x, y] = P(a, b, z);
    return `<text class="t-face ${cls}" transform="matrix(${r2(C)} ${r2(S)} 0 1 ${r2(x)} ${r2(y)})">${esc(T(text))}</text>`;
  }

  /* ---------- Shapes ---------- */

  // Rounded slab: platforms, trays, the array strip. o = { a0,a1,b0,b1, z, h, r, inner, label }
  function slab(o) {
    const z = o.z || 0, h = o.h;
    const { pts, F, R } = outline(o.a0, o.a1, o.b0, o.b1, o.r ?? 9);
    const top = pts.map(([a, b]) => P(a, b, z + h));
    const left = top.slice(0, F + 1), right = top.slice(F, R + 1);
    const face = (seg) => poly([...seg, ...down(seg, h).reverse()], true);
    const L = top[0], Rp = top[R];
    let s = `<path class="f-blush" d="${face(right)}"/><path fill="url(#sc-hatch-wide)" d="${face(right)}"/>`;
    s += `<path class="f-ink" d="${face(left)}"/><path class="f-top" d="${poly(top, true)}"/>`;
    s += o.inner || '';
    s += `<path class="s-ink" d="${poly([...top.slice(R), ...top.slice(0, F + 1)])}"/>`;
    s += `<path class="s-ink s-stitch" d="${poly(right)}"/>`;
    s += `<path class="s-ink" d="${poly(down(top.slice(0, R + 1), h))}"/>`;
    s += `<path class="s-ink" d="${poly([L, [L[0], L[1] + h]])}"/><path class="s-ink" d="${poly([Rp, [Rp[0], Rp[1] + h]])}"/>`;
    if (o.label) s += faceText((o.a0 + o.a1) / 2, o.b1, z + (o.label.z ?? h / 2), o.label.t, o.label.cls);
    return s + (o.after || '');
  }
  const slabShadow = (o) => poly(flat({ ...o, r: o.r ?? 9 }, o.z || 0), true);

  // Flat rounded rectangle on a surface (array cells, hatched bands).
  const plate = (o, z, attrs) => `<path ${attrs} d="${poly(flat(o, z), true)}"/>`;

  // Sharp-edged block. o = { a, b, z, w, h, text, textCls, hair }
  function block(o) {
    const w = o.w, h = o.h, a0 = o.a - w / 2, a1 = o.a + w / 2, b0 = o.b - w / 2, b1 = o.b + w / 2, z = o.z;
    const T = (a, b) => P(a, b, z + h), B = (a, b) => P(a, b, z);
    const Lt = T(a0, b1), Ft = T(a1, b1), Rt = T(a1, b0), Bt = T(a0, b0);
    const Lb = B(a0, b1), Fb = B(a1, b1), Rb = B(a1, b0);
    const line = o.hair ? 's-ink s-hair' : 's-ink';
    let s = o.hair ? '' : `<path class="block__shadow" d="${poly([Lb, Fb, Rb])}"/>`;
    s += `<path class="block__face" d="${poly([Lt, Ft, Fb, Lb], true)}"/>`;
    s += `<path class="block__side" d="${poly([Ft, Rt, Rb, Fb], true)}"/>`;
    s += `<path class="block__hatch" fill="url(#sc-hatch-dense)" d="${poly([Ft, Rt, Rb, Fb], true)}"/>`;
    s += `<path class="block__top" d="${poly([Lt, Ft, Rt, Bt], true)}"/>`;
    s += `<path class="${o.hair ? line : 'block__rim'}" d="${poly([Lt, Ft, Rt, Bt], true)}"/>`;
    s += `<path class="${line}" d="${poly([Lb, Fb, Rb])}"/>`;
    s += `<path class="${line}" d="${poly([Lt, Lb])}"/><path class="${line}" d="${poly([Ft, Fb])}"/><path class="${line}" d="${poly([Rt, Rb])}"/>`;
    if (o.text != null) s += faceText(o.a, b1, z + h / 2, o.text, o.textCls || 't-value');
    return s;
  }
  const blockShadow = (o) => poly([[o.a - o.w / 2, o.b + o.w / 2], [o.a + o.w / 2, o.b + o.w / 2], [o.a + o.w / 2, o.b - o.w / 2], [o.a - o.w / 2, o.b - o.w / 2]].map(([a, b]) => P(a, b, o.z)), true);

  // Callout tag: a dot on the drawing, a leader line, and a rounded label box.
  const measure = document.createElement('canvas').getContext('2d');
  function textWidth(t, weight = 500) {
    measure.font = `${weight} 12.5px ${getComputedStyle(document.body).fontFamily}`;
    return measure.measureText(t).width;
  }
  // o = { x, y, text | lines, side: right|left|up|down|upleft|upright, lead, minW }
  function tag(o) {
    const lines = (o.lines || [o.text]).map((t) => T(t));
    const w = Math.max(o.minW || 0, Math.round(Math.max(...lines.map((t) => textWidth(t))) + 24));
    const h = lines.length > 1 ? 44 : 27;
    const L = o.lead ?? 30;
    let end, rx, ry;
    switch (o.side) {
      case 'left': end = [-L, 0]; rx = -L + 10 - w; ry = lines.length > 1 ? -40 : -13.5; break;
      case 'up': end = [0, -L]; rx = -w / 2; ry = -L - h; break;
      case 'down': end = [0, L]; rx = -w / 2; ry = L; break;
      case 'upleft': end = [-28, -21]; rx = -18 - w; ry = -48; break;
      case 'upright': end = [20, -23]; rx = 10; ry = -50; break;
      default: end = [L, 0]; rx = 20; ry = -13.5;
    }
    const { x, y } = o;
    let s = `<path class="s-lead" d="M${r2(x)} ${r2(y)}L${r2(x + end[0])} ${r2(y + end[1])}"/>`;
    s += `<circle class="tag__dot" cx="${r2(x)}" cy="${r2(y)}" r="4"/>`;
    s += `<rect class="tag__box" x="${r2(x + rx)}" y="${r2(y + ry)}" width="${w}" height="${h}" rx="7"/>`;
    const tx = x + rx + w / 2;
    s += lines.length > 1
      ? lines.map((t, i) => `<text class="t-tag" x="${r2(tx)}" y="${r2(y + ry + 15 + i * 15.5)}">${esc(t)}</text>`).join('')
      : `<text class="t-tag" x="${r2(tx)}" y="${r2(y + ry + 14)}">${esc(lines[0])}</text>`;
    return s;
  }

  // Leaderless label: a rounded box whose bottom edge is centred on (x, y). o = { x, y, text, w }
  function pill(o) {
    const text = T(String(o.text)), w = Math.max(o.w || 0, Math.round(textWidth(text) + 20)), x = o.x - w / 2, y = o.y - 27;
    return `<rect class="tag__box" x="${r2(x)}" y="${r2(y)}" width="${w}" height="27" rx="7"/><text class="t-tag" x="${r2(o.x)}" y="${r2(y + 14)}">${esc(text)}</text>`;
  }

  /* ---------- Stage ---------- */

  const DEFS = `<defs>
    <filter id="sc-soft" x="-20%" y="-30%" width="140%" height="160%"><feGaussianBlur stdDeviation="2.4"/></filter>
    <pattern id="sc-hatch-dense" width="4.3" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><rect class="p-coral" width="2.95" height="8"/></pattern>
    <pattern id="sc-hatch-wide" width="6.4" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><rect class="p-coral" width="3" height="8"/></pattern>
    <pattern id="sc-hatch-band" width="4.4" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(-38)"><rect class="p-coral" x="1.45" width="1.5" height="8"/></pattern>
    <pattern id="sc-hatch-band-bold" width="4.4" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(-38)"><rect class="p-coral" x="0.75" width="2.9" height="8"/></pattern>
  </defs>`;

  const EASE = {
    linear: (p) => p,
    inQuad: (p) => p * p,
    outCubic: (p) => 1 - Math.pow(1 - p, 3),
    inOutQuad: (p) => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2),
    inOutCubic: (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2),
    backOut: (p) => { const c = 1.70158; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); },
  };
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const prog = (t, at, dur) => clamp01((t - at) / dur);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const NS = 'http://www.w3.org/2000/svg';

  // Damped landing squash: flattens, rebounds slightly, settles in ~400 ms.
  function squash(st, t, A) {
    if (t < 0 || t > 500 || !A) return;
    const q = A * Math.exp(-t / 85) * Math.cos((2 * Math.PI * t) / 240);
    st.sy *= 1 - q;
    st.sx *= 1 + 0.45 * q;
  }
  // Slow hover of a lifted block, measured: ±2.8 over 3.2 s, starting half a second after the lift.
  const bob = (u) => (u < 450 ? 0 : 2.8 * Math.sin((2 * Math.PI * (u - 590)) / 3200) * clamp01((u - 450) / 250));
  // Feed arrow nudge: out fast, hold, ease back.
  const nudge = (u) => (u < 0 || u > 500 ? 0 : u < 130 ? EASE.outCubic(u / 130) : u < 230 ? 1 : 1 - EASE.inOutCubic((u - 230) / 270));

  /*
   * Actor timing specs (all optional, times in ms from the start of the step):
   *   enter  { type: drop|pop|grow|fade|slide|hover, at, … }   only when the key is new on stage
   *   move   { from:[dx,dy], at, dur, ease, h, squash }         slide or hop in from the old place
   *   lift   { at, L, ramp, bob }   lifted and hovering (ramp:false = already drawn lifted, hover only;
   *                                   bob:false = hold still, no hover)
   *   unlift { at, L, dur }    come down from a lift
   *   ride   { from, keys:[{ at, to, dur, ease }] }            vertical offset keyframes, ending at 0
   *   waves  [{ at, h, dur }]  little hops;  pulses [{ at, dx, dy }]  nudge and return
   *   shocks [{ at, A }]       knocks from a block landing above
   *   shake  { at, A, period, dur }  sideways judder that dies away (a stack overflowing)
   *   leave  { at, dur }       shrink out and hide within the step (give the key a per-step name
   *                            if it should pop in again on a later step)
   *   morph  { at, dur, ease, draw(e, t) }                     redraw from parameters
   *   clsAt / swapAt           when the new class / new drawing replaces the old one
   *   clsSteps [{ at, cls }]   a timed run of classes (the last one reached wins; overrides cls)
   * Exits are given per key to play(): { type: rise|fade|pop, at, dur, dist, pow, fpow }.
   * rise climbs dist·p^pow (default 2) while opacity falls as 1 - p^fpow (default 1); pop shrinks out.
   */
  function stateAt(n, t) {
    const a = n.a, st = { show: true, op: 1, dx: 0, dy: 0, sx: 1, sy: 1, s: 1, shadow: 0, sAt: a.anchor };
    const e = n.isNew ? a.enter : null;
    if (e) {
      const u = t - (e.at || 0);
      if (u < 0) return { ...st, show: false };
      if (e.type === 'drop') {
        const dur = Math.sqrt((2 * e.dist) / (e.g || G)), p = Math.min(1, u / dur);
        st.op = clamp01(u / 190);
        st.dy = -e.dist * (1 - p * p);
        if (p < 1) st.shadow = 0.43 + 0.52 * p;
        else squash(st, u - dur, e.squash);
      } else if (e.type === 'hover') { // appear high, settle to a hover, fall in when told
        const hi = e.hi ?? 178, lo = e.hover ?? 70, g = e.g ?? 0.0017;
        st.op = clamp01(u / 220);
        if (t < e.dropAt) st.dy = -(lo + (hi - lo) * (1 - EASE.outCubic(Math.min(1, u / 500))));
        else {
          const v = t - e.dropAt, dur = Math.sqrt((2 * lo) / g), p = Math.min(1, v / dur);
          st.dy = -lo * (1 - p * p);
          if (p < 1) st.shadow = 0.43 + 0.52 * p;
          else squash(st, v - dur, e.squash ?? 0.11);
        }
      } else if (e.type === 'pop' || e.type === 'grow') {
        st.op = clamp01(u / 150);
        st.s = 0.3 + 0.7 * EASE.backOut(Math.min(1, u / 380));
        if (e.type === 'grow') st.sAt = a.bottom;
      } else if (e.type === 'fade') {
        st.op = clamp01(u / (e.dur || 300));
      } else if (e.type === 'slide') {
        const k = 1 - EASE.outCubic(Math.min(1, u / (e.dur || 400)));
        st.dx = e.dx * k;
        st.dy = e.dy * k;
        st.op = clamp01(u / 200);
      }
    }
    const m = a.move;
    if (m) {
      const p = EASE[m.ease || 'inOutCubic'](prog(t, m.at, m.dur));
      st.dx += m.from[0] * (1 - p);
      st.dy += m.from[1] * (1 - p) - (m.h || 0) * 4 * p * (1 - p);
      squash(st, t - m.at - m.dur, m.squash);
    }
    if (a.lift && t >= a.lift.at) {
      const u = t - a.lift.at;
      if (a.lift.ramp) st.dy -= a.lift.L * EASE.backOut(Math.min(1, u / 450));
      if (!reduced.matches && a.lift.bob !== false) st.dy += bob(u);
    }
    if (a.unlift) st.dy -= a.unlift.L * (1 - EASE.inOutCubic(prog(t, a.unlift.at, a.unlift.dur || 300)));
    if (a.ride) {
      let y = a.ride.from;
      let base = a.ride.from;
      for (const k of a.ride.keys) {
        if (t < k.at) break;
        y = base + (k.to - base) * EASE[k.ease || 'backOut'](prog(t, k.at, k.dur || 300));
        base = k.to;
      }
      st.dy += y;
    }
    for (const w of a.waves || []) { const u = t - w.at; if (u > 0 && u < w.dur) st.dy -= w.h * Math.sin((Math.PI * u) / w.dur); }
    for (const p of a.pulses || []) { const k = nudge(t - p.at); st.dx += p.dx * k; st.dy += p.dy * k; }
    for (const sh of a.shocks || []) squash(st, t - sh.at, sh.A);
    if (a.shake) { const u = t - a.shake.at, d = a.shake.dur || 520; if (u > 0 && u < d) st.dx += a.shake.A * Math.sin((2 * Math.PI * u) / (a.shake.period || 170)) * (1 - u / d); }
    if (a.leave) {
      const p = prog(t, a.leave.at, a.leave.dur || 230);
      if (p >= 1) return { ...st, show: false };
      st.op *= 1 - p;
      st.s *= 1 - 0.6 * p;
    }
    if (a.blink) st.op *= t < a.blink.in ? 1 - prog(t, a.blink.out, 150) : prog(t, a.blink.in, 180);
    return st;
  }

  function exitState(n, t) {
    const x = n.exit, st = { show: true, op: 1, dx: 0, dy: 0, sx: 1, sy: 1, s: 1, shadow: 0, sAt: n.a.anchor };
    const p = prog(t, x.at || 0, x.dur || 300);
    if (p >= 1 || n.hidden) return { ...st, show: false, gone: true }; // nothing to see leave
    st.op = 1 - Math.pow(p, x.fpow || 1);
    if (x.type === 'rise') st.dy = -(x.dist || 40) * Math.pow(p, x.pow || 2);
    if (x.type === 'pop') st.s = 1 - 0.6 * p;
    return st;
  }

  function endOf(a, isNew) {
    let end = 0;
    const e = isNew && a.enter;
    if (e) end = (e.at || 0) + (e.type === 'drop' ? Math.sqrt((2 * e.dist) / (e.g || G)) + 500 : e.type === 'hover' ? e.dropAt - (e.at || 0) + 800 : 600);
    if (a.move) end = Math.max(end, a.move.at + a.move.dur + 500);
    if (a.lift) { if (a.lift.bob !== false) return Infinity; end = Math.max(end, a.lift.at + 450); } // a bobbing lift keeps hovering
    if (a.unlift) end = Math.max(end, a.unlift.at + (a.unlift.dur || 300));
    if (a.ride) end = Math.max(end, ...a.ride.keys.map((k) => k.at + (k.dur || 300)));
    if (a.blink) end = Math.max(end, a.blink.in + 180);
    for (const w of a.waves || []) end = Math.max(end, w.at + w.dur);
    for (const p of a.pulses || []) end = Math.max(end, p.at + 500);
    for (const sh of a.shocks || []) end = Math.max(end, sh.at + 500);
    if (a.morph) end = Math.max(end, a.morph.at + a.morph.dur);
    if (a.shake) end = Math.max(end, a.shake.at + (a.shake.dur || 520));
    if (a.leave) end = Math.max(end, a.leave.at + (a.leave.dur || 230));
    return Math.max(end, a.clsAt || 0, a.swapAt || 0, ...(a.clsSteps || []).map((c) => c.at));
  }

  // Bring `el` in line with `next` while keeping the same nodes, so CSS transitions can run.
  function sameShape(a, b) {
    if (a.tagName !== b.tagName || a.children.length !== b.children.length) return false;
    for (let i = 0; i < a.children.length; i++) if (!sameShape(a.children[i], b.children[i])) return false;
    return true;
  }
  function copyInto(a, b) {
    for (const { name } of [...a.attributes]) if (!b.hasAttribute(name)) a.removeAttribute(name);
    for (const { name, value } of [...b.attributes]) if (a.getAttribute(name) !== value) a.setAttribute(name, value);
    if (!b.children.length) { if (a.textContent !== b.textContent) a.textContent = b.textContent; return; }
    for (let i = 0; i < a.children.length; i++) copyInto(a.children[i], b.children[i]);
  }
  function patch(body, svg) {
    const tmp = document.createElementNS(NS, 'g');
    tmp.innerHTML = svg;
    if (sameShape(body, tmp)) for (let i = 0; i < tmp.children.length; i++) copyInto(body.children[i], tmp.children[i]); // keep the wrapper's own attributes
    else body.innerHTML = svg;
  }

  class Stage {
    constructor(grid, scene) {
      this.grid = grid;
      this.scene = scene;
      this.token = 0;
      this.nodes = new Map();
      const w = 2 * CELL * C, h = 2 * CELL * S;
      grid.innerHTML = `<defs><pattern id="sc-floor" x="0" y="${r2(-h / 2)}" width="${r2(w)}" height="${r2(h)}" patternUnits="userSpaceOnUse"><path d="M0 ${r2(h / 2)}L${r2(w / 2)} 0L${r2(w)} ${r2(h / 2)}L${r2(w / 2)} ${r2(h)}Z"/></pattern></defs><rect x="-4000" y="-3000" width="8000" height="6000" fill="url(#sc-floor)"/>`;
      new ResizeObserver(() => { if (this.box) { this.vb = this.vbTo = this.target(); this.cam = null; this.setVb(this.vb); } }).observe(scene);
    }

    // actors: the step's scene, in paint order. opts: { fresh, exits: { key: spec }, cam: { at, dur } }
    play(actors, opts = {}) {
      const tok = ++this.token;
      const fresh = opts.fresh || !this.nodes.size;
      if (fresh) { this.scene.innerHTML = DEFS; this.nodes = new Map(); }

      // Anything still leaving from the last step goes now; old actors not in this step start leaving.
      (this.leaving || []).forEach((n) => n.g.remove());
      const keys = new Set(actors.map((a, i) => (a.key ??= 'k' + i)));
      const exiting = [];
      for (const [k, n] of this.nodes) {
        if (keys.has(k)) continue;
        n.exit = (opts.exits && opts.exits[k]) || { type: 'rise', at: 20, dist: 40, dur: 300 };
        n.hidden = n.g.style.display === 'none';
        n.last = '';
        exiting.push(n);
      }
      exiting.forEach((n) => this.nodes.delete(n.key));
      this.leaving = exiting;

      // Persisting actors keep their nodes; new ones get fresh nodes.
      const live = actors.map((a) => {
        let n = this.nodes.get(a.key);
        if (n) {
          n.isNew = false;
          if (n.drawn != null) { n.body.innerHTML = n.svg; n.drawn = null; } // an interrupted morph
          n.morphDone = false;
          n.pendingCls = 'actor ' + (a.cls || '');
          if (!a.clsAt && !a.clsSteps) n.g.setAttribute('class', n.pendingCls);
          n.pendingSvg = a.svg !== n.svg ? a.svg : null;
          if (n.pendingSvg != null && !a.swapAt && !a.morph) { patch(n.body, a.svg); n.svg = a.svg; n.pendingSvg = null; }
          if (a.morph) { n.body.innerHTML = a.svg; n.svg = a.svg; n.pendingSvg = null; }
          if (n.shadow && a.shadow) n.shadow.setAttribute('d', a.shadow);
        } else {
          const g = document.createElementNS(NS, 'g');
          g.setAttribute('class', 'actor ' + (a.cls0 ?? a.cls ?? ''));
          g.dataset.actor = a.key;
          g.innerHTML = (a.shadow ? `<path class="shadow" filter="url(#sc-soft)" d="${a.shadow}"/>` : '') + `<g class="body">${a.svg}</g>`;
          n = { g, body: g.querySelector('.body'), shadow: g.querySelector('.shadow'), isNew: true, svg: a.svg };
          if (n.shadow) n.shadow.style.display = 'none';
          n.pendingCls = a.cls0 != null ? 'actor ' + (a.cls || '') : null;
        }
        n.key = a.key;
        n.a = a;
        n.last = '';
        this.nodes.set(a.key, n);
        return n;
      });

      // Paint order: put live nodes in order, leaving leaving nodes where they are.
      const leaving = new Set(exiting.map((n) => n.g));
      let prev = this.scene.querySelector('defs');
      for (const n of live) {
        let s = prev.nextSibling;
        while (s && leaving.has(s)) s = s.nextSibling;
        if (s !== n.g) prev.after(n.g);
        prev = n.g;
      }

      // Camera: frame the finished scene. Zoom out before things grow, zoom in after they shrink.
      const box = [Infinity, Infinity, -Infinity, -Infinity];
      for (const n of live) n.g.style.display = ''; // a node still waiting to enter must count too
      for (const n of live) {
        const b = n.body.getBBox();
        if (!b.width && !b.height) continue;
        box[0] = Math.min(box[0], b.x); box[1] = Math.min(box[1], b.y);
        box[2] = Math.max(box[2], b.x + b.width); box[3] = Math.max(box[3], b.y + b.height);
      }
      this.box = box;
      const to = this.target();
      if (fresh || !this.vb) { this.vb = to; this.cam = null; this.setVb(to); }
      else {
        const from = this.vb.slice(), bigger = to[2] * to[3] > from[2] * from[3] + 1;
        const same = to.every((v, i) => Math.abs(v - from[i]) < 0.5);
        this.cam = same ? null : { from, to, ...(opts.cam || (bigger ? { at: 50, dur: 600 } : { at: 1050, dur: 800 })) };
      }
      this.vbTo = to;

      const total = Math.max(0, ...live.map((n) => endOf(n.a, n.isNew)), ...exiting.map((n) => (n.exit.at || 0) + (n.exit.dur || 300)), this.cam ? this.cam.at + this.cam.dur : 0);
      const t0 = performance.now();
      const frame = (now) => {
        if (tok !== this.token) return;
        const t = reduced.matches ? 1e7 : now - t0;
        for (const n of live) this.apply(n, stateAt(n, t), t);
        for (const n of exiting) {
          const st = exitState(n, t);
          if (st.gone) { if (n.g.isConnected) n.g.remove(); continue; }
          this.apply(n, st, t);
        }
        if (this.cam) {
          const c = this.cam, p = EASE.inOutCubic(prog(t, c.at, c.dur));
          this.vb = c.from.map((v, i) => v + (c.to[i] - v) * p);
          this.setVb(this.vb);
          if (p >= 1) this.cam = null;
        }
        if (t < total || (total === Infinity && !reduced.matches)) requestAnimationFrame(frame);
      };
      frame(t0); // first frame before paint, so nothing flashes in its final place
      requestAnimationFrame(frame);
    }

    apply(n, st, t) {
      const a = n.a;
      if (n.pendingCls && a.clsAt && t >= a.clsAt) { n.g.setAttribute('class', n.pendingCls); n.pendingCls = null; }
      if (a.clsSteps && !n.exit) {
        let c = null;
        for (const k of a.clsSteps) if (t >= k.at) c = 'actor ' + k.cls;
        if (c && n.g.getAttribute('class') !== c) n.g.setAttribute('class', c);
      }
      if (n.pendingSvg != null && a.swapAt && t >= a.swapAt) { patch(n.body, n.pendingSvg); n.svg = n.pendingSvg; n.pendingSvg = null; }
      if (a.morph && !n.exit) {
        const m = a.morph, p = prog(t, m.at, m.dur);
        if (p < 1 || !n.morphDone) {
          const svg = p >= 1 ? n.svg : m.draw(EASE[m.ease || 'inOutCubic'](p), t);
          if (svg !== n.drawn) { n.body.innerHTML = svg; n.drawn = svg; }
          n.morphDone = p >= 1;
          if (n.morphDone) n.drawn = null; // body holds the final drawing again
        }
      }
      let tf = '';
      if (st.dx || st.dy) tf += `translate(${r2(st.dx)} ${r2(st.dy)}) `;
      if ((st.sx !== 1 || st.sy !== 1) && a.bottom) tf += `translate(${r2(a.bottom[0])} ${r2(a.bottom[1])}) scale(${st.sx.toFixed(3)} ${st.sy.toFixed(3)}) translate(${r2(-a.bottom[0])} ${r2(-a.bottom[1])}) `;
      if (st.s !== 1 && st.sAt) tf += `translate(${r2(st.sAt[0])} ${r2(st.sAt[1])}) scale(${st.s.toFixed(3)}) translate(${r2(-st.sAt[0])} ${r2(-st.sAt[1])})`;
      const key = `${st.show}|${st.op.toFixed(3)}|${tf}|${st.shadow.toFixed(2)}`;
      if (key === n.last) return;
      n.last = key;
      n.g.style.display = st.show ? '' : 'none';
      n.g.style.opacity = st.op < 1 ? st.op.toFixed(3) : '';
      n.body.setAttribute('transform', tf.trim());
      if (n.shadow) {
        n.shadow.style.display = st.shadow ? '' : 'none';
        if (st.shadow) n.shadow.style.opacity = st.shadow.toFixed(3);
      }
    }

    // The finished scene plus 58 units of air at the sides and 54 above and below, sitting 16 high,
    // and zoomed in no further than 2 px per unit (a lone cube stays cube-sized).
    target() {
      const b = this.box;
      if (!b || !isFinite(b[0])) return this.vb || [0, 0, 100, 100];
      const r = this.scene.getBoundingClientRect();
      const aspect = r.width && r.height ? r.width / r.height : 1.63;
      let w = b[2] - b[0] + 116, h = b[3] - b[1] + 108;
      if (w / h < aspect) w = h * aspect; else h = w / aspect;
      if (r.width && w < r.width / 2) { w = r.width / 2; h = w / aspect; } // never closer than 2 px per unit
      const cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2 - 16;
      return [cx - w / 2, cy - h / 2, w, h];
    }

    setVb(v) {
      const s = v.map(r2).join(' ');
      this.scene.setAttribute('viewBox', s);
      this.grid.setAttribute('viewBox', s);
    }
  }

  window.Iso = { C, S, CELL, P, poly, outline, rect, faceText, slab, slabShadow, plate, block, blockShadow, tag, pill, esc, Stage, EASE };
})();
