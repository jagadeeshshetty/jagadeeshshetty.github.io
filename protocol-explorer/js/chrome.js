// Page chrome: top bar, OSI layer meter, language and theme menus, shortcuts dialog, search palette, protocol list.
// Ported from the reference's build; see AGENTS.md for how the files fit together.
"use strict";

const z = (e, t = !1) => `data-t="${M(e)}"${t ? " data-t-upper" : ""}>${M(t ? as(S(e)) : S(e))}`,
  hr = (e) => `data-t-tip="${M(e)}" data-tip="${M(S(e))}"`;

function zl(e, t) {
  ((e.dataset.tTip = t), (e.dataset.tip = S(t)));
}

function oy(e) {
  (e.querySelectorAll("[data-t]").forEach((t) => {
    const s = S(t.dataset.t);
    t.textContent = t.hasAttribute("data-t-upper") ? as(s) : s;
  }),
    e.querySelectorAll("[data-t-title]").forEach((t) => (t.title = S(t.dataset.tTitle))),
    e.querySelectorAll("[data-t-label]").forEach((t) => t.setAttribute("aria-label", S(t.dataset.tLabel))),
    e.querySelectorAll("[data-t-tip]").forEach((t) => (t.dataset.tip = S(t.dataset.tTip))),
    e.querySelectorAll("[data-t-placeholder]").forEach((t) => (t.placeholder = S(t.dataset.tPlaceholder))));
}

async function ay(e) {
  const t = qt.find((a) => a.code === e);
  if (!t?.load) return null;
  const { strings: s, patterns: n = [], post: o } = (await t.load()).default;
  return { strings: s, patterns: n, post: o };
}

let hh = 0;

async function Au(e, t = !0) {
  const s = ++hh,
    n = qt.some((r) => r.code === e) ? e : "en",
    o = await ay(n);
  if (s !== hh) return;
  ((ao = o), (Wr = n));
  const a = qt.find((r) => r.code === n);
  if (((document.documentElement.lang = a.html), (document.documentElement.dir = a.dir ?? "ltr"), t))
    try {
      localStorage.setItem(vu, n);
    } catch {}
  ku.forEach((r) => r(n));
}

const ry = (e) => ku.add(e);

function iy(e = navigator.languages?.length ? navigator.languages : [navigator.language]) {
  for (const t of e) {
    const s = String(t || "").toLowerCase(),
      [n] = s.split("-");
    if (n === "en") return "en";
    if (n === "zh") return /-(tw|hk|mo|hant)\b/.test(s) ? "zh-TW" : "zh";
    const o = { iw: "he", in: "id" }[n] ?? n;
    if (qt.some((a) => a.code === o)) return o;
  }
  return "en";
}

async function ly() {
  let e = null;
  try {
    e = localStorage.getItem(vu);
  } catch {}
  const t = e ?? iy();
  t && t !== "en" && (await Au(t, !1).catch(() => {}));
}

const cy = `
<svg class="logo-cube" viewBox="0 0 64 64" aria-hidden="true">
  <g fill="currentColor" stroke="var(--bg)" stroke-width="2.4" stroke-linejoin="round">
    <path d="M32 3 L58 16.5 L32 30 L6 16.5 Z" />
    <path d="M6 16.5 L32 30 L32 45.5 L6 32 Z" />
    <path d="M58 16.5 L32 30 L32 45.5 L58 32 Z" />
    <path d="M6 32 L32 45.5 L32 61 L6 47.5 Z" />
    <path d="M58 32 L32 45.5 L32 61 L58 47.5 Z" />
  </g>
</svg>`;

function dy() {
  const e = Ts.map((t, s) => `<span class="learning-seg"><i style="--i:${s}"></i></span>`).join("");
  return `
  <div class="learning">
    <div class="learning-head">
      <span class="learning-label" ${z("LEARNING PROGRESS")}</span>
      <span class="learning-value"></span>
    </div>
    <div class="learning-bars" role="img">${e}</div>
    <div class="learning-sub"><span class="learning-done"></span> / ${Ts.length} <span ${z("COMPLETE")}</span> <span class="dot">·</span> <span class="learning-active"></span> <span ${z("IN PROGRESS")}</span></div>
  </div>`;
}

function Ql(e, t) {
  const s = Ts.map((a) => ({ name: a.name, value: Qm(t[a.id]), status: Or(t[a.id]) })).sort(
      (a, r) => r.value - a.value,
    ),
    n = Math.round((s.reduce((a, r) => a + r.value, 0) / s.length) * 100),
    o = e.querySelector(".learning");
  (o.querySelectorAll(".learning-seg").forEach((a, r) => {
    const i = s[r];
    (a.classList.toggle("partial", i.value > 0 && i.value < 1),
      (a.title = `${i.name}: ${Math.round(i.value * 100)}%`),
      (a.firstElementChild.style.width = `${i.value * 100}%`));
  }),
    o.querySelector(".learning-bars").setAttribute("aria-label", S("{pct}% complete", { pct: n })),
    Vt(o.querySelector(".learning-value"), `${n}%`),
    Vt(o.querySelector(".learning-done"), String(s.filter((a) => a.status === "done").length)),
    Vt(o.querySelector(".learning-active"), String(s.filter((a) => a.status === "progress").length)));
}

