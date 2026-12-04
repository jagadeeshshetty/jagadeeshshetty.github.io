/*
 * Iso.Strip: the cell strip shared by array-like Scene lessons (dynamic arrays, two pointers,
 * sliding window, prefix sums, …). A strip of n cells is 68.75 per cell plus 20.625 of margin each
 * side, 137.5 deep and 30 high; it sits with its top at z = 0 (so the actor is placed at z = -30).
 */
(function () {
  const K = Iso.K;
  const PITCH = 68.75, PAD = 20.625, ROW = 34.375, DEPTH = 137.5;
  const BOX = { w: 55, d: 55, h: 44 }, INSET = (PITCH - BOX.w) / 2;
  const DROP = { ease: 'drop', dur: 480, land: 0.11 };   // a cube falling into place
  const POP = { from: { s: 0.3 }, ease: 'back', dur: 400 }; // a tag popping in
  const SLAB_DROP = { z: -30, g: -30, enter: { z: 150 }, ease: 'drop', dur: 600, land: 0.04 };
  const width = (n) => n * PITCH + PAD * 2;
  const cubePivot = K.pivot(BOX);

  // Strip markup for n cells; face(i) gives the label under cell i.
  function strip({ cells, face = (i) => i }) {
    const w = width(cells);
    const top = Array.from({ length: cells }, (_, i) => `<path class="cell" d="${K.plate({ x: PAD + i * PITCH + 3, y: ROW + 3, z: 30, w: 62.75, d: 62.75, r: 6 }).d}"/>`).join('');
    const labels = Array.from({ length: cells }, (_, i) => `<text class="t-face t-index" transform="${K.onFace.left(K.P(PAD + (i + 0.5) * PITCH, DEPTH, 15))}">${face(i)}</text>`).join('');
    return { w, markup: K.slab({ w, d: DEPTH, h: 30, r: 14, top, face: labels }), pivot: K.pivot({ w, d: DEPTH }) };
  }
  // Re-class the index labels: fn(i) → extra classes.
  const markIndex = (el, fn) => el.querySelectorAll('.t-index').forEach((t, i) => t.setAttribute('class', `t-face t-index ${fn(i)}`.trim()));
  // Where a cube in cell i sits, on a strip placed at (dx, dy).
  const cell = (i, dx = 0, dy = 0) => ({ x: dx + PAD + i * PITCH + INSET, y: dy + ROW + INSET, z: 0, g: 0 });
  // Top centre of a cube placed at p, lifted by `up`.
  const top = (p, up = 0) => ({ x: p.x + BOX.w / 2, y: p.y + BOX.d / 2, z: BOX.h + up });
  // Under the front edge of cell i (for name tags hanging below the strip).
  const under = (i, dx = 0, dy = 0) => ({ x: dx + PAD + (i + 0.5) * PITCH, y: dy + DEPTH, z: -30 });
  const cube = (label, text = 't-value t-value--m') => K.block({ ...BOX, label, text });
  // A hatched band in front of a run of cells (sliding windows, ranges).
  const band = {
    markup: '<path class="f-blush"/><path fill="url(#sc-hatch-band-bold)"/><path class="window__rim"/>',
    draw({ x0, x1, y0 = 0 }, el, { iso }) {
      const y = y0 + ROW + PITCH + 8;
      const d = K.path([iso.project(x0, y, 0), iso.project(x1, y, 0), iso.project(x1, y + 16, 0), iso.project(x0, y + 16, 0)]);
      for (const c of el.children) c.setAttribute('d', d);
    },
    span: (a, b, dx = 0) => ({ x0: dx + PAD + a * PITCH + 3, x1: dx + PAD + (b + 1) * PITCH - 3 }),
  };
  // The dark socket on top of a pointer cube.
  function socket() {
    const [x, y] = K.P(BOX.w / 2, BOX.d / 2, BOX.h), r = 5 * Math.SQRT2;
    return `<ellipse class="node__socket" cx="${K.r2(x)}" cy="${K.r2(y)}" rx="${K.r2(r * K.C)}" ry="${K.r2(r * K.S)}"/>`;
  }

  Iso.Strip = { PITCH, PAD, ROW, DEPTH, BOX, INSET, DROP, POP, SLAB_DROP, width, cubePivot, strip, markIndex, cell, top, under, cube, band, socket };
})();
