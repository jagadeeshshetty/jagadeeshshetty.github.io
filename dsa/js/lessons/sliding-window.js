(function () {
  const K = Iso.K, T = Iso.Strip;
  const VALUES = [4, 2, 7, 1, 8, 3, 6], SIZE = 3, SLIDE = 1500, GLIDE = { ease: 'inOut', dur: 520 };

  function scene(grid, svg) {
    const sc = Iso.Scene(grid, svg, { view: [0, 0, 640, 430], origin: [140, 86], floor: -30, defs: K.DEFS });
    const st = T.strip({ cells: VALUES.length });
    sc.add('strip', { depth: 0, pivot: st.pivot, markup: st.markup });
    sc.add('window', { className: 'window', depth: 2, props: { x0: 0, x1: 0, y0: 0 }, draw: T.band.draw, markup: T.band.markup });
    VALUES.forEach((v, i) => sc.add('b' + i, { className: 'block', depth: 20 + i, pivot: T.cubePivot, markup: T.cube(v) }));
    sc.add('say', { className: 'tag tag--coral', depth: 910, markup: K.tag({ lines: [''], dx: -62, dy: -54, w: 124 }), setText: K.tagText });
    sc.add('best', { className: 'tag', depth: 900, markup: K.tag({ lines: [''], dx: -34, dy: 16, w: 68 }), setText: K.tagText });
    const shown = (id) => sc.get(id).props.o > 0.001;
    const inside = (f, i) => i >= f.start && i < f.start + SIZE;
    const mid = (f) => f.start + Math.floor(SIZE / 2);

    // st = { frames: [{ start, say }], best: { start, sum }, recap }: window positions played in turn.
    function targets({ frames = [], best = null, recap = false }, intro) {
      const deal = intro ? 640 : 0, dealt = intro ? deal + (VALUES.length - 1) * 70 + T.DROP.dur : 0;
      const t = { strip: { x: 0, y: 0, ...T.SLAB_DROP } };
      const at = (k) => dealt + (intro ? 260 : 0) + k * SLIDE;
      VALUES.forEach((_, i) => {
        const id = 'b' + i, segs = [];
        let free = 0;
        if (!shown(id)) { segs.push({ ...T.cell(i), depth: 20 + i, enter: { z: 140 }, ...T.DROP, delay: deal + i * 70 }); free = deal + i * 70 + T.DROP.dur; }
        if (!frames.length) segs.push({ ...T.cell(i), depth: 20 + i, dur: 380 });
        frames.forEach((f, k) => {
          const on = inside(f, i), when = at(k) + (on ? 140 : 0);
          segs.push({ ...T.cell(i), z: on ? 12 : 0, depth: 20 + i, cls: on ? 'is-lifted is-active' : '', ease: on ? 'back' : 'inOut', dur: 380, delay: Math.max(0, when - free) });
          free = Math.max(free, when) + 380;
        });
        t[id] = segs;
      });
      if (frames.length) {
        const fresh = !shown('window');
        let free = 0;
        t.window = frames.map((f, k) => {
          const span = T.band.span(f.start, f.start + SIZE - 1);
          const seg = { ...span, y0: 0, ...GLIDE, delay: Math.max(0, at(k) - free), ...(k === 0 && fresh && { from: { x1: span.x0 + 8 }, ease: 'out' }) };
          free = Math.max(free, at(k)) + GLIDE.dur;
          return seg;
        });
        free = 0;
        const said = shown('say');
        t.say = frames.map((f, k) => {
          const first = k === 0 && !said;
          const how = first ? { ...T.POP, delay: at(0) + 380 } : { ...GLIDE, delay: Math.max(0, at(k) - free) };
          free = first ? at(0) + 380 + T.POP.dur : Math.max(free, at(k)) + GLIDE.dur;
          return { ...T.top(T.cell(mid(f)), 12), text: f.say, ...how };
        });
      }
      if (best) {
        const when = frames.length ? at(frames.length - 1) + GLIDE.dur : 0, to = { ...T.under(best.start + Math.floor(SIZE / 2)), text: `best ${best.sum}` };
        t.best = shown('best') ? { ...to, ...GLIDE, delay: when } : { ...to, ...T.POP, delay: when + 200 };
      }
      if (recap) VALUES.forEach((_, i) => { const s = t['b' + i]; s[0] = { ...s[0], fx: [{ type: 'hop', at: 260 + i * 110, amp: 9, dur: 300 }] }; });
      return t;
    }
    return { show: (s, { intro = false } = {}) => sc.set(targets(s, intro)), destroy: sc.destroy };
  }

  const facts = (sums, note) => {
    const top = Math.max(...sums);
    return {
      rows: [
        { k: 'Sums so far', chips: sums.length ? sums.map((s) => ({ text: s, tone: s === top ? 'best' : '' })) : [{ text: 'none yet', tone: 'quiet' }] },
        { k: 'Best', v: sums.length ? top : '–', active: sums.length > 0 },
      ],
      note,
    };
  };

  Lessons['sliding-window'] = {
    scene,
    side: { kind: 'facts', title: 'Window sums' },
    code: `
best_run(a, k):
    sum ← total of the first k items
    best ← sum
    for each step to the right:
        sum ← sum − the item leaving
        sum ← sum + the item arriving
        if sum > best: best ← sum
    return best
`,
    steps: [
      {
        label: 'Best run of three', chip: 'Problem',
        body: ['Seven numbers in a row. Which three <em>side by side</em> have the largest total?', 'You could total every run of three from scratch. But each run shares two numbers with the one before it, so most of that adding is repeated work.'],
        note: { label: 'Picture it', icon: 'bulb', text: 'A frame three cells wide, sliding along the row.' },
        state: {}, facts: facts([]),
      },
      {
        label: 'The first window', chip: 'Start',
        body: ['Lay the window over the first three values and add them up the normal way.', '4 + 2 + 7 = 13. It’s the best so far, simply because it’s the only one so far.'],
        lines: [2, 3], state: { frames: [{ start: 0, say: '4 + 2 + 7 = 13' }], best: { start: 0, sum: 13 } }, facts: facts([13]),
      },
      {
        label: 'Slide, don’t start over', chip: 'Slide',
        body: ['Shift the window one cell to the right. One value drops out on the left and one comes in on the right; the two in the middle are already counted.', 'So take the old sum, subtract what left and add what arrived: 13 − 4 + 1 = 10.'],
        note: { label: 'Notice', icon: 'bulb', text: 'Two operations per slide, however wide the window is.' },
        lines: [5, 6], state: { frames: [{ start: 1, say: '13 − 4 + 1 = 10' }], best: { start: 0, sum: 13 } }, facts: facts([13, 10]),
      },
      {
        label: 'Keep the best', chip: 'Slide',
        body: ['Slide again: 10 − 2 + 8 = 16.', 'That beats 13, so it becomes the new best.'],
        lines: [7], state: { frames: [{ start: 2, say: '10 − 2 + 8 = 16' }], best: { start: 2, sum: 16 } }, facts: facts([13, 10, 16]),
      },
      {
        label: 'To the end', chip: 'Slide',
        body: ['Two more slides reach the end of the row: 12, then 17.', 'The best run of three is 8, 3, 6.'],
        lines: [4, 5, 6, 7], state: { frames: [{ start: 3, say: '16 − 7 + 3 = 12' }, { start: 4, say: '12 − 1 + 6 = 17' }], best: { start: 4, sum: 17 } }, facts: facts([13, 10, 16, 12, 17]),
      },
      {
        label: 'Why it is fast', chip: 'Cost',
        body: ['Each value entered the window once and left it once. That’s all the work there was: <strong>O(n)</strong>.', 'Totalling every run from scratch would be O(n × k), and worse the wider the window.'],
        note: { label: 'Elsewhere', icon: 'bulb', text: 'The same idea finds the longest stretch of text with no repeated letter, where the window grows and shrinks.' },
        state: { frames: [{ start: 4, say: '12 − 1 + 6 = 17' }], best: { start: 4, sum: 17 }, recap: true }, facts: facts([13, 10, 16, 12, 17], 'Seven values, five windows, four slides.'),
      },
    ],
  };
})();
