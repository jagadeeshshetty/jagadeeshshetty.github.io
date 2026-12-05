// Panels: packet inspector, playback controls, overview card, packet flow table.
// Ported from the reference's build; see AGENTS.md for how the files fit together.
"use strict";

const eS = {
    eth: "slate",
    wlan: "slate",
    arp: "amber",
    ip: "blue",
    tcp: "green",
    udp: "green",
    icmp: "amber",
    tls: "teal",
    pad: "grey",
    llc: "grey",
    eapol: "amber",
    ccmp: "teal",
    wg: "teal",
    esp: "teal",
    ike: "amber",
    quic: "teal",
    ip6: "blue",
    icmp6: "amber",
    eap: "amber",
    radius: "violet",
    smb: "violet",
    modbus: "violet",
    bgp: "violet",
    stun: "amber",
    dtls: "teal",
    srtp: "teal",
    pppoe: "slate",
    ppp: "violet",
    igmp: "amber",
  },
  tc = (e) => eS[e] ?? "violet",
  tS = {
    eth: "Ethernet",
    wlan: "802.11",
    arp: "ARP",
    ip: "IPv4",
    tcp: "TCP",
    udp: "UDP",
    icmp: "ICMP",
    pad: "Padding",
    tls: "TLS",
    llc: "LLC",
    eapol: "EAPOL",
    ccmp: "CCMP",
    mgmt: "Body",
    wg: "WireGuard",
    esp: "ESP",
    ike: "IKEv2",
    ws: "WebSocket",
    socks: "SOCKS5",
    quic: "QUIC",
    ip6: "IPv6",
    icmp6: "ICMPv6",
    ntp: "NTP",
    eap: "EAP",
    radius: "RADIUS",
    smb: "SMB2",
    modbus: "Modbus",
    bgp: "BGP",
    stun: "STUN",
    dtls: "DTLS",
    srtp: "SRTP",
    pppoe: "PPPoE",
    ppp: "PPP",
  };

function sS() {
  return `
  <div class="inspector" hidden data-t-label="Packet inspector" aria-label="${S("Packet inspector")}">
    <div class="ins-head">
      <span class="ins-badge step-badge"></span>
      <div class="ins-title"><b></b><span></span></div>
      <div class="ins-nav">
        <button type="button" data-ins="prev" data-t-label="Previous packet" aria-label="${S("Previous packet")}" data-t-title="Previous packet (←)" title="${S("Previous packet (←)")}">‹</button>
        <button type="button" data-ins="next" data-t-label="Next packet" aria-label="${S("Next packet")}" data-t-title="Next packet (→)" title="${S("Next packet (→)")}">›</button>
        <button type="button" data-ins="close" data-t-label="Close" aria-label="${S("Close")}" data-t-title="Close (Esc)" title="${S("Close (Esc)")}">${we.close}</button>
      </div>
    </div>
    <div class="ins-where"></div>
    <div class="ins-bar"></div>
    <div class="ins-body">
      <div class="ins-tree"></div>
      <div class="ins-hex"></div>
    </div>
    <div class="ins-foot"><span><i class="eg" ${z("E.G.")}</i> <span ${z("an example value: it differs in every real capture")}</span></span><span><b>··</b> <span ${z("bytes the lesson can’t show: encrypted, random, or a file’s contents")}</span></span></div>
  </div>`;
}

function nS(e, t) {
  const s = e.to > e.from ? ` data-from="${e.from}" data-to="${e.to}"` : "";
  return `
    <div class="ins-field ${[`d${e.depth ?? 0}`, e.heading && "is-heading", e.hidden && "is-hidden", e.inside && "is-inside", e.mono && "is-mono"].filter(Boolean).join(" ")}" data-field="${t}"${s}>
      <span class="ins-name">${M(S(e.name))}</span>
      <span class="ins-value">${M(S(e.value))}${e.example ? ` <i class="eg">${S("E.G.")}</i>` : ""}</span>
      ${e.note ? `<p class="ins-note">${M(S(e.note))}</p>` : ""}
    </div>`;
}

function oS(e) {
  return e.layers
    .map((t) => {
      const s = e.fields.map((o, a) => [o, a]).filter(([o]) => o.layer === t.id),
        n = t.to - t.from;
      return `
      <section class="ins-layer c-${tc(t.id)}" data-layer="${t.id}">
        <h4><span>${M(S(t.name))}</span>${t.summary ? `<em>${M(S(t.summary))}</em>` : ""}</h4>
        ${s.map(([o, a]) => nS(o, a)).join("")}
        
      </section>`;
    })
    .join("");
}

