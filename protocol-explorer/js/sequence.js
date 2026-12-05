// The sequence-diagram view of a lesson's packets.
// Ported from the reference's build; see AGENTS.md for how the files fit together.
"use strict";

function Hw() {
  return `
  <div class="sequence" data-t-label="Sequence diagram" aria-label="${S("Sequence diagram")}">
    <div class="seq-head"></div>
    <div class="seq-scroll"><svg class="seq-svg" xmlns="${Ow}"></svg></div>
  </div>`;
}

const Ou = (e, t, s) => s?.[t] ?? e.labels?.[t] ?? ye[t],
  Mu = (e, t, s) => S(Ou(e, t, s)[0]);

function qu(e, t, s, n) {
  const o = Ou(e, t, n)[1];
  return o ? S(o) : (s.packets.find((a) => a.p.from === t)?.p.row.src ?? "");
}

function Fw(e, t, s) {
  const { p: n } = e,
    o = t[n.from],
    a = n.lost ? (t[n.from] + t[n.to]) / 2 : t[n.to],
    [r, i] = [e.ySent, n.lost ? (e.ySent + e.yArrived) / 2 : e.yArrived],
    c = Math.hypot(a - o, i - r),
    [d, p] = [(a - o) / c, (i - r) / c],
    u = n.lost ? 0 : 9,
    [y, T] = [a - d * u, i - p * u];
  let m = (Math.atan2(i - r, a - o) * 180) / Math.PI;
  (m > 90 && (m -= 180), m < -90 && (m += 180));
  const w = n.row,
    k = `${uo(`#${e.index + 1} · ${w.time} · ${w.src} → ${w.dst} · ${w.proto}`)} · ${S(w.info)} · ${uo(w.len)}`,
    A = n.lost
      ? `<path class="seq-cross" d="M${a - 6},${i - 6} L${a + 6},${i + 6} M${a + 6},${i - 6} L${a - 6},${i + 6}"/>`
      : `<path class="seq-tip" d="M${a},${i} L${y - p * 4.5},${T + d * 4.5} L${y + p * 4.5},${T - d * 4.5} Z"/>`;
  return `
    <g class="seq-arrow c-${n.color}${n.lost ? " is-lost" : ""}" data-packet="${e.index}" data-len="${c.toFixed(1)}" data-geo="${[o, r, a, i, m.toFixed(2)].join(" ")}">
      <title>${M(k)}</title>
      <text class="seq-time" x="${Pr - 14}" y="${r}">${M(w.time)}</text>
      <circle class="seq-dot" cx="${o}" cy="${r}" r="2.6"/>
      <line class="seq-line" x1="${o}" y1="${r}" x2="${y}" y2="${T}"/>
      ${A}
      <g class="seq-label">
        <rect class="seq-label-bg" y="-17" height="15" rx="2"/>
        ${n.locked ? `<path class="seq-lock" d="${qw}"/>` : ""}
        <text class="seq-label-text" y="-6" text-anchor="middle">${M(S(n.label))}</text>
      </g>
    </g>`;
}

function Uw(e, t, s) {
  const n = e.lane,
    o = n && s.indexOf(n) === s.length - 1 && s.length > 1,
    a = n ? t[n] : e.between ? (t[e.between[0]] + t[e.between[1]]) / 2 : t[s[0]],
    r = n ? (o ? "left" : "right") : "center";
  return `
    <g class="seq-note tone-${e.e.tone ?? "navy"}" data-note="${e.index}" data-side="${r}" transform="translate(${a} ${e.y})">
      ${n ? '<circle class="seq-note-dot" r="3.5"/>' : ""}
      <rect class="seq-note-bg" y="-10" height="20" rx="2"/>
      <text class="seq-note-text" y="0.5">${M(S(e.e.text))}</text>
    </g>`;
}

function Kw(e, t) {
  const s = (n) => {
    let o = `M0 ${n}`;
    for (let a = 0; a < t; a += 12) o += " q3 -3 6 0 q3 3 6 0";
    return o;
  };
  return `
    <g class="seq-break" transform="translate(0 ${e.y})">
      <rect class="seq-break-band" x="0" y="-15" width="${t}" height="30"/>
      <path class="seq-wave" d="${s(-6)} ${s(6)}"/>
      <g transform="translate(${t / 2} 0)">
        <rect class="seq-break-bg" y="-10" height="20" rx="10"/>
        <text class="seq-break-text" y="0.5" text-anchor="middle">${M(S(Nw(e.seconds)))}</text>
      </g>
    </g>`;
}

