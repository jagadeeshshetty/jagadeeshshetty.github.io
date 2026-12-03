# Progress

This is the project's memory. **Read it before starting work, and update it before you finish.** Every lesson adds an entry to the lesson log and lists any new reusable pattern. The next lesson then starts from everything already built, instead of rebuilding it.

Last updated: 2026-12-03

## Status

| # | Lesson | File | Steps | Status |
| --- | --- | --- | --- | --- |
| 1 | Big-O Notation | [js/lessons/big-o.js](js/lessons/big-o.js) | 7 | Done; transitions measured against the reference |
| 2 | Arrays | [js/lessons/arrays.js](js/lessons/arrays.js) | 6 | Done; forward transitions measured, backward ones extrapolated |
| 3 | Stacks | [js/lessons/stacks.js](js/lessons/stacks.js) | 6 | Done; forward transitions measured, backward ones extrapolated |
| 4 | Memory & Pointers | [js/lessons/memory.js](js/lessons/memory.js) | 7 | Done; forward transitions measured, backward ones extrapolated |
| 5 | Recursion | [js/lessons/recursion.js](js/lessons/recursion.js) | 7 | Done; forward transitions measured, backward ones extrapolated |
| 6 | Divide & Conquer | [js/lessons/divide-and-conquer.js](js/lessons/divide-and-conquer.js) | 7 | Done; forward transitions measured, backward ones extrapolated |

The Foundations chapter is complete. The other 80 lessons in [js/course.js](js/course.js) are listed in the tree but not built.

## Shared foundation (built once, reused by every lesson)

**Page ([index.html](index.html), [js/app.js](js/app.js), [css/styles.css](css/styles.css))**
- Hash routing `#/<lesson-id>/<step>`; the course tree with search, "soon" rows and a progress meter; the chapter "stairs" badge.
- Step rail, step card (chip, title, body, note), Back and "Next: \<label>" buttons; Next on the last step goes to the next built lesson.
- Pseudocode panel with highlighted lines per step (`focus: [from, to]`).
- Optional side card per lesson (`side: { kind, title }` + per-step `facts`). A row's `v` may be an array (one chip each); `muted: 'text'` shows a quiet placeholder chip instead.
- Pseudocode tokens: `<kw>`, `<op>`, and `<cm>` for trailing comments.
- Light/dark theme via tokens; ←/→ to step; ⌘K to search.

**Isometric kit ([js/iso.js](js/iso.js), `window.Iso`)**
- Projection `P(a, b, z)`, grid `CELL` = 27.5, `outline`/`rect` geometry.
- Shapes: `slab` (platforms/strips), `slabShadow`, `plate` (inset cells), `block` (value cubes) and `blockShadow`, `faceText` (text painted on a face), `tag` (pill label with leader, directions left/up/down/upleft/upright), `pill` (leaderless coral label: results, finishing numbers).
- `EASE`: linear, inQuad, outCubic, inOutQuad, inOutCubic, backOut.

