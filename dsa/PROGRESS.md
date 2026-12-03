# Progress

This is the project's memory. **Read it before starting work, and update it before you finish.** Every lesson adds an entry to the lesson log and lists any new reusable pattern. The next lesson then starts from everything already built, instead of rebuilding it.

Last updated: 2026-12-03

## Status

| # | Lesson | File | Steps | Status |
| --- | --- | --- | --- | --- |
| 1 | Big-O Notation | [js/lessons/big-o.js](js/lessons/big-o.js) | 7 | Done; transitions measured against the reference |
| 2 | Arrays | [js/lessons/arrays.js](js/lessons/arrays.js) | 6 | Done; forward transitions measured, backward ones extrapolated |
| 3 | Stacks | [js/lessons/stacks.js](js/lessons/stacks.js) | 6 | Done; forward transitions measured, backward ones extrapolated |

The other 83 lessons in [js/course.js](js/course.js) are listed in the tree but not built.

## Shared foundation (built once, reused by every lesson)

**Page ([index.html](index.html), [js/app.js](js/app.js), [css/styles.css](css/styles.css))**
- Hash routing `#/<lesson-id>/<step>`; the course tree with search, "soon" rows and a progress meter; the chapter "stairs" badge.
- Step rail, step card (chip, title, body, note), Back and "Next: \<label>" buttons; Next on the last step goes to the next built lesson.
- Pseudocode panel with highlighted lines per step (`focus: [from, to]`).
- Optional side card per lesson (`side: { kind, title }` + per-step `facts`).
- Light/dark theme via tokens; ←/→ to step; ⌘K to search.

**Isometric kit ([js/iso.js](js/iso.js), `window.Iso`)**
- Projection `P(a, b, z)`, grid `CELL` = 27.5, `outline`/`rect` geometry.
- Shapes: `slab` (platforms/strips), `slabShadow`, `plate` (inset cells), `block` (value cubes) and `blockShadow`, `faceText` (text painted on a face), `tag` (pill label with leader, directions left/up/down/upleft/upright).
- `EASE`: linear, inQuad, outCubic, inOutQuad, inOutCubic, backOut.

**Stage engine (`Iso.Stage`)**: keyed diff between steps. See the spec comment above `stateAt` in iso.js.
- Enters (new keys only): `drop`, `hover` (hang above, drop on cue), `pop`, `grow`, `fade`, `slide`.
- Kept keys: `move` (slide or arc hop with squash), `lift` + bob, `unlift`, `ride` (vertical keyframes), `waves`, `pulses`, `shocks`, `blink`, `morph` (redraw from parameters).
- `clsAt` / `swapAt` defer a class or drawing change until the cause arrives; `cls0` gives a new node its first class.
- Exits: `rise` or `fade`, per key, through `play(actors, { exits })`.
- Camera: fits the scene; `cam: { at, dur }` times the zoom.
- Handles interruption (a click mid-animation), resize and reduced motion.

## Lesson log

### 1. Big-O Notation (`big-o`)
- **Scene:** four platforms in a row: O(n²), O(n), O(log n) and O(1). Each holds one cube per step an algorithm of that kind takes at size n. A count tag rides each platform's edge, and an "n = N" tag sits on top.
- **State:** `{ n: 2|4|8, focus? }`. Steps: n = 2 → 4 → 8, then four focus steps (constant, logarithmic, linear, quadratic) that grey out the other platforms.
- **Patterns introduced:**
  - **Grow in place:** a platform `morph` resizes it while the count text lerps.
  - **Camera ordering:** zoom out *before* growth (at 50 ms); zoom in *after* shrinking (at 1050 ms).
  - **Ring-ordered drops:** new cubes drop in waves from the centre outwards (`805 + ring·55`).
  - **Focus by class:** non-focused actors get a muted class; CSS fades them over .4 s.
  - **Key by meaning:** grid cubes are keyed by position, the log column by index, so only the real additions enter.

