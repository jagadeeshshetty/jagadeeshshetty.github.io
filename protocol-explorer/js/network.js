// The network view: lays out the scene for a lesson and animates each step.
// Ported from the reference's build; see AGENTS.md for how the files fit together.
"use strict";

const nc = (e) => Pa(e.querySelector(".packet-actions")),
  RS = (e, t) => Zu(e.querySelector(".packet-actions"), t),
  NS = "http://www.w3.org/2000/svg",
  tp = 0.21,
  DS = 140,
  OS = 55,
  Gi = 1100,
  gr = 14,
  MS = 470,
  sp = ["client"],
  np = [10, 20, 30],
  qS = 1500,
  HS = 700,
  FS = 1.8,
  US = [140, 58],
  op = [60, 334],
  KS =
    /[\u1100-\u115f\u2e80-\u303e\u3041-\u33ff\u3400-\u4dbf\u4e00-\u9fff\ua960-\ua97f\uac00-\ud7a3\uf900-\ufaff\ufe30-\ufe4f\uff00-\uff60\uffe0-\uffe6]/,
  Wi = (e) => [...e].reduce((t, s) => t + (KS.test(s) ? 2 : BS.test(s) ? 0 : 1), 0),
  BS = /[\u200e\u200f\u2066-\u2069]/,
  _S = /[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufefc]/,
  Vi = (e, t, s = 0) => Math.max(t, e.getComputedTextLength() + s),
  GS = (e) => (e < 0.5 ? 4 * e * e * e : 1 - (-2 * e + 2) ** 3 / 2),
  Sr = (e) => 1 + 2.2 * (e - 1) ** 3 + 1.2 * (e - 1) ** 2,
  ap = (e) => 1 - (1 - e) ** 3,
  _o = (e) => e * e * e;

function He(e, t, s) {
  const n = document.createElementNS(NS, e);
  for (const [o, a] of Object.entries(t)) n.setAttribute(o, a);
  return (s?.appendChild(n), n);
}

const Tr = ([e, t, s, n], o) => ({ x: e + (s - e) * o, y: t + (n - t) * o }),
  rp = ([e, t, s, n]) => Math.hypot(s - e, n - t);