function Bw(e, t) {
  for (const s of [e, t])
    for (let n = 0; n < s.length; n++) {
      const [o, a] = [s[n], s[(n + 1) % s.length]],
        [r, i] = [a[1] - o[1], o[0] - a[0]],
        c = (u) => u.map(([y, T]) => y * r + T * i),
        [d, p] = [c(e), c(t)];
      if (Math.max(...d) <= Math.min(...p) || Math.max(...p) <= Math.min(...d)) return !1;
    }
  return !0;
}

const Ah = (e, t, s, n) => [
  [e, t],
  [s, t],
  [s, n],
  [e, n],
];

function _w(e) {
  const t = (i) => i.querySelector("text").getComputedTextLength(),
    s = [...e.querySelectorAll(".seq-note")].map((i) => ({ g: i, w: t(i) })),
    n = [...e.querySelectorAll(".seq-arrow")].map((i) => ({
      arrow: i,
      g: i.querySelector(".seq-label"),
      w: t(i.querySelector(".seq-label")),
    })),
    o = [...e.querySelectorAll(".seq-break")].map((i) => ({ g: i, w: t(i) })),
    a = [...e.querySelectorAll(".seq-step")].map((i) => ({ g: i, w: t(i) })),
    r = [...e.querySelectorAll(".seq-cross")].map((i) => {
      const [c, d] = i
        .getAttribute("d")
        .match(/[-\d.]+/g)
        .map(Number);
      return Ah(c - 3, d - 3, c + 15, d + 15);
    });
  (a.forEach(({ g: i, w: c }) => i.querySelector("line").setAttribute("x1", 12 + c + 10)),
    s.forEach(({ g: i, w: c }) => {
      const d = i.querySelector("text"),
        p = i.querySelector("rect"),
        u = i.dataset.side,
        y = u === "right" ? 10 : u === "left" ? -10 - c - 16 : -c / 2 - 8;
      (p.setAttribute("x", y), p.setAttribute("width", c + 16), d.setAttribute("x", y + 8));
      const [T, m] = i
        .getAttribute("transform")
        .match(/[-\d.]+/g)
        .map(Number);
      r.push(Ah(T + y, m - 10, T + y + c + 16, m + 10));
    }),
    o.forEach(({ g: i, w: c }) => {
      const d = i.querySelector(".seq-break-bg");
      (d.setAttribute("x", -c / 2 - 10), d.setAttribute("width", c + 20));
    }),
    n.sort((i, c) => c.w - i.w),
    n.forEach(({ arrow: i, g: c, w: d }) => {
      const p = c.querySelector("text"),
        u = c.querySelector(".seq-lock"),
        y = u ? 14 : 0;
      (p.setAttribute("x", y / 2), u && u.setAttribute("transform", `translate(${-d / 2 - 4} -10)`));
      const T = c.querySelector("rect");
      (T.setAttribute("x", -d / 2 - 5 - y / 2), T.setAttribute("width", d + 10 + y));
      const [m, w, k, A, N] = i.dataset.geo.split(" ").map(Number),
        L = d / 2 + 6 + y / 2,
        [Q, ne] = [Math.cos((N * Math.PI) / 180), Math.sin((N * Math.PI) / 180)],
        be = [
          [-L - 2, -21],
          [L + 2, -21],
          [L + 2, 3],
          [-L - 2, 3],
        ].map(([B, J]) => [B * Q - J * ne, B * ne + J * Q]),
        O = (B) => {
          const [J, lt] = [m + (k - m) * B, w + (A - w) * B];
          return { cx: J, cy: lt, box: be.map(([$, D]) => [J + $, lt + D]) };
        },
        Z = Math.hypot(k - m, A - w),
        v = Math.min(0.45, (L + 8) / Z),
        Ue = [0.5, 0.4, 0.6, 0.3, 0.7, 0.2, 0.8, 0.12, 0.88].filter((B) => B >= v && B <= 1 - v).map(O),
        De = (B) => r.filter((J) => Bw(B.box, J)).length,
        Ke = Ue.find((B) => !De(B)) ?? [...Ue, O(0.5)].sort((B, J) => De(B) - De(J))[0];
      (r.push(Ke.box), c.setAttribute("transform", `translate(${Ke.cx.toFixed(1)} ${Ke.cy.toFixed(1)}) rotate(${N})`));
    }));
}

