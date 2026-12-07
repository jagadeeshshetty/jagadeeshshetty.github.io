# Progress

This is the project's memory. **Read it before starting work, and update it before you finish.**

Last updated: 2026-12-05

## Status

The whole original is ported: 40 lessons in 9 chapters (every step, diagram, metric and card), the course tree, the progress panel and "You'll learn" checklists, search in every language, read aloud, the "coming soon" tabs, light and dark, the desktop, tablet and stacked layouts, and all 21 languages.

| Part | Files | Status |
| --- | --- | --- |
| Page shell, metadata, early theme/language/layout script | [index.html](index.html) | Done |
| Styles and fonts | [css/styles.css](css/styles.css), [fonts/](fonts/) | Done (the original's CSS, formatted; font URLs made relative) |
| Course content (40 lessons) | [js/lessons-1.js](js/lessons-1.js), [js/lessons-2.js](js/lessons-2.js) | Done |
| Drawing, stage, app | [js/icons.js](js/icons.js), [js/draw.js](js/draw.js), [js/stage.js](js/stage.js), [js/app.js](js/app.js) | Done |
| Translations, search, speech | [js/i18n.js](js/i18n.js), [js/search.js](js/search.js), [js/speech.js](js/speech.js), [js/i18n/](js/i18n/) (882 files) | Done |
| Re-port tool | [tools/port.js](tools/port.js), [tools/port.config.js](tools/port.config.js) | Done; regenerates `js/` byte for byte |

## How it was ported (2026-12-04)

1. Downloaded the original's `index.html`, its bundle `assets/index-BjdPFbgR.js` (792 KB, minified), `assets/index-D3X9mk_0.css`, the five JetBrains Mono subsets and all 840 lazy chunks. Per language (20), there is a `ui` chunk, one chunk per lesson, and `lessons-<lang>` with every lesson for search.
2. Formatted the bundle and CSS with Prettier (print width 120).
3. `tools/port.js` (acorn) then:
   - removed Vite's runtime: the modulepreload polyfill and the preload helper `J` (with `op`, `sp`, `cp`, `lp`, `up`), which used `import.meta` (not allowed in classic scripts);
   - replaced each `J(() => import(`./apis-….js`).then(…), [])` under the key `"./hi/lessons/apis.json"` with `Chunks.load("hi/lessons/apis").then(…)`, naming each chunk after its key, because the file names repeat across languages;
   - split the top level into 9 files at the anchors in `port.config.js`, each with `'use strict'` (there is no top-level `await` in this bundle);
   - rewrote each chunk (`var e = …; export { e as default }`) as `Chunks.define(name, [], () => { …; return { default: e } })`.
4. Wrote `index.html` by hand from the original's: the same description, theme colour, favicon, and the early theme/language/layout script. That script is wrapped in a function so its `var h`, `w`, … can't collide with the course's globals. It is followed by the scripts in load order with `defer`, and the original `<noscript>` block verbatim.

## Verification

**Harness.** The same one as Protocol Explorer (see its PROGRESS.md). The original build and the port are served from one origin, in side-by-side same-size iframes, driven in lockstep, with a serialization of each DOM compared (every element, every attribute except `style`, every text node; numbers within 2 units). The request dots (`.pkt`) and their arrival flashes (`.fx`) are left out: traffic flows continuously and partly at random, so two frames are never in the same instant of it.

**Results (2026-12-05, Chrome, 1440×860 unless stated):**

| Check | States | Result |
| --- | --- | --- |
| Every lesson, every step, by hash route | 455 (41 routes) | No errors on either side. 51 states first differed: request dots, and diagrams still morphing at the 1.8 s mark. All 55 flagged snapshots were re-checked after a 6 s settle with dots and flashes excluded: **all identical**. |
| All 21 languages on a lesson page (Caching, step 3) | 21 | All identical, including Arabic and Hebrew (RTL) and the CJK fonts |
| Search (⌘K, typing, arrows, close), theme, replay (R), pause (Space), fit (0), steps by arrow keys, Practice / Design Lab / Learn tabs, language menu | 16 | All identical |
| German: search for "Replikat" (loads `lessons-de`) | 3 | Identical (29 results each) |
| Home button placement, 320–1600 px | 129 widths | Mounted in `.topbar` changes the original's layout only at ≤ 400 and 640–870 px, hence the 880 px threshold |

## Decisions

- **Port, not rewrite.** As for Protocol Explorer: the original is vanilla JS, so a mechanical port keeps it identical, at the cost of short identifier names.
- **Brand kept, designer credit removed.** Titled "System Design". The original's "designed by" link in the top bar and the drawer footer is removed at the user's request, with its translations. A re-port brings it back.
- **Removed from `<head>`:** canonical URL, Open Graph/Twitter cards, JSON-LD, manifest and apple-touch-icon. They point at the original's domain or at files we don't ship.
- **Home button:** in `.topbar` from 880 px wide. Narrower, it goes into the course drawer's header (`.tree-root`, the "Course · 40 lessons" row). On phones every corner holds a control (menu, theme, Back, Next), so a floating button would cover one. This added `data-mount-narrow` to `assets/home-button.js`. In the drawer, that row grows from 30 to 38 px.
- **Kannada (`kn`)** is the 22nd language (2026-12-05), as in Easy DSA. The original has no Kannada, so its 42 files are written by hand: [js/i18n/kn/ui.js](js/i18n/kn/ui.js), one [js/i18n/kn/lessons/](js/i18n/kn/lessons/) file per lesson, and [js/i18n/lessons-kn.js](js/i18n/lessons-kn.js), which holds all 40 lessons again for search. They have exactly the Hindi chunks' keys (5,154 translated strings; code, names and identifiers stay English), so a fix to a lesson string goes into both its lesson file and `lessons-kn.js`. It is wired in like the others: `index.html` (`LANGS`), `js/app.js` (menu, after Hindi), `js/i18n.js` (chunk map), `js/stage.js` (search chunk) and `js/lessons-1.js` (`kn-IN` voice). Checked: all 420 steps of all 40 lessons show no untranslated text apart from names kept on purpose, and search finds Kannada words. A re-port from the original overwrites the five wired files, so re-add these lines afterwards.
- **Requirements Clarification** (2026-12-07) is a lesson the original doesn't have, first in 01. Foundations (13 steps, from the user's PDF). It lives in [js/lessons-2.js](js/lessons-2.js) just before `nf` (`requirementsLesson`, reusing the URL shortener's diagram parts), is listed in the chapter in [js/lessons-1.js](js/lessons-1.js), and its five metrics (`rq…`) are at the top of `Rm` in [js/app.js](js/app.js). It is English only: with no translation chunk, other languages show the English text. A re-port drops it; re-add these three places.
- The original's own keyboard handlers call `e.target.closest`, which throws for synthetic events sent to `document`. That is the original's behaviour, kept as is. Real key presses target elements.

## Known gaps

- Identifiers are minified names. Rename as you touch code.
- Not tested: Safari and Firefox, touch, read aloud with real voices (it depends on the system's voices), and opening `index.html` from disk (use a server).
- 840 translation files (about 31 MB) are part of the repository, as in the original.
- If the original site changes, this copy will not follow. Re-port with `tools/` (see AGENTS.md).
