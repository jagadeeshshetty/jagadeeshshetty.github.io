// The app: lesson content, drawing kit, stage, translations lookup, page shell and start-up (part 7 of 8).
// Ported from the reference's build; see AGENTS.md for how the files fit together.
"use strict";

function nA(e) {
  let [t, n] = W(e.x, e.y, 0),
    r = n - e.lift,
    i = e.scale,
    a = e.who === `bot`,
    o = $k[e.who] || $k.neutral,
    s = a ? `#22B8CF` : e.who === `mallory` ? `#C0392B` : o.shirt,
    c = `
    <path d="M-15,0 V4 A15,7.5 0 0 0 15,4 V0" fill="${a ? `#168A9C` : e.who === `mallory` ? `#8F2A22` : o.shade}" stroke="${H}" stroke-width="1.3"/>
    <ellipse cx="0" cy="0" rx="15" ry="7.5" fill="${s}" stroke="${H}" stroke-width="1.3"/>
    <ellipse cx="0" cy="-.6" rx="10.5" ry="5" fill="#FFFFFF" opacity=".22"/>`,
    l = `
    <g opacity="${U(e.opacity)}">
      ${Xk(t, n, 17 * i, 0.24 * (1 - Math.min(1, e.lift / 140) * 0.85))}
      <g transform="translate(${U(t)} ${U(r)}) scale(${U(i)})">
        ${c}
        <g transform="translate(0 -1)">${a ? tA(e) : eA(o, e.pose)}</g>
      </g>
    </g>`,
    u = r - 58 * i,
    { over: d, half: f } = Zk(e, [t, u], [t, r + 4]),
    p = [
      [t - 15 * i, r],
      [t - 13 * i, r - 56 * i],
      [t + 13 * i, r - 56 * i],
      [t + 15 * i, r],
      [t, r + 9 * i],
    ];
  return {
    body: l,
    over: d ? `<g opacity="${U(e.opacity)}">${d}</g>` : ``,
    poly: p,
    badge: [t + 12 * i, r - 52 * i],
    bounds: [
      Math.min(t - 20 * i, t - f - 6),
      u - (e.tags || []).length * 26 - 10,
      Math.max(t + 20 * i, t + f + 6),
      r + 12 * i + (e.label ? 34 : 0),
    ],
  };
}

var rA = {
  model: `padlock`,
  state: ``,
  s: 3,
  text: ``,
  label: ``,
  labelIcon: `box`,
  tags: [],
  opacity: 1,
  lift: 0,
  fill: 0,
  theta: 40,
};

var iA = [`#F6D27A`, `#E2AE45`, `#C8923A`];

var aA = [`#D5DCE3`, `#A7B2BE`, `#8994A1`];

var oA = [`#3B4252`, `#2E3440`, `#252A33`];

var sA = [`#E9E3D8`, `#CFC7B9`, `#B8AFA0`];

var cA = [`#F4EEE5`, `#E3D9CB`, `#D2C6B5`];

var lA = [`#E6BD84`, `#CF9F63`, `#B8854C`];

var uA = `#8B5CF6`;

var dA = {
  padlock(e) {
    let { x: t, y: n } = e,
      r = e.state || `closed`,
      i = t - 0.55,
      a = t + 0.55,
      o = n - 1.3,
      s = n + 1.3,
      c = (s - o) * 14,
      l = 10.2,
      u = 6.2,
      d = r === `open` ? 10 : 0,
      f = c / 2,
      p = (e, t = 0) => [f + l * Math.cos((e * Math.PI) / 180), -11 - t - l * Math.sin((e * Math.PI) / 180)],
      m = (e, t, n = 0) => {
        let [r, i] = p(t, n);
        return `A${l},${l} 0 0 1 ${U(r)},${U(i)}`;
      },
      h =
        r === `broken`
          ? [
              { d: `M${U(f - l)},0 V-11 ${m(180, 112)}` },
              { d: `M${U(p(68)[0])},${U(p(68)[1])} ${m(68, 0)} V0`, t: `rotate(16 ${U(f + l)} 0) translate(2.5 -3)` },
            ]
          : [{ d: `M${U(f - l)},0 V${-11 - d} ${m(180, 0, d)} V${r === `open` ? -d + 5 : 0}` }],
      g = (e, t, n, r, i) => {
        let a = (e, t, n) =>
            `<g transform="${q(e, o, 30)}">${h.map((e) => `<path d="${e.d}"${e.t ? ` transform="${e.t}"` : ``} fill="none" stroke="${t}" stroke-width="${U(n)}" stroke-linejoin="round"/>`).join(``)}</g>`,
          s = 0.03,
          c = ``;
        for (let n = e - t / 2; n <= e + t / 2 + 1e-6; n += s) c += a(n, H, 8.8);
        for (let n = e - t / 2; n < e + t / 2 - 1e-6; n += s) c += a(n, r, u);
        return (
          (c += a(e + t / 2, H, 8.8) + a(e + t / 2, n, u)),
          (c += `<g transform="${q(e + t / 2, o, 30)}">${h.map((e) => `<path d="${e.d}"${e.t ? ` transform="${e.t} translate(-1.4 0)"` : ` transform="translate(-1.4 0)"`} fill="none" stroke="${i}" stroke-width="1.5" stroke-linejoin="round" opacity=".85"/>`).join(``)}</g>`),
          c
        );
      },
      _ = [`#D3DAE3`, `#8E99A8`, `#F4F7FA`],
      v = r === `pq` ? g(t - 0.21, 0.36, `#B79BF9`, `#6E45D8`, `#E4DAFD`) + g(t + 0.21, 0.36, ..._) : g(t, 0.44, ..._),
      y = J(i, a, o, s, 0, 30, r === `broken` ? [`#F2B8B2`, `#E5807A`, `#C8615C`] : iA, 1.6, 3.4),
      b = (e) => {
        let [n, r] = W(t, o + e / 14, 30);
        return `<g transform="translate(${U(n)} ${U(r)}) matrix(1 -0.5 1 0.5 0 0)"><rect x="-4.6" y="-4.6" width="9.2" height="9.2" rx="2.6" fill="#7A5418" opacity=".55"/></g>`;
      };
    return {
      svg: `${y}${r === `open` || r === `broken` ? b(f - l) + b(f + l) : ``}${`
      <g transform="${q(a, o, 30)}">
        <circle cx="${U(f)}" cy="${U(12)}" r="3.6" fill="#3D2B12"/>
        <path d="M${U(f - 1.6)},${U(13)} L${U(f - 2.6)},${U(21)} H${U(f + 2.6)} L${U(f + 1.6)},${U(13)} Z" fill="#3D2B12"/>
        ${r === `pq` ? `<rect x="3" y="23" width="${U(c - 6)}" height="3.4" rx="1.7" fill="${uA}"/>` : ``}
      </g>`}${v}`,
      top: W(t, n, 57.400000000000006 + d + 6),
      r: 1.6,
    };
  },
  key(e) {
    let { x: t, y: n } = e,
      r =
        e.state === `private`
          ? [`#6A7080`, `#3D4250`, `#9AA1B0`]
          : e.state === `pq`
            ? [`#A98BF7`, `#6E45D8`, `#D3C2FC`]
            : [`#F2C14E`, `#B98322`, `#FBE3A0`],
      [i, a] = W(t, n, 0),
      o = (e, t) => `
      <circle cx="-16" cy="0" r="8.4" fill="none" stroke="${e}" stroke-width="${U(t + 1.4)}"/>
      <path d="M-7.6,0 H26.5 V6 M16.5,0 V8.5 M22,0 V10.5" fill="none" stroke="${e}" stroke-width="${U(t)}" stroke-linecap="round" stroke-linejoin="round"/>`,
      s = (e, t) => `<g transform="translate(${U(i)} ${U(a - e)}) matrix(1 -0.5 1 0.5 0 0)">${t}</g>`,
      c = ``;
    for (let e = 0; e <= 5; e += 0.5) c += s(e, o(H, 7.8));
    for (let e = 0; e < 5; e += 0.5) c += s(e, o(r[1], 5.2));
    return (
      (c += s(
        5,
        `${o(H, 7.8)}${o(r[0], 5.2)}
      <path d="M-21.5,-3.6 A6.2,6.2 0 0 1 -12.6,-5.2 M-5,-1.3 H24" fill="none" stroke="${r[2]}" stroke-width="1.3" stroke-linecap="round"/>`,
      )),
      { svg: c, top: W(t, n, 14), r: 2 }
    );
  },
  certificate(e) {
    let { x: t, y: n } = e,
      r = e.state || `valid`,
      i = n - 1.5,
      a = r === `forged` ? `#9AA3AE` : r === `pq` ? uA : `#D64541`,
      o = 0.32,
      s = (e, t) => `<path d="M27,37 L25,45 L28.5,43 L31,46 L31.5,37" fill="${e}" stroke="${t}" stroke-width="1"/>
      <circle cx="28.5" cy="34" r="6" fill="${e}" stroke="${t}" stroke-width="1.3"/>`;
    return {
      svg: `${J(t - 0.6, t + 0.6, i - 0.1, n + 1.6, 0, 4, sA, 1.3, 2)}
        ${Kk(t, i, i + 40 / 14, 4, 48, o, [`#F4EEE5`, `#FFFDF6`, `#D9CFBF`], { r: 2.5 })}
        <g transform="${q(t + o / 2, i, 48)}">
          <rect x="2.6" y="2.6" width="34.8" height="38.8" rx="1.4" fill="none" stroke="#E3D9CB" stroke-width=".9"/>
          <rect x="6" y="6" width="28" height="4" rx="2" fill="#C9BFAF"/>
          <path d="M6,15 H34 M6,20 H30 M6,25 H33" stroke="#D6CEC0" stroke-width="2" stroke-linecap="round"/>
          ${qk(`${s(a, H)}<circle cx="28.5" cy="34" r="3.4" fill="none" stroke="#FFFFFF" stroke-opacity=".55" stroke-width="1"/>`, s(`#1D222B`, `#1D222B`))}
          ${r === `revoked` || r === `forged` ? `<path d="M3,40 L37,4" stroke="#E5484D" stroke-width="3.4" stroke-linecap="round"/>` : ``}
        </g>`,
      top: W(t, n, 56),
      r: 1.8,
    };
  },
  terminal(e) {
    let { x: t, y: n } = e,
      r = 0.8,
      i = 1.3,
      o = e.state || ``,
      s = o === `idle` || o === `tap` || o === `skimmer`,
      c = o === `declined` ? `#F6C4BE` : s ? `#E8EEF4` : `#BDE8C9`,
      l = o === `declined` ? `#B3261E` : s ? `#2E3440` : `#1F6B3A`,
      u = o !== `tap` && e.card !== 0,
      d = ``;
    for (let e = 0; e < 4; e++)
      for (let t = 0; t < 3; t++)
        d += `<rect x="${U(5 + (26.4 / 3) * t)}" y="${U(21 + e * 5.4)}" width="${U(26.4 / 3 - 2)}" height="3.6" rx="1" fill="${e === 3 && t === 2 ? `#7FD39A` : e === 3 && t === 0 ? `#F19A92` : `#D5DCE3`}"/>`;
    let f = o === `skimmer` ? 8 : 0,
      p = u
        ? `<g transform="${Uk(t, n - 0.05, 46 + f)}"><rect x="-13" y="-1.6" width="26" height="3.2" rx="1.2" fill="#1D222B"/></g>
        <g transform="${q(t, n - 0.8, 62 + f)}"><rect x="0" y="0" width="22" height="16" rx="2" fill="#3B6FB6" stroke="${H}" stroke-width="1.2"/><rect x="3.4" y="3.4" width="6.4" height="5" rx="1.1" fill="#E2AE45" stroke="#8A6114" stroke-width=".5"/></g>`
        : ``,
      m =
        o === `skimmer`
          ? `${J(t - r - 0.12, t + r + 0.12, n - i - 0.12, n + i + 0.12, 44, 54, [`#7A8294`, `#5F6778`, `#515868`], 1.4, 2)}
        <g transform="${q(t + r + 0.12, n - i - 0.12, 54)}"><rect x="2" y="2" width="${U(35.8)}" height="6" rx="1.6" fill="none" stroke="#E5484D" stroke-width="1.4" stroke-dasharray="3 2"/></g>`
          : ``,
      h = W(t, n, 66),
      g =
        o === `tap`
          ? `<g transform="translate(${U(h[0])} ${U(h[1])})"><circle r="12" fill="#FFFDF6" stroke="#2F6FB6" stroke-width="1.2"/>${a(`nfc`, 0, 0, 16, { stroke: 2, color: `#2F6FB6` })}</g>`
          : ``,
      _ = e.text || ``;
    return {
      svg: `${J(t - r - 0.25, t + r + 0.25, n - i - 0.3, n + i + 0.3, 0, 5, sA, 1.3, 2)}
        ${J(t - r, t + r, n - i, n + i, 5, 46, [`#5A6272`, `#434A57`, `#363C47`], 1.5, 3)}
        ${m}
        ${p}
        <g transform="${q(t + r, n - i, 46)}">
          <rect x="3.5" y="3.5" width="${U(29.4)}" height="13" rx="2" fill="${c}" stroke="${H}" stroke-width=".9"/>
          ${_ ? `<text x="${U(36.4 / 2)}" y="12.4" text-anchor="middle" font-size="${_.length > 8 ? 4.4 : 5.6}" font-weight="800" fill="${l}">${_}</text>` : ``}
          ${d}
        </g>
        ${g}`,
      top: W(t, n, 46 + (o === `tap` ? 34 : 30) + f),
      r: 1.8,
    };
  },
  vault(e) {
    let { x: t, y: n } = e,
      r = 47.6;
    return {
      svg: `${J(t - 1.7, t + 1.7, n - 1.7, n + 1.7, 0, 44, aA, 1.7, 4)}
        <g transform="${q(t + 1.7, n - 1.7, 44)}">
          <circle cx="${U(r / 2)}" cy="${U(22)}" r="15" fill="#BAC4CF" stroke="${H}" stroke-width="1.5"/>
          <circle cx="${U(r / 2)}" cy="${U(22)}" r="10" fill="none" stroke="#8994A1" stroke-width="1.2"/>
          <circle cx="${U(r / 2)}" cy="${U(22)}" r="4.2" fill="#6F7A86" stroke="${H}" stroke-width="1.2"/>
          <path d="M${U(r / 2)},${U(18)} V${U(11)} M${U(27.400000000000002)},${U(24)} L${U(33.3)},${U(27.5)} M${U(r / 2 - 3.6)},${U(24)} L${U(r / 2 - 9.5)},${U(27.5)}" stroke="${H}" stroke-width="2.2" stroke-linecap="round"/>
          <rect x="3" y="8" width="4" height="8" rx="1.4" fill="#6F7A86"/><rect x="3" y="28" width="4" height="8" rx="1.4" fill="#6F7A86"/>
        </g>`,
      top: W(t - 1.7, n + 1.7, 44),
      r: 2.6,
    };
  },
  tower(e) {
    let [t, n] = W(e.x, e.y, 0),
      r = ``;
    for (let e = 0; e < 6; e++) {
      let i = n - 8 - e * 18,
        a = i - 18,
        o = 13 - (e * 9) / 6,
        s = 13 - ((e + 1) * 9) / 6;
      r += `<path d="M${U(t - o)},${U(i)} L${U(t + s)},${U(a)} M${U(t + o)},${U(i)} L${U(t - s)},${U(a)} M${U(t - s)},${U(a)} H${U(t + s)}" stroke="#7F8B98" stroke-width="1.3"/>`;
    }
    let i = [0, 1, 2]
      .map(
        (e) => `<g class="radio-arc" style="animation-delay:${e * 0.5}s">
          <path d="M${U(t + 12)},${U(n - 124 + 2)} a 18 18 0 0 1 0 22" transform="translate(${e * 7} ${-e * 0.5})" fill="none" stroke="#2A9D8F" stroke-width="2" stroke-linecap="round"/>
          <path d="M${U(t - 12)},${U(n - 124 + 2)} a 18 18 0 0 0 0 22" transform="translate(${-e * 7} ${-e * 0.5})" fill="none" stroke="#2A9D8F" stroke-width="2" stroke-linecap="round"/>
        </g>`,
      )
      .join(``);
    return {
      svg: `${J(e.x - 1.2, e.x + 1.2, e.y - 1.2, e.y + 1.2, 0, 5, sA, 1.3, 2)}
        <path d="M${U(t - 14)},${U(n - 4)} L${U(t - 3.5)},${U(n - 124)} M${U(t + 14)},${U(n - 4)} L${U(t + 3.5)},${U(n - 124)}" stroke="${H}" stroke-width="3.4" stroke-linecap="round"/>
        <path d="M${U(t - 14)},${U(n - 4)} L${U(t - 3.5)},${U(n - 124)} M${U(t + 14)},${U(n - 4)} L${U(t + 3.5)},${U(n - 124)}" stroke="#A7B2BE" stroke-width="1.6" stroke-linecap="round"/>
        ${r}
        <rect x="${U(t - 9)}" y="${U(n - 124 + 4)}" width="5" height="15" rx="1.5" fill="#E9EEF3" stroke="${H}" stroke-width="1.2"/>
        <rect x="${U(t + 4)}" y="${U(n - 124 + 4)}" width="5" height="15" rx="1.5" fill="#E9EEF3" stroke="${H}" stroke-width="1.2"/>
        <rect x="${U(t - 2.5)}" y="${U(n - 124 + 8)}" width="5" height="13" rx="1.5" fill="#E9EEF3" stroke="${H}" stroke-width="1.2"/>
        <circle class="blink" cx="${U(t)}" cy="${U(n - 124 - 3)}" r="2.6" fill="#E5484D" stroke="${H}" stroke-width="1"/>
        ${e.state === `off` ? `` : i}`,
      top: [t, n - 124 - 8],
      r: 1.8,
    };
  },
  powerplant(e) {
    let { x: t, y: n } = e,
      [r, i] = W(t, n - 0.6, 0),
      a = `
      <path d="M${U(r - 26)},${U(i)} C${U(r - 15)},${U(i - 34)} ${U(r - 15)},${U(i - 52)} ${U(r - 19)},${U(i - 74)} L${U(r + 19)},${U(i - 74)} C${U(r + 15)},${U(i - 52)} ${U(r + 15)},${U(i - 34)} ${U(r + 26)},${U(i)} A26,13 0 0 1 ${U(r - 26)},${U(i)} Z" fill="#DCD6CC"/>
      <path d="M${U(r + 5)},${U(i - 74)} L${U(r + 19)},${U(i - 74)} C${U(r + 15)},${U(i - 52)} ${U(r + 15)},${U(i - 34)} ${U(r + 26)},${U(i)} A26,13 0 0 1 ${U(r + 8)},${U(i + 12.5)} C${U(r + 9)},${U(i - 30)} ${U(r + 8)},${U(i - 55)} ${U(r + 5)},${U(i - 74)} Z" fill="#BEB7AB" opacity=".75"/>
      <path d="M${U(r - 26)},${U(i)} C${U(r - 15)},${U(i - 34)} ${U(r - 15)},${U(i - 52)} ${U(r - 19)},${U(i - 74)} M${U(r + 19)},${U(i - 74)} C${U(r + 15)},${U(i - 52)} ${U(r + 15)},${U(i - 34)} ${U(r + 26)},${U(i)} A26,13 0 0 1 ${U(r - 26)},${U(i)}" fill="none" stroke="${H}" stroke-width="1.6"/>
      <ellipse cx="${U(r)}" cy="${U(i - 74)}" rx="19" ry="7" fill="#6E675D" stroke="${H}" stroke-width="1.6"/>
      <path d="M${U(r - 22)},${U(i - 14)} Q${U(r)},${U(i - 4)} ${U(r + 22)},${U(i - 14)}" fill="none" stroke="#C9C2B6" stroke-width="2"/>`,
      o =
        e.state === `off`
          ? ``
          : [0, 1, 2]
              .map(
                (e) =>
                  `<circle class="steam" style="animation-delay:${e * 0.9}s" cx="${U(r - 4 + e * 5)}" cy="${U(i - 74 - 10)}" r="${9 + e * 2}" fill="#FFFFFF" stroke="#C9D2DC" stroke-width="1.2"/>`,
              )
              .join(``),
      s = J(t - 0.4, t + 2.2, n + 0.9, n + 3.6, 0, 26, cA, 1.5, 2),
      c = e.state === `off` ? `#3A4250` : `#FFD66B`;
    return {
      svg: `${s}${`<g transform="${q(t + 2.2, n + 0.9, 26)}">${[0, 1, 2].map((e) => `<rect x="${7 + e * 11}" y="8" width="6" height="8" rx="1" fill="${c}" stroke="${H}" stroke-width=".9"/>`).join(``)}</g>`}${Jk(t + 0.8, n + 3, 0.45, 26, 62, `#C9C2B6`, `#8D857A`)}${a}${o}`,
      top: [r, i - 74 - 30],
      r: 3.2,
    };
  },
  satellite(e) {
    let { x: t, y: n } = e,
      r = (e, n) => {
        let r = [W(t - 0.55, e, 84), W(t - 0.55, n, 84), W(t + 0.55, n, 84), W(t + 0.55, e, 84)],
          i = ``;
        for (let r = 1; r < 4; r++) {
          let a = e + ((n - e) * r) / 4,
            [o, s] = [W(t - 0.55, a, 84), W(t + 0.55, a, 84)];
          i += `M${o[0]},${o[1]} L${s[0]},${s[1]} `;
        }
        let [a, o] = [W(t, e, 84), W(t, n, 84)];
        return `<path d="${ED(r, 1.5)}" fill="#3B6FB6" stroke="${H}" stroke-width="1.3"/><path d="${i} M${a[0]},${a[1]} L${o[0]},${o[1]}" stroke="#9CC3F0" stroke-width=".8"/>`;
      },
      [i, a] = W(t, n, 0);
    return {
      svg: `<ellipse cx="${U(i)}" cy="${U(a)}" rx="30" ry="11" fill="#6b5236" opacity=".14" filter="url(#blur-md)"/>
        <g class="hover">
          ${r(n - 0.75, n - 3.3)}
          ${J(t - 0.65, t + 0.65, n - 0.65, n + 0.65, 78, 92, iA, 1.4, 2)}
          ${r(n + 0.75, n + 3.3)}
          ${Jk(t, n, 0.18, 92, 98, `#A7B2BE`, `#D5DCE3`, { sw: 1 })}
          <ellipse cx="${U(W(t, n, 102)[0])}" cy="${U(W(t, n, 102)[1])}" rx="7" ry="3" fill="#E9EEF3" stroke="${H}" stroke-width="1.2"/>
        </g>`,
      top: W(t, n, 106),
      r: 3,
    };
  },
  bank(e) {
    let { x: t, y: n } = e,
      r = t - 2.2,
      i = t + 2.2,
      a = n - 2.2,
      o = n + 2.2,
      s = (o - a) * 14,
      c = (i - r) * 14,
      l = (e) =>
        [0.16, 0.38, 0.6, 0.82]
          .map(
            (t) =>
              `<rect x="${U(e * t - 3)}" y="3" width="6" height="25" rx="1" fill="#FFFFFF" fill-opacity=".55" stroke="${H}" stroke-width=".9"/>`,
          )
          .join(``);
    return {
      svg: `${J(r - 0.3, i + 0.3, a - 0.3, o + 0.3, 0, 5, sA, 1.4, 2)}
        ${J(r, i, a, o, 5, 34, cA, 1.5, 2)}
        <g transform="${q(i, a, 34)}">${l(s)}</g>
        <g transform="${Hk(r, a, 34)}">${l(c)}</g>
        ${J(r - 0.2, i + 0.2, a - 0.2, o + 0.2, 34, 38, sA, 1.4, 1)}
        ${Yk(r - 0.2, i + 0.2, a - 0.2, o + 0.2, 38, 51, { near: `#D7CEC0`, far: `#C2B8A8`, end: `#E9E3D8` })}
        <g transform="${q(i + 0.2, a - 0.2, 38)}"><circle cx="${U(s / 2 + 2.8)}" cy="-5" r="3" fill="#E2AE45" stroke="${H}" stroke-width=".9"/></g>`,
      top: W(t, n, 56),
      r: 3.2,
    };
  },
  house(e) {
    let { x: t, y: n } = e,
      r = e.state === `dark` ? `#3A4250` : `#FFD66B`,
      i = t - 1.5,
      a = t + 1.5,
      o = n - 1.5,
      s = n + 1.5,
      c = (s - o) * 14;
    return {
      svg: `${J(i, a, o, s, 0, 22, cA, 1.5, 2)}
        <g transform="${q(a, o, 22)}">
          <rect x="6" y="5" width="9" height="8" rx="1" fill="${r}" stroke="${H}" stroke-width="1"/>
          <rect x="${U(c - 16)}" y="7" width="8" height="15" rx="1" fill="#B8854C" stroke="${H}" stroke-width="1"/>
        </g>
        <g transform="${Hk(i, o, 22)}"><rect x="${U(c / 2 - 5)}" y="5" width="10" height="8" rx="1" fill="${r}" stroke="${H}" stroke-width="1"/></g>
        ${Yk(i - 0.2, a + 0.2, o - 0.2, s + 0.2, 22, 38, { near: `#D9705A`, far: `#B9573F`, end: `#F4EEE5` })}`,
      top: W(t, n, 42),
      r: 2.2,
    };
  },
  office(e) {
    let { x: t, y: n } = e,
      r = e.state === `hospital` ? 46 : 64,
      i = e.state === `dark` ? `#3A4250` : `#FFD66B`,
      a = t - 1.6,
      o = t + 1.6,
      s = n - 1.6,
      c = n + 1.6,
      l = 3.2 * 14,
      u = (t) => {
        let n = ``;
        for (let a = 0; a < Math.floor((r - 8) / 11); a++)
          for (let r = 0; r < 3; r++)
            n += `<rect x="${U(5 + r * ((t - 10) / 3))}" y="${6 + a * 11}" width="${U((t - 10) / 3 - 4)}" height="6" rx="1" fill="${(a * 3 + r) % 4 == 1 && e.state !== `dark` ? `#FFF2C2` : i}" stroke="${H}" stroke-width=".8"/>`;
        return n;
      },
      d = [`#EE5A5E`, `#C93A3F`, `#B03035`],
      f = 1.15,
      p = 0.36,
      m =
        e.state === `hospital`
          ? J(t - p, t + p, n + p, n + f, r, r + 4, d, 1.2, 1) +
            J(t - f, t + f, n - p, n + p, r, r + 4, d, 1.2, 1) +
            J(t - p, t + p, n - f, n - p, r, r + 4, d, 1.2, 1)
          : ``;
    return {
      svg: `${J(a, o, s, c, 0, r, e.state === `hospital` ? [`#FFFFFF`, `#E8EDF2`, `#D3DBE3`] : [`#E3E8EE`, `#C9D3DD`, `#B4C0CC`], 1.5, 2)}
        <g transform="${q(o, s, r)}">${u(l)}</g>
        <g transform="${Hk(a, s, r)}">${u(l)}</g>${m}`,
      top: W(t, n, r + 8),
      r: 2.3,
    };
  },
  datacenter(e) {
    let { x: t, y: n } = e,
      r = ``;
    for (let i = 2; i >= 0; i--) {
      let a = n - 2.2 + i * 2.2;
      r += J(t - 1, t + 1, a - 1, a + 1, 0, 58, oA, 1.5, 2);
      let o = ``;
      for (let t = 0; t < 6; t++)
        ((o += `<rect x="3" y="${5 + t * 8.5}" width="22" height="5" rx="1" fill="#1D222B"/>`),
          (o += `<circle class="${(t + i) % 3 == 0 ? `led` : ``}" style="animation-delay:${(t * 0.37 + i * 0.6) % 2}s" cx="${21 + ((t + i) % 2)}" cy="${7.5 + t * 8.5}" r="1.3" fill="${e.state === `pwned` && t % 2 ? `#FF4D4D` : `#3FD07A`}"/>`));
      r += `<g transform="${q(t + 1, a - 1, 58)}">${o}</g>`;
    }
    return { svg: r, top: W(t, n, 70), r: 3.4 };
  },
  chandelier(e) {
    let { x: t, y: n } = e,
      r = [
        [0.8, 34, 41],
        [1.15, 55, 63],
        [1.5, 78, 87],
        [1.9, 102, 111],
      ],
      i = e.state !== `idle`,
      [a, o] = W(t, n, 0),
      s = (e, t, n) =>
        [
          [35, `#B98322`, 2],
          [62, `#8E8A84`, 1.2],
          [90, `#B98322`, 2],
          [118, `#8E8A84`, 1.2],
          [145, `#B98322`, 2],
        ]
          .map(([r, i, s]) => {
            let c = (r * Math.PI) / 180,
              l = a + Vk * e * 0.78 * Math.cos(c),
              u = Vk * e * 0.39 * Math.sin(c);
            return `<path d="M${U(l)},${U(o - t + u)} V${U(o - n + u)}" stroke="${i}" stroke-width="${s}"/>`;
          })
          .join(``),
      c = ``;
    r.forEach(([e, i, a], o) => {
      ((c += Jk(t, n, e, i, a, `#E2AE45`, `#F6D27A`)), (c += s(e, a, o + 1 < r.length ? r[o + 1][1] : 124)));
    });
    let l = e.glass !== !1,
      u = Vk * 2.6,
      d = u / 2,
      f = o - 6,
      p = o - 140,
      m = U(a - u),
      h = U(a + u),
      g = `<path d="M${m},${U(p)} V${U(f)} A${U(u)},${U(d)} 0 0 0 ${h},${U(f)} V${U(p)} A${U(u)},${U(d)} 0 0 0 ${m},${U(p)} Z" fill="#C9D9F2" fill-opacity=".16"/>
      <path d="M${m},${U(f)} A${U(u)},${U(d)} 0 0 1 ${h},${U(f)}" fill="none" stroke="#7FA6D8" stroke-opacity=".45" stroke-width="1"/>`,
      _ = `<path d="M${m},${U(p)} A${U(u)},${U(d)} 0 0 0 ${h},${U(p)} V${U(f)} A${U(u)},${U(d)} 0 0 1 ${m},${U(f)} Z" fill="#E6EEFA" fill-opacity=".14"/>
      <path d="M${m},${U(p)} V${U(f)} A${U(u)},${U(d)} 0 0 0 ${h},${U(f)} V${U(p)}" fill="none" stroke="#7FA6D8" stroke-opacity=".7" stroke-width="1.3"/>
      <path d="M${U(a - u * 0.72)},${U(p + 16)} V${U(f - 4)}" stroke="#FFFFFF" stroke-opacity=".5" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M${U(a - u * 0.55)},${U(p + 22)} V${U(f - 30)}" stroke="#FFFFFF" stroke-opacity=".35" stroke-width="1.4" stroke-linecap="round"/>
      <path d="M${U(a + u * 0.8)},${U(p + 20)} V${U(f - 12)}" stroke="#FFFFFF" stroke-opacity=".25" stroke-width="1.6" stroke-linecap="round"/>
      <ellipse cx="${U(a)}" cy="${U(p)}" rx="${U(u)}" ry="${U(d)}" fill="#E6EEFA" fill-opacity=".16"/>
      <path d="M${U(a - u * 0.5)},${U(p - d * 0.45)} Q${U(a - u * 0.1)},${U(p - d * 0.8)} ${U(a + u * 0.35)},${U(p - d * 0.62)}" fill="none" stroke="#FFFFFF" stroke-opacity=".55" stroke-width="2" stroke-linecap="round"/>
      <ellipse cx="${U(a)}" cy="${U(p)}" rx="${U(u)}" ry="${U(d)}" fill="none" stroke="#7FA6D8" stroke-opacity=".8" stroke-width="1.5"/>`,
      v = i
        ? `<ellipse class="qglow" cx="${U(a)}" cy="${U(o - 26)}" rx="20" ry="12" fill="${uA}" opacity=".55" filter="url(#glow)"/>`
        : ``;
    return {
      svg: `${Jk(t, n, 2.9, 0, 6, `#3B4252`, `#4C5568`)}
        ${l ? g : ``}
        ${v}
        ${Jk(t, n, 0.4, 20, 34, `#C8923A`, `#F2C14E`)}
        <circle cx="${U(a)}" cy="${U(o - 20)}" r="3.6" fill="${i ? `#C4B5FD` : `#6E675D`}" stroke="${H}" stroke-width="1"/>
        ${c}
        ${Jk(t, n, 2.2, 124, 132, `#C8923A`, `#F2C14E`)}
        ${l ? _ : ``}`,
      top: [a, o - 178],
      r: 3,
    };
  },
  bloch(e) {
    let [t, n] = W(e.x, e.y, 0),
      r = n - 44,
      i = (e.theta * Math.PI) / 180,
      a = [t + 24 * Math.sin(i) * 0.92, r - 24 * Math.cos(i)];
    return {
      svg: `${Jk(e.x, e.y, 0.9, 0, 6, `#3B4252`, `#4C5568`)}
        <path d="M${U(t)},${U(n - 6)} V${U(r + 24)}" stroke="${H}" stroke-width="2"/>
        <defs><radialGradient id="bloch-g" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#D8CCF8"/></radialGradient></defs>
        <circle cx="${U(t)}" cy="${U(r)}" r="24" fill="url(#bloch-g)" stroke="${H}" stroke-width="1.5"/>
        <ellipse cx="${U(t)}" cy="${U(r)}" rx="24" ry="7.68" fill="none" stroke="#8B5CF6" stroke-opacity=".6" stroke-width="1" stroke-dasharray="3 3"/>
        <path d="M${U(t)},${U(r - 24)} V${U(r + 24)}" stroke="#8B5CF6" stroke-opacity=".5" stroke-width="1"/>
        <path d="M${U(t)},${U(r)} L${U(a[0])},${U(a[1])}" stroke="#6D28D9" stroke-width="2.6" stroke-linecap="round"/>
        <circle cx="${U(a[0])}" cy="${U(a[1])}" r="3.6" fill="#8B5CF6" stroke="${H}" stroke-width="1.1"/>
        <text x="${U(t + 6)}" y="${U(r - 24 - 4)}" font-size="9" font-weight="800" fill="#6D28D9">|0⟩</text>
        <text x="${U(t + 6)}" y="${U(r + 24 + 11)}" font-size="9" font-weight="800" fill="#6D28D9">|1⟩</text>`,
      top: [t, r - 24 - 12],
      r: 1.9,
    };
  },
  block(e) {
    let { x: t, y: n } = e,
      r = e.state === `broken`;
    return {
      svg: `${J(t - 1.4, t + 1.4, n - 1.4, n + 1.4, 0, 30, [`#FFE9B3`, `#F6CD6B`, `#E2AE45`], 1.6, 3)}
        <g transform="${Hk(t - 1.4, n - 1.4, 30)}">
          <path d="M6,7 H${U(31.199999999999996)} M6,12 H${U(25.199999999999996)} M6,17 H${U(29.199999999999996)} M6,22 H${U(21.199999999999996)}" stroke="#B98322" stroke-opacity=".5" stroke-width="2" stroke-linecap="round"/>
        </g>
        <g transform="${q(t + 1.4, n - 1.4, 30)}">
          <rect x="5" y="8" width="${U(29.199999999999996)}" height="12" rx="2" fill="${r ? `#E5484D` : `#2B2620`}" stroke="${H}" stroke-width="1"/>
          <text x="${U(39.199999999999996 / 2)}" y="16.6" text-anchor="middle" font-size="7.2" font-weight="800" fill="${r ? `#FFFFFF` : `#F6D27A`}">${e.text || `#0000a3f…`}</text>
        </g>`,
      top: W(t, n, 36),
      r: 2,
    };
  },
  coins(e) {
    let { x: t, y: n } = e,
      [r, i] = W(t, n, 18);
    return {
      svg: `${Jk(t, n, 1, 0, 5, `#C8923A`, `#F2C14E`)}${Jk(t + 0.05, n - 0.05, 1, 6, 11, `#C8923A`, `#F2C14E`)}${Jk(t, n, 1, 12, 17, `#C8923A`, `#F2C14E`)}
        <text x="${U(r)}" y="${U(i + 4)}" text-anchor="middle" font-size="11" font-weight="800" fill="#8A6114" transform="matrix(1 0 0 .6 0 ${U(i * 0.4)})">₿</text>`,
      top: W(t, n, 24),
      r: 1.6,
    };
  },
  miner(e) {
    let { x: t, y: n } = e,
      r = 50.4,
      i = e.state !== `off`,
      a = (e) => `<g transform="translate(${U(e)} 14)">
        <circle r="9" fill="#1D222B" stroke="${H}" stroke-width="1"/>
        <g class="${i ? `spin` : ``}"><path d="M0,0 L0,-7 A7,7 0 0 1 5,-5 Z M0,0 L6.5,2.5 A7,7 0 0 1 3,6.3 Z M0,0 L-6.5,3 A7,7 0 0 1 -6.2,-3.2 Z" fill="#8994A1"/></g>
        <circle r="2" fill="#A7B2BE"/></g>`;
    return {
      svg: `${i ? `<ellipse class="qglow" cx="${U(W(t, n, 12)[0])}" cy="${U(W(t, n, 12)[1])}" rx="34" ry="18" fill="#F2A93B" opacity=".35" filter="url(#glow)"/>` : ``}
        ${J(t - 1.3, t + 1.3, n - 1.8, n + 1.8, 0, 28, oA, 1.6, 2)}
        <g transform="${q(t + 1.3, n - 1.8, 28)}">${a(r * 0.3)}${a(r * 0.72)}</g>
        <g transform="${Hk(t - 1.3, n - 1.8, 28)}"><circle class="led" cx="8" cy="7" r="1.6" fill="#3FD07A"/><circle class="led" style="animation-delay:.4s" cx="13" cy="7" r="1.6" fill="#F2A93B"/></g>`,
      top: W(t, n, 36),
      r: 2.6,
    };
  },
  monolith(e) {
    let { x: t, y: n } = e,
      r = e.state === `poisoned`,
      i = [
        [0.25, 0.2],
        [0.75, 0.2],
        [0.15, 0.48],
        [0.5, 0.45],
        [0.85, 0.48],
        [0.3, 0.75],
        [0.7, 0.75],
      ],
      a = [
        [0, 2],
        [0, 3],
        [1, 3],
        [1, 4],
        [2, 5],
        [3, 5],
        [3, 6],
        [4, 6],
        [0, 4],
        [1, 2],
      ],
      o = (e) => U(7 + e[0] * 30.800000000000004),
      s = (e) => U(9 + e[1] * 54);
    return {
      svg: `<ellipse class="qglow" cx="${U(W(t, n, 30)[0])}" cy="${U(W(t, n, 30)[1])}" rx="28" ry="40" fill="${r ? `#E5484D` : `#22B8CF`}" opacity=".28" filter="url(#glow)"/>
        ${J(t - 0.8, t + 0.8, n - 1.6, n + 1.6, 0, 72, [`#C9D0D9`, `#9DA7B4`, `#848F9D`], 1.6, 3)}
        <g transform="${q(t + 0.8, n - 1.6, 72)}">
          <rect x="3" y="4" width="${U(38.800000000000004)}" height="64" rx="3" fill="#1E2533" stroke="${H}" stroke-width="1.1"/>
          ${a.map(([e, t], n) => `<path d="M${o(i[e])},${s(i[e])} L${o(i[t])},${s(i[t])}" stroke="${r && n % 3 == 0 ? `#FF4D4D` : `#22D3EE`}" stroke-opacity=".7" stroke-width="1.2"/>`).join(``)}
          ${i.map((e, t) => `<circle cx="${o(e)}" cy="${s(e)}" r="2.6" fill="${r && t === 3 ? `#FF4D4D` : `#67E8F9`}"/>`).join(``)}
        </g>`,
      top: W(t, n, 78),
      r: 2,
    };
  },
  stone(e) {
    let { x: t, y: n } = e,
      r = (n, r, i) => `<g transform="${q(t + 1, n, 18)}">
        <text x="${U(r / 2)}" y="13" text-anchor="middle" font-size="9.5" font-weight="800" letter-spacing=".5" fill="${i}">${e.text || ``}</text>
      </g>`;
    if (e.state !== `cracked`)
      return {
        svg: `${J(t - 1, t + 1, n - 2.6, n + 2.6, 0, 18, sA, 1.6, 2)}${r(n - 2.6, 72.8, `#6E675D`)}`,
        top: W(t, n, 24),
        r: 2.8,
      };
    let i = [`#F2D5D0`, `#DDB0A8`, `#C99891`];
    return {
      svg: `${J(t - 1.1, t + 0.9, n + 1, n + 2.6, 0, 13, i, 1.6, 2)}
        ${J(t - 1, t + 1, n - 2.6, n + 0.55, 0, 18, i, 1.6, 2)}
        ${r(n - 2.6, 44.1, `#8F2A22`)}`,
      top: W(t, n, 24),
      r: 2.8,
    };
  },
  enigma(e) {
    let { x: t, y: n } = e,
      r = t - 1.5,
      i = t + 1.5,
      a = n - 2.1,
      o = n + 2.1,
      s = (o - a) * 14,
      c = (i - r) * 14,
      l = e.state === `lit` ? (e.lamp ?? 9) : -1,
      u = (e, t, n, r, i, a = 0) =>
        Array.from(
          { length: e },
          (o, c) =>
            `<circle cx="${U(s / 2 + (c - (e - 1) / 2) * 6.4)}" cy="${t}" r="${n}" fill="${a + c === l ? `#FFD54A` : r}" stroke="${i}" stroke-width=".8"/>`,
        ).join(``),
      d = (e) =>
        `<g transform="${Hk(r + 0.75, e + 0.22, 19)}"><circle r="6.2" fill="#8A6A2E" stroke="${H}" stroke-width="1.1"/></g><g transform="${Hk(r + 0.75, e, 19)}"><circle r="6.2" fill="#D9BC78" stroke="${H}" stroke-width="1.2"/><circle r="2" fill="#8A6A2E"/></g>`,
      f = [2, 1, 0].map((e) => d(n - 0.9 + e * 0.75)).join(``);
    return {
      svg: `${J(r, i, a, o, 0, 18, [`#B9885A`, `#9A6C43`, `#7E5634`], 1.6, 3)}
        <g transform="${Uk(r, a, 18)}">
          <rect x="2.5" y="2.5" width="${U(s - 5)}" height="${U(c - 5)}" rx="2" fill="#2B2F38"/>
          <rect x="${U(s / 2 - 14)}" y="5" width="28" height="6" rx="1.5" fill="#14161B"/>
          ${u(7, 16, 2, `#E9E3D8`, `#6E675D`)}${u(6, 21.5, 2, `#E9E3D8`, `#6E675D`, 7)}${u(7, 27, 2, `#E9E3D8`, `#6E675D`, 13)}
          ${u(7, 32.5, 2.2, `#14161B`, `#C9C2B4`)}${u(6, 37.5, 2.2, `#14161B`, `#C9C2B4`)}
        </g>
        ${f}
        <g transform="${q(i, a, 18)}">
          ${Array.from({ length: 9 }, (e, t) => `<circle cx="${U(6 + t * ((s - 12) / 8))}" cy="6" r="1.4" fill="#14161B"/><circle cx="${U(6 + t * ((s - 12) / 8))}" cy="11.5" r="1.4" fill="#14161B"/>`).join(``)}
          <path d="M${U(6 + (s - 12) / 8)},6 C${U(14)},18 ${U(30)},18 ${U(6 + 5 * ((s - 12) / 8))},11.5" fill="none" stroke="#D64541" stroke-width="1.4"/>
          <path d="M${U(6 + 3 * ((s - 12) / 8))},11.5 C${U(30)},20 ${U(44)},18 ${U(6 + 7 * ((s - 12) / 8))},6" fill="none" stroke="#1E2128" stroke-width="1.4"/>
        </g>`,
      top: W(t, n, 34),
      r: 2.6,
    };
  },
  bombe(e) {
    let { x: t, y: n } = e,
      r = t + 1.2,
      i = n - 2.6,
      a = [`#D64541`, `#F2C14E`, `#3B6FB6`, `#2FBF71`, `#E8834D`],
      o = ``;
    for (let e = 0; e < 3; e++)
      for (let t = 0; t < 5; t++) {
        let n = 9 + (54.8 / 4) * t,
          r = 12 + e * 17;
        o += `<circle cx="${U(n)}" cy="${r}" r="6.4" fill="#1E2128" stroke="${a[(t + e * 2) % a.length]}" stroke-width="2.2"/><circle cx="${U(n)}" cy="${r}" r="1.6" fill="#C9C2B4"/>`;
      }
    return {
      svg: `${J(t - 1.2, r, i, n + 2.6, 0, 60, [`#5A606C`, `#3B4252`, `#2E3440`], 1.6, 3)}
        <g transform="${q(r, i, 60)}">${o}</g>`,
      top: W(t, n, 68),
      r: 2.8,
    };
  },
  dice(e) {
    let { x: t, y: n } = e,
      r = 25.2,
      i = e.state === `loaded` ? [`#FBE3DF`, `#F2B8B2`, `#E5A09A`] : [`#FFFFFF`, `#E9E3D8`, `#D6CEC0`],
      a = e.state === `loaded` ? `#8F2A22` : `#1E2128`,
      o = Number(e.text) || 5;
    return {
      svg: `${J(t - 0.9, t + 0.9, n - 0.9, n + 0.9, 0, 25, i, 1.6, 4)}
        <g transform="${Uk(t - 0.9, n - 0.9, 25)}">${Gk(o, r, r, 2.4, a)}</g>
        <g transform="${q(t + 0.9, n - 0.9, 25)}">${Gk(o === 3 ? 2 : 3, r, 25, 2.3, a)}</g>
        <g transform="${Hk(t - 0.9, n - 0.9, 25)}">${Gk(o === 2 ? 4 : 2, r, 25, 2.3, a)}</g>`,
      top: W(t, n, 33),
      r: 1.4,
    };
  },
  file(e) {
    let { x: t, y: n } = e,
      r = e.state || ``,
      i = r === `bad`,
      o = i ? `#FDE3DF` : `#FFFDF6`,
      s = i ? `#B3261E` : H,
      c = (e, t, n, r) => `<circle cx="${e}" cy="${t}" r="${n}" fill="${r}" stroke="${H}" stroke-width="1.1"/>`,
      l = i
        ? qk(
            `${c(29, 37, 7, `#E5484D`)}${a(`skull`, 29, 37, 9, { stroke: 2.2, color: `#FFFFFF` })}`,
            c(29, 37, 7, `#1D222B`),
            1,
          )
        : r === `good`
          ? qk(
              `${c(29, 37, 7, `#2FBF71`)}${a(`check`, 29, 37, 9, { stroke: 2.6, color: `#FFFFFF` })}`,
              c(29, 37, 7, `#1D222B`),
              1,
            )
          : r === `signed`
            ? `<path d="M4,41 c3,-6 5,-6 6,-1 s3,4 5,-2 s3,-4 4,1 s2,3 4,-1" fill="none" stroke="#2B4C9B" stroke-width="1.3" stroke-linecap="round"/>
             ${qk(
               `<path d="M28,43.5 L26.5,49 L29.5,47.4 L30,50 L32,44" fill="#C8372D" stroke="${H}" stroke-width=".9" stroke-linejoin="round"/>
               ${c(30, 38, 7.2, `#C8372D`)}<circle cx="30" cy="38" r="4.6" fill="none" stroke="#F3B1A8" stroke-width="1"/>`,
               c(30, 38, 7.2, `#1D222B`),
               1,
             )}`
            : ``,
      u = 0.42,
      d = n - 1.35,
      f = d + 38 / 14,
      p = [0.3, 0.62]
        .map((e) => {
          let n = t - u / 2 + u * e;
          return `<path d="M${W(n, d, 51)} L${W(n, d, 5)} M${W(n, d + 0.1, 52)} L${W(n, f - 9 / 14 - 0.1, 52)}" stroke="${i ? `#E5A09A` : `#CFC5B4`}" stroke-width=".7" fill="none"/>`;
        })
        .join(``);
    return {
      svg: `${J(t - 0.6, t + 0.6, n - 1.5, n + 1.5, 0, 4, sA, 1.3, 2)}
        ${Kk(t, d, f, 4, 52, u, [i ? `#F8D3CE` : `#F4EEE5`, o, i ? `#EBB5AE` : `#DDD3C4`], { r: 1.5, cut: 9, edge: s })}
        ${p}
        <g transform="${q(t + u / 2, d, 52)}">
          <path d="M29,0 V9 H38 Z" fill="#EFE6D6" stroke="${s}" stroke-width="1.1" stroke-linejoin="round"/>
          <text x="4" y="8" font-size="${U(Math.min(6.2, 142.6 / Math.max(1, aO(e.text || ``, 6.2))))}" font-weight="800" fill="${i ? `#8F2A22` : `#3D3935`}">${e.text || ``}</text>
          <path d="M4,15 H30 M4,20 H33 M4,25 H27${r === `signed` ? `` : ` M4,30 H32`}" stroke="${i ? `#E5A09A` : `#D6CEC0`}" stroke-width="2" stroke-linecap="round"/>
          ${l}
        </g>`,
      top: W(t, n, 60),
      r: 1.6,
    };
  },
  browser(e) {
    let { x: t, y: n } = e,
      r = e.state || `secure`,
      i = 120 / 14 / 2,
      a = r === `insecure`,
      o = a
        ? `<path d="M10.6,13.4 L14.4,20.4 H6.8 Z" fill="#E5484D"/><path d="M10.6,15.8 V18" stroke="#FFFFFF" stroke-width="1"/><text x="17" y="19.6" font-size="6.4" font-weight="800" fill="#B3261E">${K(`Not secure`)}</text><path d="M57,14.6 V19.6" stroke="#E5A09A" stroke-width=".9"/><text x="61" y="19.6" font-size="6.4" font-weight="600" fill="#6E675D">${e.text || ``}</text>`
        : `<path d="M8.6,16.6 v-1.6 a2,2 0 0 1 4,0 v1.6" fill="none" stroke="#2F7D4F" stroke-width="1.1"/><rect x="7.6" y="16.4" width="6" height="4.4" rx="1" fill="#2F7D4F"/><text x="17" y="19.6" font-size="6.6" font-weight="700" fill="#3D3935">${e.text || ``}</text>`,
      s =
        r === `warning`
          ? `<rect x="3" y="25" width="114" height="38" rx="2" fill="#C9372C"/>
           <path d="M60,30 L66,40 H54 Z" fill="#FFFFFF"/>
           <text x="60" y="49" text-anchor="middle" font-size="6.4" font-weight="800" fill="#FFFFFF">${K(`Your connection`)}</text>
           <text x="60" y="56" text-anchor="middle" font-size="6.4" font-weight="800" fill="#FFFFFF">${K(`is not private`)}</text>`
          : `<rect x="8" y="28" width="34" height="5" rx="2.5" fill="#C9BFAF"/>
           <rect x="8" y="37" width="104" height="6.5" rx="1.6" fill="#FFFFFF" stroke="#CFC7B9" stroke-width=".8"/>
           <rect x="8" y="46" width="104" height="6.5" rx="1.6" fill="#FFFFFF" stroke="#CFC7B9" stroke-width=".8"/>
           <rect x="86" y="59" width="26" height="5" rx="2" fill="${a ? `#E5A09A` : `#7FB98F`}"/>`;
    return {
      svg: `${J(t - 0.7, t + 0.7, n - i + 0.6, n + i - 0.6, 0, 4, sA, 1.3, 2)}
        ${Kk(t, n - i, n + i, 4, 70, 0.4, [`#F4EEE5`, `#FFFDF6`, `#D9CFBF`], { r: 3.5 })}
        <g transform="${q(t + 0.2, n - i, 70)}">
          <path d="M0,9 H120" stroke="${H}" stroke-width=".9"/>
          <circle cx="6" cy="4.6" r="1.6" fill="#E5534B"/><circle cx="11" cy="4.6" r="1.6" fill="#EFB041"/><circle cx="16" cy="4.6" r="1.6" fill="#7FB98F"/>
          <rect x="4" y="12" width="112" height="10" rx="5" fill="${a ? `#FDE3DF` : `#F1ECE2`}" stroke="${a ? `#E5A09A` : `#CFC7B9`}" stroke-width=".9"/>
          ${o}
          ${s}
        </g>`,
      top: W(t, n, 80),
      r: 4.685714285714286,
    };
  },
  phone(e) {
    let { x: t, y: n } = e,
      r = e.state || `code`,
      i = 38 / 14 / 2,
      o = e.text || ``,
      s;
    if (r === `sms`)
      s = `<text x="7" y="17" font-size="4" font-weight="700" fill="#8A8278">${K(`Messages`)}</text>
        <rect x="6" y="21" width="26" height="18" rx="4" fill="#E9E3D8"/>
        <text x="9" y="28" font-size="3.9" fill="#3D3935">${K(`Your code is`)}</text>
        <text x="9" y="35.6" font-size="6" font-weight="800" fill="#3D3935">${o}</text>`;
    else if (r === `chat`)
      s = `<text x="7" y="17" font-size="4" font-weight="700" fill="#8A8278">${e.sub || K(`Chat`)}</text>
        <rect x="5" y="21" width="26" height="9" rx="3" fill="#E9E3D8"/>
        <text x="8" y="27" font-size="3.6" font-weight="600" fill="#3D3935">${o}</text>
        <rect x="12" y="33" width="21" height="9" rx="3" fill="#CBBAE6"/>
        <circle cx="24" cy="37.5" r="1" fill="#6E45D8"/><circle cx="27.5" cy="37.5" r="1" fill="#6E45D8"/><circle cx="31" cy="37.5" r="1" fill="#6E45D8"/>`;
    else if (r === `push`)
      s = `<text x="19" y="20" text-anchor="middle" font-size="5.2" font-weight="800" fill="#3D3935">${K(`Sign in?`)}</text>
        <text x="19" y="28" text-anchor="middle" font-size="3.8" fill="#6E675D">${o}</text>
        <rect x="5" y="40" width="12.5" height="9" rx="2.4" fill="#F6C4BE" stroke="#C9372C" stroke-width=".7"/>
        <text x="${U(11.25)}" y="46" text-anchor="middle" font-size="3.6" font-weight="700" fill="#B3261E">${K(`Deny`)}</text>
        <rect x="20.5" y="40" width="12.5" height="9" rx="2.4" fill="#BDE8C9" stroke="#2F7D4F" stroke-width=".7"/>
        <text x="${U(26.75)}" y="46" text-anchor="middle" font-size="3.6" font-weight="700" fill="#2F7D4F">${K(`Approve`)}</text>`;
    else if (r === `match`)
      s = `<text x="19" y="20" text-anchor="middle" font-size="5.2" font-weight="800" fill="#3D3935">${K(`Sign in?`)}</text>
        <text x="19" y="28" text-anchor="middle" font-size="3.6" fill="#6E675D">${K(`enter the number shown`)}</text>
        <rect x="10" y="32" width="18" height="11" rx="2" fill="#FFFFFF" stroke="#2F6FB6" stroke-width=".9"/>
        <text x="19" y="40.6" text-anchor="middle" font-size="6.6" font-weight="800" fill="#2F6FB6">${o}</text>`;
    else if (r === `attach`)
      s = `<text x="7" y="17" font-size="4" font-weight="700" fill="#8A8278">${K(`Messages`)}</text>
        <rect x="6" y="21" width="26" height="21" rx="4" fill="#E9E3D8"/>
        ${a(`file`, 19, 28.5, 8.5, { stroke: 1.7, color: `#3D3935` })}
        <text x="19" y="38.6" text-anchor="middle" font-size="3.8" font-weight="800" fill="#3D3935">${o}</text>
        <text x="19" y="49" text-anchor="middle" font-size="3.6" fill="#8A8278">${K(`unopened`)}</text>`;
    else if (r === `wallet`)
      s = `<text x="7" y="17" font-size="4" font-weight="700" fill="#8A8278">${K(`Wallet`)}</text>
        <rect x="5" y="20" width="28" height="17" rx="2.4" fill="${e.color || `#3B6FB6`}"/>
        <rect x="8" y="24" width="5" height="4" rx=".8" fill="#E2AE45"/>
        <text x="8" y="34" font-size="3.6" font-weight="800" fill="#FFFFFF">${o}</text>
        ${a(`nfc`, 19, 46, 8, { stroke: 1.8, color: `#2F6FB6` })}`;
    else if (r === `alert`)
      s = `<circle cx="19" cy="27" r="10" fill="#FDE3DF" stroke="#B3261E" stroke-width=".8"/>
        ${a(e.glyph || `radio`, 19, 27, 13, { stroke: 1.9, color: `#B3261E` })}
        <text x="19" y="45" text-anchor="middle" font-size="3.9" font-weight="700" fill="#3D3935">${o}</text>`;
    else if (r === `call`) {
      let t = e.fake ? `#B3261E` : `#2F6FB6`;
      s = `<circle cx="19" cy="21" r="7.5" fill="${e.fake ? `#FDE3DF` : `#DCE8F7`}" stroke="${t}" stroke-width=".8"/>
        ${a(e.glyph || `user`, 19, 21, 10, { stroke: 1.9, color: t })}
        <text x="19" y="34" text-anchor="middle" font-size="4.2" font-weight="800" fill="#3D3935">${o}</text>
        <text x="19" y="39.5" text-anchor="middle" font-size="3.4" font-weight="600" fill="${e.fake ? `#B3261E` : `#8A8278`}">${e.sub || K(`calling…`)}</text>
        <circle cx="11" cy="49" r="3.8" fill="#E5484D"/><circle cx="27" cy="49" r="3.8" fill="#2FBF71"/>`;
    } else
      s =
        r === `passkey`
          ? `<circle cx="19" cy="27" r="10" fill="#DDF3E4" stroke="#2F7D4F" stroke-width=".8"/>
        ${a(e.glyph || `fingerprint`, 19, 27, 13, { stroke: 1.9, color: `#2F7D4F` })}
        <text x="19" y="45" text-anchor="middle" font-size="3.9" font-weight="700" fill="#3D3935">${o}</text>`
          : `<text x="19" y="20" text-anchor="middle" font-size="4" font-weight="700" fill="#8A8278">${K(`Authenticator`)}</text>
        <text x="19" y="33" text-anchor="middle" font-size="7.4" font-weight="800" fill="#2F6FB6">${o}</text>
        <rect x="7" y="39" width="24" height="2.4" rx="1.2" fill="#E3DCCF"/>
        <rect x="7" y="39" width="${U(24 * 0.6)}" height="2.4" rx="1.2" fill="#2F6FB6"/>`;
    return {
      svg: `${J(t - 0.6, t + 0.6, n - i + 0.3, n + i - 0.3, 0, 4, sA, 1.3, 2)}
        ${Kk(t, n - i, n + i, 4, 68, 0.34, [`#4A5263`, `#2E3440`, `#1D222B`], { r: 5 })}
        <g transform="${q(t + 0.17, n - i, 68)}">
          <rect x="2.6" y="5" width="32.8" height="54" rx="3" fill="#FFFDF6"/>
          <rect x="14" y="2" width="10" height="1.6" rx=".8" fill="#4A5263"/>
          ${s}
        </g>`,
      top: W(t, n, 78),
      r: 1.7571428571428571,
    };
  },
  fob(e) {
    let { x: t, y: n } = e,
      r = e.state === `lit`,
      i = r ? `#3FD07A` : `#E2AE45`;
    return {
      svg: `${J(t - 0.9, t + 0.9, n - 1.8, n + 1.8, 0, 5, sA, 1.3, 2)}
        ${J(t - 0.55, t + 0.55, n + 0.9, n + 1.7, 6, 8, aA, 1.1, 1)}
        ${J(t - 0.6, t + 0.6, n - 1.5, n + 0.9, 5, 9, oA, 1.3, 3)}
        <g transform="${Uk(t, n - 0.35, 9)}">
          ${r ? `<circle cx="0" cy="0" r="9" fill="#3FD07A" opacity=".35"/>` : ``}
          <circle cx="0" cy="0" r="5.4" fill="${i}" stroke="${H}" stroke-width="1"/>
          <circle cx="0" cy="0" r="2.6" fill="none" stroke="${r ? `#1F7A45` : `#A97E22`}" stroke-width=".8"/>
        </g>`,
      top: W(t, n, 22),
      r: 2,
    };
  },
  cookie(e) {
    let { x: t, y: n } = e,
      r = [
        [-6, -3],
        [5, -6],
        [2, 5],
        [-5, 7],
        [9, 2],
        [-1, -1],
      ]
        .map(([e, t]) => `<ellipse cx="${e}" cy="${t}" rx="2" ry="1.6" fill="#5A3A1E"/>`)
        .join(``);
    return {
      svg: `${Jk(t, n, 1.5, 0, 3, `#D2C6B5`, `#F4EEE5`)}
        ${Jk(t, n, 1.15, 3, 7, `#B9773A`, `#E3A85F`)}
        <g transform="${Uk(t, n, 7)}">${r}</g>`,
      top: W(t, n, 16),
      r: 1.6,
    };
  },
  card(e) {
    let { x: t, y: n } = e,
      r = e.state || `chip`,
      i = 50 / 14 / 2,
      o = e.text || ``,
      s = r === `clone` ? `#F4EEE5` : e.color || `#3B6FB6`,
      c;
    if (r === `seed`) {
      let r = [0, 1, 2]
        .map((e) =>
          [0, 1, 2, 3]
            .map(
              (t) =>
                `<text x="${4 + e * 15.5}" y="${12 + t * 5.6}" font-size="3" font-weight="800" fill="#B5AB9E">${e * 4 + t + 1}</text><rect x="${8 + e * 15.5}" y="${9.6 + t * 5.6}" width="${[9, 7, 8, 6][(t + e) % 4]}" height="2.4" rx="1" fill="#6B6358"/>`,
            )
            .join(``),
        )
        .join(``);
      return {
        svg: `${J(t - 0.6, t + 0.6, n - i + 0.4, n + i - 0.4, 0, 4, sA, 1.3, 2)}
          ${Kk(t, n - i, n + i, 4, 36, 0.2, [`#F4EEE5`, `#FFFDF6`, `#D9CFBF`], { r: 2, sw: 1.3 })}
          <g transform="${q(t + 0.1, n - i, 36)}">
            <text x="4" y="6" font-size="3.4" font-weight="800" fill="${e.color || `#8A6114`}" letter-spacing=".3">${o || K(`RECOVERY PHRASE`)}</text>
            ${r}
          </g>`,
        top: W(t, n, 46),
        r: 2.085714285714286,
      };
    }
    return (
      (c =
        r === `stripe` || r === `clone`
          ? `<rect x="0" y="4.5" width="50" height="7" fill="#1D222B"/>
        ${
          r === `stripe`
            ? `<rect x="4" y="15" width="30" height="6" rx="1" fill="#FFFDF6"/><path d="M6,17 H30 M6,19 H26" stroke="#D2C6B5" stroke-width=".7"/>
        <rect x="35" y="15" width="11" height="6" rx="1" fill="#FFFFFF" stroke="${H}" stroke-width=".6"/>
        <text x="40.5" y="19.6" text-anchor="middle" font-size="3.8" font-weight="800" fill="#2E3440">${o}</text>`
            : `<text x="5" y="22" font-size="4.2" font-weight="700" fill="#B3261E">${o}</text>`
        }`
          : `<rect x="6" y="9" width="9" height="7" rx="1.4" fill="#E2AE45" stroke="#8A6114" stroke-width=".7"/>
        <path d="M6,12.5 H15 M10.5,9 V16" stroke="#8A6114" stroke-width=".5"/>
        ${a(`nfc`, 40, 12, 9, { stroke: 1.8, color: `#FFFFFF` })}
        <text x="6" y="26" font-size="4.6" font-weight="800" fill="#FFFFFF" letter-spacing=".3">${o}</text>`),
      {
        svg: `${J(t - 0.6, t + 0.6, n - i + 0.4, n + i - 0.4, 0, 4, sA, 1.3, 2)}
        ${Kk(t, n - i, n + i, 4, 36, 0.2, s, { r: 3, sw: 1.3 })}
        <g transform="${q(t + 0.1, n - i, 36)}">
          ${c}
        </g>`,
        top: W(t, n, 46),
        r: 2.085714285714286,
      }
    );
  },
  ledger(e) {
    let { x: t, y: n } = e,
      r = (e.rows || []).slice(0, 4),
      i = e.state === `bad`,
      a = r
        .map((e, t) => {
          let n = t === r.length - 1;
          return `${n && i ? `<rect x="32" y="${6.4 + t * 7}" width="26" height="6.4" rx="1" fill="#F8D5CF"/>` : ``}<text x="32.5" y="${11.6 + t * 7}" font-size="5.2" font-weight="800" fill="${n && i ? `#B3261E` : `#3D3935`}">${e}</text>`;
        })
        .join(``),
      o = [0, 1, 2, 3, 4]
        .map((e) => `<path d="M5,${9 + e * 6} H26" stroke="#D6CEC0" stroke-width="1.6" stroke-linecap="round"/>`)
        .join(``);
    return {
      svg: `${J(t - 0.9, t + 0.9, n - 1.2, n + 1.2, 0, 14, lA, 1.3, 2)}
        <g transform="${q(t, n - 2.142857142857143, 52)}">
          <rect x="1.4" y="1.4" width="60" height="38" rx="2" fill="#1D222B" opacity=".3"/>
          <rect x="-1.5" y="-1.5" width="63" height="41" rx="3" fill="#7A4E2D" stroke="${H}" stroke-width="1.2"/>
          <rect x="0" y="0" width="30" height="38" rx="1.4" fill="#FFF8EC" stroke="${H}" stroke-width=".8"/>
          <rect x="30" y="0" width="30" height="38" rx="1.4" fill="#FFFDF6" stroke="${H}" stroke-width=".8"/>
          ${o}${a}
          ${e.state === `stamp` ? `<circle cx="53" cy="31" r="5" fill="#2FBF71" stroke="#17663B" stroke-width=".9"/><path d="M50.6,31 l1.8,1.9 l3.4,-3.8" fill="none" stroke="#FFFFFF" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>` : ``}
        </g>`,
      top: W(t, n, 62),
      r: 2.342857142857143,
    };
  },
  hwwallet(e) {
    let { x: t, y: n } = e,
      r = 58 / 14 / 2,
      i = e.state === `bad`,
      a = e.state === `confirm` || i;
    return {
      svg: `${J(t - 0.7, t + 0.7, n - r + 0.3, n + r - 0.3, 0, 4, sA, 1.3, 2)}
        <g transform="${q(t, n - r, 36)}">
          <rect x="1.4" y="1.4" width="58" height="32" rx="4" fill="#1D222B" opacity=".3"/>
          <rect x="0" y="0" width="58" height="32" rx="4" fill="#2E3440" stroke="${H}" stroke-width="1.3"/>
          <rect x="4" y="4" width="50" height="${a ? 16 : 24}" rx="1.6" fill="#0F1218"/>
          <text x="29" y="${e.sub ? 11 : a ? 14 : 18}" text-anchor="middle" font-size="6" font-weight="800" fill="${i ? `#FF6B6B` : `#F4EEE5`}">${e.text || ``}</text>
          ${e.sub ? `<text x="29" y="17.4" text-anchor="middle" font-size="4.8" font-weight="700" fill="${i ? `#FF9B9B` : `#A7B2BE`}">${e.sub}</text>` : ``}
          ${a ? `<rect x="8" y="23" width="15" height="6" rx="3" fill="#E5484D"/><rect x="35" y="23" width="15" height="6" rx="3" fill="#2FBF71"/>` : ``}
        </g>`,
      top: W(t, n, 46),
      r: 2.3714285714285714,
    };
  },
  vending(e) {
    let { x: t, y: n } = e,
      r = t - 1,
      i = t + 1,
      a = n - 1.7,
      o = n + 1.7,
      s = (o - a) * 14,
      c = e.state === `drained`,
      l = Bk(e.fill ?? 0.8),
      u = Math.round(l * 5),
      d = Array.from({ length: u }, (e, t) =>
        [0, 1, 2, 3]
          .map(
            (e) =>
              `<circle cx="${U(9 + e * ((s - 18) / 3))}" cy="${U(43 - t * 4.4)}" r="2.6" fill="#F2C14E" stroke="#8A6114" stroke-width=".7"/>`,
          )
          .join(``),
      ).join(``),
      f = c
        ? [
            [1.9, -1.2],
            [2.5, -0.2],
            [2.1, 0.9],
            [3, 0.4],
          ]
            .map(([e, r]) => Jk(t + e, n + r, 0.45, 0, 2, `#C8923A`, `#F2C14E`, { sw: 1 }))
            .join(``)
        : ``;
    return {
      svg: `${J(r, i, a, o, 0, 54, e.color === `purple` ? [`#CBBEF0`, `#9F8BE0`, `#7C63D0`] : [`#9FD3C7`, `#5FB3A1`, `#3F8F7E`], 1.5, 3)}
        <g transform="${q(i, a, 54)}">
          <rect x="4" y="5" width="${U(s - 8)}" height="11" rx="1.6" fill="${c ? `#5A1A1A` : `#0F1218`}" stroke="${H}" stroke-width=".9"/>
          <text x="${U(s / 2)}" y="12.6" text-anchor="middle" font-size="5" font-weight="800" fill="${c ? `#FF6B6B` : `#7CF0A8`}">${e.text || `contract`}</text>
          <rect x="4" y="19" width="${U(s - 8)}" height="27" rx="1.6" fill="#E9F4F7" fill-opacity=".85" stroke="${H}" stroke-width=".9"/>
          ${d}
          <rect x="${U(s - 12)}" y="48" width="6" height="1.6" rx=".8" fill="#2E3440"/>
          <rect x="6" y="48" width="${U(s - 22)}" height="4" rx="1" fill="#2E3440"/>
        </g>
        ${f}`,
      top: W(t, n, 62),
      r: 2.4,
    };
  },
  router(e) {
    let { x: t, y: n } = e,
      r = e.state === `evil`,
      i = e.state === `off`,
      a = r ? `#E5484D` : `#3FD07A`,
      o = r ? `#E5484D` : `#5A6272`,
      s = (e, n, i) => {
        let [a, s] = W(t - 0.9, e, 9),
          c = a + i,
          l = s - n;
        return `<path d="M${U(a)},${U(s)} L${U(c)},${U(l)}" stroke="${H}" stroke-width="4.4" stroke-linecap="round"/>
        <path d="M${U(a)},${U(s)} L${U(c)},${U(l)}" stroke="${r ? `#4A5263` : `#E9E3D8`}" stroke-width="2.6" stroke-linecap="round"/>
        <circle cx="${U(c)}" cy="${U(l)}" r="2.2" fill="${o}" stroke="${H}" stroke-width=".9"/>`;
      },
      c = ``;
    for (let e = 0; e < 4; e++)
      c += `<circle class="${i ? `` : `led`}" style="animation-delay:${(e * 0.35).toFixed(2)}s" cx="${U(10 + e * 7)}" cy="4.6" r="1.5" fill="${i ? `#3A4250` : e === 0 ? `#F2C14E` : a}"/>`;
    return {
      svg: `${s(n - 1.4, 26, -5)}${s(n + 1.4, 26, 5)}${r ? s(n, 40, 0) : ``}
        ${J(t - 1.4, t + 1.4, n - 2, n + 2, 0, 9, r ? oA : cA, 1.5, 2)}
        <g transform="${q(t + 1.4, n - 2, 9)}">${c}<rect x="${U(42)}" y="3" width="8" height="3" rx="1.2" fill="${r ? `#2E3440` : `#CFC7B9`}"/></g>`,
      top: W(t, n, r ? 52 : 40),
      r: 2.6,
    };
  },
  paint(e) {
    let { x: t, y: n } = e,
      r = e.fill || `#F2C14E`,
      i = Vk * 1.05,
      a = i / 2,
      [o, s] = W(t, n, 0),
      c = s - 20,
      l = (e, t) =>
        `M${U(o - i)},${U(s - t)} V${U(s - e)} A${U(i)},${U(a)} 0 0 0 ${U(o + i)},${U(s - e)} V${U(s - t)} A${U(i)},${U(a)} 0 0 1 ${U(o - i)},${U(s - t)} Z`;
    return {
      svg: `${Xk(o, s, i * 1.1)}
        <path d="${l(0, 20)}" fill="#D5D9DF"/>
        <path d="${l(4, 15)}" fill="${r}"/>
        <path d="M${U(o - i)},${U(c)} V${U(s)} A${U(i)},${U(a)} 0 0 0 ${U(o + i)},${U(s)} V${U(c)}" fill="none" stroke="${H}" stroke-width="1.4"/>
        <ellipse cx="${U(o)}" cy="${U(c)}" rx="${U(i)}" ry="${U(a)}" fill="#E3E6EA" stroke="${H}" stroke-width="1.4"/>
        <ellipse cx="${U(o)}" cy="${U(c + 0.6)}" rx="${U(i * 0.8)}" ry="${U(a * 0.8)}" fill="${r}" stroke="${H}" stroke-width=".9"/>
        <ellipse cx="${U(o - i * 0.28)}" cy="${U(c - a * 0.12)}" rx="${U(i * 0.22)}" ry="${U(a * 0.2)}" fill="#FFFFFF" opacity=".4"/>`,
      top: W(t, n, 28),
      r: 1.3,
    };
  },
  sieve(e) {
    let { x: t, y: n } = e,
      r = 2.1,
      i = Vk * r,
      a = i / 2,
      [o, s] = W(t, n, 0),
      c = s - 9,
      l = ``;
    for (let e = -4; e <= 4; e++) {
      let i = (e / 5) * r,
        a = Math.sqrt(r * r - i * i) * 0.94,
        o = W(t + i, n - a, 9),
        s = W(t + i, n + a, 9),
        c = W(t - a, n + i, 9),
        u = W(t + a, n + i, 9);
      l += `M${U(o[0])},${U(o[1])} L${U(s[0])},${U(s[1])} M${U(c[0])},${U(c[1])} L${U(u[0])},${U(u[1])} `;
    }
    let u = [
      [-0.7, -0.5, `#F2C14E`],
      [0.6, 0.4, `#9FD28F`],
      [-0.2, 0.9, `#F2C14E`],
      [0.9, -0.8, `#A9C5E8`],
    ]
      .map(([e, r, i]) => {
        let [a, o] = W(t + e, n + r, 12);
        return `<circle cx="${U(a)}" cy="${U(o)}" r="4" fill="${i}" stroke="${H}" stroke-width="1.1"/>`;
      })
      .join(``);
    return {
      svg: `${Xk(o, s, i * 1.05)}
        ${Jk(t, n, r, 0, 9, `#C8A46E`, `#C8A46E`, { cap: !1 })}
        <ellipse cx="${U(o)}" cy="${U(c)}" rx="${U(i)}" ry="${U(a)}" fill="#E3D3B4" stroke="${H}" stroke-width="1.4"/>
        <ellipse cx="${U(o)}" cy="${U(c)}" rx="${U(i * 0.94)}" ry="${U(a * 0.94)}" fill="#F4ECDD"/>
        <path d="${l}" stroke="#B9A88C" stroke-width=".9"/>
        ${u}`,
      top: W(t, n, 21),
      r: 2.3000000000000003,
    };
  },
  mosaic(e) {
    let { x: t, y: n } = e,
      r = e.cells || [],
      i = r.length,
      a = i ? r[0].length : 0,
      o = e.cell || 0.5,
      s = t - (i * o) / 2,
      c = n - (a * o) / 2,
      l = {};
    for (let e = 0; e < i; e++)
      for (let t = 0; t < a; t++) {
        let n = r[e][t],
          i = W(s + e * o, c + t * o, 3),
          a = W(s + e * o, c + (t + 1) * o, 3),
          u = W(s + (e + 1) * o, c + (t + 1) * o, 3),
          d = W(s + (e + 1) * o, c + t * o, 3);
        (l[n] = l[n] || []).push(
          `M${U(i[0])},${U(i[1])}L${U(a[0])},${U(a[1])}L${U(u[0])},${U(u[1])}L${U(d[0])},${U(d[1])}Z`,
        );
      }
    let u = Object.entries(l)
        .map(
          ([e, t]) => `<path d="${t.join(``)}" fill="${e}" stroke="${e}" stroke-width=".5" stroke-linejoin="round"/>`,
        )
        .join(``),
      d = 0.4;
    return {
      svg: `${J(s - d, s + i * o + d, c - d, c + a * o + d, 0, 3, [`#E9E3D8`, `#CFC7B9`, `#B8AFA0`], 1.4, 2)}${u}`,
      top: W(s, c + a * o, 9),
      r: Math.max(i, a) * o * 0.78,
    };
  },
  archive(e) {
    let { x: t, y: n } = e,
      r = Bk(e.fill),
      i = t - 1.4,
      a = t + 1.4,
      o = n - 1.6,
      s = n + 1.6,
      c = 3 + r * 28,
      l = [W(i + 0.2, o + 0.2, c), W(i + 0.2, s - 0.2, c), W(a - 0.2, s - 0.2, c), W(a - 0.2, o + 0.2, c)],
      u = r > 0.05 ? `<path d="${ED(l, 2)}" fill="#FFF8EC" stroke="${H}" stroke-width="1"/>` : ``,
      d =
        r > 0.05
          ? [0, 1, 2]
              .map((e) => {
                let [t, n] = [W(i + 0.5 + e * 0.7, o + 0.5, c), W(i + 0.5 + e * 0.7, s - 0.5, c)];
                return `<path d="M${t[0]},${t[1]} L${n[0]},${n[1]}" stroke="#D6CEC0" stroke-width="1.2"/>`;
              })
              .join(``)
          : ``;
    return {
      svg: `${`<path d="${ED([W(i, o, 24), W(i, s, 24), W(a, s, 24), W(a, o, 24)], 2)}" fill="#8A6A44"/>`}${u}${d}${J(i, a, o, s, 0, 24, lA, 1.5, 2).replace(/<path d="[^"]*" fill="#E6BD84"\/>/, ``)}
        <g transform="${q(a, o, 24)}"><rect x="10" y="6" width="${U(3.2 * 14 - 20)}" height="7" rx="1.5" fill="#FFF8EC" stroke="${H}" stroke-width=".9"/></g>`,
      top: W(t, n, 34),
      r: 2.2,
    };
  },
  monitor(e) {
    let { x: t, y: n } = e,
      r = e.state || `ok`,
      i = 82 / 14 / 2,
      a = { bsod: `#1F5BB8`, ransom: `#1A0F0F` }[r] || `#14202E`,
      o = ``;
    if (r === `bsod`)
      o = `<text x="6" y="14" font-size="11" font-weight="800" fill="#FFFFFF">:(</text>
        <text x="6" y="26" font-size="5.4" font-weight="700" fill="#FFFFFF">${e.text || K(`Your PC ran into a problem`)}</text>
        <text x="6" y="33" font-size="4.6" font-weight="600" fill="#CFE0FA">${e.sub || ``}</text>
        <path d="M6,40 H53" stroke="#9EC1F2" stroke-width="2" stroke-linecap="round"/>`;
    else if (r === `ransom`) {
      let t = 75 / 2;
      o = `<path d="M33.5,13 v-3.4 a4,4 0 0 1 8,0 v3.4" fill="none" stroke="#E5484D" stroke-width="2"/>
        <rect x="31" y="12.5" width="13" height="10" rx="1.6" fill="#E5484D"/><circle cx="${t}" cy="17.4" r="1.6" fill="#1A0F0F"/>
        <text x="${t}" y="32" text-anchor="middle" font-size="5.6" font-weight="800" fill="#FF6B6B">${e.text || K(`Your files are encrypted`)}</text>
        <text x="${t}" y="40" text-anchor="middle" font-size="4.8" font-weight="700" fill="#F2C14E">${e.sub || ``}</text>`;
    } else if (r === `scada` || r === `tripped`) {
      let t = r === `tripped`;
      o = `<text x="5" y="8.5" font-size="5" font-weight="800" fill="#CFE0FA">${e.text || K(`Substation`)}</text>
        <path d="M6,15 H69" stroke="#F2C14E" stroke-width="1.8"/>
        ${[12, 75 / 2, 63]
          .map(
            (
              e,
            ) => `<path d="M${U(e)},15 V${t ? 21 : 38} M${U(e)},${t ? 29 : 15} V38" stroke="${t ? `#7A8494` : `#F2C14E`}" stroke-width="1.4"/>
          <rect x="${U(e - 4)}" y="21" width="8" height="8" rx="1" fill="${t ? `none` : `#2FBF71`}" stroke="${t ? `#E5484D` : `#2FBF71`}" stroke-width="1.4"/>
          <path d="M${U(e - 3.5)},41 L${U(e)},38 L${U(e + 3.5)},41 Z" fill="${t ? `#4A5263` : `#F2C14E`}"/>`,
          )
          .join(``)}`;
    } else if (r === `call`) {
      let t = [`#3B6FB6`, `#7A5AC8`, `#2F8F6B`, `#C77B30`],
        n = (n, r, i) => {
          let a = 3 + n * 36,
            o = 11 + r * 18,
            s = e.fake && i < 3;
          return `<rect x="${U(a)}" y="${U(o)}" width="${U(33)}" height="${U(16)}" rx="1.4" fill="${s ? `#2A1A1E` : `#243244`}" stroke="${s ? `#FF6B6B` : `#3E5068`}" stroke-width="${s ? 1 : 0.6}"/>
          <path d="M${U(a + 33 / 2 - 6.5)},${U(o + 16)} Q${U(a + 33 / 2)},${U(o + 16 - 7.5)} ${U(a + 33 / 2 + 6.5)},${U(o + 16)} Z" fill="${t[i]}"/>
          <circle cx="${U(a + 33 / 2)}" cy="${U(o + 8 - 0.6)}" r="3.6" fill="#E8B98F"/>
          <path d="M${U(a + 33 / 2 - 3.7)},${U(o + 8 - 1.2)} A3.7,3.7 0 0 1 ${U(a + 33 / 2 + 3.7)},${U(o + 8 - 1.2)} Z" fill="#3D2A1E"/>
          ${s ? `<text x="${U(a + 2)}" y="${U(o + 4.6)}" font-size="3.6" font-weight="800" fill="#FF6B6B">AI</text>` : ``}`;
        };
      o = `<circle cx="6" cy="6" r="1.8" fill="#E5484D"/>
        <text x="10" y="7.8" font-size="4.8" font-weight="800" fill="#CFE0FA">${e.text || K(`Video call`)}</text>
        ${n(0, 0, 0)}${n(1, 0, 1)}${n(0, 1, 2)}${n(1, 1, 3)}`;
    } else if (r === `shell`) {
      let t = e.alarm ? `#FF6B6B` : `#9FB0C4`;
      o = `<rect x="0" y="0" width="75" height="47" rx="1.8" fill="#0D1117"/>
        <text x="4" y="10" font-size="5" font-weight="800" fill="#7CF0A8">$ <tspan fill="#E6EDF3">${e.text || ``}</tspan></text>
        <text x="4" y="19" font-size="4.6" font-weight="700" fill="${t}">${e.sub || ``}</text>
        <text x="4" y="27" font-size="4.6" font-weight="700" fill="${t}">${e.note || ``}</text>
        <text x="4" y="${e.note ? 36 : 28}" font-size="5" font-weight="800" fill="#7CF0A8">$</text>
        <rect class="led" x="10" y="${e.note ? 32 : 24}" width="3.4" height="5" fill="#7CF0A8"/>`;
    } else if (r === `code`) {
      let t = [0.55, 0.7, 0.45, 0.8, 0.5, 0.62],
        n = [0, 1, 1, 2, 1, 0],
        r = e.bug === void 0 ? -1 : e.bug;
      o = `<text x="4" y="7.6" font-size="4.6" font-weight="800" fill="#CFE0FA">${e.text || `main.c`}</text>
        ${t
          .map((t, i) => {
            let a = 12 + i * 5.6,
              o = i === r,
              s = e.fixed ? `#2FBF71` : `#E5484D`;
            return `${o ? `<rect x="1" y="${U(a - 1.8)}" width="73" height="4.6" fill="${s}" opacity=".32"/>` : ``}
            <text x="2.6" y="${U(a + 1.6)}" font-size="3.2" fill="#5E6E82">${i + 1}</text>
            <rect x="${U(8 + n[i] * 5)}" y="${U(a - 0.6)}" width="${U(57 * t)}" height="2" rx="1" fill="${o ? s : [`#7CC4F0`, `#C9A7F0`, `#9FB0C4`][i % 3]}"/>`;
          })
          .join(``)}`;
    } else {
      let t = e.alarm,
        n = Array.from(
          { length: 12 },
          (t, n) => `${U(5 + (65 / 11) * n)},${U(30 - (e.flat ? 0 : Math.sin(n * 0.9) * 5))}`,
        ).join(` `);
      o = `<text x="5" y="9.5" font-size="5.6" font-weight="800" fill="${t ? `#FF6B6B` : `#7CF0A8`}">${e.text || ``}</text>
        <text x="5" y="17" font-size="4.6" font-weight="600" fill="#9FB0C4">${e.sub || ``}</text>
        <polyline points="${n}" fill="none" stroke="${t ? `#FF6B6B` : `#7CF0A8`}" stroke-width="1.5" stroke-linejoin="round"/>
        <path d="M5,40 H${75 / 2} M43.5,40 H70" stroke="#33465C" stroke-width="2.2" stroke-linecap="round"/>`;
    }
    return {
      svg: `${J(t - 0.7, t + 0.7, n - 1.1, n + 1.1, 0, 3, sA, 1.3, 2)}
        ${J(t - 0.2, t + 0.2, n - 0.25, n + 0.25, 3, 16, [`#5A6272`, `#4A5263`, `#3B4252`], 1, 1)}
        ${Kk(t, n - i, n + i, 14, 68, 0.36, [`#4A5263`, `#3B4252`, `#252A33`], { r: 3 })}
        <g transform="${q(t + 0.18, n - i, 68)}">
          <rect x="3.5" y="3.5" width="75" height="47" rx="1.8" fill="${a}"/>
          <g transform="translate(3.5 3.5)">${o}</g>
        </g>`,
      top: W(t, n, 76),
      r: 3.228571428571428,
    };
  },
  centrifuge(e) {
    let { x: t, y: n } = e,
      r = e.state || ``,
      i = r === `fast` || r === `broken`,
      a = J(t - 1.1, t + 1.1, n - 3.6, n + 3.6, 0, 9, aA, 1.4, 2),
      o = `<g transform="${q(t + 1.1, n - 3.6, 9)}"><rect x="${U(28.4)}" y="1.6" width="44" height="6" rx="1.4" fill="${i ? `#5A1A1A` : `#0F1218`}"/><text x="${U(50.4)}" y="6.4" text-anchor="middle" font-size="5" font-weight="800" fill="${i ? `#FF6B6B` : `#7CF0A8`}">${e.text || ``}</text></g>`,
      s = (e, n) => {
        let a = r === `broken` && n === 1,
          o = Jk(t, e, 0.78, 9, 56, a ? `#E5A09A` : `#C9D2DC`, a ? `#F8D5CF` : `#E9EEF3`),
          [s, c] = W(t, e, 26);
        if (
          ((o += `<path d="M${U(s - Vk * 0.78)},${U(c)} A${U(Vk * 0.78)},${U(Vk * 0.39)} 0 0 0 ${U(s + Vk * 0.78)},${U(c)}" fill="none" stroke="${a ? `#B3261E` : `#8994A1`}" stroke-width="1.6"/>`),
          a)
        ) {
          let [n, r] = W(t, e, 9);
          o = `<g transform="rotate(34 ${U(n)} ${U(r)})">${o}</g>`;
        } else if (i) {
          let [n, r] = W(t, e, 60);
          o += `<path d="M${U(n - 9)},${U(r)} a10,4 0 0 0 18,0" fill="none" stroke="#E5484D" stroke-width="1.6" stroke-linecap="round"/><path d="M${U(n + 9)},${U(r)} l-3.2,-1.4 M${U(n + 9)},${U(r)} l-0.4,-3.2" stroke="#E5484D" stroke-width="1.6" stroke-linecap="round"/>`;
        }
        return o;
      };
    return { svg: `${a}${o}${s(n + 2.3, 0)}${s(n, 1)}${s(n - 2.3, 2)}`, top: W(t, n, 70), r: 3.4 };
  },
  plc(e) {
    let { x: t, y: n } = e,
      r = e.state === `bad`,
      i = [0, 1, 2, 3]
        .map((e) => {
          let t = 5 + (34.800000000000004 / 4) * e,
            n = 34.800000000000004 / 4 - 2;
          return `<rect x="${U(t)}" y="12" width="${U(n)}" height="20" rx="1" fill="${e === 0 ? `#2B8A7E` : `#3B4252`}" stroke="${H}" stroke-width=".8"/>
          <circle class="led" style="animation-delay:${(e * 0.3).toFixed(1)}s" cx="${U(t + n / 2)}" cy="16" r="1.4" fill="${r ? `#E5484D` : `#3FD07A`}"/>
          <path d="M${U(t + 2)},22 H${U(t + n - 2)} M${U(t + 2)},26 H${U(t + n - 2)}" stroke="#7F8B98" stroke-width="1"/>`;
        })
        .join(``);
    return {
      svg: `${J(t - 1, t + 1, n - 1.6, n + 1.6, 0, 38, sA, 1.5, 2)}
        <g transform="${q(t + 1, n - 1.6, 38)}">
          <rect x="3" y="3" width="${U(38.800000000000004)}" height="6" rx="1.2" fill="#2B2620"/>
          <text x="${U(44.800000000000004 / 2)}" y="7.6" text-anchor="middle" font-size="4.6" font-weight="800" fill="#F6D27A">${e.text || `controller`}</text>
          <path d="M3,22 H${U(41.800000000000004)}" stroke="#8994A1" stroke-width="3"/>
          ${i}
        </g>`,
      top: W(t, n, 46),
      r: 2.2,
    };
  },
  substation(e) {
    let { x: t, y: n } = e,
      r = e.state === `open`,
      i = [n + 0.9, n, n - 0.9]
        .map((e) => {
          let n = ``;
          for (let r = 0; r < 3; r++)
            n += Jk(t, e, 0.28 - r * 0.02, 26 + r * 5, 26 + r * 5 + 4, `#B8AFA0`, `#E9E3D8`, { sw: 1 });
          return n;
        })
        .join(``),
      [a, o] = [W(t, n + 0.9, 42), W(t, n - 0.9, 42)],
      s = `<path d="M${U(a[0])},${U(a[1])} L${U(o[0])},${U(o[1])}" stroke="${r ? `#7A8494` : `#F2C14E`}" stroke-width="2"/>`;
    return {
      svg: `${J(t - 1.3, t + 1.3, n - 1.4, n + 1.4, 0, 26, [`#B9D3B0`, `#8DB585`, `#6E9A66`], 1.5, 2)}
        <g transform="${q(t + 1.3, n - 1.4, 26)}">
          ${[0, 1, 2, 3].map((e) => `<path d="M${6 + e * 6},4 V22" stroke="#5E8A57" stroke-width="2"/>`).join(``)}
          <rect x="${U(24.199999999999996)}" y="5" width="11" height="11" rx="1.4" fill="#2B2620"/>
          <circle class="${r ? `blink` : ``}" cx="${U(29.699999999999996)}" cy="10.5" r="3.2" fill="${r ? `#E5484D` : `#3FD07A`}"/>
        </g>
        ${i}${s}`,
      top: W(t, n, 50),
      r: 2.2,
    };
  },
  turbine(e) {
    let { x: t, y: n } = e,
      [r, i] = W(t, n, 0),
      a = r,
      o = i - 104,
      s = (e) =>
        `<path d="M0,0 C3,-8 3,-22 0,-34 C-2.4,-22 -3,-8 0,0 Z" fill="#F4F1EA" stroke="${H}" stroke-width="1.1" transform="rotate(${e})"/>`;
    return {
      svg: `${J(t - 0.6, t + 0.6, n - 0.6, n + 0.6, 0, 4, sA, 1.2, 1.5)}
        <path d="M${U(r - 3.4)},${U(i - 3)} L${U(r - 1.6)},${U(o + 4)} L${U(r + 1.6)},${U(o + 4)} L${U(r + 3.4)},${U(i - 3)} Z" fill="#F4F1EA" stroke="${H}" stroke-width="1.2"/>
        <rect x="${U(a - 5)}" y="${U(o - 3)}" width="14" height="7" rx="2.4" fill="#E3D9CB" stroke="${H}" stroke-width="1.2"/>
        <g transform="translate(${U(a - 5)} ${U(o)})"><g class="${e.state === `off` ? `` : `spin slow`}"><circle r="34" fill="none"/>${s(0)}${s(120)}${s(240)}<circle r="3" fill="#CFC7B9" stroke="${H}" stroke-width="1.1"/></g></g>`,
      top: [r, o - 40],
      r: 1.4,
    };
  },
  ship(e) {
    let { x: t, y: n } = e,
      r = t - 1.3,
      i = t + 1.3,
      a = n - 4,
      o = n + 3,
      s = [`#4A5263`, `#3B4252`, `#2E3440`],
      c = [W(r, o, 12), W(t, o + 2.2, 12), W(i, o, 12)],
      l = [W(i, o, 0.5), W(t, o + 2.2, 2), W(t, o + 2.2, 12), W(i, o, 12)],
      u = (e, t) =>
        `<path d="${e.map((e, t) => `${t ? `L` : `M`}${U(e[0])},${U(e[1])}`).join(` `)} Z" fill="${t}" stroke="${H}" stroke-width="1.4" stroke-linejoin="round"/>`,
      d = [
        [n + 1.6, `#D9705A`],
        [n + 0.2, `#3B6FB6`],
        [n - 1.2, `#F2C14E`],
      ]
        .map(([e, n]) => J(t - 0.9, t + 0.9, e - 0.6, e + 0.6, 12, 20, [n, n, n], 1.1, 1))
        .join(``),
      f = ``;
    if (e.state === `anchor`) {
      let [e, n] = W(t, a - 4.5, 0),
        [r, i] = W(t, a, 4);
      f = `<path d="M${U(r)},${U(i)} L${U(e)},${U(n - 4)}" stroke="#5A6272" stroke-width="2" stroke-dasharray="3 2"/>
        <path d="M${U(e)},${U(n - 6)} V${U(n + 3)} M${U(e - 5)},${U(n)} Q${U(e)},${U(n + 6)} ${U(e + 5)},${U(n)}" fill="none" stroke="${H}" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="${U(e)}" cy="${U(n - 7.5)}" r="1.8" fill="none" stroke="${H}" stroke-width="1.6"/>`;
    }
    return {
      svg: `${f}${u(l, s[1])}${u(c, `#5A6272`)}
        ${J(r, i, a, o, 0, 12, s, 1.4, 2)}
        <g transform="${q(i, a, 12)}"><path d="M2,9 H${U((o - a) * 14 - 2)}" stroke="#D9705A" stroke-width="2.4"/></g>
        ${d}
        ${J(t - 1, t + 1, a + 0.2, a + 1.6, 12, 30, cA, 1.3, 1.5)}
        <g transform="${q(t + 1, a + 0.2, 30)}"><rect x="3" y="3" width="${U(1.4 * 14 - 6)}" height="4" rx="1" fill="#2E3440"/></g>`,
      top: W(t, n, 38),
      r: 3,
    };
  },
  tank(e) {
    let { x: t, y: n } = e,
      r = e.state === `off`,
      [i, a] = W(t, n, 0),
      o = Vk * 1.7;
    return {
      svg: `${Jk(t, n, 1.7, 0, 30, r ? `#CFC7B9` : `#F4EEE5`, r ? `#B8AFA0` : `#E3D9CB`)}
        <path d="M${U(i - o)},${U(a - 10)} A${U(o)},${U(o / 2)} 0 0 0 ${U(i + o)},${U(a - 10)}" fill="none" stroke="${r ? `#E5484D` : `#D9705A`}" stroke-width="3"/>
        <path d="M${U(i + 6)},${U(a + o / 2 - 1)} V${U(a - 30 + o / 2 - 2)} M${U(i + 11)},${U(a + o / 2 - 2)} V${U(a - 30 + o / 2 - 3)}" stroke="#8994A1" stroke-width="1.2"/>
        ${[0, 1, 2, 3, 4].map((e) => `<path d="M${U(i + 6)},${U(a + o / 2 - 4 - e * 6)} H${U(i + 11)}" stroke="#8994A1" stroke-width="1"/>`).join(``)}`,
      top: W(t, n, 46),
      r: 1.9,
    };
  },
  gpu(e) {
    let { x: t, y: n } = e,
      r = e.state || `on`,
      i = r !== `off`,
      a = r === `locked`,
      o = (e, t) => `<g transform="translate(${U(e)} ${U(t)})">
        <circle r="6.6" fill="#1D222B" stroke="${H}" stroke-width=".9"/>
        <g class="${i ? `spin` : ``}"><path d="M0,0 L0,-5.2 A5.2,5.2 0 0 1 3.7,-3.7 Z M0,0 L4.8,1.9 A5.2,5.2 0 0 1 2.2,4.7 Z M0,0 L-4.8,2.2 A5.2,5.2 0 0 1 -4.6,-2.4 Z" fill="#8994A1"/></g>
        <circle r="1.5" fill="#A7B2BE"/></g>`,
      s = (e) => `${J(t - 1.2, t + 1.2, n - 2, n + 2, e, e + 22, oA, 1.5, 2)}
        <g transform="${q(t + 1.2, n - 2, e + 22)}">
          ${[0.16, 0.38, 0.6].map((e) => o(56 * e, 11)).join(``)}
          <rect x="${U(42)}" y="5" width="${U(10.08)}" height="3" rx="1" fill="#76B900"/>
          <circle class="${i ? `led` : ``}" cx="${U(43.68)}" cy="16" r="1.4" fill="${i ? `#3FD07A` : `#4A5263`}"/>
          <circle class="${i ? `led` : ``}" style="animation-delay:.5s" cx="${U(48.16)}" cy="16" r="1.4" fill="${i ? `#3FD07A` : `#4A5263`}"/>
        </g>`,
      c = i
        ? `<ellipse class="qglow" cx="${U(W(t, n, 22)[0])}" cy="${U(W(t, n, 22)[1])}" rx="40" ry="26" fill="${a ? `#2FBF71` : `#22B8CF`}" opacity=".28" filter="url(#glow)"/>`
        : ``,
      l = a
        ? `<g transform="${Uk(t - 1.2, n - 2, 44)}"><g transform="translate(${U(28)} ${U(16.8)})">
          <rect x="-7" y="-5" width="14" height="11" rx="2" fill="#2FBF71" stroke="#17663B" stroke-width="1.2"/>
          <path d="M-4,-5 v-3 a4,4 0 0 1 8,0 v3" fill="none" stroke="#17663B" stroke-width="2"/>
          <circle cx="0" cy="0.5" r="1.6" fill="#17663B"/></g></g>`
        : ``;
    return { svg: `${c}${s(0)}${s(22)}${l}`, top: W(t, n, 54), r: 2.8 };
  },
  qchip(e) {
    let { x: t, y: n } = e,
      r = e.n || 5,
      i = e.size || 2.2,
      a = e.state || ``,
      o = (2 * i) / r,
      s = (e) => 14 * (e + 0.5) * o,
      c = new Set((e.errors || []).map(([e, t]) => `${e},${t}`)),
      l = Math.min(4, 14 * o * 0.24),
      u = ``,
      d = ``;
    for (let e = 0; e < r; e++)
      for (let t = 0; t < r; t++) {
        (t + 1 < r && (u += `M${U(s(t))},${U(s(e))} H${U(s(t + 1))} `),
          e + 1 < r && (u += `M${U(s(t))},${U(s(e))} V${U(s(e + 1))} `));
        let n = c.has(`${e},${t}`);
        d += `<circle cx="${U(s(t))}" cy="${U(s(e))}" r="${U(l)}" fill="${n ? `#E5484D` : a === `off` ? `#9AA3AF` : uA}" stroke="${H}" stroke-width="1"/>`;
      }
    let f = { violet: uA, green: `#2FBF71`, red: `#E5484D`, amber: `#F2A93B` },
      p = 14 * o * 0.42,
      m = (e.patches || [])
        .map((e) => {
          let t = f[e.tone || `violet`] || e.tone,
            n = 14 * o * (e.s - 1) + 2 * p;
          return `<rect x="${U(s(e.c) - p)}" y="${U(s(e.r) - p)}" width="${U(n)}" height="${U(n)}" rx="5" fill="${t}" fill-opacity=".16" stroke="${t}" stroke-width="2.2"/>`;
        })
        .join(``),
      [h, g] = W(t, n, 7);
    return {
      svg: `${a === `running` ? `<ellipse class="qglow" cx="${U(h)}" cy="${U(g)}" rx="${U(Vk * i * 1.2)}" ry="${U(Vk * i * 0.6)}" fill="${uA}" opacity=".35" filter="url(#glow)"/>` : ``}${J(t - i, t + i, n - i, n + i, 0, 7, [`#E9EDF3`, `#AEB8C6`, `#8C97A7`], 1.5, 2)}
        <g transform="${Uk(t - i, n - i, 7)}">
          <rect x="${U(2.52)}" y="${U(2.52)}" width="${U(14 * (2 * i - 0.36))}" height="${U(14 * (2 * i - 0.36))}" rx="3" fill="#F6F1FF" stroke="#C9BCEB" stroke-width="1"/>
          <path d="${u}" stroke="#A99BD6" stroke-width="1.6"/>
          ${m}${d}
        </g>`,
      top: W(t - i, n + i, 13),
      r: i * 1.1,
    };
  },
  lattice(e) {
    let { x: t, y: n } = e,
      r = e.size || 3,
      i = (e.unit || 0.8) * 14,
      [a, o] = e.basis || [
        [1, 0],
        [0, 1],
      ],
      s = 2 * r * 14,
      c = (e, t) => [s / 2 + e * i, s / 2 - t * i],
      l = ([e, t]) => e > 6 && e < s - 6 && t > 6 && t < s - 6,
      u = Math.max(0, e.noise || 0),
      d = (e, t, n) => {
        let r = Math.sin(e * 12.9898 + t * 78.233 + n * 37.719) * 43758.5453;
        return (r - Math.floor(r)) * 2 - 1;
      },
      f = { violet: uA, green: `#2FBF71`, red: `#E5484D`, amber: `#F2A93B`, blue: `#3B82C4`, ink: H },
      p = a[0] * o[1] - a[1] * o[0] || 1,
      m = (s / 2 - 6) / i,
      h = [
        [-m, -m],
        [m, -m],
        [-m, m],
        [m, m],
      ].map(([e, t]) => [(e * o[1] - t * o[0]) / p, (t * a[0] - e * a[1]) / p]),
      g = (e) => Math.floor(Math.min(...h.map((t) => t[e]))) - 1,
      _ = (e) => Math.ceil(Math.max(...h.map((t) => t[e]))) + 1,
      v = Math.min(4.2, i * 0.2),
      y = new Map();
    for (let e = g(0); e <= _(0); e++)
      for (let t = g(1); t <= _(1); t++) {
        let n = e * a[0] + t * o[0],
          r = e * a[1] + t * o[1],
          s = c(n, r);
        if (!l(s)) continue;
        let f = !n && !r;
        y.set(`${e},${t}`, {
          o: f,
          x: s[0] + (f ? 0 : d(e, t, 1) * u * i * 0.62),
          y: s[1] + (f ? 0 : d(e, t, 2) * u * i * 0.62),
        });
      }
    let b = ``,
      x = ``,
      S = ``;
    for (let [t, n] of y) {
      let [r, a] = t.split(`,`).map(Number);
      if (e.mesh)
        for (let e of [y.get(`${r + 1},${a}`), y.get(`${r},${a + 1}`)])
          e && (b += `M${U(n.x)},${U(n.y)} L${U(e.x)},${U(e.y)} `);
      (u > 0.02 &&
        !n.o &&
        (x += `<circle cx="${U(n.x)}" cy="${U(n.y)}" r="${U(v + u * i * 0.55)}" fill="${uA}" opacity="${U(0.1 + u * 0.14)}"/>`),
        (S += `<circle cx="${U(n.x)}" cy="${U(n.y)}" r="${U(n.o ? v * 1.25 : v)}" fill="${n.o ? H : uA}" fill-opacity="${U(n.o ? 1 : 1 - u * 0.4)}" stroke="${H}" stroke-width="${+!n.o}" stroke-opacity="${U(1 - u * 0.55)}"/>`));
    }
    let C = (e.vecs || [])
        .map((e) => {
          let t = e._a ?? 1;
          if (t < 0.01) return ``;
          let n = f[e.tone || `violet`] || e.tone,
            [r, i] = c(...(e.from || [0, 0])),
            [a, o] = c(...e.to),
            s = Math.hypot(a - r, o - i) || 1,
            l = (a - r) / s,
            u = (o - i) / s,
            d = Math.min(10, s * 0.6),
            p = d * 0.6,
            m = a - l * d,
            h = o - u * d;
          return `<g${t < 1 ? ` opacity="${U(t)}"` : ``}><path d="M${U(r)},${U(i)} L${U(m)},${U(h)}" stroke="${n}" stroke-width="3.4" stroke-linecap="round"/>
          <path d="M${U(a)},${U(o)} L${U(m - u * p)},${U(h + l * p)} L${U(m + u * p)},${U(h - l * p)} Z" fill="${n}" stroke="${n}" stroke-width="1" stroke-linejoin="round"/></g>`;
        })
        .join(``),
      ee = (e.marks || [])
        .map((e) => {
          let t = e._a ?? 1;
          if (t < 0.01) return ``;
          let n = f[e.tone || `red`] || e.tone,
            [r, a] = c(...e.at),
            o = 0.4 + 0.6 * t,
            s;
          return (
            (s =
              e.kind === `ring`
                ? `<circle cx="${U(r)}" cy="${U(a)}" r="${U((e.r || 0.5) * i * o)}" fill="${n}" fill-opacity=".1" stroke="${n}" stroke-width="1.8" stroke-dasharray="4 3"/>`
                : e.kind === `cross`
                  ? `<path d="M${U(r - 7 * o)},${U(a - 7 * o)} L${U(r + 7 * o)},${U(a + 7 * o)} M${U(r + 7 * o)},${U(a - 7 * o)} L${U(r - 7 * o)},${U(a + 7 * o)}" stroke="${n}" stroke-width="3.6" stroke-linecap="round"/>`
                  : `<circle cx="${U(r)}" cy="${U(a)}" r="${U((v + 2.2) * o)}" fill="${n}" stroke="${H}" stroke-width="1.2"/>`),
            t < 1 ? `<g opacity="${U(t)}">${s}</g>` : s
          );
        })
        .join(``);
    return {
      svg: `${J(t - r, t + r, n - r, n + r, 0, 3, [`#F4F1FB`, `#C9BFE0`, `#AFA3CF`], 1.5, 2)}
        <g transform="${Uk(t - r, n - r, 3)}">
          ${b ? `<path d="${b}" stroke="#B9AADF" stroke-width="1.3" stroke-opacity="${U(1 - u * 0.45)}"/>` : ``}
          ${x}${S}${C}${ee}
        </g>`,
      top: W(t - r, n + r, 9),
      r: r * 1.1,
    };
  },
};

function fA(e) {
  let t = (dA[e.model] || dA.padlock)(e),
    [n, r] = W(e.x, e.y, 0),
    i = e.lift,
    a = `
    <g opacity="${U(e.opacity)}">
      ${Xk(n, r, Vk * t.r * 1.05, 0.22 * (1 - Math.min(1, i / 140) * 0.85))}
      <g transform="translate(0 ${U(-i)})">${t.svg}</g>
    </g>`,
    o = [t.top[0], t.top[1] - i],
    s = W(e.x + t.r * 0.6, e.y - t.r * 0.6, 0),
    { over: c, half: l } = Zk(e, o, [s[0], s[1] - i]),
    u = Vk * t.r,
    d = [
      [n - u, r - i],
      [n - u, o[1] + 8],
      [n + u, o[1] + 8],
      [n + u, r - i],
      [n, r + u / 2 - i],
    ];
  return {
    body: a,
    over: c ? `<g opacity="${U(e.opacity)}">${c}</g>` : ``,
    poly: d,
    badge: [n + u * 0.6, o[1] + 12],
    bounds: [
      Math.min(n - u - 8, o[0] - l - 6),
      o[1] - 6 - (e.tags || []).length * 26,
      Math.max(n + u + 8, o[0] + l + 6),
      r + u / 2 + 10 + (e.label ? 34 : 0),
    ],
  };
}

var pA = { r: 6, n: 3, tone: `teal`, opacity: 1 };

var mA = { teal: `#2A9D8F`, red: `#E5484D`, violet: `#8B5CF6`, amber: `#F2A93B`, green: `#2FBF71`, cyan: `#22B8CF` };

function hA(e) {
  let [t, n] = W(e.x, e.y, 0),
    r = Vk * e.r,
    i = mA[e.tone] || e.tone,
    a = `<ellipse cx="${U(t)}" cy="${U(n)}" rx="${U(r)}" ry="${U(r / 2)}" fill="${i}" fill-opacity=".06" stroke="${i}" stroke-opacity=".35" stroke-width="1.2" stroke-dasharray="4 5"/>`;
  for (let o = 0; o < e.n; o++)
    a += `<ellipse class="ring-wave" style="animation-delay:${((o * 2.4) / e.n).toFixed(2)}s" cx="${U(t)}" cy="${U(n)}" rx="${U(r)}" ry="${U(r / 2)}" fill="none" stroke="${i}" stroke-width="2"/>`;
  return {
    body: `<g opacity="${U(e.opacity)}">${a}</g>`,
    over: ``,
    poly: null,
    bounds: [t - r - 4, n - r / 2 - 4, t + r + 4, n + r / 2 + 4],
  };
}

var gA = { pwned: 0, shield: 0, alarm: 0 };

Object.assign(Sk, { figure: nA, prop: fA, rings: hA });

var _A = Sk.block;

((Sk.block = (e) => _A((e.pwned || 0) > 0.5 ? { ...e, color: `red` } : e)),
  Object.assign(Ck, { figure: Qk, prop: rA, rings: pA }));

for (let e of Object.values(Ck)) Object.assign(e, { ...gA, ...e });

var vA = (e, t, n = 1) => `
  <g transform="translate(${U(e)} ${U(t)}) scale(${U(n)})">
    <circle r="12.5" cy="2" fill="${xD}"/>
    <circle r="12.5" fill="#E5484D" stroke="${H}" stroke-width="1.5"/>
    <path d="M-5.8,-1.2 A5.8,5.8 0 1 1 5.8,-1.2 Q5.8,2 3.6,3.2 V5.6 H-3.6 V3.2 Q-5.8,2 -5.8,-1.2 Z" fill="#FFFFFF"/>
    <circle cx="-2.3" cy="-1.4" r="1.6" fill="#E5484D"/><circle cx="2.3" cy="-1.4" r="1.6" fill="#E5484D"/>
    <path d="M-1.6,4.2 V5.6 M0,4.2 V5.6 M1.6,4.2 V5.6" stroke="#E5484D" stroke-width=".8"/>
    <path d="M-7.6,7.4 L7.6,-6.2 M-7.6,-6.2 L7.6,7.4" stroke="#FFFFFF" stroke-width="1.9" stroke-linecap="round" opacity=".9" transform="translate(0 1) scale(.92)" style="display:none"/>
  </g>`;

var yA = (e) => Math.min(...e.map((e) => e[1]));

var bA = (e) => Math.max(...e.map((e) => e[0]));

function xA(e, t) {
  let n = t.pwned || 0,
    r = t.shield || 0,
    i = t.alarm || 0;
  if (n < 0.01 && r < 0.01 && i < 0.01) return e;
  let a = { ...e },
    [o, s, c, l] = wk(t),
    [u, d] = W((o + s) / 2, (c + l) / 2, 0),
    f = Math.max(s - o, l - c) / 2;
  if (i > 0.01) {
    let e = Vk * (f + 1.2);
    a.body = `<g opacity="${U(i)}"><ellipse class="alarm-ring" cx="${U(u)}" cy="${U(d)}" rx="${U(e)}" ry="${U(e / 2)}" fill="#E5484D" fill-opacity=".12" stroke="#E5484D" stroke-width="2.4"/></g>${a.body}`;
  }
  if (
    (n > 0.01 &&
      t.type !== `device` &&
      t.type !== `block` &&
      (a.body += `<g opacity="${U(Math.min(1, n) * 0.72)}" filter="url(#pwned-tint)">${e.body}</g>`),
    n > 0.01)
  ) {
    let t = e.badge || (e.poly ? [bA(e.poly) - 10, yA(e.poly) + 4] : [u, d - 40]),
      r = 0.4 + 0.6 * Math.min(1, n * 1.15);
    a.over = `${a.over}<g opacity="${U(Math.min(1, n * 1.6))}">${vA(t[0], t[1], r)}</g>`;
  }
  if (r > 0.01) {
    let n = d - (t.lift || 0),
      i = e.poly || [
        [u - 30, n],
        [u + 30, n - 60],
      ],
      o = Math.max(Vk * (f + 0.4), ...i.map((e) => Math.abs(e[0] - u))) * 1.3 + 6,
      s = o * 0.8;
    for (let [e, t] of i) {
      let r = Math.min(0.9, Math.abs(e - u) / o);
      t < n && (s = Math.max(s, (n - t + 8) / Math.sqrt(1 - r * r)));
    }
    let c = 0.88 + 0.12 * Math.min(1, r),
      l = o * c,
      p = s * c;
    ((a.body += `<g opacity="${U(Math.min(1, r))}">
        <path d="M${U(u - l)},${U(n)} A${U(l)},${U(p)} 0 0 1 ${U(u + l)},${U(n)} A${U(l)},${U(l / 2)} 0 0 1 ${U(u - l)},${U(n)} Z" fill="#2FBF71" fill-opacity=".1" stroke="#2FBF71" stroke-width="1.8"/>
        <path d="M${U(u - l * 0.62)},${U(n - p * 0.62)} A${U(l * 0.8)},${U(p * 0.85)} 0 0 1 ${U(u - l * 0.08)},${U(n - p * 0.96)}" fill="none" stroke="#FFFFFF" stroke-opacity=".7" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M${U(u - l)},${U(n)} A${U(l)},${U(l / 2)} 0 0 0 ${U(u + l)},${U(n)}" fill="none" stroke="#2FBF71" stroke-opacity=".5" stroke-width="1.2" stroke-dasharray="3 4"/>
      </g>`),
      e.bounds &&
        (a.bounds = [
          Math.min(e.bounds[0], u - l - 4),
          Math.min(e.bounds[1], n - p - 4),
          Math.max(e.bounds[2], u + l + 4),
          Math.max(e.bounds[3], n + l / 2 + 4),
        ]));
  }
  return a;
}

var SA = `#FFF8EC`;

var CA = `#2B2620`;

var wA = (e = !0) =>
  `<rect x="-7.5" y="-5.5" width="15" height="11" rx="1.6" fill="${SA}" stroke="${CA}" stroke-width="1.3"/>${e ? `<path d="M-7,-5 L0,1.2 L7,-5" fill="none" stroke="${CA}" stroke-width="1.1" stroke-linejoin="round"/>` : ``}`;

var TA = {
  letter: `<path d="M-7.5,-5.5 L0,-11 L7.5,-5.5 Z" fill="#EFE3CC" stroke="${CA}" stroke-width="1.1" stroke-linejoin="round"/>
    <rect x="-5.4" y="-9.6" width="10.8" height="9" rx=".8" fill="#FFFFFF" stroke="${CA}" stroke-width="1"/>
    <path d="M-3.6,-7.4 H3.6 M-3.6,-5.3 H3.6 M-3.6,-3.2 H1.8" stroke="#7A7268" stroke-width="1"/>
    <path d="M-7.5,-5.5 V5.5 H7.5 V-5.5 L0,0.6 Z" fill="${SA}" stroke="${CA}" stroke-width="1.3" stroke-linejoin="round"/>`,
  sealed: `${wA()}<circle cy="1.2" r="3.3" fill="#2FBF71" stroke="#17663B" stroke-width="1.1"/><path d="M0,0 V2.4" stroke="#FFFFFF" stroke-width="1.2" stroke-linecap="round"/>`,
  pq: `${wA()}<circle cx="-2.6" cy="1.6" r="3" fill="#2FBF71" stroke="#17663B" stroke-width="1"/><circle cx="2.6" cy="1.6" r="3" fill="#8B5CF6" stroke="#4C1D95" stroke-width="1"/>`,
  tampered: `<rect x="-7.5" y="-5.5" width="15" height="11" rx="1.6" fill="#FDE3DF" stroke="#B3261E" stroke-width="1.4"/><path d="M-7,-5 L0,1.2 L7,-5" fill="none" stroke="#B3261E" stroke-width="1.1"/>
    <path d="M-0.7,-1.6 A3,3 0 0 0 -0.7,4.4 Z" transform="rotate(-16 -0.7 4.4) translate(-0.8 0)" fill="#E5484D" stroke="#7A1F18" stroke-width=".9" stroke-linejoin="round"/>
    <path d="M0.7,-1.6 A3,3 0 0 1 0.7,4.4 Z" transform="rotate(16 0.7 4.4) translate(0.8 0)" fill="#E5484D" stroke="#7A1F18" stroke-width=".9" stroke-linejoin="round"/>`,
  malware: `<rect x="-7.5" y="-5.5" width="15" height="11" rx="1.6" fill="#2B2620" stroke="#E5484D" stroke-width="1.4"/>
    <path d="M-3.2,-0.6 A3.2,3.2 0 1 1 3.2,-0.6 Q3.2,1.2 2,1.8 V3.2 H-2 V1.8 Q-3.2,1.2 -3.2,-0.6 Z" fill="#FFFFFF"/>
    <circle cx="-1.3" cy="-0.8" r=".95" fill="#2B2620"/><circle cx="1.3" cy="-0.8" r=".95" fill="#2B2620"/>`,
  key: `<circle cx="-4.2" r="3.8" fill="none" stroke="${CA}" stroke-width="4.4"/><path d="M-0.4,0 H8.4 M5,0 V3.4 M7.8,0 V2.6" stroke="${CA}" stroke-width="3.6" stroke-linecap="square"/>
    <circle cx="-4.2" r="3.8" fill="none" stroke="#F2C14E" stroke-width="2.4"/><path d="M-0.4,0 H8.4 M5,0 V3.4 M7.8,0 V2.6" stroke="#F2C14E" stroke-width="1.8" stroke-linecap="square"/>`,
  coin: `<circle r="6" fill="#F2C14E" stroke="#8A6114" stroke-width="1.4"/><circle r="4.2" fill="none" stroke="#C8923A" stroke-width=".9"/><text y="2.8" text-anchor="middle" font-size="7.6" font-weight="800" fill="#8A6114">₿</text>`,
  card: `<rect x="-7.5" y="-5" width="15" height="10" rx="1.6" fill="#3B6FB6" stroke="${CA}" stroke-width="1.2"/><rect x="-5.2" y="-2.6" width="4" height="3.2" rx=".7" fill="#E2AE45" stroke="#8A6114" stroke-width=".6"/><path d="M-5.2,2.9 H5" stroke="#FFFFFF" stroke-width="1.2" stroke-dasharray="2 1"/>`,
  cash: `<rect x="-8" y="-5" width="16" height="10" rx="1.3" fill="#A8DDB0" stroke="#2F6B3A" stroke-width="1.2"/><rect x="-6.2" y="-3.3" width="12.4" height="6.6" rx=".8" fill="none" stroke="#5E9E68" stroke-width=".7"/><circle r="2.4" fill="#E4F4E6" stroke="#2F6B3A" stroke-width=".9"/>`,
  route: `<path d="M-4.5,6 V-8" stroke="${CA}" stroke-width="1.6" stroke-linecap="round"/><path d="M-4.5,-8 H5 L8.5,-4.5 L5,-1 H-4.5 Z" fill="#2FBF71" stroke="#17663B" stroke-width="1.2" stroke-linejoin="round"/><path d="M-1.5,-4.5 H4" stroke="#FFFFFF" stroke-width="1.3" stroke-linecap="round"/>`,
  badroute: `<path d="M-4.5,6 V-8" stroke="${CA}" stroke-width="1.6" stroke-linecap="round"/><path d="M-4.5,-8 H5 L8.5,-4.5 L5,-1 H-4.5 Z" fill="#E5484D" stroke="#7A1F18" stroke-width="1.2" stroke-linejoin="round"/><path d="M-1.5,-4.5 H4" stroke="#FFFFFF" stroke-width="1.3" stroke-linecap="round"/>`,
  signal: `<circle r="2.6" fill="#2A9D8F" stroke="#14524A" stroke-width="1"/><path d="M4,-4.5 A6.5,6.5 0 0 1 4,4.5 M-4,-4.5 A6.5,6.5 0 0 0 -4,4.5 M7,-7 A10,10 0 0 1 7,7 M-7,-7 A10,10 0 0 0 -7,7" fill="none" stroke="#2A9D8F" stroke-width="1.6" stroke-linecap="round"/>`,
  noise: `<path d="M-8.5,0 L-6,-5 L-3.5,4 L-1,-6 L1.5,5 L4,-4 L6.5,3 L8.5,-1" fill="none" stroke="#E5484D" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`,
  prompt: `<path d="M-8,-6.5 H8 V4 H-1 L-5,7.5 V4 H-8 Z" fill="#FFFFFF" stroke="${CA}" stroke-width="1.2" stroke-linejoin="round"/><path d="M-5,-3 H5 M-5,0.4 H2" stroke="#7A7268" stroke-width="1.1" stroke-linecap="round"/>`,
  order: `<path d="M-8,-6.5 H8 V4 H-1 L-5,7.5 V4 H-8 Z" fill="#FDE3DF" stroke="#B3261E" stroke-width="1.3" stroke-linejoin="round"/><path d="M0,-4.4 V-0.6" stroke="#B3261E" stroke-width="2" stroke-linecap="round"/><circle cx="0" cy="2" r="1.1" fill="#B3261E"/>`,
  voice: `<circle r="7" fill="#DCE8F7" stroke="#2F6FB6" stroke-width="1.2"/><path d="M-4,-1.2 V1.2 M-2,-3 V3 M0,-4.4 V4.4 M2,-2.4 V2.4 M4,-1 V1" stroke="#2F6FB6" stroke-width="1.3" stroke-linecap="round"/>`,
  fakevoice: `<circle r="7" fill="#FDE3DF" stroke="#B3261E" stroke-width="1.3"/><path d="M-4,-1.2 V1.2 M-2,-3 V3 M0,-4.4 V4.4 M2,-2.4 V2.4 M4,-1 V1" stroke="#B3261E" stroke-width="1.3" stroke-linecap="round"/>`,
  weights: `<rect x="-7" y="-7" width="14" height="14" rx="2" fill="#E7DDF5" stroke="#4C1D95" stroke-width="1.2"/><path d="M-7,-2.3 H7 M-7,2.3 H7 M-2.3,-7 V7 M2.3,-7 V7" stroke="#8B5CF6" stroke-width=".9"/><rect x="-2.3" y="-2.3" width="4.6" height="4.6" fill="#8B5CF6"/>`,
  badweights: `<rect x="-7" y="-7" width="14" height="14" rx="2" fill="#FDE3DF" stroke="#B3261E" stroke-width="1.3"/><path d="M-7,-2.3 H7 M-7,2.3 H7 M-2.3,-7 V7 M2.3,-7 V7" stroke="#E5484D" stroke-width=".9"/><rect x="-2.3" y="-2.3" width="4.6" height="4.6" fill="#B3261E"/>`,
  bug: `<circle r="7" fill="#FDE3DF" stroke="#B3261E" stroke-width="1.2"/><ellipse cy="1" rx="2.8" ry="3.6" fill="#B3261E"/><circle cy="-3.4" r="1.7" fill="#B3261E"/><path d="M-2.6,-0.4 H-5 M2.6,-0.4 H5 M-2.6,2.4 L-4.6,4 M2.6,2.4 L4.6,4" stroke="#B3261E" stroke-width="1" stroke-linecap="round"/>`,
  patch: `<g transform="rotate(-30)"><rect x="-8" y="-3.6" width="16" height="7.2" rx="3.6" fill="#BDE8C9" stroke="#17663B" stroke-width="1.2"/><rect x="-2.8" y="-2.8" width="5.6" height="5.6" rx="1" fill="#2FBF71"/></g>`,
  fuzz: `<rect x="-8" y="-5.5" width="16" height="11" rx="1.6" fill="#EDE7DC" stroke="${CA}" stroke-width="1.1"/><text y="2.6" text-anchor="middle" font-size="7" font-weight="800" fill="#6E675D" font-family="monospace">%?#</text>`,
  doc: `<path d="M-5.5,-7.5 H2.5 L5.5,-4.5 V7.5 H-5.5 Z" fill="#FFFFFF" stroke="${CA}" stroke-width="1.2" stroke-linejoin="round"/><path d="M-3.4,-3 H3.4 M-3.4,0 H3.4 M-3.4,3 H1.4" stroke="#7A7268" stroke-width="1"/>`,
  baddoc: `<path d="M-5.5,-7.5 H2.5 L5.5,-4.5 V7.5 H-5.5 Z" fill="#FDE3DF" stroke="#B3261E" stroke-width="1.3" stroke-linejoin="round"/><path d="M-3.4,-3 H3.4 M-3.4,0 H3.4" stroke="#E5484D" stroke-width="1"/><circle cx="1.6" cy="4" r="1.8" fill="#B3261E"/>`,
  power: `<path d="M1.6,-8 L-5,1 L-0.6,1 L-1.8,8 L5,-1.4 L0.6,-1.4 Z" fill="#F6C944" stroke="#7A5A12" stroke-width="1.2" stroke-linejoin="round"/>`,
  update: `<rect x="-7" y="-6" width="14" height="12" rx="1.6" fill="#E6BD84" stroke="${CA}" stroke-width="1.2"/><path d="M-7,-2 H7" stroke="#B8854C" stroke-width="1"/><path d="M0,-3.6 V3 M-3,0.4 L0,3.4 L3,0.4" fill="none" stroke="#3B6FB6" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`,
  badupdate: `<rect x="-7" y="-6" width="14" height="12" rx="1.6" fill="#E6BD84" stroke="#7A1F18" stroke-width="1.3"/><path d="M-7,-2 H7" stroke="#B8854C" stroke-width="1"/><path d="M-3,-3 L3,3 M3,-3 L-3,3" stroke="#E5484D" stroke-width="2.2" stroke-linecap="round"/>`,
  ether: `<circle r="6" fill="#B9A8F0" stroke="#4C1D95" stroke-width="1.4"/><path d="M0,-4.2 L2.8,0.4 L0,2 L-2.8,0.4 Z M0,2.8 L2.6,1.2 L0,4.6 L-2.6,1.2 Z" fill="#4C1D95"/>`,
  qubit: `<circle r="6.6" fill="#E7DDF5" stroke="#4C1D95" stroke-width="1.3"/><ellipse rx="6.6" ry="2.2" fill="none" stroke="#8B5CF6" stroke-width=".8" stroke-dasharray="2 2"/><path d="M0,0 L3.2,-4.6" stroke="#4C1D95" stroke-width="1.6" stroke-linecap="round"/><circle cx="3.2" cy="-4.6" r="1.5" fill="#8B5CF6"/>`,
  bit: `<rect x="-7.5" y="-6" width="15" height="12" rx="2" fill="#FFFFFF" stroke="${CA}" stroke-width="1.2"/><text y="3" text-anchor="middle" font-size="8" font-weight="800" fill="#3D3935" font-family="monospace">01</text>`,
  onion3: `<circle r="9.4" fill="#FBE5BD" stroke="#8A6114" stroke-width="1.3"/><circle r="6.6" fill="#DCEFD2" stroke="#24521C" stroke-width="1.2"/><circle r="3.8" fill="#B9A8F0" stroke="#4C1D95" stroke-width="1.2"/>`,
  onion2: `<circle r="7.4" fill="#DCEFD2" stroke="#24521C" stroke-width="1.3"/><circle r="4.4" fill="#B9A8F0" stroke="#4C1D95" stroke-width="1.2"/>`,
  onion1: `<circle r="5.6" fill="#B9A8F0" stroke="#4C1D95" stroke-width="1.3"/><circle r="1.8" fill="#FFFFFF"/>`,
  cert: `<rect x="-6" y="-7.5" width="12" height="14" rx="1.4" fill="#FFFDF6" stroke="${CA}" stroke-width="1.2"/><path d="M-3.8,-4.6 H3.8 M-3.8,-2.4 H2.6" stroke="#B5AB9E" stroke-width="1.1"/><circle cx="2.2" cy="3" r="2.8" fill="#D64541" stroke="${CA}" stroke-width=".9"/>`,
};

var Y = (e) => `<svg class="lg-pkt" viewBox="-9 -12 18 18" width="18" height="18" aria-hidden="true">${TA[e]}</svg>`;

var EA = {
  closed: { bg: `#dcefd2`, fg: `#24521c`, icon: `lock` },
  open: { bg: `#fbe5bd`, fg: `#6d4a0c`, icon: `lockOpen` },
  broken: { bg: `#f8d5cf`, fg: `#8f2a22`, icon: `lockOpen` },
  pq: { bg: `#e7ddf5`, fg: `#47306f`, icon: `shieldCheck` },
};

function DA(e) {
  let t = EA[e] || EA.closed;
  return `<g>
    <circle r="10.5" cy="2" fill="${xD}"/>
    <circle r="10.5" fill="${t.bg}" stroke="${H}" stroke-width="1.4"/>
    ${a(t.icon, 0, -0.4, 12, { stroke: 2.3, color: t.fg })}
    ${e === `broken` ? `<path d="M-6,7 L6,-7" stroke="#8f2a22" stroke-width="2" stroke-linecap="round"/>` : ``}
  </g>`;
}

var OA = (e) => qD(zk(e));

var kA = `http://www.w3.org/2000/svg`;

var AA = (e, t = {}) => {
  let n = document.createElementNS(kA, e);
  for (let [e, r] of Object.entries(t)) n.setAttribute(e, r);
  return n;
};

var jA = {
  inOut: (e) => (e < 0.5 ? 4 * e * e * e : 1 - (-2 * e + 2) ** 3 / 2),
  out: (e) => 1 - (1 - e) ** 3,
  back: (e) => 1 + 2.35 * (e - 1) ** 3 + 1.35 * (e - 1) ** 2,
};

var MA = (e, t, n) => e + (t - e) * n;

var NA = (e) => Math.max(0, Math.min(1, e));

var PA = { exit: 420, move: 820, enter: 680, stagger: 130, draw: 560 };

var FA = 1.6;

var IA = 0.3;

var LA = 16;

var RA = 1.16;

var zA = 520;

var BA = { x: 10, top: 16, bottom: 10 };

var VA = 12;

var HA = [`tr`, `br`, `tl`, `bl`];

var UA = `__card`;

var WA = 16;

var GA = 21;

var KA = 9.5;

var qA = 7;

var JA = (e, t) => ({ w: e.w * t, h: (e.h + 4) * t });

var YA = (e, t) =>
  Math.max(0, Math.min(e[2], t[2]) - Math.max(e[0], t[0])) * Math.max(0, Math.min(e[3], t[3]) - Math.max(e[1], t[1]));

var XA = (e, t) => e[0] < t[2] && e[2] > t[0] && e[1] < t[3] && e[3] > t[1];

var ZA = (e, t, n) => {
  let r = !1;
  for (let i = 0, a = n.length - 1; i < n.length; a = i++) {
    let [o, s] = n[i],
      [c, l] = n[a];
    s > t != l > t && e < ((c - o) * (t - s)) / (l - s) + o && (r = !r);
  }
  return r;
};

var QA = (e, t, n, r) => {
  let i = (e, t, n) => Math.sign((t[0] - e[0]) * (n[1] - e[1]) - (t[1] - e[1]) * (n[0] - e[0]));
  return i(e, t, n) !== i(e, t, r) && i(n, r, e) !== i(n, r, t);
};

var $A = (e, t) => {
  if (e.some(([e, n]) => e > t[0] && e < t[2] && n > t[1] && n < t[3])) return !0;
  let n = [
    [t[0], t[1]],
    [t[2], t[1]],
    [t[2], t[3]],
    [t[0], t[3]],
  ];
  if (n.some(([t, n]) => ZA(t, n, e))) return !0;
  for (let t = 0; t < e.length; t++) {
    let r = e[t],
      i = e[(t + 1) % e.length];
    for (let e = 0; e < 4; e++) if (QA(r, i, n[e], n[(e + 1) % 4])) return !0;
  }
  return !1;
};

function ej(e, t) {
  let n = [],
    r = 0;
  for (let t = 0; t < e.length - 1; t++) {
    let i = Math.hypot(e[t + 1][0] - e[t][0], e[t + 1][1] - e[t][1]);
    (n.push(i), (r += i));
  }
  let i = r * t;
  for (let t = 0; t < n.length; t++) {
    if (i <= n[t] || t === n.length - 1) {
      let r = n[t] ? Math.min(1, i / n[t]) : 0,
        [a, o] = e[t],
        [s, c] = e[t + 1];
      return { x: a + (s - a) * r, y: o + (c - o) * r, dx: (s - a) / (n[t] || 1), dy: (c - o) / (n[t] || 1) };
    }
    i -= n[t];
  }
  return { x: e[0][0], y: e[0][1], dx: 1, dy: 0 };
}

function tj(e, t = 12) {
  let n = [];
  for (let r = 0; r < e.length - 1; r++) {
    let [i, a] = e[r],
      [o, s] = e[r + 1],
      c = Math.max(1, Math.round(Math.hypot(o - i, s - a) / t));
    for (let e = 0; e <= c; e++) n.push([i + ((o - i) * e) / c, a + ((s - a) * e) / c]);
  }
  return n;
}

function nj(e, t, n, r, i = -1, a = GA) {
  let o = qA,
    s = [];
  for (let [c, l] of [0, -0.1, 0.1, -0.2, 0.2, -0.3, 0.3, -0.4, 0.4].entries()) {
    let u = t + l;
    if (c && (u < 0.12 || u > 0.88)) continue;
    let { x: d, y: f, dx: p, dy: m } = ej(e, u),
      h;
    h =
      Math.abs(m) < 0.12
        ? [
            [0, -(a / 2 + o + 3)],
            [0, a / 2 + o + 3],
          ]
        : Math.abs(p) < 0.12
          ? [
              [n / 2 + o + 3, 0],
              [-(n / 2 + o + 3), 0],
            ]
          : p * m > 0
            ? [
                [n / 2 + o, -(a / 2 + o)],
                [-(n / 2 + o), a / 2 + o],
              ]
            : [
                [-(n / 2 + o), -(a / 2 + o)],
                [n / 2 + o, a / 2 + o],
              ];
    let g = h.map(([e, t]) => (t ? [e, t + Math.sign(t) * (a + 9)] : [e + Math.sign(e) * 26, t]));
    [...h, ...g].forEach(([e, t], o) => {
      let u = c * 4 + o,
        p = [d + e - n / 2, f + t - a / 2, d + e + n / 2, f + t + a / 2];
      (i < 0 || i === u) &&
        s.push({ id: u, rect: p, cost: i < 0 ? r(p) + Math.abs(l) * 90 + (o % 2) * 2 + (o > 1 ? 22 : 0) : 0 });
    });
  }
  if (!s.length) return nj(e, t, n, r, -1, a);
  let c = s.reduce((e, t) => (t.cost < e.cost ? t : e)),
    l = c.rect;
  return { side: c.id, rect: l, cx: (l[0] + l[2]) / 2, cy: (l[1] + l[3]) / 2, cost: c.cost };
}

function rj(e) {
  if (
    e.includes(`
`)
  )
    return null;
  let t = null;
  for (let n = e.indexOf(` `, 1); n > 0 && n < e.length - 1; n = e.indexOf(` `, n + 1)) {
    let r = e.slice(0, n).trimEnd(),
      i = e.slice(n + 1).trimStart();
    if (!r || !i || /^[·→←:;,.!?)»”’%]/.test(i) || /[(«“‘]$/.test(r)) continue;
    let a = Math.max(aO(r, KA), aO(i, KA));
    (!t || a < t.w) && (t = { w: a, text: `${r}\n${i}` });
  }
  return t && t.text;
}

function ij(e) {
  let { tw: t, h: n } = cO(e, KA);
  return { w: t + 18, h: n };
}

function aj(e, t, n, r) {
  if (!n || e.type === `zone` || e.type === `panel`) return;
  if (!t || t.length < 3) {
    r.boxes.push(n);
    return;
  }
  r.polys.push(t);
  let i = 1 / 0,
    a = 1 / 0,
    o = -1 / 0,
    s = -1 / 0;
  for (let [e, n] of t) ((i = Math.min(i, e)), (a = Math.min(a, n)), (o = Math.max(o, e)), (s = Math.max(s, n)));
  let c = +(e.cpu >= 0) + (e.tags ? e.tags.length : 0),
    l = e.pills === `below`;
  (c && !l && r.boxes.push([n[0], n[1], n[2], a + 4]),
    ((c && l) || ((e.type === `crowd` || e.type === `device`) && e.label)) && r.boxes.push([n[0], s - 4, n[2], n[3]]),
    e.type === `db` && e.label && r.boxes.push([o - 4, a, n[2], s]));
}

var oj = (e, t) => JSON.stringify(e ?? null) === JSON.stringify(t ?? null);

var sj = { lattice: { basis: `morph`, vecs: `fade`, marks: `fade` } };

var cj = (e) => typeof e == `object` && !!e && !Array.isArray(e);

function lj(e, t, n = !1) {
  return typeof e == `number` && typeof t == `number`
    ? !0
    : Array.isArray(e) && Array.isArray(t)
      ? e.length === t.length && e.every((e, n) => lj(e, t[n]))
        ? !0
        : n && [...e, ...t].every(cj)
      : cj(e) && cj(t)
        ? [...new Set([...Object.keys(e), ...Object.keys(t)])].every((n) => n in e && n in t && lj(e[n], t[n]))
        : e === t;
}

var uj = (e) =>
  Object.keys(e)
    .filter((t) => typeof e[t] == `string` || typeof e[t] == `boolean`)
    .sort()
    .map((t) => `${t}:${e[t]}`)
    .join(`|`);

var dj = (e) => ({ ...e, _a: e._a ?? 1 });

var fj = (e) => ({ ...dj(e), _a: 0, ...(Array.isArray(e.to) ? { to: e.from || e.to.map(() => 0) } : {}) });

function pj(e, t, n) {
  if (typeof e == `number` && typeof t == `number`) return MA(e, t, n);
  if (Array.isArray(e) && Array.isArray(t)) {
    if (e.length === t.length && e.every((e, n) => lj(e, t[n]))) return e.map((e, r) => pj(e, t[r], n));
    let r = new Set(),
      i = [];
    for (let a of t) {
      let t = e.findIndex((e, t) => !r.has(t) && uj(e) === uj(a) && lj(dj(e), dj(a)));
      t >= 0 ? (r.add(t), i.push(pj(dj(e[t]), dj(a), n))) : i.push(pj(fj(a), dj(a), jA.inOut(NA((n - 0.35) / 0.65))));
    }
    return (
      e.forEach((e, t) => {
        r.has(t) || i.push(pj(dj(e), fj(e), jA.inOut(NA(n / 0.65))));
      }),
      i
    );
  }
  return cj(e) && cj(t) ? Object.fromEntries(Object.keys(t).map((r) => [r, pj(e[r], t[r], n)])) : n < 0.5 ? e : t;
}

var mj = new Set([`tags`, `label`, `sub`, `labelIcon`, `labelTone`, `pills`, `tagFade`, `labelFade`]);

function hj(e, t) {
  let n = {};
  if (
    (oj(e.tags, t.tags) || (n.tagSwap = !0),
    (oj(e.label, t.label) && (e.sub || ``) === (t.sub || ``)) || (n.labelSwap = !0),
    e.type === `panel`)
  ) {
    let r = (e) => [
        e.title,
        e.icon,
        e.chart,
        e.lines,
        e.bars,
        e.rows,
        e.cells,
        e.spans,
        e.curve,
        e.big,
        e.note,
        e.w,
        e.amps,
        e.waves,
        e.waveSum,
        e.clock,
        e.matrix,
      ],
      i = Sk.panel({ ...e, boxW: void 0, boxH: void 0 }).size,
      a = Sk.panel({ ...t, boxW: void 0, boxH: void 0 }).size;
    return (
      (n.card = {
        swap: !oj(r(e), r(t)),
        w0: i.w,
        h0: i.h,
        w1: a.w,
        h1: a.h,
        keep: e.corner && e.corner === t.corner ? t.corner : null,
      }),
      n
    );
  }
  let r = (e.type === `prop` && e.model === t.model && sj[t.model]) || {};
  for (let i of new Set([...Object.keys(e), ...Object.keys(t)]))
    mj.has(i) ||
      oj(e[i], t[i]) ||
      ((typeof e[i] != `number` || typeof t[i] != `number`) &&
        (r[i] && lj(e[i], t[i], r[i] === `fade`) ? (n.morph ||= []).push(i) : (n.swap = !0)));
  return n;
}

function gj(e, t, n, r = []) {
  let i = 0;
  for (let n of t.polys) $A(n, e) && (i += 170);
  for (let n of t.boxes) {
    let t = YA(e, n);
    t && (i += 90 + t / 6);
  }
  for (let t of r) {
    let n = YA([e[0] - 4, e[1] - 4, e[2] + 4, e[3] + 4], t);
    n && (i += 90 + n / 3);
  }
  let a = [e[0] - 5, e[1] - 5, e[2] + 5, e[3] + 5];
  for (let [e, t] of n) e > a[0] && e < a[2] && t > a[1] && t < a[3] && (i += 18);
  return i;
}

var _j = 155;

var vj = { heavy: 0.7, ping: 0.85, slow: 0.32 };

var yj = new Set([`zone`, `ring`, `rings`]);

var bj = {
  crowd: { count: 0, lift: 26 },
  device: { lift: 40 },
  figure: { lift: 40 },
  rings: {},
  ghost: {},
  zone: {},
  ring: {},
  queue: { n: 0, opacity: 1 },
  panel: { lift: -14 },
};

var xj = {
  crowd: { count: 0 },
  rings: {},
  queue: { n: 0, opacity: 1 },
  ghost: {},
  zone: {},
  ring: {},
  panel: { lift: -10 },
};

function Sj(e) {
  return { ...Ck[e.type], ...e };
}

function Cj(e, t) {
  return JSON.stringify(e) === JSON.stringify(t);
}

function wj(e, t) {
  let n = (e, n) => {
    let r = /^([\w-]+?)([+-][\d.]+)?$/.exec(e);
    return t(r[1])[n] + (r[2] ? parseFloat(r[2]) : 0);
  };
  return typeof e == `string`
    ? [n(e, 0), n(e, 1)]
    : [typeof e[0] == `string` ? n(e[0], 0) : e[0], typeof e[1] == `string` ? n(e[1], 1) : e[1]];
}

var Tj = class {
  constructor(e) {
    ((this.host = e),
      (this.svg = AA(`svg`, { class: `stage-svg`, xmlns: kA, preserveAspectRatio: `xMidYMid meet`, role: `img` })),
      (this.svg.innerHTML = `
      <defs class="defs-theme">${OA(MD())}</defs>
      <defs>
        <radialGradient id="grid-fade" gradientUnits="userSpaceOnUse">
          <stop offset="0" stop-color="#fff"/>
          <stop offset=".42" stop-color="#fff" stop-opacity=".92"/>
          <stop offset=".78" stop-color="#fff" stop-opacity=".35"/>
          <stop offset="1" stop-color="#fff" stop-opacity="0"/>
        </radialGradient>
        <mask id="grid-mask" maskUnits="userSpaceOnUse" x="-5000" y="-5000" width="10000" height="10000">
          <rect x="-5000" y="-5000" width="10000" height="10000" fill="url(#grid-fade)"/>
        </mask>
      </defs>
      <rect class="stage-grid" x="-5000" y="-5000" width="10000" height="10000" fill="url(#iso-grid)" mask="url(#grid-mask)"/>
      <g class="layer-floor"></g>
      <g class="layer-links"></g>
      <g class="layer-packets"></g>
      <g class="layer-ents"></g>
      <g class="layer-over"></g>
      <g class="layer-hud"></g>`),
      e.appendChild(this.svg),
      (this.L = {
        floor: this.svg.querySelector(`.layer-floor`),
        links: this.svg.querySelector(`.layer-links`),
        packets: this.svg.querySelector(`.layer-packets`),
        ents: this.svg.querySelector(`.layer-ents`),
        over: this.svg.querySelector(`.layer-over`),
        hud: this.svg.querySelector(`.layer-hud`),
      }),
      (this.fade = this.svg.querySelector(`#grid-fade`)),
      (this.defs = this.svg.querySelector(`.defs-theme`)),
      (this.ents = new Map()),
      (this.links = new Map()),
      (this.plans = new Map()),
      (this.hudScale = RA),
      (this.showCards = !0),
      (this.onCards = null),
      (this.view = null),
      (this.blend = null),
      (this.onView = null),
      (this.onSwipe = null),
      (this.scenes = []),
      (this.flows = []),
      (this.packets = []),
      (this.anim = null),
      (this.paused = !1),
      (this.last = performance.now()),
      (this.onSettle = null),
      this.gestures(),
      (this.size = ``),
      new ResizeObserver(() => {
        let t = `${e.clientWidth}x${e.clientHeight}`;
        t !== this.size && ((this.size = t), this.refit());
      }).observe(e));
    let t = (e) => {
      (this.tick(e), requestAnimationFrame(t));
    };
    requestAnimationFrame(t);
  }
  layoutOf(e) {
    let t = Object.fromEntries(Object.entries(e.entities).map(([e, t]) => [e, Sj(t)])),
      n = (e) => Tk(t[e]),
      r = [],
      i = { polys: [], boxes: [] },
      a = [],
      o = null,
      s = {},
      c = [1 / 0, 1 / 0, -1 / 0, -1 / 0],
      l = (e) => (c = [Math.min(c[0], e[0]), Math.min(c[1], e[1]), Math.max(c[2], e[2]), Math.max(c[3], e[3])]);
    for (let [e, n] of Object.entries(t)) {
      if (n.type === `panel`) {
        if (!this.showCards) continue;
        let { size: e } = Sk.panel({ ...n, x: 0, y: 0, z: 0, dx: 0, dy: 0, lift: 0 });
        o = JA(e, this.hudScale);
        continue;
      }
      let t = xA(Sk[n.type](n), n);
      ((s[e] = t.poly), l(t.bounds), n.type === `zone` ? a.push(t.poly) : r.push(t.bounds), aj(n, t.poly, t.bounds, i));
    }
    let u = [],
      d = [];
    for (let [t, r] of Object.entries(e.links || {})) {
      let e = r.pts.map((e) => W(...wj(e, n)));
      ((e = kD(e, s[r.from], 3)),
        r.to && (e = AD(e, s[r.to], r.heads === `none` ? 3 : 4)),
        u.push(...tj(e)),
        r.label && d.push({ id: t, pts: e, t: r.labelAt ?? 0.5, label: r.label }));
    }
    for (let [e, t] of u) (r.push([e - 3, t - 3, e + 3, t + 3]), l([e - 3, t - 3, e + 3, t + 3]));
    let f = [],
      p = {};
    for (let e of d) {
      let t = [{ text: e.label, extra: 0 }],
        n = ij(e.label).w > 70 && rj(e.label);
      n && t.push({ text: n, extra: 14 });
      let a = null;
      for (let n of t) {
        let { w: t, h: r } = ij(n.text),
          o = nj(e.pts, e.t, t, (e) => gj(e, i, u, f) + n.extra, -1, r);
        (!a || o.cost < a.at.cost) && (a = { at: o, text: n.text });
      }
      let { rect: o, side: s } = a.at;
      ((p[e.id] = { side: s, label: e.label, text: a.text }),
        f.push(o),
        r.push(o),
        l([o[0] - 2, o[1] - 2, o[2] + 2, o[3] + 4]));
    }
    return (c[0] === 1 / 0 && (c = [-100, -60, 100, 60]), { b: c, boxes: r, polys: a, panel: o, picks: p });
  }
  dockRect(e, t) {
    let n = this.host.clientWidth,
      r = this.host.clientHeight,
      i = e[1] === `l` ? BA.x : n - BA.x - t.w,
      a = e[0] === `t` ? BA.top : r - BA.bottom - t.h;
    return [i, a, i + t.w, a + t.h];
  }
  dockAt(e, t, n) {
    let r = this.dockRect(e, JA({ w: t, h: n }, this.hudScale));
    return { sx: r[0], sy: r[1] };
  }
  cardClear(e, t, n) {
    let r = this.host.clientWidth / t.w,
      i = this.dockRect(n, e.panel),
      a = [t.x + (i[0] - VA) / r, t.y + (i[1] - VA) / r, t.x + (i[2] + VA) / r, t.y + (i[3] + VA) / r];
    return !e.boxes.some((e) => XA(e, a)) && !e.polys.some((e) => $A(e, a));
  }
  planFor(e, t) {
    let n = this.layoutOf(e),
      r = Math.max(1, this.host.clientWidth),
      i = Math.max(1, this.host.clientHeight),
      [a, o, s, c] = n.b,
      l = Math.max(1, s - a),
      u = Math.max(1, c - o),
      d = (e, t, n) => {
        let s = t === 0 ? (r - l * e) / 2 : t < 0 ? LA : r - LA - l * e,
          c = n === 0 ? (i - u * e) / 2 : n < 0 ? LA : i - LA - u * e;
        return { x: a - s / e, y: o - c / e, w: r / e, h: i / e };
      },
      f = (e) => Math.max(IA, Math.floor(e * 20 + 1e-6) / 20),
      p = Math.min(FA, (r - 32) / l, (i - 32) / u),
      m = null;
    if (!n.panel) m = { zoom: f(p), ax: 0, ay: 0, corner: null };
    else {
      for (let [e, r] of HA.entries()) {
        let i = r[1] === `l` ? 1 : -1,
          a = r[0] === `t` ? 1 : -1,
          o = [
            [0, 0],
            [i, 0],
            [0, a],
            [i, a],
          ],
          s = null;
        for (let i = f(p); i >= 0.299999 && !s; i = Math.round((i - 0.05) * 100) / 100)
          for (let [a, [c, l]] of o.entries())
            if (this.cardClear(n, d(i, c, l), r)) {
              s = {
                zoom: i,
                ax: c,
                ay: l,
                corner: r,
                score: i - a * 0.004 - e * 0.001 + (t && t.corner === r ? 0.045 : 0),
              };
              break;
            }
        s && (!m || s.score > m.score) && (m = s);
      }
      m ||= { zoom: f(p * 0.7), ax: -1, ay: 1, corner: `tr` };
    }
    let h = d(m.zoom, m.ax, m.ay),
      g = m.corner;
    if (t) {
      let e = Math.abs(t.zoom - m.zoom) < 1e-6,
        r = t.zoom < m.zoom && t.zoom >= m.zoom * 0.9;
      if (e || r) {
        let r = t.cam,
          i = 12 / t.zoom,
          l = a >= r.x + i && o >= r.y + i && s <= r.x + r.w - i && c <= r.y + r.h - i,
          u = Math.abs((a + s) / 2 - (r.x + r.w / 2)) / r.w,
          d = Math.abs((o + c) / 2 - (r.y + r.h / 2)) / r.h,
          f = e ? 0.12 : 0.18;
        if (l && u < f && d < f) {
          let e = n.panel ? [t.corner, ...HA].filter(Boolean).find((e) => this.cardClear(n, r, e)) : null;
          (!n.panel || e) && ((h = r), (g = n.panel ? e : null), (m = { ...m, zoom: t.zoom }));
        }
      }
    }
    let _ = n.panel ? this.dockRect(g, n.panel) : null;
    return { cam: h, zoom: m.zoom, corner: g, dock: _ && { x: _[0], y: _[1], corner: g }, picks: n.picks };
  }
  measure() {
    let e = this.host.clientWidth;
    if (!e) return !1;
    this.hudScale = Math.min(RA, Math.max(0.86, e / 780));
    let t = e >= zA;
    return t !== this.showCards && ((this.showCards = t), this.onCards?.(t), !0);
  }
  frame(e) {
    (this.measure(), (this.scenes = e), (this.plans = new Map()));
    let t = null;
    for (let n of e) ((t = this.planFor(n, t)), this.plans.set(n, t));
    ((this.scene = e[0]), this.setCam(this.plans.get(e[0]).cam));
  }
  plan(e) {
    return (this.plans.has(e) || this.plans.set(e, this.planFor(e, null)), this.plans.get(e));
  }
  displayCam(e = this.cam) {
    let t = e;
    if (this.view) {
      let n = e.w / this.view.k,
        r = e.h / this.view.k;
      t = { x: this.view.cx - n / 2, y: this.view.cy - r / 2, w: n, h: r };
    }
    let n = this.blend;
    if (!n) return t;
    let r = jA.inOut(NA((performance.now() - n.start) / n.dur));
    return r >= 1
      ? ((this.blend = null), t)
      : { x: MA(n.from.x, t.x, r), y: MA(n.from.y, t.y, r), w: MA(n.from.w, t.w, r), h: MA(n.from.h, t.h, r) };
  }
  setCam(e) {
    this.cam = e;
    let t = this.displayCam(e);
    this.svg.setAttribute(`viewBox`, `${U(t.x)} ${U(t.y)} ${U(t.w)} ${U(t.h)}`);
    let n = t.w / Math.max(1, this.host.clientWidth);
    this.L.hud.setAttribute(`transform`, `translate(${U(t.x)} ${U(t.y)}) scale(${n.toFixed(5)})`);
    let r = t.x + t.w / 2,
      i = t.y + t.h / 2;
    (this.fade.setAttribute(`cx`, U(r)),
      this.fade.setAttribute(`cy`, U(i)),
      this.fade.setAttribute(`r`, U(t.w * 0.56)),
      this.fade.setAttribute(
        `gradientTransform`,
        `translate(${U(r)} ${U(i)}) scale(1 0.6) translate(${U(-r)} ${U(-i)})`,
      ));
  }
  refit() {
    if (!this.scene) return;
    this.clearView();
    let e = this.measure(),
      t = this.scene,
      n = this.scenes.length ? this.scenes : [t];
    this.plans = new Map();
    let r = null;
    for (let e of n) ((r = this.planFor(e, r)), this.plans.set(e, r));
    let i = this.plan(t);
    if (e) this.goTo(t, { instant: !0 });
    else {
      this.anim ? (this.anim.cam.to = i.cam) : this.setCam(i.cam);
      for (let e of this.ents.values()) {
        if (e.cur.type !== `panel` || !i.dock) continue;
        let t = { sx: i.dock.x, sy: i.dock.y, corner: i.dock.corner };
        ((e.cur = { ...e.cur, ...t }),
          e.tween && !e.tween.remove && (e.tween.to = { ...e.tween.to, ...t }),
          this.renderEntity(e));
      }
    }
  }
  clampView(e) {
    if (!e) return null;
    let t = this.cam,
      n = this.host.clientWidth / t.w,
      r = Math.max(1.5, Math.min(6, 3.2 / n)),
      i = Math.max(1, Math.min(r, e.k));
    if (i <= 1.001) return null;
    let a = t.w / i,
      o = t.h / i;
    return {
      k: i,
      cx: Math.max(t.x + a / 2, Math.min(t.x + t.w - a / 2, e.cx)),
      cy: Math.max(t.y + o / 2, Math.min(t.y + t.h - o / 2, e.cy)),
    };
  }
  setView(e, t = !1) {
    let n = !!this.view,
      r = t ? { ...this.displayCam() } : null;
    ((this.view = this.clampView(e)),
      (this.blend = t ? { from: r, start: performance.now(), dur: 360 } : null),
      this.setCam(this.cam),
      n !== !!this.view && (this.host.classList.toggle(`is-zoomed`, !!this.view), this.onView?.(!!this.view)));
  }
  clearView() {
    if (!this.view && !this.blend) return;
    let e = !!this.view;
    ((this.view = null), (this.blend = null), e && (this.host.classList.remove(`is-zoomed`), this.onView?.(!1)));
  }
  zoomAt(e, t, n) {
    let r = this.displayCam(),
      i = r.x + e * r.w,
      a = r.y + t * r.h,
      o = (this.view ? this.view.k : 1) * n,
      s = this.cam.w / o,
      c = this.cam.h / o;
    this.setView({ k: o, cx: i - e * s + s / 2, cy: a - t * c + c / 2 });
  }
  panBy(e, t) {
    if (!this.view) return;
    let n = this.displayCam();
    this.setView({ ...this.view, cx: this.view.cx - e * n.w, cy: this.view.cy - t * n.h });
  }
  toggleZoomAt(e, t) {
    if (this.view) {
      this.setView(null, !0);
      return;
    }
    let n = this.cam,
      r = n.w / 2,
      i = n.h / 2,
      a = n.x + e * n.w,
      o = n.y + t * n.h;
    this.setView({ k: 2, cx: a - e * r + r / 2, cy: o - t * i + i / 2 }, !0);
  }
  fit() {
    this.view && this.setView(null, !0);
  }
  gestures() {
    let e = this.host,
      t = () => e.getBoundingClientRect(),
      n = (e, n) => {
        let r = t();
        return [(e - r.left) / r.width, (n - r.top) / r.height];
      },
      r = (e) => ({
        d: Math.hypot(e[0].clientX - e[1].clientX, e[0].clientY - e[1].clientY),
        x: (e[0].clientX + e[1].clientX) / 2,
        y: (e[0].clientY + e[1].clientY) / 2,
      }),
      i = null,
      a = { at: 0, x: 0, y: 0 };
    (e.addEventListener(
      `touchstart`,
      (e) => {
        if (e.touches.length >= 2) (e.preventDefault(), (i = { mode: `two`, ...r(e.touches), pinched: !0 }));
        else if (e.touches.length === 1) {
          let t = e.touches[0];
          i = {
            mode: `one`,
            x: t.clientX,
            y: t.clientY,
            x0: t.clientX,
            y0: t.clientY,
            t0: performance.now(),
            moved: !1,
            pinched: !1,
          };
        }
      },
      { passive: !1 },
    ),
      e.addEventListener(
        `touchmove`,
        (e) => {
          if (!i) return;
          if (e.touches.length >= 2) {
            e.preventDefault();
            let a = r(e.touches);
            i.mode !== `two` && (i = { mode: `two`, ...a, pinched: !0 });
            let [o, s] = n(a.x, a.y);
            i.d > 0 && this.zoomAt(o, s, a.d / i.d);
            let c = t();
            (this.panBy((a.x - i.x) / c.width, (a.y - i.y) / c.height), Object.assign(i, { d: a.d, x: a.x, y: a.y }));
            return;
          }
          if (i.mode !== `one`) return;
          let a = e.touches[0];
          if ((Math.hypot(a.clientX - i.x0, a.clientY - i.y0) > 8 && (i.moved = !0), this.view)) {
            e.preventDefault();
            let n = t();
            this.panBy((a.clientX - i.x) / n.width, (a.clientY - i.y) / n.height);
          }
          ((i.x = a.clientX), (i.y = a.clientY));
        },
        { passive: !1 },
      ),
      e.addEventListener(`touchend`, (e) => {
        if (!i) return;
        if (e.touches.length === 1 && i.mode === `two`) {
          let t = e.touches[0];
          i = {
            mode: `one`,
            x: t.clientX,
            y: t.clientY,
            x0: t.clientX,
            y0: t.clientY,
            t0: 0,
            moved: !0,
            pinched: !0,
          };
          return;
        }
        if (e.touches.length) return;
        let t = performance.now();
        if (i.mode === `one` && !i.pinched) {
          let r = e.changedTouches[0],
            o = r.clientX - i.x0,
            s = r.clientY - i.y0;
          if (!this.view && t - i.t0 < 700 && Math.abs(o) > 50 && Math.abs(s) < Math.abs(o) * 0.6)
            this.onSwipe?.(o < 0 ? 1 : -1);
          else if (!i.moved && t - i.t0 < 300) {
            let i = Math.hypot(r.clientX - a.x, r.clientY - a.y) < 40;
            if (t - a.at < 320 && i) {
              e.preventDefault();
              let [t, i] = n(r.clientX, r.clientY);
              (this.toggleZoomAt(t, i), (a = { at: 0, x: 0, y: 0 }));
            } else a = { at: t, x: r.clientX, y: r.clientY };
          }
        }
        i = null;
      }),
      e.addEventListener(`touchcancel`, () => (i = null)));
    let o = null;
    (e.addEventListener(`pointerdown`, (t) => {
      t.pointerType === `mouse` &&
        t.button === 0 &&
        this.view &&
        ((o = { x: t.clientX, y: t.clientY }), e.setPointerCapture(t.pointerId), e.classList.add(`is-dragging`));
    }),
      e.addEventListener(`pointermove`, (e) => {
        if (!o) return;
        let n = t();
        (this.panBy((e.clientX - o.x) / n.width, (e.clientY - o.y) / n.height), (o = { x: e.clientX, y: e.clientY }));
      }));
    let s = () => {
      ((o = null), e.classList.remove(`is-dragging`));
    };
    (e.addEventListener(`pointerup`, s),
      e.addEventListener(`pointercancel`, s),
      e.addEventListener(`dblclick`, (e) => {
        let [t, r] = n(e.clientX, e.clientY);
        this.toggleZoomAt(t, r);
      }),
      e.addEventListener(
        `wheel`,
        (e) => {
          let r = e.deltaMode === 1 ? 16 : 1;
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            let [t, i] = n(e.clientX, e.clientY);
            this.zoomAt(t, i, Math.exp(-e.deltaY * r * 0.01));
          } else if (this.view) {
            e.preventDefault();
            let n = t();
            this.panBy((-e.deltaX * r) / n.width, (-e.deltaY * r) / n.height);
          }
        },
        { passive: !1 },
      ));
  }
  clear() {
    this.finish(!0);
    for (let e of this.ents.values()) (e.el.remove(), e.overEl.remove());
    for (let e of this.links.values()) (e.el.remove(), e.label.remove(), e.badge.remove());
    (this.ents.clear(), this.links.clear(), this.clearPackets(!0), (this.flows = []), (this.L.floor.innerHTML = ``));
  }
  goTo(e, { instant: t = !1 } = {}) {
    (this.finish(!0), this.clearPackets(), (this.flows = []));
    let n = performance.now(),
      r = this.plan(e),
      i = Object.fromEntries(
        Object.entries(e.entities)
          .filter(([, e]) => e.type !== `panel` || this.showCards)
          .map(([e, t]) =>
            t.type === `panel` && r.dock
              ? [UA, { ...Sj(t), sx: r.dock.x, sy: r.dock.y, corner: r.dock.corner }]
              : [e, Sj(t)],
          ),
      ),
      a = [...this.ents.keys()].filter((e) => !i[e]),
      o = Object.keys(i).filter((e) => this.ents.has(e) && !Cj(this.ents.get(e).cur, i[e])),
      s = Object.keys(i)
        .filter((e) => !this.ents.has(e))
        .sort((e, t) => Ek(i[e]) - Ek(i[t])),
      c = a.length ? PA.exit * 0.55 : 0,
      l = o.length ? c + PA.move * 0.75 : a.length ? PA.exit * 0.7 : 0,
      u = {},
      d = 0;
    for (let e of a) {
      let t = this.ents.get(e),
        r = xj[t.cur.type] || { lift: -22 };
      ((t.tween = {
        from: { ...t.cur },
        to: { ...t.cur, opacity: 0, ...r },
        start: n,
        delay: 0,
        dur: PA.exit,
        ease: jA.inOut,
        remove: !0,
      }),
        (d = Math.max(d, PA.exit)));
    }
    for (let e of Object.keys(i)) {
      let t = i[e];
      if (this.ents.has(e)) {
        let r = this.ents.get(e);
        o.includes(e)
          ? ((r.tween = {
              from: { ...r.cur },
              to: t,
              start: n,
              delay: c,
              dur: PA.move,
              ease: jA.inOut,
              ...hj(r.cur, t),
            }),
            (u[e] = c + PA.move),
            (d = Math.max(d, u[e])))
          : (u[e] = 0);
      }
    }
    s.forEach((e, t) => {
      let r = i[e],
        a = { ...r, opacity: 0, ...(bj[r.type] || { lift: 120 }) },
        o = this.addEntity(e, a),
        s = l + t * PA.stagger;
      ((o.tween = {
        from: a,
        to: r,
        start: n,
        delay: s,
        dur: PA.enter,
        ease: jA.out,
        liftEase: jA.back,
        countEase: jA.inOut,
      }),
        (u[e] = s + PA.enter * 0.8),
        (d = Math.max(d, s + PA.enter)));
    });
    let f = Object.keys(e.links || {});
    for (let [t, r] of this.links)
      e.links?.[t] || (r.tween = { from: r.opacity, to: 0, key: `opacity`, start: n, delay: 0, dur: 300, remove: !0 });
    let p = 0;
    for (let t of f) {
      let r = e.links[t];
      if (this.links.has(t)) {
        let e = this.links.get(t),
          i = (e) => [e.from, e.to, e.pts, e.style || `solid`, e.heads];
        if (oj(i(e.spec), i(r))) {
          ((e.spec = r), this.styleLink(e));
          continue;
        }
        let a = `${t}~${n}`;
        (this.links.delete(t),
          this.links.set(a, e),
          (e.id = a),
          (e.ghost = !0),
          (e.tween = { from: e.opacity, to: 0, key: `opacity`, start: n, delay: 0, dur: 300, remove: !0 }));
      }
      let i = this.links.has(`${t}~${n}`),
        a = this.addLink(t, r),
        s = Math.max(u[r.from] ?? 0, u[r.to] ?? 0, c + (o.length ? PA.move * 0.6 : 0)),
        l = i ? 140 : s + 60 + p * 90;
      (i || (p += 1),
        (a.draw = 0),
        (a.tween = { from: 0, to: 1, key: `draw`, start: n, delay: l, dur: PA.draw }),
        (d = Math.max(d, l + PA.draw)));
    }
    this.scene = e;
    let m = r.cam,
      h = { ...this.displayCam() };
    this.clearView();
    let g = a.length ? PA.exit * 0.4 : 0;
    ((d = Math.max(d, g + PA.move)),
      (this.anim = {
        cam: { from: h, to: m, delay: g, dur: PA.move },
        start: n,
        end: n + d,
        flows: e.flows || [],
        spot: [...s, ...o.filter((e) => !i[e].dead || this.ents.get(e).cur.dead !== i[e].dead)],
      }),
      t && this.finish());
  }
  finish(e = !1) {
    if (!this.anim) return;
    for (let [e, t] of [...this.ents])
      t.tween &&
        (t.tween.remove ? this.removeEntity(e) : ((t.cur = t.tween.to), (t.tween = null), this.renderEntity(t)));
    for (let [e, t] of [...this.links])
      t.tween &&
        (t.tween.remove
          ? (t.el.remove(), t.label.remove(), t.badge.remove(), this.links.delete(e))
          : ((t[t.tween.key] = t.tween.to), (t.tween = null)));
    (this.setCam(this.anim.cam.to), this.sortDepth(), this.updateLinks(!0));
    let t = this.anim;
    ((this.anim = null), e || this.settle(t));
  }
  settle(e) {
    this.flows = e.flows.map((e) => ({ ...e, acc: 0.6, n: 0, rr: 0 }));
    for (let t of e.spot) this.spotlight(t);
    this.onSettle?.();
  }
  retheme() {
    this.defs.innerHTML = OA(MD());
    for (let e of this.ents.values()) this.renderEntity(e);
    for (let e of this.links.values()) ((e.labelKey = null), (e.labelBorn = 0));
    this.updateLinks(!0);
  }
  addEntity(e, t) {
    let n = AA(`g`, { "data-id": e, class: `ent ent--${t.type}` });
    n.addEventListener(`animationend`, (e) => {
      e.target === n && n.classList.remove(`is-hit`);
    });
    let r = AA(`g`, { "data-id": e });
    ((yj.has(t.type) ? this.L.floor : this.L.ents).appendChild(n),
      (t.type === `panel` ? this.L.hud : this.L.over).appendChild(r));
    let i = { id: e, cur: { ...t }, el: n, overEl: r, poly: null, tween: null };
    return (this.ents.set(e, i), this.renderEntity(i), i);
  }
  removeEntity(e) {
    let t = this.ents.get(e);
    (t.el.remove(), t.overEl.remove(), this.ents.delete(e));
  }
  renderEntity(e, t = null) {
    if (e.cur.type === `panel`) {
      let t = Sk.panel({ ...e.cur, x: 0, y: 0, z: 0, dx: 0, dy: 0 });
      ((e.overEl.innerHTML = `<g transform="translate(${U(e.cur.sx || 0)} ${U(e.cur.sy || 0)}) scale(${U(this.hudScale)})">${OA(t.over)}</g>`),
        (e.poly = null),
        (e.bounds = null));
      return;
    }
    let n = xA(Sk[e.cur.type](e.cur), e.cur),
      r = (e.cur.pwned || 0) > 0.5;
    (r && !e.pwned && e.el.classList.add(`is-hit`), (e.pwned = r));
    let i = n.body;
    if (t) {
      let e = (e) => xA(Sk[e.type](e), e).body;
      i = `<g opacity="${U(NA(2 * (1 - t.m)))}">${e(t.a)}</g><g opacity="${U(NA(2 * t.m))}">${e(t.b)}</g>`;
    }
    ((e.el.innerHTML = OA(i)), (e.overEl.innerHTML = OA(n.over)), (e.poly = n.poly), (e.bounds = n.bounds));
  }
  sortDepth() {
    let e = [...this.ents.values()].filter((e) => !yj.has(e.cur.type)).sort((e, t) => Ek(e.cur) - Ek(t.cur)),
      t = [...this.L.ents.children];
    if (e.some((e, n) => t[n] !== e.el)) for (let t of e) this.L.ents.appendChild(t.el);
  }
  spotlight(e) {
    let t = this.ents.get(e);
    if (!t || [`panel`, `queue`, `zone`, `ring`, `rings`].includes(t.cur.type)) return;
    let [n, r, i, a] = wk(t.cur),
      o = 0.6,
      s = AA(`path`, {
        class: `spot`,
        d: ED([W(n - o, i - o), W(n - o, a + o), W(r + o, a + o), W(r + o, i - o)], 7),
      });
    (this.L.floor.appendChild(s), setTimeout(() => s.remove(), 1600));
  }
  addLink(e, t) {
    let n = AA(`path`, { class: `link` });
    this.L.links.appendChild(n);
    let r = AA(`g`, { class: `link-label` });
    this.L.over.appendChild(r);
    let i = AA(`g`, { class: `link-badge` });
    this.L.over.appendChild(i);
    let a = { id: e, spec: t, el: n, label: r, badge: i, draw: 1, opacity: 1, tween: null, len: 0 };
    return (this.links.set(e, a), this.styleLink(a), a);
  }
  styleLink(e) {
    let t = e.spec.style || `solid`;
    e.el.setAttribute(`class`, `link link--${t}`);
  }
  updateLinks(e = !1) {
    let t = (e) => Tk(this.ents.get(e).cur);
    for (let n of this.links.values()) {
      let r = n.spec;
      if (!this.ents.has(r.from) || (r.to && !this.ents.has(r.to))) continue;
      let i = r.pts.map((e) => W(...wj(e, t), 0));
      ((i = kD(i, this.ents.get(r.from).poly, 3)),
        r.to && (i = AD(i, this.ents.get(r.to).poly, r.heads === `none` ? 3 : 4)),
        (n.pts = i),
        n.el.setAttribute(`d`, DD(i, 9)),
        (n.len = n.el.getTotalLength()));
      let a = r.style || `solid`,
        o = a === `off` ? `url(#arrow-muted)` : `url(#arrow)`,
        s = n.draw > 0.97 && a !== `beat` && a !== `cut` && a !== `chain` && a !== `tunnel`;
      if (
        (n.el.setAttribute(`marker-end`, s && r.heads !== `none` ? o : ``),
        n.el.setAttribute(`marker-start`, s && r.heads === `both` ? o : ``),
        n.draw < 1 && a === `solid`
          ? ((n.el.style.strokeDasharray = `${U(n.len)} ${U(n.len)}`),
            (n.el.style.strokeDashoffset = U(n.len * (1 - n.draw))),
            (n.el.style.opacity = 1))
          : ((n.el.style.strokeDasharray = ``),
            (n.el.style.strokeDashoffset = ``),
            (n.el.style.opacity = U(n.opacity * (a === `solid` ? 1 : NA(n.draw * 1.4))))),
        r.label)
      ) {
        let e = this.labelText(n),
          t = `${e}|${r.labelTone || ``}`;
        n.labelKey !== t &&
          (n.labelKey && (n.labelBorn = performance.now()),
          (n.label.innerHTML = OA(oO(0, 0, e, { tone: r.labelTone || `paper`, size: KA }))),
          (n.labelKey = t));
        let i = n.labelBorn ? NA((performance.now() - n.labelBorn) / 320) : 1;
        n.label.style.opacity = U(NA((n.draw - 0.6) / 0.4) * n.opacity * i);
      } else n.labelKey &&= ((n.label.innerHTML = ``), null);
      if (r.lock) {
        ((n.badgeGone = null),
          n.badgeKey !== r.lock &&
            ((n.badge.innerHTML = OA(DA(r.lock))), (n.badgeKey = r.lock), (n.badgeBorn = performance.now())));
        let e = ej(i, r.lockAt ?? (r.label ? 0.22 : 0.5)),
          t = NA((performance.now() - n.badgeBorn) / 260);
        (n.badge.setAttribute(`transform`, `translate(${U(e.x)} ${U(e.y)}) scale(${U(0.6 + 0.4 * t)})`),
          (n.badge.style.opacity = U(NA((n.draw - 0.5) / 0.5) * n.opacity)));
      } else if (n.badgeKey) {
        n.badgeGone ??= performance.now();
        let t = e ? 1 : NA((performance.now() - n.badgeGone) / 260),
          a = ej(i, r.lockAt ?? (r.label ? 0.22 : 0.5));
        (n.badge.setAttribute(`transform`, `translate(${U(a.x)} ${U(a.y)}) scale(${U(1 - 0.4 * t)})`),
          (n.badge.style.opacity = U((1 - t) * n.opacity)),
          t >= 1 && ((n.badge.innerHTML = ``), (n.badgeKey = null), (n.badgeGone = null)));
      }
    }
    let n = this.plans.get(this.scene)?.picks || {};
    for (let t of this.links.values()) {
      let r = t.spec;
      if (!r.label || !t.pts || t.ghost) continue;
      let { w: i, h: a } = ij(this.labelText(t)),
        o = nj(t.pts, r.labelAt ?? 0.5, i, () => 0, n[t.id]?.side ?? 0, a);
      ((t.lpos = t.lpos && this.anim && !e ? [MA(t.lpos[0], o.cx, 0.16), MA(t.lpos[1], o.cy, 0.16)] : [o.cx, o.cy]),
        t.label.setAttribute(`transform`, `translate(${U(t.lpos[0])} ${U(t.lpos[1])})`));
    }
  }
  labelText(e) {
    let t = this.plans.get(this.scene)?.picks?.[e.id];
    return t && t.label === e.spec.label ? t.text : e.spec.label;
  }
  clearPackets(e = !1) {
    for (let t of this.packets)
      e ? t.el.remove() : (t.el.classList.add(`pkt--leave`), setTimeout(() => t.el.remove(), 260));
    this.packets = [];
  }
  pickRoute(e) {
    let t = e.pattern ? e.pattern[e.n % e.pattern.length] : e.kind || `req`;
    if (e.routes) {
      let n;
      if (e.pick === `weights`) {
        let t = e.routes.map((e) => e.weight ?? 1),
          r = Math.random() * t.reduce((e, t) => e + t, 0);
        ((n = t.findIndex((e) => (r -= e) <= 0)), n < 0 && (n = t.length - 1));
      } else ((n = e.rr % e.routes.length), (e.rr += 1));
      return ((e.n += 1), { route: e.routes[n].path, kind: e.routes[n].kind || t });
    }
    let n = e.route.map((t) => {
      if (typeof t == `string`) return t;
      if (e.pick === `weights`) {
        let n = Math.random() * e.weights.reduce((e, t) => e + t, 0);
        for (let r = 0; r < t.length; r++) if (((n -= e.weights[r]), n <= 0)) return t[r];
        return t[t.length - 1];
      }
      let n = t[e.rr % t.length];
      return ((e.rr += 1), n);
    });
    return ((e.n += 1), { route: n, kind: t });
  }
  spawn(e) {
    if (e.fanout) {
      e.n += 1;
      for (let t of e.routes) this.launch(t.path, t.kind || e.kind || `req`, e);
      return;
    }
    let { route: t, kind: n } = this.pickRoute(e);
    this.launch(t, n, e);
  }
  launch(e, t, n) {
    if (!e.every((e) => this.links.has(e))) return;
    let r = AA(`g`, { class: `pkt pkt--${t}` }),
      i = TA[t],
      a = n.caption ? `<g transform="translate(0 ${i ? -24 : -17})">${OA(oO(0, 0, n.caption, { size: 9 }))}</g>` : ``;
    ((r.innerHTML = i
      ? `<g class="pkt__art" transform="scale(1.3)">${i}</g>${a}`
      : t === `ping` || t === `kill`
        ? `<circle r="3.6"/>`
        : t === `heavy`
          ? `<rect x="-6" y="-6" width="12" height="12" rx="3.5"/>`
          : t === `write`
            ? `<rect x="-4.2" y="-4.2" width="8.4" height="8.4" rx="2"/>`
            : t === `msg` || t === `poison`
              ? `<rect x="-4.8" y="-4.8" width="9.6" height="9.6" rx="2.4"/>`
              : `<circle r="4.3"/>`),
      !TA[t] && a && (r.innerHTML += a),
      this.L.packets.appendChild(r),
      this.packets.push({
        route: e,
        seg: 0,
        d: 0,
        kind: t,
        el: r,
        back: !1,
        bounce: !!n.bounce,
        dwell: 0,
        speed: n.speed || 1,
        hold: n.hold || 0,
      }));
  }
  burst(e, t, n) {
    let r = AA(`g`, { class: `fx fx--${n}`, transform: `translate(${U(e)} ${U(t)})` });
    ((r.innerHTML =
      n === `fail`
        ? `<circle r="5" class="fx-ring"/><path d="M-3.6,-3.6 L3.6,3.6 M3.6,-3.6 L-3.6,3.6" class="fx-x"/>`
        : `<circle r="4.3" class="fx-ring"/>`),
      this.L.packets.appendChild(r),
      setTimeout(() => r.remove(), 700));
  }
  stepPackets(e) {
    for (let t of this.flows) for (t.acc += e * t.rate; t.acc >= 1;) (--t.acc, this.spawn(t));
    let t = [];
    for (let n of this.packets) {
      if (n.dwell > 0) {
        if (((n.dwell -= e), n.dwell > 0)) {
          t.push(n);
          continue;
        }
        ((n.el.style.opacity = 1), n.back && (n.el.classList.remove(`pkt--held`), n.el.classList.add(`pkt--back`)));
      }
      let r = this.links.get(n.route[n.seg]);
      if (!r) {
        n.el.remove();
        continue;
      }
      let i = _j * n.speed * (vj[n.kind] || 1);
      n.d += i * e;
      let a = r.len || r.el.getTotalLength(),
        o = r.spec.style || `solid`,
        s = o === `beat` || o === `cut` ? `none` : r.spec.heads,
        c = s === `both` ? WA : 0,
        l = a - (s === `none` ? 0 : WA);
      l - c < 10 && ((c = 0), (l = a));
      let u = l - c;
      if (n.d >= u) {
        let e = r.el.getPointAtLength(n.back ? c : l);
        if (!n.back && Math.random() < (r.spec.fail || 0)) {
          (this.burst(e.x, e.y, `fail`), n.el.remove());
          continue;
        }
        if (!n.back && n.seg < n.route.length - 1) {
          ((n.seg += 1), (n.d = 0), (n.dwell = 0.16), (n.el.style.opacity = 0), t.push(n));
          continue;
        }
        if (n.bounce && !n.back) {
          ((n.back = !0),
            (n.d = 0),
            n.hold ? ((n.dwell = n.hold), n.el.classList.add(`pkt--held`)) : n.el.classList.add(`pkt--back`),
            t.push(n));
          continue;
        }
        if (n.back && n.seg > 0) {
          (--n.seg, (n.d = 0), (n.dwell = 0.16), (n.el.style.opacity = 0), t.push(n));
          continue;
        }
        (this.burst(e.x, e.y, `ok`), n.el.remove());
        continue;
      }
      let d = r.el.getPointAtLength(n.back ? l - n.d : c + n.d);
      (n.el.setAttribute(`transform`, `translate(${U(d.x)} ${U(d.y)})`), t.push(n));
    }
    this.packets = t;
  }
  tick(e) {
    let t = Math.min(0.05, (e - this.last) / 1e3);
    if (((this.last = e), this.anim)) {
      let t = this.anim.cam,
        n = jA.inOut(NA((e - this.anim.start - t.delay) / t.dur));
      this.setCam({
        x: MA(t.from.x, t.to.x, n),
        y: MA(t.from.y, t.to.y, n),
        w: MA(t.from.w, t.to.w, n),
        h: MA(t.from.h, t.to.h, n),
      });
      let r = !1;
      for (let [t, n] of [...this.ents]) {
        let i = n.tween;
        if (!i) continue;
        let a = (e - i.start - i.delay) / i.dur;
        if (a < 0 && !i.started) continue;
        i.started = !0;
        let o = NA(a),
          s = i.ease(o),
          c = i.remove || o >= 0.5 || !i.started ? { ...i.to } : { ...i.from };
        !i.remove && o < 0.5 && (c.cpu = i.from.cpu);
        for (let e in i.to) {
          let t = i.from[e],
            n = i.to[e];
          typeof t != `number` ||
            typeof n != `number` ||
            (e === `cpu` && (t < 0 || n < 0)) ||
            (c[e] = MA(
              t,
              n,
              e === `lift` && i.liftEase
                ? i.liftEase(o)
                : (e === `count` || e === `n`) && i.countEase
                  ? i.countEase(o)
                  : s,
            ));
        }
        for (let e of i.morph || []) c[e] = pj(i.from[e], i.to[e], s);
        let l = 1 - NA(o / 0.42),
          u = NA((o - 0.55) / 0.4);
        if ((i.tagSwap && (c.tagFade = o < 0.5 ? l : u), i.labelSwap && (c.labelFade = o < 0.5 ? l : u), i.card)) {
          let e = i.card,
            t = e.w1,
            n = e.h1;
          if (e.swap) {
            let r = jA.inOut(NA((o - 0.24) / 0.48));
            ((t = MA(e.w0, e.w1, r)),
              (n = MA(e.h0, e.h1, r)),
              (c.boxW = t),
              (c.boxH = n),
              (c.fade = o < 0.5 ? 1 - NA(o / 0.24) : NA((o - 0.72) / 0.28)));
          }
          e.keep && Object.assign(c, this.dockAt(e.keep, t, n));
        }
        let d = null;
        if (i.swap && o < 1) {
          let e = Object.fromEntries(
            Object.keys(c)
              .filter((e) => typeof c[e] == `number` || mj.has(e) || i.morph?.includes(e))
              .map((e) => [e, c[e]]),
          );
          d = { a: { ...i.from, ...e }, b: { ...i.to, ...e }, m: jA.inOut(NA((o - 0.12) / 0.76)) };
        }
        ((n.cur = c),
          this.renderEntity(n, d),
          (r = !0),
          o >= 1 && (i.remove ? this.removeEntity(t) : ((n.cur = i.to), (n.tween = null), this.renderEntity(n))));
      }
      for (let [t, n] of [...this.links]) {
        let r = n.tween;
        if (!r) continue;
        let i = NA((e - r.start - r.delay) / r.dur);
        ((n[r.key] = MA(r.from, r.to, jA.inOut(i))),
          i >= 1 &&
            (r.remove ? (n.el.remove(), n.label.remove(), n.badge.remove(), this.links.delete(t)) : (n.tween = null)));
      }
      if ((r && this.sortDepth(), this.updateLinks(), e >= this.anim.end)) {
        let e = this.anim;
        ((this.anim = null), this.updateLinks(!0), this.settle(e));
      }
    }
    (this.blend && !this.anim && this.setCam(this.cam), this.paused || this.stepPackets(t));
  }
};

var Ej = `Well-Kept Secrets`;

var Mj = {
  ar: () => Chunks.load("lessons-ar").then((e) => e.default),
  de: () => Chunks.load("lessons-de").then((e) => e.default),
  el: () => Chunks.load("lessons-el").then((e) => e.default),
  es: () => Chunks.load("lessons-es").then((e) => e.default),
  fr: () => Chunks.load("lessons-fr").then((e) => e.default),
  he: () => Chunks.load("lessons-he").then((e) => e.default),
  hi: () => Chunks.load("lessons-hi").then((e) => e.default),
  id: () => Chunks.load("lessons-id").then((e) => e.default),
  it: () => Chunks.load("lessons-it").then((e) => e.default),
  ja: () => Chunks.load("lessons-ja").then((e) => e.default),
  ko: () => Chunks.load("lessons-ko").then((e) => e.default),
  kn: () => Chunks.load("lessons-kn").then((e) => e.default),
  nl: () => Chunks.load("lessons-nl").then((e) => e.default),
  pl: () => Chunks.load("lessons-pl").then((e) => e.default),
  pt: () => Chunks.load("lessons-pt").then((e) => e.default),
  ru: () => Chunks.load("lessons-ru").then((e) => e.default),
  tr: () => Chunks.load("lessons-tr").then((e) => e.default),
  uk: () => Chunks.load("lessons-uk").then((e) => e.default),
  vi: () => Chunks.load("lessons-vi").then((e) => e.default),
  "zh-Hans": () => Chunks.load("lessons-zh-Hans").then((e) => e.default),
  "zh-Hant": () => Chunks.load("lessons-zh-Hant").then((e) => e.default),
};

var Nj = /^([+~−-]|[=!#]) /;

var Pj = /\p{L}/u;

var Fj = (e, t) => {
  let n = Nj.exec(e);
  return n ? n[0] + t(e.slice(2)) : t(e);
};

var Ij = (e, t) =>
  Array.isArray(e)
    ? e.length
      ? t(
          e.join(`
`),
        ).split(`
`)
      : e
    : t(e);

var Lj = new Set([`label`, `sub`, `text`, `title`, `note`, `caption`, `big`]);

var Rj = new Set([`lines`, `zones`, `rows`]);

var zj = (e) => Array.isArray(e) && e.every((e) => typeof e == `string`);

function Bj(e, t) {
  if (Array.isArray(e)) return e.map((e) => Bj(e, t));
  if (!e || typeof e != `object`) return e;
  let n = {};
  for (let [r, i] of Object.entries(e))
    n[r] =
      Rj.has(r) && zj(i)
        ? i.map((e) => Fj(e, t))
        : Lj.has(r) && (typeof i == `string` || zj(i))
          ? i === ``
            ? i
            : Ij(i, t)
          : i && typeof i == `object`
            ? Bj(i, t)
            : i;
  return n;
}

function Vj(e, t, n = () => {}, r = (e) => e) {
  let i = (e) => (typeof e == `string` ? (Pj.test(e) ? t(e) : r(e)) : e);
  return {
    ...e,
    title: i(e.title),
    summary: i(e.summary),
    goals: e.goals.map((e) => ({ ...e, text: i(e.text) })),
    legend: e.legend.map((e) => (Array.isArray(e) ? [e[0], i(e[1])] : e)),
    steps: e.steps.map((e) => {
      for (let t of Object.values(e.metrics || {})) typeof t == `string` && Pj.test(t) && n(t);
      return {
        ...e,
        short: i(e.short),
        title: i(e.title),
        body: e.body.map(i),
        callout: e.callout && { ...e.callout, text: i(e.callout.text) },
        changes: e.changes && e.changes.map((e) => Fj(e, i)),
        scene: Bj(e.scene, i),
      };
    }),
  };
}

var Hj = Object.assign({
  "./ar/ui.json": () => Chunks.load("ar/ui").then((e) => e.default),
  "./de/ui.json": () => Chunks.load("de/ui").then((e) => e.default),
  "./el/ui.json": () => Chunks.load("el/ui").then((e) => e.default),
  "./es/ui.json": () => Chunks.load("es/ui").then((e) => e.default),
  "./fr/ui.json": () => Chunks.load("fr/ui").then((e) => e.default),
  "./he/ui.json": () => Chunks.load("he/ui").then((e) => e.default),
  "./hi/ui.json": () => Chunks.load("hi/ui").then((e) => e.default),
  "./id/ui.json": () => Chunks.load("id/ui").then((e) => e.default),
  "./it/ui.json": () => Chunks.load("it/ui").then((e) => e.default),
  "./ja/ui.json": () => Chunks.load("ja/ui").then((e) => e.default),
  "./ko/ui.json": () => Chunks.load("ko/ui").then((e) => e.default),
  "./kn/ui.json": () => Chunks.load("kn/ui").then((e) => e.default),
  "./nl/ui.json": () => Chunks.load("nl/ui").then((e) => e.default),
  "./pl/ui.json": () => Chunks.load("pl/ui").then((e) => e.default),
  "./pt/ui.json": () => Chunks.load("pt/ui").then((e) => e.default),
  "./ru/ui.json": () => Chunks.load("ru/ui").then((e) => e.default),
  "./tr/ui.json": () => Chunks.load("tr/ui").then((e) => e.default),
  "./uk/ui.json": () => Chunks.load("uk/ui").then((e) => e.default),
  "./vi/ui.json": () => Chunks.load("vi/ui").then((e) => e.default),
  "./zh-Hans/ui.json": () => Chunks.load("zh-Hans/ui").then((e) => e.default),
  "./zh-Hant/ui.json": () => Chunks.load("zh-Hant/ui").then((e) => e.default),
});

var Uj = Object.assign({
  "./ar/lessons/ai-agents.json": () => Chunks.load("ar/lessons/ai-agents").then((e) => e.default),
  "./ar/lessons/ai-bug-hunters.json": () => Chunks.load("ar/lessons/ai-bug-hunters").then((e) => e.default),
  "./ar/lessons/ai-vs-encryption.json": () => Chunks.load("ar/lessons/ai-vs-encryption").then((e) => e.default),
  "./ar/lessons/anatomy-of-a-breach.json": () => Chunks.load("ar/lessons/anatomy-of-a-breach").then((e) => e.default),
  "./ar/lessons/bank-heists.json": () => Chunks.load("ar/lessons/bank-heists").then((e) => e.default),
  "./ar/lessons/bgp.json": () => Chunks.load("ar/lessons/bgp").then((e) => e.default),
  "./ar/lessons/bitcoin-keys.json": () => Chunks.load("ar/lessons/bitcoin-keys").then((e) => e.default),
  "./ar/lessons/bitcoin-transaction.json": () => Chunks.load("ar/lessons/bitcoin-transaction").then((e) => e.default),
  "./ar/lessons/bitcoin-vs-quantum.json": () => Chunks.load("ar/lessons/bitcoin-vs-quantum").then((e) => e.default),
  "./ar/lessons/block-modes.json": () => Chunks.load("ar/lessons/block-modes").then((e) => e.default),
  "./ar/lessons/blockchain.json": () => Chunks.load("ar/lessons/blockchain").then((e) => e.default),
  "./ar/lessons/breaking-bitcoin.json": () => Chunks.load("ar/lessons/breaking-bitcoin").then((e) => e.default),
  "./ar/lessons/breaking-rsa-2048.json": () => Chunks.load("ar/lessons/breaking-rsa-2048").then((e) => e.default),
  "./ar/lessons/cables-satellites.json": () => Chunks.load("ar/lessons/cables-satellites").then((e) => e.default),
  "./ar/lessons/caesar-to-enigma.json": () => Chunks.load("ar/lessons/caesar-to-enigma").then((e) => e.default),
  "./ar/lessons/cafe-mitm.json": () => Chunks.load("ar/lessons/cafe-mitm").then((e) => e.default),
  "./ar/lessons/card-payment.json": () => Chunks.load("ar/lessons/card-payment").then((e) => e.default),
  "./ar/lessons/certificates.json": () => Chunks.load("ar/lessons/certificates").then((e) => e.default),
  "./ar/lessons/contactless.json": () => Chunks.load("ar/lessons/contactless").then((e) => e.default),
  "./ar/lessons/crypto-heists.json": () => Chunks.load("ar/lessons/crypto-heists").then((e) => e.default),
  "./ar/lessons/deepfakes.json": () => Chunks.load("ar/lessons/deepfakes").then((e) => e.default),
  "./ar/lessons/dns.json": () => Chunks.load("ar/lessons/dns").then((e) => e.default),
  "./ar/lessons/double-spend.json": () => Chunks.load("ar/lessons/double-spend").then((e) => e.default),
  "./ar/lessons/e2e-encryption.json": () => Chunks.load("ar/lessons/e2e-encryption").then((e) => e.default),
  "./ar/lessons/elliptic-curves.json": () => Chunks.load("ar/lessons/elliptic-curves").then((e) => e.default),
  "./ar/lessons/error-correction.json": () => Chunks.load("ar/lessons/error-correction").then((e) => e.default),
  "./ar/lessons/factoring.json": () => Chunks.load("ar/lessons/factoring").then((e) => e.default),
  "./ar/lessons/grover.json": () => Chunks.load("ar/lessons/grover").then((e) => e.default),
  "./ar/lessons/guarding-models.json": () => Chunks.load("ar/lessons/guarding-models").then((e) => e.default),
  "./ar/lessons/hard-problems.json": () => Chunks.load("ar/lessons/hard-problems").then((e) => e.default),
  "./ar/lessons/harvest-now.json": () => Chunks.load("ar/lessons/harvest-now").then((e) => e.default),
  "./ar/lessons/hashing.json": () => Chunks.load("ar/lessons/hashing").then((e) => e.default),
  "./ar/lessons/how-wifi-works.json": () => Chunks.load("ar/lessons/how-wifi-works").then((e) => e.default),
  "./ar/lessons/http-in-the-clear.json": () => Chunks.load("ar/lessons/http-in-the-clear").then((e) => e.default),
  "./ar/lessons/interference.json": () => Chunks.load("ar/lessons/interference").then((e) => e.default),
  "./ar/lessons/key-exchange.json": () => Chunks.load("ar/lessons/key-exchange").then((e) => e.default),
  "./ar/lessons/keys-brute-force.json": () => Chunks.load("ar/lessons/keys-brute-force").then((e) => e.default),
  "./ar/lessons/lattices.json": () => Chunks.load("ar/lessons/lattices").then((e) => e.default),
  "./ar/lessons/memory-bugs.json": () => Chunks.load("ar/lessons/memory-bugs").then((e) => e.default),
  "./ar/lessons/ml-kem.json": () => Chunks.load("ar/lessons/ml-kem").then((e) => e.default),
  "./ar/lessons/oauth.json": () => Chunks.load("ar/lessons/oauth").then((e) => e.default),
  "./ar/lessons/one-bad-update.json": () => Chunks.load("ar/lessons/one-bad-update").then((e) => e.default),
  "./ar/lessons/online-payments.json": () => Chunks.load("ar/lessons/online-payments").then((e) => e.default),
  "./ar/lessons/passkeys.json": () => Chunks.load("ar/lessons/passkeys").then((e) => e.default),
  "./ar/lessons/password-storage.json": () => Chunks.load("ar/lessons/password-storage").then((e) => e.default),
  "./ar/lessons/phishing-2fa.json": () => Chunks.load("ar/lessons/phishing-2fa").then((e) => e.default),
  "./ar/lessons/poisoned-models.json": () => Chunks.load("ar/lessons/poisoned-models").then((e) => e.default),
  "./ar/lessons/power-grid.json": () => Chunks.load("ar/lessons/power-grid").then((e) => e.default),
  "./ar/lessons/pq-messaging.json": () => Chunks.load("ar/lessons/pq-messaging").then((e) => e.default),
  "./ar/lessons/pq-migration.json": () => Chunks.load("ar/lessons/pq-migration").then((e) => e.default),
  "./ar/lessons/pq-signatures.json": () => Chunks.load("ar/lessons/pq-signatures").then((e) => e.default),
  "./ar/lessons/pq-tls.json": () => Chunks.load("ar/lessons/pq-tls").then((e) => e.default),
  "./ar/lessons/prompt-injection.json": () => Chunks.load("ar/lessons/prompt-injection").then((e) => e.default),
  "./ar/lessons/quantum-headlines.json": () => Chunks.load("ar/lessons/quantum-headlines").then((e) => e.default),
  "./ar/lessons/qubits.json": () => Chunks.load("ar/lessons/qubits").then((e) => e.default),
  "./ar/lessons/randomness.json": () => Chunks.load("ar/lessons/randomness").then((e) => e.default),
  "./ar/lessons/ransomware.json": () => Chunks.load("ar/lessons/ransomware").then((e) => e.default),
  "./ar/lessons/rsa.json": () => Chunks.load("ar/lessons/rsa").then((e) => e.default),
  "./ar/lessons/security-goals.json": () => Chunks.load("ar/lessons/security-goals").then((e) => e.default),
  "./ar/lessons/sessions-cookies.json": () => Chunks.load("ar/lessons/sessions-cookies").then((e) => e.default),
  "./ar/lessons/shor.json": () => Chunks.load("ar/lessons/shor").then((e) => e.default),
  "./ar/lessons/signatures.json": () => Chunks.load("ar/lessons/signatures").then((e) => e.default),
  "./ar/lessons/smart-contracts.json": () => Chunks.load("ar/lessons/smart-contracts").then((e) => e.default),
  "./ar/lessons/sql-injection.json": () => Chunks.load("ar/lessons/sql-injection").then((e) => e.default),
  "./ar/lessons/ssl-stripping.json": () => Chunks.load("ar/lessons/ssl-stripping").then((e) => e.default),
  "./ar/lessons/stripe-to-chip.json": () => Chunks.load("ar/lessons/stripe-to-chip").then((e) => e.default),
  "./ar/lessons/stuxnet.json": () => Chunks.load("ar/lessons/stuxnet").then((e) => e.default),
  "./ar/lessons/supply-chain.json": () => Chunks.load("ar/lessons/supply-chain").then((e) => e.default),
  "./ar/lessons/tamper-seals.json": () => Chunks.load("ar/lessons/tamper-seals").then((e) => e.default),
  "./ar/lessons/telecom.json": () => Chunks.load("ar/lessons/telecom").then((e) => e.default),
  "./ar/lessons/tls-handshake.json": () => Chunks.load("ar/lessons/tls-handshake").then((e) => e.default),
  "./ar/lessons/vpn-tor.json": () => Chunks.load("ar/lessons/vpn-tor").then((e) => e.default),
  "./ar/lessons/wep.json": () => Chunks.load("ar/lessons/wep").then((e) => e.default),
  "./ar/lessons/what-breaks-the-world.json": () =>
    Chunks.load("ar/lessons/what-breaks-the-world").then((e) => e.default),
  "./ar/lessons/what-runs-on-crypto.json": () => Chunks.load("ar/lessons/what-runs-on-crypto").then((e) => e.default),
  "./ar/lessons/who-is-on-the-wire.json": () => Chunks.load("ar/lessons/who-is-on-the-wire").then((e) => e.default),
  "./ar/lessons/wifi-cracking.json": () => Chunks.load("ar/lessons/wifi-cracking").then((e) => e.default),
  "./ar/lessons/wpa2.json": () => Chunks.load("ar/lessons/wpa2").then((e) => e.default),
  "./ar/lessons/xss.json": () => Chunks.load("ar/lessons/xss").then((e) => e.default),
  "./ar/lessons/zero-days.json": () => Chunks.load("ar/lessons/zero-days").then((e) => e.default),
  "./de/lessons/ai-agents.json": () => Chunks.load("de/lessons/ai-agents").then((e) => e.default),
  "./de/lessons/ai-bug-hunters.json": () => Chunks.load("de/lessons/ai-bug-hunters").then((e) => e.default),
  "./de/lessons/ai-vs-encryption.json": () => Chunks.load("de/lessons/ai-vs-encryption").then((e) => e.default),
  "./de/lessons/anatomy-of-a-breach.json": () => Chunks.load("de/lessons/anatomy-of-a-breach").then((e) => e.default),
  "./de/lessons/bank-heists.json": () => Chunks.load("de/lessons/bank-heists").then((e) => e.default),
  "./de/lessons/bgp.json": () => Chunks.load("de/lessons/bgp").then((e) => e.default),
  "./de/lessons/bitcoin-keys.json": () => Chunks.load("de/lessons/bitcoin-keys").then((e) => e.default),
  "./de/lessons/bitcoin-transaction.json": () => Chunks.load("de/lessons/bitcoin-transaction").then((e) => e.default),
  "./de/lessons/bitcoin-vs-quantum.json": () => Chunks.load("de/lessons/bitcoin-vs-quantum").then((e) => e.default),
  "./de/lessons/block-modes.json": () => Chunks.load("de/lessons/block-modes").then((e) => e.default),
  "./de/lessons/blockchain.json": () => Chunks.load("de/lessons/blockchain").then((e) => e.default),
  "./de/lessons/breaking-bitcoin.json": () => Chunks.load("de/lessons/breaking-bitcoin").then((e) => e.default),
  "./de/lessons/breaking-rsa-2048.json": () => Chunks.load("de/lessons/breaking-rsa-2048").then((e) => e.default),
  "./de/lessons/cables-satellites.json": () => Chunks.load("de/lessons/cables-satellites").then((e) => e.default),
  "./de/lessons/caesar-to-enigma.json": () => Chunks.load("de/lessons/caesar-to-enigma").then((e) => e.default),
  "./de/lessons/cafe-mitm.json": () => Chunks.load("de/lessons/cafe-mitm").then((e) => e.default),
  "./de/lessons/card-payment.json": () => Chunks.load("de/lessons/card-payment").then((e) => e.default),
  "./de/lessons/certificates.json": () => Chunks.load("de/lessons/certificates").then((e) => e.default),
  "./de/lessons/contactless.json": () => Chunks.load("de/lessons/contactless").then((e) => e.default),
  "./de/lessons/crypto-heists.json": () => Chunks.load("de/lessons/crypto-heists").then((e) => e.default),
  "./de/lessons/deepfakes.json": () => Chunks.load("de/lessons/deepfakes").then((e) => e.default),
  "./de/lessons/dns.json": () => Chunks.load("de/lessons/dns").then((e) => e.default),
  "./de/lessons/double-spend.json": () => Chunks.load("de/lessons/double-spend").then((e) => e.default),
  "./de/lessons/e2e-encryption.json": () => Chunks.load("de/lessons/e2e-encryption").then((e) => e.default),
  "./de/lessons/elliptic-curves.json": () => Chunks.load("de/lessons/elliptic-curves").then((e) => e.default),
  "./de/lessons/error-correction.json": () => Chunks.load("de/lessons/error-correction").then((e) => e.default),
  "./de/lessons/factoring.json": () => Chunks.load("de/lessons/factoring").then((e) => e.default),
  "./de/lessons/grover.json": () => Chunks.load("de/lessons/grover").then((e) => e.default),
  "./de/lessons/guarding-models.json": () => Chunks.load("de/lessons/guarding-models").then((e) => e.default),
  "./de/lessons/hard-problems.json": () => Chunks.load("de/lessons/hard-problems").then((e) => e.default),
  "./de/lessons/harvest-now.json": () => Chunks.load("de/lessons/harvest-now").then((e) => e.default),
  "./de/lessons/hashing.json": () => Chunks.load("de/lessons/hashing").then((e) => e.default),
  "./de/lessons/how-wifi-works.json": () => Chunks.load("de/lessons/how-wifi-works").then((e) => e.default),
  "./de/lessons/http-in-the-clear.json": () => Chunks.load("de/lessons/http-in-the-clear").then((e) => e.default),
  "./de/lessons/interference.json": () => Chunks.load("de/lessons/interference").then((e) => e.default),
  "./de/lessons/key-exchange.json": () => Chunks.load("de/lessons/key-exchange").then((e) => e.default),
  "./de/lessons/keys-brute-force.json": () => Chunks.load("de/lessons/keys-brute-force").then((e) => e.default),
  "./de/lessons/lattices.json": () => Chunks.load("de/lessons/lattices").then((e) => e.default),
  "./de/lessons/memory-bugs.json": () => Chunks.load("de/lessons/memory-bugs").then((e) => e.default),
  "./de/lessons/ml-kem.json": () => Chunks.load("de/lessons/ml-kem").then((e) => e.default),
  "./de/lessons/oauth.json": () => Chunks.load("de/lessons/oauth").then((e) => e.default),
  "./de/lessons/one-bad-update.json": () => Chunks.load("de/lessons/one-bad-update").then((e) => e.default),
  "./de/lessons/online-payments.json": () => Chunks.load("de/lessons/online-payments").then((e) => e.default),
  "./de/lessons/passkeys.json": () => Chunks.load("de/lessons/passkeys").then((e) => e.default),
  "./de/lessons/password-storage.json": () => Chunks.load("de/lessons/password-storage").then((e) => e.default),
  "./de/lessons/phishing-2fa.json": () => Chunks.load("de/lessons/phishing-2fa").then((e) => e.default),
  "./de/lessons/poisoned-models.json": () => Chunks.load("de/lessons/poisoned-models").then((e) => e.default),
  "./de/lessons/power-grid.json": () => Chunks.load("de/lessons/power-grid").then((e) => e.default),
  "./de/lessons/pq-messaging.json": () => Chunks.load("de/lessons/pq-messaging").then((e) => e.default),
  "./de/lessons/pq-migration.json": () => Chunks.load("de/lessons/pq-migration").then((e) => e.default),
  "./de/lessons/pq-signatures.json": () => Chunks.load("de/lessons/pq-signatures").then((e) => e.default),
  "./de/lessons/pq-tls.json": () => Chunks.load("de/lessons/pq-tls").then((e) => e.default),
  "./de/lessons/prompt-injection.json": () => Chunks.load("de/lessons/prompt-injection").then((e) => e.default),
  "./de/lessons/quantum-headlines.json": () => Chunks.load("de/lessons/quantum-headlines").then((e) => e.default),
  "./de/lessons/qubits.json": () => Chunks.load("de/lessons/qubits").then((e) => e.default),
  "./de/lessons/randomness.json": () => Chunks.load("de/lessons/randomness").then((e) => e.default),
  "./de/lessons/ransomware.json": () => Chunks.load("de/lessons/ransomware").then((e) => e.default),
  "./de/lessons/rsa.json": () => Chunks.load("de/lessons/rsa").then((e) => e.default),
  "./de/lessons/security-goals.json": () => Chunks.load("de/lessons/security-goals").then((e) => e.default),
  "./de/lessons/sessions-cookies.json": () => Chunks.load("de/lessons/sessions-cookies").then((e) => e.default),
  "./de/lessons/shor.json": () => Chunks.load("de/lessons/shor").then((e) => e.default),
  "./de/lessons/signatures.json": () => Chunks.load("de/lessons/signatures").then((e) => e.default),
  "./de/lessons/smart-contracts.json": () => Chunks.load("de/lessons/smart-contracts").then((e) => e.default),
  "./de/lessons/sql-injection.json": () => Chunks.load("de/lessons/sql-injection").then((e) => e.default),
  "./de/lessons/ssl-stripping.json": () => Chunks.load("de/lessons/ssl-stripping").then((e) => e.default),
  "./de/lessons/stripe-to-chip.json": () => Chunks.load("de/lessons/stripe-to-chip").then((e) => e.default),
  "./de/lessons/stuxnet.json": () => Chunks.load("de/lessons/stuxnet").then((e) => e.default),
  "./de/lessons/supply-chain.json": () => Chunks.load("de/lessons/supply-chain").then((e) => e.default),
  "./de/lessons/tamper-seals.json": () => Chunks.load("de/lessons/tamper-seals").then((e) => e.default),
  "./de/lessons/telecom.json": () => Chunks.load("de/lessons/telecom").then((e) => e.default),
  "./de/lessons/tls-handshake.json": () => Chunks.load("de/lessons/tls-handshake").then((e) => e.default),
  "./de/lessons/vpn-tor.json": () => Chunks.load("de/lessons/vpn-tor").then((e) => e.default),
  "./de/lessons/wep.json": () => Chunks.load("de/lessons/wep").then((e) => e.default),
  "./de/lessons/what-breaks-the-world.json": () =>
    Chunks.load("de/lessons/what-breaks-the-world").then((e) => e.default),
  "./de/lessons/what-runs-on-crypto.json": () => Chunks.load("de/lessons/what-runs-on-crypto").then((e) => e.default),
  "./de/lessons/who-is-on-the-wire.json": () => Chunks.load("de/lessons/who-is-on-the-wire").then((e) => e.default),
  "./de/lessons/wifi-cracking.json": () => Chunks.load("de/lessons/wifi-cracking").then((e) => e.default),
  "./de/lessons/wpa2.json": () => Chunks.load("de/lessons/wpa2").then((e) => e.default),
  "./de/lessons/xss.json": () => Chunks.load("de/lessons/xss").then((e) => e.default),
  "./de/lessons/zero-days.json": () => Chunks.load("de/lessons/zero-days").then((e) => e.default),
  "./el/lessons/ai-agents.json": () => Chunks.load("el/lessons/ai-agents").then((e) => e.default),
  "./el/lessons/ai-bug-hunters.json": () => Chunks.load("el/lessons/ai-bug-hunters").then((e) => e.default),
  "./el/lessons/ai-vs-encryption.json": () => Chunks.load("el/lessons/ai-vs-encryption").then((e) => e.default),
  "./el/lessons/anatomy-of-a-breach.json": () => Chunks.load("el/lessons/anatomy-of-a-breach").then((e) => e.default),
  "./el/lessons/bank-heists.json": () => Chunks.load("el/lessons/bank-heists").then((e) => e.default),
  "./el/lessons/bgp.json": () => Chunks.load("el/lessons/bgp").then((e) => e.default),
  "./el/lessons/bitcoin-keys.json": () => Chunks.load("el/lessons/bitcoin-keys").then((e) => e.default),
  "./el/lessons/bitcoin-transaction.json": () => Chunks.load("el/lessons/bitcoin-transaction").then((e) => e.default),
  "./el/lessons/bitcoin-vs-quantum.json": () => Chunks.load("el/lessons/bitcoin-vs-quantum").then((e) => e.default),
  "./el/lessons/block-modes.json": () => Chunks.load("el/lessons/block-modes").then((e) => e.default),
  "./el/lessons/blockchain.json": () => Chunks.load("el/lessons/blockchain").then((e) => e.default),
  "./el/lessons/breaking-bitcoin.json": () => Chunks.load("el/lessons/breaking-bitcoin").then((e) => e.default),
  "./el/lessons/breaking-rsa-2048.json": () => Chunks.load("el/lessons/breaking-rsa-2048").then((e) => e.default),
  "./el/lessons/cables-satellites.json": () => Chunks.load("el/lessons/cables-satellites").then((e) => e.default),
  "./el/lessons/caesar-to-enigma.json": () => Chunks.load("el/lessons/caesar-to-enigma").then((e) => e.default),
  "./el/lessons/cafe-mitm.json": () => Chunks.load("el/lessons/cafe-mitm").then((e) => e.default),
  "./el/lessons/card-payment.json": () => Chunks.load("el/lessons/card-payment").then((e) => e.default),
  "./el/lessons/certificates.json": () => Chunks.load("el/lessons/certificates").then((e) => e.default),
  "./el/lessons/contactless.json": () => Chunks.load("el/lessons/contactless").then((e) => e.default),
  "./el/lessons/crypto-heists.json": () => Chunks.load("el/lessons/crypto-heists").then((e) => e.default),
  "./el/lessons/deepfakes.json": () => Chunks.load("el/lessons/deepfakes").then((e) => e.default),
  "./el/lessons/dns.json": () => Chunks.load("el/lessons/dns").then((e) => e.default),
  "./el/lessons/double-spend.json": () => Chunks.load("el/lessons/double-spend").then((e) => e.default),
  "./el/lessons/e2e-encryption.json": () => Chunks.load("el/lessons/e2e-encryption").then((e) => e.default),
  "./el/lessons/elliptic-curves.json": () => Chunks.load("el/lessons/elliptic-curves").then((e) => e.default),
  "./el/lessons/error-correction.json": () => Chunks.load("el/lessons/error-correction").then((e) => e.default),
  "./el/lessons/factoring.json": () => Chunks.load("el/lessons/factoring").then((e) => e.default),
  "./el/lessons/grover.json": () => Chunks.load("el/lessons/grover").then((e) => e.default),
  "./el/lessons/guarding-models.json": () => Chunks.load("el/lessons/guarding-models").then((e) => e.default),
  "./el/lessons/hard-problems.json": () => Chunks.load("el/lessons/hard-problems").then((e) => e.default),
  "./el/lessons/harvest-now.json": () => Chunks.load("el/lessons/harvest-now").then((e) => e.default),
  "./el/lessons/hashing.json": () => Chunks.load("el/lessons/hashing").then((e) => e.default),
  "./el/lessons/how-wifi-works.json": () => Chunks.load("el/lessons/how-wifi-works").then((e) => e.default),
  "./el/lessons/http-in-the-clear.json": () => Chunks.load("el/lessons/http-in-the-clear").then((e) => e.default),
  "./el/lessons/interference.json": () => Chunks.load("el/lessons/interference").then((e) => e.default),
  "./el/lessons/key-exchange.json": () => Chunks.load("el/lessons/key-exchange").then((e) => e.default),
  "./el/lessons/keys-brute-force.json": () => Chunks.load("el/lessons/keys-brute-force").then((e) => e.default),
  "./el/lessons/lattices.json": () => Chunks.load("el/lessons/lattices").then((e) => e.default),
  "./el/lessons/memory-bugs.json": () => Chunks.load("el/lessons/memory-bugs").then((e) => e.default),
  "./el/lessons/ml-kem.json": () => Chunks.load("el/lessons/ml-kem").then((e) => e.default),
  "./el/lessons/oauth.json": () => Chunks.load("el/lessons/oauth").then((e) => e.default),
  "./el/lessons/one-bad-update.json": () => Chunks.load("el/lessons/one-bad-update").then((e) => e.default),
  "./el/lessons/online-payments.json": () => Chunks.load("el/lessons/online-payments").then((e) => e.default),
  "./el/lessons/passkeys.json": () => Chunks.load("el/lessons/passkeys").then((e) => e.default),
  "./el/lessons/password-storage.json": () => Chunks.load("el/lessons/password-storage").then((e) => e.default),
  "./el/lessons/phishing-2fa.json": () => Chunks.load("el/lessons/phishing-2fa").then((e) => e.default),
  "./el/lessons/poisoned-models.json": () => Chunks.load("el/lessons/poisoned-models").then((e) => e.default),
  "./el/lessons/power-grid.json": () => Chunks.load("el/lessons/power-grid").then((e) => e.default),
  "./el/lessons/pq-messaging.json": () => Chunks.load("el/lessons/pq-messaging").then((e) => e.default),
  "./el/lessons/pq-migration.json": () => Chunks.load("el/lessons/pq-migration").then((e) => e.default),
  "./el/lessons/pq-signatures.json": () => Chunks.load("el/lessons/pq-signatures").then((e) => e.default),
  "./el/lessons/pq-tls.json": () => Chunks.load("el/lessons/pq-tls").then((e) => e.default),
  "./el/lessons/prompt-injection.json": () => Chunks.load("el/lessons/prompt-injection").then((e) => e.default),
  "./el/lessons/quantum-headlines.json": () => Chunks.load("el/lessons/quantum-headlines").then((e) => e.default),
  "./el/lessons/qubits.json": () => Chunks.load("el/lessons/qubits").then((e) => e.default),
  "./el/lessons/randomness.json": () => Chunks.load("el/lessons/randomness").then((e) => e.default),
  "./el/lessons/ransomware.json": () => Chunks.load("el/lessons/ransomware").then((e) => e.default),
  "./el/lessons/rsa.json": () => Chunks.load("el/lessons/rsa").then((e) => e.default),
  "./el/lessons/security-goals.json": () => Chunks.load("el/lessons/security-goals").then((e) => e.default),
  "./el/lessons/sessions-cookies.json": () => Chunks.load("el/lessons/sessions-cookies").then((e) => e.default),
  "./el/lessons/shor.json": () => Chunks.load("el/lessons/shor").then((e) => e.default),
  "./el/lessons/signatures.json": () => Chunks.load("el/lessons/signatures").then((e) => e.default),
  "./el/lessons/smart-contracts.json": () => Chunks.load("el/lessons/smart-contracts").then((e) => e.default),
  "./el/lessons/sql-injection.json": () => Chunks.load("el/lessons/sql-injection").then((e) => e.default),
  "./el/lessons/ssl-stripping.json": () => Chunks.load("el/lessons/ssl-stripping").then((e) => e.default),
  "./el/lessons/stripe-to-chip.json": () => Chunks.load("el/lessons/stripe-to-chip").then((e) => e.default),
  "./el/lessons/stuxnet.json": () => Chunks.load("el/lessons/stuxnet").then((e) => e.default),
  "./el/lessons/supply-chain.json": () => Chunks.load("el/lessons/supply-chain").then((e) => e.default),
  "./el/lessons/tamper-seals.json": () => Chunks.load("el/lessons/tamper-seals").then((e) => e.default),
  "./el/lessons/telecom.json": () => Chunks.load("el/lessons/telecom").then((e) => e.default),
  "./el/lessons/tls-handshake.json": () => Chunks.load("el/lessons/tls-handshake").then((e) => e.default),
  "./el/lessons/vpn-tor.json": () => Chunks.load("el/lessons/vpn-tor").then((e) => e.default),
  "./el/lessons/wep.json": () => Chunks.load("el/lessons/wep").then((e) => e.default),
  "./el/lessons/what-breaks-the-world.json": () =>
    Chunks.load("el/lessons/what-breaks-the-world").then((e) => e.default),
  "./el/lessons/what-runs-on-crypto.json": () => Chunks.load("el/lessons/what-runs-on-crypto").then((e) => e.default),
  "./el/lessons/who-is-on-the-wire.json": () => Chunks.load("el/lessons/who-is-on-the-wire").then((e) => e.default),
  "./el/lessons/wifi-cracking.json": () => Chunks.load("el/lessons/wifi-cracking").then((e) => e.default),
  "./el/lessons/wpa2.json": () => Chunks.load("el/lessons/wpa2").then((e) => e.default),
  "./el/lessons/xss.json": () => Chunks.load("el/lessons/xss").then((e) => e.default),
  "./el/lessons/zero-days.json": () => Chunks.load("el/lessons/zero-days").then((e) => e.default),
  "./es/lessons/ai-agents.json": () => Chunks.load("es/lessons/ai-agents").then((e) => e.default),
  "./es/lessons/ai-bug-hunters.json": () => Chunks.load("es/lessons/ai-bug-hunters").then((e) => e.default),
  "./es/lessons/ai-vs-encryption.json": () => Chunks.load("es/lessons/ai-vs-encryption").then((e) => e.default),
  "./es/lessons/anatomy-of-a-breach.json": () => Chunks.load("es/lessons/anatomy-of-a-breach").then((e) => e.default),
  "./es/lessons/bank-heists.json": () => Chunks.load("es/lessons/bank-heists").then((e) => e.default),
  "./es/lessons/bgp.json": () => Chunks.load("es/lessons/bgp").then((e) => e.default),
  "./es/lessons/bitcoin-keys.json": () => Chunks.load("es/lessons/bitcoin-keys").then((e) => e.default),
  "./es/lessons/bitcoin-transaction.json": () => Chunks.load("es/lessons/bitcoin-transaction").then((e) => e.default),
  "./es/lessons/bitcoin-vs-quantum.json": () => Chunks.load("es/lessons/bitcoin-vs-quantum").then((e) => e.default),
  "./es/lessons/block-modes.json": () => Chunks.load("es/lessons/block-modes").then((e) => e.default),
  "./es/lessons/blockchain.json": () => Chunks.load("es/lessons/blockchain").then((e) => e.default),
  "./es/lessons/breaking-bitcoin.json": () => Chunks.load("es/lessons/breaking-bitcoin").then((e) => e.default),
  "./es/lessons/breaking-rsa-2048.json": () => Chunks.load("es/lessons/breaking-rsa-2048").then((e) => e.default),
  "./es/lessons/cables-satellites.json": () => Chunks.load("es/lessons/cables-satellites").then((e) => e.default),
  "./es/lessons/caesar-to-enigma.json": () => Chunks.load("es/lessons/caesar-to-enigma").then((e) => e.default),
  "./es/lessons/cafe-mitm.json": () => Chunks.load("es/lessons/cafe-mitm").then((e) => e.default),
  "./es/lessons/card-payment.json": () => Chunks.load("es/lessons/card-payment").then((e) => e.default),
  "./es/lessons/certificates.json": () => Chunks.load("es/lessons/certificates").then((e) => e.default),
  "./es/lessons/contactless.json": () => Chunks.load("es/lessons/contactless").then((e) => e.default),
  "./es/lessons/crypto-heists.json": () => Chunks.load("es/lessons/crypto-heists").then((e) => e.default),
  "./es/lessons/deepfakes.json": () => Chunks.load("es/lessons/deepfakes").then((e) => e.default),
  "./es/lessons/dns.json": () => Chunks.load("es/lessons/dns").then((e) => e.default),
  "./es/lessons/double-spend.json": () => Chunks.load("es/lessons/double-spend").then((e) => e.default),
  "./es/lessons/e2e-encryption.json": () => Chunks.load("es/lessons/e2e-encryption").then((e) => e.default),
  "./es/lessons/elliptic-curves.json": () => Chunks.load("es/lessons/elliptic-curves").then((e) => e.default),
  "./es/lessons/error-correction.json": () => Chunks.load("es/lessons/error-correction").then((e) => e.default),
  "./es/lessons/factoring.json": () => Chunks.load("es/lessons/factoring").then((e) => e.default),
  "./es/lessons/grover.json": () => Chunks.load("es/lessons/grover").then((e) => e.default),
  "./es/lessons/guarding-models.json": () => Chunks.load("es/lessons/guarding-models").then((e) => e.default),
  "./es/lessons/hard-problems.json": () => Chunks.load("es/lessons/hard-problems").then((e) => e.default),
  "./es/lessons/harvest-now.json": () => Chunks.load("es/lessons/harvest-now").then((e) => e.default),
  "./es/lessons/hashing.json": () => Chunks.load("es/lessons/hashing").then((e) => e.default),
  "./es/lessons/how-wifi-works.json": () => Chunks.load("es/lessons/how-wifi-works").then((e) => e.default),
  "./es/lessons/http-in-the-clear.json": () => Chunks.load("es/lessons/http-in-the-clear").then((e) => e.default),
  "./es/lessons/interference.json": () => Chunks.load("es/lessons/interference").then((e) => e.default),
  "./es/lessons/key-exchange.json": () => Chunks.load("es/lessons/key-exchange").then((e) => e.default),
  "./es/lessons/keys-brute-force.json": () => Chunks.load("es/lessons/keys-brute-force").then((e) => e.default),
  "./es/lessons/lattices.json": () => Chunks.load("es/lessons/lattices").then((e) => e.default),
  "./es/lessons/memory-bugs.json": () => Chunks.load("es/lessons/memory-bugs").then((e) => e.default),
  "./es/lessons/ml-kem.json": () => Chunks.load("es/lessons/ml-kem").then((e) => e.default),
  "./es/lessons/oauth.json": () => Chunks.load("es/lessons/oauth").then((e) => e.default),
  "./es/lessons/one-bad-update.json": () => Chunks.load("es/lessons/one-bad-update").then((e) => e.default),
  "./es/lessons/online-payments.json": () => Chunks.load("es/lessons/online-payments").then((e) => e.default),
  "./es/lessons/passkeys.json": () => Chunks.load("es/lessons/passkeys").then((e) => e.default),
  "./es/lessons/password-storage.json": () => Chunks.load("es/lessons/password-storage").then((e) => e.default),
  "./es/lessons/phishing-2fa.json": () => Chunks.load("es/lessons/phishing-2fa").then((e) => e.default),
  "./es/lessons/poisoned-models.json": () => Chunks.load("es/lessons/poisoned-models").then((e) => e.default),
  "./es/lessons/power-grid.json": () => Chunks.load("es/lessons/power-grid").then((e) => e.default),
  "./es/lessons/pq-messaging.json": () => Chunks.load("es/lessons/pq-messaging").then((e) => e.default),
  "./es/lessons/pq-migration.json": () => Chunks.load("es/lessons/pq-migration").then((e) => e.default),
  "./es/lessons/pq-signatures.json": () => Chunks.load("es/lessons/pq-signatures").then((e) => e.default),
  "./es/lessons/pq-tls.json": () => Chunks.load("es/lessons/pq-tls").then((e) => e.default),
  "./es/lessons/prompt-injection.json": () => Chunks.load("es/lessons/prompt-injection").then((e) => e.default),
  "./es/lessons/quantum-headlines.json": () => Chunks.load("es/lessons/quantum-headlines").then((e) => e.default),
  "./es/lessons/qubits.json": () => Chunks.load("es/lessons/qubits").then((e) => e.default),
  "./es/lessons/randomness.json": () => Chunks.load("es/lessons/randomness").then((e) => e.default),
  "./es/lessons/ransomware.json": () => Chunks.load("es/lessons/ransomware").then((e) => e.default),
  "./es/lessons/rsa.json": () => Chunks.load("es/lessons/rsa").then((e) => e.default),
  "./es/lessons/security-goals.json": () => Chunks.load("es/lessons/security-goals").then((e) => e.default),
  "./es/lessons/sessions-cookies.json": () => Chunks.load("es/lessons/sessions-cookies").then((e) => e.default),
  "./es/lessons/shor.json": () => Chunks.load("es/lessons/shor").then((e) => e.default),
  "./es/lessons/signatures.json": () => Chunks.load("es/lessons/signatures").then((e) => e.default),
  "./es/lessons/smart-contracts.json": () => Chunks.load("es/lessons/smart-contracts").then((e) => e.default),
  "./es/lessons/sql-injection.json": () => Chunks.load("es/lessons/sql-injection").then((e) => e.default),
  "./es/lessons/ssl-stripping.json": () => Chunks.load("es/lessons/ssl-stripping").then((e) => e.default),
  "./es/lessons/stripe-to-chip.json": () => Chunks.load("es/lessons/stripe-to-chip").then((e) => e.default),
  "./es/lessons/stuxnet.json": () => Chunks.load("es/lessons/stuxnet").then((e) => e.default),
  "./es/lessons/supply-chain.json": () => Chunks.load("es/lessons/supply-chain").then((e) => e.default),
  "./es/lessons/tamper-seals.json": () => Chunks.load("es/lessons/tamper-seals").then((e) => e.default),
  "./es/lessons/telecom.json": () => Chunks.load("es/lessons/telecom").then((e) => e.default),
  "./es/lessons/tls-handshake.json": () => Chunks.load("es/lessons/tls-handshake").then((e) => e.default),
  "./es/lessons/vpn-tor.json": () => Chunks.load("es/lessons/vpn-tor").then((e) => e.default),
  "./es/lessons/wep.json": () => Chunks.load("es/lessons/wep").then((e) => e.default),
  "./es/lessons/what-breaks-the-world.json": () =>
    Chunks.load("es/lessons/what-breaks-the-world").then((e) => e.default),
  "./es/lessons/what-runs-on-crypto.json": () => Chunks.load("es/lessons/what-runs-on-crypto").then((e) => e.default),
  "./es/lessons/who-is-on-the-wire.json": () => Chunks.load("es/lessons/who-is-on-the-wire").then((e) => e.default),
  "./es/lessons/wifi-cracking.json": () => Chunks.load("es/lessons/wifi-cracking").then((e) => e.default),
  "./es/lessons/wpa2.json": () => Chunks.load("es/lessons/wpa2").then((e) => e.default),
  "./es/lessons/xss.json": () => Chunks.load("es/lessons/xss").then((e) => e.default),
  "./es/lessons/zero-days.json": () => Chunks.load("es/lessons/zero-days").then((e) => e.default),
  "./fr/lessons/ai-agents.json": () => Chunks.load("fr/lessons/ai-agents").then((e) => e.default),
  "./fr/lessons/ai-bug-hunters.json": () => Chunks.load("fr/lessons/ai-bug-hunters").then((e) => e.default),
  "./fr/lessons/ai-vs-encryption.json": () => Chunks.load("fr/lessons/ai-vs-encryption").then((e) => e.default),
  "./fr/lessons/anatomy-of-a-breach.json": () => Chunks.load("fr/lessons/anatomy-of-a-breach").then((e) => e.default),
  "./fr/lessons/bank-heists.json": () => Chunks.load("fr/lessons/bank-heists").then((e) => e.default),
  "./fr/lessons/bgp.json": () => Chunks.load("fr/lessons/bgp").then((e) => e.default),
  "./fr/lessons/bitcoin-keys.json": () => Chunks.load("fr/lessons/bitcoin-keys").then((e) => e.default),
  "./fr/lessons/bitcoin-transaction.json": () => Chunks.load("fr/lessons/bitcoin-transaction").then((e) => e.default),
  "./fr/lessons/bitcoin-vs-quantum.json": () => Chunks.load("fr/lessons/bitcoin-vs-quantum").then((e) => e.default),
  "./fr/lessons/block-modes.json": () => Chunks.load("fr/lessons/block-modes").then((e) => e.default),
  "./fr/lessons/blockchain.json": () => Chunks.load("fr/lessons/blockchain").then((e) => e.default),
  "./fr/lessons/breaking-bitcoin.json": () => Chunks.load("fr/lessons/breaking-bitcoin").then((e) => e.default),
  "./fr/lessons/breaking-rsa-2048.json": () => Chunks.load("fr/lessons/breaking-rsa-2048").then((e) => e.default),
  "./fr/lessons/cables-satellites.json": () => Chunks.load("fr/lessons/cables-satellites").then((e) => e.default),
  "./fr/lessons/caesar-to-enigma.json": () => Chunks.load("fr/lessons/caesar-to-enigma").then((e) => e.default),
  "./fr/lessons/cafe-mitm.json": () => Chunks.load("fr/lessons/cafe-mitm").then((e) => e.default),
  "./fr/lessons/card-payment.json": () => Chunks.load("fr/lessons/card-payment").then((e) => e.default),
  "./fr/lessons/certificates.json": () => Chunks.load("fr/lessons/certificates").then((e) => e.default),
  "./fr/lessons/contactless.json": () => Chunks.load("fr/lessons/contactless").then((e) => e.default),
  "./fr/lessons/crypto-heists.json": () => Chunks.load("fr/lessons/crypto-heists").then((e) => e.default),
  "./fr/lessons/deepfakes.json": () => Chunks.load("fr/lessons/deepfakes").then((e) => e.default),
  "./fr/lessons/dns.json": () => Chunks.load("fr/lessons/dns").then((e) => e.default),
  "./fr/lessons/double-spend.json": () => Chunks.load("fr/lessons/double-spend").then((e) => e.default),
  "./fr/lessons/e2e-encryption.json": () => Chunks.load("fr/lessons/e2e-encryption").then((e) => e.default),
  "./fr/lessons/elliptic-curves.json": () => Chunks.load("fr/lessons/elliptic-curves").then((e) => e.default),
  "./fr/lessons/error-correction.json": () => Chunks.load("fr/lessons/error-correction").then((e) => e.default),
  "./fr/lessons/factoring.json": () => Chunks.load("fr/lessons/factoring").then((e) => e.default),
  "./fr/lessons/grover.json": () => Chunks.load("fr/lessons/grover").then((e) => e.default),
  "./fr/lessons/guarding-models.json": () => Chunks.load("fr/lessons/guarding-models").then((e) => e.default),
  "./fr/lessons/hard-problems.json": () => Chunks.load("fr/lessons/hard-problems").then((e) => e.default),
  "./fr/lessons/harvest-now.json": () => Chunks.load("fr/lessons/harvest-now").then((e) => e.default),
  "./fr/lessons/hashing.json": () => Chunks.load("fr/lessons/hashing").then((e) => e.default),
  "./fr/lessons/how-wifi-works.json": () => Chunks.load("fr/lessons/how-wifi-works").then((e) => e.default),
  "./fr/lessons/http-in-the-clear.json": () => Chunks.load("fr/lessons/http-in-the-clear").then((e) => e.default),
  "./fr/lessons/interference.json": () => Chunks.load("fr/lessons/interference").then((e) => e.default),
  "./fr/lessons/key-exchange.json": () => Chunks.load("fr/lessons/key-exchange").then((e) => e.default),
  "./fr/lessons/keys-brute-force.json": () => Chunks.load("fr/lessons/keys-brute-force").then((e) => e.default),
  "./fr/lessons/lattices.json": () => Chunks.load("fr/lessons/lattices").then((e) => e.default),
  "./fr/lessons/memory-bugs.json": () => Chunks.load("fr/lessons/memory-bugs").then((e) => e.default),
  "./fr/lessons/ml-kem.json": () => Chunks.load("fr/lessons/ml-kem").then((e) => e.default),
  "./fr/lessons/oauth.json": () => Chunks.load("fr/lessons/oauth").then((e) => e.default),
  "./fr/lessons/one-bad-update.json": () => Chunks.load("fr/lessons/one-bad-update").then((e) => e.default),
  "./fr/lessons/online-payments.json": () => Chunks.load("fr/lessons/online-payments").then((e) => e.default),
  "./fr/lessons/passkeys.json": () => Chunks.load("fr/lessons/passkeys").then((e) => e.default),
  "./fr/lessons/password-storage.json": () => Chunks.load("fr/lessons/password-storage").then((e) => e.default),
  "./fr/lessons/phishing-2fa.json": () => Chunks.load("fr/lessons/phishing-2fa").then((e) => e.default),
  "./fr/lessons/poisoned-models.json": () => Chunks.load("fr/lessons/poisoned-models").then((e) => e.default),
  "./fr/lessons/power-grid.json": () => Chunks.load("fr/lessons/power-grid").then((e) => e.default),
  "./fr/lessons/pq-messaging.json": () => Chunks.load("fr/lessons/pq-messaging").then((e) => e.default),
  "./fr/lessons/pq-migration.json": () => Chunks.load("fr/lessons/pq-migration").then((e) => e.default),
  "./fr/lessons/pq-signatures.json": () => Chunks.load("fr/lessons/pq-signatures").then((e) => e.default),
  "./fr/lessons/pq-tls.json": () => Chunks.load("fr/lessons/pq-tls").then((e) => e.default),
  "./fr/lessons/prompt-injection.json": () => Chunks.load("fr/lessons/prompt-injection").then((e) => e.default),
  "./fr/lessons/quantum-headlines.json": () => Chunks.load("fr/lessons/quantum-headlines").then((e) => e.default),
  "./fr/lessons/qubits.json": () => Chunks.load("fr/lessons/qubits").then((e) => e.default),
  "./fr/lessons/randomness.json": () => Chunks.load("fr/lessons/randomness").then((e) => e.default),
  "./fr/lessons/ransomware.json": () => Chunks.load("fr/lessons/ransomware").then((e) => e.default),
  "./fr/lessons/rsa.json": () => Chunks.load("fr/lessons/rsa").then((e) => e.default),
  "./fr/lessons/security-goals.json": () => Chunks.load("fr/lessons/security-goals").then((e) => e.default),
  "./fr/lessons/sessions-cookies.json": () => Chunks.load("fr/lessons/sessions-cookies").then((e) => e.default),
  "./fr/lessons/shor.json": () => Chunks.load("fr/lessons/shor").then((e) => e.default),
  "./fr/lessons/signatures.json": () => Chunks.load("fr/lessons/signatures").then((e) => e.default),
  "./fr/lessons/smart-contracts.json": () => Chunks.load("fr/lessons/smart-contracts").then((e) => e.default),
  "./fr/lessons/sql-injection.json": () => Chunks.load("fr/lessons/sql-injection").then((e) => e.default),
  "./fr/lessons/ssl-stripping.json": () => Chunks.load("fr/lessons/ssl-stripping").then((e) => e.default),
  "./fr/lessons/stripe-to-chip.json": () => Chunks.load("fr/lessons/stripe-to-chip").then((e) => e.default),
  "./fr/lessons/stuxnet.json": () => Chunks.load("fr/lessons/stuxnet").then((e) => e.default),
  "./fr/lessons/supply-chain.json": () => Chunks.load("fr/lessons/supply-chain").then((e) => e.default),
  "./fr/lessons/tamper-seals.json": () => Chunks.load("fr/lessons/tamper-seals").then((e) => e.default),
  "./fr/lessons/telecom.json": () => Chunks.load("fr/lessons/telecom").then((e) => e.default),
  "./fr/lessons/tls-handshake.json": () => Chunks.load("fr/lessons/tls-handshake").then((e) => e.default),
  "./fr/lessons/vpn-tor.json": () => Chunks.load("fr/lessons/vpn-tor").then((e) => e.default),
  "./fr/lessons/wep.json": () => Chunks.load("fr/lessons/wep").then((e) => e.default),
  "./fr/lessons/what-breaks-the-world.json": () =>
    Chunks.load("fr/lessons/what-breaks-the-world").then((e) => e.default),
  "./fr/lessons/what-runs-on-crypto.json": () => Chunks.load("fr/lessons/what-runs-on-crypto").then((e) => e.default),
  "./fr/lessons/who-is-on-the-wire.json": () => Chunks.load("fr/lessons/who-is-on-the-wire").then((e) => e.default),
  "./fr/lessons/wifi-cracking.json": () => Chunks.load("fr/lessons/wifi-cracking").then((e) => e.default),
  "./fr/lessons/wpa2.json": () => Chunks.load("fr/lessons/wpa2").then((e) => e.default),
  "./fr/lessons/xss.json": () => Chunks.load("fr/lessons/xss").then((e) => e.default),
  "./fr/lessons/zero-days.json": () => Chunks.load("fr/lessons/zero-days").then((e) => e.default),
  "./he/lessons/ai-agents.json": () => Chunks.load("he/lessons/ai-agents").then((e) => e.default),
  "./he/lessons/ai-bug-hunters.json": () => Chunks.load("he/lessons/ai-bug-hunters").then((e) => e.default),
  "./he/lessons/ai-vs-encryption.json": () => Chunks.load("he/lessons/ai-vs-encryption").then((e) => e.default),
  "./he/lessons/anatomy-of-a-breach.json": () => Chunks.load("he/lessons/anatomy-of-a-breach").then((e) => e.default),
  "./he/lessons/bank-heists.json": () => Chunks.load("he/lessons/bank-heists").then((e) => e.default),
  "./he/lessons/bgp.json": () => Chunks.load("he/lessons/bgp").then((e) => e.default),
  "./he/lessons/bitcoin-keys.json": () => Chunks.load("he/lessons/bitcoin-keys").then((e) => e.default),
  "./he/lessons/bitcoin-transaction.json": () => Chunks.load("he/lessons/bitcoin-transaction").then((e) => e.default),
  "./he/lessons/bitcoin-vs-quantum.json": () => Chunks.load("he/lessons/bitcoin-vs-quantum").then((e) => e.default),
  "./he/lessons/block-modes.json": () => Chunks.load("he/lessons/block-modes").then((e) => e.default),
  "./he/lessons/blockchain.json": () => Chunks.load("he/lessons/blockchain").then((e) => e.default),
  "./he/lessons/breaking-bitcoin.json": () => Chunks.load("he/lessons/breaking-bitcoin").then((e) => e.default),
  "./he/lessons/breaking-rsa-2048.json": () => Chunks.load("he/lessons/breaking-rsa-2048").then((e) => e.default),
  "./he/lessons/cables-satellites.json": () => Chunks.load("he/lessons/cables-satellites").then((e) => e.default),
  "./he/lessons/caesar-to-enigma.json": () => Chunks.load("he/lessons/caesar-to-enigma").then((e) => e.default),
  "./he/lessons/cafe-mitm.json": () => Chunks.load("he/lessons/cafe-mitm").then((e) => e.default),
  "./he/lessons/card-payment.json": () => Chunks.load("he/lessons/card-payment").then((e) => e.default),
  "./he/lessons/certificates.json": () => Chunks.load("he/lessons/certificates").then((e) => e.default),
  "./he/lessons/contactless.json": () => Chunks.load("he/lessons/contactless").then((e) => e.default),
  "./he/lessons/crypto-heists.json": () => Chunks.load("he/lessons/crypto-heists").then((e) => e.default),
  "./he/lessons/deepfakes.json": () => Chunks.load("he/lessons/deepfakes").then((e) => e.default),
  "./he/lessons/dns.json": () => Chunks.load("he/lessons/dns").then((e) => e.default),
  "./he/lessons/double-spend.json": () => Chunks.load("he/lessons/double-spend").then((e) => e.default),
  "./he/lessons/e2e-encryption.json": () => Chunks.load("he/lessons/e2e-encryption").then((e) => e.default),
  "./he/lessons/elliptic-curves.json": () => Chunks.load("he/lessons/elliptic-curves").then((e) => e.default),
  "./he/lessons/error-correction.json": () => Chunks.load("he/lessons/error-correction").then((e) => e.default),
  "./he/lessons/factoring.json": () => Chunks.load("he/lessons/factoring").then((e) => e.default),
  "./he/lessons/grover.json": () => Chunks.load("he/lessons/grover").then((e) => e.default),
  "./he/lessons/guarding-models.json": () => Chunks.load("he/lessons/guarding-models").then((e) => e.default),
  "./he/lessons/hard-problems.json": () => Chunks.load("he/lessons/hard-problems").then((e) => e.default),
  "./he/lessons/harvest-now.json": () => Chunks.load("he/lessons/harvest-now").then((e) => e.default),
  "./he/lessons/hashing.json": () => Chunks.load("he/lessons/hashing").then((e) => e.default),
  "./he/lessons/how-wifi-works.json": () => Chunks.load("he/lessons/how-wifi-works").then((e) => e.default),
  "./he/lessons/http-in-the-clear.json": () => Chunks.load("he/lessons/http-in-the-clear").then((e) => e.default),
  "./he/lessons/interference.json": () => Chunks.load("he/lessons/interference").then((e) => e.default),
  "./he/lessons/key-exchange.json": () => Chunks.load("he/lessons/key-exchange").then((e) => e.default),
  "./he/lessons/keys-brute-force.json": () => Chunks.load("he/lessons/keys-brute-force").then((e) => e.default),
  "./he/lessons/lattices.json": () => Chunks.load("he/lessons/lattices").then((e) => e.default),
  "./he/lessons/memory-bugs.json": () => Chunks.load("he/lessons/memory-bugs").then((e) => e.default),
  "./he/lessons/ml-kem.json": () => Chunks.load("he/lessons/ml-kem").then((e) => e.default),
  "./he/lessons/oauth.json": () => Chunks.load("he/lessons/oauth").then((e) => e.default),
  "./he/lessons/one-bad-update.json": () => Chunks.load("he/lessons/one-bad-update").then((e) => e.default),
  "./he/lessons/online-payments.json": () => Chunks.load("he/lessons/online-payments").then((e) => e.default),
  "./he/lessons/passkeys.json": () => Chunks.load("he/lessons/passkeys").then((e) => e.default),
  "./he/lessons/password-storage.json": () => Chunks.load("he/lessons/password-storage").then((e) => e.default),
  "./he/lessons/phishing-2fa.json": () => Chunks.load("he/lessons/phishing-2fa").then((e) => e.default),
  "./he/lessons/poisoned-models.json": () => Chunks.load("he/lessons/poisoned-models").then((e) => e.default),
  "./he/lessons/power-grid.json": () => Chunks.load("he/lessons/power-grid").then((e) => e.default),
  "./he/lessons/pq-messaging.json": () => Chunks.load("he/lessons/pq-messaging").then((e) => e.default),
  "./he/lessons/pq-migration.json": () => Chunks.load("he/lessons/pq-migration").then((e) => e.default),
  "./he/lessons/pq-signatures.json": () => Chunks.load("he/lessons/pq-signatures").then((e) => e.default),
  "./he/lessons/pq-tls.json": () => Chunks.load("he/lessons/pq-tls").then((e) => e.default),
  "./he/lessons/prompt-injection.json": () => Chunks.load("he/lessons/prompt-injection").then((e) => e.default),
  "./he/lessons/quantum-headlines.json": () => Chunks.load("he/lessons/quantum-headlines").then((e) => e.default),
  "./he/lessons/qubits.json": () => Chunks.load("he/lessons/qubits").then((e) => e.default),
  "./he/lessons/randomness.json": () => Chunks.load("he/lessons/randomness").then((e) => e.default),
  "./he/lessons/ransomware.json": () => Chunks.load("he/lessons/ransomware").then((e) => e.default),
  "./he/lessons/rsa.json": () => Chunks.load("he/lessons/rsa").then((e) => e.default),
  "./he/lessons/security-goals.json": () => Chunks.load("he/lessons/security-goals").then((e) => e.default),
  "./he/lessons/sessions-cookies.json": () => Chunks.load("he/lessons/sessions-cookies").then((e) => e.default),
  "./he/lessons/shor.json": () => Chunks.load("he/lessons/shor").then((e) => e.default),
  "./he/lessons/signatures.json": () => Chunks.load("he/lessons/signatures").then((e) => e.default),
  "./he/lessons/smart-contracts.json": () => Chunks.load("he/lessons/smart-contracts").then((e) => e.default),
  "./he/lessons/sql-injection.json": () => Chunks.load("he/lessons/sql-injection").then((e) => e.default),
  "./he/lessons/ssl-stripping.json": () => Chunks.load("he/lessons/ssl-stripping").then((e) => e.default),
  "./he/lessons/stripe-to-chip.json": () => Chunks.load("he/lessons/stripe-to-chip").then((e) => e.default),
  "./he/lessons/stuxnet.json": () => Chunks.load("he/lessons/stuxnet").then((e) => e.default),
  "./he/lessons/supply-chain.json": () => Chunks.load("he/lessons/supply-chain").then((e) => e.default),
  "./he/lessons/tamper-seals.json": () => Chunks.load("he/lessons/tamper-seals").then((e) => e.default),
  "./he/lessons/telecom.json": () => Chunks.load("he/lessons/telecom").then((e) => e.default),
  "./he/lessons/tls-handshake.json": () => Chunks.load("he/lessons/tls-handshake").then((e) => e.default),
  "./he/lessons/vpn-tor.json": () => Chunks.load("he/lessons/vpn-tor").then((e) => e.default),
  "./he/lessons/wep.json": () => Chunks.load("he/lessons/wep").then((e) => e.default),
  "./he/lessons/what-breaks-the-world.json": () =>
    Chunks.load("he/lessons/what-breaks-the-world").then((e) => e.default),
  "./he/lessons/what-runs-on-crypto.json": () => Chunks.load("he/lessons/what-runs-on-crypto").then((e) => e.default),
  "./he/lessons/who-is-on-the-wire.json": () => Chunks.load("he/lessons/who-is-on-the-wire").then((e) => e.default),
  "./he/lessons/wifi-cracking.json": () => Chunks.load("he/lessons/wifi-cracking").then((e) => e.default),
  "./he/lessons/wpa2.json": () => Chunks.load("he/lessons/wpa2").then((e) => e.default),
  "./he/lessons/xss.json": () => Chunks.load("he/lessons/xss").then((e) => e.default),
  "./he/lessons/zero-days.json": () => Chunks.load("he/lessons/zero-days").then((e) => e.default),
  "./hi/lessons/ai-agents.json": () => Chunks.load("hi/lessons/ai-agents").then((e) => e.default),
  "./hi/lessons/ai-bug-hunters.json": () => Chunks.load("hi/lessons/ai-bug-hunters").then((e) => e.default),
  "./hi/lessons/ai-vs-encryption.json": () => Chunks.load("hi/lessons/ai-vs-encryption").then((e) => e.default),
  "./hi/lessons/anatomy-of-a-breach.json": () => Chunks.load("hi/lessons/anatomy-of-a-breach").then((e) => e.default),
  "./hi/lessons/bank-heists.json": () => Chunks.load("hi/lessons/bank-heists").then((e) => e.default),
  "./hi/lessons/bgp.json": () => Chunks.load("hi/lessons/bgp").then((e) => e.default),
  "./hi/lessons/bitcoin-keys.json": () => Chunks.load("hi/lessons/bitcoin-keys").then((e) => e.default),
  "./hi/lessons/bitcoin-transaction.json": () => Chunks.load("hi/lessons/bitcoin-transaction").then((e) => e.default),
  "./hi/lessons/bitcoin-vs-quantum.json": () => Chunks.load("hi/lessons/bitcoin-vs-quantum").then((e) => e.default),
  "./hi/lessons/block-modes.json": () => Chunks.load("hi/lessons/block-modes").then((e) => e.default),
  "./hi/lessons/blockchain.json": () => Chunks.load("hi/lessons/blockchain").then((e) => e.default),
  "./hi/lessons/breaking-bitcoin.json": () => Chunks.load("hi/lessons/breaking-bitcoin").then((e) => e.default),
  "./hi/lessons/breaking-rsa-2048.json": () => Chunks.load("hi/lessons/breaking-rsa-2048").then((e) => e.default),
  "./hi/lessons/cables-satellites.json": () => Chunks.load("hi/lessons/cables-satellites").then((e) => e.default),
  "./hi/lessons/caesar-to-enigma.json": () => Chunks.load("hi/lessons/caesar-to-enigma").then((e) => e.default),
  "./hi/lessons/cafe-mitm.json": () => Chunks.load("hi/lessons/cafe-mitm").then((e) => e.default),
  "./hi/lessons/card-payment.json": () => Chunks.load("hi/lessons/card-payment").then((e) => e.default),
  "./hi/lessons/certificates.json": () => Chunks.load("hi/lessons/certificates").then((e) => e.default),
  "./hi/lessons/contactless.json": () => Chunks.load("hi/lessons/contactless").then((e) => e.default),
  "./hi/lessons/crypto-heists.json": () => Chunks.load("hi/lessons/crypto-heists").then((e) => e.default),
  "./hi/lessons/deepfakes.json": () => Chunks.load("hi/lessons/deepfakes").then((e) => e.default),
  "./hi/lessons/dns.json": () => Chunks.load("hi/lessons/dns").then((e) => e.default),
  "./hi/lessons/double-spend.json": () => Chunks.load("hi/lessons/double-spend").then((e) => e.default),
  "./hi/lessons/e2e-encryption.json": () => Chunks.load("hi/lessons/e2e-encryption").then((e) => e.default),
  "./hi/lessons/elliptic-curves.json": () => Chunks.load("hi/lessons/elliptic-curves").then((e) => e.default),
  "./hi/lessons/error-correction.json": () => Chunks.load("hi/lessons/error-correction").then((e) => e.default),
  "./hi/lessons/factoring.json": () => Chunks.load("hi/lessons/factoring").then((e) => e.default),
  "./hi/lessons/grover.json": () => Chunks.load("hi/lessons/grover").then((e) => e.default),
  "./hi/lessons/guarding-models.json": () => Chunks.load("hi/lessons/guarding-models").then((e) => e.default),
  "./hi/lessons/hard-problems.json": () => Chunks.load("hi/lessons/hard-problems").then((e) => e.default),
  "./hi/lessons/harvest-now.json": () => Chunks.load("hi/lessons/harvest-now").then((e) => e.default),
  "./hi/lessons/hashing.json": () => Chunks.load("hi/lessons/hashing").then((e) => e.default),
  "./hi/lessons/how-wifi-works.json": () => Chunks.load("hi/lessons/how-wifi-works").then((e) => e.default),
  "./hi/lessons/http-in-the-clear.json": () => Chunks.load("hi/lessons/http-in-the-clear").then((e) => e.default),
  "./hi/lessons/interference.json": () => Chunks.load("hi/lessons/interference").then((e) => e.default),
  "./hi/lessons/key-exchange.json": () => Chunks.load("hi/lessons/key-exchange").then((e) => e.default),
  "./hi/lessons/keys-brute-force.json": () => Chunks.load("hi/lessons/keys-brute-force").then((e) => e.default),
  "./hi/lessons/lattices.json": () => Chunks.load("hi/lessons/lattices").then((e) => e.default),
  "./hi/lessons/memory-bugs.json": () => Chunks.load("hi/lessons/memory-bugs").then((e) => e.default),
  "./hi/lessons/ml-kem.json": () => Chunks.load("hi/lessons/ml-kem").then((e) => e.default),
  "./hi/lessons/oauth.json": () => Chunks.load("hi/lessons/oauth").then((e) => e.default),
  "./hi/lessons/one-bad-update.json": () => Chunks.load("hi/lessons/one-bad-update").then((e) => e.default),
  "./hi/lessons/online-payments.json": () => Chunks.load("hi/lessons/online-payments").then((e) => e.default),
  "./hi/lessons/passkeys.json": () => Chunks.load("hi/lessons/passkeys").then((e) => e.default),
  "./hi/lessons/password-storage.json": () => Chunks.load("hi/lessons/password-storage").then((e) => e.default),
  "./hi/lessons/phishing-2fa.json": () => Chunks.load("hi/lessons/phishing-2fa").then((e) => e.default),
  "./hi/lessons/poisoned-models.json": () => Chunks.load("hi/lessons/poisoned-models").then((e) => e.default),
  "./hi/lessons/power-grid.json": () => Chunks.load("hi/lessons/power-grid").then((e) => e.default),
  "./hi/lessons/pq-messaging.json": () => Chunks.load("hi/lessons/pq-messaging").then((e) => e.default),
  "./hi/lessons/pq-migration.json": () => Chunks.load("hi/lessons/pq-migration").then((e) => e.default),
  "./hi/lessons/pq-signatures.json": () => Chunks.load("hi/lessons/pq-signatures").then((e) => e.default),
  "./hi/lessons/pq-tls.json": () => Chunks.load("hi/lessons/pq-tls").then((e) => e.default),
  "./hi/lessons/prompt-injection.json": () => Chunks.load("hi/lessons/prompt-injection").then((e) => e.default),
  "./hi/lessons/quantum-headlines.json": () => Chunks.load("hi/lessons/quantum-headlines").then((e) => e.default),
  "./hi/lessons/qubits.json": () => Chunks.load("hi/lessons/qubits").then((e) => e.default),
  "./hi/lessons/randomness.json": () => Chunks.load("hi/lessons/randomness").then((e) => e.default),
  "./hi/lessons/ransomware.json": () => Chunks.load("hi/lessons/ransomware").then((e) => e.default),
  "./hi/lessons/rsa.json": () => Chunks.load("hi/lessons/rsa").then((e) => e.default),
  "./hi/lessons/security-goals.json": () => Chunks.load("hi/lessons/security-goals").then((e) => e.default),
  "./hi/lessons/sessions-cookies.json": () => Chunks.load("hi/lessons/sessions-cookies").then((e) => e.default),
  "./hi/lessons/shor.json": () => Chunks.load("hi/lessons/shor").then((e) => e.default),
  "./hi/lessons/signatures.json": () => Chunks.load("hi/lessons/signatures").then((e) => e.default),
  "./hi/lessons/smart-contracts.json": () => Chunks.load("hi/lessons/smart-contracts").then((e) => e.default),
  "./hi/lessons/sql-injection.json": () => Chunks.load("hi/lessons/sql-injection").then((e) => e.default),
  "./hi/lessons/ssl-stripping.json": () => Chunks.load("hi/lessons/ssl-stripping").then((e) => e.default),
  "./hi/lessons/stripe-to-chip.json": () => Chunks.load("hi/lessons/stripe-to-chip").then((e) => e.default),
  "./hi/lessons/stuxnet.json": () => Chunks.load("hi/lessons/stuxnet").then((e) => e.default),
  "./hi/lessons/supply-chain.json": () => Chunks.load("hi/lessons/supply-chain").then((e) => e.default),
  "./hi/lessons/tamper-seals.json": () => Chunks.load("hi/lessons/tamper-seals").then((e) => e.default),
  "./hi/lessons/telecom.json": () => Chunks.load("hi/lessons/telecom").then((e) => e.default),
  "./hi/lessons/tls-handshake.json": () => Chunks.load("hi/lessons/tls-handshake").then((e) => e.default),
  "./hi/lessons/vpn-tor.json": () => Chunks.load("hi/lessons/vpn-tor").then((e) => e.default),
  "./hi/lessons/wep.json": () => Chunks.load("hi/lessons/wep").then((e) => e.default),
  "./hi/lessons/what-breaks-the-world.json": () =>
    Chunks.load("hi/lessons/what-breaks-the-world").then((e) => e.default),
  "./hi/lessons/what-runs-on-crypto.json": () => Chunks.load("hi/lessons/what-runs-on-crypto").then((e) => e.default),
  "./hi/lessons/who-is-on-the-wire.json": () => Chunks.load("hi/lessons/who-is-on-the-wire").then((e) => e.default),
  "./hi/lessons/wifi-cracking.json": () => Chunks.load("hi/lessons/wifi-cracking").then((e) => e.default),
  "./hi/lessons/wpa2.json": () => Chunks.load("hi/lessons/wpa2").then((e) => e.default),
  "./hi/lessons/xss.json": () => Chunks.load("hi/lessons/xss").then((e) => e.default),
  "./hi/lessons/zero-days.json": () => Chunks.load("hi/lessons/zero-days").then((e) => e.default),
  "./id/lessons/ai-agents.json": () => Chunks.load("id/lessons/ai-agents").then((e) => e.default),
  "./id/lessons/ai-bug-hunters.json": () => Chunks.load("id/lessons/ai-bug-hunters").then((e) => e.default),
  "./id/lessons/ai-vs-encryption.json": () => Chunks.load("id/lessons/ai-vs-encryption").then((e) => e.default),
  "./id/lessons/anatomy-of-a-breach.json": () => Chunks.load("id/lessons/anatomy-of-a-breach").then((e) => e.default),
  "./id/lessons/bank-heists.json": () => Chunks.load("id/lessons/bank-heists").then((e) => e.default),
  "./id/lessons/bgp.json": () => Chunks.load("id/lessons/bgp").then((e) => e.default),
  "./id/lessons/bitcoin-keys.json": () => Chunks.load("id/lessons/bitcoin-keys").then((e) => e.default),
  "./id/lessons/bitcoin-transaction.json": () => Chunks.load("id/lessons/bitcoin-transaction").then((e) => e.default),
  "./id/lessons/bitcoin-vs-quantum.json": () => Chunks.load("id/lessons/bitcoin-vs-quantum").then((e) => e.default),
  "./id/lessons/block-modes.json": () => Chunks.load("id/lessons/block-modes").then((e) => e.default),
  "./id/lessons/blockchain.json": () => Chunks.load("id/lessons/blockchain").then((e) => e.default),
  "./id/lessons/breaking-bitcoin.json": () => Chunks.load("id/lessons/breaking-bitcoin").then((e) => e.default),
  "./id/lessons/breaking-rsa-2048.json": () => Chunks.load("id/lessons/breaking-rsa-2048").then((e) => e.default),
  "./id/lessons/cables-satellites.json": () => Chunks.load("id/lessons/cables-satellites").then((e) => e.default),
  "./id/lessons/caesar-to-enigma.json": () => Chunks.load("id/lessons/caesar-to-enigma").then((e) => e.default),
  "./id/lessons/cafe-mitm.json": () => Chunks.load("id/lessons/cafe-mitm").then((e) => e.default),
  "./id/lessons/card-payment.json": () => Chunks.load("id/lessons/card-payment").then((e) => e.default),
  "./id/lessons/certificates.json": () => Chunks.load("id/lessons/certificates").then((e) => e.default),
  "./id/lessons/contactless.json": () => Chunks.load("id/lessons/contactless").then((e) => e.default),
  "./id/lessons/crypto-heists.json": () => Chunks.load("id/lessons/crypto-heists").then((e) => e.default),
  "./id/lessons/deepfakes.json": () => Chunks.load("id/lessons/deepfakes").then((e) => e.default),
  "./id/lessons/dns.json": () => Chunks.load("id/lessons/dns").then((e) => e.default),
  "./id/lessons/double-spend.json": () => Chunks.load("id/lessons/double-spend").then((e) => e.default),
  "./id/lessons/e2e-encryption.json": () => Chunks.load("id/lessons/e2e-encryption").then((e) => e.default),
  "./id/lessons/elliptic-curves.json": () => Chunks.load("id/lessons/elliptic-curves").then((e) => e.default),
  "./id/lessons/error-correction.json": () => Chunks.load("id/lessons/error-correction").then((e) => e.default),
  "./id/lessons/factoring.json": () => Chunks.load("id/lessons/factoring").then((e) => e.default),
  "./id/lessons/grover.json": () => Chunks.load("id/lessons/grover").then((e) => e.default),
  "./id/lessons/guarding-models.json": () => Chunks.load("id/lessons/guarding-models").then((e) => e.default),
  "./id/lessons/hard-problems.json": () => Chunks.load("id/lessons/hard-problems").then((e) => e.default),
  "./id/lessons/harvest-now.json": () => Chunks.load("id/lessons/harvest-now").then((e) => e.default),
  "./id/lessons/hashing.json": () => Chunks.load("id/lessons/hashing").then((e) => e.default),
  "./id/lessons/how-wifi-works.json": () => Chunks.load("id/lessons/how-wifi-works").then((e) => e.default),
  "./id/lessons/http-in-the-clear.json": () => Chunks.load("id/lessons/http-in-the-clear").then((e) => e.default),
  "./id/lessons/interference.json": () => Chunks.load("id/lessons/interference").then((e) => e.default),
  "./id/lessons/key-exchange.json": () => Chunks.load("id/lessons/key-exchange").then((e) => e.default),
  "./id/lessons/keys-brute-force.json": () => Chunks.load("id/lessons/keys-brute-force").then((e) => e.default),
  "./id/lessons/lattices.json": () => Chunks.load("id/lessons/lattices").then((e) => e.default),
  "./id/lessons/memory-bugs.json": () => Chunks.load("id/lessons/memory-bugs").then((e) => e.default),
  "./id/lessons/ml-kem.json": () => Chunks.load("id/lessons/ml-kem").then((e) => e.default),
  "./id/lessons/oauth.json": () => Chunks.load("id/lessons/oauth").then((e) => e.default),
  "./id/lessons/one-bad-update.json": () => Chunks.load("id/lessons/one-bad-update").then((e) => e.default),
  "./id/lessons/online-payments.json": () => Chunks.load("id/lessons/online-payments").then((e) => e.default),
  "./id/lessons/passkeys.json": () => Chunks.load("id/lessons/passkeys").then((e) => e.default),
  "./id/lessons/password-storage.json": () => Chunks.load("id/lessons/password-storage").then((e) => e.default),
  "./id/lessons/phishing-2fa.json": () => Chunks.load("id/lessons/phishing-2fa").then((e) => e.default),
  "./id/lessons/poisoned-models.json": () => Chunks.load("id/lessons/poisoned-models").then((e) => e.default),
  "./id/lessons/power-grid.json": () => Chunks.load("id/lessons/power-grid").then((e) => e.default),
  "./id/lessons/pq-messaging.json": () => Chunks.load("id/lessons/pq-messaging").then((e) => e.default),
  "./id/lessons/pq-migration.json": () => Chunks.load("id/lessons/pq-migration").then((e) => e.default),
  "./id/lessons/pq-signatures.json": () => Chunks.load("id/lessons/pq-signatures").then((e) => e.default),
  "./id/lessons/pq-tls.json": () => Chunks.load("id/lessons/pq-tls").then((e) => e.default),
  "./id/lessons/prompt-injection.json": () => Chunks.load("id/lessons/prompt-injection").then((e) => e.default),
  "./id/lessons/quantum-headlines.json": () => Chunks.load("id/lessons/quantum-headlines").then((e) => e.default),
  "./id/lessons/qubits.json": () => Chunks.load("id/lessons/qubits").then((e) => e.default),
  "./id/lessons/randomness.json": () => Chunks.load("id/lessons/randomness").then((e) => e.default),
  "./id/lessons/ransomware.json": () => Chunks.load("id/lessons/ransomware").then((e) => e.default),
  "./id/lessons/rsa.json": () => Chunks.load("id/lessons/rsa").then((e) => e.default),
  "./id/lessons/security-goals.json": () => Chunks.load("id/lessons/security-goals").then((e) => e.default),
  "./id/lessons/sessions-cookies.json": () => Chunks.load("id/lessons/sessions-cookies").then((e) => e.default),
  "./id/lessons/shor.json": () => Chunks.load("id/lessons/shor").then((e) => e.default),
  "./id/lessons/signatures.json": () => Chunks.load("id/lessons/signatures").then((e) => e.default),
  "./id/lessons/smart-contracts.json": () => Chunks.load("id/lessons/smart-contracts").then((e) => e.default),
  "./id/lessons/sql-injection.json": () => Chunks.load("id/lessons/sql-injection").then((e) => e.default),
  "./id/lessons/ssl-stripping.json": () => Chunks.load("id/lessons/ssl-stripping").then((e) => e.default),
  "./id/lessons/stripe-to-chip.json": () => Chunks.load("id/lessons/stripe-to-chip").then((e) => e.default),
  "./id/lessons/stuxnet.json": () => Chunks.load("id/lessons/stuxnet").then((e) => e.default),
  "./id/lessons/supply-chain.json": () => Chunks.load("id/lessons/supply-chain").then((e) => e.default),
  "./id/lessons/tamper-seals.json": () => Chunks.load("id/lessons/tamper-seals").then((e) => e.default),
  "./id/lessons/telecom.json": () => Chunks.load("id/lessons/telecom").then((e) => e.default),
  "./id/lessons/tls-handshake.json": () => Chunks.load("id/lessons/tls-handshake").then((e) => e.default),
  "./id/lessons/vpn-tor.json": () => Chunks.load("id/lessons/vpn-tor").then((e) => e.default),
  "./id/lessons/wep.json": () => Chunks.load("id/lessons/wep").then((e) => e.default),
  "./id/lessons/what-breaks-the-world.json": () =>
    Chunks.load("id/lessons/what-breaks-the-world").then((e) => e.default),
  "./id/lessons/what-runs-on-crypto.json": () => Chunks.load("id/lessons/what-runs-on-crypto").then((e) => e.default),
  "./id/lessons/who-is-on-the-wire.json": () => Chunks.load("id/lessons/who-is-on-the-wire").then((e) => e.default),
  "./id/lessons/wifi-cracking.json": () => Chunks.load("id/lessons/wifi-cracking").then((e) => e.default),
  "./id/lessons/wpa2.json": () => Chunks.load("id/lessons/wpa2").then((e) => e.default),
  "./id/lessons/xss.json": () => Chunks.load("id/lessons/xss").then((e) => e.default),
  "./id/lessons/zero-days.json": () => Chunks.load("id/lessons/zero-days").then((e) => e.default),
  "./it/lessons/ai-agents.json": () => Chunks.load("it/lessons/ai-agents").then((e) => e.default),
  "./it/lessons/ai-bug-hunters.json": () => Chunks.load("it/lessons/ai-bug-hunters").then((e) => e.default),
  "./it/lessons/ai-vs-encryption.json": () => Chunks.load("it/lessons/ai-vs-encryption").then((e) => e.default),
  "./it/lessons/anatomy-of-a-breach.json": () => Chunks.load("it/lessons/anatomy-of-a-breach").then((e) => e.default),
  "./it/lessons/bank-heists.json": () => Chunks.load("it/lessons/bank-heists").then((e) => e.default),
  "./it/lessons/bgp.json": () => Chunks.load("it/lessons/bgp").then((e) => e.default),
  "./it/lessons/bitcoin-keys.json": () => Chunks.load("it/lessons/bitcoin-keys").then((e) => e.default),
  "./it/lessons/bitcoin-transaction.json": () => Chunks.load("it/lessons/bitcoin-transaction").then((e) => e.default),
  "./it/lessons/bitcoin-vs-quantum.json": () => Chunks.load("it/lessons/bitcoin-vs-quantum").then((e) => e.default),
  "./it/lessons/block-modes.json": () => Chunks.load("it/lessons/block-modes").then((e) => e.default),
  "./it/lessons/blockchain.json": () => Chunks.load("it/lessons/blockchain").then((e) => e.default),
  "./it/lessons/breaking-bitcoin.json": () => Chunks.load("it/lessons/breaking-bitcoin").then((e) => e.default),
  "./it/lessons/breaking-rsa-2048.json": () => Chunks.load("it/lessons/breaking-rsa-2048").then((e) => e.default),
  "./it/lessons/cables-satellites.json": () => Chunks.load("it/lessons/cables-satellites").then((e) => e.default),
  "./it/lessons/caesar-to-enigma.json": () => Chunks.load("it/lessons/caesar-to-enigma").then((e) => e.default),
  "./it/lessons/cafe-mitm.json": () => Chunks.load("it/lessons/cafe-mitm").then((e) => e.default),
  "./it/lessons/card-payment.json": () => Chunks.load("it/lessons/card-payment").then((e) => e.default),
  "./it/lessons/certificates.json": () => Chunks.load("it/lessons/certificates").then((e) => e.default),
  "./it/lessons/contactless.json": () => Chunks.load("it/lessons/contactless").then((e) => e.default),
  "./it/lessons/crypto-heists.json": () => Chunks.load("it/lessons/crypto-heists").then((e) => e.default),
  "./it/lessons/deepfakes.json": () => Chunks.load("it/lessons/deepfakes").then((e) => e.default),
  "./it/lessons/dns.json": () => Chunks.load("it/lessons/dns").then((e) => e.default),
  "./it/lessons/double-spend.json": () => Chunks.load("it/lessons/double-spend").then((e) => e.default),
  "./it/lessons/e2e-encryption.json": () => Chunks.load("it/lessons/e2e-encryption").then((e) => e.default),
  "./it/lessons/elliptic-curves.json": () => Chunks.load("it/lessons/elliptic-curves").then((e) => e.default),
  "./it/lessons/error-correction.json": () => Chunks.load("it/lessons/error-correction").then((e) => e.default),
  "./it/lessons/factoring.json": () => Chunks.load("it/lessons/factoring").then((e) => e.default),
  "./it/lessons/grover.json": () => Chunks.load("it/lessons/grover").then((e) => e.default),
  "./it/lessons/guarding-models.json": () => Chunks.load("it/lessons/guarding-models").then((e) => e.default),
  "./it/lessons/hard-problems.json": () => Chunks.load("it/lessons/hard-problems").then((e) => e.default),
  "./it/lessons/harvest-now.json": () => Chunks.load("it/lessons/harvest-now").then((e) => e.default),
  "./it/lessons/hashing.json": () => Chunks.load("it/lessons/hashing").then((e) => e.default),
  "./it/lessons/how-wifi-works.json": () => Chunks.load("it/lessons/how-wifi-works").then((e) => e.default),
  "./it/lessons/http-in-the-clear.json": () => Chunks.load("it/lessons/http-in-the-clear").then((e) => e.default),
  "./it/lessons/interference.json": () => Chunks.load("it/lessons/interference").then((e) => e.default),
  "./it/lessons/key-exchange.json": () => Chunks.load("it/lessons/key-exchange").then((e) => e.default),
  "./it/lessons/keys-brute-force.json": () => Chunks.load("it/lessons/keys-brute-force").then((e) => e.default),
  "./it/lessons/lattices.json": () => Chunks.load("it/lessons/lattices").then((e) => e.default),
  "./it/lessons/memory-bugs.json": () => Chunks.load("it/lessons/memory-bugs").then((e) => e.default),
  "./it/lessons/ml-kem.json": () => Chunks.load("it/lessons/ml-kem").then((e) => e.default),
  "./it/lessons/oauth.json": () => Chunks.load("it/lessons/oauth").then((e) => e.default),
  "./it/lessons/one-bad-update.json": () => Chunks.load("it/lessons/one-bad-update").then((e) => e.default),
  "./it/lessons/online-payments.json": () => Chunks.load("it/lessons/online-payments").then((e) => e.default),
  "./it/lessons/passkeys.json": () => Chunks.load("it/lessons/passkeys").then((e) => e.default),
  "./it/lessons/password-storage.json": () => Chunks.load("it/lessons/password-storage").then((e) => e.default),
  "./it/lessons/phishing-2fa.json": () => Chunks.load("it/lessons/phishing-2fa").then((e) => e.default),
  "./it/lessons/poisoned-models.json": () => Chunks.load("it/lessons/poisoned-models").then((e) => e.default),
  "./it/lessons/power-grid.json": () => Chunks.load("it/lessons/power-grid").then((e) => e.default),
  "./it/lessons/pq-messaging.json": () => Chunks.load("it/lessons/pq-messaging").then((e) => e.default),
  "./it/lessons/pq-migration.json": () => Chunks.load("it/lessons/pq-migration").then((e) => e.default),
  "./it/lessons/pq-signatures.json": () => Chunks.load("it/lessons/pq-signatures").then((e) => e.default),
  "./it/lessons/pq-tls.json": () => Chunks.load("it/lessons/pq-tls").then((e) => e.default),
  "./it/lessons/prompt-injection.json": () => Chunks.load("it/lessons/prompt-injection").then((e) => e.default),
  "./it/lessons/quantum-headlines.json": () => Chunks.load("it/lessons/quantum-headlines").then((e) => e.default),
  "./it/lessons/qubits.json": () => Chunks.load("it/lessons/qubits").then((e) => e.default),
  "./it/lessons/randomness.json": () => Chunks.load("it/lessons/randomness").then((e) => e.default),
  "./it/lessons/ransomware.json": () => Chunks.load("it/lessons/ransomware").then((e) => e.default),
  "./it/lessons/rsa.json": () => Chunks.load("it/lessons/rsa").then((e) => e.default),
  "./it/lessons/security-goals.json": () => Chunks.load("it/lessons/security-goals").then((e) => e.default),
  "./it/lessons/sessions-cookies.json": () => Chunks.load("it/lessons/sessions-cookies").then((e) => e.default),
  "./it/lessons/shor.json": () => Chunks.load("it/lessons/shor").then((e) => e.default),
  "./it/lessons/signatures.json": () => Chunks.load("it/lessons/signatures").then((e) => e.default),
  "./it/lessons/smart-contracts.json": () => Chunks.load("it/lessons/smart-contracts").then((e) => e.default),
  "./it/lessons/sql-injection.json": () => Chunks.load("it/lessons/sql-injection").then((e) => e.default),
  "./it/lessons/ssl-stripping.json": () => Chunks.load("it/lessons/ssl-stripping").then((e) => e.default),
  "./it/lessons/stripe-to-chip.json": () => Chunks.load("it/lessons/stripe-to-chip").then((e) => e.default),
  "./it/lessons/stuxnet.json": () => Chunks.load("it/lessons/stuxnet").then((e) => e.default),
  "./it/lessons/supply-chain.json": () => Chunks.load("it/lessons/supply-chain").then((e) => e.default),
  "./it/lessons/tamper-seals.json": () => Chunks.load("it/lessons/tamper-seals").then((e) => e.default),
  "./it/lessons/telecom.json": () => Chunks.load("it/lessons/telecom").then((e) => e.default),
  "./it/lessons/tls-handshake.json": () => Chunks.load("it/lessons/tls-handshake").then((e) => e.default),
  "./it/lessons/vpn-tor.json": () => Chunks.load("it/lessons/vpn-tor").then((e) => e.default),
  "./it/lessons/wep.json": () => Chunks.load("it/lessons/wep").then((e) => e.default),
  "./it/lessons/what-breaks-the-world.json": () =>
    Chunks.load("it/lessons/what-breaks-the-world").then((e) => e.default),
  "./it/lessons/what-runs-on-crypto.json": () => Chunks.load("it/lessons/what-runs-on-crypto").then((e) => e.default),
  "./it/lessons/who-is-on-the-wire.json": () => Chunks.load("it/lessons/who-is-on-the-wire").then((e) => e.default),
  "./it/lessons/wifi-cracking.json": () => Chunks.load("it/lessons/wifi-cracking").then((e) => e.default),
  "./it/lessons/wpa2.json": () => Chunks.load("it/lessons/wpa2").then((e) => e.default),
  "./it/lessons/xss.json": () => Chunks.load("it/lessons/xss").then((e) => e.default),
  "./it/lessons/zero-days.json": () => Chunks.load("it/lessons/zero-days").then((e) => e.default),
  "./ja/lessons/ai-agents.json": () => Chunks.load("ja/lessons/ai-agents").then((e) => e.default),
  "./ja/lessons/ai-bug-hunters.json": () => Chunks.load("ja/lessons/ai-bug-hunters").then((e) => e.default),
  "./ja/lessons/ai-vs-encryption.json": () => Chunks.load("ja/lessons/ai-vs-encryption").then((e) => e.default),
  "./ja/lessons/anatomy-of-a-breach.json": () => Chunks.load("ja/lessons/anatomy-of-a-breach").then((e) => e.default),
  "./ja/lessons/bank-heists.json": () => Chunks.load("ja/lessons/bank-heists").then((e) => e.default),
  "./ja/lessons/bgp.json": () => Chunks.load("ja/lessons/bgp").then((e) => e.default),
  "./ja/lessons/bitcoin-keys.json": () => Chunks.load("ja/lessons/bitcoin-keys").then((e) => e.default),
  "./ja/lessons/bitcoin-transaction.json": () => Chunks.load("ja/lessons/bitcoin-transaction").then((e) => e.default),
  "./ja/lessons/bitcoin-vs-quantum.json": () => Chunks.load("ja/lessons/bitcoin-vs-quantum").then((e) => e.default),
  "./ja/lessons/block-modes.json": () => Chunks.load("ja/lessons/block-modes").then((e) => e.default),
  "./ja/lessons/blockchain.json": () => Chunks.load("ja/lessons/blockchain").then((e) => e.default),
  "./ja/lessons/breaking-bitcoin.json": () => Chunks.load("ja/lessons/breaking-bitcoin").then((e) => e.default),
  "./ja/lessons/breaking-rsa-2048.json": () => Chunks.load("ja/lessons/breaking-rsa-2048").then((e) => e.default),
  "./ja/lessons/cables-satellites.json": () => Chunks.load("ja/lessons/cables-satellites").then((e) => e.default),
  "./ja/lessons/caesar-to-enigma.json": () => Chunks.load("ja/lessons/caesar-to-enigma").then((e) => e.default),
  "./ja/lessons/cafe-mitm.json": () => Chunks.load("ja/lessons/cafe-mitm").then((e) => e.default),
  "./ja/lessons/card-payment.json": () => Chunks.load("ja/lessons/card-payment").then((e) => e.default),
  "./ja/lessons/certificates.json": () => Chunks.load("ja/lessons/certificates").then((e) => e.default),
  "./ja/lessons/contactless.json": () => Chunks.load("ja/lessons/contactless").then((e) => e.default),
  "./ja/lessons/crypto-heists.json": () => Chunks.load("ja/lessons/crypto-heists").then((e) => e.default),
  "./ja/lessons/deepfakes.json": () => Chunks.load("ja/lessons/deepfakes").then((e) => e.default),
  "./ja/lessons/dns.json": () => Chunks.load("ja/lessons/dns").then((e) => e.default),
  "./ja/lessons/double-spend.json": () => Chunks.load("ja/lessons/double-spend").then((e) => e.default),
  "./ja/lessons/e2e-encryption.json": () => Chunks.load("ja/lessons/e2e-encryption").then((e) => e.default),
  "./ja/lessons/elliptic-curves.json": () => Chunks.load("ja/lessons/elliptic-curves").then((e) => e.default),
  "./ja/lessons/error-correction.json": () => Chunks.load("ja/lessons/error-correction").then((e) => e.default),
  "./ja/lessons/factoring.json": () => Chunks.load("ja/lessons/factoring").then((e) => e.default),
  "./ja/lessons/grover.json": () => Chunks.load("ja/lessons/grover").then((e) => e.default),
  "./ja/lessons/guarding-models.json": () => Chunks.load("ja/lessons/guarding-models").then((e) => e.default),
  "./ja/lessons/hard-problems.json": () => Chunks.load("ja/lessons/hard-problems").then((e) => e.default),
  "./ja/lessons/harvest-now.json": () => Chunks.load("ja/lessons/harvest-now").then((e) => e.default),
  "./ja/lessons/hashing.json": () => Chunks.load("ja/lessons/hashing").then((e) => e.default),
  "./ja/lessons/how-wifi-works.json": () => Chunks.load("ja/lessons/how-wifi-works").then((e) => e.default),
  "./ja/lessons/http-in-the-clear.json": () => Chunks.load("ja/lessons/http-in-the-clear").then((e) => e.default),
  "./ja/lessons/interference.json": () => Chunks.load("ja/lessons/interference").then((e) => e.default),
  "./ja/lessons/key-exchange.json": () => Chunks.load("ja/lessons/key-exchange").then((e) => e.default),
  "./ja/lessons/keys-brute-force.json": () => Chunks.load("ja/lessons/keys-brute-force").then((e) => e.default),
  "./ja/lessons/lattices.json": () => Chunks.load("ja/lessons/lattices").then((e) => e.default),
  "./ja/lessons/memory-bugs.json": () => Chunks.load("ja/lessons/memory-bugs").then((e) => e.default),
  "./ja/lessons/ml-kem.json": () => Chunks.load("ja/lessons/ml-kem").then((e) => e.default),
  "./ja/lessons/oauth.json": () => Chunks.load("ja/lessons/oauth").then((e) => e.default),
  "./ja/lessons/one-bad-update.json": () => Chunks.load("ja/lessons/one-bad-update").then((e) => e.default),
  "./ja/lessons/online-payments.json": () => Chunks.load("ja/lessons/online-payments").then((e) => e.default),
  "./ja/lessons/passkeys.json": () => Chunks.load("ja/lessons/passkeys").then((e) => e.default),
  "./ja/lessons/password-storage.json": () => Chunks.load("ja/lessons/password-storage").then((e) => e.default),
  "./ja/lessons/phishing-2fa.json": () => Chunks.load("ja/lessons/phishing-2fa").then((e) => e.default),
  "./ja/lessons/poisoned-models.json": () => Chunks.load("ja/lessons/poisoned-models").then((e) => e.default),
  "./ja/lessons/power-grid.json": () => Chunks.load("ja/lessons/power-grid").then((e) => e.default),
  "./ja/lessons/pq-messaging.json": () => Chunks.load("ja/lessons/pq-messaging").then((e) => e.default),
  "./ja/lessons/pq-migration.json": () => Chunks.load("ja/lessons/pq-migration").then((e) => e.default),
  "./ja/lessons/pq-signatures.json": () => Chunks.load("ja/lessons/pq-signatures").then((e) => e.default),
  "./ja/lessons/pq-tls.json": () => Chunks.load("ja/lessons/pq-tls").then((e) => e.default),
  "./ja/lessons/prompt-injection.json": () => Chunks.load("ja/lessons/prompt-injection").then((e) => e.default),
  "./ja/lessons/quantum-headlines.json": () => Chunks.load("ja/lessons/quantum-headlines").then((e) => e.default),
  "./ja/lessons/qubits.json": () => Chunks.load("ja/lessons/qubits").then((e) => e.default),
  "./ja/lessons/randomness.json": () => Chunks.load("ja/lessons/randomness").then((e) => e.default),
  "./ja/lessons/ransomware.json": () => Chunks.load("ja/lessons/ransomware").then((e) => e.default),
  "./ja/lessons/rsa.json": () => Chunks.load("ja/lessons/rsa").then((e) => e.default),
  "./ja/lessons/security-goals.json": () => Chunks.load("ja/lessons/security-goals").then((e) => e.default),
  "./ja/lessons/sessions-cookies.json": () => Chunks.load("ja/lessons/sessions-cookies").then((e) => e.default),
  "./ja/lessons/shor.json": () => Chunks.load("ja/lessons/shor").then((e) => e.default),
  "./ja/lessons/signatures.json": () => Chunks.load("ja/lessons/signatures").then((e) => e.default),
  "./ja/lessons/smart-contracts.json": () => Chunks.load("ja/lessons/smart-contracts").then((e) => e.default),
  "./ja/lessons/sql-injection.json": () => Chunks.load("ja/lessons/sql-injection").then((e) => e.default),
  "./ja/lessons/ssl-stripping.json": () => Chunks.load("ja/lessons/ssl-stripping").then((e) => e.default),
  "./ja/lessons/stripe-to-chip.json": () => Chunks.load("ja/lessons/stripe-to-chip").then((e) => e.default),
  "./ja/lessons/stuxnet.json": () => Chunks.load("ja/lessons/stuxnet").then((e) => e.default),
  "./ja/lessons/supply-chain.json": () => Chunks.load("ja/lessons/supply-chain").then((e) => e.default),
  "./ja/lessons/tamper-seals.json": () => Chunks.load("ja/lessons/tamper-seals").then((e) => e.default),
  "./ja/lessons/telecom.json": () => Chunks.load("ja/lessons/telecom").then((e) => e.default),
  "./ja/lessons/tls-handshake.json": () => Chunks.load("ja/lessons/tls-handshake").then((e) => e.default),
  "./ja/lessons/vpn-tor.json": () => Chunks.load("ja/lessons/vpn-tor").then((e) => e.default),
  "./ja/lessons/wep.json": () => Chunks.load("ja/lessons/wep").then((e) => e.default),
  "./ja/lessons/what-breaks-the-world.json": () =>
    Chunks.load("ja/lessons/what-breaks-the-world").then((e) => e.default),
  "./ja/lessons/what-runs-on-crypto.json": () => Chunks.load("ja/lessons/what-runs-on-crypto").then((e) => e.default),
  "./ja/lessons/who-is-on-the-wire.json": () => Chunks.load("ja/lessons/who-is-on-the-wire").then((e) => e.default),
  "./ja/lessons/wifi-cracking.json": () => Chunks.load("ja/lessons/wifi-cracking").then((e) => e.default),
  "./ja/lessons/wpa2.json": () => Chunks.load("ja/lessons/wpa2").then((e) => e.default),
  "./ja/lessons/xss.json": () => Chunks.load("ja/lessons/xss").then((e) => e.default),
  "./ja/lessons/zero-days.json": () => Chunks.load("ja/lessons/zero-days").then((e) => e.default),
  "./ko/lessons/ai-agents.json": () => Chunks.load("ko/lessons/ai-agents").then((e) => e.default),
  "./ko/lessons/ai-bug-hunters.json": () => Chunks.load("ko/lessons/ai-bug-hunters").then((e) => e.default),
  "./ko/lessons/ai-vs-encryption.json": () => Chunks.load("ko/lessons/ai-vs-encryption").then((e) => e.default),
  "./ko/lessons/anatomy-of-a-breach.json": () => Chunks.load("ko/lessons/anatomy-of-a-breach").then((e) => e.default),
  "./ko/lessons/bank-heists.json": () => Chunks.load("ko/lessons/bank-heists").then((e) => e.default),
  "./ko/lessons/bgp.json": () => Chunks.load("ko/lessons/bgp").then((e) => e.default),
  "./ko/lessons/bitcoin-keys.json": () => Chunks.load("ko/lessons/bitcoin-keys").then((e) => e.default),
  "./ko/lessons/bitcoin-transaction.json": () => Chunks.load("ko/lessons/bitcoin-transaction").then((e) => e.default),
  "./ko/lessons/bitcoin-vs-quantum.json": () => Chunks.load("ko/lessons/bitcoin-vs-quantum").then((e) => e.default),
  "./ko/lessons/block-modes.json": () => Chunks.load("ko/lessons/block-modes").then((e) => e.default),
  "./ko/lessons/blockchain.json": () => Chunks.load("ko/lessons/blockchain").then((e) => e.default),
  "./ko/lessons/breaking-bitcoin.json": () => Chunks.load("ko/lessons/breaking-bitcoin").then((e) => e.default),
  "./ko/lessons/breaking-rsa-2048.json": () => Chunks.load("ko/lessons/breaking-rsa-2048").then((e) => e.default),
  "./ko/lessons/cables-satellites.json": () => Chunks.load("ko/lessons/cables-satellites").then((e) => e.default),
  "./ko/lessons/caesar-to-enigma.json": () => Chunks.load("ko/lessons/caesar-to-enigma").then((e) => e.default),
  "./ko/lessons/cafe-mitm.json": () => Chunks.load("ko/lessons/cafe-mitm").then((e) => e.default),
  "./ko/lessons/card-payment.json": () => Chunks.load("ko/lessons/card-payment").then((e) => e.default),
  "./ko/lessons/certificates.json": () => Chunks.load("ko/lessons/certificates").then((e) => e.default),
  "./ko/lessons/contactless.json": () => Chunks.load("ko/lessons/contactless").then((e) => e.default),
  "./ko/lessons/crypto-heists.json": () => Chunks.load("ko/lessons/crypto-heists").then((e) => e.default),
  "./ko/lessons/deepfakes.json": () => Chunks.load("ko/lessons/deepfakes").then((e) => e.default),
  "./ko/lessons/dns.json": () => Chunks.load("ko/lessons/dns").then((e) => e.default),
  "./ko/lessons/double-spend.json": () => Chunks.load("ko/lessons/double-spend").then((e) => e.default),
  "./ko/lessons/e2e-encryption.json": () => Chunks.load("ko/lessons/e2e-encryption").then((e) => e.default),
  "./ko/lessons/elliptic-curves.json": () => Chunks.load("ko/lessons/elliptic-curves").then((e) => e.default),
  "./ko/lessons/error-correction.json": () => Chunks.load("ko/lessons/error-correction").then((e) => e.default),
  "./ko/lessons/factoring.json": () => Chunks.load("ko/lessons/factoring").then((e) => e.default),
  "./ko/lessons/grover.json": () => Chunks.load("ko/lessons/grover").then((e) => e.default),
  "./ko/lessons/guarding-models.json": () => Chunks.load("ko/lessons/guarding-models").then((e) => e.default),
  "./ko/lessons/hard-problems.json": () => Chunks.load("ko/lessons/hard-problems").then((e) => e.default),
  "./ko/lessons/harvest-now.json": () => Chunks.load("ko/lessons/harvest-now").then((e) => e.default),
  "./ko/lessons/hashing.json": () => Chunks.load("ko/lessons/hashing").then((e) => e.default),
  "./ko/lessons/how-wifi-works.json": () => Chunks.load("ko/lessons/how-wifi-works").then((e) => e.default),
  "./ko/lessons/http-in-the-clear.json": () => Chunks.load("ko/lessons/http-in-the-clear").then((e) => e.default),
  "./ko/lessons/interference.json": () => Chunks.load("ko/lessons/interference").then((e) => e.default),
  "./ko/lessons/key-exchange.json": () => Chunks.load("ko/lessons/key-exchange").then((e) => e.default),
  "./ko/lessons/keys-brute-force.json": () => Chunks.load("ko/lessons/keys-brute-force").then((e) => e.default),
  "./ko/lessons/lattices.json": () => Chunks.load("ko/lessons/lattices").then((e) => e.default),
  "./ko/lessons/memory-bugs.json": () => Chunks.load("ko/lessons/memory-bugs").then((e) => e.default),
  "./ko/lessons/ml-kem.json": () => Chunks.load("ko/lessons/ml-kem").then((e) => e.default),
  "./ko/lessons/oauth.json": () => Chunks.load("ko/lessons/oauth").then((e) => e.default),
  "./ko/lessons/one-bad-update.json": () => Chunks.load("ko/lessons/one-bad-update").then((e) => e.default),
  "./ko/lessons/online-payments.json": () => Chunks.load("ko/lessons/online-payments").then((e) => e.default),
  "./ko/lessons/passkeys.json": () => Chunks.load("ko/lessons/passkeys").then((e) => e.default),
  "./ko/lessons/password-storage.json": () => Chunks.load("ko/lessons/password-storage").then((e) => e.default),
  "./ko/lessons/phishing-2fa.json": () => Chunks.load("ko/lessons/phishing-2fa").then((e) => e.default),
  "./ko/lessons/poisoned-models.json": () => Chunks.load("ko/lessons/poisoned-models").then((e) => e.default),
  "./ko/lessons/power-grid.json": () => Chunks.load("ko/lessons/power-grid").then((e) => e.default),
  "./ko/lessons/pq-messaging.json": () => Chunks.load("ko/lessons/pq-messaging").then((e) => e.default),
  "./ko/lessons/pq-migration.json": () => Chunks.load("ko/lessons/pq-migration").then((e) => e.default),
  "./ko/lessons/pq-signatures.json": () => Chunks.load("ko/lessons/pq-signatures").then((e) => e.default),
  "./ko/lessons/pq-tls.json": () => Chunks.load("ko/lessons/pq-tls").then((e) => e.default),
  "./ko/lessons/prompt-injection.json": () => Chunks.load("ko/lessons/prompt-injection").then((e) => e.default),
  "./ko/lessons/quantum-headlines.json": () => Chunks.load("ko/lessons/quantum-headlines").then((e) => e.default),
  "./ko/lessons/qubits.json": () => Chunks.load("ko/lessons/qubits").then((e) => e.default),
  "./ko/lessons/randomness.json": () => Chunks.load("ko/lessons/randomness").then((e) => e.default),
  "./ko/lessons/ransomware.json": () => Chunks.load("ko/lessons/ransomware").then((e) => e.default),
  "./ko/lessons/rsa.json": () => Chunks.load("ko/lessons/rsa").then((e) => e.default),
  "./ko/lessons/security-goals.json": () => Chunks.load("ko/lessons/security-goals").then((e) => e.default),
  "./ko/lessons/sessions-cookies.json": () => Chunks.load("ko/lessons/sessions-cookies").then((e) => e.default),
  "./ko/lessons/shor.json": () => Chunks.load("ko/lessons/shor").then((e) => e.default),
  "./ko/lessons/signatures.json": () => Chunks.load("ko/lessons/signatures").then((e) => e.default),
  "./ko/lessons/smart-contracts.json": () => Chunks.load("ko/lessons/smart-contracts").then((e) => e.default),
  "./ko/lessons/sql-injection.json": () => Chunks.load("ko/lessons/sql-injection").then((e) => e.default),
  "./ko/lessons/ssl-stripping.json": () => Chunks.load("ko/lessons/ssl-stripping").then((e) => e.default),
  "./ko/lessons/stripe-to-chip.json": () => Chunks.load("ko/lessons/stripe-to-chip").then((e) => e.default),
  "./ko/lessons/stuxnet.json": () => Chunks.load("ko/lessons/stuxnet").then((e) => e.default),
  "./ko/lessons/supply-chain.json": () => Chunks.load("ko/lessons/supply-chain").then((e) => e.default),
  "./ko/lessons/tamper-seals.json": () => Chunks.load("ko/lessons/tamper-seals").then((e) => e.default),
  "./ko/lessons/telecom.json": () => Chunks.load("ko/lessons/telecom").then((e) => e.default),
  "./ko/lessons/tls-handshake.json": () => Chunks.load("ko/lessons/tls-handshake").then((e) => e.default),
  "./ko/lessons/vpn-tor.json": () => Chunks.load("ko/lessons/vpn-tor").then((e) => e.default),
  "./ko/lessons/wep.json": () => Chunks.load("ko/lessons/wep").then((e) => e.default),
  "./ko/lessons/what-breaks-the-world.json": () =>
    Chunks.load("ko/lessons/what-breaks-the-world").then((e) => e.default),
  "./ko/lessons/what-runs-on-crypto.json": () => Chunks.load("ko/lessons/what-runs-on-crypto").then((e) => e.default),
  "./ko/lessons/who-is-on-the-wire.json": () => Chunks.load("ko/lessons/who-is-on-the-wire").then((e) => e.default),
  "./ko/lessons/wifi-cracking.json": () => Chunks.load("ko/lessons/wifi-cracking").then((e) => e.default),
  "./ko/lessons/wpa2.json": () => Chunks.load("ko/lessons/wpa2").then((e) => e.default),
  "./ko/lessons/xss.json": () => Chunks.load("ko/lessons/xss").then((e) => e.default),
  "./ko/lessons/zero-days.json": () => Chunks.load("ko/lessons/zero-days").then((e) => e.default),
  "./nl/lessons/ai-agents.json": () => Chunks.load("nl/lessons/ai-agents").then((e) => e.default),
  "./nl/lessons/ai-bug-hunters.json": () => Chunks.load("nl/lessons/ai-bug-hunters").then((e) => e.default),
  "./nl/lessons/ai-vs-encryption.json": () => Chunks.load("nl/lessons/ai-vs-encryption").then((e) => e.default),
  "./nl/lessons/anatomy-of-a-breach.json": () => Chunks.load("nl/lessons/anatomy-of-a-breach").then((e) => e.default),
  "./nl/lessons/bank-heists.json": () => Chunks.load("nl/lessons/bank-heists").then((e) => e.default),
  "./nl/lessons/bgp.json": () => Chunks.load("nl/lessons/bgp").then((e) => e.default),
  "./nl/lessons/bitcoin-keys.json": () => Chunks.load("nl/lessons/bitcoin-keys").then((e) => e.default),
  "./nl/lessons/bitcoin-transaction.json": () => Chunks.load("nl/lessons/bitcoin-transaction").then((e) => e.default),
  "./nl/lessons/bitcoin-vs-quantum.json": () => Chunks.load("nl/lessons/bitcoin-vs-quantum").then((e) => e.default),
  "./nl/lessons/block-modes.json": () => Chunks.load("nl/lessons/block-modes").then((e) => e.default),
  "./nl/lessons/blockchain.json": () => Chunks.load("nl/lessons/blockchain").then((e) => e.default),
  "./nl/lessons/breaking-bitcoin.json": () => Chunks.load("nl/lessons/breaking-bitcoin").then((e) => e.default),
  "./nl/lessons/breaking-rsa-2048.json": () => Chunks.load("nl/lessons/breaking-rsa-2048").then((e) => e.default),
  "./nl/lessons/cables-satellites.json": () => Chunks.load("nl/lessons/cables-satellites").then((e) => e.default),
  "./nl/lessons/caesar-to-enigma.json": () => Chunks.load("nl/lessons/caesar-to-enigma").then((e) => e.default),
  "./nl/lessons/cafe-mitm.json": () => Chunks.load("nl/lessons/cafe-mitm").then((e) => e.default),
  "./nl/lessons/card-payment.json": () => Chunks.load("nl/lessons/card-payment").then((e) => e.default),
  "./nl/lessons/certificates.json": () => Chunks.load("nl/lessons/certificates").then((e) => e.default),
  "./nl/lessons/contactless.json": () => Chunks.load("nl/lessons/contactless").then((e) => e.default),
  "./nl/lessons/crypto-heists.json": () => Chunks.load("nl/lessons/crypto-heists").then((e) => e.default),
  "./nl/lessons/deepfakes.json": () => Chunks.load("nl/lessons/deepfakes").then((e) => e.default),
  "./nl/lessons/dns.json": () => Chunks.load("nl/lessons/dns").then((e) => e.default),
  "./nl/lessons/double-spend.json": () => Chunks.load("nl/lessons/double-spend").then((e) => e.default),
  "./nl/lessons/e2e-encryption.json": () => Chunks.load("nl/lessons/e2e-encryption").then((e) => e.default),
  "./nl/lessons/elliptic-curves.json": () => Chunks.load("nl/lessons/elliptic-curves").then((e) => e.default),
  "./nl/lessons/error-correction.json": () => Chunks.load("nl/lessons/error-correction").then((e) => e.default),
  "./nl/lessons/factoring.json": () => Chunks.load("nl/lessons/factoring").then((e) => e.default),
  "./nl/lessons/grover.json": () => Chunks.load("nl/lessons/grover").then((e) => e.default),
  "./nl/lessons/guarding-models.json": () => Chunks.load("nl/lessons/guarding-models").then((e) => e.default),
  "./nl/lessons/hard-problems.json": () => Chunks.load("nl/lessons/hard-problems").then((e) => e.default),
  "./nl/lessons/harvest-now.json": () => Chunks.load("nl/lessons/harvest-now").then((e) => e.default),
  "./nl/lessons/hashing.json": () => Chunks.load("nl/lessons/hashing").then((e) => e.default),
  "./nl/lessons/how-wifi-works.json": () => Chunks.load("nl/lessons/how-wifi-works").then((e) => e.default),
  "./nl/lessons/http-in-the-clear.json": () => Chunks.load("nl/lessons/http-in-the-clear").then((e) => e.default),
  "./nl/lessons/interference.json": () => Chunks.load("nl/lessons/interference").then((e) => e.default),
  "./nl/lessons/key-exchange.json": () => Chunks.load("nl/lessons/key-exchange").then((e) => e.default),
  "./nl/lessons/keys-brute-force.json": () => Chunks.load("nl/lessons/keys-brute-force").then((e) => e.default),
  "./nl/lessons/lattices.json": () => Chunks.load("nl/lessons/lattices").then((e) => e.default),
  "./nl/lessons/memory-bugs.json": () => Chunks.load("nl/lessons/memory-bugs").then((e) => e.default),
  "./nl/lessons/ml-kem.json": () => Chunks.load("nl/lessons/ml-kem").then((e) => e.default),
  "./nl/lessons/oauth.json": () => Chunks.load("nl/lessons/oauth").then((e) => e.default),
  "./nl/lessons/one-bad-update.json": () => Chunks.load("nl/lessons/one-bad-update").then((e) => e.default),
  "./nl/lessons/online-payments.json": () => Chunks.load("nl/lessons/online-payments").then((e) => e.default),
  "./nl/lessons/passkeys.json": () => Chunks.load("nl/lessons/passkeys").then((e) => e.default),
  "./nl/lessons/password-storage.json": () => Chunks.load("nl/lessons/password-storage").then((e) => e.default),
  "./nl/lessons/phishing-2fa.json": () => Chunks.load("nl/lessons/phishing-2fa").then((e) => e.default),
  "./nl/lessons/poisoned-models.json": () => Chunks.load("nl/lessons/poisoned-models").then((e) => e.default),
  "./nl/lessons/power-grid.json": () => Chunks.load("nl/lessons/power-grid").then((e) => e.default),
  "./nl/lessons/pq-messaging.json": () => Chunks.load("nl/lessons/pq-messaging").then((e) => e.default),
  "./nl/lessons/pq-migration.json": () => Chunks.load("nl/lessons/pq-migration").then((e) => e.default),
  "./nl/lessons/pq-signatures.json": () => Chunks.load("nl/lessons/pq-signatures").then((e) => e.default),
  "./nl/lessons/pq-tls.json": () => Chunks.load("nl/lessons/pq-tls").then((e) => e.default),
  "./nl/lessons/prompt-injection.json": () => Chunks.load("nl/lessons/prompt-injection").then((e) => e.default),
  "./nl/lessons/quantum-headlines.json": () => Chunks.load("nl/lessons/quantum-headlines").then((e) => e.default),
  "./nl/lessons/qubits.json": () => Chunks.load("nl/lessons/qubits").then((e) => e.default),
  "./nl/lessons/randomness.json": () => Chunks.load("nl/lessons/randomness").then((e) => e.default),
  "./nl/lessons/ransomware.json": () => Chunks.load("nl/lessons/ransomware").then((e) => e.default),
  "./nl/lessons/rsa.json": () => Chunks.load("nl/lessons/rsa").then((e) => e.default),
  "./nl/lessons/security-goals.json": () => Chunks.load("nl/lessons/security-goals").then((e) => e.default),
  "./nl/lessons/sessions-cookies.json": () => Chunks.load("nl/lessons/sessions-cookies").then((e) => e.default),
  "./nl/lessons/shor.json": () => Chunks.load("nl/lessons/shor").then((e) => e.default),
  "./nl/lessons/signatures.json": () => Chunks.load("nl/lessons/signatures").then((e) => e.default),
  "./nl/lessons/smart-contracts.json": () => Chunks.load("nl/lessons/smart-contracts").then((e) => e.default),
  "./nl/lessons/sql-injection.json": () => Chunks.load("nl/lessons/sql-injection").then((e) => e.default),
  "./nl/lessons/ssl-stripping.json": () => Chunks.load("nl/lessons/ssl-stripping").then((e) => e.default),
  "./nl/lessons/stripe-to-chip.json": () => Chunks.load("nl/lessons/stripe-to-chip").then((e) => e.default),
  "./nl/lessons/stuxnet.json": () => Chunks.load("nl/lessons/stuxnet").then((e) => e.default),
  "./nl/lessons/supply-chain.json": () => Chunks.load("nl/lessons/supply-chain").then((e) => e.default),
  "./nl/lessons/tamper-seals.json": () => Chunks.load("nl/lessons/tamper-seals").then((e) => e.default),
  "./nl/lessons/telecom.json": () => Chunks.load("nl/lessons/telecom").then((e) => e.default),
  "./nl/lessons/tls-handshake.json": () => Chunks.load("nl/lessons/tls-handshake").then((e) => e.default),
  "./nl/lessons/vpn-tor.json": () => Chunks.load("nl/lessons/vpn-tor").then((e) => e.default),
  "./nl/lessons/wep.json": () => Chunks.load("nl/lessons/wep").then((e) => e.default),
  "./nl/lessons/what-breaks-the-world.json": () =>
    Chunks.load("nl/lessons/what-breaks-the-world").then((e) => e.default),
  "./nl/lessons/what-runs-on-crypto.json": () => Chunks.load("nl/lessons/what-runs-on-crypto").then((e) => e.default),
  "./nl/lessons/who-is-on-the-wire.json": () => Chunks.load("nl/lessons/who-is-on-the-wire").then((e) => e.default),
  "./nl/lessons/wifi-cracking.json": () => Chunks.load("nl/lessons/wifi-cracking").then((e) => e.default),
  "./nl/lessons/wpa2.json": () => Chunks.load("nl/lessons/wpa2").then((e) => e.default),
  "./nl/lessons/xss.json": () => Chunks.load("nl/lessons/xss").then((e) => e.default),
  "./nl/lessons/zero-days.json": () => Chunks.load("nl/lessons/zero-days").then((e) => e.default),
  "./pl/lessons/ai-agents.json": () => Chunks.load("pl/lessons/ai-agents").then((e) => e.default),
  "./pl/lessons/ai-bug-hunters.json": () => Chunks.load("pl/lessons/ai-bug-hunters").then((e) => e.default),
  "./pl/lessons/ai-vs-encryption.json": () => Chunks.load("pl/lessons/ai-vs-encryption").then((e) => e.default),
  "./pl/lessons/anatomy-of-a-breach.json": () => Chunks.load("pl/lessons/anatomy-of-a-breach").then((e) => e.default),
  "./pl/lessons/bank-heists.json": () => Chunks.load("pl/lessons/bank-heists").then((e) => e.default),
  "./pl/lessons/bgp.json": () => Chunks.load("pl/lessons/bgp").then((e) => e.default),
  "./pl/lessons/bitcoin-keys.json": () => Chunks.load("pl/lessons/bitcoin-keys").then((e) => e.default),
  "./pl/lessons/bitcoin-transaction.json": () => Chunks.load("pl/lessons/bitcoin-transaction").then((e) => e.default),
  "./pl/lessons/bitcoin-vs-quantum.json": () => Chunks.load("pl/lessons/bitcoin-vs-quantum").then((e) => e.default),
  "./pl/lessons/block-modes.json": () => Chunks.load("pl/lessons/block-modes").then((e) => e.default),
  "./pl/lessons/blockchain.json": () => Chunks.load("pl/lessons/blockchain").then((e) => e.default),
  "./pl/lessons/breaking-bitcoin.json": () => Chunks.load("pl/lessons/breaking-bitcoin").then((e) => e.default),
  "./pl/lessons/breaking-rsa-2048.json": () => Chunks.load("pl/lessons/breaking-rsa-2048").then((e) => e.default),
  "./pl/lessons/cables-satellites.json": () => Chunks.load("pl/lessons/cables-satellites").then((e) => e.default),
  "./pl/lessons/caesar-to-enigma.json": () => Chunks.load("pl/lessons/caesar-to-enigma").then((e) => e.default),
  "./pl/lessons/cafe-mitm.json": () => Chunks.load("pl/lessons/cafe-mitm").then((e) => e.default),
  "./pl/lessons/card-payment.json": () => Chunks.load("pl/lessons/card-payment").then((e) => e.default),
  "./pl/lessons/certificates.json": () => Chunks.load("pl/lessons/certificates").then((e) => e.default),
  "./pl/lessons/contactless.json": () => Chunks.load("pl/lessons/contactless").then((e) => e.default),
  "./pl/lessons/crypto-heists.json": () => Chunks.load("pl/lessons/crypto-heists").then((e) => e.default),
  "./pl/lessons/deepfakes.json": () => Chunks.load("pl/lessons/deepfakes").then((e) => e.default),
  "./pl/lessons/dns.json": () => Chunks.load("pl/lessons/dns").then((e) => e.default),
  "./pl/lessons/double-spend.json": () => Chunks.load("pl/lessons/double-spend").then((e) => e.default),
  "./pl/lessons/e2e-encryption.json": () => Chunks.load("pl/lessons/e2e-encryption").then((e) => e.default),
  "./pl/lessons/elliptic-curves.json": () => Chunks.load("pl/lessons/elliptic-curves").then((e) => e.default),
  "./pl/lessons/error-correction.json": () => Chunks.load("pl/lessons/error-correction").then((e) => e.default),
  "./pl/lessons/factoring.json": () => Chunks.load("pl/lessons/factoring").then((e) => e.default),
  "./pl/lessons/grover.json": () => Chunks.load("pl/lessons/grover").then((e) => e.default),
  "./pl/lessons/guarding-models.json": () => Chunks.load("pl/lessons/guarding-models").then((e) => e.default),
  "./pl/lessons/hard-problems.json": () => Chunks.load("pl/lessons/hard-problems").then((e) => e.default),
  "./pl/lessons/harvest-now.json": () => Chunks.load("pl/lessons/harvest-now").then((e) => e.default),
  "./pl/lessons/hashing.json": () => Chunks.load("pl/lessons/hashing").then((e) => e.default),
  "./pl/lessons/how-wifi-works.json": () => Chunks.load("pl/lessons/how-wifi-works").then((e) => e.default),
  "./pl/lessons/http-in-the-clear.json": () => Chunks.load("pl/lessons/http-in-the-clear").then((e) => e.default),
  "./pl/lessons/interference.json": () => Chunks.load("pl/lessons/interference").then((e) => e.default),
  "./pl/lessons/key-exchange.json": () => Chunks.load("pl/lessons/key-exchange").then((e) => e.default),
  "./pl/lessons/keys-brute-force.json": () => Chunks.load("pl/lessons/keys-brute-force").then((e) => e.default),
  "./pl/lessons/lattices.json": () => Chunks.load("pl/lessons/lattices").then((e) => e.default),
  "./pl/lessons/memory-bugs.json": () => Chunks.load("pl/lessons/memory-bugs").then((e) => e.default),
  "./pl/lessons/ml-kem.json": () => Chunks.load("pl/lessons/ml-kem").then((e) => e.default),
  "./pl/lessons/oauth.json": () => Chunks.load("pl/lessons/oauth").then((e) => e.default),
  "./pl/lessons/one-bad-update.json": () => Chunks.load("pl/lessons/one-bad-update").then((e) => e.default),
  "./pl/lessons/online-payments.json": () => Chunks.load("pl/lessons/online-payments").then((e) => e.default),
  "./pl/lessons/passkeys.json": () => Chunks.load("pl/lessons/passkeys").then((e) => e.default),
  "./pl/lessons/password-storage.json": () => Chunks.load("pl/lessons/password-storage").then((e) => e.default),
  "./pl/lessons/phishing-2fa.json": () => Chunks.load("pl/lessons/phishing-2fa").then((e) => e.default),
  "./pl/lessons/poisoned-models.json": () => Chunks.load("pl/lessons/poisoned-models").then((e) => e.default),
  "./pl/lessons/power-grid.json": () => Chunks.load("pl/lessons/power-grid").then((e) => e.default),
  "./pl/lessons/pq-messaging.json": () => Chunks.load("pl/lessons/pq-messaging").then((e) => e.default),
  "./pl/lessons/pq-migration.json": () => Chunks.load("pl/lessons/pq-migration").then((e) => e.default),
  "./pl/lessons/pq-signatures.json": () => Chunks.load("pl/lessons/pq-signatures").then((e) => e.default),
  "./pl/lessons/pq-tls.json": () => Chunks.load("pl/lessons/pq-tls").then((e) => e.default),
  "./pl/lessons/prompt-injection.json": () => Chunks.load("pl/lessons/prompt-injection").then((e) => e.default),
  "./pl/lessons/quantum-headlines.json": () => Chunks.load("pl/lessons/quantum-headlines").then((e) => e.default),
  "./pl/lessons/qubits.json": () => Chunks.load("pl/lessons/qubits").then((e) => e.default),
  "./pl/lessons/randomness.json": () => Chunks.load("pl/lessons/randomness").then((e) => e.default),
  "./pl/lessons/ransomware.json": () => Chunks.load("pl/lessons/ransomware").then((e) => e.default),
  "./pl/lessons/rsa.json": () => Chunks.load("pl/lessons/rsa").then((e) => e.default),
  "./pl/lessons/security-goals.json": () => Chunks.load("pl/lessons/security-goals").then((e) => e.default),
  "./pl/lessons/sessions-cookies.json": () => Chunks.load("pl/lessons/sessions-cookies").then((e) => e.default),
  "./pl/lessons/shor.json": () => Chunks.load("pl/lessons/shor").then((e) => e.default),
  "./pl/lessons/signatures.json": () => Chunks.load("pl/lessons/signatures").then((e) => e.default),
  "./pl/lessons/smart-contracts.json": () => Chunks.load("pl/lessons/smart-contracts").then((e) => e.default),
  "./pl/lessons/sql-injection.json": () => Chunks.load("pl/lessons/sql-injection").then((e) => e.default),
  "./pl/lessons/ssl-stripping.json": () => Chunks.load("pl/lessons/ssl-stripping").then((e) => e.default),
  "./pl/lessons/stripe-to-chip.json": () => Chunks.load("pl/lessons/stripe-to-chip").then((e) => e.default),
  "./pl/lessons/stuxnet.json": () => Chunks.load("pl/lessons/stuxnet").then((e) => e.default),
  "./pl/lessons/supply-chain.json": () => Chunks.load("pl/lessons/supply-chain").then((e) => e.default),
  "./pl/lessons/tamper-seals.json": () => Chunks.load("pl/lessons/tamper-seals").then((e) => e.default),
  "./pl/lessons/telecom.json": () => Chunks.load("pl/lessons/telecom").then((e) => e.default),
  "./pl/lessons/tls-handshake.json": () => Chunks.load("pl/lessons/tls-handshake").then((e) => e.default),
  "./pl/lessons/vpn-tor.json": () => Chunks.load("pl/lessons/vpn-tor").then((e) => e.default),
  "./pl/lessons/wep.json": () => Chunks.load("pl/lessons/wep").then((e) => e.default),
  "./pl/lessons/what-breaks-the-world.json": () =>
    Chunks.load("pl/lessons/what-breaks-the-world").then((e) => e.default),
  "./pl/lessons/what-runs-on-crypto.json": () => Chunks.load("pl/lessons/what-runs-on-crypto").then((e) => e.default),
  "./pl/lessons/who-is-on-the-wire.json": () => Chunks.load("pl/lessons/who-is-on-the-wire").then((e) => e.default),
  "./pl/lessons/wifi-cracking.json": () => Chunks.load("pl/lessons/wifi-cracking").then((e) => e.default),
  "./pl/lessons/wpa2.json": () => Chunks.load("pl/lessons/wpa2").then((e) => e.default),
  "./pl/lessons/xss.json": () => Chunks.load("pl/lessons/xss").then((e) => e.default),
  "./pl/lessons/zero-days.json": () => Chunks.load("pl/lessons/zero-days").then((e) => e.default),
  "./pt/lessons/ai-agents.json": () => Chunks.load("pt/lessons/ai-agents").then((e) => e.default),
  "./pt/lessons/ai-bug-hunters.json": () => Chunks.load("pt/lessons/ai-bug-hunters").then((e) => e.default),
  "./pt/lessons/ai-vs-encryption.json": () => Chunks.load("pt/lessons/ai-vs-encryption").then((e) => e.default),
  "./pt/lessons/anatomy-of-a-breach.json": () => Chunks.load("pt/lessons/anatomy-of-a-breach").then((e) => e.default),
  "./pt/lessons/bank-heists.json": () => Chunks.load("pt/lessons/bank-heists").then((e) => e.default),
  "./pt/lessons/bgp.json": () => Chunks.load("pt/lessons/bgp").then((e) => e.default),
  "./pt/lessons/bitcoin-keys.json": () => Chunks.load("pt/lessons/bitcoin-keys").then((e) => e.default),
  "./pt/lessons/bitcoin-transaction.json": () => Chunks.load("pt/lessons/bitcoin-transaction").then((e) => e.default),
  "./pt/lessons/bitcoin-vs-quantum.json": () => Chunks.load("pt/lessons/bitcoin-vs-quantum").then((e) => e.default),
  "./pt/lessons/block-modes.json": () => Chunks.load("pt/lessons/block-modes").then((e) => e.default),
  "./pt/lessons/blockchain.json": () => Chunks.load("pt/lessons/blockchain").then((e) => e.default),
  "./pt/lessons/breaking-bitcoin.json": () => Chunks.load("pt/lessons/breaking-bitcoin").then((e) => e.default),
  "./pt/lessons/breaking-rsa-2048.json": () => Chunks.load("pt/lessons/breaking-rsa-2048").then((e) => e.default),
  "./pt/lessons/cables-satellites.json": () => Chunks.load("pt/lessons/cables-satellites").then((e) => e.default),
  "./pt/lessons/caesar-to-enigma.json": () => Chunks.load("pt/lessons/caesar-to-enigma").then((e) => e.default),
  "./pt/lessons/cafe-mitm.json": () => Chunks.load("pt/lessons/cafe-mitm").then((e) => e.default),
  "./pt/lessons/card-payment.json": () => Chunks.load("pt/lessons/card-payment").then((e) => e.default),
  "./pt/lessons/certificates.json": () => Chunks.load("pt/lessons/certificates").then((e) => e.default),
  "./pt/lessons/contactless.json": () => Chunks.load("pt/lessons/contactless").then((e) => e.default),
  "./pt/lessons/crypto-heists.json": () => Chunks.load("pt/lessons/crypto-heists").then((e) => e.default),
  "./pt/lessons/deepfakes.json": () => Chunks.load("pt/lessons/deepfakes").then((e) => e.default),
  "./pt/lessons/dns.json": () => Chunks.load("pt/lessons/dns").then((e) => e.default),
  "./pt/lessons/double-spend.json": () => Chunks.load("pt/lessons/double-spend").then((e) => e.default),
  "./pt/lessons/e2e-encryption.json": () => Chunks.load("pt/lessons/e2e-encryption").then((e) => e.default),
  "./pt/lessons/elliptic-curves.json": () => Chunks.load("pt/lessons/elliptic-curves").then((e) => e.default),
  "./pt/lessons/error-correction.json": () => Chunks.load("pt/lessons/error-correction").then((e) => e.default),
  "./pt/lessons/factoring.json": () => Chunks.load("pt/lessons/factoring").then((e) => e.default),
  "./pt/lessons/grover.json": () => Chunks.load("pt/lessons/grover").then((e) => e.default),
  "./pt/lessons/guarding-models.json": () => Chunks.load("pt/lessons/guarding-models").then((e) => e.default),
  "./pt/lessons/hard-problems.json": () => Chunks.load("pt/lessons/hard-problems").then((e) => e.default),
  "./pt/lessons/harvest-now.json": () => Chunks.load("pt/lessons/harvest-now").then((e) => e.default),
  "./pt/lessons/hashing.json": () => Chunks.load("pt/lessons/hashing").then((e) => e.default),
  "./pt/lessons/how-wifi-works.json": () => Chunks.load("pt/lessons/how-wifi-works").then((e) => e.default),
  "./pt/lessons/http-in-the-clear.json": () => Chunks.load("pt/lessons/http-in-the-clear").then((e) => e.default),
  "./pt/lessons/interference.json": () => Chunks.load("pt/lessons/interference").then((e) => e.default),
  "./pt/lessons/key-exchange.json": () => Chunks.load("pt/lessons/key-exchange").then((e) => e.default),
  "./pt/lessons/keys-brute-force.json": () => Chunks.load("pt/lessons/keys-brute-force").then((e) => e.default),
  "./pt/lessons/lattices.json": () => Chunks.load("pt/lessons/lattices").then((e) => e.default),
  "./pt/lessons/memory-bugs.json": () => Chunks.load("pt/lessons/memory-bugs").then((e) => e.default),
  "./pt/lessons/ml-kem.json": () => Chunks.load("pt/lessons/ml-kem").then((e) => e.default),
  "./pt/lessons/oauth.json": () => Chunks.load("pt/lessons/oauth").then((e) => e.default),
  "./pt/lessons/one-bad-update.json": () => Chunks.load("pt/lessons/one-bad-update").then((e) => e.default),
  "./pt/lessons/online-payments.json": () => Chunks.load("pt/lessons/online-payments").then((e) => e.default),
  "./pt/lessons/passkeys.json": () => Chunks.load("pt/lessons/passkeys").then((e) => e.default),
  "./pt/lessons/password-storage.json": () => Chunks.load("pt/lessons/password-storage").then((e) => e.default),
  "./pt/lessons/phishing-2fa.json": () => Chunks.load("pt/lessons/phishing-2fa").then((e) => e.default),
  "./pt/lessons/poisoned-models.json": () => Chunks.load("pt/lessons/poisoned-models").then((e) => e.default),
  "./pt/lessons/power-grid.json": () => Chunks.load("pt/lessons/power-grid").then((e) => e.default),
  "./pt/lessons/pq-messaging.json": () => Chunks.load("pt/lessons/pq-messaging").then((e) => e.default),
  "./pt/lessons/pq-migration.json": () => Chunks.load("pt/lessons/pq-migration").then((e) => e.default),
  "./pt/lessons/pq-signatures.json": () => Chunks.load("pt/lessons/pq-signatures").then((e) => e.default),
  "./pt/lessons/pq-tls.json": () => Chunks.load("pt/lessons/pq-tls").then((e) => e.default),
  "./pt/lessons/prompt-injection.json": () => Chunks.load("pt/lessons/prompt-injection").then((e) => e.default),
  "./pt/lessons/quantum-headlines.json": () => Chunks.load("pt/lessons/quantum-headlines").then((e) => e.default),
  "./pt/lessons/qubits.json": () => Chunks.load("pt/lessons/qubits").then((e) => e.default),
  "./pt/lessons/randomness.json": () => Chunks.load("pt/lessons/randomness").then((e) => e.default),
  "./pt/lessons/ransomware.json": () => Chunks.load("pt/lessons/ransomware").then((e) => e.default),
  "./pt/lessons/rsa.json": () => Chunks.load("pt/lessons/rsa").then((e) => e.default),
  "./pt/lessons/security-goals.json": () => Chunks.load("pt/lessons/security-goals").then((e) => e.default),
  "./pt/lessons/sessions-cookies.json": () => Chunks.load("pt/lessons/sessions-cookies").then((e) => e.default),
  "./pt/lessons/shor.json": () => Chunks.load("pt/lessons/shor").then((e) => e.default),
  "./pt/lessons/signatures.json": () => Chunks.load("pt/lessons/signatures").then((e) => e.default),
  "./pt/lessons/smart-contracts.json": () => Chunks.load("pt/lessons/smart-contracts").then((e) => e.default),
  "./pt/lessons/sql-injection.json": () => Chunks.load("pt/lessons/sql-injection").then((e) => e.default),
  "./pt/lessons/ssl-stripping.json": () => Chunks.load("pt/lessons/ssl-stripping").then((e) => e.default),
  "./pt/lessons/stripe-to-chip.json": () => Chunks.load("pt/lessons/stripe-to-chip").then((e) => e.default),
  "./pt/lessons/stuxnet.json": () => Chunks.load("pt/lessons/stuxnet").then((e) => e.default),
  "./pt/lessons/supply-chain.json": () => Chunks.load("pt/lessons/supply-chain").then((e) => e.default),
  "./pt/lessons/tamper-seals.json": () => Chunks.load("pt/lessons/tamper-seals").then((e) => e.default),
  "./pt/lessons/telecom.json": () => Chunks.load("pt/lessons/telecom").then((e) => e.default),
  "./pt/lessons/tls-handshake.json": () => Chunks.load("pt/lessons/tls-handshake").then((e) => e.default),
  "./pt/lessons/vpn-tor.json": () => Chunks.load("pt/lessons/vpn-tor").then((e) => e.default),
  "./pt/lessons/wep.json": () => Chunks.load("pt/lessons/wep").then((e) => e.default),
  "./pt/lessons/what-breaks-the-world.json": () =>
    Chunks.load("pt/lessons/what-breaks-the-world").then((e) => e.default),
  "./pt/lessons/what-runs-on-crypto.json": () => Chunks.load("pt/lessons/what-runs-on-crypto").then((e) => e.default),
  "./pt/lessons/who-is-on-the-wire.json": () => Chunks.load("pt/lessons/who-is-on-the-wire").then((e) => e.default),
  "./pt/lessons/wifi-cracking.json": () => Chunks.load("pt/lessons/wifi-cracking").then((e) => e.default),
  "./pt/lessons/wpa2.json": () => Chunks.load("pt/lessons/wpa2").then((e) => e.default),
  "./pt/lessons/xss.json": () => Chunks.load("pt/lessons/xss").then((e) => e.default),
  "./pt/lessons/zero-days.json": () => Chunks.load("pt/lessons/zero-days").then((e) => e.default),
  "./ru/lessons/ai-agents.json": () => Chunks.load("ru/lessons/ai-agents").then((e) => e.default),
  "./ru/lessons/ai-bug-hunters.json": () => Chunks.load("ru/lessons/ai-bug-hunters").then((e) => e.default),
  "./ru/lessons/ai-vs-encryption.json": () => Chunks.load("ru/lessons/ai-vs-encryption").then((e) => e.default),
  "./ru/lessons/anatomy-of-a-breach.json": () => Chunks.load("ru/lessons/anatomy-of-a-breach").then((e) => e.default),
  "./ru/lessons/bank-heists.json": () => Chunks.load("ru/lessons/bank-heists").then((e) => e.default),
  "./ru/lessons/bgp.json": () => Chunks.load("ru/lessons/bgp").then((e) => e.default),
  "./ru/lessons/bitcoin-keys.json": () => Chunks.load("ru/lessons/bitcoin-keys").then((e) => e.default),
  "./ru/lessons/bitcoin-transaction.json": () => Chunks.load("ru/lessons/bitcoin-transaction").then((e) => e.default),
  "./ru/lessons/bitcoin-vs-quantum.json": () => Chunks.load("ru/lessons/bitcoin-vs-quantum").then((e) => e.default),
  "./ru/lessons/block-modes.json": () => Chunks.load("ru/lessons/block-modes").then((e) => e.default),
  "./ru/lessons/blockchain.json": () => Chunks.load("ru/lessons/blockchain").then((e) => e.default),
  "./ru/lessons/breaking-bitcoin.json": () => Chunks.load("ru/lessons/breaking-bitcoin").then((e) => e.default),
  "./ru/lessons/breaking-rsa-2048.json": () => Chunks.load("ru/lessons/breaking-rsa-2048").then((e) => e.default),
  "./ru/lessons/cables-satellites.json": () => Chunks.load("ru/lessons/cables-satellites").then((e) => e.default),
  "./ru/lessons/caesar-to-enigma.json": () => Chunks.load("ru/lessons/caesar-to-enigma").then((e) => e.default),
  "./ru/lessons/cafe-mitm.json": () => Chunks.load("ru/lessons/cafe-mitm").then((e) => e.default),
  "./ru/lessons/card-payment.json": () => Chunks.load("ru/lessons/card-payment").then((e) => e.default),
  "./ru/lessons/certificates.json": () => Chunks.load("ru/lessons/certificates").then((e) => e.default),
  "./ru/lessons/contactless.json": () => Chunks.load("ru/lessons/contactless").then((e) => e.default),
  "./ru/lessons/crypto-heists.json": () => Chunks.load("ru/lessons/crypto-heists").then((e) => e.default),
  "./ru/lessons/deepfakes.json": () => Chunks.load("ru/lessons/deepfakes").then((e) => e.default),
  "./ru/lessons/dns.json": () => Chunks.load("ru/lessons/dns").then((e) => e.default),
  "./ru/lessons/double-spend.json": () => Chunks.load("ru/lessons/double-spend").then((e) => e.default),
  "./ru/lessons/e2e-encryption.json": () => Chunks.load("ru/lessons/e2e-encryption").then((e) => e.default),
  "./ru/lessons/elliptic-curves.json": () => Chunks.load("ru/lessons/elliptic-curves").then((e) => e.default),
  "./ru/lessons/error-correction.json": () => Chunks.load("ru/lessons/error-correction").then((e) => e.default),
  "./ru/lessons/factoring.json": () => Chunks.load("ru/lessons/factoring").then((e) => e.default),
  "./ru/lessons/grover.json": () => Chunks.load("ru/lessons/grover").then((e) => e.default),
  "./ru/lessons/guarding-models.json": () => Chunks.load("ru/lessons/guarding-models").then((e) => e.default),
  "./ru/lessons/hard-problems.json": () => Chunks.load("ru/lessons/hard-problems").then((e) => e.default),
  "./ru/lessons/harvest-now.json": () => Chunks.load("ru/lessons/harvest-now").then((e) => e.default),
  "./ru/lessons/hashing.json": () => Chunks.load("ru/lessons/hashing").then((e) => e.default),
  "./ru/lessons/how-wifi-works.json": () => Chunks.load("ru/lessons/how-wifi-works").then((e) => e.default),
  "./ru/lessons/http-in-the-clear.json": () => Chunks.load("ru/lessons/http-in-the-clear").then((e) => e.default),
  "./ru/lessons/interference.json": () => Chunks.load("ru/lessons/interference").then((e) => e.default),
  "./ru/lessons/key-exchange.json": () => Chunks.load("ru/lessons/key-exchange").then((e) => e.default),
  "./ru/lessons/keys-brute-force.json": () => Chunks.load("ru/lessons/keys-brute-force").then((e) => e.default),
  "./ru/lessons/lattices.json": () => Chunks.load("ru/lessons/lattices").then((e) => e.default),
  "./ru/lessons/memory-bugs.json": () => Chunks.load("ru/lessons/memory-bugs").then((e) => e.default),
  "./ru/lessons/ml-kem.json": () => Chunks.load("ru/lessons/ml-kem").then((e) => e.default),
  "./ru/lessons/oauth.json": () => Chunks.load("ru/lessons/oauth").then((e) => e.default),
  "./ru/lessons/one-bad-update.json": () => Chunks.load("ru/lessons/one-bad-update").then((e) => e.default),
  "./ru/lessons/online-payments.json": () => Chunks.load("ru/lessons/online-payments").then((e) => e.default),
  "./ru/lessons/passkeys.json": () => Chunks.load("ru/lessons/passkeys").then((e) => e.default),
  "./ru/lessons/password-storage.json": () => Chunks.load("ru/lessons/password-storage").then((e) => e.default),
  "./ru/lessons/phishing-2fa.json": () => Chunks.load("ru/lessons/phishing-2fa").then((e) => e.default),
  "./ru/lessons/poisoned-models.json": () => Chunks.load("ru/lessons/poisoned-models").then((e) => e.default),
  "./ru/lessons/power-grid.json": () => Chunks.load("ru/lessons/power-grid").then((e) => e.default),
  "./ru/lessons/pq-messaging.json": () => Chunks.load("ru/lessons/pq-messaging").then((e) => e.default),
  "./ru/lessons/pq-migration.json": () => Chunks.load("ru/lessons/pq-migration").then((e) => e.default),
  "./ru/lessons/pq-signatures.json": () => Chunks.load("ru/lessons/pq-signatures").then((e) => e.default),
  "./ru/lessons/pq-tls.json": () => Chunks.load("ru/lessons/pq-tls").then((e) => e.default),
  "./ru/lessons/prompt-injection.json": () => Chunks.load("ru/lessons/prompt-injection").then((e) => e.default),
  "./ru/lessons/quantum-headlines.json": () => Chunks.load("ru/lessons/quantum-headlines").then((e) => e.default),
  "./ru/lessons/qubits.json": () => Chunks.load("ru/lessons/qubits").then((e) => e.default),
  "./ru/lessons/randomness.json": () => Chunks.load("ru/lessons/randomness").then((e) => e.default),
  "./ru/lessons/ransomware.json": () => Chunks.load("ru/lessons/ransomware").then((e) => e.default),
  "./ru/lessons/rsa.json": () => Chunks.load("ru/lessons/rsa").then((e) => e.default),
  "./ru/lessons/security-goals.json": () => Chunks.load("ru/lessons/security-goals").then((e) => e.default),
  "./ru/lessons/sessions-cookies.json": () => Chunks.load("ru/lessons/sessions-cookies").then((e) => e.default),
  "./ru/lessons/shor.json": () => Chunks.load("ru/lessons/shor").then((e) => e.default),
  "./ru/lessons/signatures.json": () => Chunks.load("ru/lessons/signatures").then((e) => e.default),
  "./ru/lessons/smart-contracts.json": () => Chunks.load("ru/lessons/smart-contracts").then((e) => e.default),
  "./ru/lessons/sql-injection.json": () => Chunks.load("ru/lessons/sql-injection").then((e) => e.default),
  "./ru/lessons/ssl-stripping.json": () => Chunks.load("ru/lessons/ssl-stripping").then((e) => e.default),
  "./ru/lessons/stripe-to-chip.json": () => Chunks.load("ru/lessons/stripe-to-chip").then((e) => e.default),
  "./ru/lessons/stuxnet.json": () => Chunks.load("ru/lessons/stuxnet").then((e) => e.default),
  "./ru/lessons/supply-chain.json": () => Chunks.load("ru/lessons/supply-chain").then((e) => e.default),
  "./ru/lessons/tamper-seals.json": () => Chunks.load("ru/lessons/tamper-seals").then((e) => e.default),
  "./ru/lessons/telecom.json": () => Chunks.load("ru/lessons/telecom").then((e) => e.default),
  "./ru/lessons/tls-handshake.json": () => Chunks.load("ru/lessons/tls-handshake").then((e) => e.default),
  "./ru/lessons/vpn-tor.json": () => Chunks.load("ru/lessons/vpn-tor").then((e) => e.default),
  "./ru/lessons/wep.json": () => Chunks.load("ru/lessons/wep").then((e) => e.default),
  "./ru/lessons/what-breaks-the-world.json": () =>
    Chunks.load("ru/lessons/what-breaks-the-world").then((e) => e.default),
  "./ru/lessons/what-runs-on-crypto.json": () => Chunks.load("ru/lessons/what-runs-on-crypto").then((e) => e.default),
  "./ru/lessons/who-is-on-the-wire.json": () => Chunks.load("ru/lessons/who-is-on-the-wire").then((e) => e.default),
  "./ru/lessons/wifi-cracking.json": () => Chunks.load("ru/lessons/wifi-cracking").then((e) => e.default),
  "./ru/lessons/wpa2.json": () => Chunks.load("ru/lessons/wpa2").then((e) => e.default),
  "./ru/lessons/xss.json": () => Chunks.load("ru/lessons/xss").then((e) => e.default),
  "./ru/lessons/zero-days.json": () => Chunks.load("ru/lessons/zero-days").then((e) => e.default),
  "./tr/lessons/ai-agents.json": () => Chunks.load("tr/lessons/ai-agents").then((e) => e.default),
  "./tr/lessons/ai-bug-hunters.json": () => Chunks.load("tr/lessons/ai-bug-hunters").then((e) => e.default),
  "./tr/lessons/ai-vs-encryption.json": () => Chunks.load("tr/lessons/ai-vs-encryption").then((e) => e.default),
  "./tr/lessons/anatomy-of-a-breach.json": () => Chunks.load("tr/lessons/anatomy-of-a-breach").then((e) => e.default),
  "./tr/lessons/bank-heists.json": () => Chunks.load("tr/lessons/bank-heists").then((e) => e.default),
  "./tr/lessons/bgp.json": () => Chunks.load("tr/lessons/bgp").then((e) => e.default),
  "./tr/lessons/bitcoin-keys.json": () => Chunks.load("tr/lessons/bitcoin-keys").then((e) => e.default),
  "./tr/lessons/bitcoin-transaction.json": () => Chunks.load("tr/lessons/bitcoin-transaction").then((e) => e.default),
  "./tr/lessons/bitcoin-vs-quantum.json": () => Chunks.load("tr/lessons/bitcoin-vs-quantum").then((e) => e.default),
  "./tr/lessons/block-modes.json": () => Chunks.load("tr/lessons/block-modes").then((e) => e.default),
  "./tr/lessons/blockchain.json": () => Chunks.load("tr/lessons/blockchain").then((e) => e.default),
  "./tr/lessons/breaking-bitcoin.json": () => Chunks.load("tr/lessons/breaking-bitcoin").then((e) => e.default),
  "./tr/lessons/breaking-rsa-2048.json": () => Chunks.load("tr/lessons/breaking-rsa-2048").then((e) => e.default),
  "./tr/lessons/cables-satellites.json": () => Chunks.load("tr/lessons/cables-satellites").then((e) => e.default),
  "./tr/lessons/caesar-to-enigma.json": () => Chunks.load("tr/lessons/caesar-to-enigma").then((e) => e.default),
  "./tr/lessons/cafe-mitm.json": () => Chunks.load("tr/lessons/cafe-mitm").then((e) => e.default),
  "./tr/lessons/card-payment.json": () => Chunks.load("tr/lessons/card-payment").then((e) => e.default),
  "./tr/lessons/certificates.json": () => Chunks.load("tr/lessons/certificates").then((e) => e.default),
  "./tr/lessons/contactless.json": () => Chunks.load("tr/lessons/contactless").then((e) => e.default),
  "./tr/lessons/crypto-heists.json": () => Chunks.load("tr/lessons/crypto-heists").then((e) => e.default),
  "./tr/lessons/deepfakes.json": () => Chunks.load("tr/lessons/deepfakes").then((e) => e.default),
  "./tr/lessons/dns.json": () => Chunks.load("tr/lessons/dns").then((e) => e.default),
  "./tr/lessons/double-spend.json": () => Chunks.load("tr/lessons/double-spend").then((e) => e.default),
  "./tr/lessons/e2e-encryption.json": () => Chunks.load("tr/lessons/e2e-encryption").then((e) => e.default),
  "./tr/lessons/elliptic-curves.json": () => Chunks.load("tr/lessons/elliptic-curves").then((e) => e.default),
  "./tr/lessons/error-correction.json": () => Chunks.load("tr/lessons/error-correction").then((e) => e.default),
  "./tr/lessons/factoring.json": () => Chunks.load("tr/lessons/factoring").then((e) => e.default),
  "./tr/lessons/grover.json": () => Chunks.load("tr/lessons/grover").then((e) => e.default),
  "./tr/lessons/guarding-models.json": () => Chunks.load("tr/lessons/guarding-models").then((e) => e.default),
  "./tr/lessons/hard-problems.json": () => Chunks.load("tr/lessons/hard-problems").then((e) => e.default),
  "./tr/lessons/harvest-now.json": () => Chunks.load("tr/lessons/harvest-now").then((e) => e.default),
  "./tr/lessons/hashing.json": () => Chunks.load("tr/lessons/hashing").then((e) => e.default),
  "./tr/lessons/how-wifi-works.json": () => Chunks.load("tr/lessons/how-wifi-works").then((e) => e.default),
  "./tr/lessons/http-in-the-clear.json": () => Chunks.load("tr/lessons/http-in-the-clear").then((e) => e.default),
  "./tr/lessons/interference.json": () => Chunks.load("tr/lessons/interference").then((e) => e.default),
  "./tr/lessons/key-exchange.json": () => Chunks.load("tr/lessons/key-exchange").then((e) => e.default),
  "./tr/lessons/keys-brute-force.json": () => Chunks.load("tr/lessons/keys-brute-force").then((e) => e.default),
  "./tr/lessons/lattices.json": () => Chunks.load("tr/lessons/lattices").then((e) => e.default),
  "./tr/lessons/memory-bugs.json": () => Chunks.load("tr/lessons/memory-bugs").then((e) => e.default),
  "./tr/lessons/ml-kem.json": () => Chunks.load("tr/lessons/ml-kem").then((e) => e.default),
  "./tr/lessons/oauth.json": () => Chunks.load("tr/lessons/oauth").then((e) => e.default),
  "./tr/lessons/one-bad-update.json": () => Chunks.load("tr/lessons/one-bad-update").then((e) => e.default),
  "./tr/lessons/online-payments.json": () => Chunks.load("tr/lessons/online-payments").then((e) => e.default),
  "./tr/lessons/passkeys.json": () => Chunks.load("tr/lessons/passkeys").then((e) => e.default),
  "./tr/lessons/password-storage.json": () => Chunks.load("tr/lessons/password-storage").then((e) => e.default),
  "./tr/lessons/phishing-2fa.json": () => Chunks.load("tr/lessons/phishing-2fa").then((e) => e.default),
  "./tr/lessons/poisoned-models.json": () => Chunks.load("tr/lessons/poisoned-models").then((e) => e.default),
  "./tr/lessons/power-grid.json": () => Chunks.load("tr/lessons/power-grid").then((e) => e.default),
  "./tr/lessons/pq-messaging.json": () => Chunks.load("tr/lessons/pq-messaging").then((e) => e.default),
  "./tr/lessons/pq-migration.json": () => Chunks.load("tr/lessons/pq-migration").then((e) => e.default),
  "./tr/lessons/pq-signatures.json": () => Chunks.load("tr/lessons/pq-signatures").then((e) => e.default),
  "./tr/lessons/pq-tls.json": () => Chunks.load("tr/lessons/pq-tls").then((e) => e.default),
  "./tr/lessons/prompt-injection.json": () => Chunks.load("tr/lessons/prompt-injection").then((e) => e.default),
  "./tr/lessons/quantum-headlines.json": () => Chunks.load("tr/lessons/quantum-headlines").then((e) => e.default),
  "./tr/lessons/qubits.json": () => Chunks.load("tr/lessons/qubits").then((e) => e.default),
  "./tr/lessons/randomness.json": () => Chunks.load("tr/lessons/randomness").then((e) => e.default),
  "./tr/lessons/ransomware.json": () => Chunks.load("tr/lessons/ransomware").then((e) => e.default),
  "./tr/lessons/rsa.json": () => Chunks.load("tr/lessons/rsa").then((e) => e.default),
  "./tr/lessons/security-goals.json": () => Chunks.load("tr/lessons/security-goals").then((e) => e.default),
  "./tr/lessons/sessions-cookies.json": () => Chunks.load("tr/lessons/sessions-cookies").then((e) => e.default),
  "./tr/lessons/shor.json": () => Chunks.load("tr/lessons/shor").then((e) => e.default),
  "./tr/lessons/signatures.json": () => Chunks.load("tr/lessons/signatures").then((e) => e.default),
  "./tr/lessons/smart-contracts.json": () => Chunks.load("tr/lessons/smart-contracts").then((e) => e.default),
  "./tr/lessons/sql-injection.json": () => Chunks.load("tr/lessons/sql-injection").then((e) => e.default),
  "./tr/lessons/ssl-stripping.json": () => Chunks.load("tr/lessons/ssl-stripping").then((e) => e.default),
  "./tr/lessons/stripe-to-chip.json": () => Chunks.load("tr/lessons/stripe-to-chip").then((e) => e.default),
  "./tr/lessons/stuxnet.json": () => Chunks.load("tr/lessons/stuxnet").then((e) => e.default),
  "./tr/lessons/supply-chain.json": () => Chunks.load("tr/lessons/supply-chain").then((e) => e.default),
  "./tr/lessons/tamper-seals.json": () => Chunks.load("tr/lessons/tamper-seals").then((e) => e.default),
  "./tr/lessons/telecom.json": () => Chunks.load("tr/lessons/telecom").then((e) => e.default),
  "./tr/lessons/tls-handshake.json": () => Chunks.load("tr/lessons/tls-handshake").then((e) => e.default),
  "./tr/lessons/vpn-tor.json": () => Chunks.load("tr/lessons/vpn-tor").then((e) => e.default),
  "./tr/lessons/wep.json": () => Chunks.load("tr/lessons/wep").then((e) => e.default),
  "./tr/lessons/what-breaks-the-world.json": () =>
    Chunks.load("tr/lessons/what-breaks-the-world").then((e) => e.default),
  "./tr/lessons/what-runs-on-crypto.json": () => Chunks.load("tr/lessons/what-runs-on-crypto").then((e) => e.default),
  "./tr/lessons/who-is-on-the-wire.json": () => Chunks.load("tr/lessons/who-is-on-the-wire").then((e) => e.default),
  "./tr/lessons/wifi-cracking.json": () => Chunks.load("tr/lessons/wifi-cracking").then((e) => e.default),
  "./tr/lessons/wpa2.json": () => Chunks.load("tr/lessons/wpa2").then((e) => e.default),
  "./tr/lessons/xss.json": () => Chunks.load("tr/lessons/xss").then((e) => e.default),
  "./tr/lessons/zero-days.json": () => Chunks.load("tr/lessons/zero-days").then((e) => e.default),
  "./uk/lessons/ai-agents.json": () => Chunks.load("uk/lessons/ai-agents").then((e) => e.default),
  "./uk/lessons/ai-bug-hunters.json": () => Chunks.load("uk/lessons/ai-bug-hunters").then((e) => e.default),
  "./uk/lessons/ai-vs-encryption.json": () => Chunks.load("uk/lessons/ai-vs-encryption").then((e) => e.default),
  "./uk/lessons/anatomy-of-a-breach.json": () => Chunks.load("uk/lessons/anatomy-of-a-breach").then((e) => e.default),
  "./uk/lessons/bank-heists.json": () => Chunks.load("uk/lessons/bank-heists").then((e) => e.default),
  "./uk/lessons/bgp.json": () => Chunks.load("uk/lessons/bgp").then((e) => e.default),
  "./uk/lessons/bitcoin-keys.json": () => Chunks.load("uk/lessons/bitcoin-keys").then((e) => e.default),
  "./uk/lessons/bitcoin-transaction.json": () => Chunks.load("uk/lessons/bitcoin-transaction").then((e) => e.default),
  "./uk/lessons/bitcoin-vs-quantum.json": () => Chunks.load("uk/lessons/bitcoin-vs-quantum").then((e) => e.default),
  "./uk/lessons/block-modes.json": () => Chunks.load("uk/lessons/block-modes").then((e) => e.default),
  "./uk/lessons/blockchain.json": () => Chunks.load("uk/lessons/blockchain").then((e) => e.default),
  "./uk/lessons/breaking-bitcoin.json": () => Chunks.load("uk/lessons/breaking-bitcoin").then((e) => e.default),
  "./uk/lessons/breaking-rsa-2048.json": () => Chunks.load("uk/lessons/breaking-rsa-2048").then((e) => e.default),
  "./uk/lessons/cables-satellites.json": () => Chunks.load("uk/lessons/cables-satellites").then((e) => e.default),
  "./uk/lessons/caesar-to-enigma.json": () => Chunks.load("uk/lessons/caesar-to-enigma").then((e) => e.default),
  "./uk/lessons/cafe-mitm.json": () => Chunks.load("uk/lessons/cafe-mitm").then((e) => e.default),
  "./uk/lessons/card-payment.json": () => Chunks.load("uk/lessons/card-payment").then((e) => e.default),
  "./uk/lessons/certificates.json": () => Chunks.load("uk/lessons/certificates").then((e) => e.default),
  "./uk/lessons/contactless.json": () => Chunks.load("uk/lessons/contactless").then((e) => e.default),
  "./uk/lessons/crypto-heists.json": () => Chunks.load("uk/lessons/crypto-heists").then((e) => e.default),
  "./uk/lessons/deepfakes.json": () => Chunks.load("uk/lessons/deepfakes").then((e) => e.default),
  "./uk/lessons/dns.json": () => Chunks.load("uk/lessons/dns").then((e) => e.default),
  "./uk/lessons/double-spend.json": () => Chunks.load("uk/lessons/double-spend").then((e) => e.default),
  "./uk/lessons/e2e-encryption.json": () => Chunks.load("uk/lessons/e2e-encryption").then((e) => e.default),
  "./uk/lessons/elliptic-curves.json": () => Chunks.load("uk/lessons/elliptic-curves").then((e) => e.default),
  "./uk/lessons/error-correction.json": () => Chunks.load("uk/lessons/error-correction").then((e) => e.default),
  "./uk/lessons/factoring.json": () => Chunks.load("uk/lessons/factoring").then((e) => e.default),
  "./uk/lessons/grover.json": () => Chunks.load("uk/lessons/grover").then((e) => e.default),
  "./uk/lessons/guarding-models.json": () => Chunks.load("uk/lessons/guarding-models").then((e) => e.default),
  "./uk/lessons/hard-problems.json": () => Chunks.load("uk/lessons/hard-problems").then((e) => e.default),
  "./uk/lessons/harvest-now.json": () => Chunks.load("uk/lessons/harvest-now").then((e) => e.default),
  "./uk/lessons/hashing.json": () => Chunks.load("uk/lessons/hashing").then((e) => e.default),
  "./uk/lessons/how-wifi-works.json": () => Chunks.load("uk/lessons/how-wifi-works").then((e) => e.default),
  "./uk/lessons/http-in-the-clear.json": () => Chunks.load("uk/lessons/http-in-the-clear").then((e) => e.default),
  "./uk/lessons/interference.json": () => Chunks.load("uk/lessons/interference").then((e) => e.default),
  "./uk/lessons/key-exchange.json": () => Chunks.load("uk/lessons/key-exchange").then((e) => e.default),
  "./uk/lessons/keys-brute-force.json": () => Chunks.load("uk/lessons/keys-brute-force").then((e) => e.default),
  "./uk/lessons/lattices.json": () => Chunks.load("uk/lessons/lattices").then((e) => e.default),
  "./uk/lessons/memory-bugs.json": () => Chunks.load("uk/lessons/memory-bugs").then((e) => e.default),
  "./uk/lessons/ml-kem.json": () => Chunks.load("uk/lessons/ml-kem").then((e) => e.default),
  "./uk/lessons/oauth.json": () => Chunks.load("uk/lessons/oauth").then((e) => e.default),
  "./uk/lessons/one-bad-update.json": () => Chunks.load("uk/lessons/one-bad-update").then((e) => e.default),
  "./uk/lessons/online-payments.json": () => Chunks.load("uk/lessons/online-payments").then((e) => e.default),
  "./uk/lessons/passkeys.json": () => Chunks.load("uk/lessons/passkeys").then((e) => e.default),
  "./uk/lessons/password-storage.json": () => Chunks.load("uk/lessons/password-storage").then((e) => e.default),
  "./uk/lessons/phishing-2fa.json": () => Chunks.load("uk/lessons/phishing-2fa").then((e) => e.default),
  "./uk/lessons/poisoned-models.json": () => Chunks.load("uk/lessons/poisoned-models").then((e) => e.default),
  "./uk/lessons/power-grid.json": () => Chunks.load("uk/lessons/power-grid").then((e) => e.default),
  "./uk/lessons/pq-messaging.json": () => Chunks.load("uk/lessons/pq-messaging").then((e) => e.default),
  "./uk/lessons/pq-migration.json": () => Chunks.load("uk/lessons/pq-migration").then((e) => e.default),
  "./uk/lessons/pq-signatures.json": () => Chunks.load("uk/lessons/pq-signatures").then((e) => e.default),
  "./uk/lessons/pq-tls.json": () => Chunks.load("uk/lessons/pq-tls").then((e) => e.default),
  "./uk/lessons/prompt-injection.json": () => Chunks.load("uk/lessons/prompt-injection").then((e) => e.default),
  "./uk/lessons/quantum-headlines.json": () => Chunks.load("uk/lessons/quantum-headlines").then((e) => e.default),
  "./uk/lessons/qubits.json": () => Chunks.load("uk/lessons/qubits").then((e) => e.default),
  "./uk/lessons/randomness.json": () => Chunks.load("uk/lessons/randomness").then((e) => e.default),
  "./uk/lessons/ransomware.json": () => Chunks.load("uk/lessons/ransomware").then((e) => e.default),
  "./uk/lessons/rsa.json": () => Chunks.load("uk/lessons/rsa").then((e) => e.default),
  "./uk/lessons/security-goals.json": () => Chunks.load("uk/lessons/security-goals").then((e) => e.default),
  "./uk/lessons/sessions-cookies.json": () => Chunks.load("uk/lessons/sessions-cookies").then((e) => e.default),
  "./uk/lessons/shor.json": () => Chunks.load("uk/lessons/shor").then((e) => e.default),
  "./uk/lessons/signatures.json": () => Chunks.load("uk/lessons/signatures").then((e) => e.default),
  "./uk/lessons/smart-contracts.json": () => Chunks.load("uk/lessons/smart-contracts").then((e) => e.default),
  "./uk/lessons/sql-injection.json": () => Chunks.load("uk/lessons/sql-injection").then((e) => e.default),
  "./uk/lessons/ssl-stripping.json": () => Chunks.load("uk/lessons/ssl-stripping").then((e) => e.default),
  "./uk/lessons/stripe-to-chip.json": () => Chunks.load("uk/lessons/stripe-to-chip").then((e) => e.default),
  "./uk/lessons/stuxnet.json": () => Chunks.load("uk/lessons/stuxnet").then((e) => e.default),
  "./uk/lessons/supply-chain.json": () => Chunks.load("uk/lessons/supply-chain").then((e) => e.default),
  "./uk/lessons/tamper-seals.json": () => Chunks.load("uk/lessons/tamper-seals").then((e) => e.default),
  "./uk/lessons/telecom.json": () => Chunks.load("uk/lessons/telecom").then((e) => e.default),
  "./uk/lessons/tls-handshake.json": () => Chunks.load("uk/lessons/tls-handshake").then((e) => e.default),
  "./uk/lessons/vpn-tor.json": () => Chunks.load("uk/lessons/vpn-tor").then((e) => e.default),
  "./uk/lessons/wep.json": () => Chunks.load("uk/lessons/wep").then((e) => e.default),
  "./uk/lessons/what-breaks-the-world.json": () =>
    Chunks.load("uk/lessons/what-breaks-the-world").then((e) => e.default),
  "./uk/lessons/what-runs-on-crypto.json": () => Chunks.load("uk/lessons/what-runs-on-crypto").then((e) => e.default),
  "./uk/lessons/who-is-on-the-wire.json": () => Chunks.load("uk/lessons/who-is-on-the-wire").then((e) => e.default),
  "./uk/lessons/wifi-cracking.json": () => Chunks.load("uk/lessons/wifi-cracking").then((e) => e.default),
  "./uk/lessons/wpa2.json": () => Chunks.load("uk/lessons/wpa2").then((e) => e.default),
  "./uk/lessons/xss.json": () => Chunks.load("uk/lessons/xss").then((e) => e.default),
  "./uk/lessons/zero-days.json": () => Chunks.load("uk/lessons/zero-days").then((e) => e.default),
  "./vi/lessons/ai-agents.json": () => Chunks.load("vi/lessons/ai-agents").then((e) => e.default),
  "./vi/lessons/ai-bug-hunters.json": () => Chunks.load("vi/lessons/ai-bug-hunters").then((e) => e.default),
  "./vi/lessons/ai-vs-encryption.json": () => Chunks.load("vi/lessons/ai-vs-encryption").then((e) => e.default),
  "./vi/lessons/anatomy-of-a-breach.json": () => Chunks.load("vi/lessons/anatomy-of-a-breach").then((e) => e.default),
  "./vi/lessons/bank-heists.json": () => Chunks.load("vi/lessons/bank-heists").then((e) => e.default),
  "./vi/lessons/bgp.json": () => Chunks.load("vi/lessons/bgp").then((e) => e.default),
  "./vi/lessons/bitcoin-keys.json": () => Chunks.load("vi/lessons/bitcoin-keys").then((e) => e.default),
  "./vi/lessons/bitcoin-transaction.json": () => Chunks.load("vi/lessons/bitcoin-transaction").then((e) => e.default),
  "./vi/lessons/bitcoin-vs-quantum.json": () => Chunks.load("vi/lessons/bitcoin-vs-quantum").then((e) => e.default),
  "./vi/lessons/block-modes.json": () => Chunks.load("vi/lessons/block-modes").then((e) => e.default),
  "./vi/lessons/blockchain.json": () => Chunks.load("vi/lessons/blockchain").then((e) => e.default),
  "./vi/lessons/breaking-bitcoin.json": () => Chunks.load("vi/lessons/breaking-bitcoin").then((e) => e.default),
  "./vi/lessons/breaking-rsa-2048.json": () => Chunks.load("vi/lessons/breaking-rsa-2048").then((e) => e.default),
  "./vi/lessons/cables-satellites.json": () => Chunks.load("vi/lessons/cables-satellites").then((e) => e.default),
  "./vi/lessons/caesar-to-enigma.json": () => Chunks.load("vi/lessons/caesar-to-enigma").then((e) => e.default),
  "./vi/lessons/cafe-mitm.json": () => Chunks.load("vi/lessons/cafe-mitm").then((e) => e.default),
  "./vi/lessons/card-payment.json": () => Chunks.load("vi/lessons/card-payment").then((e) => e.default),
  "./vi/lessons/certificates.json": () => Chunks.load("vi/lessons/certificates").then((e) => e.default),
  "./vi/lessons/contactless.json": () => Chunks.load("vi/lessons/contactless").then((e) => e.default),
  "./vi/lessons/crypto-heists.json": () => Chunks.load("vi/lessons/crypto-heists").then((e) => e.default),
  "./vi/lessons/deepfakes.json": () => Chunks.load("vi/lessons/deepfakes").then((e) => e.default),
  "./vi/lessons/dns.json": () => Chunks.load("vi/lessons/dns").then((e) => e.default),
  "./vi/lessons/double-spend.json": () => Chunks.load("vi/lessons/double-spend").then((e) => e.default),
  "./vi/lessons/e2e-encryption.json": () => Chunks.load("vi/lessons/e2e-encryption").then((e) => e.default),
  "./vi/lessons/elliptic-curves.json": () => Chunks.load("vi/lessons/elliptic-curves").then((e) => e.default),
  "./vi/lessons/error-correction.json": () => Chunks.load("vi/lessons/error-correction").then((e) => e.default),
  "./vi/lessons/factoring.json": () => Chunks.load("vi/lessons/factoring").then((e) => e.default),
  "./vi/lessons/grover.json": () => Chunks.load("vi/lessons/grover").then((e) => e.default),
  "./vi/lessons/guarding-models.json": () => Chunks.load("vi/lessons/guarding-models").then((e) => e.default),
  "./vi/lessons/hard-problems.json": () => Chunks.load("vi/lessons/hard-problems").then((e) => e.default),
  "./vi/lessons/harvest-now.json": () => Chunks.load("vi/lessons/harvest-now").then((e) => e.default),
  "./vi/lessons/hashing.json": () => Chunks.load("vi/lessons/hashing").then((e) => e.default),
  "./vi/lessons/how-wifi-works.json": () => Chunks.load("vi/lessons/how-wifi-works").then((e) => e.default),
  "./vi/lessons/http-in-the-clear.json": () => Chunks.load("vi/lessons/http-in-the-clear").then((e) => e.default),
  "./vi/lessons/interference.json": () => Chunks.load("vi/lessons/interference").then((e) => e.default),
  "./vi/lessons/key-exchange.json": () => Chunks.load("vi/lessons/key-exchange").then((e) => e.default),
  "./vi/lessons/keys-brute-force.json": () => Chunks.load("vi/lessons/keys-brute-force").then((e) => e.default),
  "./vi/lessons/lattices.json": () => Chunks.load("vi/lessons/lattices").then((e) => e.default),
  "./vi/lessons/memory-bugs.json": () => Chunks.load("vi/lessons/memory-bugs").then((e) => e.default),
  "./vi/lessons/ml-kem.json": () => Chunks.load("vi/lessons/ml-kem").then((e) => e.default),
  "./vi/lessons/oauth.json": () => Chunks.load("vi/lessons/oauth").then((e) => e.default),
  "./vi/lessons/one-bad-update.json": () => Chunks.load("vi/lessons/one-bad-update").then((e) => e.default),
  "./vi/lessons/online-payments.json": () => Chunks.load("vi/lessons/online-payments").then((e) => e.default),
  "./vi/lessons/passkeys.json": () => Chunks.load("vi/lessons/passkeys").then((e) => e.default),
  "./vi/lessons/password-storage.json": () => Chunks.load("vi/lessons/password-storage").then((e) => e.default),
  "./vi/lessons/phishing-2fa.json": () => Chunks.load("vi/lessons/phishing-2fa").then((e) => e.default),
  "./vi/lessons/poisoned-models.json": () => Chunks.load("vi/lessons/poisoned-models").then((e) => e.default),
  "./vi/lessons/power-grid.json": () => Chunks.load("vi/lessons/power-grid").then((e) => e.default),
  "./vi/lessons/pq-messaging.json": () => Chunks.load("vi/lessons/pq-messaging").then((e) => e.default),
  "./vi/lessons/pq-migration.json": () => Chunks.load("vi/lessons/pq-migration").then((e) => e.default),
  "./vi/lessons/pq-signatures.json": () => Chunks.load("vi/lessons/pq-signatures").then((e) => e.default),
  "./vi/lessons/pq-tls.json": () => Chunks.load("vi/lessons/pq-tls").then((e) => e.default),
  "./vi/lessons/prompt-injection.json": () => Chunks.load("vi/lessons/prompt-injection").then((e) => e.default),
  "./vi/lessons/quantum-headlines.json": () => Chunks.load("vi/lessons/quantum-headlines").then((e) => e.default),
  "./vi/lessons/qubits.json": () => Chunks.load("vi/lessons/qubits").then((e) => e.default),
  "./vi/lessons/randomness.json": () => Chunks.load("vi/lessons/randomness").then((e) => e.default),
  "./vi/lessons/ransomware.json": () => Chunks.load("vi/lessons/ransomware").then((e) => e.default),
  "./vi/lessons/rsa.json": () => Chunks.load("vi/lessons/rsa").then((e) => e.default),
  "./vi/lessons/security-goals.json": () => Chunks.load("vi/lessons/security-goals").then((e) => e.default),
  "./vi/lessons/sessions-cookies.json": () => Chunks.load("vi/lessons/sessions-cookies").then((e) => e.default),
  "./vi/lessons/shor.json": () => Chunks.load("vi/lessons/shor").then((e) => e.default),
  "./vi/lessons/signatures.json": () => Chunks.load("vi/lessons/signatures").then((e) => e.default),
  "./vi/lessons/smart-contracts.json": () => Chunks.load("vi/lessons/smart-contracts").then((e) => e.default),
  "./vi/lessons/sql-injection.json": () => Chunks.load("vi/lessons/sql-injection").then((e) => e.default),
  "./vi/lessons/ssl-stripping.json": () => Chunks.load("vi/lessons/ssl-stripping").then((e) => e.default),
  "./vi/lessons/stripe-to-chip.json": () => Chunks.load("vi/lessons/stripe-to-chip").then((e) => e.default),
  "./vi/lessons/stuxnet.json": () => Chunks.load("vi/lessons/stuxnet").then((e) => e.default),
  "./vi/lessons/supply-chain.json": () => Chunks.load("vi/lessons/supply-chain").then((e) => e.default),
  "./vi/lessons/tamper-seals.json": () => Chunks.load("vi/lessons/tamper-seals").then((e) => e.default),
  "./vi/lessons/telecom.json": () => Chunks.load("vi/lessons/telecom").then((e) => e.default),
  "./vi/lessons/tls-handshake.json": () => Chunks.load("vi/lessons/tls-handshake").then((e) => e.default),
  "./vi/lessons/vpn-tor.json": () => Chunks.load("vi/lessons/vpn-tor").then((e) => e.default),
  "./vi/lessons/wep.json": () => Chunks.load("vi/lessons/wep").then((e) => e.default),
  "./vi/lessons/what-breaks-the-world.json": () =>
    Chunks.load("vi/lessons/what-breaks-the-world").then((e) => e.default),
  "./vi/lessons/what-runs-on-crypto.json": () => Chunks.load("vi/lessons/what-runs-on-crypto").then((e) => e.default),
  "./vi/lessons/who-is-on-the-wire.json": () => Chunks.load("vi/lessons/who-is-on-the-wire").then((e) => e.default),
  "./vi/lessons/wifi-cracking.json": () => Chunks.load("vi/lessons/wifi-cracking").then((e) => e.default),
  "./vi/lessons/wpa2.json": () => Chunks.load("vi/lessons/wpa2").then((e) => e.default),
  "./vi/lessons/xss.json": () => Chunks.load("vi/lessons/xss").then((e) => e.default),
  "./vi/lessons/zero-days.json": () => Chunks.load("vi/lessons/zero-days").then((e) => e.default),
  "./zh-Hans/lessons/ai-agents.json": () => Chunks.load("zh-Hans/lessons/ai-agents").then((e) => e.default),
  "./zh-Hans/lessons/ai-bug-hunters.json": () => Chunks.load("zh-Hans/lessons/ai-bug-hunters").then((e) => e.default),
  "./zh-Hans/lessons/ai-vs-encryption.json": () =>
    Chunks.load("zh-Hans/lessons/ai-vs-encryption").then((e) => e.default),
  "./zh-Hans/lessons/anatomy-of-a-breach.json": () =>
    Chunks.load("zh-Hans/lessons/anatomy-of-a-breach").then((e) => e.default),
  "./zh-Hans/lessons/bank-heists.json": () => Chunks.load("zh-Hans/lessons/bank-heists").then((e) => e.default),
  "./zh-Hans/lessons/bgp.json": () => Chunks.load("zh-Hans/lessons/bgp").then((e) => e.default),
  "./zh-Hans/lessons/bitcoin-keys.json": () => Chunks.load("zh-Hans/lessons/bitcoin-keys").then((e) => e.default),
  "./zh-Hans/lessons/bitcoin-transaction.json": () =>
    Chunks.load("zh-Hans/lessons/bitcoin-transaction").then((e) => e.default),
  "./zh-Hans/lessons/bitcoin-vs-quantum.json": () =>
    Chunks.load("zh-Hans/lessons/bitcoin-vs-quantum").then((e) => e.default),
  "./zh-Hans/lessons/block-modes.json": () => Chunks.load("zh-Hans/lessons/block-modes").then((e) => e.default),
  "./zh-Hans/lessons/blockchain.json": () => Chunks.load("zh-Hans/lessons/blockchain").then((e) => e.default),
  "./zh-Hans/lessons/breaking-bitcoin.json": () =>
    Chunks.load("zh-Hans/lessons/breaking-bitcoin").then((e) => e.default),
  "./zh-Hans/lessons/breaking-rsa-2048.json": () =>
    Chunks.load("zh-Hans/lessons/breaking-rsa-2048").then((e) => e.default),
  "./zh-Hans/lessons/cables-satellites.json": () =>
    Chunks.load("zh-Hans/lessons/cables-satellites").then((e) => e.default),
  "./zh-Hans/lessons/caesar-to-enigma.json": () =>
    Chunks.load("zh-Hans/lessons/caesar-to-enigma").then((e) => e.default),
  "./zh-Hans/lessons/cafe-mitm.json": () => Chunks.load("zh-Hans/lessons/cafe-mitm").then((e) => e.default),
  "./zh-Hans/lessons/card-payment.json": () => Chunks.load("zh-Hans/lessons/card-payment").then((e) => e.default),
  "./zh-Hans/lessons/certificates.json": () => Chunks.load("zh-Hans/lessons/certificates").then((e) => e.default),
  "./zh-Hans/lessons/contactless.json": () => Chunks.load("zh-Hans/lessons/contactless").then((e) => e.default),
  "./zh-Hans/lessons/crypto-heists.json": () => Chunks.load("zh-Hans/lessons/crypto-heists").then((e) => e.default),
  "./zh-Hans/lessons/deepfakes.json": () => Chunks.load("zh-Hans/lessons/deepfakes").then((e) => e.default),
  "./zh-Hans/lessons/dns.json": () => Chunks.load("zh-Hans/lessons/dns").then((e) => e.default),
  "./zh-Hans/lessons/double-spend.json": () => Chunks.load("zh-Hans/lessons/double-spend").then((e) => e.default),
  "./zh-Hans/lessons/e2e-encryption.json": () => Chunks.load("zh-Hans/lessons/e2e-encryption").then((e) => e.default),
  "./zh-Hans/lessons/elliptic-curves.json": () => Chunks.load("zh-Hans/lessons/elliptic-curves").then((e) => e.default),
  "./zh-Hans/lessons/error-correction.json": () =>
    Chunks.load("zh-Hans/lessons/error-correction").then((e) => e.default),
  "./zh-Hans/lessons/factoring.json": () => Chunks.load("zh-Hans/lessons/factoring").then((e) => e.default),
  "./zh-Hans/lessons/grover.json": () => Chunks.load("zh-Hans/lessons/grover").then((e) => e.default),
  "./zh-Hans/lessons/guarding-models.json": () => Chunks.load("zh-Hans/lessons/guarding-models").then((e) => e.default),
  "./zh-Hans/lessons/hard-problems.json": () => Chunks.load("zh-Hans/lessons/hard-problems").then((e) => e.default),
  "./zh-Hans/lessons/harvest-now.json": () => Chunks.load("zh-Hans/lessons/harvest-now").then((e) => e.default),
  "./zh-Hans/lessons/hashing.json": () => Chunks.load("zh-Hans/lessons/hashing").then((e) => e.default),
  "./zh-Hans/lessons/how-wifi-works.json": () => Chunks.load("zh-Hans/lessons/how-wifi-works").then((e) => e.default),
  "./zh-Hans/lessons/http-in-the-clear.json": () =>
    Chunks.load("zh-Hans/lessons/http-in-the-clear").then((e) => e.default),
  "./zh-Hans/lessons/interference.json": () => Chunks.load("zh-Hans/lessons/interference").then((e) => e.default),
  "./zh-Hans/lessons/key-exchange.json": () => Chunks.load("zh-Hans/lessons/key-exchange").then((e) => e.default),
  "./zh-Hans/lessons/keys-brute-force.json": () =>
    Chunks.load("zh-Hans/lessons/keys-brute-force").then((e) => e.default),
  "./zh-Hans/lessons/lattices.json": () => Chunks.load("zh-Hans/lessons/lattices").then((e) => e.default),
  "./zh-Hans/lessons/memory-bugs.json": () => Chunks.load("zh-Hans/lessons/memory-bugs").then((e) => e.default),
  "./zh-Hans/lessons/ml-kem.json": () => Chunks.load("zh-Hans/lessons/ml-kem").then((e) => e.default),
  "./zh-Hans/lessons/oauth.json": () => Chunks.load("zh-Hans/lessons/oauth").then((e) => e.default),
  "./zh-Hans/lessons/one-bad-update.json": () => Chunks.load("zh-Hans/lessons/one-bad-update").then((e) => e.default),
  "./zh-Hans/lessons/online-payments.json": () => Chunks.load("zh-Hans/lessons/online-payments").then((e) => e.default),
  "./zh-Hans/lessons/passkeys.json": () => Chunks.load("zh-Hans/lessons/passkeys").then((e) => e.default),
  "./zh-Hans/lessons/password-storage.json": () =>
    Chunks.load("zh-Hans/lessons/password-storage").then((e) => e.default),
  "./zh-Hans/lessons/phishing-2fa.json": () => Chunks.load("zh-Hans/lessons/phishing-2fa").then((e) => e.default),
  "./zh-Hans/lessons/poisoned-models.json": () => Chunks.load("zh-Hans/lessons/poisoned-models").then((e) => e.default),
  "./zh-Hans/lessons/power-grid.json": () => Chunks.load("zh-Hans/lessons/power-grid").then((e) => e.default),
  "./zh-Hans/lessons/pq-messaging.json": () => Chunks.load("zh-Hans/lessons/pq-messaging").then((e) => e.default),
  "./zh-Hans/lessons/pq-migration.json": () => Chunks.load("zh-Hans/lessons/pq-migration").then((e) => e.default),
  "./zh-Hans/lessons/pq-signatures.json": () => Chunks.load("zh-Hans/lessons/pq-signatures").then((e) => e.default),
  "./zh-Hans/lessons/pq-tls.json": () => Chunks.load("zh-Hans/lessons/pq-tls").then((e) => e.default),
  "./zh-Hans/lessons/prompt-injection.json": () =>
    Chunks.load("zh-Hans/lessons/prompt-injection").then((e) => e.default),
  "./zh-Hans/lessons/quantum-headlines.json": () =>
    Chunks.load("zh-Hans/lessons/quantum-headlines").then((e) => e.default),
  "./zh-Hans/lessons/qubits.json": () => Chunks.load("zh-Hans/lessons/qubits").then((e) => e.default),
  "./zh-Hans/lessons/randomness.json": () => Chunks.load("zh-Hans/lessons/randomness").then((e) => e.default),
  "./zh-Hans/lessons/ransomware.json": () => Chunks.load("zh-Hans/lessons/ransomware").then((e) => e.default),
  "./zh-Hans/lessons/rsa.json": () => Chunks.load("zh-Hans/lessons/rsa").then((e) => e.default),
  "./zh-Hans/lessons/security-goals.json": () => Chunks.load("zh-Hans/lessons/security-goals").then((e) => e.default),
  "./zh-Hans/lessons/sessions-cookies.json": () =>
    Chunks.load("zh-Hans/lessons/sessions-cookies").then((e) => e.default),
  "./zh-Hans/lessons/shor.json": () => Chunks.load("zh-Hans/lessons/shor").then((e) => e.default),
  "./zh-Hans/lessons/signatures.json": () => Chunks.load("zh-Hans/lessons/signatures").then((e) => e.default),
  "./zh-Hans/lessons/smart-contracts.json": () => Chunks.load("zh-Hans/lessons/smart-contracts").then((e) => e.default),
  "./zh-Hans/lessons/sql-injection.json": () => Chunks.load("zh-Hans/lessons/sql-injection").then((e) => e.default),
  "./zh-Hans/lessons/ssl-stripping.json": () => Chunks.load("zh-Hans/lessons/ssl-stripping").then((e) => e.default),
  "./zh-Hans/lessons/stripe-to-chip.json": () => Chunks.load("zh-Hans/lessons/stripe-to-chip").then((e) => e.default),
  "./zh-Hans/lessons/stuxnet.json": () => Chunks.load("zh-Hans/lessons/stuxnet").then((e) => e.default),
  "./zh-Hans/lessons/supply-chain.json": () => Chunks.load("zh-Hans/lessons/supply-chain").then((e) => e.default),
  "./zh-Hans/lessons/tamper-seals.json": () => Chunks.load("zh-Hans/lessons/tamper-seals").then((e) => e.default),
  "./zh-Hans/lessons/telecom.json": () => Chunks.load("zh-Hans/lessons/telecom").then((e) => e.default),
  "./zh-Hans/lessons/tls-handshake.json": () => Chunks.load("zh-Hans/lessons/tls-handshake").then((e) => e.default),
  "./zh-Hans/lessons/vpn-tor.json": () => Chunks.load("zh-Hans/lessons/vpn-tor").then((e) => e.default),
  "./zh-Hans/lessons/wep.json": () => Chunks.load("zh-Hans/lessons/wep").then((e) => e.default),
  "./zh-Hans/lessons/what-breaks-the-world.json": () =>
    Chunks.load("zh-Hans/lessons/what-breaks-the-world").then((e) => e.default),
  "./zh-Hans/lessons/what-runs-on-crypto.json": () =>
    Chunks.load("zh-Hans/lessons/what-runs-on-crypto").then((e) => e.default),
  "./zh-Hans/lessons/who-is-on-the-wire.json": () =>
    Chunks.load("zh-Hans/lessons/who-is-on-the-wire").then((e) => e.default),
  "./zh-Hans/lessons/wifi-cracking.json": () => Chunks.load("zh-Hans/lessons/wifi-cracking").then((e) => e.default),
  "./zh-Hans/lessons/wpa2.json": () => Chunks.load("zh-Hans/lessons/wpa2").then((e) => e.default),
  "./zh-Hans/lessons/xss.json": () => Chunks.load("zh-Hans/lessons/xss").then((e) => e.default),
  "./zh-Hans/lessons/zero-days.json": () => Chunks.load("zh-Hans/lessons/zero-days").then((e) => e.default),
  "./zh-Hant/lessons/ai-agents.json": () => Chunks.load("zh-Hant/lessons/ai-agents").then((e) => e.default),
  "./zh-Hant/lessons/ai-bug-hunters.json": () => Chunks.load("zh-Hant/lessons/ai-bug-hunters").then((e) => e.default),
  "./zh-Hant/lessons/ai-vs-encryption.json": () =>
    Chunks.load("zh-Hant/lessons/ai-vs-encryption").then((e) => e.default),
  "./zh-Hant/lessons/anatomy-of-a-breach.json": () =>
    Chunks.load("zh-Hant/lessons/anatomy-of-a-breach").then((e) => e.default),
  "./zh-Hant/lessons/bank-heists.json": () => Chunks.load("zh-Hant/lessons/bank-heists").then((e) => e.default),
  "./zh-Hant/lessons/bgp.json": () => Chunks.load("zh-Hant/lessons/bgp").then((e) => e.default),
  "./zh-Hant/lessons/bitcoin-keys.json": () => Chunks.load("zh-Hant/lessons/bitcoin-keys").then((e) => e.default),
  "./zh-Hant/lessons/bitcoin-transaction.json": () =>
    Chunks.load("zh-Hant/lessons/bitcoin-transaction").then((e) => e.default),
  "./zh-Hant/lessons/bitcoin-vs-quantum.json": () =>
    Chunks.load("zh-Hant/lessons/bitcoin-vs-quantum").then((e) => e.default),
  "./zh-Hant/lessons/block-modes.json": () => Chunks.load("zh-Hant/lessons/block-modes").then((e) => e.default),
  "./zh-Hant/lessons/blockchain.json": () => Chunks.load("zh-Hant/lessons/blockchain").then((e) => e.default),
  "./zh-Hant/lessons/breaking-bitcoin.json": () =>
    Chunks.load("zh-Hant/lessons/breaking-bitcoin").then((e) => e.default),
  "./zh-Hant/lessons/breaking-rsa-2048.json": () =>
    Chunks.load("zh-Hant/lessons/breaking-rsa-2048").then((e) => e.default),
  "./zh-Hant/lessons/cables-satellites.json": () =>
    Chunks.load("zh-Hant/lessons/cables-satellites").then((e) => e.default),
  "./zh-Hant/lessons/caesar-to-enigma.json": () =>
    Chunks.load("zh-Hant/lessons/caesar-to-enigma").then((e) => e.default),
  "./zh-Hant/lessons/cafe-mitm.json": () => Chunks.load("zh-Hant/lessons/cafe-mitm").then((e) => e.default),
  "./zh-Hant/lessons/card-payment.json": () => Chunks.load("zh-Hant/lessons/card-payment").then((e) => e.default),
  "./zh-Hant/lessons/certificates.json": () => Chunks.load("zh-Hant/lessons/certificates").then((e) => e.default),
  "./zh-Hant/lessons/contactless.json": () => Chunks.load("zh-Hant/lessons/contactless").then((e) => e.default),
  "./zh-Hant/lessons/crypto-heists.json": () => Chunks.load("zh-Hant/lessons/crypto-heists").then((e) => e.default),
  "./zh-Hant/lessons/deepfakes.json": () => Chunks.load("zh-Hant/lessons/deepfakes").then((e) => e.default),
  "./zh-Hant/lessons/dns.json": () => Chunks.load("zh-Hant/lessons/dns").then((e) => e.default),
  "./zh-Hant/lessons/double-spend.json": () => Chunks.load("zh-Hant/lessons/double-spend").then((e) => e.default),
  "./zh-Hant/lessons/e2e-encryption.json": () => Chunks.load("zh-Hant/lessons/e2e-encryption").then((e) => e.default),
  "./zh-Hant/lessons/elliptic-curves.json": () => Chunks.load("zh-Hant/lessons/elliptic-curves").then((e) => e.default),
  "./zh-Hant/lessons/error-correction.json": () =>
    Chunks.load("zh-Hant/lessons/error-correction").then((e) => e.default),
  "./zh-Hant/lessons/factoring.json": () => Chunks.load("zh-Hant/lessons/factoring").then((e) => e.default),
  "./zh-Hant/lessons/grover.json": () => Chunks.load("zh-Hant/lessons/grover").then((e) => e.default),
  "./zh-Hant/lessons/guarding-models.json": () => Chunks.load("zh-Hant/lessons/guarding-models").then((e) => e.default),
  "./zh-Hant/lessons/hard-problems.json": () => Chunks.load("zh-Hant/lessons/hard-problems").then((e) => e.default),
  "./zh-Hant/lessons/harvest-now.json": () => Chunks.load("zh-Hant/lessons/harvest-now").then((e) => e.default),
  "./zh-Hant/lessons/hashing.json": () => Chunks.load("zh-Hant/lessons/hashing").then((e) => e.default),
  "./zh-Hant/lessons/how-wifi-works.json": () => Chunks.load("zh-Hant/lessons/how-wifi-works").then((e) => e.default),
  "./zh-Hant/lessons/http-in-the-clear.json": () =>
    Chunks.load("zh-Hant/lessons/http-in-the-clear").then((e) => e.default),
  "./zh-Hant/lessons/interference.json": () => Chunks.load("zh-Hant/lessons/interference").then((e) => e.default),
  "./zh-Hant/lessons/key-exchange.json": () => Chunks.load("zh-Hant/lessons/key-exchange").then((e) => e.default),
  "./zh-Hant/lessons/keys-brute-force.json": () =>
    Chunks.load("zh-Hant/lessons/keys-brute-force").then((e) => e.default),
  "./zh-Hant/lessons/lattices.json": () => Chunks.load("zh-Hant/lessons/lattices").then((e) => e.default),
  "./zh-Hant/lessons/memory-bugs.json": () => Chunks.load("zh-Hant/lessons/memory-bugs").then((e) => e.default),
  "./zh-Hant/lessons/ml-kem.json": () => Chunks.load("zh-Hant/lessons/ml-kem").then((e) => e.default),
  "./zh-Hant/lessons/oauth.json": () => Chunks.load("zh-Hant/lessons/oauth").then((e) => e.default),
  "./zh-Hant/lessons/one-bad-update.json": () => Chunks.load("zh-Hant/lessons/one-bad-update").then((e) => e.default),
  "./zh-Hant/lessons/online-payments.json": () => Chunks.load("zh-Hant/lessons/online-payments").then((e) => e.default),
  "./zh-Hant/lessons/passkeys.json": () => Chunks.load("zh-Hant/lessons/passkeys").then((e) => e.default),
  "./zh-Hant/lessons/password-storage.json": () =>
    Chunks.load("zh-Hant/lessons/password-storage").then((e) => e.default),
  "./zh-Hant/lessons/phishing-2fa.json": () => Chunks.load("zh-Hant/lessons/phishing-2fa").then((e) => e.default),
  "./zh-Hant/lessons/poisoned-models.json": () => Chunks.load("zh-Hant/lessons/poisoned-models").then((e) => e.default),
  "./zh-Hant/lessons/power-grid.json": () => Chunks.load("zh-Hant/lessons/power-grid").then((e) => e.default),
  "./zh-Hant/lessons/pq-messaging.json": () => Chunks.load("zh-Hant/lessons/pq-messaging").then((e) => e.default),
  "./zh-Hant/lessons/pq-migration.json": () => Chunks.load("zh-Hant/lessons/pq-migration").then((e) => e.default),
  "./zh-Hant/lessons/pq-signatures.json": () => Chunks.load("zh-Hant/lessons/pq-signatures").then((e) => e.default),
  "./zh-Hant/lessons/pq-tls.json": () => Chunks.load("zh-Hant/lessons/pq-tls").then((e) => e.default),
  "./zh-Hant/lessons/prompt-injection.json": () =>
    Chunks.load("zh-Hant/lessons/prompt-injection").then((e) => e.default),
  "./zh-Hant/lessons/quantum-headlines.json": () =>
    Chunks.load("zh-Hant/lessons/quantum-headlines").then((e) => e.default),
  "./zh-Hant/lessons/qubits.json": () => Chunks.load("zh-Hant/lessons/qubits").then((e) => e.default),
  "./zh-Hant/lessons/randomness.json": () => Chunks.load("zh-Hant/lessons/randomness").then((e) => e.default),
  "./zh-Hant/lessons/ransomware.json": () => Chunks.load("zh-Hant/lessons/ransomware").then((e) => e.default),
  "./zh-Hant/lessons/rsa.json": () => Chunks.load("zh-Hant/lessons/rsa").then((e) => e.default),
  "./zh-Hant/lessons/security-goals.json": () => Chunks.load("zh-Hant/lessons/security-goals").then((e) => e.default),
  "./zh-Hant/lessons/sessions-cookies.json": () =>
    Chunks.load("zh-Hant/lessons/sessions-cookies").then((e) => e.default),
  "./zh-Hant/lessons/shor.json": () => Chunks.load("zh-Hant/lessons/shor").then((e) => e.default),
  "./zh-Hant/lessons/signatures.json": () => Chunks.load("zh-Hant/lessons/signatures").then((e) => e.default),
  "./zh-Hant/lessons/smart-contracts.json": () => Chunks.load("zh-Hant/lessons/smart-contracts").then((e) => e.default),
  "./zh-Hant/lessons/sql-injection.json": () => Chunks.load("zh-Hant/lessons/sql-injection").then((e) => e.default),
  "./zh-Hant/lessons/ssl-stripping.json": () => Chunks.load("zh-Hant/lessons/ssl-stripping").then((e) => e.default),
  "./zh-Hant/lessons/stripe-to-chip.json": () => Chunks.load("zh-Hant/lessons/stripe-to-chip").then((e) => e.default),
  "./zh-Hant/lessons/stuxnet.json": () => Chunks.load("zh-Hant/lessons/stuxnet").then((e) => e.default),
  "./zh-Hant/lessons/supply-chain.json": () => Chunks.load("zh-Hant/lessons/supply-chain").then((e) => e.default),
  "./zh-Hant/lessons/tamper-seals.json": () => Chunks.load("zh-Hant/lessons/tamper-seals").then((e) => e.default),
  "./zh-Hant/lessons/telecom.json": () => Chunks.load("zh-Hant/lessons/telecom").then((e) => e.default),
  "./zh-Hant/lessons/tls-handshake.json": () => Chunks.load("zh-Hant/lessons/tls-handshake").then((e) => e.default),
  "./zh-Hant/lessons/vpn-tor.json": () => Chunks.load("zh-Hant/lessons/vpn-tor").then((e) => e.default),
  "./zh-Hant/lessons/wep.json": () => Chunks.load("zh-Hant/lessons/wep").then((e) => e.default),
  "./zh-Hant/lessons/what-breaks-the-world.json": () =>
    Chunks.load("zh-Hant/lessons/what-breaks-the-world").then((e) => e.default),
  "./zh-Hant/lessons/what-runs-on-crypto.json": () =>
    Chunks.load("zh-Hant/lessons/what-runs-on-crypto").then((e) => e.default),
  "./zh-Hant/lessons/who-is-on-the-wire.json": () =>
    Chunks.load("zh-Hant/lessons/who-is-on-the-wire").then((e) => e.default),
  "./zh-Hant/lessons/wifi-cracking.json": () => Chunks.load("zh-Hant/lessons/wifi-cracking").then((e) => e.default),
  "./zh-Hant/lessons/wpa2.json": () => Chunks.load("zh-Hant/lessons/wpa2").then((e) => e.default),
  "./zh-Hant/lessons/xss.json": () => Chunks.load("zh-Hant/lessons/xss").then((e) => e.default),
  "./zh-Hant/lessons/zero-days.json": () => Chunks.load("zh-Hant/lessons/zero-days").then((e) => e.default),
  // kn-lessons:start
  // kn-lessons:end
});
