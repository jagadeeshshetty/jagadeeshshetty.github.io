/*
 * Iso.K: shapes for Iso.Scene lessons. Everything is drawn around the actor's own origin, with
 * boxes given by their back corner { x, y, z, w, d, h, r } (x runs right-down, y left-down).
 */
(function () {
  const DEG = Math.PI / 180, C = Math.cos(25 * DEG), S = Math.sin(25 * DEG), CELL = 27.5;
  const r2 = (v) => Math.round(v * 100) / 100;
  const P = (x, y, z = 0) => [(x - y) * C, (x + y) * S - z];
  const path = (pts, close = true) => 'M' + pts.map(([x, y]) => `${r2(x)} ${r2(y)}`).join('L') + (close ? 'Z' : '');
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // Rounded rectangle outline in plan, split into the screen-left run, the screen-right run and the back.
  function arc(cx, cy, r, a0, a1, n) {
    if (!r) return [[cx, cy]];
    const pts = [];
    for (let i = 0; i <= n; i++) { const t = (a0 + ((a1 - a0) * i) / n) * DEG; pts.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]); }
    return pts;
  }
  function outline({ x, y, w, d, r = 0 }) {
    const x0 = x, x1 = x + w, y0 = y, y1 = y + d;
    const L = (a, b) => arc(x0 + r, y1 - r, r, a, b, 5), F = (a, b) => arc(x1 - r, y1 - r, r, a, b, 5);
    const R = (a, b) => arc(x1 - r, y0 + r, r, a, b, 5), B = (a, b) => arc(x0 + r, y0 + r, r, a, b, 10);
    return { left: [...L(135, 90), ...F(90, 45)], right: [...F(45, 0), ...R(0, -45)], back: [...R(-45, -90), ...B(-90, -180), ...L(180, 135)] };
  }
  const lift = (pts, z, pr = P) => pts.map(([x, y]) => pr(x, y, z));

  function plate(o, pr = P) {
    const s = outline(o), pts = lift([...s.left, ...s.right, ...s.back], o.z || 0, pr);
    return { points: pts, d: path(pts) };
  }
  function prism(o, pr = P) {
    const { x, y, z = 0, w, d, h, r = 0 } = o, s = outline({ x, y, w, d, r }), top = z + h;
    const lt = lift(s.left, top, pr), lb = lift(s.left, z, pr), rt = lift(s.right, top, pr), rb = lift(s.right, z, pr), bt = lift(s.back, top, pr);
    const all = [...lt, ...rt, ...bt], leftF = [...lt, ...lb.slice().reverse()], rightF = [...rt, ...rb.slice().reverse()], n = rt.length - 1;
    return {
      top: { points: all, d: path(all) }, left: { points: leftF, d: path(leftF) }, right: { points: rightF, d: path(rightF) },
      base: path([...lb, ...rb], false), crown: path([...bt, ...lt], false), rim: path(rt, false),
      edges: { left: path([lt[0], lb[0]], false), front: path([rt[0], rb[0]], false), right: path([rt[n], rb[n]], false) },
      center: { top: pr(x + w / 2, y + d / 2, top), left: pr(x + w / 2, y + d, z + h / 2), right: pr(x + w, y + d / 2, z + h / 2) },
    };
  }
  // Text transforms that lay text flat on a face, centred on a projected point.
  const onFace = {
    left: ([x, y]) => `matrix(${r2(C)} ${r2(S)} 0 1 ${r2(x)} ${r2(y)})`,
    right: ([x, y]) => `matrix(${r2(C)} ${r2(-S)} 0 1 ${r2(x)} ${r2(y)})`,
    top: ([x, y]) => `matrix(${r2(C)} ${r2(-S)} ${r2(C)} ${r2(S)} ${r2(x)} ${r2(y)})`,
  };

  const DEFS = `<filter id="sc-soft" x="-20%" y="-30%" width="140%" height="160%"><feGaussianBlur stdDeviation="2.4"/></filter>
    <pattern id="sc-hatch-dense" width="4.3" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><rect class="p-coral" width="2.95" height="8"/></pattern>
    <pattern id="sc-hatch-wide" width="6.4" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><rect class="p-coral" width="3" height="8"/></pattern>
    <pattern id="sc-hatch-band" width="4.4" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(-38)"><rect class="p-coral" x="1.45" width="1.5" height="8"/></pattern>
    <pattern id="sc-hatch-band-bold" width="4.4" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(-38)"><rect class="p-coral" x="0.75" width="2.9" height="8"/></pattern>`;

  const hatched = (d, kind, base = 'f-blush') => (base ? `<path class="${base}" d="${d}"/>` : '') + `<path d="${d}" fill="url(#sc-hatch-${kind})"/>`;
  const groundShadow = ({ w, d, r = 0 }) => `<path class="shadow" filter="url(#sc-soft)" d="${plate({ x: 0, y: 0, w, d, r }).d}"/>`;
  const pivot = ({ w, d }) => P(w / 2, d / 2, 0); // bottom centre, for squash and pop
  const sideFace = (d) => `<path class="block__side" d="${d}"/><path class="block__hatch" d="${d}" fill="url(#sc-hatch-dense)"/>`;

  // A value cube with its corner at the origin; label on the left face.
  function block({ w, d, h, label = '', text = 't-value' }) {
    const p = prism({ x: 0, y: 0, w, d, h });
    return groundShadow({ w, d }) +
      `<path class="block__shadow" d="${p.base}"/><path class="block__face" d="${p.left.d}"/>${sideFace(p.right.d)}` +
      `<path class="block__top" d="${p.top.d}"/><path class="block__rim" d="${p.top.d}"/>` +
      `<path class="s-ink" d="${p.base}"/><path class="s-ink" d="${p.edges.left}"/><path class="s-ink" d="${p.edges.front}"/><path class="s-ink" d="${p.edges.right}"/>` +
      `<text class="t-face ${text}" transform="${onFace.left(p.center.left)}">${T(label)}</text>`;
  }
  // A fixed slab (platform, tray, strip) with a label on its dark face. top/face: extra markup.
  function slab({ w, d, h, r = 0, label = '', text = 't-plate', top = '', face = '' }) {
    const p = prism({ x: 0, y: 0, w, d, h, r });
    return `<path class="shadow" filter="url(#sc-soft)" d="${plate({ x: 0, y: 0, w, d, r }).d}"/>` + hatched(p.right.d, 'wide') +
      `<path class="f-ink" d="${p.left.d}"/><path class="f-top" d="${p.top.d}"/>${top}` +
      `<path class="s-ink" d="${p.crown}"/><path class="s-ink s-stitch" d="${p.rim}"/><path class="s-ink" d="${p.base}"/>` +
      `<path class="s-ink" d="${p.edges.left}"/><path class="s-ink" d="${p.edges.right}"/>` +
      (face || `<text class="t-face ${text}" transform="${onFace.left(p.center.left)}">${T(label)}</text>`);
  }
  // A slab whose size changes: markup with named parts, then sizeSlab(el, box) each frame.
  const slabParts = ({ label = '', text = 't-plate' } = {}) =>
    '<path class="shadow" filter="url(#sc-soft)" data-part="ground"/><path class="f-blush" data-part="right"/><path fill="url(#sc-hatch-wide)" data-part="right"/>' +
    '<path class="f-ink" data-part="left"/><path class="f-top" data-part="top"/><path class="s-ink" data-part="crown"/><path class="s-ink s-stitch" data-part="rim"/>' +
    '<path class="s-ink" data-part="base"/><path class="s-ink" data-part="edge-left"/><path class="s-ink" data-part="edge-right"/>' +
    (label ? `<text class="t-face ${text}" data-part="label">${T(label)}</text>` : '');
  function sizeSlab(el, { x = 0, y = 0, w, d, h, r = 0 }) {
    const parts = (el.slabParts ??= [...el.querySelectorAll('[data-part]')]);
    const rr = Math.min(r, w / 2, d / 2), p = prism({ x, y, w, d, h, r: rr });
    const v = { ground: plate({ x, y, w, d, r: rr }).d, right: p.right.d, left: p.left.d, top: p.top.d, crown: p.crown, rim: p.rim, base: p.base, 'edge-left': p.edges.left, 'edge-right': p.edges.right };
    for (const e of parts) { const k = e.dataset.part; if (k === 'label') e.setAttribute('transform', onFace.left(p.center.left)); else e.setAttribute('d', v[k]); }
  }
  // Hatched band on a surface.
  const band = ({ x, y, z, w, d, r = 2, bold = false, base = null }) => hatched(plate({ x, y, z, w, d, r }).d, bold ? 'band-bold' : 'band', base);
  // Dashed wire box (four uprights and a lid), corner at the origin.
  function guide({ w, d, h }) {
    const up = (x, y) => path([P(x, y, h), P(x, y, 0)], false);
    return [up(0, 0), plate({ x: 0, y: 0, z: h, w, d }).d, up(0, d), up(w, 0)];
  }
  // Flat feed arrow along x at height z, from x = from to x = to (tip).
  function feed({ from, to, y, z }) {
    const a = P(from, y, z), b = P(to, y, z), u = [C, S], n = [-S, C], c = [b[0] - u[0] * 19, b[1] - u[1] * 19];
    const head = [b, [c[0] + n[0] * 10, c[1] + n[1] * 10], [c[0] - n[0] * 10, c[1] - n[1] * 10]];
    return `<g class="feed"><path class="s-arrow" d="${path([a, c], false)}"/><path class="f-ink s-ink" d="${path(head)}"/></g>`;
  }

  // Pointer arrow between two projected points (line plus a 10.5-long head).
  function aim(el, a, b) {
    const [line, head] = el.children, len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (!(len >= 2)) { line.setAttribute('d', ''); head.setAttribute('d', ''); return; }
    const ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len, k = Math.min(10.5, len), bx = b[0] - ux * k, by = b[1] - uy * k;
    line.setAttribute('d', `M${r2(a[0])} ${r2(a[1])}L${r2(bx)} ${r2(by)}`);
    head.setAttribute('d', `M${r2(b[0])} ${r2(b[1])}L${r2(bx - uy * 4.8)} ${r2(by + ux * 4.8)}L${r2(bx + uy * 4.8)} ${r2(by - ux * 4.8)}Z`);
  }
  // Actor options for an arrow tweened by props x1,y1,z1 → x2,y2,z2.
  const pointer = {
    markup: '<path class="ptr__line"/><path class="ptr__head"/>',
    draw(p, el, { iso }) { aim(el, iso.project(p.x1, p.y1, p.z1), iso.project(p.x2, p.y2, p.z2)); },
  };

  /* ---------- Tags ---------- */
  let ctx2d = null, lang = null;
  function measure(t) {
    if (!t) return 0;
    ctx2d ??= document.createElement('canvas').getContext('2d');
    const root = document.documentElement;
    if (lang !== root.lang + '|' + document.body?.style.fontFamily) {
      lang = root.lang + '|' + document.body?.style.fontFamily;
      ctx2d.font = `500 12.5px ${getComputedStyle(document.body).fontFamily}`;
    }
    return ctx2d.measureText(t).width;
  }
  // Widen the box if the text needs it, keeping where it sits relative to the dot.
  function widen(dx, w, lines) {
    const need = Math.ceil(Math.max(0, ...lines.map(measure)) + 22);
    return need <= w ? { dx, w } : { dx: Math.round((need / w) * dx * 10) / 10, w: need };
  }
  const leadEnd = (dx, dy, w, h) => [Math.min(Math.max(0, dx + 10), dx + w - 10), dy + h <= 0 ? dy + h : dy >= 0 ? dy : 0];
  // A label box at (dx, dy) from the actor's origin, with a leader from a dot at the origin.
  function tag({ lines, dx, dy, w, lead = true }) {
    lines = lines.map((t) => T(t));
    const h = lines.length > 1 ? 44 : 27, f = widen(dx, w, lines), [lx, ly] = leadEnd(f.dx, dy, f.w, h);
    const text = lines.map((t, i) => `<text class="t-tag" x="${f.dx + f.w / 2}" y="${dy + (lines.length > 1 ? 15 + i * 15.5 : h / 2 + 0.5)}">${t}</text>`).join('');
    return (lead ? `<path class="s-lead" d="M0 0L${lx} ${ly}"/><circle class="tag__dot" r="4"/>` : '') +
      `<rect class="tag__box" x="${f.dx}" y="${dy}" width="${f.w}" height="${h}" rx="7" data-dx="${dx}" data-w="${w}"/>${text}`;
  }
  function refit(el) {
    const box = el.querySelector('.tag__box'), texts = [...el.querySelectorAll('.t-tag')];
    if (!box || !texts.length) return;
    const dy = +box.getAttribute('y'), h = +box.getAttribute('height'), f = widen(+box.dataset.dx, +box.dataset.w, texts.map((t) => t.textContent));
    box.setAttribute('x', f.dx); box.setAttribute('width', f.w);
    for (const t of texts) t.setAttribute('x', f.dx + f.w / 2);
    const lead = el.querySelector('.s-lead');
    if (lead) { const [lx, ly] = leadEnd(f.dx, dy, f.w, h); lead.setAttribute('d', `M0 0L${lx} ${ly}`); }
  }
  // setText for single-line tags.
  function tagText(t, el) { el.querySelector('text').textContent = T(t); refit(el); }
  // Common tag placements: { lines, dx, dy, w }.
  const TAG = {
    up: (w = 74) => ({ dx: -w / 2, dy: -54, w }), down: (w = 60) => ({ dx: -w / 2, dy: 16, w }),
    left: (w = 74) => ({ dx: -34 - w, dy: -13.5, w }), right: (w = 74) => ({ dx: 20, dy: -13.5, w }),
  };

  Iso.K = { CELL, C, S, P, r2, path, esc, outline, plate, prism, onFace, DEFS, hatched, groundShadow, pivot, sideFace, block, slab, slabParts, sizeSlab, band, guide, feed, aim, pointer, tag, refit, tagText, TAG };
  Iso.plateD = (o, pr) => plate(o, pr).d;
})();