function hy() {
  return `
  <a class="credit" href="https://x.com/DilumSanjaya" target="_blank" rel="noopener noreferrer" data-t-title="Dilum Sanjaya on X" title="${S("Dilum Sanjaya on X")}">
    <span class="credit-label" ${z("DESIGNED BY")}</span>
    <span class="credit-name">
      <svg class="credit-x" viewBox="0 0 24 24" width="13" height="13" aria-hidden="true"><path fill="currentColor" d="M17.75 3h3.07l-6.71 7.67L22 21h-6.18l-4.84-6.33L5.44 21H2.37l7.18-8.2L2 3h6.33l4.38 5.79L17.75 3Zm-1.08 16.18h1.7L7.4 4.73H5.58l11.09 14.45Z"/></svg>
      DilumSanjaya
    </span>
  </a>`;
}

const dl = Math.ceil(qt.length / 2);

function Eu(e) {
  try {
    const t = qt.find((n) => n.code === Ta()).html,
      s = new Intl.DisplayNames([t, "en"], { type: "language", languageDisplay: "standard" }).of(e.tag ?? e.code);
    return s.charAt(0).toLocaleUpperCase(t) + s.slice(1);
  } catch {
    return "";
  }
}

function py() {
  const e = qt
    .map(
      (t) => `<button type="button" role="menuitemradio" data-lang="${t.code}" aria-checked="${t.code === Ta()}">
      <span class="lang-badge" aria-hidden="true"><span class="lang-short" lang="${t.html}">${t.badge ?? t.short}</span>${we.check}</span>
      <span class="lang-names"><span class="lang-native" lang="${t.html}">${t.name}</span><span class="lang-local">${M(Eu(t))}</span></span>
    </button>`,
    )
    .join("");
  return `
  <div class="lang">
    <button class="menu-btn" type="button" aria-haspopup="menu" aria-expanded="false" data-t-label="Language" aria-label="${S("Language")}" data-t-title="Language" title="${S("Language")}">
      ${we.globe}<span class="lang-code">${qt.find((t) => t.code === Ta()).short}</span>${we.caret}
    </button>
    <div class="lang-menu" role="menu" hidden>
      <div class="lang-head" aria-hidden="true" ${z("Language")}</div>
      <div class="lang-grid" role="none" style="--rows: ${dl}">${e}</div>
    </div>
  </div>`;
}

function uy(e, t) {
  const s = e.querySelector(".lang"),
    n = s.querySelector(".menu-btn"),
    o = s.querySelector(".lang-menu"),
    a = () => [...o.querySelectorAll("[data-lang]")];
  function r(c, d = !0) {
    c !== !o.hidden &&
      ((o.hidden = !c),
      n.setAttribute("aria-expanded", c),
      c
        ? (d && (a().find((p) => p.getAttribute("aria-checked") === "true") ?? a()[0]).focus(),
          document.addEventListener("pointerdown", i, !0))
        : document.removeEventListener("pointerdown", i, !0));
  }
  const i = (c) => !s.contains(c.target) && r(!1, !1);
  (n.addEventListener("click", () => r(o.hidden, !0)),
    o.addEventListener("click", async (c) => {
      const d = c.target.closest("[data-lang]");
      if (d && (r(!1), n.focus(), d.dataset.lang !== Ta())) {
        s.classList.add("is-loading");
        try {
          await t(d.dataset.lang);
        } finally {
          s.classList.remove("is-loading");
        }
      }
    }),
    s.addEventListener("keydown", (c) => {
      if (o.hidden) return;
      const d = a(),
        p = d.indexOf(document.activeElement);
      if (c.key === "ArrowDown" || c.key === "ArrowUp")
        (c.preventDefault(), d[(p + (c.key === "ArrowDown" ? 1 : -1) + d.length) % d.length].focus());
      else if (c.key === "ArrowRight" || c.key === "ArrowLeft") {
        c.preventDefault();
        const u = (c.key === "ArrowRight") != (document.documentElement.dir === "rtl") ? dl : -dl;
        d[Math.min(d.length - 1, Math.max(0, p + u))].focus();
      } else
        c.key === "Home" || c.key === "End"
          ? (c.preventDefault(), d[c.key === "Home" ? 0 : d.length - 1].focus())
          : c.key === "Escape"
            ? (c.preventDefault(), r(!1), n.focus())
            : c.key === "Tab" && r(!1, !1);
    }));
}

function fy(e) {
  const t = Ta();
  ((e.querySelector(".lang-code").textContent = qt.find((s) => s.code === t).short),
    e.querySelectorAll(".lang-menu [data-lang]").forEach((s) => {
      (s.setAttribute("aria-checked", s.dataset.lang === t),
        (s.querySelector(".lang-local").textContent = Eu(qt.find((n) => n.code === s.dataset.lang))));
    }));
}

