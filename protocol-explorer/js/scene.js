// The isometric network drawing: devices, links, packets in flight.
// Ported from the reference's build; see AGENTS.md for how the files fit together.
"use strict";

const zy = Math.cos(Math.PI / 6),
  Qy = 0.5,
  ss = "var(--k-line-1b3fae)";

function bn(e, t) {
  return (s, n, o = 0) => [e + (s - n) * zy, t + (s + n) * Qy - o];
}

const Nu = ([e, t]) => `${e.toFixed(2)},${t.toFixed(2)}`,
  ht = (e, t = "") => `<polygon points="${e.map(Nu).join(" ")}" ${t}/>`,
  Tt = (e, t = "") => `<polyline points="${e.map(Nu).join(" ")}" fill="none" ${t}/>`;

function Vs(e, t, s, n, o, a, r) {
  return {
    top: (i, c) => e(t + i, s + c, n + r),
    left: (i, c) => e(t + i, s + a, n + c),
    right: (i, c) => e(t + o, s + a - i, n + c),
  };
}

const V = (e, t, s, n, o, a = "") => ht([e(t, s), e(t + n, s), e(t + n, s + o), e(t, s + o)], a);

function yn(e, t, s, n, o = "") {
  const a = [];
  for (let r = 0; r < 28; r++) {
    const i = (r / 28) * Math.PI * 2;
    a.push(e(t + n * Math.cos(i), s + n * Math.sin(i)));
  }
  return ht(a, o);
}

function pt(e, t, s, n, o, a, r, i = {}) {
  const {
      top: c = "var(--k-fill-f4f7fe)",
      left: d = "var(--k-fill-e5edfc)",
      right: p = "var(--k-fill-d0def8)",
      stroke: u = ss,
      sw: y = 1.7,
    } = i,
    T = `stroke="${u}" stroke-width="${y}" stroke-linejoin="round"`;
  return [
    ht([e(t, s, n + r), e(t + o, s, n + r), e(t + o, s + a, n + r), e(t, s + a, n + r)], `fill="${c}" ${T}`),
    ht([e(t, s + a, n), e(t + o, s + a, n), e(t + o, s + a, n + r), e(t, s + a, n + r)], `fill="${d}" ${T}`),
    ht([e(t + o, s + a, n), e(t + o, s, n), e(t + o, s, n + r), e(t + o, s + a, n + r)], `fill="${p}" ${T}`),
  ].join("");
}

function Xy(e, t, s, n, o, a, r) {
  let i = "";
  for (let c = a; c < n; c += a) i += Tt([e(t + c, s), e(t + c, s + o)], r);
  for (let c = a; c < o; c += a) i += Tt([e(t, s + c), e(t + n, s + c)], r);
  return i;
}

const ee = `stroke="${ss}"`,
  Wt = `${ee} stroke-width="1.3" stroke-linejoin="round"`,
  ns = { top: "url(#face-top)", left: "url(#face-left)", right: "url(#face-right)" },
  vn = (e, t, s, n, o, a) =>
    ht([e(t + n, s), e(t + n + a, s), e(t + n + a, s + o), e(t + n, s + o)], 'class="iso-shadow"');

function eo(e, t, { antenna: s = !0 } = {}) {
  const n = bn(e, t),
    o = 70,
    a = 70,
    r = 33,
    i = Vs(n, 0, 0, 0, o, a, r);
  let c = vn(n, 0, 0, o, a, 34);
  c += pt(n, 0, 0, 0, o, a, r, { ...ns, sw: 2.2 });
  const d = [
    [9, 7],
    [19.5, 5],
    [28, 7],
    [39, 5],
  ];
  for (const [m, w] of d) c += V(i.top, m, 30.5, w, 5, `fill="var(--k-fill-a9c0ee)" ${ee} stroke-width="1.5"`);
  c += V(i.top, 30, 32, 3, 2, `fill="${ss}" stroke="none"`);
  const p = i.left;
  ((c += yn(p, 9.5, 17, 5, `fill="none" ${ee} stroke-width="2.6"`)),
    (c += V(p, 17, 13, 3.6, 8, `fill="${ss}" stroke="none"`)),
    (c += V(p, 15.5, 20, 6.6, 2, `fill="${ss}" stroke="none"`)),
    (c += V(p, 15.5, 11.5, 6.6, 2, `fill="${ss}" stroke="none"`)),
    (c += V(p, 30, 8, 13, 11, `fill="var(--k-fill-f4f7fe)" ${ee} stroke-width="2"`)));
  const u = i.right;
  ((c += V(u, 9, 9, 52, 15, `fill="var(--k-fill-e8effd)" ${ee} stroke-width="2"`)),
    (c += V(u, 13, 12, 44, 9, `fill="var(--k-fill-c4d5f6)" ${Wt}`)));
  for (let m = 0; m < 3; m++)
    c += Tt([u(16, 14 + m * 2.6), u(54, 14 + m * 2.6)], 'stroke="var(--k-line-8ea9e2)" stroke-width="0.9"');
  if (!s) return `<g class="device router">${c}</g>`;
  const [y, T] = i.top(16, 8);
  return (
    (c += `<ellipse cx="${y}" cy="${T}" rx="5.2" ry="2.8" fill="var(--k-fill-c9d8f6)" ${ee} stroke-width="1.5"/>`),
    (c += `<path d="M${y - 3.2},${T} L${y - 1.4},${T - 40} L${y + 1.4},${T - 40} L${y + 3.2},${T} Z" fill="var(--k-fill-c9d8f6)" ${ee} stroke-width="1.6" stroke-linejoin="round"/>`),
    (c += `<circle cx="${y}" cy="${T - 43.5}" r="4" fill="var(--k-fill-f4f7fe)" ${ee} stroke-width="1.8"/>`),
    `<g class="device router">${c}</g>`
  );
}