function WS(e) {
  const t = Object.fromEntries([...e.querySelectorAll(".lane")].map((f) => [f.dataset.lane, f])),
    s = Object.fromEntries([...e.querySelectorAll(".node")].map((f) => [f.dataset.node, f])),
    n = e.querySelector(".packet-layer"),
    o = e.querySelector(".pulse-layer"),
    a = e.querySelector(".note-layer"),
    r = e.querySelector(".url-bar"),
    i = r.querySelector(".url-box"),
    c = r.querySelector(".url-text"),
    d = r.querySelector(".url-caret"),
    p = r.querySelector(".url-check"),
    u = [...e.querySelectorAll("[data-node=client] .screen-content > *")],
    y = new Set(),
    T = new Set();
  let m = Object.keys(s),
    w = null,
    k = !0,
    A = !1,
    N = "full",
    L = e.getAttribute("viewBox").split(" ").map(Number);
  const Q = [...e.querySelectorAll(".node-label")],
    ne = e.querySelector(".url-holder");
  let be = 1,
    O = 1;
  function Z(f) {
    if ((f.removeAttribute("transform"), f.querySelector(".label-plate")?.remove(), be === 1)) return;
    const g = f.getBBox();
    f.prepend(
      He("rect", {
        class: "label-plate",
        x: (g.x - 4).toFixed(1),
        y: (g.y - 1).toFixed(1),
        width: (g.width + 8).toFixed(1),
        height: (g.height + 2).toFixed(1),
        rx: 3,
      }),
    );
    const [b, C] = f.dataset.origin.split("-"),
      I = b === "left" ? g.x : b === "right" ? g.x + g.width : g.x + g.width / 2,
      E = C === "top" ? g.y : g.y + g.height;
    f.setAttribute(
      "transform",
      `translate(${I.toFixed(1)} ${E.toFixed(1)}) scale(${be.toFixed(3)}) translate(${(-I).toFixed(1)} ${(-E).toFixed(1)})`,
    );
  }
  function v() {
    const f = e.getBoundingClientRect().width,
      g = f ? Math.min(FS, Math.max(1, HS / f)) : 1;
    if (Math.abs(g - be) < 0.01) return;
    ((be = g), (O = 1 + (g - 1) * 0.6), e.classList.toggle("is-scaled", g > 1), Q.forEach(Z));
    const [b, C] = US;
    ne.setAttribute("transform", `translate(${op[0] + b} ${op[1] + C}) scale(${O.toFixed(3)}) translate(${-b} ${-C})`);
  }
  function Ue(f) {
    const g = f.getBBox(),
      b = f.transform?.baseVal.consolidate()?.matrix;
    if (!b) return g;
    const [C, I] = [b.a * g.x + b.e, b.a * (g.x + g.width) + b.e],
      [E, F] = [b.d * g.y + b.f, b.d * (g.y + g.height) + b.f];
    return { x: Math.min(C, I), y: Math.min(E, F), width: Math.abs(I - C), height: Math.abs(F - E) };
  }
  function De(f, g) {
    if (g) return s[f].getBBox();
    const b = [...s[f].children].filter((E) => !E.classList.contains("url-holder")).map(Ue),
      C = Math.min(...b.map((E) => E.x)),
      I = Math.min(...b.map((E) => E.y));
    return {
      x: C,
      y: I,
      width: Math.max(...b.map((E) => E.x + E.width)) - C,
      height: Math.max(...b.map((E) => E.y + E.height)) - I,
    };
  }
  function Ke(f) {
    ((N = f), r.classList.toggle("is-away", !sp.includes(f)));
  }
  let B = 0;
  const J = e.closest(".simulation")?.querySelector(".view-switch");
  function lt(f) {
    const b = Th[f].filter((U) => m.includes(U)).map((U) => De(U, sp.includes(f))),
      C = Math.min(...b.map((U) => U.x)) - gr,
      I = Math.min(...b.map((U) => U.y)) - gr,
      E = Math.max(...b.map((U) => U.x + U.width)) + gr - C,
      F = Math.max(...b.map((U) => U.y + U.height)) + gr - I,
      le = e.getBoundingClientRect(),
      { width: me, height: ve } = le,
      Ie = (U) => {
        const xt = Math.max(ve - B - U, ve / 2),
          oe = Math.min(me / E, xt / F, me / MS);
        return { s: oe, x: C + E / 2 - me / oe / 2, y: I + F / 2 - (U + xt / 2) / oe };
      };
    let Y = Ie(0);
    const Qe = J?.offsetParent ? J.getBoundingClientRect() : null;
    if (Qe) {
      const U = {
          left: Qe.left - le.left - 4,
          right: Qe.right - le.left + 4,
          top: Qe.top - le.top - 4,
          bottom: Qe.bottom - le.top + 4,
        },
        xt = (oe) =>
          (oe.x - Y.x) * Y.s < U.right &&
          (oe.x + oe.width - Y.x) * Y.s > U.left &&
          (oe.y - Y.y) * Y.s < U.bottom &&
          (oe.y + oe.height - Y.y) * Y.s > U.top;
      b.some(xt) && (Y = Ie(U.bottom + 4));
    }
    return [Y.x, Y.y, me / Y.s, ve / Y.s];
  }
  function $(f) {
    ((L = f), e.setAttribute("viewBox", f.map((g) => g.toFixed(2)).join(" ")));
  }
  let D = { cancelled: !1 };
  async function ue(f, g, b) {
    D.cancelled = !0;
    const C = (D = { cancelled: !1 }),
      I = L;
    await nt(
      g,
      {
        get cancelled() {
          return b.cancelled || C.cancelled;
        },
      },
      (E) => {
        const F = GS(E);
        $(I.map((le, me) => le + (f[me] - le) * F));
      },
    );
  }
  function H(f, g) {
    return (Ke(f), ue(lt(f), Gi, g));
  }
  function Le() {
    ((D.cancelled = !0), v(), $(lt(N)));
  }
  new ResizeObserver(Le).observe(e);
  function Be(f, g) {
    const b = s[f];
    (g ? y.add(f) : y.delete(f), (b.style.opacity = g ? 1 : 0), b.removeAttribute("transform"));
  }
  async function At(f, g, { delay: b = 0, ring: C = !0 } = {}) {
    const I = s[f];
    (y.add(f),
      (I.style.opacity = 0),
      b && (await Se(b, g)),
      await nt(650, g, (E) => {
        (I.setAttribute("transform", `translate(0 ${(-46 * (1 - Sr(E))).toFixed(2)})`),
          (I.style.opacity = Math.min(1, E * 2.4)));
      }),
      !g.cancelled && (I.removeAttribute("transform"), C && Jr(f, "navy", g)));
  }
  async function ko(f, g, b = 0) {
    const C = s[f];
    (y.delete(f),
      (C.style.opacity = 1),
      b && (await Se(b, g)),
      await nt(380, g, (I) => {
        (C.setAttribute("transform", `translate(0 ${(-30 * _o(I)).toFixed(2)})`), (C.style.opacity = 1 - I));
      }),
      !g.cancelled && (C.removeAttribute("transform"), (C.style.opacity = 0)));
  }
  function Et(f, g) {
    const b = s[f];
    nt(340, g, (C) => {
      C < 1
        ? b.setAttribute("transform", `translate(0 ${(-5 * Math.sin(Math.PI * C)).toFixed(2)})`)
        : b.removeAttribute("transform");
    });
  }
  function js(f, g) {
    const [b, C] = aa[f],
      I = Tr(aa[f], g);
    (t[f].setAttribute("d", `M${b},${C} L${I.x.toFixed(1)},${I.y.toFixed(1)}`),
      (t[f].style.visibility = g > 0.01 ? "" : "hidden"));
  }
  async function pc(f, g, b, C = 0) {
    (js(f, g ? 0 : 1), C && (await Se(C, b)), await nt(g ? 520 : 300, b, (I) => js(f, g ? ap(I) : 1 - _o(I))));
  }
  function Po(f, g = 0) {
    for (const b of Object.keys(t)) {
      const [C, I] = b.split(">"),
        E = y.has(C) && y.has(I) && (!w || w.has(`${C}-${I}`) || w.has(`${I}-${C}`)),
        F = E !== T.has(b);
      (E ? T.add(b) : T.delete(b), f ? F && pc(b, E, f, g) : js(b, E ? 1 : 0));
    }
  }
  function Aa(f) {
    ((k = f),
      u.forEach((g) => {
        ((g.style.opacity = f ? 1 : 0),
          (g.style.strokeDasharray = g.tagName === "polyline" ? 1 : ""),
          (g.style.strokeDashoffset = g.tagName === "polyline" ? (f ? 0 : 1) : ""));
      }));
  }
  async function Xr(f, g, b = 0) {
    (Aa(!f), (k = f), b && (await Se(b, g)));
    const C = f ? u : [...u].reverse();
    for (const I of C) {
      if (g.cancelled) return;
      const E = I.tagName === "polyline";
      ((I.style.opacity = 1),
        await nt(f ? 240 : 110, g, (F) => {
          const le = f ? ap(F) : 1 - F;
          E ? (I.style.strokeDashoffset = 1 - le) : (I.style.opacity = le);
        }),
        f || (I.style.opacity = 0));
    }
  }
  async function P0(f, g, b) {
    const C = H(g, b);
    await Se(Gi * 0.45, b);
    for (const [I, E] of f.entries()) {
      if (b.cancelled) return;
      const F = At(E, b);
      I === f.length - 1 ? await F : await Se(200, b);
    }
    b.cancelled || (Po(b), await C, await Se(300, b));
  }
  async function A0({ nodes: f, frame: g }, b) {
    Ao(ei);
    const C = Object.keys(s).filter((I) => y.has(I) && !f.includes(I));
    (C.forEach((I) => y.delete(I)),
      Po(b),
      Xr(!1, b),
      C.forEach((I, E) => ko(I, b, 120 + E * 70)),
      await Se(250, b),
      await H(g, b),
      await Se(250, b));
  }
  async function E0({ at: f, text: g, tone: b = "navy" }, C) {
    const { x: I, y: E, side: F } = Tw[f] ?? { x: Ii[f][0], y: Ii[f][1], side: "top" },
      le = S(g),
      me = He("g", { transform: `translate(${I} ${E}) scale(${O.toFixed(3)})` }, a),
      ve = He("g", { class: `note ${b}` }, me),
      Ie = He("text", { class: "note-text", "dominant-baseline": "central" }, ve);
    Ie.textContent = le;
    const Y = Vi(Ie, Wi(le) * 7.4, 3) + 30,
      [Qe, U] = F === "left" ? [-Y - 9, -13] : [-Y / 2, -38],
      xt =
        F === "left"
          ? `M${Qe},${U} h${Y} v8 l8,5 l-8,5 v8 h${-Y} z`
          : `M${Qe},${U} h${Y} v26 h${-Y / 2 + 7} l-7,8 l-7,-8 h${-Y / 2 + 7} z`;
    (Ie.setAttribute("x", Qe + 23),
      Ie.setAttribute("y", U + 13),
      ve.insertBefore(He("circle", { class: "note-dot", cx: Qe + 13, cy: U + 13, r: 3.5 }), Ie),
      ve.insertBefore(He("path", { class: "note-box", d: xt }), ve.firstChild),
      Et(f, C),
      await nt(320, C, (oe) => ve.setAttribute("transform", `scale(${Sr(oe).toFixed(3)})`)),
      await Se(qS, C),
      await nt(200, C, (oe) => {
        (ve.setAttribute("transform", `scale(${(1 - _o(oe) * 0.3).toFixed(3)})`), (ve.style.opacity = 1 - oe));
      }),
      me.remove());
  }
  function Zr(f, g) {
    const b = t[f];
    (b.classList.toggle("is-active", !!g),
      (b.style.stroke = g ? gs[g] : ""),
      b.setAttribute("marker-end", `url(#head-${g || "idle"})`));
  }
  const An = {};
  function x0(f, g) {
    ((An[f] = (An[f] ?? 0) + 1), Zr(f, g));
  }
  function uc(f) {
    ((An[f] = Math.max(0, (An[f] ?? 0) - 1)), An[f] || Zr(f));
  }
  async function Jr(f, g, b) {
    const [C, I] = Ii[f],
      E = He("circle", { cx: C, cy: I, fill: "none", stroke: gs[g], "stroke-width": 2 }, o);
    (await nt(700, b, (F) => {
      (E.setAttribute("r", 14 + F * 46), E.setAttribute("opacity", 0.6 * (1 - F)));
    }),
      E.remove());
  }
  function C0(f, g, b = [], C = !1) {
    const I = S(g),
      E = b.map((te) => S(te)),
      F = np.map((te, Ze) => He("circle", { r: 3.6 - Ze, fill: gs[f], opacity: 0.45 - Ze * 0.12 }, n)),
      le = He("g", { class: "packet" }, n);
    (He("circle", { r: 13, fill: gs[f], opacity: 0.18 }, le),
      He("circle", { r: 6, fill: gs[f], stroke: "var(--panel)", "stroke-width": 2 }, le));
    const me = 15,
      ve = C ? 14 : 0,
      Ie = E.length ? E.length * me + 9 : 0,
      Y = He("g", { class: `packet-tag ${f}`, transform: `translate(0 -16) scale(${O.toFixed(3)})` }, le),
      Qe = E.map((te, Ze) => {
        const zt = He("text", { y: -Ie + 6 + Ze * me, "dominant-baseline": "hanging", class: "packet-field" }, Y);
        return ((zt.textContent = te), zt);
      }),
      U = He(
        "text",
        { "text-anchor": "middle", "dominant-baseline": "central", x: ve / 2, y: -Ie - 10.5, class: "packet-label" },
        Y,
      );
    U.textContent = I;
    const xt = Vi(U, Wi(I) * 7.6),
      oe = Math.max(xt + 16 + ve, ...Qe.map((te, Ze) => Vi(te, Wi(E[Ze]) * 6.2) + 16));
    if (
      (Qe.forEach((te, Ze) => {
        const zt = _S.test(E[Ze]);
        (te.setAttribute("x", zt ? oe / 2 - 8 : -oe / 2 + 8), zt && te.setAttribute("text-anchor", "end"));
      }),
      Y.insertBefore(He("rect", { x: -oe / 2, y: -Ie - 22, width: oe, height: 22, rx: 3, fill: gs[f] }), U),
      Ie &&
        Y.insertBefore(
          He("rect", { x: -oe / 2, y: -Ie - 4, width: oe, height: Ie + 4, rx: 3, class: "packet-body", stroke: gs[f] }),
          Y.firstChild,
        ),
      C)
    ) {
      const te = -xt / 2 - 4;
      He(
        "path",
        {
          class: "packet-lock",
          d: `M${te - 6},${-Ie - 10} v-2.4 a3,3 0 0 1 6,0 v2.4 M${te - 7.5},${-Ie - 10} h9 v6.5 h-9 z`,
        },
        Y,
      );
    }
    return { g: le, trail: F };
  }
  const Ea = (f, g, b = 1) =>
    f.setAttribute("transform", `translate(${g.x.toFixed(1)} ${g.y.toFixed(1)}) scale(${b.toFixed(3)})`);
  async function fc({ from: f, to: g, color: b, label: C, payload: I, locked: E, lost: F, quick: le }, me) {
    const ve = nw[`${f}>${g}`],
      Ie = le ? tp * 2.4 : tp,
      Y = F ? ve.findIndex((te) => te.includes("internet")) : -1,
      Qe = ve.filter((te, Ze) => Y < 0 || Ze <= Y);
    Qe.forEach((te) => x0(te, b));
    const U = C0(b, C, I, E),
      xt = Tr(aa[ve[0]], 0);
    await nt(le ? 140 : 220, me, (te) => Ea(U.g, xt, Sr(te)));
    let oe = xt;
    for (const [te, Ze] of ve.entries()) {
      if (me.cancelled) return;
      const zt = aa[Ze],
        si = te === Y ? 0.55 : 1;
      if (
        (await nt((rp(zt) * si) / Ie, me, (gc) => {
          ((oe = Tr(zt, gc * si)),
            Ea(U.g, oe),
            U.trail.forEach((Sc, N0) => {
              const Tc = Tr(zt, Math.max(0, gc * si - np[N0] / rp(zt)));
              (Sc.setAttribute("cx", Tc.x), Sc.setAttribute("cy", Tc.y));
            }));
        }),
        me.cancelled)
      )
        return;
      if (te === Y) return L0(U, oe, Qe, me);
      (Et(Ze.split(">")[1], me), te < ve.length - 1 && (await Se(le ? 40 : DS, me)));
    }
    (Jr(g, b, me),
      await nt(180, me, (te) => {
        (Ea(U.g, oe, 1 - _o(te)), U.trail.forEach((Ze) => Ze.setAttribute("opacity", 0.3 * (1 - te))));
      }),
      U.g.remove(),
      U.trail.forEach((te) => te.remove()),
      ve.forEach(uc),
      await Se(150, me));
  }
  async function $0({ packets: f, spacing: g = 480 }, b) {
    const C = [];
    for (const [I, E] of f.entries()) {
      if (b.cancelled) return;
      (C.push(fc(E, b)), I < f.length - 1 && (await Se(g, b)));
    }
    await Promise.all(C);
  }
  async function L0(f, g, b, C) {
    const I = He(
      "path",
      { class: "drop-cross", d: "M-6,-6 L6,6 M6,-6 L-6,6", transform: `translate(${g.x} ${g.y})` },
      n,
    );
    (await nt(520, C, (E) => {
      (Ea(f.g, { x: g.x, y: g.y + 26 * _o(E) }, 1 - 0.4 * E),
        (f.g.style.opacity = 1 - E),
        f.trail.forEach((F) => F.setAttribute("opacity", 0.3 * (1 - E))),
        I.setAttribute("transform", `translate(${g.x} ${g.y}) scale(${Sr(Math.min(1, E * 2)).toFixed(3)})`));
    }),
      f.g.remove(),
      f.trail.forEach((E) => E.remove()),
      b.forEach(uc),
      await Se(500, C),
      await nt(250, C, (E) => (I.style.opacity = 1 - E)),
      I.remove());
  }
  let ei = {},
    ti = {};
  function Ao(f) {
    ti = f;
    for (const [g, b] of Object.entries(s)) {
      const C = (f[g] ?? ye[g]).map((F) => S(F)),
        I = [b.querySelector(".node-name"), b.querySelector(".node-ip")],
        E = b.querySelector(".node-label");
      I.forEach((F, le) => {
        !F ||
          F.textContent === C[le] ||
          ((F.textContent = C[le]),
          Z(E),
          y.has(g) && b.style.opacity !== "0" && F.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260 }));
      });
    }
  }
  const mc = ({ at: f, label: g }) => Ao({ ...ti, [f]: g });
  function yc(f, g) {
    (r.classList.toggle("is-secure", !!g), (c.textContent = f));
    const b = c.getComputedTextLength();
    (i.setAttribute("width", (b + 58).toFixed(1)), p.setAttribute("transform", `translate(${(b + 38).toFixed(1)} 0)`));
  }
  async function I0(f, g, b) {
    (yc(f, g),
      (c.textContent = ""),
      d.setAttribute("x", 29),
      r.classList.add("is-visible", "is-typing"),
      await Se(400, b));
    for (let C = 1; C <= f.length; C++) {
      if (b.cancelled) return;
      ((c.textContent = f.slice(0, C)), d.setAttribute("x", 30 + c.getComputedTextLength()), await Se(OS, b));
    }
    b.cancelled || (r.classList.remove("is-typing"), Et("client", b), await Se(500, b));
  }
  async function R0(f) {
    (await Se(200, f),
      await Xr(!0, f),
      !f.cancelled && (r.classList.add("is-loaded"), Jr("client", "green", f), await Se(500, f)));
  }
  function wc() {
    (r.classList.remove("is-visible", "is-typing", "is-loaded"), (c.textContent = ""));
  }
  return (
    Object.keys(t).forEach((f) => js(f, 0)),
    {
      run(f, g) {
        return f.type === "packet"
          ? fc(f, g)
          : f.type === "stream"
            ? $0(f, g)
            : f.type === "type-url"
              ? I0(f.text, f.secure, g)
              : f.type === "focus"
                ? A0(f, g)
                : f.type === "show"
                  ? P0(f.nodes, f.frame, g)
                  : f.type === "camera"
                    ? H(f.frame, g)
                    : f.type === "render"
                      ? R0(g)
                      : f.type === "note"
                        ? E0(f, g)
                        : f.type === "label"
                          ? (mc(f), Se(400, g))
                          : Promise.resolve();
      },
      retext() {
        Ao(ti);
      },
      setInset(f) {
        f !== B && ((B = f), Le());
      },
      overview(f, g = {}, b = null) {
        ((m = f),
          (w = b && new Set(b)),
          (ei = g),
          Ao(g),
          Object.keys(s).forEach((C) => Be(C, m.includes(C))),
          Po(),
          wc(),
          Aa(!0),
          Ke("full"),
          Le());
      },
      apply(f) {
        (f.type === "focus" &&
          (Ao(ei), Object.keys(s).forEach((g) => Be(g, f.nodes.includes(g))), Po(), wc(), Aa(!1), Ke(f.frame), Le()),
          f.type === "type-url" && (yc(f.text, f.secure), r.classList.add("is-visible")),
          f.type === "show" && (f.nodes.forEach((g) => Be(g, !0)), Po()),
          (f.type === "show" || f.type === "camera") && (Ke(f.frame), Le()),
          f.type === "render" && (Aa(!0), r.classList.add("is-loaded")),
          f.type === "label" && mc(f));
      },
      snapshot() {
        return { view: L, visible: new Set(y), lanes: new Set(T), page: k, fresh: !A };
      },
      morph(f, g) {
        ((A = !0), e.classList.remove("is-booting"));
        const b = Th.full.filter((E) => y.has(E) && !f.visible.has(E)),
          C = [...f.visible].filter((E) => !y.has(E));
        if (!f.fresh) {
          const E = L;
          ($(f.view), ue(E, Gi * 0.8, g));
        }
        (C.forEach((E, F) => ko(E, g, F * 60)),
          b.forEach((E, F) => At(E, g, { delay: (f.fresh ? 150 : 250) + F * 110, ring: !1 })));
        const I = b.length ? 500 + b.length * 110 : 0;
        for (const E of Object.keys(t)) {
          const F = T.has(E);
          F !== f.lanes.has(E) && pc(E, F, g, F ? I : 0);
        }
        k !== f.page && Xr(k, g, k ? I + 200 : 0);
      },
      clear() {
        for (const f of [...n.children, ...a.children])
          f.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160 }).onfinish = () => f.remove();
        (o.replaceChildren(),
          Object.keys(t).forEach((f) => {
            ((An[f] = 0), Zr(f));
          }));
      },
    }
  );
}