function aS(e) {
  const t = (n) => e.layers.find((o) => n >= o.from && n < o.to)?.id ?? "pad",
    s = [];
  for (let n = 0; n < e.bytes.length; n += 16) {
    const o = e.bytes.slice(n, n + 16),
      a = o
        .map(
          (i, c) =>
            `<span class="hx c-${tc(t(n + c))}${i === null ? " is-unknown" : ""}" data-i="${n + c}">${i === null ? "··" : i.toString(16).padStart(2, "0")}</span>`,
        )
        .join(""),
      r = o
        .map(
          (i, c) =>
            `<span class="as${i === null ? " is-unknown" : ""}" data-i="${n + c}">${i === null ? "·" : i >= 32 && i < 127 ? M(String.fromCharCode(i)) : "."}</span>`,
        )
        .join("");
    s.push(
      `<div class="hx-row"><span class="hx-at">${n.toString(16).padStart(4, "0")}</span><span class="hx-bytes">${a}</span><span class="hx-text">${r}</span></div>`,
    );
  }
  return `<div class="hx-head">${S("BYTES")} <span>${S("{n} in this frame", { n: e.bytes.length })}</span></div>${s.join("")}`;
}

function rS(e) {
  const t = e.bytes.length;
  return e.layers
    .map((s) => {
      const n = s.to - s.from;
      return `<span class="ins-seg c-${tc(s.id)}" data-layer="${s.id}" style="flex:${Math.max(n, t * 0.045)}" title="${M(S(s.name))}"><b>${M(S(tS[s.id] ?? s.name.split(" ·")[0]))}</b><i>${n}</i></span>`;
    })
    .join("");
}

function iS(e, t, s) {
  (Yu(e, t, s), ju(e, t, s));
}

function Yu(e, t, s) {
  const n = Vu(t)[s],
    o = jr(t)[s],
    a = o.row;
  e.dataset.index = s;
  const r = e.querySelector(".ins-badge");
  ((r.className = `ins-badge step-badge ${o.color}`),
    (r.textContent = s + 1),
    (e.querySelector(".ins-title b").textContent = S(o.label)),
    (e.querySelector(".ins-title span").textContent = uo(`${a.time} · ${a.src} → ${a.dst} · ${a.proto} · ${a.len}`)));
  const i = [S(n.at)];
  (n.segments > 1 &&
    i.push(
      S("This row stands for {n} TCP segments carrying a {size}-byte message; the first segment is shown", {
        n: n.segments,
        size: n.messageLength.toLocaleString("en-US"),
      }),
    ),
    o.lost && i.push(S("This packet was lost on the way")),
    (e.querySelector(".ins-where").textContent = i.join(" · ")),
    (e.querySelector(".ins-bar").innerHTML = rS(n)));
}

function ju(e, t, s) {
  const n = Vu(t)[s];
  ((e.querySelector(".ins-tree").innerHTML = oS(n)),
    (e.querySelector(".ins-hex").innerHTML = aS(n)),
    (e.querySelector(".ins-tree").scrollTop = 0),
    (e.querySelector(".ins-hex").scrollTop = 0),
    (e._frame = n));
}

function yr(e, t, s, n) {
  if ((e.querySelectorAll(".is-lit").forEach((o) => o.classList.remove("is-lit")), t !== void 0)) {
    for (let o = t; o < s; o++) e.querySelectorAll(`[data-i="${o}"]`).forEach((a) => a.classList.add("is-lit"));
    n?.classList.add("is-lit");
  }
}

function lS(e, t) {
  (e.addEventListener("click", (s) => {
    const n = s.target.closest("[data-ins]");
    n && t[n.dataset.ins]();
    const o = s.target.closest(".ins-seg");
    o &&
      e
        .querySelector(`.ins-layer[data-layer="${o.dataset.layer}"]`)
        ?.scrollIntoView({ block: "start", behavior: Ne() ? "auto" : "smooth" });
  }),
    e.addEventListener("mouseover", (s) => {
      const n = s.target.closest(".ins-field[data-from]");
      if (n) return yr(e, Number(n.dataset.from), Number(n.dataset.to), n);
      const o = s.target.closest("[data-i]");
      if (o && e._frame) {
        const a = Number(o.dataset.i),
          r = e._frame.fields
            .map((p, u) => [p, u])
            .filter(([p]) => a >= p.from && a < p.to)
            .sort((p, u) => p[0].to - p[0].from - (u[0].to - u[0].from));
        if (!r.length) return yr(e, a, a + 1);
        const [i, c] = r[0],
          d = e.querySelector(`.ins-field[data-field="${c}"]`);
        (yr(e, i.from, i.to, d), d?.scrollIntoView({ block: "nearest" }));
      }
    }),
    e.addEventListener("mouseleave", () => yr(e)));
}

