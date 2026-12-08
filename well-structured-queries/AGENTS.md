# Agent context: Well-Structured Queries

A vanilla HTML/CSS/JS port of <https://well-structured-queries.vercel.app/app-db/>, built the same way as [System Design](../system-design/AGENTS.md) (read its AGENTS.md for the method; this file lists only what differs).

## Read first

[PROGRESS.md](PROGRESS.md): what is done, how it was checked, decisions, gaps. Update it before you finish.

## How the code works

- The original is one Vite ES module (with top-level `await`, wrapped in an async IIFE here) plus 20 lazy language chunks. [tools/port.js](tools/port.js) turned it into classic scripts (`js/app-1.js` … `app-4.js`, `defer`, in order).
- Identifiers are the original build's short names. Keep them; rename only what you touch.
- **Routing differs from the original:** hash routes `#/<id>/<step>` instead of paths (`/app-db/3`), because the site is static. Edited places: `mu`, `hu`, the history calls and link selector in `js/app-4.js`, the palette link in `js/app-1.js`.
- localStorage keys are `vsql:*` (JSON-encoded values, e.g. `vsql:lang` = `"kn"`).
- Each language chunk is one object `{ui, chapters, phrases, patterns, lessons}`; lessons are positional (`title`, `steps` of `[title, bodyHTML]`). Untranslated parts fall back to English.
- Kannada (`kn`): `js/i18n/kn.js`, generated. Wired in `js/app-1.js` (loader map and language list after Hindi).

## Kannada workflow

```sh
node tools/kn/extract.js <out-dir>     # writes en.json, ui.json, chapters.json, phrases-*.json, patterns.txt
# translate into <work>/{ui,chapters,phrases-N}.json, patterns.txt and lessons/<id>.json
node tools/kn/build.js <work>          # validates {placeholders} and HTML tags, writes js/i18n/kn.js
```

`SQL`, code and identifiers stay in Latin script.

## Hard rules

- No frameworks, build tools, packages or CDNs in the app.
- Match the original; any visible difference is a bug unless PROGRESS.md lists it.
- Keep `../assets/home-button.js` (floating, bottom-left).

## Run and check

```sh
python3 -m http.server 8765 --bind 127.0.0.1   # repository root
# http://localhost:8765/well-structured-queries/
```