function Zy(e, t) {
  const s = bn(e, t),
    n = 84,
    o = 38,
    a = 13,
    r = Vs(s, 0, 0, 0, n, o, a);
  let i = vn(s, 0, 0, n, o, 24);
  i += pt(s, 0, 0, 0, n, o, a, { ...ns, sw: 2.1 });
  const c = r.left;
  i += yn(c, 6, 6.5, 2.6, `fill="none" ${ee} stroke-width="1.6"`);
  for (let p = 0; p < 8; p++) {
    const u = 12.5 + p * 8.7;
    ((i += V(c, u, 2.6, 6.8, 7, `fill="var(--k-fill-f4f7fe)" ${ee} stroke-width="1.3"`)),
      (i += V(c, u + 1.7, 4, 3.4, 2.9, 'fill="var(--k-fill-c4d5f6)" stroke="none"')),
      (i += V(r.top, u + 1.6, o - 5.4, 3.6, 2.4, `fill="var(--k-fill-a9c0ee)" ${ee} stroke-width="1"`)));
  }
  i += V(r.top, 9, 7, n - 18, o - 17, 'fill="none" stroke="var(--k-line-8ea9e2)" stroke-width="1"');
  const d = r.right;
  for (let p = 0; p < 3; p++) i += V(d, 7 + p * 8, 4, 4.2, 5.4, `fill="var(--k-fill-c4d5f6)" ${Wt}`);
  return `<g class="device switch">${i}</g>`;
}

function Jy(e, t) {
  const s = bn(e, t);
  let n = vn(s, 4, 4, 34, 34, 22);
  ((n += pt(s, 4, 4, 0, 34, 34, 5, { ...ns, sw: 1.9 })), (n += pt(s, 17, 17, 5, 8, 8, 20, { ...ns, sw: 1.7 })));
  const o = 62,
    a = 30,
    r = 26,
    i = 25,
    c = Vs(s, -6, 6, i, o, a, r);
  n += pt(s, -6, 6, i, o, a, r, { ...ns, sw: 2.1 });
  const d = c.left;
  ((n += yn(d, 13, 13, 9.5, `fill="var(--k-fill-f4f7fe)" ${ee} stroke-width="2"`)),
    (n += yn(d, 13, 13, 6, `fill="var(--k-fill-c4d5f6)" ${ee} stroke-width="1.5"`)),
    (n += yn(d, 13, 13, 2.4, `fill="${ss}" stroke="none"`)),
    (n += yn(d, 28, 19, 1.8, `fill="var(--k-fill-a9c0ee)" ${ee} stroke-width="1"`)));
  for (let p = 0; p < 3; p++) n += V(d, 36 + p * 7, 6, 3.5, 13, `fill="var(--k-fill-c4d5f6)" ${Wt}`);
  return (
    (n += pt(s, -12, 4, i + r, o + 8, a + 4, 3, {
      top: "var(--k-fill-f4f7fe)",
      left: "var(--k-fill-e5edfc)",
      right: "var(--k-fill-d0def8)",
      sw: 1.6,
    })),
    `<g class="device camera">${n}</g>`
  );
}

function ew(e, t) {
  const s = bn(e, t);
  let n = vn(s, 0, 0, 80, 60, 26);
  ((n += pt(s, 30, 18, 0, 22, 14, 3, { ...ns, sw: 1.6 })), (n += pt(s, 38, 22, 3, 6, 5, 9, { ...ns, sw: 1.5 })));
  const o = 82,
    a = 6,
    r = 52,
    i = 12,
    c = Vs(s, 0, 20, i, o, a, r);
  n += pt(s, 0, 20, i, o, a, r, { ...ns, sw: 2.1 });
  const d = c.left;
  ((n += V(d, 4, 4, o - 8, r - 8, `fill="var(--k-fill-dce6fb)" ${ee} stroke-width="1.5"`)),
    (n += V(d, 10, 30, 20, 12, 'fill="var(--k-fill-a9c0ec)" stroke="none"')));
  for (let u = 0; u < 3; u++)
    n += Tt(
      [d(36, 38 - u * 6), d(70, 38 - u * 6)],
      'stroke="var(--k-line-a9c0ec)" stroke-width="2.6" stroke-linecap="round"',
    );
  const p = Vs(s, 18, 40, 0, 46, 26, 9);
  return (
    (n += pt(s, 18, 40, 0, 46, 26, 9, { ...ns, sw: 1.9 })),
    (n += V(p.left, 5, 3, 14, 3.4, `fill="var(--k-fill-c4d5f6)" ${Wt}`)),
    (n += yn(p.left, 38, 4.6, 1.6, `fill="var(--k-fill-a9c0ee)" ${ee} stroke-width="1"`)),
    `<g class="device tv">${n}</g>`
  );
}