function Hu(e, t) {
  const s = e.querySelector(".seq-scroll"),
    n = e.querySelector(".seq-svg"),
    o = Dw(t),
    a = Math.max(s.clientWidth, Pr + Ph + o.lifelines.length * Mw),
    r = (a - Pr - Ph) / o.lifelines.length,
    i = Object.fromEntries(o.lifelines.map((u, y) => [u, Math.round(Pr + r * (y + 0.5))])),
    c = e.querySelector(".seq-head");
  ((c.innerHTML =
    `<div class="seq-head-track" style="width:${a}px">` +
    o.lifelines
      .map(
        (u) =>
          `<span class="seq-who" data-id="${u}" style="left:${i[u]}px; max-width:${Math.floor(r - 10)}px"><b>${M(Mu(t, u))}</b><i>${M(qu(t, u, o))}</i></span>`,
      )
      .join("") +
    "</div>"),
    fl(c));
  const d = o.lifelines
      .map((u) => `<line class="seq-life" x1="${i[u]}" y1="0" x2="${i[u]}" y2="${o.height}"/>`)
      .join(""),
    p = o.steps
      .map(
        (u) => `
    <g class="seq-step" data-step="${u.step}" transform="translate(0 ${u.y})">
      <line class="seq-step-line" x1="10" y1="0" x2="${a - 10}" y2="0"/>
      <text class="seq-step-text" x="12" y="0.5"><tspan class="seq-step-num">${S("STEP {n}", { n: u.step + 1 })}</tspan> · ${M(as(S(t.steps[u.step].title)))}</text>
    </g>`,
      )
      .join("");
  (n.setAttribute("viewBox", `0 0 ${a} ${o.height}`),
    n.setAttribute("width", a),
    n.setAttribute("height", o.height),
    (n.innerHTML =
      d +
      o.breaks.map((u) => Kw(u, a)).join("") +
      p +
      o.notes.map((u) => Uw(u, i, o.lifelines)).join("") +
      [...o.packets.filter((u) => !u.p.lost), ...o.packets.filter((u) => u.p.lost)].map((u) => Fw(u, i)).join("")),
    _w(n),
    (e._layout = o),
    (e._lesson = t),
    (e._width = s.clientWidth),
    (e.dataset.lesson = t.id),
    (s.scrollTop = 0),
    (s.scrollLeft = 0),
    Fu(e));
}

const fl = (e) =>
    (e.style.height = `${Math.max(46, ...[...e.querySelectorAll(".seq-who")].map((t) => t.offsetHeight + 6))}px`),
  Fu = (e) => {
    const t = e.querySelector(".seq-head-track");
    t && (t.style.transform = `translateX(${-e.querySelector(".seq-scroll").scrollLeft}px)`);
  };

function Uu(e) {
  if (!e._lesson || e.dataset.lesson !== e._want) return;
  const t = e.querySelector(".seq-scroll"),
    s = t.scrollTop;
  (Hu(e, e._lesson),
    e._state && Zl(e, e._state, e._lesson),
    e
      .querySelector(".seq-svg")
      .getAnimations({ subtree: !0 })
      .forEach((n) => n.finish()),
    (t.scrollTop = s));
}

function Gw(e) {
  const t = e.querySelector(".seq-scroll");
  (t.addEventListener("scroll", () => Fu(e), { passive: !0 }),
    new ResizeObserver(() => Math.abs(t.clientWidth - e._width) >= 1 && Uu(e)).observe(t));
}

const Ku = (e) => Number(getComputedStyle(e).opacity);

function Ni(e, t, s) {
  const n = Ku(e);
  if (
    (e.getAnimations({ subtree: !0 }).forEach((c) => c.cancel()),
    e.classList.add("is-shown"),
    Ne() ||
      ((t === "fade" || n > 0) &&
        (e.animate([{ opacity: n }, { opacity: 1 }], {
          duration: 260 * (1 - n),
          delay: n > 0 ? 0 : s,
          easing: "ease-out",
          fill: "backwards",
        }),
        t === "fade" || n > 0.5)))
  )
    return;
  const o = e.querySelector(".seq-line"),
    a = Number(e.dataset.len),
    r = t === "quick" ? _s.quick : _s.draw,
    i = (c, d, p) => wn.track(c.animate(d, { delay: s, fill: "backwards", ...p }));
  (s && i(e, [{ opacity: 0 }, { opacity: 1 }], { duration: 1 }),
    e.classList.contains("is-lost")
      ? i(o, [{ opacity: 0 }, { opacity: 1 }], { duration: r, easing: "ease-out" })
      : i(
          o,
          [
            { strokeDasharray: `${a} ${a}`, strokeDashoffset: a },
            { strokeDasharray: `${a} ${a}`, strokeDashoffset: 0 },
          ],
          { duration: r, easing: Ws },
        ),
    i(e.querySelector(".seq-tip, .seq-cross"), [{ opacity: 0 }, { opacity: 1 }], {
      duration: 160,
      delay: s + r * 0.7,
      easing: "ease-out",
    }),
    i(e.querySelector(".seq-label"), [{ opacity: 0 }, { opacity: 1 }], {
      duration: 240,
      delay: s + r * 0.3,
      easing: "ease-out",
    }));
}