function cS(e, { visible: t, onChange: s }) {
  let n = null;
  const o = () => !e.hidden && !e.classList.contains("is-closing");
  function a(c, d) {
    n = c;
    const p = o();
    (e.getAnimations().forEach((u) => u.cancel()),
      e.classList.remove("is-closing"),
      (e.hidden = !1),
      iS(e, c, d),
      !p &&
        !Ne() &&
        e.animate(
          [
            { opacity: 0, transform: "translateY(26px)" },
            { opacity: 1, transform: "none" },
          ],
          { duration: 320, easing: Ws },
        ),
      s(d));
  }
  function r() {
    if (!e.hidden) {
      if ((s(null), Ne())) return (e.hidden = !0);
      (e.classList.add("is-closing"),
        e.getAnimations().forEach((c) => c.cancel()),
        (e.animate(
          [
            { opacity: 1, transform: "none" },
            { opacity: 0, transform: "translateY(18px)" },
          ],
          { duration: 200, easing: "ease-in" },
        ).onfinish = () => {
          e.classList.contains("is-closing") && (e.classList.remove("is-closing"), (e.hidden = !0));
        }));
    }
  }
  function i(c) {
    if (!o()) return;
    const d = t(),
      p = d.indexOf(Number(e.dataset.index)),
      u = d[p + c];
    u !== void 0 &&
      ((e.dataset.index = u),
      Yu(e, n, u),
      co(e.querySelector(".ins-body"), () => e.dataset.index === String(u) && ju(e, n, u), c, 14),
      s(u));
  }
  return (
    lS(e, { prev: () => i(-1), next: () => i(1), close: r }),
    { open: a, close: r, step: i, isOpen: o, index: () => (o() ? Number(e.dataset.index) : null) }
  );
}

const fa = [0.5, 1, 1.5, 2];

function zu() {
  const e = fa
    .map(
      (t) =>
        `<button type="button" role="menuitemradio" data-speed="${t}" aria-checked="${t === 1}"><span class="speed-check">${we.check}</span><span>${t}×</span></button>`,
    )
    .join("");
  return `
    <div class="speed-box">
      <button class="btn speed" type="button" aria-haspopup="menu" aria-expanded="false" data-t-title="Playback speed" title="${S("Playback speed")}">
        <span class="speed-label">1×</span>${we.caret}
      </button>
      <div class="speed-menu" role="menu" data-t-label="Playback speed" aria-label="${S("Playback speed")}" hidden>
        <div class="speed-head" ${z("Playback speed")}</div>
        ${e}
      </div>
    </div>
    <button class="btn icon" type="button" data-action="prev" data-t-title="Previous step (←)" title="${S("Previous step (←)")}" data-t-label="Previous step" aria-label="${S("Previous step")}">
      <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M7.8 1.8 L3.6 6 L7.8 10.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
    </button>
    <button class="btn primary toggle" type="button" data-action="toggle" data-t-title="Play / pause (Space)" title="${S("Play / pause (Space)")}">
      <span class="toggle-icon">
        <svg class="icon-playpause" viewBox="0 0 12 14" width="12" height="14" aria-hidden="true"><path class="pp-a"/><path class="pp-b"/></svg>
        ${we.reset.replace("<svg", '<svg class="icon-replay"')}
      </span>
      <span class="toggle-label"></span>
    </button>
    <button class="btn" type="button" data-action="step" data-t-title="One packet at a time (S)" title="${S("One packet at a time (S)")}"><span ${z("STEP")}</span></button>
    <button class="btn" type="button" data-action="reset" data-t-title="Back to the overview (Esc)" title="${S("Back to the overview (Esc)")}" data-t-label="Reset" aria-label="${S("Reset")}">${we.reset}<span class="btn-text" ${z("RESET")}</span></button>`;
}