function to(e, t) {
  const s = bn(e, t),
    n = 40.5,
    o = 40.5,
    a = 13.6,
    r = 2.9;
  let i = vn(s, 0, 0, n, o, 30);
  i += pt(s, 1.5, 1.5, 0, n - 3, o - 3, a * 3 + r * 2, {
    top: "var(--k-fill-2f55c2)",
    left: "var(--k-fill-2f55c2)",
    right: "var(--k-fill-24479f)",
  });
  for (let c = 0; c < 3; c++) {
    const d = c * (a + r),
      p = Vs(s, 0, 0, d, n, o, a);
    ((i += pt(s, 0, 0, d, n, o, a, { ...ns, sw: 1.9 })),
      c === 0
        ? ((i += V(p.left, 4, 3.8, 7, 5.6, `fill="var(--k-fill-5ed6ea)" ${Wt}`)),
          (i += V(p.left, 13, 3.8, 9, 5.6, `fill="var(--k-fill-d7e3fa)" ${Wt}`)),
          (i += V(p.left, 24, 3.8, 6, 5.6, `fill="var(--k-fill-5ed6ea)" ${Wt}`)))
        : ((i += V(p.left, 4, 3.8, 27, 5.6, `fill="var(--k-fill-5ed6ea)" ${Wt}`)),
          (i += V(p.left, 4, 3.8, 9, 5.6, 'fill="var(--k-fill-a6eef6)" stroke="none"'))),
      (i += V(p.right, 4, 3.8, 32, 5.6, `fill="var(--k-fill-9fbcf0)" ${Wt}`)),
      c === 2 &&
        ((i += V(p.top, 8.5, 8.5, 23.5, 23.5, `fill="var(--k-fill-dfe8fb)" ${ee} stroke-width="1.6"`)),
        (i += Xy(p.top, 8.5, 8.5, 23.5, 23.5, 2.6, 'stroke="var(--k-line-7d9be0)" stroke-width="0.6"'))));
  }
  return `<g class="device dns">${i}</g>`;
}

function Li(e, t) {
  const s = bn(e, t),
    n = 56.6,
    o = 56.6,
    a = 70,
    r = Vs(s, 0, 0, 0, n, o, a);
  let i = vn(s, 0, 0, n, o, 40);
  ((i += pt(s, 0, 0, 0, n, o, a, {
    top: "url(#face-top)",
    left: "var(--k-fill-f4f8ff)",
    right: "url(#face-right)",
    sw: 2.3,
  })),
    (i += V(r.top, 10, 10, 37, 37, `fill="var(--k-fill-c9d8f4)" ${ee} stroke-width="1.2"`)));
  for (let u = 2.2; u < 37; u += 2.2)
    i += Tt([r.top(10 + u, 10), r.top(10 + u, 47)], 'stroke="var(--k-line-9db5e6)" stroke-width="0.7"');
  const c = r.left;
  for (let u = 0; u < 3; u++) {
    const y = 6 + u * 20.5;
    ((i += V(c, 4.5, y, 47.5, 17, `fill="var(--k-fill-f5f8ff)" ${ee} stroke-width="2"`)),
      (i += V(c, 7.5, y + 3, 41.5, 11, `fill="var(--k-fill-e3ebfc)" ${Wt}`)));
    const T = [
      [10, 5],
      [16, 3],
      [21, 3],
      [36, 3.4],
    ];
    for (const [m, w] of T) i += V(c, m, y + 5, w, 7, 'fill="var(--k-fill-3d63c9)" stroke="none"');
    i += V(c, 26, y + 6, 7, 5, 'fill="var(--k-fill-a7bff0)" stroke="none"');
  }
  const d = r.right,
    p = `fill="none" ${ee} stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"`;
  return (
    (i += V(d, 8, 34, 40, 27, `fill="var(--k-fill-c7d8f7)" ${p}`)),
    (i += Tt([d(8, 52), d(30, 52), d(30, 46), d(48, 46)], p)),
    (i += Tt([d(14, 40), d(26, 40), d(26, 34)], p)),
    (i += Tt([d(36, 61), d(36, 54), d(44, 54)], p)),
    (i += V(d, 8, 9, 16, 15, `fill="var(--k-fill-c7d8f7)" ${p}`)),
    (i += V(d, 30, 9, 16, 15, `fill="var(--k-fill-c7d8f7)" ${p}`)),
    (i += Tt([d(30, 19), d(36, 19), d(36, 24)], p)),
    (i += `<circle cx="${d(47, 1)[0]}" cy="${d(47, 1)[1]}" r="2.6" fill="${ss}"/>`),
    `<g class="device web">${i}</g>`
  );
}