const VS = { network: { event: 450, step: 1100, quick: 120 }, sequence: { event: 260, step: 650, quick: 80 } };

function YS(e) {
  return e.type === "packet"
    ? e.quick
      ? _s.quick
      : _s.draw
    : e.type === "stream"
      ? (e.packets.length - 1) * _s.stagger + _s.draw
      : e.type === "note"
        ? _s.note
        : 0;
}

function jS(e, t, s, { mode: n = "network" } = {}) {
  const o = [
      { type: "focus", ...e.start, step: 0 },
      ...e.steps.flatMap((O, Z) => O.events.map((v) => ({ ...v, step: Z }))),
    ],
    a = e.steps.map((O, Z) => o.findLastIndex((v) => v.step === Z));
  let r = 0,
    i = -1,
    c = !1,
    d = { cancelled: !1 },
    p = null,
    u = n;
  function y() {
    const O = r >= o.length && i === -1,
      Z = r > 0 || i !== -1,
      v = i !== -1 ? i : r - 1,
      Ue = v >= 0 ? o[v].step : 0,
      De = (B) => B.type === "packet" || B.type === "stream",
      Ke = v >= 0 && De(o[v]) ? v : -1;
    return {
      playing: c,
      running: i !== -1,
      started: Z,
      done: O,
      activeStep: Ue,
      event: v >= 0 ? o[v] : null,
      steps: e.steps.map((B, J) => (J === Ue && Z && !O ? "active" : a[J] < r ? "done" : "todo")),
      packets: o.flatMap((B, J) => {
        if (!De(B)) return [];
        const lt = J === Ke ? "current" : J < r ? "past" : "future";
        return B.type === "stream" ? B.packets.map(() => lt) : [lt];
      }),
      labels: Object.fromEntries(o.slice(0, v + 1).flatMap((B) => (B.type === "label" ? [[B.at, B.label]] : []))),
      notes: o.flatMap((B, J) => (B.type === "note" ? [J < r || J === i ? "past" : "future"] : [])),
    };
  }
  let T = !1,
    m = !1;
  function w() {
    T ||
      ((T = !0),
      queueMicrotask(() => {
        ((T = !1), m || s(y()));
      }));
  }
  function k() {
    const O = t.snapshot();
    (r === 0 ? t.overview(e.nodes, e.labels, e.links) : o.slice(0, r).forEach((Z) => t.apply(Z)), t.morph(O, d));
  }
  function A(O) {
    const Z = o[O + 1],
      v = VS[u];
    return Z.step !== o[O].step ? v.step : Z.quick && o[O].quick ? v.quick : v.event;
  }
  async function N() {
    if (i !== -1) return;
    if (r >= o.length) {
      ((c = !1), w());
      return;
    }
    const O = r,
      Z = d;
    if (
      ((i = O),
      w(),
      u === "sequence" ? (t.apply(o[O]), await Se(YS(o[O]), Z)) : await t.run(o[O], Z),
      Z !== d ||
        (Z.finish && ((d = { cancelled: !1 }), t.clear(), t.apply(o[O])),
        (i = -1),
        (r = O + 1),
        r >= o.length && (c = !1),
        w(),
        !c))
    )
      return;
    const v = (p = { cancelled: !1 });
    (await Se(() => A(O), v), p === v && (p = null), !v.cancelled && c && N());
  }
  function L() {
    ((d.cancelled = !0),
      (d = { cancelled: !1 }),
      p && (p.cancelled = !0),
      (p = null),
      (i = -1),
      t.clear(),
      wn.resume());
  }
  function Q() {
    (L(), (c = !1), (r = 0), k(), w());
  }
  function ne() {
    (r >= o.length && i === -1 && Q(), (c = !0), wn.resume(), w(), i === -1 && !p && N());
  }
  function be() {
    ((c = !1), wn.pause(), w());
  }
  return {
    reset: Q,
    dispose() {
      (L(), (c = !1), (m = !0));
    },
    toggle: () => (c ? be() : ne()),
    pause: be,
    play: ne,
    step() {
      ((c = !1), p && (p.cancelled = !0), (p = null), wn.resume(), w(), i === -1 && N());
    },
    setMode(O) {
      O !== u && ((u = O), O === "sequence" && i !== -1 && ((d.finish = !0), (d.cancelled = !0)));
    },
    jump(O) {
      (L(), (r = o.findIndex((Z) => Z.step === O)), k(), ne());
    },
  };
}