function my(e) {
  (fy(e),
    e
      .querySelectorAll(".osi-chips span")
      .forEach((t, s) => (t.title = S("Layer {n}: {name}", { n: s + 1, name: S(Xl[s]) }))),
    delete e.dataset.lesson);
}

const Xl = ["Physical", "Data Link", "Network", "Transport", "Session", "Presentation", "Application"];

function Vr(e) {
  Cu(e.querySelector(".topbar .now-step"));
  const t = e.querySelector(".brand-text h1"),
    s = e.querySelector(".brand-text p");
  if (!t?.offsetWidth || !s) return;
  s.style.letterSpacing = s.style.fontSize = "";
  const n = hl,
    o = n(t),
    a = n(s);
  if (a <= o) return;
  const r = getComputedStyle(s),
    i = parseFloat(r.fontSize),
    c = parseFloat(r.letterSpacing) / i,
    d = 0.02;
  s.style.letterSpacing = `${d}em`;
  const p = n(s);
  p <= o ? (s.style.letterSpacing = `${c - ((a - o) / (a - p)) * (c - d)}em`) : (s.style.fontSize = `${(i * o) / p}px`);
}

function yy() {
  return `
  <div class="now">
    <div class="now-label" ${z("NOW LEARNING")}</div>
    <div class="now-title"><span class="now-name"></span></div>
    <div class="now-progress">
      <span class="now-dots"></span>
      <span class="now-step"></span>
    </div>
  </div>`;
}

function wy() {
  const e = Xl.map(
    (t, s) => `<span data-layer="${s + 1}" title="${S("Layer {n}: {name}", { n: s + 1, name: S(t) })}">${s + 1}</span>`,
  ).join("");
  return `
  <div class="osi">
    <div class="osi-head">
      <span class="osi-label" ${z("OSI LAYER")}</span>
      <span class="osi-name"></span>
    </div>
    <div class="osi-chips"><i class="osi-marker"></i>${e}</div>
  </div>`;
}

const xu = /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent) ? "⌘" : "Ctrl";

function gy() {
  return `
  <div class="view-tools" role="group" data-t-label="View" aria-label="${S("View")}">
    <button class="tool-btn list-btn" type="button" aria-expanded="true" aria-controls="protocols" data-t-label="Protocol list" aria-label="${S("Protocol list")}" ${hr("Hide the protocol list (L)")}>${we.list}</button>
    <button class="tool-btn focus-btn" type="button" aria-pressed="false" data-t-label="Diagram only" aria-label="${S("Diagram only")}" ${hr("Diagram only (D)")}>${we.layout}</button>
    <button class="tool-btn fullscreen-btn" type="button" aria-pressed="false" data-t-label="Fullscreen" aria-label="${S("Fullscreen")}" ${hr("Fullscreen (F)")}>
      <span class="swap-icon">${we.expand.replace("<svg", '<svg class="icon-expand"')}${we.collapse.replace("<svg", '<svg class="icon-collapse"')}</span>
    </button>
    <button class="tool-btn keys-btn" type="button" aria-haspopup="dialog" data-t-label="Keyboard shortcuts" aria-label="${S("Keyboard shortcuts")}" ${hr("Keyboard shortcuts (?)")}>${we.keyboard}</button>
  </div>`;
}

function Sy() {
  return `
  <button class="search-btn" type="button" aria-haspopup="dialog" data-t-label="Search protocols" aria-label="${S("Search protocols")}">
    ${we.search}<span class="search-text" ${z("Search protocols")}</span><kbd class="search-kbd">${xu} K</kbd>
  </button>`;
}

function Ty() {
  return `
  <header class="topbar is-lean">
    <button class="drawer-btn" type="button" data-t-label="Protocols" aria-label="${S("Protocols")}" aria-expanded="false" aria-controls="protocols">${we.menu}<span ${z("PROTOCOLS")}</span></button>
    <div class="brand">
      <div class="logo-frame">
        <span class="corner tl"></span><span class="corner tr"></span>
        <span class="corner bl"></span><span class="corner br"></span>
        ${cy}
      </div>
      <div class="brand-text">
        <h1>PROTOCOL <em>EXPLORER</em></h1>
        <p ${z("LEARN HOW THE INTERNET WORKS")}</p>
      </div>
    </div>

    <span class="topbar-sep"></span>
    ${yy()}
    <span class="topbar-sep"></span>
    ${wy()}

    <div class="topbar-tools">
      ${Sy()}
      ${gy()}
      <span class="topbar-sep"></span>
      ${dy()}
      <span class="topbar-sep"></span>
      ${hy()}
      <span class="topbar-sep"></span>
      ${py()}
      <div class="theme-toggle" role="group" data-t-label="Theme" aria-label="${S("Theme")}">
        <button type="button" data-theme-choice="light" aria-pressed="false" data-t-label="Light mode" aria-label="${S("Light mode")}" data-t-title="Light mode" title="${S("Light mode")}">${we.sun}</button>
        <button type="button" data-theme-choice="dark" aria-pressed="false" data-t-label="Dark mode" aria-label="${S("Dark mode")}" data-t-title="Dark mode" title="${S("Dark mode")}">${we.moon}</button>
      </div>
    </div>
  </header>`;
}

