# Agent context: System Design

You are working on **System Design**, a vanilla HTML/CSS/JS course on system design. It is a faithful port of <https://designed-to-scale.vercel.app/>. The user asked for it to match the original in every way, the same as [Easy DSA](../dsa/) matches its reference.

## Read before you start

1. [PROGRESS.md](PROGRESS.md): what was ported, how it was verified, decisions and known gaps.
2. [README.md](README.md): the file layout and what each script holds.

## How the code works

- The original is one Vite-built ES module plus 840 lazy-loaded modules: per language, its interface strings, each lesson's text, and all lessons together. [tools/port.js](tools/port.js) turned it into **classic scripts that share globals**. `index.html` loads them with `defer`, in order. That keeps the original's evaluation order and runs them after the DOM is parsed, as a module would. A file may use globals from earlier files at load time, and any file's globals inside functions that run later.
- Every file starts with `'use strict'`, as the module did. The original build declares its top level with `var`, so those names are also properties of `window`.
- **Identifiers are the original build's short names** (`O()` translates, `X` is the route state, `Q` the stage, `nf` the lessons by id, …). The port keeps them, because renaming 22,000 lines by hand would risk the parity that matters more. When you work in an area, giving the names you touch descriptive ones is welcome. Rename every use and check in the browser.
- The inline script in `index.html` picks theme, language and layout before the first paint. It runs in its own function scope so that its variables (`h`, `w`, `lang`, …) don't collide with the course's globals.
- Routing is the hash: `#/<lesson-id>/<step>`, with steps counted from 1.
- Translations: `O(english, params)` looks up the loaded language's interface strings. Lesson text is translated by walking a lesson's steps and replacing known English strings with the chunk's (see `gp` in `js/i18n.js`, and `pp` / `mp` at the end of `js/stage.js`). Chunks load with `Chunks.load(name)` from `js/i18n/<name>.js`, where the name is `<lang>/ui`, `<lang>/lessons/<id>` or `lessons-<lang>`. **English text is the key**, so changing an English string untranslates it in the other 21 languages (Kannada is hand-written: see PROGRESS.md).
- localStorage keys are the original's (`sdt:theme`, `sdt:lang`, `sdt:done`, `sdt:last`, `sdt:recent`, `sdt:speak`, `sdt:voices`).

## Hard rules

- **No frameworks, build tools, packages or CDNs** in the app. `tools/` holds a development tool that needs Node packages. It is never loaded by the page.
- **Match the original.** Any visible or behavioural difference is a bug, unless it is listed under "Decisions" in PROGRESS.md.
- Don't add globals with short names (1–3 letters): they can collide with the ported ones.
- Keep `../assets/home-button.js` (the site's home button: in `.topbar` from 880 px, in the drawer's `.tree-root` below that; see PROGRESS.md).

## Run and check

```sh
python3 -m http.server 8765 --bind 127.0.0.1   # from the repository root
# open http://localhost:8765/system-design/
```

There are no automated tests. PROGRESS.md describes the parity check: the original and this copy side by side in same-origin frames, driven in lockstep, with the DOM compared at every step. Also check by hand: light and dark, a right-to-left language, search, read aloud, the tablet and stacked layouts, and an empty console.

## Re-porting from the original

If the original changes, regenerate rather than hand-merge:

1. Download the new `index.html`, its `assets/index-*.js`, `assets/index-*.css` and every `assets/*.js` chunk the bundle imports.
2. Format the bundle and CSS with Prettier (`--print-width 120`).
3. Update `tools/port.config.js` (the preload helper's name, the names to drop, the file split anchors), then run `SRC=<folder> node tools/port.js tools/port.config.js` with `prettier`, `acorn` and `acorn-walk` installed somewhere outside the project.
4. Copy the output over `js/`, point the CSS font URLs at `../fonts/`, and run the parity check.