function Qu(e, t) {
  const s = e.querySelector(".toggle");
  (new ResizeObserver(() => Ju(s)).observe(s),
    e.addEventListener("click", (n) => {
      const o = n.target.closest("[data-action]");
      o && !o.disabled && e.contains(o) && t[o.dataset.action]();
    }),
    dS(e.querySelector(".speed-box"), (n) => t.speed(n)));
}

function dS(e, t) {
  const s = e.querySelector(".speed"),
    n = e.querySelector(".speed-menu"),
    o = () => [...n.querySelectorAll("[data-speed]")],
    a = (i) => !e.contains(i.target) && r(!1);
  function r(i, c = !0) {
    i !== !n.hidden &&
      ((n.hidden = !i),
      s.setAttribute("aria-expanded", i),
      e.classList.toggle("is-open", i),
      i
        ? (c && (o().find((d) => d.getAttribute("aria-checked") === "true") ?? o()[0]).focus(),
          document.addEventListener("pointerdown", a, !0))
        : document.removeEventListener("pointerdown", a, !0));
  }
  (s.addEventListener("click", () => r(n.hidden)),
    n.addEventListener("click", (i) => {
      const c = i.target.closest("[data-speed]");
      c && (t(Number(c.dataset.speed)), r(!1), s.focus());
    }),
    e.addEventListener("keydown", (i) => {
      if (n.hidden) return;
      const c = o(),
        d = c.indexOf(document.activeElement);
      i.key === "ArrowDown" || i.key === "ArrowUp"
        ? (i.preventDefault(), c[(d + (i.key === "ArrowDown" ? 1 : -1) + c.length) % c.length].focus())
        : i.key === "Home" || i.key === "End"
          ? (i.preventDefault(), c[i.key === "Home" ? 0 : c.length - 1].focus())
          : i.key === "Escape"
            ? (i.preventDefault(), r(!1), s.focus())
            : i.key === "Tab" && r(!1, !1);
    }));
}

function Xu(e, t) {
  const s = e.querySelector(".toggle");
  (s.classList.toggle("is-playing", t.playing),
    s.classList.toggle("is-done", t.done && !t.playing),
    Vt(s.querySelector(".toggle-label"), S(t.playing ? "PAUSE" : t.done ? "REPLAY" : "PLAY")),
    (e.querySelector('[data-action="step"]').disabled = t.done),
    (e.querySelector('[data-action="prev"]').disabled = !t.started));
}

function Zu(e, t) {
  (Vt(e.querySelector(".speed-label"), `${t}×`),
    e
      .querySelectorAll(".speed-menu [data-speed]")
      .forEach((s) => s.setAttribute("aria-checked", Number(s.dataset.speed) === t)));
}

function Pa(e) {
  const t = e.querySelector(".toggle-label"),
    s = t.textContent;
  t.style.minWidth = "";
  const n = Math.max(...["PLAY", "PAUSE", "REPLAY"].map((r) => ((t.textContent = S(r)), t.scrollWidth)));
  if (((t.textContent = s), !n)) return;
  t.style.minWidth = `${n}px`;
  const o = e.querySelector(".toggle"),
    a = getComputedStyle(o);
  ((o._need = n + 16 + parseFloat(a.columnGap || 12) + parseFloat(a.paddingLeft) + parseFloat(a.paddingRight) + 2),
    Ju(o));
}

const Ju = (e) =>
    e.classList.toggle(
      "is-iconic",
      getComputedStyle(e).containerType === "inline-size" && e.clientWidth < (e._need ?? 0),
    ),
  hS = [
    [
      "network",
      "NETWORK",
      '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M8 1.8 L14 5 L8 8.2 L2 5 Z M2 8.4 L8 11.6 L14 8.4 M2 11.6 L8 14.8 L14 11.6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>',
    ],
    [
      "sequence",
      "SEQUENCE",
      '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3 1.5 V14.5 M13 1.5 V14.5" stroke="currentColor" stroke-width="1.5" stroke-dasharray="2 2"/><path d="M3 4.5 L12 6.5 M12 6.5 L9.6 7.4 M12 6.5 L10.2 4.6 M13 9.5 L4 11.5 M4 11.5 L5.8 9.6 M4 11.5 L6.4 12.4" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round"/></svg>',
    ],
  ];