function fh(e, t) {
  const s = bn(e, t),
    n = 56,
    o = 86,
    a = 5,
    r = Vs(s, 0, 0, 0, n, o, a);
  let i = vn(s, -4, 0, n + 4, o, 30);
  i += ht([s(-4, o), s(n, o), s(n + 10, o + 8), s(-4, o + 8)], 'class="iso-shadow"');
  const c = 64,
    d = 3,
    p = 3,
    u = 82,
    y = (A) => (N, L) => s(A - (d * L) / c, p + u - N, a + L),
    T = y(-7),
    m = y(0),
    w = (A, N, L, Q, ne) => [A(N, L), A(N + Q, L), A(N + Q, L + ne), A(N, L + ne)];
  ((i += ht(w(T, 0, 0, u, c), `fill="var(--k-fill-e2ebfc)" ${ee} stroke-width="2" stroke-linejoin="round"`)),
    (i += ht(
      [T(0, 0), m(0, 0), m(0, c), T(0, c)],
      `fill="var(--k-fill-cddcf8)" ${ee} stroke-width="1.6" stroke-linejoin="round"`,
    )),
    (i += ht(
      [T(0, c), m(0, c), m(u, c), T(u, c)],
      `fill="var(--k-fill-cddcf8)" ${ee} stroke-width="1.6" stroke-linejoin="round"`,
    )),
    (i += ht(w(m, 0, 0, u, c), `fill="var(--k-fill-f4f7fe)" ${ee} stroke-width="2" stroke-linejoin="round"`)),
    (i += ht(
      w(m, 4.5, 5, u - 9, c - 9.5),
      `fill="var(--k-fill-dce6fb)" ${ee} stroke-width="1.5" stroke-linejoin="round"`,
    )),
    (i += ht(
      w(m, 4.5, c - 14, u - 9, 9.5),
      `fill="var(--k-fill-f2f6fe)" ${ee} stroke-width="1.2" stroke-linejoin="round"`,
    )),
    (i += Tt(
      [m(9, c - 9.3), m(24, c - 9.3)],
      'stroke="var(--k-line-9db5e8)" stroke-width="2.2" stroke-linecap="round"',
    )),
    (i += '<g class="screen-content">'),
    (i += ht(w(m, 10, 13, 22, 24), 'fill="var(--k-fill-a9c0ec)" stroke="none"')));
  for (let A = 0; A < 4; A++)
    i += Tt(
      [m(38, 33 - A * 6), m(68, 33 - A * 6)],
      'stroke="var(--k-line-a9c0ec)" stroke-width="3.2" stroke-linecap="round" pathLength="1"',
    );
  ((i += "</g>"),
    (i += pt(s, 0, 0, 0, n, o, a, {
      top: "var(--k-fill-f5f8ff)",
      left: "var(--k-fill-dfe8fc)",
      right: "var(--k-fill-cddcf8)",
      sw: 2.1,
    })));
  const k = r.top;
  i += V(k, 6, 9, 27, 68, `fill="var(--k-fill-dce7fb)" ${ee} stroke-width="1.6"`);
  for (let A = 6 + 5.4; A < 33; A += 5.4) i += Tt([k(A, 9), k(A, 77)], `stroke="${ss}" stroke-width="0.9"`);
  for (let A = 9 + 4.85; A < 77; A += 4.85) i += Tt([k(6, A), k(33, A)], `stroke="${ss}" stroke-width="0.9"`);
  return ((i += V(k, 38, 28, 13, 30, `fill="var(--k-fill-c3d4f5)" ${Wt}`)), `<g class="device laptop">${i}</g>`);
}

function tw(e, t) {
  const s = [
      [-60, 10, 21],
      [-32, -16, 20],
      [-6, -36, 17],
      [22, -36, 26],
      [46, -16, 20],
      [58, 3, 22],
      [40, 22, 24],
      [-24, 24, 24],
      [8, 2, 32],
      [-20, 6, 26],
    ],
    n = (i, c = 0, d = 0) =>
      s.map(([p, u, y]) => `<circle cx="${e + p + c}" cy="${t + u + d}" r="${y}" ${i}/>`).join(""),
    o = e + 20,
    a = t,
    r = 19.5;
  return `<g class="device cloud">
    <clipPath id="cloud-clip">${n("")}</clipPath>
    <ellipse cx="${e + 12}" cy="${t + 44}" rx="80" ry="10" class="iso-shadow round"/>
    ${n(`fill="var(--k-fill-fdfdff)" ${ee} stroke-width="4.6"`)}
    <g clip-path="url(#cloud-clip)">
      ${n('fill="var(--k-fill-e3eaf8)"')}
      ${n('fill="var(--k-fill-fdfdff)"', 3, -4)}
    </g>
    <g fill="none" ${ee} stroke-width="2.4" stroke-linecap="round">
      <circle cx="${o}" cy="${a}" r="${r}" fill="var(--k-fill-fdfdff)"/>
      <ellipse cx="${o}" cy="${a}" rx="8.5" ry="${r}"/>
      <line x1="${o}" y1="${a - r}" x2="${o}" y2="${a + r}"/>
      <path d="M${o - r},${a} H${o + r}"/>
      <path d="M${o - 16},${a - 10} Q${o},${a - 5} ${o + 16},${a - 10} M${o - 16},${a + 10} Q${o},${a + 15} ${o + 16},${a + 10}"/>
    </g>
  </g>`;
}

const sw = [45, 66, 810, 490],
  mh = [450, 311],
  yh = 'x="-500" y="-500" width="1900" height="1500"',
  gs = {
    idle: "var(--k-line-bccae6)",
    navy: "#0b3aa8",
    blue: "#1f6fe8",
    green: "#12a56b",
    amber: "#f2ac0a",
    violet: "#7656e0",
    teal: "#0e95a3",
    slate: "#5d6f95",
  };

function qe(e, t, [s, n], [o, a], r = 5.5) {
  const i = Math.hypot(o - s, a - n),
    c = (-(a - n) / i) * r,
    d = ((o - s) / i) * r;
  return { [`${e}>${t}`]: [s + c, n + d, o + c, a + d], [`${t}>${e}`]: [o - c, a - d, s - c, n - d] };
}

