# Agent context: Protocol Explorer

You are working on **Protocol Explorer**, a vanilla HTML/CSS/JS course on internet protocols. It is a faithful port of <https://protocol-explorer-alpha.vercel.app/>. The user asked for it to match the original in every way, the same as [Easy DSA](../dsa/) matches its reference.

## Read before you start

1. [PROGRESS.md](PROGRESS.md): what was ported, how it was verified, decisions and known gaps.
2. [README.md](README.md): the file layout and what each script holds.

## How the code works

- The original is one Vite-built ES module plus a lazy-loaded module per language. [tools/port.js](tools/port.js) turned it into **classic scripts that share globals**. `index.html` loads them with `defer`, in order. That keeps the original's evaluation order and runs them after the DOM is parsed, as a module would. Order matters: a file may use any global declared in an earlier one at load time, and any global from any file inside functions that run later.
- Every file starts with `'use strict'`, as the module did.
- **Identifiers are the original build's short names** (`S()` translates, `qt` is the language list, `Jg` builds frames, …). The port keeps them, because renaming 19,000 lines by hand would risk breaking the parity that matters more. When you work in an area, giving the names you touch descriptive ones is welcome. Rename every use and check in the browser.
- Top-level `await` is not allowed in classic scripts. The original's start-up (`await ly()` then build the page) runs in an async function at the end of `js/main.js`. Its variables are declared with `let` just above it, so other files can still see them.
- Translations: `S(english, params)` looks the English up in the loaded language's `strings`, then its `patterns`, then fills `{placeholders}`. Languages load with `Chunks.load(code)` from `js/i18n/<code>.js`. Each file calls `Chunks.define(name, deps, factory)`, and most depend on `shared` (number formatting, RTL isolation). **English text is the key**, so changing an English string untranslates it in all 21 other languages.
- localStorage keys are the original's (`protocol-explorer:theme`, `:lang`, `:view`, `:speed`, `:list`, `:focus`, `:progress:v1`).

## Hard rules

- **No frameworks, build tools, packages or CDNs** in the app. `tools/` holds a development tool that needs Node packages. It is never loaded by the page.
- **Match the original.** Any visible or behavioural difference is a bug, unless it is listed under "Decisions" in PROGRESS.md.
- Don't add globals with short names (1–3 letters): they can collide with the ported ones.
- Keep `../assets/home-button.js` (the site's home button: in `.topbar` from 750 px, floating bottom-left below that; see PROGRESS.md).

## Run and check

```sh
python3 -m http.server 8765 --bind 127.0.0.1   # from the repository root
# open http://localhost:8765/protocol-explorer/
```

There are no automated tests. PROGRESS.md describes the parity check: the same walkthrough on the original and on this copy, comparing a hash of the DOM at each state. Also check by hand: light and dark, a right-to-left language, the sequence view, the inspector, narrow widths, and an empty console.

## Re-porting from the original

If the original changes, regenerate rather than hand-merge:

1. Download the new `index.html`, its `assets/index-*.js`, `assets/index-*.css` and every `assets/*.js` chunk the bundle imports.
2. Format the bundle and CSS with Prettier (`--print-width 120`).
3. Update `tools/port.config.js` (the preload helper's name, the names to drop, the file split anchors), then run `node tools/port.js tools/port.config.js` with `prettier`, `acorn` and `acorn-walk` installed somewhere outside the project.
4. Copy the output over `js/`, re-apply `css/styles.css` with the font URL pointing to `../fonts/`, and run the parity check.