function pS() {
  const e = hS
    .map(
      ([t, s, n], o) =>
        `<button type="button" role="tab" data-view="${t}" aria-selected="${o === 0}" class="${o === 0 ? "is-active" : ""}">${n}<span ${z(s)}</span></button>`,
    )
    .join("");
  return `
  <section class="panel simulation">
    ${kw()}
    ${Hw()}
    <div class="view-switch" role="tablist" data-t-label="View" aria-label="${S("View")}" data-t-title="Switch view (V)" title="${S("Switch view (V)")}">${e}<i class="view-indicator"></i></div>
    <div class="stage-controls" role="group" data-t-label="Playback" aria-label="${S("Playback")}">${zu()}</div>
    ${sS()}
  </section>`;
}

const e0 = "protocol-explorer:view",
  uS = () => {
    try {
      return localStorage.getItem(e0);
    } catch {
      return null;
    }
  };

function fS(e, t = () => {}) {
  const s = e.querySelector(".view-indicator");
  function n(r, i = !0) {
    if (
      (e.classList.toggle("is-sequence", r === "sequence"),
      e.querySelectorAll(".view-switch button").forEach((c) => {
        const d = c.dataset.view === r;
        (c.classList.toggle("is-active", d),
          c.setAttribute("aria-selected", d),
          d && ((s.style.left = `${c.offsetLeft}px`), (s.style.width = `${c.offsetWidth}px`)));
      }),
      t(r),
      i)
    )
      try {
        localStorage.setItem(e0, r);
      } catch {}
  }
  (e.querySelector(".view-switch").addEventListener("click", (r) => {
    const i = r.target.closest("button");
    i && n(i.dataset.view);
  }),
    n(uS() === "sequence" ? "sequence" : "network", !1),
    requestAnimationFrame(() => s.classList.add("is-ready")));
  const o = () => {
      const r = e.querySelector(".view-switch button.is-active");
      ((s.style.transition = "none"),
        (s.style.left = `${r.offsetLeft}px`),
        (s.style.width = `${r.offsetWidth}px`),
        s.offsetWidth,
        (s.style.transition = ""));
    },
    a = new ResizeObserver(o);
  return (
    e.querySelectorAll(".view-switch button").forEach((r) => a.observe(r)),
    {
      toggle: () => n(e.classList.contains("is-sequence") ? "network" : "sequence"),
      view: () => (e.classList.contains("is-sequence") ? "sequence" : "network"),
    }
  );
}

const Jh = (e, t) => S(e.labels?.[t]?.[0] ?? ow[t]),
  mS =
    '<svg class="pill-lock" viewBox="0 0 12 14" width="10" height="12" aria-hidden="true"><path d="M3 6.5 V4.5 a3 3 0 0 1 6 0 V6.5" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="1.5" y="6.5" width="9" height="6.5" rx="1.3" fill="currentColor"/></svg>',
  t0 = (e) => e.map(([t, s]) => `<div><dt>${M(as(S(t)))}</dt><dd>${M(S(s))}</dd></div>`).join("");

function yS() {
  return `
  <section class="panel overview">
    <div class="panel-head bar">
      <h2 class="panel-title sm"></h2>
      <button class="back-btn" type="button" hidden>${we.back}<span ${z("OVERVIEW")}</span></button>
    </div>

    <div class="overview-stage">
      <div class="overview-body" data-view="overview">
        <div class="overview-name">
          <h3></h3>
          <span class="badge"><i></i><span ${z("ACTIVE")}</span></span>
        </div>
        <p class="overview-full"></p>
        <p class="overview-desc"></p>
        <dl class="facts overview-facts"></dl>
      </div>

      <div class="overview-body explain" data-view="step" hidden aria-live="polite">
        <div class="explain-label"></div>
        <h3 class="explain-title"></h3>
        <p class="explain-sub"></p>
        <p class="explain-text"></p>
        <div class="explain-packet">
          <div class="explain-packet-clip">
            <div class="explain-packet-card">
              <div class="explain-packet-inner">
                <div class="explain-packet-head"><b></b><span></span></div>
                <div class="explain-payload"></div>
                <div class="explain-meta"></div>
              </div>
            </div>
          </div>
        </div>
        <dl class="facts explain-facts"></dl>
      </div>
    </div>
  </section>`;
}

function wS(e, t) {
  e.querySelector(".back-btn").addEventListener("click", t);
}

