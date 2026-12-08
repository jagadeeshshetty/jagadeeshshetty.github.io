# Progress

This is the project's memory. **Read it before starting work, and update it before you finish.**

Last updated: 2026-12-08

## Status

The original is ported: 80 lessons in 13 modules, the course tree, search, read aloud, light and dark, and all 21 of its languages. Kannada (`kn`) is added; its interface is complete and its lessons are being written (see below).

| Part | Files | Status |
| --- | --- | --- |
| Page shell, early theme/language/layout script | [index.html](index.html) | Done |
| Styles, fonts | [css/styles.css](css/styles.css), [fonts/](fonts/) | Done |
| App | [js/app-1.js](js/app-1.js) … [js/app-8.js](js/app-8.js), [js/chunks.js](js/chunks.js) | Done |
| Translations | [js/i18n/](js/i18n/) (1,640 original files) | Done |
| Re-port tool | [tools/port.js](tools/port.js), [tools/port.config.js](tools/port.config.js) | Done |
| Kannada | [tools/kn/](tools/kn/), `js/i18n/kn/` | UI done; lessons: see "Kannada" |

## How it was ported (2026-12-08)

As for [System Design](../system-design/PROGRESS.md): downloaded the original's `index.html`, its bundle, CSS, three JetBrains Mono subsets and all 1,640 lazy chunks (per language: `ui`, one per lesson, and `lessons-<lang>`); formatted them with Prettier; `tools/port.js` (acorn) removed Vite's preload runtime, replaced each `import()` with `Chunks.load(...)`, split the top level into 8 files (the 1,500-declarator `var` becomes single statements) and rewrote each chunk as `Chunks.define`. `index.html` was written by hand from the original's: same description and favicon, the early theme/language script (wrapped in a function), then the scripts with `defer`. Removed from `<head>`: canonical URL, Open Graph cards and manifest (they point at the original's domain).

## Verification

Harness: the original (served at `/`) and this copy (at `/well-kept-secrets/`) from one origin, in same-size iframes, driven by the same hash route, with every element, attribute (except `style`) and text node compared. The request dots (`.pkt`, `.fx`) and the home button are left out.

Results (2026-12-08, Chrome, 1300×800): see the table at the end of this file once the run is complete.

## Decisions

- **Port, not rewrite**, keeping the original's short identifiers (see [AGENTS.md](AGENTS.md)).
- **Designer credit kept** ("designed by @DilumSanjaya"), as in the original. The earlier ports removed it at the user's request; ask if you want it removed here too.
- **Home button:** floating, bottom-left, from `../assets/home-button.js`.
- **Kannada:** hand-written. Keys are the strings the Hindi chunks translate; code, names and commands stay Latin. Untranslated lessons fall back to English.

## Kannada

- `js/i18n/kn/ui.js`: all 550 interface strings (done).
- Lessons: see the list in `js/i18n/kn/lessons/` (one file per translated lesson, mirrored in `js/i18n/lessons-kn.js` for search). Remaining lessons show English text under a Kannada interface. To add one: `node tools/kn/extract.js <work>`, write `<work>/lessons/<id>.json` (array, same order and length as `<work>/keys/<id>.json`), `node tools/kn/build.js <work>`.

## Known gaps

- Identifiers are minified names.
- Not tested: Safari and Firefox, touch, read aloud with real voices, opening from disk.
- About 60 MB of translation files, as in the original.
