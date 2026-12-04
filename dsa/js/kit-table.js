/*
 * Iso.Table: a rows × cols table of small cubes filled in cell by cell (merge intervals and the
 * dynamic-programming lessons). Columns are labelled on the front face, rows by quiet tags.
 */
(function () {
  const K = Iso.K;
  const FLOOR = -30, BOX = { w: 44, d: 44, h: 26 }, COL = 55, ROWP = 82.5, PAD = 22, INSET = (COL - BOX.w) / 2;
  const DROP = { ease: 'drop', dur: 440, land: 0.12 }, POP = { from: { s: 0.3 }, ease: 'back', dur: 320 };

  function Table(grid, svg, { rows, cols, across, down }) {
    const w = 44 + cols * COL, d = 44 + (rows - 1) * ROWP + COL;
    const sc = Iso.Scene(grid, svg, { view: [0, 0, Math.round((w + d) * 0.9063 + 250), Math.round((w + d) * 0.4226 + 220)], origin: [Math.round(d * 0.9063 + 170), 140], floor: FLOOR, defs: K.DEFS });
    const cells = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) cells.push({ key: `${r},${c}`, row: r, col: c });
    const at = ({ row, col }) => ({ x: PAD + col * COL + INSET, y: PAD + row * ROWP + INSET, z: 0, g: 0, depth: 20 + row * cols + col });
    const top = cells.map((c) => `<path class="cell" d="${K.plate({ x: at(c).x - 3, y: at(c).y - 3, z: 30, w: BOX.w + 6, d: BOX.d + 6, r: 6 }).d}"/>`).join('');
    const face = across.map((a, i) => `<text class="t-face t-index" transform="${K.onFace.left(K.P(PAD + (i + 0.5) * COL, d, 15))}">${a}</text>`).join('');
    sc.add('table', { depth: 0, pivot: K.pivot({ w, d }), markup: K.slab({ w, d, h: 30, r: 14, top, face }) });
    down.forEach((name, i) => { const tw = Math.max(30, name.length * 7.2 + 20); sc.add('row-' + i, { className: 'tag tag--quiet tag--row', depth: 880, markup: K.tag({ lines: [name], dx: -tw - 22, dy: -13.5, w: tw }) }); });
    for (const { key } of cells) sc.add(key, { className: 'block', depth: 20, pivot: K.pivot(BOX), markup: K.block({ ...BOX, label: '', text: 't-value t-value--s' }), setText: K.tagText });
    sc.add('say', { className: 'tag tag--coral', depth: 910, markup: K.tag({ lines: [''], dx: -76, dy: -70, w: 152 }), setText: K.tagText });
    const shown = (id) => sc.get(id).props.o > 0.001;

    // st = { values: { 'r,c': text }, lit, found, dim, say: { at: 'r,c', text } }.
    function targets({ values = {}, lit = [], found = [], dim = [], say = null }, intro) {
      const start = intro ? 700 : 0, t = { table: { x: 0, y: 0, z: FLOOR, g: FLOOR, enter: { z: 150 }, ease: 'drop', dur: 600, land: 0.04 } };
      down.forEach((_, i) => (t['row-' + i] = { x: 0, y: PAD + i * ROWP + COL / 2, z: 0, ...POP, delay: start + i * 90 }));
      const fresh = cells.filter(({ key }) => values[key] !== undefined && !shown(key)), gap = intro || fresh.length > 6 ? 70 : 260;
      let end = start;
      for (const c of cells) {
        const { key } = c, a = sc.get(key);
        if (values[key] === undefined) { if (shown(key)) t[key] = { z: a.props.z + 50, o: 0, ease: 'in', dur: 300, cls: a.cls }; continue; }
        const to = { ...at(c), text: String(values[key]), cls: found.includes(key) ? 'is-found' : lit.includes(key) ? 'is-active' : dim.includes(key) ? 'is-out' : '' };
        if (shown(key)) { t[key] = { ...to, dur: 300 }; continue; }
        const when = start + 160 + fresh.indexOf(c) * gap;
        t[key] = { ...to, enter: { z: 110 }, ...DROP, delay: when };
        end = Math.max(end, when + DROP.dur);
      }
      if (say) {
        const [r, c] = say.at.split(',').map(Number), p = at({ row: r, col: c });
        const s = { x: p.x + BOX.w / 2, y: p.y + BOX.d / 2, z: BOX.h, text: say.text, ...POP, delay: end + 100 };
        t.say = shown('say') ? [{ o: 0, s: 0.3, ease: 'in', dur: 140 }, { ...s, delay: Math.max(0, s.delay - 140) }] : s;
      }
      return t;
    }
    return { show: (s, { intro = false } = {}) => sc.set(targets(s, intro)), destroy: sc.destroy };
  }

  Iso.Table = Table;
})();