function gS(e, t, s) {
  const n = t.steps[e.activeStep],
    o = jr(t),
    a = e.event,
    r = e.started && !e.done && (a?.type === "packet" || a?.type === "stream") && a.step === e.activeStep,
    i = r ? o.indexOf(a.type === "stream" ? a.packets[0] : o.find((c) => c.row === a.row)) + 1 : 0;
  return {
    lesson: t,
    order: s,
    view: e.started ? "step" : "overview",
    title: S(e.started ? (e.done ? "LESSON SUMMARY" : "STEP DETAILS") : "PROTOCOL OVERVIEW"),
    rank: e.started ? (e.done ? t.steps.length : e.activeStep) : -1,
    content: e.done
      ? { label: S("LESSON COMPLETE"), ...t.outro, done: !0 }
      : {
          label: S("STEP {n} OF {total}", { n: e.activeStep + 1, total: t.steps.length }),
          title: n.title,
          desc: n.desc,
          text: n.detail,
          facts: n.facts,
        },
    packet: r ? { number: i, count: a.type === "stream" ? a.packets.length : 1, total: o.length, event: a } : null,
  };
}

function SS(e, t) {
  const s = e.querySelector('[data-view="overview"]');
  ((s.querySelector("h3").textContent = t.name),
    (s.querySelector(".overview-full").textContent = S(t.overview.full)),
    (s.querySelector(".overview-desc").textContent = S(t.overview.description)),
    (s.querySelector(".overview-facts").innerHTML = t0(t.overview.facts)));
}

function TS(e, t) {
  const s = e.querySelector(".explain");
  (s.classList.toggle("is-done", !!t.done),
    (s.querySelector(".explain-label").textContent = t.label),
    (s.querySelector(".explain-title").textContent = as(S(t.title))),
    (s.querySelector(".explain-sub").textContent = S(t.desc)),
    (s.querySelector(".explain-text").textContent = S(t.text)),
    (s.querySelector(".explain-facts").innerHTML = t0(t.facts ?? [])),
    (s.scrollTop = 0));
}

function sc(e, t, s) {
  if (!t) return;
  const n = e.querySelector(".explain-packet"),
    { event: o, number: a, count: r, total: i } = t;
  ((n.dataset.color = o.color), (n.querySelector("b").innerHTML = (o.locked ? mS : "") + M(S(o.label))));
  const c = o.type === "stream" ? [...new Set(o.packets.map((d) => d.to))] : [o.to];
  if (
    ((n.querySelector("span").textContent = as(
      `${Jh(s, o.from)} ${Sn() ? "←" : "→"} ${c.map((d) => Jh(s, d)).join(" + ")}`,
    )),
    (n.querySelector(".explain-payload").textContent = o.payload.map((d) => S(d)).join(`
`)),
    o.type === "stream")
  ) {
    const d = o.packets.filter((T) => T.lost).length,
      p = o.packets.map((T) => T.row.len),
      u = p.every((T) => T === p[0])
        ? `${r} × ${p[0]}`
        : p.every((T) => T.endsWith(" B"))
          ? `${p.map((T) => T.slice(0, -2)).join(" + ")} B`
          : p.join(" + "),
      y = d ? ` · ${S(d === 1 ? "1 LOST" : "{n} LOST", { n: d })}` : o.locked ? ` · ${S("ENCRYPTED")}` : "";
    n.querySelector(".explain-meta").textContent =
      `${S("PACKETS {from}–{to} OF {total}", { from: a, to: a + r - 1, total: i })} · ${uo(u)}${y}`;
  } else {
    const d = o.lost ? ` · ${S("LOST ON THE WAY")}` : o.locked ? ` · ${S("ENCRYPTED")}` : "";
    n.querySelector(".explain-meta").textContent =
      `${S("PACKET {n} OF {total}", { n: a, total: i })} · ${uo(o.row.proto)} · ${uo(o.row.len)}${d}`;
  }
}

function s0(e, t) {
  const s = e.querySelector(".explain-packet"),
    n = s.offsetHeight;
  (s.getAnimations().forEach((a) => a.cancel()), t());
  const o = s.offsetHeight;
  n !== o && !Ne() && s.animate([{ height: `${n}px` }, { height: `${o}px` }], { duration: 420, easing: Ws });
}

const bS = (e, t) => t.packet && s0(e, () => sc(e, t.packet, t.lesson));

function wr(e, t) {
  (SS(e, t.lesson),
    (e.querySelector('[data-view="overview"]').hidden = t.view !== "overview"),
    (e.querySelector('[data-view="step"]').hidden = t.view !== "step"),
    TS(e, t.content),
    sc(e, t.packet, t.lesson),
    e.querySelector(".explain-packet").classList.toggle("is-open", !!t.packet));
}

