# Well-Kept Secrets

*How the world is kept secure, step by step*

An animated course on cryptography and security: 80 lessons in 13 modules, from Caesar ciphers to HTTPS, Bitcoin, power grids, AI and quantum computers. Each lesson is a diagram you step through.

Plain HTML, CSS and JavaScript: no framework, no build step, no dependencies. It is a faithful port of <https://well-kept-secrets.vercel.app/> (a Vite build), run as classic scripts like [System Design](../system-design/).

## Run it

```sh
python3 -m http.server 8765 --bind 127.0.0.1   # from the repository root
# open http://localhost:8765/well-kept-secrets/#/
```

## Use it

Arrow keys step through a lesson, **⌘K** / **Ctrl K** searches, the language menu has 22 languages (21 from the original plus hand-written Kannada; `?lang=<code>` also works), and the moon button switches theme.

## Layout

| Path | What |
| --- | --- |
| `index.html` | Shell, early theme/language script, scripts in load order |
| `css/styles.css`, `fonts/` | The original's styles and JetBrains Mono |
| `js/chunks.js` | Loads translation chunks on demand |
| `js/app-1.js` … `app-8.js` | The original bundle, split in order (shared globals) |
| `js/i18n/` | Per language: `ui`, one file per lesson, and `lessons-<lang>` for search |
| `tools/port.js`, `port.config.js` | Regenerates `js/` from a downloaded original |
| `tools/kn/` | Builds the Kannada chunks (see PROGRESS.md) |
