// The app: icons, SQL engine, lesson content, page shell and start-up (part 4 of 4).
// Ported from the reference's build; see AGENTS.md for how the files fit together.
"use strict";

var Lc = [`x`, `y`, `w`, `h`, `o`, `s`];

var K = { x: 0, y: 0, w: 100, h: 30, o: 1, s: 1 };

var Rc = `http://www.w3.org/2000/svg`;

var q = (e) => Math.round(e * 100) / 100;

var J = (e, t, n) => Math.max(t, Math.min(n, e));

var zc = (e) => (e < 0.5 ? 4 * e * e * e : 1 - (-2 * e + 2) ** 3 / 2);

var Bc = (e) => 1 - (1 - e) ** 3;

var Vc = {
  r: [1, 0.5, [1, 0]],
  l: [0, 0.5, [-1, 0]],
  t: [0.5, 0, [0, -1]],
  b: [0.5, 1, [0, 1]],
  c: [0.5, 0.5, [0, -1]],
  tl: [0, 0, [0, -1]],
  tr: [1, 0, [0, -1]],
  bl: [0, 1, [0, 1]],
  br: [1, 1, [0, 1]],
};

var Hc = 24;

var Uc = 0.5;

var Wc = 1.1;

var Gc = { l: 14, r: 14, t: 56, b: 54 };

