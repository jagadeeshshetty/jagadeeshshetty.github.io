// Start-up: builds the page, wires layout, keyboard and view switches, then opens the first lesson.
// Ported from the reference's build; see AGENTS.md for how the files fit together.
"use strict";

function oc() {
  const e = at.clientWidth,
    t = zS.find((a) => e >= a.min),
    s = t.name !== ip;
  ((ip = t.name), s && at.classList.add("is-relaid"));
  const n = t.name === "wide" ? e / t.canvas : Math.min(1, e / t.canvas),
    o = !["wide", "medium"].includes(t.name);
  ((at.dataset.layout = t.name),
    at.classList.toggle("is-stacked", o),
    at.classList.toggle("is-single", t.name === "narrow" || t.name === "phone"),
    o ? (gn.inert = !kn()) : Ys(!1),
    (ze.style.zoom = n),
    (ze.style.width = `${e / n}px`),
    (ze.style.height = o ? "" : `${window.innerHeight / n}px`),
    (ze.style.minHeight = o ? `${window.innerHeight / n}px` : ""),
    Vr(ge),
    Yr(ge),
    ac?.(),
    s && (at.offsetWidth, at.classList.remove("is-relaid")));
}

function Ys(e) {
  const t = at.classList.contains("is-stacked");
  (ze.classList.toggle("is-drawer-open", e),
    at.classList.toggle("is-locked", e),
    Tl.setAttribute("aria-expanded", e),
    (gn.inert = t && !e),
    e
      ? gn.querySelector(".drawer-close").focus({ preventScroll: !0 })
      : t && gn.contains(document.activeElement) && Tl.focus({ preventScroll: !0 }));
}

function l0(e, t = vt) {
  (vy(Xe, e, t),
    jy(zr, e, t),
    PS(
      rc,
      e,
      t,
      Ts.findIndex((n) => n.id === t.id),
    ),
    LS(os, e, t),
    Xu(Pn, e));
  const s = kt.index();
  (s !== null && !r0().includes(s) && kt.close(), Vw(Qr, e, t));
}

function cc(e) {
  if (vt?.id === e) return Te.reset();
  (kt.close(), Te?.dispose(), (vt = Gs[e]));
  const t = vt;
  ((Te = jS(
    t,
    lc,
    (s) => {
      ((bt = s), zm(t, s) && (Ql(Xe, Gs), Yy(zr, Gs)), l0(s, t));
    },
    { mode: a0.view() },
  )),
    Te.reset());
}

function lp() {
  (oy(ge),
    my(Xe),
    Vr(Xe),
    Yr(ge),
    Ql(Xe, Gs),
    vt && (kS(rc), IS(os, vt), Pa(Pn), lc.retext(), Uu(Qr), kt.isOpen() && kt.open(vt, kt.index()), bt && l0(bt)));
}

function dc(e, t = !0) {
  if ((wn.setSpeed(e), RS(os, e), Zu(Pn, e), t))
    try {
      localStorage.setItem(c0, e);
    } catch {}
}

function p0(e, t = !0) {
  if (t && !Ne() && !vo()) return e();
  (ze.classList.add("is-instant"), e(), QS.offsetWidth, ze.classList.remove("is-instant"));
}

function f0(e, { save: t = !0, animate: s = !0 } = {}) {
  e !== !ze.classList.contains("is-list-hidden") &&
    (p0(() => {
      (ze.classList.toggle("is-list-hidden", !e),
        bl.setAttribute("aria-expanded", e),
        zl(bl, e ? "Hide the protocol list (L)" : "Show the protocol list (L)"),
        vo() || (gn.inert = !e));
    }, s),
    t && d0(u0, e));
}

function w0(e, { save: t = !0, animate: s = !0 } = {}) {
  e !== ze.classList.contains("is-focus") &&
    (p0(() => {
      (ze.classList.toggle("is-focus", e),
        vl.setAttribute("aria-pressed", e),
        zl(vl, e ? "Show all panels (D)" : "Diagram only (D)"),
        ac(),
        e && Pa(Pn));
    }, s),
    t && d0(y0, e));
}

function S0() {
  document.fullscreenEnabled &&
    (document.fullscreenElement ? document.exitFullscreen() : at.requestFullscreen().catch(() => {}));
}

function b0(e, t = null) {
  ((vt?.id !== e || t === null) && cc(e), t !== null && Te.jump(t), kn() && Ys(!1));
}

function JS(e, t = null) {
  (Wy(zr, e), b0(e, t));
}

function dp(e) {
  const t = Ts.filter((n) => Gs[n.id]).map((n) => n.id),
    s = t.indexOf(vt?.id);
  b0(t[(s + e + t.length) % t.length]);
}

function e2() {
  if (!bt?.started) return Te.jump(0);
  bt.activeStep < vt.steps.length - 1 && Te.jump(bt.activeStep + 1);
}