const aa = {
    "client>router": [262, 430, 371, 383],
    "router>client": [376, 355, 268, 403],
    "router>internet": [508.4, 357.1, 668.4, 434.8],
    "internet>router": [663.6, 444.6, 503.6, 366.9],
    "internet>dns": [690, 418, 690, 231],
    "dns>internet": [712, 229, 712, 404],
    "internet>web": [776, 418, 776, 254],
    "web>internet": [797, 264, 797, 438],
    ...qe("internet", "root", [799, 432], [928, 316]),
    ...qe("internet", "tld", [812, 457], [968, 440]),
    ...qe("internet", "auth", [796, 492], [925, 580]),
    ...qe("internet", "mx", [812, 455], [956, 395]),
    "internet>relay": [690, 418, 690, 231],
    "relay>internet": [712, 229, 712, 404],
    ...qe("web", "app", [868, 240], [936, 292]),
    ...qe("router", "lan", [398, 318], [356, 262]),
    ...qe("router", "isp", [492, 392], [548, 428]),
    ...qe("isp", "transit", [640, 418], [706, 374]),
    ...qe("transit", "hosting", [802, 374], [836, 410]),
    ...qe("hosting", "app", [924, 414], [950, 364]),
    ...qe("client", "switch", [247, 402], [271, 370]),
    ...qe("switch", "lan", [304, 314], [324, 266]),
    ...qe("switch", "router", [337, 366], [386, 389]),
    ...qe("router", "cam", [398, 318], [356, 262]),
    ...qe("switch", "stb", [304, 314], [324, 266]),
    ...qe("router", "bng", [492, 392], [653, 460]),
    ...qe("internet", "remote", [800, 440], [930, 394]),
    ...qe("remote", "peer", [1035, 388], [1095, 420]),
  },
  nw = {
    "client>dns": ["client>router", "router>internet", "internet>dns"],
    "dns>client": ["dns>internet", "internet>router", "router>client"],
    "client>web": ["client>router", "router>internet", "internet>web"],
    "web>client": ["web>internet", "internet>router", "router>client"],
    "dns>root": ["dns>internet", "internet>root"],
    "root>dns": ["root>internet", "internet>dns"],
    "dns>tld": ["dns>internet", "internet>tld"],
    "tld>dns": ["tld>internet", "internet>dns"],
    "dns>auth": ["dns>internet", "internet>auth"],
    "auth>dns": ["auth>internet", "internet>dns"],
    "client>router": ["client>router"],
    "router>client": ["router>client"],
    "client>internet": ["client>router", "router>internet"],
    "internet>client": ["internet>router", "router>client"],
    "router>web": ["router>internet", "internet>web"],
    "web>router": ["web>internet", "internet>router"],
    "web>dns": ["web>internet", "internet>dns"],
    "dns>web": ["dns>internet", "internet>web"],
    "web>mx": ["web>internet", "internet>mx"],
    "mx>web": ["mx>internet", "internet>web"],
    "client>relay": ["client>router", "router>internet", "internet>relay"],
    "relay>client": ["relay>internet", "internet>router", "router>client"],
    "relay>web": ["relay>internet", "internet>web"],
    "web>relay": ["web>internet", "internet>relay"],
    "web>app": ["web>app"],
    "app>web": ["app>web"],
    "client>lan": ["client>router", "router>lan"],
    "lan>client": ["lan>router", "router>client"],
    "router>lan": ["router>lan"],
    "lan>router": ["lan>router"],
    "client>switch": ["client>switch"],
    "switch>client": ["switch>client"],
    "switch>lan": ["switch>lan"],
    "lan>switch": ["lan>switch"],
    "switch>router": ["switch>router"],
    "router>switch": ["router>switch"],
    "router>isp": ["router>isp"],
    "isp>router": ["isp>router"],
    "router>bng": ["router>bng"],
    "bng>router": ["bng>router"],
    "client>cam": ["client>router", "router>cam"],
    "cam>client": ["cam>router", "router>client"],
    "switch>stb": ["switch>stb"],
    "stb>switch": ["stb>switch"],
    "isp>transit": ["isp>transit"],
    "transit>isp": ["transit>isp"],
    "hosting>transit": ["hosting>transit"],
    "transit>hosting": ["transit>hosting"],
    "client>app": ["client>router", "router>isp", "isp>transit", "transit>hosting", "hosting>app"],
    "app>client": ["app>hosting", "hosting>transit", "transit>isp", "isp>router", "router>client"],
    "client>peer": ["client>router", "router>internet", "internet>remote", "remote>peer"],
    "peer>client": ["peer>remote", "remote>internet", "internet>router", "router>client"],
    "peer>web": ["peer>remote", "remote>internet", "internet>web"],
    "web>peer": ["web>internet", "internet>remote", "remote>peer"],
    "peer>relay": ["peer>remote", "remote>internet", "internet>relay"],
    "relay>peer": ["relay>internet", "internet>remote", "remote>peer"],
  },
  ye = {
    internet: ["Internet", ""],
    client: ["Client", "192.168.1.10"],
    router: ["Router", "192.168.1.1"],
    dns: ["DNS Resolver", "8.8.8.8"],
    web: ["Web Server", "203.0.113.10"],
    root: ["Root Server", "198.41.0.4"],
    tld: [".com TLD Server", "192.5.6.30"],
    auth: ["Authoritative Server", "198.51.100.53"],
    mx: ["Mail Server", "198.51.100.25"],
    relay: ["Proxy", "192.0.2.80"],
    app: ["App Server", "10.0.0.20"],
    lan: ["File Server", "192.168.1.20"],
    isp: ["ISP Router", "AS 64500"],
    transit: ["Transit Router", "AS 64510"],
    hosting: ["Hosting Router", "AS 64511"],
    remote: ["Their Router", "198.51.100.200"],
    peer: ["Their Laptop", "192.168.0.23"],
    switch: ["Switch", "8 ports"],
    bng: ["Access Server", "198.51.100.1"],
    cam: ["IP Camera", "192.168.1.64"],
    stb: ["TV Box", "192.168.1.30"],
  },
  ow = {
    client: "Client",
    router: "Router",
    dns: "DNS Resolver",
    internet: "Internet",
    web: "Web Server",
    root: "Root Server",
    tld: ".com Server",
    auth: "Authoritative",
    mx: "Mail Server",
    relay: "Proxy",
    app: "App Server",
    lan: "Server",
    isp: "ISP Router",
    transit: "Transit",
    hosting: "Hosting",
    remote: "Their Router",
    peer: "Their Laptop",
    switch: "Switch",
    bng: "Access Server",
    cam: "Camera",
    stb: "TV Box",
  },
  wh = [728, 460],
  gh = [701, 185],
  aw = [812, 203],
  rw = [960, 300],
  iw = [1005, 430],
  lw = [960, 575],
  cw = [1010, 380],
  dw = [985, 300],
  hw = [330, 215],
  pw = [595, 430],
  uw = [755, 330],
  fw = [880, 430],
  mw = [985, 330],
  Sh = [1160, 430],
  yw = [262, 314],
  ww = [700, 462],
  gw = [330, 218],
  Sw = [324, 191],
  Ii = {
    client: [214, 446],
    dns: [701, 180],
    router: [440, 360],
    internet: [732, 458],
    web: [812, 206],
    root: [960, 296],
    tld: [1005, 426],
    auth: [960, 571],
    mx: [1010, 378],
    relay: [701, 180],
    app: [985, 303],
    lan: [330, 212],
    isp: [595, 451],
    transit: [755, 351],
    hosting: [880, 451],
    remote: [985, 351],
    peer: [1186, 430],
    switch: [282, 338],
    bng: [700, 483],
    cam: [332, 208],
    stb: [330, 200],
  },
  Tw = {
    client: { x: 205, y: 372, side: "top" },
    router: { x: 440, y: 290, side: "top" },
    web: { x: 758, y: 200, side: "left" },
    dns: { x: 662, y: 212, side: "left" },
    internet: { x: 732, y: 396, side: "top" },
    mx: { x: 955, y: 345, side: "left" },
    relay: { x: 662, y: 212, side: "left" },
    app: { x: 985, y: 226, side: "top" },
    lan: { x: 330, y: 160, side: "top" },
    isp: { x: 595, y: 396, side: "top" },
    transit: { x: 755, y: 262, side: "top" },
    hosting: { x: 880, y: 396, side: "top" },
    remote: { x: 985, y: 262, side: "top" },
    peer: { x: 1186, y: 350, side: "top" },
    switch: { x: 282, y: 300, side: "top" },
    bng: { x: 700, y: 427, side: "top" },
    cam: { x: 330, y: 158, side: "top" },
    stb: { x: 330, y: 132, side: "top" },
  },
  Th = {
    client: ["client"],
    local: ["client", "router"],
    lookup: ["client", "router", "internet", "dns"],
    root: ["client", "router", "internet", "dns", "root"],
    tld: ["client", "router", "internet", "dns", "root", "tld"],
    path: ["client", "router", "internet", "web"],
    mailhost: ["client", "router", "internet", "dns", "web"],
    servers: ["internet", "dns", "web", "mx"],
    relay: ["client", "router", "internet", "relay"],
    backend: ["internet", "web", "app"],
    office: ["client", "router", "lan"],
    bgp: ["isp", "transit", "hosting", "app"],
    route: ["client", "router", "isp", "transit", "hosting", "app"],
    call: ["client", "router", "internet", "relay", "web", "remote", "peer"],
    switched: ["client", "switch", "lan", "router"],
    uplink: ["client", "switch", "lan", "router", "isp"],
    access: ["client", "router", "bng"],
    line: ["router", "bng"],
    camera: ["client", "router", "cam"],
    tvbox: ["client", "switch", "stb", "router"],
    tvlink: ["client", "switch", "stb", "router", "isp"],
    sipserver: ["client", "router", "internet", "relay"],
    sip: ["client", "router", "internet", "relay", "remote", "peer"],
    full: [
      "client",
      "switch",
      "router",
      "lan",
      "cam",
      "stb",
      "isp",
      "bng",
      "transit",
      "hosting",
      "dns",
      "relay",
      "internet",
      "web",
      "app",
      "root",
      "tld",
      "auth",
      "mx",
      "remote",
      "peer",
    ],
  },
  Pe = (e, t, s, n, o = "start", a = "left-bottom") =>
    `<g class="node-label" data-origin="${a}"><text class="node-name" x="${e}" y="${t}" text-anchor="${o}">${S(s)}</text>` +
    (n ? `<text class="node-ip" x="${e}" y="${t + 18}" text-anchor="${o}">${n}</text>` : "") +
    "</g>";

