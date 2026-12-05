// Saved lesson progress (localStorage) and the shared motion helpers: easing, reduced motion, swipe.
// Ported from the reference's build; see AGENTS.md for how the files fit together.
"use strict";

function Ym() {
  try {
    const e = JSON.parse(localStorage.getItem(Tu));
    return e && typeof e == "object" ? e : {};
  } catch {
    return {};
  }
}

const Gr = Ym();

function jm() {
  try {
    localStorage.setItem(Tu, JSON.stringify(Gr));
  } catch {}
}

function zm(e, t) {
  const s = (Gr[e.id] ??= { seen: [], done: !1 });
  let n = !1;
  return (
    t.started && !t.done && !s.seen.includes(t.activeStep) && (s.seen.push(t.activeStep), (n = !0)),
    t.done && !s.done && ((s.done = !0), (s.seen = e.steps.map((o, a) => a)), (n = !0)),
    n && jm(),
    n
  );
}

function Qm(e) {
  const t = Gr[e.id];
  return t ? (t.done ? 1 : Math.min(t.seen.length, e.steps.length - 1) / e.steps.length) : 0;
}

function Or(e) {
  const t = Gr[e.id];
  return t?.done ? "done" : t?.seen.length ? "progress" : "new";
}

const Ws = "cubic-bezier(0.16, 1, 0.3, 1)",
  Xm = "cubic-bezier(0.5, 0, 0.75, 0)",
  Zm = window.matchMedia("(prefers-reduced-motion: reduce)"),
  Ne = () => Zm.matches,
  ln = new WeakMap();

function bu(e, t, { axis: s = "x", dir: n = 1, distance: o = 24, out: a = 160, inn: r = 300 } = {}) {
  if (Ne()) return t();
  const i = (T) => (s === "x" ? `translateX(${T}px)` : `translateY(${T}px)`),
    c = ln.get(e);
  if (c?.phase === "out") {
    ((c.update = t), (c.dir = n));
    return;
  }
  const d = getComputedStyle(e),
    p = { transform: d.transform, opacity: Number(d.opacity) };
  if (c?.phase === "in" && p.opacity < 0.5) {
    (c.entering.cancel(),
      t(),
      (c.entering = e.animate([p, { transform: "none", opacity: 1 }], { duration: r * (1 - p.opacity), easing: Ws })),
      (c.entering.onfinish = () => ln.get(e) === c && ln.delete(e)));
    return;
  }
  c?.entering.cancel();
  const u = { phase: "out", update: t, dir: n };
  ln.set(e, u);
  const y = e.animate([p, { transform: i(-o * n), opacity: 0 }], {
    duration: a * p.opacity,
    easing: c ? "linear" : Xm,
    fill: "forwards",
  });
  y.onfinish = () => {
    ln.get(e) === u &&
      (u.update(),
      (u.phase = "in"),
      (u.entering = e.animate(
        [
          { transform: i(o * u.dir), opacity: 0 },
          { transform: "none", opacity: 1 },
        ],
        { duration: r, easing: Ws },
      )),
      y.cancel(),
      (u.entering.onfinish = () => ln.get(e) === u && ln.delete(e)));
  };
}

const Jm = () => (document.documentElement.dir === "rtl" ? -1 : 1),
  co = (e, t, s = 1, n = 24) => bu(e, t, { axis: "x", dir: s * Jm(), distance: n });

function Vt(e, t, s = 1, n) {
  if (e.dataset.text === t) return;
  const o = e.dataset.text === void 0;
  e.dataset.text = t;
  const a = () => {
    ((e.textContent = t), n?.(e));
  };
  if (o) return a();
  bu(e, a, { axis: "y", dir: s, distance: 10, out: 120, inn: 240 });
}

function po(e, t, { room: s = e.scrollHeight - e.clientHeight, least: n = 0 } = {}) {
  const o = e.scrollTop,
    a = Math.max(0, Math.min(t, s)) - o;
  if (Math.abs(a) < 1) return;
  if (Ne()) return (e.scrollTop = o + a);
  const r = Math.max(n, Math.min(650, 280 + Math.abs(a) * 0.8)),
    i = (e._glide = {});
  if (!e._glideWatched) {
    e._glideWatched = !0;
    const p = () => e._glide && (e._glide.stopped = !0);
    (e.addEventListener("wheel", p, { passive: !0 }), e.addEventListener("touchstart", p, { passive: !0 }));
  }
  let c;
  const d = (p) => {
    if (i.stopped || e._glide !== i) return;
    c ??= p;
    const u = Math.min(1, (p - c) / r);
    ((e.scrollTop = o + a * (u < 0.5 ? 4 * u ** 3 : 1 - (2 - 2 * u) ** 3 / 2)), u < 1 && requestAnimationFrame(d));
  };
  requestAnimationFrame(d);
}
