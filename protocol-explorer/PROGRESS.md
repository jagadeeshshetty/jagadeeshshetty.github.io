# Progress

This is the project's memory. **Read it before starting work, and update it before you finish.**

Last updated: 2026-12-05

## Status

The whole original is ported: all 39 protocols, the network and sequence views, the packet inspector with every decoder, the search palette, the shortcuts dialog, playback, layouts from phone to wide desktop, light and dark, and all 22 languages.

| Part | Files | Status |
| --- | --- | --- |
| Page shell, metadata, early theme script | [index.html](index.html) | Done |
| Styles and font | [css/styles.css](css/styles.css), [fonts/](fonts/) | Done (the original's CSS, formatted; font URL made relative) |
| Lesson content (39 protocols) | [js/lessons.js](js/lessons.js), [js/wire.js](js/wire.js) | Done |
| Engine and UI | [js/progress.js](js/progress.js) … [js/main.js](js/main.js) | Done |
| Translations (21 languages + shared helpers) | [js/i18n/](js/i18n/), [js/chunks.js](js/chunks.js) | Done |
| Re-port tool | [tools/port.js](tools/port.js), [tools/port.config.js](tools/port.config.js) | Done; regenerates `js/` byte for byte |

## How it was ported (2026-12-04)

1. Downloaded the original's `index.html`, its bundle `assets/index-CsSDR2OZ.js` (506 KB, minified), `assets/index-CZLM215n.css`, the Noto Sans Mono font and the 22 language chunks.
2. Formatted the bundle and CSS with Prettier (print width 120).
3. `tools/port.js` (acorn) then:
   - removed Vite's runtime: the modulepreload polyfill, `__vite__mapDeps` and the preload helper `ke` (with its `ey`, `ty`, `dh`);
   - replaced each `ke(() => import("./es-….js"), deps)` with `Chunks.load("es")`;
   - turned the module's top-level `await ly()` and everything after it into globals plus an async start-up at the end of `main.js`;
   - split the top level into 12 files at the anchors in `port.config.js`, each with `'use strict'`;
   - rewrote each language module (`import { n } from "./shared…"` … `export { h as default }`) as `Chunks.define("es", ["shared"], (m0) => …)`.
4. Wrote `index.html` by hand from the original's: the same description, theme colours, favicon and early theme script, the scripts in load order with `defer`, and the original `<noscript>` block verbatim.

## Verification

The check that counts compares the original with the port, not with a description of it.

**Harness.** The original build and the port are served from **one origin**: a scratch folder holds the original's `index.html` and `assets/`, plus a symlink to this folder. A compare page shows both in side-by-side iframes of the same size, scaled to fit so neither is throttled. A script drives both apps in lockstep (the same clicks and keys at the same moment) and diffs a serialization of each DOM: every element, every attribute except `style`, and every text node. Numbers may differ by 2 units, which covers animation frames that land a few ms apart. The site's home button (in a shadow root) is skipped.

**Results (2026-12-04/05, Chrome, 1440×820 unless stated):**

| Check | States | Result |
| --- | --- | --- |
| Every protocol: open it, every step, every packet's inspector | 827 | 821 identical. The 6 that differed were mid-animation (a lane drawing in, a packet in flight); re-checked after settling, 5 identical and 1 (BGP step 3, continuous traffic) still catching a trail dot's first frame. No errors on either side. |
| First load, whole page | 1 | Identical (5,395 lines including all SVG geometry) |
| All 22 languages: whole page + the TLS Server Hello inspector | 44 | All identical, including Arabic and Hebrew (RTL) |
| Sequence view, step keys, shortcuts dialog, search palette (typing "dns"), theme, diagram-only, protocol list, speed, next protocol, play/pause | 18 | All identical |
| Layouts at 1024×768 and 390×844 | 2 | Identical |

An earlier, sequential run (the same 1,289 states hashed on the live original and then on the port, one after the other) agreed on 1,237. The rest were the whole-page snapshot (only the `<noscript>` indentation, since fixed) and timing.

## Decisions

- **Port, not rewrite.** The original is already vanilla JS, so a mechanical port keeps it identical. A hand rewrite of 19,000 lines would not. The cost is the original's short identifier names (see AGENTS.md).
- **Classic scripts with `defer`** instead of an ES module, to match Easy DSA's style. This needs no build step and keeps the original's evaluation order.
- **Brand kept, designer credit removed.** The page is titled Protocol Explorer. The original's "Designed by" link in the top bar (and the separator before it) is removed at the user's request, with its translations. A re-port brings it back.
- **Removed from `<head>`:** the CSP meta (its script hash covered the original's exact inline script), canonical URL, Open Graph/Twitter cards, JSON-LD, manifest and apple-touch-icon. They point at the original's domain or at files we don't ship.
- **Kannada (`kn`)** is the 23rd language (2026-12-05), as in Easy DSA. The original has no Kannada, so [js/i18n/kn.js](js/i18n/kn.js) is written by hand: edit it directly. It covers every key the other languages have (3,879 strings, 48 patterns), with the same `{placeholders}` and tags. Technical terms are transliterated (ಲೋಡ್ ಬ್ಯಾಲೆನ್ಸರ್, ಕ್ಯಾಶ್); code, field names and raw protocol messages in packet captures stay English, as in the other languages. Its menu entry sits after Hindi; [css/styles.css](css/styles.css) gives `[lang|="kn"]` a Kannada font stack and no letter-spacing. A re-port from the original overwrites `js/i18n.js` and the CSS, so re-add both afterwards.
- **Home button:** mounted into `.topbar` when the window is at least 750 px wide, else floating bottom-left. Measured: inside the top bar it changes the original's layout only at ≤ 430 px and 700–740 px. This added `data-mount-min` to `assets/home-button.js`, and mounting now waits for a toolbar that the page's script draws later.

## Known gaps

- Identifiers are minified names. Rename as you touch code.
- Not tested: Safari and Firefox, touch gestures (swipe between steps), fullscreen (the browser API needs a real user gesture), and opening `index.html` from disk (fonts may be blocked on `file://`; use a server).
- If the original site changes, this copy will not follow. Re-port with `tools/` (see AGENTS.md).