function by(e, t) {
  const s = e.dataset.layer ? Number(e.dataset.layer) : null;
  ((e.dataset.lesson = t.id),
    (e.dataset.layer = t.layer),
    Vt(e.querySelector(".now-name"), `${t.name} · ${as(S(t.title))}`),
    Vt(e.querySelector(".osi-name"), as(S(Xl[t.layer - 1])), s && t.layer < s ? -1 : 1));
  const n = e.querySelector(".now-dots");
  (n.children.length !== t.steps.length && (n.innerHTML = t.steps.map(() => "<i></i>").join("")),
    n.style.setProperty("--dots", t.steps.length));
  const o = e.querySelector(`.osi-chips [data-layer="${t.layer}"]`);
  (e.querySelectorAll(".osi-chips span").forEach((a) => a.classList.toggle("is-active", a === o)),
    ph(e),
    s === null &&
      (requestAnimationFrame(() => e.querySelector(".osi-marker").classList.add("is-ready")),
      new ResizeObserver(() => ph(e, !1)).observe(e.querySelector(".osi-chips"))));
}

function ph(e, t = !0) {
  const s = e.querySelector(".osi-chips .is-active"),
    n = e.querySelector(".osi-marker");
  !s ||
    !s.offsetWidth ||
    (t || (n.style.transition = "none"),
    (n.style.left = `${s.offsetLeft}px`),
    (n.style.width = `${s.offsetWidth}px`),
    t || requestAnimationFrame(() => n.style.removeProperty("transition")));
}

function vy(e, t, s) {
  (e.dataset.lesson !== s.id && by(e, s),
    e.querySelectorAll(".now-dots i").forEach((a, r) => (a.className = `is-${t.steps[r]}`)));
  const n = s.steps[t.activeStep],
    o = t.done
      ? S("LESSON COMPLETE")
      : t.started
        ? S("STEP {n}/{total} · {title}", { n: t.activeStep + 1, total: s.steps.length, title: as(S(n.title)) })
        : S("OVERVIEW · {n} STEPS", { n: s.steps.length });
  Vt(e.querySelector(".now-step"), o, t.started ? 1 : -1, Cu);
}

function Cu(e) {
  if (!e) return;
  e.style.letterSpacing = e.style.flexShrink = "";
  const t = e.getBoundingClientRect().width - 0.5,
    s = hl(e);
  if (t <= 0 || s <= t) return;
  const n = getComputedStyle(e).letterSpacing;
  e.style.letterSpacing = "0px";
  const o = hl(e);
  ((e.style.letterSpacing = o >= t ? "0px" : `calc(${n} * ${(t - o) / (s - o)})`), o < t && (e.style.flexShrink = "0"));
}

const hl = (e) => {
    const t = document.createRange();
    return (t.selectNodeContents(e), t.getBoundingClientRect().width);
  },
  pl = "protocol-explorer:theme",
  ky = window.matchMedia("(prefers-color-scheme: dark)"),
  Py = { light: "#fdfdfe", dark: "#0b1020" };

function ul(e, t) {
  let s = null;
  try {
    s = localStorage.getItem(pl);
  } catch {}
  if (s) for (const n of document.querySelectorAll('meta[name="theme-color"]')) n.content = Py[t];
  e.querySelectorAll("[data-theme-choice]").forEach((n) => {
    const o = n.dataset.themeChoice === t;
    (n.classList.toggle("is-active", o), n.setAttribute("aria-pressed", o));
  });
}

let pr = null,
  Hs = null;