### 2. Arrays (`arrays`)
- **Scene:** a 7-cell strip with indices painted on its front edge; value blocks keyed `'v' + value`.
- **State:** `{ vals, read?, full? }`. Steps: rest → read a[3] → insert 15 at 2 → remove 12 → append 40 → append 52 (full).
- **Patterns introduced:**
  - **Clear, then act:** exits rise first (23 ms), then moves start (435 ms, or 460 ms after exits).
  - **Ordered shifts:** movers go one at a time, 305 ms apart, starting from the side they move towards (right shifts from the end).
  - **Hover-then-drop insert:** the new value hangs above its cell and drops once the gap is free (`max(740, movesEnd + 140)`).
  - **Reader marker:** a coral dot pops on cell 0, hops in one arc to the target, then the block lifts and bobs, then the tag pops.
  - **Full wave:** a ripple of small hops along the row, then a "full" tag.

### 3. Stacks (`stacks`)
- **Scene:** a platform with an evenodd ring plate, an inbox tray, an outbox tray, feed-in and feed-out arrows, a guide, a "LIFO" label and an ops table. Blocks are keyed `'b' + value`; call-stack frames are keyed `'f' + n`.
- **State:** `{ stack, inbox?, outbox?, active?, peek?, popped?, words? }`. Steps: rest with 40 waiting → push → top() → pop 40 → pop 30 → call stack.
- **Patterns introduced:**
  - **Hop between places:** an arc hop (700 ms, arc 64, squash .11) from tray to pile and back.
  - **Cause-timed classes:** the block below turns "covered" 30 ms before the one above lands, and gets a shock on landing.
  - **Feed nudge:** an arrow pulses 15 units along its axis when something passes.
  - **Riding tag:** the "top" tag follows the top of the pile (`ride`), and blinks out and back when the pile is rebuilt.
  - **Rebuild a pile:** old blocks rise out from the top, then each frame grows in the inbox and hops on, one every 930 ms.
  - **Ops table:** the active row is highlighted by class (CSS .3 s).

## Decisions

- The brand is **Easy DSA**, tagline "Visualize the DSA". Lesson text is paraphrased, never copied.
- Light is the default theme. The moon button saves the choice under `localStorage["dsa-theme"]`, its own key because the home page shares the origin (it uses `home-theme`).
- The site-wide home button (`../assets/home-button.js`, outside this folder) mounts inline at the start of `.topbar` via `data-mount`. It is the only script from outside `dsa/`.
- Local only: not published or deployed.
- Fonts are not bundled. Ask before downloading Inter or JetBrains Mono.
- Practice, Cheatsheets, Challenges, Progress and the EN button are placeholders.
- Search filters the course tree.
- Timings come from measuring the reference (see [docs/DESIGN.md](docs/DESIGN.md) §1).

## Known gaps

- Backward transitions in Arrays and Stacks were never measured on the reference; they follow the forward rules in reverse.
- Deep links (e.g. `#/arrays/3`) build the scene fresh and then play that step's action; not compared with the reference.
- Tag widths differ by a few pixels because Inter isn't bundled.

## Next up

The next lesson isn't chosen yet. Likely candidates that reuse what exists:
- **Dynamic Arrays:** the Arrays strip plus "copy into a bigger array" (move + enter on a second strip).
- **Queues:** the Stacks trays and hops, with the exit at the other end (FIFO).
- **Two Pointers:** the Arrays strip with two reader markers.

## How to add a lesson (checklist)

1. Measure the reference lesson: record each actor's transform, opacity and class per frame, for every forward step (and backward if possible).
2. Create `js/lessons/<id>.js` following an existing lesson; register `Lessons['<id>'] = { build, steps, code, side? }`; add the `<script>` to [index.html](index.html) before `app.js`.
3. Reuse `Iso` shapes and Stage specs. Add a new spec to the Stage only if no existing one fits, and document it in iso.js and in this file.
4. Give every actor a stable, meaningful key. Write `build(state, prev)` so a step only animates what changed.
5. Verify in a browser: every step forward and back, out-of-order jumps, rapid clicks, dark mode, no console errors.
6. Update this file: the status table, a lesson log entry with its patterns, and any decisions or known gaps. Update the README's "What's built" table.