function bw() {
  const e = (
    t,
  ) => `<marker id="head-${t}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6.2" markerHeight="6.2" orient="auto-start-reverse">
       <path d="M0,0.6 L10,5 L0,9.4 Z" fill="${gs[t]}"/></marker>`;
  return `<defs>
    ${Object.keys(gs).map(e).join("")}
    <pattern id="iso-grid" width="62.354" height="36" patternUnits="userSpaceOnUse" x="9" y="4">
      <path d="M0,0 L62.354,36 M62.354,0 L0,36" stroke="var(--k-line-e4eaf5)" stroke-width="1"/>
    </pattern>
    <!-- the grid fades into the panel towards the edges -->
    <radialGradient id="grid-vignette" gradientUnits="userSpaceOnUse" cx="${mh[0]}" cy="${mh[1]}" r="560">
      <stop offset="0" stop-color="var(--k-fill-fefeff)" stop-opacity="0"/>
      <stop offset="0.6" stop-color="var(--k-fill-fefeff)" stop-opacity="0.4"/>
      <stop offset="1" stop-color="var(--k-fill-fefeff)" stop-opacity="1"/>
    </radialGradient>
    <!-- soft ground shadows, darkest against the device -->
    <linearGradient id="shadow-fade" x1="0" y1="0.25" x2="1" y2="0.75">
      <stop offset="0" stop-color="var(--k-shadow-8d9ab3)" stop-opacity="0.3"/>
      <stop offset="1" stop-color="var(--k-shadow-8d9ab3)" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="shadow-round">
      <stop offset="0" stop-color="var(--k-shadow-8d9ab3)" stop-opacity="0.26"/>
      <stop offset="1" stop-color="var(--k-shadow-8d9ab3)" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="face-top" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="var(--k-fill-f8fbff)"/><stop offset="1" stop-color="var(--k-fill-e6eefc)"/>
    </linearGradient>
    <linearGradient id="face-left" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="var(--k-fill-eff5ff)"/><stop offset="1" stop-color="var(--k-fill-dae5fb)"/>
    </linearGradient>
    <linearGradient id="face-right" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="var(--k-fill-e0eafc)"/><stop offset="1" stop-color="var(--k-fill-c7d7f6)"/>
    </linearGradient>
  </defs>`;
}