function Eh(e) {
  const t = Ku(e);
  (e.getAnimations({ subtree: !0 }).forEach((s) => s.cancel()),
    e.classList.remove("is-shown"),
    !Ne() &&
      t > 0 &&
      e.animate([{ opacity: t }, { opacity: 0 }], { duration: 180 * t, easing: t < 1 ? "linear" : "ease-in" }));
}

function Zl(e, t, s) {
  const n = e.querySelector(".seq-svg"),
    o = e._layout,
    a = e.querySelector(".seq-head");
  a.querySelectorAll(".seq-who").forEach((m) => {
    const [w, k] = [m.querySelector("b"), m.querySelector("i")];
    (Vt(w, Mu(s, m.dataset.id, t.labels), 1, () => fl(a)), Vt(k, qu(s, m.dataset.id, o, t.labels), 1, () => fl(a)));
  });
  const r = [];
  let i = 0;
  n.querySelectorAll(".seq-arrow").forEach((m) => {
    const w = Number(m.dataset.packet),
      k = t.packets[w],
      A = !t.started || k !== "future",
      N = t.started && k === "current";
    (A && !m.classList.contains("is-shown") && r.push({ g: m, current: N, y: o.packets[w].yArrived }),
      !A && m.classList.contains("is-shown") && Eh(m),
      m.classList.toggle("is-current", N));
  });
  const c = r.length && r.every((m) => m.current);
  (r.forEach((m, w) => {
    const k = o.packets.find((A) => A.index === Number(m.g.dataset.packet))?.p.quick;
    c ? Ni(m.g, k ? "quick" : "draw", w * _s.stagger) : Ni(m.g, "fade", Math.min(i++ * 14, 420));
  }),
    n.querySelectorAll(".seq-note").forEach((m) => {
      const w = !t.started || t.notes[Number(m.dataset.note)] !== "future";
      (w &&
        !m.classList.contains("is-shown") &&
        (Ni(m, "fade", 0), r.push({ g: m, y: o.notes[Number(m.dataset.note)].y })),
        !w && m.classList.contains("is-shown") && Eh(m));
    }),
    n
      .querySelectorAll(".seq-step")
      .forEach((m) =>
        m.classList.toggle("is-active", t.started && !t.done && Number(m.dataset.step) === t.activeStep),
      ));
  const d = e.querySelector(".seq-scroll");
  if (!t.started) return r.length && po(d, 0);
  const u = [...n.querySelectorAll(".seq-arrow.is-shown, .seq-note.is-shown")].map((m) =>
      m.dataset.packet !== void 0 ? o.packets[Number(m.dataset.packet)].yArrived : o.notes[Number(m.dataset.note)].y,
    ),
    y = u.length ? Math.max(...u) : 0,
    T = d.clientHeight;
  y > d.scrollTop + T - 44 ? po(d, y - T * 0.62) : y < d.scrollTop + 30 && po(d, y - T * 0.4);
}

function Ww(e, t, s) {
  const n = [e.querySelector(".seq-scroll"), e.querySelector(".seq-head")];
  ((e._want = t.id), (e._state = s));
  const o = () => {
    e._want === t.id &&
      (n.forEach((a) => a.getAnimations().forEach((r) => r.cancel())),
      Hu(e, t),
      Zl(e, e._state, t),
      Ne() || n.forEach((a) => a.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: "ease-out" })));
  };
  if (!e.dataset.lesson || Ne()) return o();
  (n.forEach((a) => {
    const r = Number(getComputedStyle(a).opacity);
    (a.getAnimations().forEach((i) => i.cancel()),
      a.animate([{ opacity: r }, { opacity: 0 }], {
        duration: 160 * r,
        easing: r < 1 ? "linear" : "ease-in",
        fill: "forwards",
      }));
  }),
    setTimeout(o, 170));
}

function Vw(e, t, s) {
  if (((e._state = t), e._want !== s.id)) return Ww(e, s, t);
  e.dataset.lesson === s.id && Zl(e, t, s);
}
