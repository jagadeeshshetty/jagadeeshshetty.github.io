# Well-Structured Queries

*Learn SQL and database design by stepping through it*

An interactive course on SQL and databases with live tables, a query editor, cheatsheets and challenges. Plain HTML, CSS and JavaScript: no framework, no build step, no dependencies. It is a faithful port of <https://well-structured-queries.vercel.app/app-db/> (a Vite build), run as classic scripts like [System Design](../system-design/).

## Run it

```sh
python3 -m http.server 8765 --bind 127.0.0.1   # from the repository root
# open http://localhost:8765/well-structured-queries/#/app-db/1
```

Routes are hash based: `#/<chapter-or-lesson-id>/<step>`, steps from 1. (The original uses paths like `/app-db/1`; a static host such as GitHub Pages can't serve those.)

## Layout

| Path | What |
| --- | --- |
| `index.html`, `favicon.svg` | Shell and icon |
| `css/styles.css`, `fonts/` | The original's styles, Inter and JetBrains Mono |
| `js/chunks.js` | Loads language chunks on demand |
| `js/app-1.js` … `app-4.js` | The original bundle, split in order |
| `js/i18n/` | One file per language (UI, chapters, phrases, lessons) plus `patterns.js`; `kn.js` is hand-written |
| `tools/port.js`, `port.config.js` | Regenerates `js/` from a downloaded original |
| `tools/kn/` | Extracts the English text and builds `kn.js` |

The language menu has 21 languages: the original's 20 plus Kannada.
