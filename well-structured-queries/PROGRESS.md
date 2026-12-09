# Progress

This is the project's memory. **Read it before starting work, and update it before you finish.**

Last updated: 2026-12-08

## Status

The original is ported: all chapters and lessons, the live tables and query editor, cheatsheets, challenges, search, theme and its 20 languages. Kannada (`kn`) is added and complete: interface, 9 chapters, 529 phrases, patterns and all 57 lessons.

| Part | Files | Status |
| --- | --- | --- |
| Shell | [index.html](index.html), [favicon.svg](favicon.svg) | Done |
| Styles, fonts | [css/styles.css](css/styles.css), [fonts/](fonts/) | Done |
| App | [js/app-1.js](js/app-1.js) … [js/app-4.js](js/app-4.js), [js/chunks.js](js/chunks.js) | Done |
| Translations | [js/i18n/](js/i18n/) (20 languages + `patterns.js`) | Done |
| Kannada | [js/i18n/kn.js](js/i18n/kn.js), [tools/kn/](tools/kn/) | Done |
| Re-port tool | [tools/port.js](tools/port.js), [tools/port.config.js](tools/port.config.js) | Done |

## How it was ported (2026-12-08)

As for [System Design](../system-design/PROGRESS.md): downloaded the bundle, CSS, fonts and the 20 language chunks; Prettier; `tools/port.js` (acorn) removed Vite's runtime, replaced `import()` with `Chunks.load(...)`, turned the top-level `await` into an async IIFE and split the top level into 4 files.

## Decisions

- **Hash routing.** The original uses paths (`/app-db/3`); GitHub Pages is static, so routes are `#/app-db/3`. Edited: `mu`, `hu`, the history calls and the link selector in `js/app-4.js`, and the palette row link in `js/app-1.js`. An old path link doesn't resolve.
- **Designer credit kept**, as in the original.
- **Home button:** floating, bottom-left.
- Removed from `<head>`: canonical, Open Graph, manifest and apple-touch-icon (they point at the original's domain).
- **Kannada:** hand-written by `tools/kn/` (extract the English, translate in JSON, build `kn.js`, which checks `{placeholders}` and HTML tags). Code, SQL and proper nouns stay Latin.

## Verification

Checked in Chrome: a lesson page in English and in Kannada (`localStorage` `vsql:lang` = `"kn"`), no console errors. A same-origin side-by-side comparison against the original (as for the other ports) was not run for this project: see the note in the final report.

## Known gaps

- Identifiers are minified names.
- Not tested: Safari and Firefox, touch, opening from disk.