var Kc = class {
  constructor(e, { onHover: t, overlays: n } = {}) {
    ((this.host = e),
      (this.onHover = t),
      (this.overlays = n || (() => [])),
      e.classList.add(`sc`),
      (e.innerHTML = `
      <div class="sc-world"></div>
      <svg class="sc-links"><g class="sc-leaders"></g><g class="sc-linkg"></g></svg>
      <div class="sc-callouts"></div>`),
      (this.world = e.querySelector(`.sc-world`)),
      (this.linkG = e.querySelector(`.sc-linkg`)),
      (this.leaderG = e.querySelector(`.sc-leaders`)),
      (this.calloutLayer = e.querySelector(`.sc-callouts`)),
      (this.nodes = new Map()),
      (this.links = new Map()),
      (this.callouts = new Map()),
      (this.cam = { s: 1, tx: 0, ty: 0 }),
      (this.camAnim = null),
      (this.user = { zoom: 1, px: 0, py: 0 }),
      (this.tourQ = []),
      (this.followRect = null),
      (this.bounds = null),
      (this.raf = null),
      (this.dirty = !0),
      (this.reduced = matchMedia(`(prefers-reduced-motion: reduce)`).matches),
      (this.groupIndex = new Map()),
      this._bindInput(),
      (this._ro = new ResizeObserver(() =>
        this._setCam(this.followRect ? this._camFor(this.followRect) : this._targetCam(), 0),
      )),
      this._ro.observe(e));
  }
  render(e, { duration: t = 820, instant: n = !1, hold: r = null, follow: i = null } = {}) {
    let a = performance.now(),
      o = this.reduced ? 0.35 : 1,
      s = n ? 0 : t * o;
    e.bounds && (this.bounds = e.bounds);
    let c = null;
    (i !== `tour` && i !== `jump`) ||
      n ||
      ((c = Ic(this.nodes, e, { jump: i === `jump`, fits: (e) => this._fits(e) })), (e = c.frame));
    let l = new Map(e.nodes.map((e) => [e.key, e])),
      u = this._targetCam(),
      d = (e) => {
        if (!r || n) return !1;
        let [t, i, a, o] = r.rect,
          s = u.tx + u.s * e.x,
          c = u.ty + u.s * e.y;
        return s < a && s + u.s * e.w > t && c < o && c + u.s * e.h > i;
      };
    for (let t of e.nodes) {
      let e = { ...K, ...qc(t) },
        i = (t.delay || 0) * o,
        c = d(t) ? Math.max(i, r.ms) : i,
        u = this.nodes.get(t.key);
      if (u) (u.exiting && (u.exiting = !1), n || !c ? this._content(u, t) : (u.pending = t));
      else {
        u = this._createNode(t);
        let r =
            this._union(
              [].concat(t.enterFrom || []).map((e) => (l.get(e) ? { ...K, ...qc(l.get(e)) } : this.nodes.get(e)?.cur)),
            ) ||
            (t.enterAt && { ...K, ...t.enterAt }),
          i;
        if (n) i = { ...e };
        else if (r) i = { ...e, x: r.x, y: r.y, w: r.w, h: r.h, o: t.enterO ?? 0, s: 1 };
        else {
          let n = t.enter || `drop`;
          ((i = { ...e, o: 0 }),
            n === `drop` && (i.y = e.y - 16),
            n === `rise` && (i.y = e.y + 10),
            n === `pop` && (i.s = 0.86));
        }
        ((u.cur = i), (u.hidden = !n && c > 0), this._apply(u), this._content(u, t));
      }
      ((u.spec = t), (u.groups = t.groups || []));
      let f = this._anim(u, e, a + (n ? 0 : c), t.dur != null && !n ? t.dur * o : s);
      (t.fadeLate && f && (f.fadeLate = !0), t.ease && f && (f.ease = t.ease));
    }
    for (let [t, r] of this.nodes) {
      if (l.has(t) || r.exiting) continue;
      ((r.exiting = !0), (r.groups = []));
      let i = e.exitMap?.[t] ?? r.spec.exitTo,
        u = i && (l.get(i) || this.nodes.get(i)?.cur),
        d;
      if (u) {
        let e = { ...K, ...qc(u) };
        d = { ...r.cur, x: e.x, y: e.y, w: e.w, h: e.h, o: 0 };
      } else {
        let e = r.spec.exit || `lift`;
        ((d = { ...r.cur, o: 0 }), e === `lift` && (d.y = r.cur.y - 12), e === `pop` && (d.s = 0.86));
      }
      e.exitMap?.[t] && u && !n
        ? (this._anim(r, d, a + (l.get(i)?.delay || 0) * o, s * 1.1).fadeLate = !0)
        : this._anim(r, d, a + (c?.exitDelay[t] || 0) * o, n ? 0 : s * 0.7);
    }
    let f = new Set();
    for (let t of e.links || []) {
      f.add(t.key);
      let e = this.links.get(t.key);
      (e || ((e = this._createLink(t)), (e.cur = { o: 0, p: n || t.draw === !1 ? 1 : 0 })),
        (e.exiting = !1),
        (e.spec = t),
        (e.groups = t.groups || []),
        e.el.setAttribute(`class`, `lk lk--${t.kind} ${t.cls || ``}`),
        (e.anim = { from: { ...e.cur }, to: { o: 1, p: 1 }, t0: a + (n ? 0 : (t.delay || 0) * o), dur: s || 1 }));
    }
    for (let [e, t] of this.links)
      f.has(e) ||
        t.exiting ||
        ((t.exiting = !0),
        (t.groups = []),
        (t.anim = { from: { ...t.cur }, to: { o: 0, p: t.cur.p }, t0: a, dur: (s || 1) * 0.5 }));
    let p = new Set();
    for (let t of e.callouts || []) {
      p.add(t.key);
      let e = this.callouts.get(t.key);
      (e || ((e = this._createCallout(t)), (e.cur = { o: 0 })), (e.exiting = !1));
      let r = !e.spec;
      ((e.pending = t),
        (r || n) && this._calloutContent(e),
        (e.anim = { from: { ...e.cur }, to: { o: 1 }, t0: a + (n ? 0 : (t.delay ?? 500) * o), dur: (s || 1) * 0.6 }));
    }
    for (let [e, t] of this.callouts)
      p.has(e) ||
        t.exiting ||
        ((t.exiting = !0), (t.anim = { from: { ...t.cur }, to: { o: 0 }, t0: a, dur: (s || 1) * 0.35 }));
    this.groupIndex = new Map();
    let m = (e, t, n) => {
      (this.groupIndex.has(e) || this.groupIndex.set(e, { nodes: new Set(), links: new Set() }),
        this.groupIndex.get(e)[t].add(n));
    };
    for (let t of e.nodes) (t.groups || []).forEach((e) => m(e, `nodes`, t.key));
    for (let t of e.links || []) (t.groups || []).forEach((e) => m(e, `links`, t.key));
    if ((this._clearHover(), c)) {
      let t = c.shots[c.shots.length - 1];
      (this._placeCallouts(e, l, t ? this._camFor(t.rect) : u),
        (this.tourQ = c.shots.map((e, t) => ({ ...e, at: a + e.at * o, dur: i === `jump` && t === 0 ? 0 : e.dur }))),
        (this.tourUntil = a + (c.end + 1500) * o));
    } else if (i) {
      this.tourQ = [];
      let t = this.followRect ? this._camFor(this.followRect) : u;
      (this._placeCallouts(e, l, t), this._setCam(t, n ? 0 : s));
    } else ((this.tourQ = []), (this.followRect = null), this._placeCallouts(e, l, u), this._setCam(u, n ? 0 : s));
    this.kick();
  }
  resetView() {
    ((this.tourQ = []),
      (this.followRect = null),
      (this.user = { zoom: 1, px: 0, py: 0 }),
      this._setCam(this._targetCam(), 600));
  }
  zoomBy(e) {
    (this._leaveTour(), this._zoomAt(e, this.host.clientWidth / 2, this.host.clientHeight / 2));
  }
  _fit() {
    let e = this.host.clientWidth || 800,
      t = this.host.clientHeight || 600,
      n = this.bounds || { x0: 0, y0: 0, x1: 100, y1: 100 },
      r = { l: 28, r: 28, t: 54, b: 52 },
      i = Math.max(50, e - r.l - r.r),
      a = Math.max(50, t - r.t - r.b);
    return {
      s: Math.min(i / (n.x1 - n.x0), a / (n.y1 - n.y0), 1.3),
      ax: r.l + i / 2,
      ay: r.t + a / 2,
      cx: (n.x0 + n.x1) / 2,
      cy: (n.y0 + n.y1) / 2,
    };
  }
  _targetCam() {
    let e = this._fit(),
      t = e.s * this.user.zoom;
    return { s: t, tx: e.ax - t * e.cx + this.user.px, ty: e.ay - t * e.cy + this.user.py };
  }
  _followScale(e) {
    let t = this.host.clientWidth || 800,
      n = this.host.clientHeight || 600,
      r = Math.max(50, t - Gc.l - Gc.r),
      i = Math.max(50, n - Gc.t - Gc.b),
      a = Math.max(Uc, this._fit().s);
    return { aw: r, ah: i, fit: Math.min(r / e.w, i / e.h), min: a };
  }
  _fits(e) {
    let t = this._followScale(e);
    return t.fit >= t.min;
  }
  _camFor(e) {
    let { aw: t, ah: n, fit: r, min: i } = this._followScale(e),
      a = J(r, i, Wc),
      o = e.w * a > t ? e.x + (t - 12) / (2 * a) : e.x + e.w / 2,
      s = e.h * a > n ? e.y + (n - 12) / (2 * a) : e.y + e.h / 2;
    return { s: a, tx: Gc.l + t / 2 - a * o, ty: Gc.t + n / 2 - a * s };
  }
  _leaveTour() {
    if (!this.followRect && !this.tourQ.length) return;
    ((this.tourQ = []), (this.followRect = null), (this.camAnim = null));
    let e = this._fit();
    this.user = {
      zoom: this.cam.s / e.s,
      px: this.cam.tx - (e.ax - this.cam.s * e.cx),
      py: this.cam.ty - (e.ay - this.cam.s * e.cy),
    };
  }
  _setCam(e, t) {
    (t
      ? (this.camAnim = { from: { ...this.cam }, to: e, t0: performance.now(), dur: t })
      : ((this.cam = e), (this.camAnim = null)),
      (this.dirty = !0),
      this.kick());
  }
  _zoomAt(e, t, n) {
    let r = this.cam.s;
    ((e = J(r * e, 0.25, 4) / r), (this.user.zoom *= e));
    let i = t - e * (t - this.cam.tx),
      a = n - e * (n - this.cam.ty),
      o = this._targetCam();
    ((this.user.px += i - o.tx), (this.user.py += a - o.ty), this._setCam(this._targetCam(), 0));
  }
  _bindInput() {
    let e = this.host,
      t = null;
    (e.addEventListener(`pointerdown`, (n) => {
      n.button !== 0 ||
        n.target.closest(`button, a`) ||
        ((t = { x: n.clientX, y: n.clientY, px: this.user.px, py: this.user.py, moved: !1 }),
        e.setPointerCapture(n.pointerId));
    }),
      e.addEventListener(`pointermove`, (n) => {
        if (!t) return;
        let r = n.clientX - t.x,
          i = n.clientY - t.y;
        (!t.moved && Math.hypot(r, i) < 3) ||
          (!t.moved &&
            (this.followRect || this.tourQ.length) &&
            (this._leaveTour(), Object.assign(t, { x: n.clientX, y: n.clientY, px: this.user.px, py: this.user.py })),
          (t.moved = !0),
          e.classList.add(`is-dragging`),
          (this.user.px = t.px + r),
          (this.user.py = t.py + i),
          this._setCam(this._targetCam(), 0));
      }));
    let n = () => {
      ((t = null), e.classList.remove(`is-dragging`));
    };
    (e.addEventListener(`pointerup`, n),
      e.addEventListener(`pointercancel`, n),
      e.addEventListener(`dblclick`, () => this.resetView()),
      e.addEventListener(
        `wheel`,
        (t) => {
          (t.preventDefault(), this._leaveTour());
          let n = e.getBoundingClientRect();
          this._zoomAt(Math.exp(-t.deltaY * 0.0015), t.clientX - n.left, t.clientY - n.top);
        },
        { passive: !1 },
      ),
      e.addEventListener(`pointerover`, (e) => {
        if (t) return;
        let n = e.target.closest(`.n[data-key]`),
          r = n && this.nodes.get(n.dataset.key);
        if (!r || !r.groups.length) return this._clearHover();
        this._hover(r.groups);
      }),
      e.addEventListener(`pointerleave`, () => this._clearHover()));
  }
  _hover(e) {
    let t = new Set(),
      n = new Set();
    e.forEach((e) => {
      let r = this.groupIndex.get(e);
      (r?.nodes.forEach((e) => t.add(e)), r?.links.forEach((e) => n.add(e)));
    });
    let r = [...t].join(`|`);
    if (this._hoverKey !== r) {
      ((this._hoverKey = r), this.host.classList.add(`is-hovering`));
      for (let [e, n] of this.nodes) n.el.classList.toggle(`is-rel`, t.has(e));
      for (let [e, t] of this.links) t.el.classList.toggle(`is-rel`, n.has(e));
      this.onHover?.(e);
    }
  }
  _clearHover() {
    if (this._hoverKey) {
      ((this._hoverKey = null), this.host.classList.remove(`is-hovering`));
      for (let e of this.nodes.values()) e.el.classList.remove(`is-rel`);
      for (let e of this.links.values()) e.el.classList.remove(`is-rel`);
      this.onHover?.([]);
    }
  }
  hoverGroups(e) {
    !e || !e.length ? this._clearHover() : this._hover(e);
  }
  _createNode(e) {
    let t = document.createElement(`div`);
    ((t.className = `n`), (t.dataset.key = e.key), this.world.appendChild(t));
    let n = { el: t, last: {}, html: null };
    return (this.nodes.set(e.key, n), n);
  }
  _content(e, t) {
    let n = `n n--${t.kind || `box`} ${t.cls || ``}`;
    if (e.cls !== n) {
      let t = e.el.classList.contains(`is-rel`);
      ((e.el.className = n + (t ? ` is-rel` : ``)), (e.cls = n));
    }
    t.html !== void 0 &&
      t.html !== e.html &&
      ((e.el.innerHTML = t.html), (e.html = t.html), e.el.querySelector(`[data-count]`) && (e.countPending = !0));
  }
  _countUp(e) {
    ((e.counts ||= {}),
      e.el.querySelectorAll(`[data-count]`).forEach((t, n) => {
        let r = +t.dataset.count,
          i = e.counts[n] ?? 0;
        e.counts[n] = r;
        let a = +(t.dataset.dec || 0),
          o = +(t.dataset.dur || 800),
          s = (e) =>
            `${t.dataset.pre || ``}${t.dataset.sep ? Math.round(e).toLocaleString(`en-US`) : e.toFixed(a)}${t.dataset.suf || ``}`;
        if (i === r || this.reduced) return;
        let c = performance.now(),
          l = (e) => {
            let n = J((e - c) / o, 0, 1);
            ((t.textContent = s(i + (r - i) * (t.dataset.dur ? n : Bc(n)))),
              n < 1 && t.isConnected && requestAnimationFrame(l));
          };
        ((t.textContent = s(i)), requestAnimationFrame(l));
      }));
  }
  _union(e) {
    let t = e.filter(Boolean);
    if (!t.length) return null;
    let n = Math.min(...t.map((e) => e.x)),
      r = Math.min(...t.map((e) => e.y));
    return {
      ...K,
      x: n,
      y: r,
      w: Math.max(...t.map((e) => e.x + e.w)) - n,
      h: Math.max(...t.map((e) => e.y + e.h)) - r,
    };
  }
  _anim(e, t, n, r) {
    let i = performance.now(),
      a = e.anim;
    return a && i >= a.t0 && i < a.t0 + a.dur && n > i
      ? ((e.queued = { to: t, t0: n, dur: Math.max(1, r) }), e.queued)
      : ((e.queued = null), (e.anim = { from: { ...e.cur }, to: t, t0: n, dur: Math.max(1, r) }), e.anim);
  }
  _apply(e) {
    let t = e.cur,
      n = e.el.style,
      r = e.last,
      i = `translate(${q(t.x)}px,${q(t.y)}px)`;
    (Math.abs(t.s - 1) > 0.001 && (i += ` scale(${q(t.s)})`), r.tr !== i && (n.transform = r.tr = i));
    let a = q(t.w),
      o = q(t.h),
      s = e.hidden ? 0 : q(J(t.o, 0, 1));
    (r.w !== a && (n.width = (r.w = a) + `px`),
      r.h !== o && (n.height = (r.h = o) + `px`),
      r.o !== s && ((n.opacity = r.o = s), (n.visibility = s < 0.01 ? `hidden` : ``)));
  }
  _createLink(e) {
    let t = document.createElementNS(Rc, `g`);
    ((t.innerHTML = `<path class="lk-halo" pathLength="1"/><path class="lk-line"${e.dashed ? `` : ` pathLength="1"`}/><path class="lk-head"/><circle class="lk-dot" r="3.2"/>`),
      this.linkG.appendChild(t));
    let n = { el: t, halo: t.children[0], line: t.children[1], head: t.children[2], dot: t.children[3] };
    return (this.links.set(e.key, n), n);
  }
  _createCallout(e) {
    let t = document.createElement(`div`);
    ((t.dataset.key = e.key), this.calloutLayer.appendChild(t));
    let n = document.createElementNS(Rc, `path`);
    this.leaderG.appendChild(n);
    let r = { el: t, leader: n };
    return (this.callouts.set(e.key, r), r);
  }
  _calloutContent(e) {
    let t = e.pending;
    t &&
      ((e.pending = null),
      e.el.innerHTML !== t.html && (e.el.innerHTML = t.html),
      (e.el.className = `co co--${t.kind || `pill`} ${t.tone ? `tone-` + t.tone : ``}`),
      e.leader.setAttribute(`class`, `co-leader ${t.tone ? `tone-` + t.tone : ``}`),
      (e.spec = t));
  }
  _placeCallouts(e, t, n) {
    let r = this.host.clientWidth || 800,
      i = this.host.clientHeight || 600,
      a = [[r - 320, 0, r, 40], [0, i - 40, 420, i], [r - 220, i - 56, r, i], ...this.overlays()],
      o = (e) => [n.tx + n.s * e.x, n.ty + n.s * e.y, n.tx + n.s * (e.x + e.w), n.ty + n.s * (e.y + e.h)];
    for (let t of e.nodes)
      ((t.kind === `slab` || t.kind === `item` || t.kind === `packet`) && a.push(o({ ...K, ...qc(t) })),
        t.kind === `zone` && a.push(o({ x: t.x, y: t.y, w: 170, h: 36 })));
    let s = (e, t) =>
        Math.max(0, Math.min(e[2], t[2]) - Math.max(e[0], t[0])) *
        Math.max(0, Math.min(e[3], t[3]) - Math.max(e[1], t[1])),
      c = (e) => {
        let r = t.get(e.node);
        return r && this._project(this._anchorFrom({ ...K, ...qc(r) }, { side: e.side || `t`, at: e.at }).p, n);
      },
      l = (e) => [(e.html || ``).replace(/<[^>]+>/g, ``).length * 7.2 + (e.kind === `bubble` ? 46 : 30), 30],
      u = [];
    for (let t of e.callouts || []) {
      if (t.kind !== `bubble`) continue;
      let e = c(t);
      if (!e) continue;
      let [n, r] = l(t),
        i = e[1] + (t.dy ?? -40);
      u.push([e[0] - n / 2, i - r / 2, e[0] + n / 2, i + r / 2]);
    }
    let d = [
      [0, -1],
      [0, 1],
      [1, 0],
      [-1, 0],
      [0.8, -0.6],
      [-0.8, -0.6],
      [0.8, 0.6],
      [-0.8, 0.6],
    ];
    for (let t of e.callouts || []) {
      if (t.kind === `bubble`) continue;
      let e = c(t);
      if (!e) continue;
      let [n, o] = e,
        [f, p] = l(t),
        m = t.dx || 0,
        h = t.dy ?? -38,
        g = [
          [m, h],
          [-m, h],
          [m, -h],
        ];
      for (let e of [50, 90, 140, 200, 270, 350])
        for (let [t, n] of d) g.push([t * (e + f * 0.45 * Math.abs(t)), n * e]);
      let _ = g[0],
        v = 1 / 0;
      (g.forEach(([e, t], c) => {
        let l = [n + e - f / 2, o + t - p / 2, n + e + f / 2, o + t + p / 2],
          d = (c < 3 ? c * 30 : 120) + Math.hypot(e, t) * 2;
        for (let e of a) d += s(l, e);
        for (let e of u) d += s(l, e) * 4;
        ((d += (Math.max(0, -l[0]) + Math.max(0, l[2] - r) + Math.max(0, -l[1]) + Math.max(0, l[3] - i)) * 400),
          d < v && ((v = d), (_ = [e, t])));
      }),
        (t.pdx = _[0]),
        (t.pdy = _[1]),
        u.push([n + _[0] - f / 2, o + _[1] - p / 2, n + _[0] + f / 2, o + _[1] + p / 2]));
    }
  }
  kick() {
    this.raf ||= requestAnimationFrame((e) => this._tick(e));
  }
  _tick(e) {
    this.raf = null;
    let t = !1;
    for (; this.tourQ.length && e >= this.tourQ[0].at;) {
      let e = this.tourQ.shift();
      ((this.followRect = e.rect),
        this._setCam(this._camFor(e.rect), e.dur === 0 ? 0 : (e.dur ?? 700) * (this.reduced ? 0.35 : 1)));
    }
    if ((this.tourQ.length && (t = !0), this.camAnim)) {
      let n = this.camAnim,
        r = J((e - n.t0) / n.dur, 0, 1),
        i = zc(r),
        a = this.host.clientWidth / 2,
        o = this.host.clientHeight / 2,
        s = (e) => [(a - e.tx) / e.s, (o - e.ty) / e.s],
        [c, l] = s(n.from),
        [u, d] = s(n.to),
        f = n.from.s * (n.to.s / n.from.s) ** +i,
        p = c + (u - c) * i,
        m = l + (d - l) * i;
      ((this.cam = { s: f, tx: a - f * p, ty: o - f * m }),
        r >= 1 ? (this.camAnim = null) : (t = !0),
        (this.dirty = !0));
    }
    if (this.dirty) {
      let { s: e, tx: t, ty: n } = this.cam;
      this.world.style.transform = `translate(${q(t)}px,${q(n)}px) scale(${e})`;
      let r = this.host.style;
      (r.setProperty(`--gs`, `${q(Hc * e)}px`), r.setProperty(`--gx`, `${q(t)}px`), r.setProperty(`--gy`, `${q(n)}px`));
    }
    let n = this.dirty;
    for (let [r, i] of this.nodes) {
      i.queued && e >= i.queued.t0 && ((i.anim = { ...i.queued, from: { ...i.cur } }), (i.queued = null));
      let a = i.anim;
      if (!a) {
        i.queued && (t = !0);
        continue;
      }
      if (((t = !0), e < a.t0)) continue;
      (i.pending && !i.queued && (this._content(i, i.pending), (i.pending = null)),
        i.countPending && !i.queued && ((i.countPending = !1), this._countUp(i)),
        (i.hidden = !1));
      let o = J((e - a.t0) / a.dur, 0, 1),
        s = a.ease === `linear` ? o : zc(o),
        c = Bc(o);
      for (let e of Lc) {
        let t = a.from[e] ?? K[e],
          n = a.to[e] ?? K[e],
          r = a.fadeLate ? J((o - 0.62) / 0.38, 0, 1) : c;
        i.cur[e] = t + (n - t) * (e === `o` ? r : s);
      }
      (this._apply(i),
        (n = !0),
        o >= 1 && ((i.anim = null), i.exiting && !i.queued && (i.el.remove(), this.nodes.delete(r))));
    }
    for (let [n, r] of this.links) {
      let i = r.anim;
      if (!i || ((t = !0), e < i.t0)) continue;
      let a = J((e - i.t0) / i.dur, 0, 1);
      ((r.cur.o = i.from.o + (i.to.o - i.from.o) * Bc(a)),
        (r.cur.p = i.from.p + (i.to.p - i.from.p) * zc(a)),
        a >= 1 && ((r.anim = null), r.exiting && (r.el.remove(), this.links.delete(n))));
    }
    for (let [n, r] of this.callouts) {
      let i = r.anim;
      if (!i || ((t = !0), e < i.t0)) continue;
      r.pending && (r.spec && r.pending.html !== r.spec.html && (i.from.o = r.cur.o = 0), this._calloutContent(r));
      let a = J((e - i.t0) / i.dur, 0, 1);
      ((r.cur.o = i.from.o + (i.to.o - i.from.o) * Bc(a)),
        a >= 1 && ((r.anim = null), r.exiting && (r.el.remove(), r.leader.remove(), this.callouts.delete(n))));
    }
    ((n || t) && (this._drawLinks(), this._drawCallouts()), (this.dirty = !1), t && this.kick());
  }
  _project(e, t = this.cam) {
    return [t.tx + t.s * e[0], t.ty + t.s * e[1]];
  }
  _anchor(e) {
    let t = this.nodes.get(e.node);
    return !t || !t.cur ? null : this._anchorFrom(t.cur, e);
  }
  _anchorFrom(e, t) {
    let [n, r, i] = Vc[t.side || `c`],
      a = e.s ?? 1;
    return {
      p: [e.x + e.w / 2 + ((t.at ?? n) - 0.5) * e.w * a, e.y + e.h / 2 + ((t.atb ?? r) - 0.5) * e.h * a],
      d: t.dir || i,
      o: e.o,
    };
  }
  _drawLinks() {
    for (let e of this.links.values()) {
      let t = e.spec,
        n = this._anchor(t.from),
        r = this._anchor(t.to);
      if (!n || !r) {
        e.el.style.display = `none`;
        continue;
      }
      e.el.style.display = ``;
      let i = t.bend ?? 40,
        a = t.bendB ?? i,
        o = [n.p[0] + n.d[0] * i, n.p[1] + n.d[1] * i],
        s = [r.p[0] + r.d[0] * a, r.p[1] + r.d[1] * a],
        [c, l, u, d] = [n.p, o, s, r.p].map((e) => this._project(e)),
        f = `M${q(c[0])} ${q(c[1])}C${q(l[0])} ${q(l[1])} ${q(u[0])} ${q(u[1])} ${q(d[0])} ${q(d[1])}`;
      (e.line.setAttribute(`d`, f),
        e.halo.setAttribute(`d`, f),
        (e.el.style.opacity = q(e.cur.o * Math.min(n.o, r.o))));
      let p = e.cur.p;
      if (
        ((e.line.style.strokeDasharray = t.dashed ? `` : `${q(p)} 2`),
        (e.halo.style.strokeDasharray = `${q(p)} 2`),
        e.dot.setAttribute(`cx`, q(c[0])),
        e.dot.setAttribute(`cy`, q(c[1])),
        t.arrow !== !1 && p > 0.98)
      ) {
        let n = d[0] - u[0],
          r = d[1] - u[1],
          i = Math.hypot(n, r);
        (i < 0.5 && ((n = d[0] - c[0]), (r = d[1] - c[1]), (i = Math.hypot(n, r) || 1)), (n /= i), (r /= i));
        let a = t.head ?? 7,
          o = d[0] - n * a,
          s = d[1] - r * a,
          l = -r * a * 0.55,
          f = n * a * 0.55;
        (e.head.setAttribute(`d`, `M${q(d[0])} ${q(d[1])}L${q(o + l)} ${q(s + f)}L${q(o - l)} ${q(s - f)}Z`),
          (e.head.style.display = ``));
      } else e.head.style.display = `none`;
    }
  }
  _drawCallouts() {
    for (let e of this.callouts.values()) {
      let t = e.spec,
        n = t && this._anchor({ node: t.node, side: t.side || `t`, at: t.at });
      if (!n) {
        ((e.el.style.display = `none`), (e.leader.style.display = `none`));
        continue;
      }
      ((e.el.style.display = ``), (e.leader.style.display = t.kind === `bubble` ? `none` : ``));
      let [r, i] = this._project(n.p),
        a = Math.round(r + (t.pdx ?? t.dx ?? 0)),
        o = Math.round(i + (t.pdy ?? t.dy ?? -40));
      e.el.style.transform = `translate(${a}px,${o}px) translate(-50%,-50%)`;
      let s = this.host.clientWidth,
        c = this.host.clientHeight,
        l = Math.max(-r, r - s, -i, i - c, 0),
        u = q(e.cur.o * Math.min(1, n.o * 1.2) * J(1 - l / 30, 0, 1));
      ((e.el.style.opacity = u),
        (e.leader.style.opacity = u),
        e.leader.setAttribute(`d`, `M${q(r)} ${q(i)}L${a} ${o}`));
    }
  }
  destroy() {
    (this._ro.disconnect(), cancelAnimationFrame(this.raf));
  }
};