**Stage engine (`Iso.Stage`)**: keyed diff between steps. See the spec comment above `stateAt` in iso.js.
- Enters (new keys only): `drop`, `hover` (hang above, drop on cue), `pop`, `grow`, `fade`, `slide`.
- Kept keys: `move` (slide or arc hop with squash), `lift` + bob (`bob: false` holds still), `unlift`, `ride` (vertical keyframes), `waves`, `pulses`, `shocks`, `shake` (sideways judder), `blink`, `morph` (redraw from parameters; `draw(e, t)` also gets raw ms, so it can drive a whole path), `leave` (shrink out within the step).
- `clsAt` / `swapAt` defer a class or drawing change until the cause arrives; `cls0` gives a new node its first class; `clsSteps` runs a timed sequence of classes.
- Exits: `rise`, `fade` or `pop` (reverse pop), per key, through `play(actors, { exits })`. `pow`/`fpow` shape a rise (Recursion's returning frame: p³ climb, 1 − p² fade). A node that is already hidden is removed at once.
- Camera: fits the scene, never closer than 2 px per unit; `cam: { at, dur }` times the zoom.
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

### 4. Memory & Pointers (`memory`)
- **Scene:** the Arrays strip with addresses 100–106 on its edge. Slots: x at 102 (value block, keyed `'v' + value`), p at 105 and q at 100 (blush-topped pointer blocks with a socket, keyed `name + value`). Name tags hang below the strip; ink arrows run from a pointer's socket to x's top.
- **State:** `{ x, p, q, read, say }`. Steps: empty → x ← 42 → p ← &x → read through p → write 7 through p → q ← p → p ← null.
- **Patterns introduced:**
  - **Growing pointer arrow:** fade in at land + 95 ms, and `morph` the length from 0 over 530 ms (outCubic). Tip stops 15 short; head 10.5 × 9.6.
  - **Follow the pointer:** a coral dot pops on the pointer's socket, slides straight (no arc) to the tip, then the target lifts without bobbing and the arrow bends up with it (`morph` of the tip height).
  - **Replace in place:** the old block rises out (74 units, 500 ms) while the new one hangs above (`hover`, 345 ms) and drops at 1035 ms.
  - **Label by slot:** name tags pop as their block lands; they stay when only the value changes.

### 5. Recursion (`recursion`)
- **Scene:** the Stacks platform and guide (`Lessons.stacks.parts`), labelled CALL STACK, with a 158-high guide and a "room for 4 calls" tag. Frames are 80 × 30 blocks, 38 apart, keyed `'frame-' + k`; each has a note keyed by its text, so a changed note pops out and a new one pops in.
- **State:** `{ frames, top, ret, found, solo }`. Steps: fact(4) → calls pile to fact(2) → base case fact(1) → three returns (1, 2, 6 handed down) → without a base case, six frames overflow.
- **Patterns introduced:**
  - **Push calls:** frames drop 150 units, 260 ms apart (275 after a result clears); the old top's note goes quiet at 25 ms.
  - **Return:** the top frame rises out steeply (`pow: 3, fpow: 2`); a coral pill with the value pops at its middle, slides onto the frame below, and shrinks out (`leave`) as that frame lights up with a shock (A .1) and its note swaps.
  - **Overflow:** frames past the guide shake (A 4.5, 170 ms period, 520 ms) 157 ms after the last lands, then the "stack overflow" note pops.
  - **Side card with lists:** "Waiting" shows a chip per waiting call, or a muted "nobody".

### 6. Divide & Conquer (`divide-and-conquer`)
- **Scene:** a binary tree of 36 × 30 cubes on the floor (8 → 4, 4 → 2 × 4 → 1 × 8), stored heap-style: node i's children are 2i+1 along +b and 2i+2 along +a. Child offsets depend on how deep the tree is (192.5 for one level; 220, 110, 68.75 for three). Edges are floor lines between cube bottoms, keyed `'edge-p' + i`.
- **State:** `{ depth, look, say }` where look is split, leaves, marks, levels or branch.
- **Patterns introduced:**
  - **Spread then grow:** when the tree deepens, kept cubes slide apart (600 ms, 700 ms long) and their edges `morph` along; new cubes drop in heap order 150 ms apart (240 ms when only two), each edge fading in 170 ms after its cube starts falling.
  - **Tree walk:** one `morph` drives the runner along a precomputed post-order route (125 ms arc hops, 60 ms pause per finished piece); each piece lights up 300 ms before it finishes (`clsSteps`) and gets a numbered `pill`; the runner `leave`s at the root.
  - **Level by level:** each depth hops (8 units, 280 ms) 400 ms after the one above, and its "depth k" tag pops.
  - **One branch:** the path gets `is-active`; everything else, edges included, goes `is-out`.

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

- Backward transitions in Arrays, Stacks, Memory, Recursion and Divide & Conquer were never measured on the reference; they follow the forward rules in reverse.
- Memory: the new value in "write through it" keeps the plain `block` class while it hangs, where the reference briefly marks it lifted.
- Divide & Conquer: the reference stalled for about 450 ms at the start of the 4 → 5 transition while being recorded, so the level waves (200 ms + 400 ms per level) are an estimate. Runner hop and pause lengths are fitted to the finishing times (±50 ms), since the frame log was coarse.
- The reference's right-hand "depth" tags (`level-k-r`) aren't drawn; they never showed at desktop width.
- Deep links (e.g. `#/arrays/3`) build the scene fresh and then play that step's action; not compared with the reference.
- Tag widths differ by a few pixels because Inter isn't bundled.

## Next up

Foundations is done. The next lesson isn't chosen yet. Likely candidates that reuse what exists:
- **Dynamic Arrays:** the Arrays strip plus "copy into a bigger array" (move + enter on a second strip).
- **Queues:** the Stacks trays and hops, with the exit at the other end (FIFO).
- **Two Pointers:** the Arrays strip with two reader markers.
- **Linked Lists:** Memory's pointer blocks, sockets and growing arrows, with nodes instead of cells.
- **Merge Sort / Binary Search:** the Divide & Conquer tree, its walk and the one-branch look.

## How to add a lesson (checklist)

1. Measure the reference lesson: record each actor's transform, opacity and class per frame, for every forward step (and backward if possible).
2. Create `js/lessons/<id>.js` following an existing lesson; register `Lessons['<id>'] = { build, steps, code, side? }`; add the `<script>` to [index.html](index.html) before `app.js`.
3. Reuse `Iso` shapes and Stage specs. Add a new spec to the Stage only if no existing one fits, and document it in iso.js and in this file.
4. Give every actor a stable, meaningful key. Write `build(state, prev)` so a step only animates what changed.
5. Verify in a browser: every step forward and back, out-of-order jumps, rapid clicks, dark mode, no console errors.
6. Update this file: the status table, a lesson log entry with its patterns, and any decisions or known gaps. Update the README's "What's built" table.