const vw = `
  <g class="url-holder" transform="translate(60 334)"><g class="url-bar">
    <path d="M128 26 L140 58" class="url-leader"/>
    <rect class="url-box" width="168" height="26" rx="3"/>
    <g class="url-globe" transform="translate(9 6)">
      <circle cx="7" cy="7" r="6"/><ellipse cx="7" cy="7" rx="2.6" ry="6"/><path d="M1.4 5h11.2M1.4 9h11.2"/>
    </g>
    <g class="url-lock" transform="translate(10 5)">
      <path d="M3 7 V4.6 a3.5 3.5 0 0 1 7 0 V7"/><rect x="1" y="7" width="11" height="8" rx="1.6"/>
    </g>
    <text class="url-text" x="29" y="17.5"></text>
    <rect class="url-caret" x="29" y="6.5" width="1.6" height="13"/>
    <path class="url-check" d="M0 13.5 l3.5 3.5 l6.5 -7" pathLength="1"/>
  </g></g>`,
  Ae = (e, t) => `<g class="node" data-node="${e}">${t}</g>`;

function kw() {
  const e = Object.entries(aa)
    .map(([t, s]) => {
      const [n, o, a, r] = s.map((i) => i.toFixed(1));
      return `<path class="lane" data-lane="${t}" d="M${n},${o} L${a},${r}" marker-end="url(#head-idle)"/>`;
    })
    .join("");
  return `
  <svg class="network is-booting" viewBox="${sw.join(" ")}" preserveAspectRatio="xMidYMid meet" data-t-label="Network diagram" aria-label="${S("Network diagram")}">
    ${bw()}
    <rect ${yh} fill="url(#iso-grid)"/>
    <rect ${yh} fill="url(#grid-vignette)"/>
    <g class="lanes">${e}</g>
    <g class="pulse-layer"></g>
    ${Ae("internet", tw(...wh) + Pe(wh[0] - 2, 524, ...ye.internet, "start", "center-top"))}
    ${Ae("client", fh(240, 446) + Pe(73, 494, ...ye.client, "start", "right-top") + vw)}
    ${Ae("dns", to(...gh) + Pe(654, 160, ...ye.dns, "end", "right-bottom"))}
    ${Ae("web", Li(...aw) + Pe(773, 106, ...ye.web))}
    ${Ae("root", to(...rw) + Pe(925, 228, ...ye.root))}
    ${Ae("tld", to(...iw) + Pe(970, 360, ...ye.tld))}
    ${Ae("auth", to(...lw) + Pe(925, 505, ...ye.auth))}
    ${Ae("mx", Li(...cw) + Pe(968, 286, ...ye.mx))}
    ${Ae("relay", to(...gh) + Pe(654, 160, ...ye.relay, "end", "right-bottom"))}
    ${Ae("app", Li(...dw) + Pe(1046, 316, ...ye.app, "start", "left-top"))}
    ${Ae("lan", to(...hw) + Pe(288, 192, ...ye.lan, "end", "right-bottom"))}
    ${Ae("isp", eo(...pw, { antenna: !1 }) + Pe(562, 517, ...ye.isp, "start", "left-top"))}
    ${Ae("transit", eo(...uw, { antenna: !1 }) + Pe(690, 288, ...ye.transit, "start", "left-bottom"))}
    ${Ae("hosting", eo(...fw, { antenna: !1 }) + Pe(847, 517, ...ye.hosting, "start", "left-top"))}
    ${Ae("switch", Zy(...yw) + Pe(214, 300, ...ye.switch, "end", "right-bottom"))}
    ${Ae("bng", eo(...ww, { antenna: !1 }) + Pe(667, 549, ...ye.bng, "start", "left-top"))}
    ${Ae("cam", Jy(...gw) + Pe(282, 186, ...ye.cam, "end", "right-bottom"))}
    ${Ae("stb", ew(...Sw) + Pe(272, 170, ...ye.stb, "end", "right-bottom"))}
    ${Ae("peer", `<g transform="translate(${2 * Sh[0]} 0) scale(-1 1)">${fh(...Sh)}</g>` + Pe(1095, 525, ...ye.peer, "start", "left-top"))}
    <!-- drawn after the devices beside them, so their labels stay on top when labels grow on small panels -->
    ${Ae("router", eo(440, 339) + Pe(407, 426, ...ye.router, "start", "left-top"))}
    ${Ae("remote", eo(...mw) + Pe(1050, 330, ...ye.remote, "start", "left-top"))}
    <g class="packet-layer"></g>
    <g class="note-layer"></g>
  </svg>`;
}

const _s = { draw: 620, quick: 320, stagger: 160, note: 700 },
  Pw = [
    "client",
    "switch",
    "router",
    "lan",
    "cam",
    "stb",
    "isp",
    "bng",
    "transit",
    "hosting",
    "internet",
    "dns",
    "relay",
    "web",
    "app",
    "mx",
    "root",
    "tld",
    "auth",
    "remote",
    "peer",
  ],
  Aw = 3e3,
  Ew = 0.25,
  bh = 58,
  xw = 18,
  Cw = 9,
  $w = 30,
  vh = 30,
  Lw = 22,
  kh = 30,
  Iw = 30,
  Rw = 40,
  Ri = (e) => Math.round(e * 1e6) / 1e6;