function qc(e) {
  let t = {};
  for (let n of Lc) e[n] !== void 0 && (t[n] = e[n]);
  return t;
}

var Y = (e) =>
  String(e ?? ``).replace(/[&<>"]/g, (e) => ({ "&": `&amp;`, "<": `&lt;`, ">": `&gt;`, '"': `&quot;` })[e]);

var Jc = 32;

var Yc = 58;

var Xc = 12;

var Zc = 14;

var Qc = 52;

function $c(e, t) {
  let n = [].concat(e),
    r = [].concat(t);
  for (let e = 0; e < Math.max(n.length, r.length); e++) {
    let t = n[e],
      i = r[e];
    if (t !== i)
      return t === void 0
        ? -1
        : i === void 0
          ? 1
          : t === -1 / 0 || i === 1 / 0
            ? -1
            : t === 1 / 0 || i === -1 / 0
              ? 1
              : t < i
                ? -1
                : 1;
  }
  return 0;
}

var el = (e, t) => Array.from({ length: Math.ceil(e.length / t) }, (n, r) => e.slice(r * t, r * t + t));

var tl = (e) => (e.leaf ? e.keys[0] : tl(e.kids[0]));

function nl(e) {
  let t = el(e.keys, e.leaf || 3).map((e, t) => ({ id: `L${t}`, keys: e, leaf: !0 })),
    n = [t],
    r = t,
    i = 1;
  for (; r.length > 1;)
    ((r = el(r, e.fanout || 3).map((e, t) => ({ id: `N${i}_${t}`, kids: e, keys: e.slice(1).map(tl), leaf: !1 }))),
      n.unshift(r),
      i++);
  return n;
}

function rl(e, t) {
  let n = e[0][0],
    r = [n];
  for (; !n.leaf;) {
    let e = 0;
    for (; e < n.keys.length && $c(t, n.keys[e]) >= 0;) e++;
    ((n = n.kids[e]), r.push(n));
  }
  return r;
}

function il(e, t) {
  if (!t) return null;
  let n = e[e.length - 1],
    r = [],
    i = [],
    a = [];
  if (t.scan)
    return (
      (a = n.map((e) => e.id)),
      n.forEach((e, a) => {
        (e.keys.forEach((e) => (!t.match || t.match(e)) && r.push(e)), a && i.push([n[a - 1].id, e.id]));
      }),
      { order: a, hits: r, walk: i, path: [] }
    );
  let o = t.find ?? t.range[0],
    s = t.find ?? t.range[1],
    c = rl(e, o);
  a = c.map((e) => e.id);
  let l = n.indexOf(c[c.length - 1]);
  for (;;) {
    let e = n[l];
    e.keys.forEach((e) => $c(e, o) >= 0 && $c(e, s) <= 0 && (!t.match || t.match(e)) && r.push(e));
    let c = n[l + 1];
    if (!c || $c(c.keys[0], s) > 0 || t.find != null) break;
    (i.push([e.id, c.id]), a.push(c.id), l++);
  }
  return { order: a, hits: r, walk: i, path: c.map((e) => e.id) };
}

function al(e) {
  let t = nl(e),
    n = e.kw || 40,
    r = (e) => Math.max(1, e.keys.length) * n + 12,
    i = {},
    a = t.length,
    o = Zc;
  t[a - 1].forEach((e) => {
    ((i[e.id] = { x: o, y: Qc + (a - 1) * Yc, w: r(e), h: Jc }), (o += r(e) + Xc));
  });
  let s = o - Xc + Zc;
  for (let e = a - 2; e >= 0; e--)
    t[e].forEach((t) => {
      let n = t.kids.map((e) => i[e.id]),
        a = n[0].x,
        o = n[n.length - 1].x + n[n.length - 1].w,
        s = r(t);
      i[t.id] = { x: (a + o) / 2 - s / 2, y: Qc + e * Yc, w: s, h: Jc };
    });
  return { levels: t, rects: i, w: s, h: Qc + (a - 1) * Yc + Jc + Zc };
}

var ol = (e) => {
  let t = al(e);
  return { w: t.w, h: t.h };
};

function sl(e, t, r, i, a, o = {}) {
  let s = al(t),
    c = t.fmt || ((e) => e),
    l = o.delay || 0,
    u = il(s.levels, r),
    d = u ? new Map(u.order.map((e, t) => [e, t])) : new Map(),
    f = new Set((u?.hits || []).map((e) => JSON.stringify(e))),
    p = r?.stagger ?? 300,
    m = l + (r?.start ?? 250),
    h = r?.id ?? 0;
  (e.nodes.push({
    key: `tbl:${t.name}`,
    kind: `slab`,
    cls: `slab--table slab--btree tone-c`,
    html: `<div class="tb-head"><span class="tb-ico">${n(`sort`)}</span><span class="tb-name">${Y(t.label || t.name)}</span><span class="tb-count">${Y(t.count || T(`B-tree`))}</span></div>`,
    x: i,
    y: a,
    w: s.w,
    h: s.h,
    delay: l,
    enter: `rise`,
  }),
    s.levels.flat().forEach((n) => {
      let r = s.rects[n.id],
        o = d.get(n.id),
        u = o != null;
      (e.nodes.push({
        key: `bt:${t.name}:${n.id}`,
        kind: `btnode`,
        cls: `btnode${n.leaf ? ` is-leaf` : n === s.levels[0][0] ? ` is-root` : ``}${u ? ` is-hit flash-${h % 2 ? `a` : `b`}` : ``}`,
        html: (n.keys.length ? n.keys : [``])
          .map((e) => `<span class="bk${n.leaf && f.has(JSON.stringify(e)) ? ` k-hit` : ``}">${Y(c(e))}</span>`)
          .join(``),
        x: i + r.x,
        y: a + r.y,
        w: r.w,
        h: r.h,
        delay: u ? m + o * p : l + 60,
        enter: `pop`,
      }),
        (n.kids || []).forEach((r) =>
          e.links.push({
            key: `bte:${t.name}:${n.id}~${r.id}`,
            kind: `btedge`,
            from: { node: `bt:${t.name}:${n.id}`, side: `b` },
            to: { node: `bt:${t.name}:${r.id}`, side: `t` },
            bend: 16,
            arrow: !1,
            delay: l + 100,
            groups: [],
          }),
        ));
    }));
  let g = s.levels[s.levels.length - 1];
  return (
    g.slice(1).forEach((n, r) =>
      e.links.push({
        key: `bts:${t.name}:${g[r].id}~${n.id}`,
        kind: `btsib`,
        from: { node: `bt:${t.name}:${g[r].id}`, side: `r` },
        to: { node: `bt:${t.name}:${n.id}`, side: `l` },
        bend: 4,
        arrow: !0,
        head: 5,
        delay: l + 100,
        groups: [],
      }),
    ),
    u &&
      (u.path.slice(1).forEach((n, r) =>
        e.links.push({
          key: `btp:${t.name}:${h}:${u.path[r]}~${n}`,
          kind: `btpath`,
          from: { node: `bt:${t.name}:${u.path[r]}`, side: `b` },
          to: { node: `bt:${t.name}:${n}`, side: `t` },
          bend: 16,
          delay: m + r * p + 80,
          groups: [],
        }),
      ),
      u.walk.forEach(([n, r]) =>
        e.links.push({
          key: `btw:${t.name}:${h}:${n}~${r}`,
          kind: `btwalk`,
          from: { node: `bt:${t.name}:${n}`, side: `r` },
          to: { node: `bt:${t.name}:${r}`, side: `l` },
          bend: 4,
          head: 6,
          delay: m + (d.get(r) - 1) * p + 80,
          groups: [],
        }),
      )),
    s
  );
}

var cl = 430;

var ll = 46;

var ul = 54;

var dl = 22;

var fl = (e) => (e ? { w: cl, h: Qc + e.nodes.length * ul + 6 } : null);

function pl(e, t, n, r, i = {}) {
  let a = i.delay || 0,
    o = t.nodes,
    s = Math.max(1, ...o.map((e) => e.ms || 0)),
    c = o.map((e, t) => t).sort((e, t) => o[t].depth - o[e].depth || t - e),
    l = t.stagger ?? 320;
  (e.nodes.push({
    key: `plan`,
    kind: `slab`,
    cls: `slab--aside slab--plan`,
    html: `<div class="as-head"><code>${Y(t.title || `EXPLAIN`)}</code>${t.total ? `<b class="pl-total${t.slowTotal ? ` is-slow` : ``}">${Y(t.total)}</b>` : ``}</div>`,
    x: n,
    y: r,
    w: cl,
    h: Qc + o.length * ul + 6,
    delay: a,
    enter: `pop`,
  }),
    o.forEach((i, u) => {
      let d = u - 1;
      for (; d >= 0 && o[d].depth >= i.depth;) d--;
      let f = d >= 0 ? (u - d) * ul - ll / 2 : 0,
        p = c.indexOf(u),
        m = i.ms != null,
        h = m ? Math.max(2, Math.round((i.ms / s) * 100)) : 0,
        g = a + 260 + (t.run ? p * l : u * 60);
      e.nodes.push({
        key: `pn:${i.id || u}`,
        kind: `pnode`,
        cls: `pnode${i.slow ? ` is-slow` : ``}${m ? ` has-run` : ``}${i.fixed ? ` is-fixed` : ``}`,
        html: `${d >= 0 ? `<i class="pn-elbow" style="height:${f}px"></i>` : ``}<div class="pn-main"><b>${Y(i.label)}</b><span>${Y(i.sub || ``)}</span></div><div class="pn-nums"><span class="pn-rows">${Y(i.rows ?? ``)}</span>${m ? `<span class="pn-ms">${Y(i.msLabel || `${i.ms.toLocaleString(`en-US`)} ms`)}</span>` : ``}</div>${m ? `<span class="pn-bar" style="width:${h}%;animation-delay:${g}ms"></span>` : ``}`,
        x: n + 12 + i.depth * dl,
        y: r + Qc + u * ul,
        w: 406 - i.depth * dl,
        h: ll,
        delay: g,
        enter: `pop`,
      });
    }));
}

var ml = 18;

var hl = 24;

var gl = 64;

var _l = 36;

var vl = 24;

var yl = (e, t) => {
  let n = (e) => {
    let [n, r] = e.split(`.`),
      i = t?.tables.find((e) => e.name === n);
    return !t || (i && i.columns.some((e) => e.name === r));
  };
  return []
    .concat(e.fk || [])
    .filter((e) => n(e.from) && n(e.to))
    .flatMap((e) => [e.from, e.to]);
};

function bl(e, t, n, r, i, a, o) {
  e.nodes.push({
    key: t,
    kind: `zone`,
    cls: `zone`,
    html: `<span class="zone-lbl">${o}</span>`,
    x: n - ml,
    y: r - ml - hl,
    w: i + 36,
    h: a + 36 + hl,
    enter: `pop`,
  });
}

var xl = 20;

function Sl(e) {
  if (e._side) return e._side;
  let t = null,
    n = null,
    r = (e, t, n) => ({ w: Math.max(e?.w || 0, t), h: Math.max(e?.h || 0, n) });
  for (let i of e.models) {
    let a = Ee(i.aside),
      o = i.tables.filter((e) => e.derived).map((t) => ie(t, e.dims.tables[t.name])),
      s = fl(i.plan),
      c = [...o, ...(a && i.aside.first ? [a] : []), ...(s ? [s] : [])];
    (c.length && (t = r(t, Math.max(...c.map((e) => e.w)), c.reduce((e, t) => e + t.h, 0) + xl * (c.length - 1))),
      a && !i.aside.first && (n = r(n, a.w, a.h)));
  }
  return (e._side = { pre: t, post: n });
}

function Cl(e) {
  if (e._db !== void 0) return e._db;
  let t = 0,
    n = e.def.btree ? ol(e.def.btree).w : 0;
  for (let r of e.models) {
    let i = (r.tableOrder || r.tables.filter((e) => !e.derived).map((e) => e.name)).map(
      (t) =>
        ie(
          r.tables.find((e) => e.name === t),
          e.dims.tables[t],
        ).w,
    );
    (n && i.push(n), (t = Math.max(t, i.reduce((e, t) => e + t, 0) + gl * Math.max(0, i.length - 1))));
  }
  return (e._db = t);
}

var wl = [`stack`, `row`];

function Tl(e, t, n = `stack`) {
  let r = n === `row`,
    { def: i, dims: a } = e,
    o = !!i.cells,
    s = { nodes: [], links: [], callouts: [], exitMap: {} },
    c = e.tones,
    l = t.tableOrder || t.tables.filter((e) => !e.derived).map((e) => e.name),
    u = l.map((e) => {
      let n = t.tables.find((t) => t.name === e);
      return { t: n, ...ie(n, a.tables[e]) };
    }),
    d = ae(a),
    f = pe(a),
    { pre: p, post: m } = Sl(e),
    h = Cl(e),
    g = i.btree ? ol(i.btree) : null,
    _ = Math.max(80, ...u.map((e) => e.h), g?.h || 0),
    v = {};
  bl(s, `zone:db`, 0, 0, h, _, T(`DATABASE`));
  let y = 0;
  (u.forEach((e, n) => {
    ((v[e.t.name] = he(s, e.t, y, 0, { keys: yl(i, t), maxRows: a.tables[e.t.name], delay: n * 60 })), (y += e.w + gl));
  }),
    i.btree && sl(s, i.btree, t.bt, y, 0, { delay: u.length * 60 }));
  let b = [p, d, m].filter(Boolean),
    x = r ? Math.max(...b.map((e) => e.w)) : b.reduce((e, t) => e + t.w, 0) + vl * (b.length - 1),
    S = r ? b.reduce((e, t) => e + t.h, 0) + vl * (b.length - 1) : Math.max(...b.map((e) => e.h)),
    C = Math.max(_, S, f.h),
    w = r ? h + 36 + _l : 0,
    E = r ? 0 : _ + 36 + hl + _l;
  bl(s, `zone:res`, w, E, x, r ? C : S, T(`QUERY RESULT`));
  let D = (e) => (r ? [w, E + (e ? e.h + vl : 0)] : [w + (e ? e.w + vl : 0), E]),
    [O, k] = [w, E],
    [ee, te] = D(p),
    [A, j] = r ? [w, te + d.h + vl] : [ee + d.w + vl, E],
    M = t.result?.tables[0] || i.tables[0],
    N = (e) => t.tables.find((t) => e.startsWith(t.name + `:`))?.rows.find((t) => t.key === e)?.groups || [],
    P = k;
  t.tables
    .filter((e) => e.derived)
    .forEach((e, t) => {
      ((v[e.name] = he(s, e, O, P, { maxRows: a.tables[e.name], delay: 200 + t * 120 })),
        (P += ie(e, a.tables[e.name]).h + xl));
    });
  let ne = t.aside?.first ? [O, P] : [A, j];
  t.plan && pl(s, t.plan, O, t.aside?.first ? P + Ee(t.aside).h + xl : P, { delay: 120 });
  let re = (e) => t.result?.rows.find((t) => t.key === e)?.ownCols?.[0]?.table || t.result?.columns[0]?.table || M;
  (ve(s, t.result, a, ee, te, {
    tones: c,
    cells: o,
    copy: i.copy || t.show.copy,
    geo: v,
    stale: t.stale,
    prevMerged: t.prevMerged,
    phase: t.timing.result,
    slotRect: t.aside?.kind === `slots` && !t.aside.buckets ? De(t.aside, ...ne) : null,
    fromTiles: t.prevGrid && !t.result?.grid,
    buckets: !!t.aside?.buckets,
  }),
    t.aside && Oe(s, t.aside, ...ne, { geo: v, groupsOf: N, delay: t.timing.result ?? 0 }));
  let F = r ? w + x + 36 + _l : Math.max(h, x) + 36 + _l;
  bl(s, `zone:ui`, F, 0, f.w, r ? C : Math.max(f.h, E + S), T(`APP`));
  let oe = t.result?.rows[0]?.key;
  if (
    (je(s, t.ui, a, F, 0, {
      layout: i.uiLayout,
      phase: t.timing.ui,
      stale: t.stale,
      rowNode: (e) => (o ? `rowbg:${e}` : `seg:${e}:${re(e)}`),
      cellNode: (e) => (oe ? (o ? `cell:${oe}:=.${e}` : `seg:${oe}:=`) : null),
    }),
    r && (s.nodes.find((e) => e.key === `zone:db`).h = C + 36 + hl),
    t.packet)
  ) {
    let e = ke(t.packet),
      n = { x: Math.max(0, h - e), y: -88, w: e, h: 30 },
      r = { x: F, y: -88, w: e, h: 30 },
      [i, a] = t.packet.at === `app` ? [r, n] : [n, r];
    s.nodes.push(Ae(t.packet, i.x, i.y, a));
  }
  return (Dl(s, i, t, r, o, M, l), kl(s, t, o), s);
}

function El(e, t = `stack`) {
  let n = { x0: 1 / 0, y0: 1 / 0, x1: -1 / 0, y1: -1 / 0 };
  for (let r of e.models)
    for (let i of Tl(e, r, t).nodes)
      ((n.x0 = Math.min(n.x0, i.x)),
        (n.y0 = Math.min(n.y0, i.y)),
        (n.x1 = Math.max(n.x1, i.x + i.w)),
        (n.y1 = Math.max(n.y1, i.y + i.h)));
  return n;
}

function Dl(e, t, n, r, i, a, o) {
  let s = n.result ? [...new Set(n.result.columns.map((e) => e.table))] : [],
    c = (e, t) => (i ? `rowbg:${e}` : `seg:${e}:${t}`);
  for (let t of n.links)
    if (t.raw) {
      let n = e.nodes.find((e) => e.key === t.from),
        r = e.nodes.find((e) => e.key === t.to),
        i = [`r`, `l`];
      (n &&
        r &&
        (Math.min(n.x + n.w, r.x + r.w) - Math.max(n.x, r.x) > 40 ? (i = [`l`, `l`]) : n.x > r.x && (i = [`l`, `r`])),
        e.links.push({
          key: t.key,
          kind: t.kind,
          from: { node: t.from, side: t.fromSide || i[0] },
          to: { node: t.to, side: t.toSide || i[1] },
          bend: t.bend ?? 34,
          delay: t.delay ?? 300,
          arrow: t.arrow ?? !0,
          dashed: !!t.dashed,
          cls: t.cls || ``,
          groups: t.groups,
        }));
    } else if (t.kind === `match` || t.kind === `fk` || t.kind === `probe`) {
      let n = t.from.split(`:`)[0],
        r = t.to.split(`:`)[0],
        i = e.nodes.find((e) => e.key === `tbl:${n}`),
        a = e.nodes.find((e) => e.key === `tbl:${r}`),
        s = i && a && i !== a && Math.min(i.x + i.w, a.x + a.w) - Math.max(i.x, a.x) > 40,
        c = i && a ? i.x + i.w / 2 < a.x + a.w / 2 : o.indexOf(n) < o.indexOf(r),
        l = n === r,
        u = l ? `r` : s ? `l` : null;
      e.links.push({
        key: t.key,
        kind: t.kind,
        from: { node: `row:${t.from}`, side: u || (c ? `r` : `l`) },
        to: { node: `row:${t.to}`, side: u || (c ? `l` : `r`) },
        bend: l ? 46 : u ? 60 : 34,
        delay: t.kind === `probe` ? 250 : 300,
        arrow: t.kind !== `match`,
        cls: t.cls || ``,
        groups: t.groups,
      });
    } else
      t.kind === `feed` &&
        s.length &&
        e.links.push({
          key: t.key,
          kind: `feed`,
          from: { node: c(t.from, s[s.length - 1]), side: `r` },
          to: { node: `ui:${t.to}`, side: `l` },
          bend: 70,
          delay: 1500,
          dashed: !0,
          head: 6,
          groups: t.groups,
        });
  if (
    (n.show.links?.includes(`wire`) &&
      e.links.push({
        key: `wire`,
        kind: `wire`,
        from: { node: `ui`, side: `t` },
        to: { node: `tbl:${t.tables[0]}`, side: `t` },
        bend: 70,
        dashed: !0,
        arrow: !1,
        delay: 0,
      }),
    n.result && n.result.visible)
  )
    for (let t of n.result.rows) {
      let n = t.ownCols ? [...new Set(t.ownCols.map((e) => e.table))] : s;
      for (let o of i ? [a] : n) {
        let n = t.parts[o];
        n &&
          e.links.push({
            key: `tr:${t.key}:${o}`,
            kind: `trace`,
            cls: `lk--hover`,
            from: { node: `row:${o}:${n.id}`, side: r ? `r` : `b` },
            to: { node: c(t.key, o), side: r ? `l` : `t` },
            bend: 60,
            arrow: !1,
            draw: !1,
            dashed: !0,
            groups: [t.key],
          });
      }
    }
}

var Ol = [
  `ui`,
  `cut:`,
  `ui:`,
  `cell:`,
  `hcell:`,
  `rowbg:`,
  `tok:`,
  `slot:`,
  `lane:`,
  `packet`,
  `aside`,
  `band`,
  `pband:`,
  `wframe`,
  `uidot:`,
  `pn:`,
  `plan`,
  `bt:`,
  `cursor:`,
  `sq:`,
  `ghost:`,
];

function kl(e, t, n) {
  let r = t.result ? t.result.columns[0]?.table : null;
  t.callouts.forEach((i, a) => {
    let o = `row:${i.at}`;
    (i.at.startsWith(`table:`)
      ? (o = `tbl:${i.at.slice(6)}`)
      : i.at === `result`
        ? (o = `res`)
        : Ol.some((e) => i.at === e || (e.endsWith(`:`) && i.at.startsWith(e)))
          ? (o = i.at)
          : i.at.startsWith(`res:`) && (o = n ? `rowbg:${i.at.slice(4)}` : `seg:${i.at.slice(4)}:${i.seg || r}`),
      e.callouts.push({
        key: `co:${t.index}:${a}`,
        node: o,
        side: i.side || `t`,
        dx: i.dx ?? 0,
        dy: i.dy ?? -38,
        html: i.text,
        tone: i.tone || `ink`,
        kind: `pill`,
        delay: i.delay ?? 700,
      }));
  });
}

var X = {
  get(e, t) {
    try {
      let n = localStorage.getItem(`vsql:` + e);
      return n == null ? t : JSON.parse(n);
    } catch {
      return t;
    }
  },
  set(e, t) {
    try {
      localStorage.setItem(`vsql:` + e, JSON.stringify(t));
    } catch {}
  },
};

var Z = {
  lesson: null,
  built: null,
  step: 0,
  bounds: null,
  arr: `stack`,
  boundsBy: {},
  drawer: X.get(`drawer`, !1),
  done: new Set(X.get(`done`, [])),
  openChap: null,
};

var Al = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

var jl = 720;

var Ml = new URLSearchParams(location.search).has(`follow`);

Z.followPref = X.get(`follow`, !0);

function Nl(e) {
  ((document.documentElement.dataset.theme = e),
    document.querySelector(`meta[name="theme-color"]`)?.setAttribute(`content`, e === `dark` ? `#141311` : `#f3f0e9`));
}

function Rl() {
  Ll.classList.remove(`is-compact`, `is-tight`);
  let e = () => [...Ll.children].filter((e) => e.getClientRects().length),
    t = () => {
      let t = e(),
        n = parseFloat(getComputedStyle(Ll).columnGap) || 0;
      return t.reduce((e, t) => e + t.offsetWidth, 0) + n * Math.max(0, t.length - 1) <= Ll.clientWidth;
    };
  e().length && !t() && (Ll.classList.add(`is-compact`), t() || Ll.classList.add(`is-tight`));
}

function Wl() {
  (Q(`canvas`).classList.toggle(`drawer-open`, Z.drawer),
    Q(`course-pill`).setAttribute(`aria-expanded`, String(Z.drawer)));
}

function Gl(e) {
  Z.drawer !== e &&
    ((Z.drawer = e),
    X.set(`drawer`, e),
    Wl(),
    e
      ? Q(`chapters`).querySelector(`a.on`)?.scrollIntoView({ block: `nearest` })
      : (Z.drawerClosedAt = performance.now()));
}

function Kl() {
  let e = Ul - (performance.now() - (Z.drawerClosedAt ?? -1 / 0));
  if (e <= 0) return null;
  let t = Q(`drawer`);
  return {
    rect: [t.offsetLeft - 6, t.offsetTop - 6, t.offsetLeft + t.offsetWidth + 14, t.offsetTop + t.offsetHeight + 14],
    ms: e,
  };
}

function ql() {
  let e = Z.lesson;
  ((Q(`cp-num`).textContent = e.chapter.n),
    (Q(`cp-ch`).textContent = e.chapter.title),
    (Q(`cp-lesson`).textContent = e.title));
}

function Jl() {
  return !!Z.lesson && Z.lesson.follow !== !1 && (Ml || Q(`canvas`).clientWidth < jl);
}

function Xl() {
  let e = Q(`follow`);
  ((e.hidden = !Jl()),
    e.classList.toggle(`on`, Yl()),
    (e.title = Yl()
      ? T(`Camera follows the changes (tap to show everything)`)
      : T(`Show everything (tap to follow the changes)`)));
}

function Zl(e) {
  let t = Tl(Z.built, e, Z.arr);
  return ((t.bounds = Z.bounds), t);
}

function Ql() {
  let e = Q(`canvas`),
    t = e.clientWidth - 56,
    n = e.clientHeight - 106,
    r = null;
  for (let e of wl) {
    let i = (Z.boundsBy[e] ||= El(Z.built, e)),
      a = Math.min(t / (i.x1 - i.x0), n / (i.y1 - i.y0));
    (!r || a > r.s * 1.05) && (r = { arr: e, s: a, b: i });
  }
  return r;
}

function $l({ instant: e = !1 } = {}) {
  if (!Z.built) return;
  let t = Ql(),
    n = t.arr !== Z.arr;
  if (((Z.arr = t.arr), (Z.bounds = t.b), !n)) return;
  let r = Zl(Z.built.models[Z.step]);
  (r.nodes.forEach((e, t) => (e.delay = Math.min(t * 5, 160))),
    r.links.forEach((e) => (e.delay = 0)),
    r.callouts.forEach((e) => (e.delay = 650)),
    $.render(r, { duration: e ? 0 : 700, instant: e, follow: Yl() ? `hold` : null }));
}

function eu(e, t = 0, { instant: n = !1 } = {}) {
  let r = Fl.find((t) => t.id === e) || Fl[0],
    i = Z.lesson?.id !== r.id;
  if (i) {
    ((Z.lesson = r), (Z.built = j(Tc(r))), (Z.boundsBy = {}));
    let e = Ql();
    ((Z.arr = e.arr),
      (Z.bounds = e.b),
      (Z.openChap = r.chapter.n),
      ($.user = { zoom: 1, px: 0, py: 0 }),
      (document.title = `${r.title} · Well-Structured Queries`));
    let t = Z.built.tones;
    (Bl.setLesson(Z.built.models, ou()?.title),
      Vl.setLesson({ maxRows: Z.built.dims.resultRows, cut: Z.built.dims.cut, tones: t }),
      Hl.setLesson({ tones: t }),
      zl.setSteps(Z.built.models.map((e) => e.title)),
      ql(),
      su(),
      lu(),
      Xl());
  }
  tu(t, { instant: n, force: i });
}

function tu(e, { instant: t = !1, force: n = !1, duration: r } = {}) {
  let { built: i } = Z;
  if (((e = Math.max(0, Math.min(i.models.length - 1, e))), e === Z.step && !n && !t)) return;
  let a = n ? 0 : Math.sign(e - Z.step);
  Z.step = e;
  let o = i.models[e];
  ($.render(Zl(o), { instant: t, duration: r, hold: Kl(), follow: Yl() ? (n ? `jump` : `tour`) : null }),
    Bl.show(o, a),
    Vl.show(o),
    Hl.show(o),
    zl.setCurrent(e, { smooth: !n }),
    e === i.models.length - 1 &&
      !Z.done.has(Z.lesson.id) &&
      (Z.done.add(Z.lesson.id), X.set(`done`, [...Z.done]), su()));
  let s = mu(Z.lesson.id, e);
  (location.hash !== s && history.replaceState(null, ``, s), nu(Z.lesson.id, e));
}

function nu(e, t) {
  let n = X.get(`recent`, []).filter((t) => t.id !== e);
  X.set(`recent`, [{ id: e, step: t }, ...n].slice(0, 8));
}

function ru() {
  let e = Z.step,
    t = Yl() ? `tour` : null;
  e === 0
    ? ($.render({ nodes: [], links: [], callouts: [] }, { instant: !0, follow: t && `hold` }),
      $.render(Zl(Z.built.models[0]), { follow: t }))
    : ($.render(Zl(Z.built.models[e - 1]), { instant: !0, follow: t && `hold` }),
      requestAnimationFrame(() => $.render(Zl(Z.built.models[e]), { follow: t })));
}

function au(e) {
  if ((clearTimeout(iu), (iu = null), e)) {
    Z.step >= Z.built.models.length - 1 && tu(0);
    let e = () => {
      let t = Math.max(3200, ($.tourUntil || 0) - performance.now() + 600);
      iu = setTimeout(() => {
        if (Z.step >= Z.built.models.length - 1) return au(!1);
        (tu(Z.step + 1), e());
      }, t);
    };
    e();
  }
  ((Q(`play`).innerHTML = n(e ? `pause` : `play`)), Q(`play`).classList.toggle(`on`, !!e));
}

function ou() {
  return Fl[Fl.findIndex((e) => e.id === Z.lesson.id) + 1] || null;
}

function su() {
  let e = Pl.map((e) => {
    let t = e.lessons.map((e) => ({ title: e.lesson?.title || e.title, id: e.lesson?.id, ready: !!e.lesson })),
      r = Z.openChap === e.n,
      i = t.filter((e) => e.id && Z.done.has(e.id)).length,
      a = Z.lesson?.chapter.n === e.n;
    return `
      <div class="chap${r ? ` open` : ``}${a ? ` active` : ``}" data-n="${e.n}">
        <button class="chap-btn" data-chap="${e.n}" type="button" aria-expanded="${r}">${n(`chev-right`, `chev`)}${n(`folder`, `fold fold-shut`)}${n(`folder-open`, `fold fold-open`)}<span>${e.n}. ${e.title}</span><small>${i}/${t.length}</small></button>
        <div class="chap-body"><div class="chap-inner"><ul>${t.map((e) => `<li>${e.ready ? `<a href="${mu(e.id, 0)}" class="${Z.lesson?.id === e.id ? `on` : ``}">${n(Z.done.has(e.id) ? `check` : `file`, `li-ico`)}<span>${e.title}</span></a>` : `<span class="soon">${n(`lock`, `li-ico`)}<span>${e.title}</span><em>${T(`soon`)}</em></span>`}</li>`).join(``)}</ul></div></div>
      </div>`;
  }).join(``);
  ((Q(`chapters`).innerHTML = e),
    (Q(`prog-bar`).style.width = `${(Z.done.size / _c) * 100}%`),
    (Q(`prog-txt`).textContent = `${Z.done.size} / ${_c}`));
}

function cu(e) {
  Z.openChap = Z.openChap === e ? null : e;
  for (let e of Q(`chapters`).querySelectorAll(`.chap`)) {
    let t = e.dataset.n === Z.openChap;
    (e.classList.toggle(`open`, t), e.querySelector(`.chap-btn`).setAttribute(`aria-expanded`, String(t)));
  }
}

function lu() {
  let e = Z.lesson;
  Q(`legend`).innerHTML =
    e.tables.map((t) => `<span class="lg"><i class="sw tone-bg-${e.schema[t].tone}"></i>${t}</span>`).join(``) +
    `<span class="lg"><i class="sw raised"></i>${T(`picked by query`)}</span>`;
}

function pu() {
  let e = document.documentElement.dataset.theme === `dark`;
  Q(`theme`).innerHTML = n(e ? `sun` : `moon`);
}

function hu(e = location) {
  let t = e.hash.match(/^#\/([\w-]+)(?:\/(\d+))?/);
  return { id: t?.[1] || null, step: t?.[2] ? Math.max(0, t[2] - 1) : 0 };
}

function gu(e, t = 0) {
  let n = mu(e, t);
  (location.hash !== n &&
    (e === Z.lesson?.id ? history.replaceState(null, ``, n) : history.pushState(null, ``, n)),
    _u());
}

function _u() {
  let { id: e, step: t } = hu(),
    n = Fl.find((t) => t.id === e) || Fl[0];
  (iu && n.id !== Z.lesson?.id && au(!1), eu(n.id, t));
}

let Pl, Fl, Il, Q, Ll, zl, Bl, Vl, Hl, $, Ul, Yl, iu, uu, du, fu, mu, vu;

// The module's top-level await, as an async start-up: its names are declared above so every script can see them.
(async () => {
  (Nl(X.get(`theme`, `light`) === `dark` ? `dark` : `light`), await C(X.get(`lang`, null)));
  ({ COURSE: Pl, LESSONS: Fl } = A(gc));
  Il = `<svg viewBox="0 0 32 32" width="34" height="34" aria-hidden="true"><rect width="32" height="32" rx="9" fill="var(--logo-bg)"/><g fill="none" stroke-width="2" stroke-linejoin="round"><path d="M16 6.5 25.5 11 16 15.5 6.5 11z" stroke="var(--logo-fg)"/><path d="M6.5 16 16 20.5 25.5 16" stroke="var(--accent)"/><path d="M6.5 21 16 25.5 25.5 21" stroke="var(--logo-fg)"/></g></svg>`;
  document.getElementById(`app`).innerHTML = `
<div class="app">
  <header class="top">
    <a class="brand" href="#/">${Il}<span class="brand-name">Well-Structured <span class="brand-chip">Queries</span></span></a>
    <nav class="tabs">
      <a class="tab on" href="#/">${n(`book`)}<span class="tab-label">${T(`Learn`)}</span></a>
      <button class="tab" type="button" data-soon="practice">${n(`code`)}<span class="tab-label">${T(`Practice`)}</span></button>
      <button class="tab" type="button" data-soon="cheatsheets">${n(`file-text`)}<span class="tab-label">${T(`Cheatsheets`)}</span></button>
      <button class="tab" type="button" data-soon="challenges">${n(`trophy`)}<span class="tab-label">${T(`Challenges`)}</span></button>
      <button class="tab" type="button" data-soon="progress">${n(`chart`)}<span class="tab-label">${T(`Progress`)}</span></button>
    </nav>
    <div class="top-right">
      <button class="search" id="search" type="button" aria-haspopup="dialog" title="${T(`Search lessons ({key} K or /)`, { key: Al ? `⌘` : `Ctrl` })}">${n(`search`)}<span>${T(`Search lessons, clauses…`)}</span><kbd>${Al ? `⌘ K` : `Ctrl K`}</kbd></button>
      <button class="pill-btn" id="lang" type="button" title="${T(`Language`)}">${n(`globe`)}<span id="lang-code">${y.toUpperCase()}</span>${n(`chev-down`, `lang-chev`)}</button>
      <button class="icon-btn" id="theme" type="button" aria-label="${T(`Toggle theme`)}"></button>
      <a class="credit" href="https://x.com/DilumSanjaya" target="_blank" rel="noreferrer"><span class="credit-x">𝕏</span><span><small>${T(`designed by`)}</small><b>@DilumSanjaya</b></span></a>
    </div>
  </header>

  <main class="center">
    <div class="canvas" id="canvas">
      <div class="viewport" id="viewport"></div>
      <div class="hud">
        <div class="hud-tr" id="legend"></div>
        <div class="hud-br">
          <button type="button" data-z="play" id="play" title="${T(`Autoplay steps (P)`)}">${n(`play`)}</button>
          <button type="button" data-z="replay" title="${T(`Replay this step (R)`)}">${n(`reset`)}</button>
          <button type="button" data-z="follow" id="follow" title="${T(`Camera follows the changes`)}" hidden>${n(`focus`)}</button>
          <span class="hud-sep"></span>
          <button type="button" data-z="out" title="${T(`Zoom out`)}">${n(`minus`)}</button>
          <button type="button" data-z="fit" title="${T(`Reset view (F)`)}">${n(`scan`)}</button>
          <button type="button" data-z="in" title="${T(`Zoom in`)}">${n(`plus`)}</button>
        </div>
        <div class="hud-bl"><span>${T(`drag to pan · scroll to zoom · double-click to fit`)}</span></div>
      </div>
      <button class="course-pill" id="course-pill" type="button" title="${T(`Show course ( [ )`)}" aria-controls="drawer" aria-expanded="false">
        <span class="cp-ico">${n(`panel-open`)}</span><span class="cp-num" id="cp-num"></span><span class="cp-ch" id="cp-ch"></span><span class="cp-sep">${n(`chev-right`)}</span><span class="cp-lesson" id="cp-lesson"></span>
      </button>
      <aside class="drawer" id="drawer" aria-label="${T(`Course`)}">
        <div class="drawer-head">${n(`folder`)}<b>${T(`Course`)}</b><span>${E(_c, `{n} lesson`, `{n} lessons`)}</span><button class="icon-btn" id="drawer-close" type="button" title="${T(`Hide course ( [ or Esc )`)}" aria-label="${T(`Hide course`)}">${n(`panel-close`)}</button></div>
        <div class="chapters" id="chapters"></div>
        <div class="progress-card"><b>${T(`Progress`)}</b><div class="bar"><i id="prog-bar"></i></div><span id="prog-txt"></span></div>
      </aside>
    </div>
    <div class="steps-bar" id="steps-bar"></div>
  </main>

  <aside class="right">
    <section class="card step-card" id="step-card"></section>
    <section class="card result-card" id="result-card"></section>
    <section class="card sql-card" id="sql-card"></section>
  </aside>
</div>`;
  Q = (e) => document.getElementById(e);
  Ll = document.querySelector(`.tabs`);
  for (let e of Ll.querySelectorAll(`[data-soon]`)) e.title = e.textContent.trim();
  (new ResizeObserver(Rl).observe(document.querySelector(`.top`)), document.fonts?.ready.then(Rl));
  zl = Ke(Q(`steps-bar`));
  Bl = Re(Q(`step-card`));
  Vl = Ve(Q(`result-card`), { onHoverRow: (e) => $.hoverGroups(e ? [e] : []) });
  Hl = Ge(Q(`sql-card`));
  $ = new Kc(Q(`viewport`), {
    onHover: (e) => Vl.mark(e),
    overlays: () => {
      let e = Q(`course-pill`);
      return [[e.offsetLeft, e.offsetTop, e.offsetLeft + e.offsetWidth + 8, e.offsetTop + e.offsetHeight + 8]];
    },
  });
  Ul = 300;
  Yl = () => Jl() && Z.followPref;
  iu = null;
  uu = et({
    course: Pl,
    lessons: Fl,
    getRecent: () => X.get(`recent`, []),
    getCurrent: () => (Z.lesson ? { id: Z.lesson.id, step: Z.step } : null),
    isDone: (e) => Z.done.has(e),
    onOpen: (e, t) => {
      (au(!1), gu(e, t));
    },
  });
  du = nt();
  fu = {
    practice: { title: T(`Practice is coming soon`), text: T(`Hands-on exercises for every lesson are on the way.`) },
    cheatsheets: {
      title: T(`Cheatsheets are coming soon`),
      text: T(`One-page summaries of each chapter are on the way.`),
    },
    challenges: { title: T(`Challenges are coming soon`), text: T(`Harder problems to test yourself are on the way.`) },
    progress: {
      title: T(`Progress is coming soon`),
      text: () =>
        T(`For now, the course list shows what you’ve finished: {done} of {total} lessons.`, {
          done: Z.done.size,
          total: _c,
        }),
    },
  };
  (at(Q(`lang`), {
    current: () => y,
    onPick: (e) => {
      e.lang !== y &&
        (S(e.lang)
          ? (X.set(`lang`, e.lang), location.reload())
          : du.show({
              icon: `globe`,
              title: T(`{language} is coming soon`, { language: it(e) }),
              text: T(`The course is in English for now.`),
            }));
    },
  }),
    document.addEventListener(`click`, (e) => {
      let t = e.target.closest(`a[href^="#/"]`);
      if (t && !t.target && e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
        (e.preventDefault(), t.closest(`#chapters`) && Gl(!1));
        let { id: n, step: r } = hu(new URL(t.href));
        return gu(n || Fl[0].id, r);
      }
      let n = e.target.closest(
        `[data-step],[data-nav],[data-z],[data-chap],[data-soon],#theme,#course-pill,#drawer-close,#search`,
      );
      if (n) {
        if (n.dataset.soon) {
          let e = fu[n.dataset.soon];
          return du.show({ ...e, text: typeof e.text == `function` ? e.text() : e.text });
        }
        if (n.id === `search`) return uu.open();
        if (n.id === `course-pill`) return Gl(!0);
        if (n.id === `drawer-close`) return Gl(!1);
        if (((n.dataset.step || n.dataset.nav) && au(!1), n.dataset.step)) tu(+n.dataset.step);
        else if (n.dataset.nav === `back`) tu(Z.step - 1);
        else if (n.dataset.nav === `next`) Z.step < Z.built.models.length - 1 ? tu(Z.step + 1) : ou() && gu(ou().id, 0);
        else if (n.dataset.z === `in`) $.zoomBy(1.2);
        else if (n.dataset.z === `out`) $.zoomBy(1 / 1.2);
        else if (n.dataset.z === `fit`) $.resetView();
        else if (n.dataset.z === `replay`) ru();
        else if (n.dataset.z === `play`) au(!iu);
        else if (n.dataset.z === `follow`)
          ((Z.followPref = !Z.followPref), X.set(`follow`, Z.followPref), Xl(), Yl() ? ru() : $.resetView());
        else if (n.dataset.chap) cu(n.dataset.chap);
        else if (n.id === `theme`) {
          let e = document.documentElement.dataset.theme === `dark` ? `light` : `dark`;
          (Nl(e), X.set(`theme`, e), pu());
        }
      }
    }),
    document.addEventListener(`keydown`, (e) => {
      (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === `k`
        ? (e.preventDefault(), uu.toggle())
        : uu.isOpen()
          ? e.key === `Escape` && uu.close()
          : e.key === `Escape`
            ? Z.drawer && Gl(!1)
            : e.target.closest?.(`input, textarea`) ||
              (e.key === `/`
                ? (e.preventDefault(), uu.open())
                : e.key === `[`
                  ? Gl(!Z.drawer)
                  : e.key === `ArrowRight`
                    ? tu(Z.step + 1)
                    : e.key === `ArrowLeft`
                      ? tu(Z.step - 1)
                      : e.key.toLowerCase() === `f`
                        ? $.resetView()
                        : e.key.toLowerCase() === `r`
                          ? ru()
                          : e.key.toLowerCase() === `p` && au(!iu));
    }));
  mu = (e, t = 0) => `#/${e}/${t + 1}`;
  (window.addEventListener(`popstate`, _u), window.addEventListener(`hashchange`, _u));
  vu = 0;
  (window.addEventListener(`resize`, () => {
    (cancelAnimationFrame(vu),
      (vu = requestAnimationFrame(() => {
        let e = Yl();
        (Xl(), $l({ instant: !0 }), Yl() !== e && (Yl() ? ru() : $.resetView()));
      })));
  }),
    pu(),
    Wl(),
    _u());
})();
