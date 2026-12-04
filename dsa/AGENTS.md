# Agent context: Easy DSA

You are working on **Easy DSA**, a vanilla HTML/CSS/JS course on data structures and algorithms. Each lesson is an animated isometric illustration that changes step by step. It is modelled closely on <https://byte-sized-algorithms.vercel.app/>.

## Read before you start

1. [PROGRESS.md](PROGRESS.md): what's built, the reusable patterns each lesson introduced, the decisions and the next lesson.
2. [docs/DESIGN.md](docs/DESIGN.md): the design philosophy for visuals, motion and code. Follow it.
3. The lesson file closest to what you're building, in [js/lessons/](js/lessons/), and the Stage spec comment in [js/iso.js](js/iso.js) (above `stateAt`).

## Hard rules

- **No frameworks, build tools, packages or CDNs.** Plain `<script>` files that share globals: `Iso`, `Course`, `Lessons`.
- **Match the reference closely, down to small details.** Measure its timings and geometry in a browser instead of guessing.
- **Step text follows the reference.** Step titles, body paragraphs and notes match the reference's wording (the user's call, 2026-12-04). Don't copy its brand: ours is "Easy DSA".
- **English text is the translation key.** Step text, pseudocode, side cards and drawing labels use the reference's exact English, because `js/i18n/<code>.js` maps that English to 20 languages. Show any user-facing string through `T()` (or `I18N.f()` for `{placeholders}`); a string that differs from the reference's English stays untranslated.
- **Steps diff, they never rebuild.** Keep actor keys stable; animate only what the step changes. See DESIGN.md §3.
- **Colours come from CSS tokens and classes**, never inline fills in lesson SVG.
- **Ask the user before** downloading anything (fonts included), publishing or deploying, or adding a dependency.
- Keep changes small. Reuse `Iso` helpers and Stage specs. Add a new engine feature only when no existing spec fits.

## Run and check

```sh
python3 -m http.server 8765   # then open http://localhost:8765/#/big-o/1
```

There are no automated tests. Check in a real browser: every step forward and back, out-of-order jumps, rapid clicking, dark mode, and an empty console.

## Keep the project memory current

When you finish a piece of work, before you hand back:

- Update [PROGRESS.md](PROGRESS.md): the status table, a lesson log entry (scene, state shape, steps, **patterns introduced**), new decisions, known gaps and "Last updated".
- If you added or changed a Stage spec or an `Iso` helper, update the spec comment in iso.js and the "Shared foundation" list in PROGRESS.md.
- If the design philosophy changed, update [docs/DESIGN.md](docs/DESIGN.md) and say why.
- Update the README's "What's built" table when a lesson ships.

When you start a new lesson, first list which existing patterns from the lesson log it can reuse, and build from those.
