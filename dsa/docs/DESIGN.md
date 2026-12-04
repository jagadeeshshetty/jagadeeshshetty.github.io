# Design philosophy

These rules hold Easy DSA together. Each new lesson follows them, and a change that breaks one needs a good reason, written down here.

## 1. Fidelity to the reference

The reference is [Byte-Sized Algorithms](https://byte-sized-algorithms.vercel.app/). We match its layout, data, drawings, animation timings and feel down to small details.

- **Measure, don't guess.** Timings and geometry come from recording the original in a browser: each actor's transform and opacity frame by frame, keyed by its `data-actor`. Where we could not measure (for example, stepping backward in Arrays and Stacks), we extrapolate from the measured rules and say so in [PROGRESS.md](../PROGRESS.md).
- **Copy the structure and step text, not the brand.** Step titles, bodies and notes follow the reference (the user's choice, 2026-12-04). The brand is "Easy DSA", not the original's name or designer credit.
- **Within one click of the original.** Measured timings agree within roughly 20–60 ms, which is click latency.

## 2. Visual language

- **Warm paper, ink and one accent.** The page is warm off-white paper (`--paper`), text is near-black ink in four strengths (`--ink` … `--ink-4`), and the only accent is coral (`--coral` and its tints). Highlights, the "current" state and the read marker are coral. Everything else stays neutral.
- **Tokens only.** Every colour is a CSS custom property in [css/styles.css](../css/styles.css), with a dark-mode value under `:root[data-theme="dark"]`. Scene SVG uses classes (`.block__top`, `.plat`, `.t-index`…), never hard-coded fills, so the theme and the CSS transitions work everywhere.
- **Isometric objects on a floor grid.** The world is a 25° dimetric projection (`Iso.P(a, b, z)`) on a 27.5-unit grid (`Iso.CELL`). Objects are soft, rounded slabs and blocks with a top, a front face and a side, a contact shadow and an ink outline. Sizes snap to grid cells.
- **Labels are tags.** Explanations in the scene are small pill tags with a leader line (`Iso.tag`), never free-floating text.
- **Calm chrome.** The page has cards with hairline borders, generous padding, small eyebrow headings and monospace pseudocode on a dark panel. The illustration is the loudest thing on the page.

## 3. Motion language

The illustration is the explanation. Motion has to show exactly what the step's text says, in the order the text says it.

- **Persist, then diff.** A step does not redraw the scene. Every object has a stable key. Objects that stay on stage stay put and animate only what changed. New keys enter. Keys that are gone exit. Never replay the build-in on a step change.
- **One thing at a time.** Changes are sequenced, not simultaneous. In Arrays, the old state clears first, then the shifts run one after another, and the new value drops in last. In Big-O, the camera zooms out before things grow, and zooms in after they shrink.
- **Physical, not floaty.** Things fall under gravity (`g` ≈ 0.001 units/ms²) and land with a short damped squash. Hops follow an arc. Lifted objects bob slowly (±2.8 over 3.2 s). Tags pop with a slight overshoot (`backOut`).
- **Colour changes are CSS, motion is JS.** Fills and strokes change by swapping a class and letting CSS transitions run (.3–.5 s). Position, scale and opacity come from the Stage's frame loop. Keep the two apart. Patch kept nodes' attributes in place so the transitions can run.
- **Causality in the timing.** A state change happens when its cause arrives: a stack block turns "covered" just as the block above lands, and a read tag pops after the marker reaches its cell.
- **Back is a real reverse.** Going back plays a sensible reverse (exits rise and fade, shifts run the other way). It never snaps or rebuilds.
- **Respect reduced motion.** Under `prefers-reduced-motion`, every step jumps to its end state and the hover bob stops.

## 4. Code philosophy

- **Vanilla and self-contained.** No framework, build step, package manager or CDN. Fonts are not bundled; the stack falls back to the system UI font.
- **Smallest complete change.** Reuse `Iso` helpers and the Stage spec before writing anything new. If a lesson needs a new motion, add it once to the Stage as a spec field, not inside the lesson.
- **Lessons are data plus one function.** A lesson file registers `Lessons[id] = { build, steps, code, side? }`. Each step holds a plain `state` object. `build(state, prevState)` returns the actors (and their timing specs) for that step. `prevState` is `null` on a fresh build. The lesson never touches the DOM.
- **One engine.** `Iso.Stage` owns the DOM, the camera, the frame loop and interruption: a new click mid-animation cancels the old one cleanly. `app.js` owns the page. Lessons own choreography.
- **Comments say why.** A timing constant gets a short comment saying where it came from ("measured: …").
- **Verify in the browser.** Every step, forward and backward, jumps out of order and rapid clicking, with no console errors, no duplicate keys and nothing left half-drawn.