function Du(e, t, s) {
  const n = e.latency?.[`${t}-${s}`] ?? e.latency?.[`${s}-${t}`];
  if (n === void 0) throw new Error(`${e.id}: no delay between ${t} and ${s}`);
  return n;
}

function Nw(e) {
  return e >= 3600
    ? `${+(e / 3600).toFixed(1)} h later`
    : e >= 60
      ? `${+(e / 60).toFixed(1)} min later`
      : `${e < 10 ? e.toFixed(2) : e.toFixed(1)} s later`;
}

function Dw(e) {
  const t = [];
  let s = 0,
    n = 0;
  e.steps.forEach((w, k) =>
    w.events.forEach((A) => {
      (A.type === "packet" && t.push({ type: "packet", p: A, step: k, index: s++ }),
        A.type === "stream" && A.packets.forEach((N) => t.push({ type: "packet", p: N, step: k, index: s++ })),
        A.type === "note" && t.push({ type: "note", e: A, step: k, index: n++ }));
    }),
  );
  const o = new Set(t.flatMap((w) => (w.type === "packet" ? [w.p.from, w.p.to] : []))),
    a = (e.lifelines ?? Pw).filter((w) => o.has(w)),
    r = t
      .filter((w) => w.type === "packet")
      .map((w, k) => {
        const { p: A } = w,
          N = Ri(parseFloat(A.row.time)),
          L = Du(e, A.from, A.to);
        return { ...w, k, sent: N, arrived: Ri(N + L) };
      }),
    i = t
      .map((w, k) => ({ it: w, i: k }))
      .filter(({ it: w }) => w.type === "note")
      .map(({ it: w, i: k }) => {
        const A = t.slice(0, k).findLast((O) => O.type === "packet"),
          N = t.slice(k + 1).find((O) => O.type === "packet"),
          L = A ? r.find((O) => O.index === A.index).arrived : 0,
          Q = N && N.step === w.step ? r.find((O) => O.index === N.index).sent : -1 / 0,
          ne = a.includes(w.e.at) ? w.e.at : null,
          be = A ? [A.p.from, A.p.to] : null;
        return { ...w, order: k, t: Math.max(L, Q), lane: ne, between: be };
      }),
    c = [
      ...r.flatMap((w) => [
        {
          t: w.sent,
          kind: 1,
          order: t.indexOf(t.find((k) => k.type === "packet" && k.index === w.index)),
          pk: w,
          end: "sent",
        },
        { t: w.arrived, kind: 0, order: w.k, pk: w, end: "arrived" },
      ]),
      ...i.map((w) => ({ t: w.t, kind: 0.5, order: w.order, n: w })),
    ].sort((w, k) => w.t - k.t || w.kind - k.kind || w.order - k.order),
    d = [],
    p = [];
  let u = Iw,
    y = null,
    T = -1 / 0,
    m = -1 / 0;
  for (const w of c) {
    if (y) {
      const A = Ri(w.t - y.t);
      A > Ew
        ? (p.push({ y: u + bh / 2, seconds: A }), (u += bh))
        : A > 0
          ? (u += Math.max(Cw, A * Aw))
          : w.kind === y.kind && w.kind === 0 && (u += xw);
    }
    w.kind === 1 && (u = Math.max(u, T + $w, m + Lw));
    const k = w.pk && w.end === "sent" ? w.pk.step : w.n ? w.n.step : null;
    (k !== null && !d.some((A) => A.step === k) && ((u += kh / 2), d.push({ step: k, y: u }), (u += kh / 2)),
      w.n
        ? ((u += vh / 2), (w.n.y = u), (m = u + 10), (u += vh / 2))
        : (w.pk[w.end === "sent" ? "ySent" : "yArrived"] = u),
      w.kind === 1 && (T = u),
      (y = w));
  }
  return { lifelines: a, packets: r, notes: i, steps: d, breaks: p, height: u + Rw };
}

let Mr = 1,
  fo = !1;

const Ko = new Set();

function ur(e) {
  ((e.playbackRate = Mr), fo && e.playState === "running" && e.pause(), !fo && e.playState === "paused" && e.play());
}

const wn = {
  get speed() {
    return Mr;
  },
  get paused() {
    return fo;
  },
  setSpeed(e) {
    ((Mr = e), Ko.forEach(ur));
  },
  pause() {
    ((fo = !0), Ko.forEach(ur));
  },
  resume() {
    ((fo = !1), Ko.forEach(ur));
  },
  track(e) {
    (Ko.add(e), ur(e));
    const t = () => Ko.delete(e);
    return (e.addEventListener("finish", t), e.addEventListener("cancel", t), e);
  },
};

function nt(e, t, s = () => {}) {
  return new Promise((n) => {
    let o = null,
      a = 0;
    const r = (i) => {
      if (t.cancelled) return n();
      (o !== null && !fo && (a += (i - o) * Mr), (o = i));
      const c = typeof e == "function" ? e() : e,
        d = c > 0 ? Math.max(0, Math.min(1, a / c)) : 1;
      (s(d), d < 1 ? requestAnimationFrame(r) : n());
    };
    requestAnimationFrame(r);
  });
}

const Se = (e, t) => nt(e, t),
  Ow = "http://www.w3.org/2000/svg",
  Pr = 78,
  Ph = 30,
  Mw = 124,
  qw = "M-3.2 -1 V-2.6 a3.2 3.2 0 0 1 6.4 0 V-1 M-4.4 -1 h8.8 v6.4 h-8.8 z";