function vS(e, t) {
  const s = e.querySelector(".back-btn");
  s.hidden === t &&
    ((s.hidden = !t),
    t &&
      !Ne() &&
      s.animate(
        [
          { transform: `translateX(${Sn() ? -14 : 14}px)`, opacity: 0 },
          { transform: "none", opacity: 1 },
        ],
        { duration: 320, easing: Ws },
      ));
}

function kS(e) {
  e._shown = null;
}

function PS(e, t, s, n = 0) {
  const o = gS(t, s, n),
    a = e._shown;
  e._latest = o;
  const r = () => e._latest;
  if ((Vt(e.querySelector(".panel-title"), o.title, !a || o.rank >= a.rank ? 1 : -1), vS(e, o.view === "step"), !a))
    wr(e, o);
  else if (o.lesson !== a.lesson)
    co(e.querySelector(".overview-stage"), () => wr(e, r()), o.order > a.order ? 1 : -1, 32);
  else if (o.view !== a.view) co(e.querySelector(".overview-stage"), () => wr(e, r()), o.view === "step" ? 1 : -1, 32);
  else if (o.view === "step" && o.rank !== a.rank)
    co(e.querySelector(".explain"), () => wr(e, r()), o.rank > a.rank ? 1 : -1);
  else if (o.view === "step" && o.packet?.number !== a.packet?.number) {
    const i = e.querySelector(".explain-packet"),
      c = ["client", "dns"].includes(o.packet?.event.to) && o.packet?.event.from !== "client";
    o.packet && a.packet
      ? co(i.querySelector(".explain-packet-inner"), () => bS(e, r()), c ? 1 : -1, 18)
      : s0(e, () => {
          (o.packet && sc(e, o.packet, o.lesson), i.classList.toggle("is-open", !!o.packet));
        });
  }
  e._shown = o;
}

const AS = (e) => (Pu(S(e)) ? ' dir="ltr" class="is-ltr"' : "");

function ES(e) {
  return jr(e)
    .map(
      ({ color: t, row: s, lost: n }, o) => `
      <tr data-packet="${o}" class="${n ? "is-lost" : ""}" tabindex="0" hidden>
        <td><span class="step-badge ${t}">${o + 1}</span></td>
        <td><bdi dir="ltr">${M(s.time)}</bdi></td>
        <td title="${M(s.src)}"><bdi dir="ltr">${M(s.src)}</bdi></td>
        <td title="${M(s.dst)}"><bdi dir="ltr">${M(s.dst)}</bdi></td>
        <td><bdi dir="ltr">${M(s.proto)}</bdi></td>
        <td title="${M(S(s.info))}"${AS(s.info)}><span ${z(s.info)}</span>${n ? `<span class="lost-chip" ${z("LOST")}</span>` : ""}</td>
        <td><bdi dir="ltr">${M(s.len)}</bdi></td>
      </tr>`,
    )
    .join("");
}

function xS() {
  return `
  <section class="panel packets">
    <div class="panel-head bar">
      <h2 class="panel-title sm" ${z("PACKET FLOW")}</h2>
      <div class="packet-legend" data-t-label="Colour key" aria-label="${S("Colour key")}"></div>
      <div class="packet-actions">${zu()}</div>
    </div>
    <div class="packet-scroll">
      <table class="packet-table">
        <colgroup>
          <col style="width:56px"><col style="width:106px"><col style="width:146px"><col style="width:150px">
          <col style="width:112px"><col><col style="width:74px">
        </colgroup>
        <thead>
          <tr>${["NO.", "TIME", "SOURCE", "DESTINATION", "PROTOCOL", "INFO", "SIZE"].map((e) => `<th ${z(e)}</th>`).join("")}</tr>
        </thead>
        <tbody class="packet-empty-body"><tr class="packet-empty" hidden><td colspan="7" ${z("No packets on the wire yet.")}</td></tr></tbody>
        <tbody class="packet-rows"></tbody>
      </table>
    </div>
  </section>`;
}

function CS(e, t) {
  (Qu(e.querySelector(".packet-actions"), t),
    e.addEventListener("click", (s) => {
      const n = s.target.closest("tr[data-packet]");
      n && !n.hidden && t.inspect(Number(n.dataset.packet));
    }),
    e.addEventListener("keydown", (s) => {
      const n = s.key === "Enter" && s.target.closest("tr[data-packet]");
      n && !n.hidden && t.inspect(Number(n.dataset.packet));
    }));
}