function uh(e, t, s) {
  const n = document.documentElement;
  if ((pr ?? n.dataset.theme) === t) return ul(e, t);
  ((pr = t), Hs && (Hs.reveal?.cancel(), Hs.transition.skipTransition(), (Hs = null)));
  const o = () => {
    ((n.dataset.theme = pr), ul(e, pr));
  };
  if (!s || !document.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return o();
  const a = s.getBoundingClientRect(),
    r = a.left + a.width / 2,
    i = a.top + a.height / 2,
    c = Math.hypot(Math.max(r, innerWidth - r), Math.max(i, innerHeight - i)),
    d = (Hs = { transition: document.startViewTransition(o), reveal: null });
  (d.transition.ready.then(
    () => {
      Hs === d &&
        (d.reveal = n.animate(
          { clipPath: [`circle(0px at ${r}px ${i}px)`, `circle(${c}px at ${r}px ${i}px)`] },
          { duration: 650, easing: "cubic-bezier(0.16, 1, 0.3, 1)", pseudoElement: "::view-transition-new(root)" },
        ));
    },
    () => {},
  ),
    d.transition.finished.finally(() => {
      Hs === d && (Hs = null);
    }));
}

function Ay(e) {
  (ul(e, document.documentElement.dataset.theme),
    e.querySelector(".theme-toggle").addEventListener("click", (t) => {
      const s = t.target.closest("[data-theme-choice]");
      if (s) {
        try {
          localStorage.setItem(pl, s.dataset.themeChoice);
        } catch {}
        uh(e, s.dataset.themeChoice, s);
      }
    }),
    ky.addEventListener("change", (t) => {
      let s = null;
      try {
        s = localStorage.getItem(pl);
      } catch {}
      s || uh(e, t.matches ? "dark" : "light");
    }));
}

function Ey(e) {
  e.querySelector(".theme-toggle [data-theme-choice]:not(.is-active)")?.click();
}

const $u = (e) =>
  e.addEventListener("click", (t) => {
    t.target === e && e.close();
  });

function xy() {
  return `
  <dialog class="dialog shortcuts" aria-labelledby="shortcuts-title">
    <div class="dialog-head">
      <h2 class="dialog-title" id="shortcuts-title" ${z("KEYBOARD SHORTCUTS")}</h2>
      <button class="dialog-close" type="button" data-t-label="Close" aria-label="${S("Close")}">${we.close}</button>
    </div>
    <div class="shortcuts-body" tabindex="-1" autofocus></div>
    <p class="dialog-foot"></p>
  </dialog>`;
}

const ua = (e) => `<kbd>${M(e)}</kbd>`;

function Cy(e) {
  const [t, s] = Sn() ? ["←", "→"] : ["→", "←"];
  return [
    [
      "Playback",
      [
        [[["Space"]], "Play or pause"],
        [[[t]], "Next step"],
        [[[s]], "Previous step"],
        [[["S"]], "One packet at a time"],
        [[["1"], ["9"]], "Go to step 1 to 9", "–"],
        [[["["], ["]"]], "Slower, faster"],
        [[["Esc"]], "Back to the overview"],
      ],
    ],
    [
      "View",
      [
        [[["V"]], "Network or sequence view"],
        [[["D"]], "Diagram only"],
        [[["L"]], "Show or hide the protocol list"],
        [[["F"]], "Fullscreen"],
        [[["T"]], "Light or dark theme"],
      ],
    ],
    [
      "Find",
      [
        [[[e, "K"], ["/"]], "Search protocols and steps"],
        [[["N"], ["P"]], "Next or previous protocol"],
        [[["?"]], "These shortcuts"],
      ],
    ],
    [
      "Packet inspector",
      [
        [[[s], [t]], "Previous or next packet"],
        [[["Esc"]], "Close it"],
      ],
    ],
  ];
}

function $y(e) {
  return Cy(e)
    .map(
      ([t, s]) => `
      <section class="shortcut-group">
        <h3>${M(as(S(t)))}</h3>
        <dl>${s.map(([n, o, a = "/"]) => `<div><dt>${n.map((r) => r.map(ua).join('<span class="kbd-plus">+</span>')).join(`<span class="kbd-or">${a}</span>`)}</dt><dd>${M(S(o))}</dd></div>`).join("")}</dl>
      </section>`,
    )
    .join("");
}

function Ly(e, t) {
  return (
    $u(e),
    e.querySelector(".dialog-close").addEventListener("click", () => e.close()),
    {
      open() {
        ((e.querySelector(".shortcuts-body").innerHTML = $y(t)),
          (e.querySelector(".dialog-foot").innerHTML = M(S("Press {key} any time to see these again.")).replace(
            "{key}",
            ua("?"),
          )),
          e.open || e.showModal());
      },
      isOpen: () => e.open,
    }
  );
}

function Iy() {
  return `
  <dialog class="dialog palette" data-t-label="Search protocols" aria-label="${S("Search protocols")}">
    <div class="palette-field">
      ${we.search}
      <input class="palette-input" type="text" role="combobox" aria-expanded="true" aria-controls="palette-list" aria-autocomplete="list" autocomplete="off" spellcheck="false" data-t-placeholder="Search protocols and steps" placeholder="${S("Search protocols and steps")}">
      <kbd class="palette-esc">Esc</kbd>
    </div>
    <ul class="palette-list" id="palette-list" role="listbox"></ul>
    <p class="palette-empty" hidden ${z("Nothing matches.")}</p>
    <div class="palette-foot">
      <span>${ua("↑")}${ua("↓")} <span ${z("to move")}</span></span>
      <span>${ua("Enter")} <span ${z("to open")}</span></span>
    </div>
  </dialog>`;
}

const Lu = (e) => String(e).toLocaleLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""),
  Ry = { core: "CORE", application: "APPLICATION", security: "SECURITY" };

function Ny(e, t) {
  const s = [];
  e.forEach((n, o) => {
    const a = t[n.id];
    if (!a) return;
    const r = (i) => [S(i), i];
    (s.push({
      kind: "lesson",
      id: n.id,
      order: o,
      name: n.name,
      sub: S(n.full),
      tag: S(Ry[n.group]),
      fields: [[n.name, 12], [n.id, 8], ...r(n.full).map((i) => [i, 5]), ...r(a.title).map((i) => [i, 5])],
    }),
      a.steps.forEach((i, c) =>
        s.push({
          kind: "step",
          id: n.id,
          step: c,
          order: o,
          name: n.name,
          title: S(i.title),
          sub: S(i.desc),
          fields: [...r(i.title).map((d) => [d, 4]), ...r(i.desc).map((d) => [d, 2]), [n.name, 3]],
        }),
      ));
  });
  for (const n of s) n.fields = n.fields.map(([o, a]) => [Lu(o), a]);
  return s;
}