function k0() {
  if (bt?.started) {
    if (bt.done) return Te.jump(vt.steps.length - 1);
    bt.activeStep > 0 ? Te.jump(bt.activeStep - 1) : Te.reset();
  }
}

let ge,
  zS,
  at,
  ze,
  ip,
  ac,
  Tl,
  gn,
  kn,
  Xe,
  zr,
  rc,
  os,
  ic,
  Qr,
  vt,
  Te,
  bt,
  a0,
  r0,
  kt,
  i0,
  lc,
  Pn,
  cp,
  c0,
  d0,
  h0,
  vo,
  QS,
  u0,
  bl,
  m0,
  y0,
  vl,
  XS,
  ZS,
  g0,
  kl,
  T0,
  hc,
  v0,
  hp,
  pp,
  up,
  Pl,
  t2,
  s2;

// The module's top-level await, as an async start-up: its names are declared above so every script can see them.
(async () => {
  await ly();
  ge = document.querySelector("#app");
  ge.innerHTML = `
  <div class="shell">
    ${Ty()}
    <main class="workspace">
      ${Fy(Gs)}
      ${pS()}
      ${yS()}
      ${xS()}
    </main>
    <div class="scrim" aria-hidden="true"></div>
    ${xy()}
    ${Iy()}
  </div>
`;
  zS = [
    { name: "wide", min: 1440, canvas: 1672 },
    { name: "medium", min: 1100, canvas: 1180 },
    { name: "tablet", min: 900, canvas: 900 },
    { name: "narrow", min: 640, canvas: 640 },
    { name: "phone", min: 0, canvas: 380 },
  ];
  at = document.documentElement;
  ze = ge.querySelector(".shell");
  ip = null;
  ac = null;
  Tl = ge.querySelector(".drawer-btn");
  gn = ge.querySelector(".sidebar");
  kn = () => ze.classList.contains("is-drawer-open");
  Tl.addEventListener("click", () => Ys(!kn()));
  gn.querySelector(".drawer-close").addEventListener("click", () => Ys(!1));
  ge.querySelector(".scrim").addEventListener("click", () => Ys(!1));
  oc();
  window.addEventListener("resize", oc);
  window.addEventListener("orientationchange", oc);
  Xe = ge.querySelector(".topbar");
  zr = ge.querySelector(".sidebar");
  rc = ge.querySelector(".overview");
  os = ge.querySelector(".packets");
  ic = ge.querySelector(".simulation");
  Qr = ge.querySelector(".sequence");
  vt = null;
  Te = null;
  bt = null;
  a0 = fS(ic, (e) => Te?.setMode(e));
  r0 = () =>
    [...os.querySelectorAll("tr[data-packet]")]
      .filter((e) => !e.hidden && e.dataset.shown === "1")
      .map((e) => Number(e.dataset.packet));
  kt = cS(ic.querySelector(".inspector"), {
    visible: r0,
    onChange: (e) => {
      for (const o of ge.querySelectorAll(".is-inspected")) o.classList.remove("is-inspected");
      if ((at.classList.toggle("is-inspecting", e !== null), e === null)) return;
      ge.querySelectorAll(`tr[data-packet="${e}"], .seq-arrow[data-packet="${e}"]`).forEach((o) =>
        o.classList.add("is-inspected"),
      );
      const t = os.querySelector(`tr[data-packet="${e}"]`),
        s = os.querySelector(".packet-scroll"),
        n = os.querySelector("thead").offsetHeight;
      t.offsetTop < s.scrollTop + n
        ? s.scrollTo({ top: t.offsetTop - n, behavior: "smooth" })
        : t.offsetTop + t.offsetHeight > s.scrollTop + s.clientHeight &&
          s.scrollTo({ top: t.offsetTop + t.offsetHeight - s.clientHeight, behavior: "smooth" });
    },
  });
  i0 = (e) => {
    ((bt?.playing || bt?.running) && Te.pause(), kt.open(vt, e));
  };
  Qr.addEventListener("click", (e) => {
    const t = e.target.closest(".seq-arrow.is-shown");
    t && i0(Number(t.dataset.packet));
  });
  Gw(Qr);
  lc = WS(ge.querySelector(".network"));
  Pn = ic.querySelector(".stage-controls");
  Ql(Xe, Gs);
  Ay(Xe);
  ry(() => {
    if (!document.startViewTransition || Ne()) return lp();
    (at.classList.add("is-retexting"),
      document.startViewTransition(lp).finished.finally(() => at.classList.remove("is-retexting")));
  });
  uy(Xe, (e) => Au(e));
  cp = () => kn() && setTimeout(() => Ys(!1), 220);
  _y(zr, {
    onStep: (e) => {
      (Te.jump(e), cp());
    },
    onSelect: (e) => {
      (cc(e), cp());
    },
  });
  wS(rc, () => Te.reset());
  c0 = "protocol-explorer:speed";
  try {
    const e = Number(localStorage.getItem(c0));
    fa.includes(e) && dc(e, !1);
  } catch {}
  d0 = (e, t) => {
    try {
      localStorage.setItem(e, t ? "1" : "0");
    } catch {}
  };
  h0 = (e) => {
    try {
      return localStorage.getItem(e);
    } catch {
      return null;
    }
  };
  vo = () => at.classList.contains("is-stacked");
  QS = ze.querySelector(".workspace");
  u0 = "protocol-explorer:list";
  bl = Xe.querySelector(".list-btn");
  m0 = () => (vo() ? Ys(!kn()) : f0(ze.classList.contains("is-list-hidden")));
  bl.addEventListener("click", m0);
  y0 = "protocol-explorer:focus";
  vl = Xe.querySelector(".focus-btn");
  XS = () => ze.classList.contains("is-focus") && !vo();
  ZS = 64;
  g0 = () => !vo() && w0(!ze.classList.contains("is-focus"));
  vl.addEventListener("click", g0);
  kl = Xe.querySelector(".fullscreen-btn");
  at.classList.toggle("can-fullscreen", !!document.fullscreenEnabled);
  kl.addEventListener("click", S0);
  document.addEventListener("fullscreenchange", () => {
    const e = !!document.fullscreenElement;
    (kl.setAttribute("aria-pressed", e), zl(kl, e ? "Exit fullscreen (F)" : "Fullscreen (F)"));
  });
  ac = () => {
    (lc.setInset(XS() ? ZS : 0), (gn.inert = vo() ? !kn() : ze.classList.contains("is-list-hidden")));
  };
  h0(u0) === "0" && f0(!1, { save: !1, animate: !1 });
  h0(y0) === "1" && w0(!0, { save: !1, animate: !1 });
  T0 = Ly(ge.querySelector(".shortcuts"), xu);
  Xe.querySelector(".keys-btn").addEventListener("click", () => T0.open());
  hc = My(ge.querySelector(".palette"), { protocols: Ts, lessons: Gs, choose: JS });
  Xe.querySelector(".search-btn").addEventListener("click", () => hc.open());
  document.fonts.ready.then(() => {
    (nc(os), Pa(Pn), Vr(Xe), Yr(ge));
  });
  document.fonts.addEventListener("loadingdone", () => {
    (nc(os), Pa(Pn), Vr(Xe), Yr(ge));
  });
  v0 = {
    toggle: () => Te.toggle(),
    step: () => Te.step(),
    reset: () => Te.reset(),
    prev: () => k0(),
    speed: (e) => dc(e),
  };
  CS(os, { ...v0, inspect: i0 });
  Qu(Pn, v0);
  hp = () => (kt.isOpen() ? kt.step(1) : e2());
  pp = () => (kt.isOpen() ? kt.step(-1) : k0());
  up = (e) => dc(fa[Math.max(0, Math.min(fa.length - 1, fa.indexOf(wn.speed) + e))]);
  Pl = {
    " ": () => Te.toggle(),
    ArrowRight: () => (Sn() ? pp() : hp()),
    ArrowLeft: () => (Sn() ? hp() : pp()),
    Escape: () => (kn() ? Ys(!1) : kt.isOpen() ? kt.close() : Te.reset()),
    s: () => !bt?.done && Te.step(),
    "[": () => up(-1),
    "]": () => up(1),
    v: () => a0.toggle(),
    d: g0,
    l: m0,
    f: S0,
    t: () => Ey(Xe),
    n: () => dp(1),
    p: () => dp(-1),
    "/": () => hc.open(),
    "?": () => T0.open(),
  };
  for (let e = 1; e <= 9; e++) Pl[e] = () => e <= vt.steps.length && Te.jump(e - 1);
  t2 = (e) =>
    e instanceof Element && e.closest('input, textarea, select, [contenteditable="true"], .lang-menu, .speed-menu');
  s2 = () => !!ge.querySelector("dialog[open]");
  for (const e of ["keydown", "keyup"])
    window.addEventListener(e, (t) => {
      if (!Te || s2()) return;
      if ((t.ctrlKey || t.metaKey) && !t.altKey && t.key.toLowerCase() === "k") {
        (t.preventDefault(), e === "keydown" && hc.open());
        return;
      }
      const s = Pl[t.key.length === 1 && t.key !== " " ? t.key.toLowerCase() : t.key] ?? Pl[t.key];
      !s ||
        t.ctrlKey ||
        t.metaKey ||
        t.altKey ||
        t2(t.target) ||
        (t.preventDefault(), e === "keydown" && !t.repeat && s());
    });
  document.fonts.ready.then(() => cc("http"));
})();