const n0 = (e) => (e.hidden ? 0 : Number(getComputedStyle(e).opacity));

function ep(e, t = 0) {
  const s = n0(e);
  ((e.dataset.shown = "1"),
    e.getAnimations().forEach((n) => n.cancel()),
    (e.hidden = !1),
    !(Ne() || s === 1) &&
      e.animate(
        [
          { opacity: s, transform: `translateY(${10 * (1 - s)}px)` },
          { opacity: 1, transform: "none" },
        ],
        { duration: 360, delay: s > 0 ? 0 : t, easing: Ws, fill: "backwards" },
      ));
}

function gl(e) {
  const t = n0(e),
    s = e.hidden ? "none" : getComputedStyle(e).transform;
  if (((e.dataset.shown = "0"), e.getAnimations().forEach((o) => o.cancel()), Ne() || t === 0)) return (e.hidden = !0);
  const n = e.animate(
    [
      { opacity: t, transform: s },
      { opacity: 0, transform: s },
    ],
    { duration: 180 * t, fill: "forwards" },
  );
  n.onfinish = () => {
    (e.dataset.shown === "0" && (e.hidden = !0), n.cancel());
  };
}

const Sl = (e) =>
  (e.legend ?? [])
    .map(([t, s]) =>
      t
        ? `<span class="legend-item"><i class="legend-dot step-badge ${t}"></i>${M(S(s))}</span>`
        : `<span class="legend-note">${M(S(s))}</span>`,
    )
    .join("");

function $S(e, t) {
  const s = e.querySelector(".packet-rows"),
    n = e.querySelector(".packet-legend"),
    o = !e.dataset.lesson;
  ((e.dataset.lesson = t.id), o ? (n.innerHTML = Sl(t)) : co(n, () => (n.innerHTML = Sl(t)), 1, 16));
  const a = [...s.children].filter((i) => !i.hidden),
    r = () => {
      e.dataset.lesson === t.id &&
        ((s.innerHTML = ES(t)),
        (s.dataset.lesson = t.id),
        (e.querySelector(".packet-scroll").scrollTop = 0),
        e._latest && o0(e, e._latest));
    };
  if (!a.length || Ne()) return r();
  (a.forEach(gl), setTimeout(r, 200));
}

function o0(e, t) {
  if (e.querySelector(".packet-rows").dataset.lesson !== e.dataset.lesson) return;
  const s = [...e.querySelectorAll("tr[data-packet]")],
    n = s.map((c, d) => !t.started || t.packets[d] !== "future"),
    o = s.filter((c, d) => n[d] && c.dataset.shown !== "1"),
    a = s.filter((c, d) => !n[d] && c.dataset.shown === "1");
  if (
    (a.forEach(gl),
    o.forEach((c, d) => ep(c, (a.length ? 200 : 0) + (o.length > 1 ? d * 35 : 0))),
    s.forEach((c, d) => c.classList.toggle("is-current", t.started && t.packets[d] === "current")),
    t.started && o.length === 1)
  ) {
    const c = e.querySelector(".packet-scroll");
    requestAnimationFrame(() => c.scrollTo({ top: c.scrollHeight, behavior: "smooth" }));
  }
  !t.started && o.length && e.querySelector(".packet-scroll").scrollTo({ top: 0, behavior: "smooth" });
  const r = e.querySelector(".packet-empty"),
    i = t.started && !n.some(Boolean);
  (i && r.dataset.shown !== "1" && ep(r, a.length ? 220 : 0), !i && r.dataset.shown === "1" && gl(r));
}

function LS(e, t, s) {
  ((e._latest = t), e.dataset.lesson !== s.id ? $S(e, s) : o0(e, t), Xu(e.querySelector(".packet-actions"), t));
}

function IS(e, t) {
  ((e.querySelector(".packet-legend").innerHTML = Sl(t)),
    nc(e),
    e.querySelectorAll("tr[data-packet] td[title]").forEach((s) => {
      const n = s.querySelector("[data-t]");
      if (!n) return;
      const o = S(n.dataset.t);
      s.title = o;
      const a = Pu(o);
      (s.classList.toggle("is-ltr", a), a ? (s.dir = "ltr") : s.removeAttribute("dir"));
    }));
}