function Dy(e, t) {
  let s = 0;
  for (const n of t) {
    let o = 0;
    for (const [a, r] of e.fields) {
      const i = a.indexOf(n);
      if (i < 0) continue;
      const c = r * (i === 0 ? 3 : /[\s\-/(·.]/.test(a[i - 1]) ? 2 : 1);
      c > o && (o = c);
    }
    if (!o) return 0;
    s += o;
  }
  return s + (e.kind === "lesson" ? 4 : 0);
}

function Oy(e, t, s) {
  const n =
    e.kind === "lesson"
      ? `<span class="pal-name">${M(e.name)}</span><span class="pal-sub">${M(e.sub)}</span><span class="pal-tag">${M(e.tag)}</span>`
      : `<span class="pal-name">${M(e.name)} <span class="pal-step">${M(S("STEP {n}", { n: e.step + 1 }))}</span></span><span class="pal-sub"><b>${M(e.title)}</b> · ${M(e.sub)}</span>`;
  return `<li class="pal-option is-${e.kind}${t === s ? " is-active" : ""}" id="pal-${t}" role="option" aria-selected="${t === s}" data-index="${t}">${n}</li>`;
}

function My(e, { protocols: t, lessons: s, choose: n }) {
  const o = e.querySelector(".palette-input"),
    a = e.querySelector(".palette-list"),
    r = e.querySelector(".palette-empty");
  let i = [],
    c = [],
    d = 0;
  function p() {
    const T = Lu(o.value).split(/\s+/).filter(Boolean);
    ((c = T.length
      ? i
          .map((m) => ({ e: m, s: Dy(m, T) }))
          .filter((m) => m.s > 0)
          .sort((m, w) => w.s - m.s || m.e.order - w.e.order || (m.e.step ?? -1) - (w.e.step ?? -1))
          .slice(0, 40)
          .map((m) => m.e)
      : i.filter((m) => m.kind === "lesson")),
      (d = 0),
      (a.innerHTML = c.map((m, w) => Oy(m, w, d)).join("")),
      (r.hidden = c.length > 0),
      o.setAttribute("aria-activedescendant", c.length ? "pal-0" : ""),
      (a.scrollTop = 0));
  }
  function u(T, m = !0) {
    c.length &&
      ((d = (T + c.length) % c.length),
      a.querySelectorAll(".pal-option").forEach((w) => {
        const k = Number(w.dataset.index) === d;
        (w.classList.toggle("is-active", k),
          w.setAttribute("aria-selected", k),
          k && m && w.scrollIntoView({ block: "nearest" }));
      }),
      o.setAttribute("aria-activedescendant", `pal-${d}`));
  }
  function y(T) {
    const m = c[T];
    m && (e.close(), n(m.id, m.kind === "step" ? m.step : null));
  }
  return (
    o.addEventListener("input", p),
    o.addEventListener("keydown", (T) => {
      T.key === "ArrowDown" || T.key === "ArrowUp"
        ? (T.preventDefault(), u(d + (T.key === "ArrowDown" ? 1 : -1)))
        : T.key === "PageDown" || T.key === "PageUp"
          ? (T.preventDefault(), u(Math.max(0, Math.min(c.length - 1, d + (T.key === "PageDown" ? 8 : -8)))))
          : T.key === "Enter" && (T.preventDefault(), y(d));
    }),
    a.addEventListener("pointermove", (T) => {
      const m = T.target.closest(".pal-option");
      m && Number(m.dataset.index) !== d && u(Number(m.dataset.index), !1);
    }),
    a.addEventListener("click", (T) => {
      const m = T.target.closest(".pal-option");
      m && y(Number(m.dataset.index));
    }),
    $u(e),
    {
      open() {
        ((i = Ny(t, s)), (o.value = ""), p(), e.open || e.showModal(), o.focus());
      },
      isOpen: () => e.open,
    }
  );
}

const qy = [
  ["all", "ALL"],
  ["core", "CORE"],
  ["application", "APPLICATION"],
  ["security", "SECURITY"],
];

function Hy(e) {
  return `<div class="steps-wrap"><div class="steps-clip"><ol class="steps">${e.steps
    .map(
      (s, n) => `
      <li class="step" data-step="${n}" style="--i:${n}">
        <button class="step-btn" type="button">
          <span class="step-num"><span>${n + 1}</span>${we.check.replace("<path", '<path pathLength="1"')}</span>
          <span class="step-text">
            <span class="step-title" ${z(s.title, !0)}</span>
            <span class="step-desc" ${z(s.desc)}</span>
          </span>
        </button>
      </li>`,
    )
    .join("")}</ol></div></div>`;
}

function Fy(e) {
  const t = Ts.map((n) => {
      const o = e[n.id];
      return `
      <li class="proto ${o ? "has-lesson" : ""}" data-group="${n.group}" ${o ? `data-lesson="${n.id}"` : ""}>
        <button class="proto-row" type="button" aria-expanded="false">
          <span class="status-dot ${Or(o)}" data-status="${Or(o)}"></span>
          <span class="proto-text">
            <span class="proto-name">${n.name}</span>
            <span class="proto-full" ${z(n.full)}</span>
          </span>
          <span class="proto-chev">${we.chevron}</span>
        </button>
        ${o ? Hy(o) : ""}
      </li>`;
    }).join(""),
    s = qy
      .map(([n, o], a) => {
        const r = n === "all" ? Ts.length : Ts.filter((i) => i.group === n).length;
        return `<button class="tab ${a === 0 ? "is-active" : ""}" type="button" role="tab" aria-selected="${a === 0}" data-group="${n}">
      <span ${z(o)}</span><span class="tab-count">${r}</span>
    </button>`;
      })
      .join("");
  return `
  <aside class="panel sidebar" id="protocols">
    <div class="panel-head">
      <h2 class="panel-title" ${z("INTERNET PROTOCOLS")}</h2>
      <button class="drawer-close" type="button" data-t-label="Close the protocol list" aria-label="${S("Close the protocol list")}" data-t-title="Close (Esc)" title="${S("Close (Esc)")}">${we.close}</button>
    </div>
    <div class="tabs" role="tablist">${s}<span class="tab-indicator"></span></div>
    <ul class="proto-list">${t}</ul>
  </aside>`;
}

function oa(e, t = !0) {
  const s = e.querySelector(".tab.is-active"),
    n = e.querySelector(".tab-indicator");
  (t || (n.style.transition = "none"),
    (n.style.left = `${s.offsetLeft}px`),
    (n.style.width = `${s.offsetWidth}px`),
    !t && (n.offsetWidth, (n.style.transition = "")));
}

function Yr(e) {
  const t = e.querySelector(".sidebar .tabs");
  if (!t?.offsetWidth) return;
  t.style.removeProperty("--tab-fit");
  let s = 1;
  for (let n = 0; n < 5 && t.scrollWidth > t.clientWidth + 0.5; n++)
    ((s *= Math.max(0.85, (t.clientWidth - 1) / t.scrollWidth)), t.style.setProperty("--tab-fit", s.toFixed(3)));
  oa(e.querySelector(".sidebar"), !1);
}

const Uy = "cubic-bezier(0.4, 0, 0.2, 1)",
  Iu = (e) => e.getBoundingClientRect().height / e.offsetHeight || 1;

function Ky(e, t, { rect: s, opacity: n }, o) {
  const a = e.getBoundingClientRect(),
    r = t.cloneNode(!0);
  (r.classList.add("proto-ghost"),
    r.removeAttribute("data-lesson"),
    (r.dataset.ghostOf = t.querySelector(".proto-name").textContent),
    Object.assign(r.style, {
      top: `${(s.top - a.top) / o + e.scrollTop}px`,
      left: `${(s.left - a.left) / o}px`,
      width: `${t.offsetWidth}px`,
    }),
    e.appendChild(r),
    (r.animate([{ opacity: n }, { opacity: 0 }], {
      duration: 60 + 110 * n,
      easing: "ease-in",
      fill: "forwards",
    }).onfinish = () => r.remove()));
}

function By(e, t) {
  const s = e.querySelector(".proto-list"),
    n = [...s.querySelectorAll(":scope > .proto:not(.proto-ghost)")],
    o = Iu(s),
    a = Ne(),
    r = new Map();
  for (const p of n) {
    if (p.hidden) continue;
    const u = p.getBoundingClientRect();
    r.set(p, {
      rect: u,
      top: u.top,
      opacity: Number(getComputedStyle(p).opacity),
      moving: p.getAnimations().length > 0,
    });
  }
  let i = 0;
  for (const p of n) !(t === "all" || p.dataset.group === t) && !p.hidden && !a && (Ky(s, p, r.get(p), o), i++);
  for (const p of n)
    (p.getAnimations().forEach((u) => u.cancel()), (p.hidden = !(t === "all" || p.dataset.group === t)));
  if (a) return;
  const c = [];
  for (const p of n) {
    const u = r.get(p);
    if (p.hidden || !u) continue;
    const y = p.getBoundingClientRect();
    c.push([Math.min(u.top, y.top), Math.max(u.top, y.top) + y.height]);
  }
  let d = 0;
  for (const p of n) {
    if (p.hidden) continue;
    const u = r.get(p);
    if (u) {
      const y = (u.top - p.getBoundingClientRect().top) / o;
      if (Math.abs(y) < 0.5 && u.opacity >= 1) continue;
      p.animate(
        [
          { transform: `translateY(${y}px)`, opacity: u.opacity },
          { transform: "none", opacity: 1 },
        ],
        { duration: 360, delay: u.moving || !i ? 0 : 90, easing: Uy, fill: "backwards" },
      );
    } else {
      const y = p.getBoundingClientRect(),
        T = c.some(([m, w]) => m < y.bottom - 4 && w > y.top + 4 && w - m > y.height + 8);
      p.animate(
        [
          { opacity: 0, transform: "translateY(8px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 300, delay: (T ? 250 : i ? 150 : 70) + d++ * 22, easing: Ws, fill: "backwards" },
      );
    }
  }
}

function _y(e, { onStep: t, onSelect: s }) {
  oa(e);
  const n = new ResizeObserver(() => oa(e, !1));
  (e.querySelectorAll(".tabs, .tab").forEach((o) => n.observe(o)),
    document.fonts.ready.then(() => {
      (oa(e), e.querySelector(".tabs").classList.add("is-ready"));
    }),
    e.addEventListener("click", (o) => {
      const a = o.target.closest(".proto.is-open .step-btn");
      a && t(Number(a.parentElement.dataset.step));
      const r = o.target.closest(".proto.has-lesson > .proto-row");
      r && s(r.parentElement.dataset.lesson);
      const i = o.target.closest(".tab");
      i &&
        !i.classList.contains("is-active") &&
        (e.querySelectorAll(".tab").forEach((c) => {
          (c.classList.toggle("is-active", c === i), c.setAttribute("aria-selected", c === i));
        }),
        oa(e),
        By(e, i.dataset.group));
    }));
}

function Gy(e, t) {
  const s = !e.dataset.lesson;
  e.dataset.lesson = t;
  for (const o of e.querySelectorAll(".proto.has-lesson")) {
    const a = o.dataset.lesson === t;
    a !== o.classList.contains("is-open") &&
      (a &&
        (o.classList.add("instant"),
        o.querySelectorAll(".step").forEach((r) => {
          (r.classList.remove("is-active", "is-done"), r.style.removeProperty("--delay"));
        }),
        o.offsetWidth,
        o.classList.remove("instant")),
      o.classList.toggle("is-active", a),
      o.classList.toggle("is-open", a),
      o.querySelector(".proto-row").setAttribute("aria-expanded", a));
  }
  const n = e.querySelector(`.proto[data-lesson="${t}"]`);
  (clearTimeout(e._reveal),
    e._toTop === t
      ? Ru(e, n)
      : s || (e._reveal = setTimeout(() => e.dataset.lesson === t && Vy(e.querySelector(".proto-list"), n), 460)));
}

function Wy(e, t) {
  const s = e.querySelector(`.proto[data-lesson="${t}"]`);
  s &&
    (s.hidden && e.querySelector('.tab[data-group="all"]').click(),
    clearTimeout(e._reveal),
    e.dataset.lesson === t ? Ru(e, s) : (e._toTop = t));
}

function Ru(e, t) {
  e._toTop = null;
  const s = e.querySelector(".proto-list");
  let n = t.offsetTop,
    o = 0;
  for (const r of s.querySelectorAll(".proto.has-lesson")) {
    const i = r.querySelector(".steps-clip");
    if (r.hidden || !i) continue;
    const c = (r.classList.contains("is-open") ? i.scrollHeight : 0) - i.offsetHeight;
    ((o += c), t.compareDocumentPosition(r) & Node.DOCUMENT_POSITION_PRECEDING && (n += c));
  }
  const a = s.scrollHeight + o - s.clientHeight;
  if (Ne()) return requestAnimationFrame(() => (s.scrollTop = Math.min(n, a)));
  po(s, n, { room: a, least: 480 });
}

function Vy(e, t) {
  const s = Iu(e),
    n = e.getBoundingClientRect(),
    o = t.getBoundingClientRect(),
    a = (o.top - n.top) / s + e.scrollTop,
    r = o.height / s,
    i = e.clientHeight,
    c = 8;
  r + 2 * c > i || a < e.scrollTop + c ? po(e, a - c) : a + r > e.scrollTop + i - c && po(e, a + r - i + c);
}

function Yy(e, t) {
  e.querySelectorAll(".proto[data-lesson]").forEach((s) => {
    const n = s.querySelector(".status-dot"),
      o = Or(t[s.dataset.lesson]);
    n.dataset.status !== o &&
      ((n.dataset.status = o),
      (n.className = `status-dot ${o}`),
      Ne() || (n.offsetWidth, n.classList.add("is-changed")));
  });
}

function jy(e, t, s) {
  e.dataset.lesson !== s.id && Gy(e, s.id);
  const n = [...e.querySelectorAll(`.proto[data-lesson="${s.id}"] .step`)],
    o = n.filter((r, i) => t.steps[i] === "done" && !r.classList.contains("is-done")),
    a = n.filter((r, i) => t.steps[i] !== "done" && r.classList.contains("is-done")).reverse();
  (n.forEach((r) => r.style.setProperty("--delay", "0ms")),
    o.forEach((r, i) => r.style.setProperty("--delay", `${i * 90}ms`)),
    a.forEach((r, i) => r.style.setProperty("--delay", `${i * 50}ms`)),
    n.forEach((r, i) => {
      (t.steps[i] === "active" &&
        !r.classList.contains("is-active") &&
        r.style.setProperty("--delay", `${o.length * 90}ms`),
        r.classList.toggle("is-active", t.steps[i] === "active"),
        r.classList.toggle("is-done", t.steps[i] === "done"));
    }));
}
