# Agent context: Well-Kept Secrets

A vanilla HTML/CSS/JS port of <https://well-kept-secrets.vercel.app/>, built the same way as [System Design](../system-design/AGENTS.md) (read its AGENTS.md for the method; this file lists only what differs).

## Read first

[PROGRESS.md](PROGRESS.md): what is done, how it was checked, decisions, gaps. Update it before you finish.

## How the code works

- The original is one Vite ES module plus 1,640 lazy chunks. [tools/port.js](tools/port.js) turned it into classic scripts sharing globals (`js/app-1.js` … `app-8.js`, `defer`, in order). A 1,500-declarator `var` is split into single statements.
- Identifiers are the original build's short names. Keep them; rename only what you touch, and re-check in the browser.
- Routing is the hash `#/<lesson-id>/<step>`. localStorage keys are the original's (`wks:scheme`, `wks:lang`, …).
- Translations: **English text is the key.** `ui` chunks map interface strings, lesson chunks map each lesson's strings, `lessons-<lang>` repeats all lessons for search. Chunks load with `Chunks.load("<lang>/ui")`, `"<lang>/lessons/<id>"`, `"lessons-<lang>"`. A missing translation falls back to English.
- Kannada (`kn`) is hand-written. Keys are exactly those whose Hindi value differs from the key. Wiring: `index.html` (`LANGS`), `js/app-6.js` (voice `kn-IN`), `js/app-7.js` (ui map, lessons-kn map, the `kn-lessons` block that `tools/kn/build.js` rewrites), `js/app-8.js` (language list `ZM`, search stopwords). A re-port overwrites these; re-add them.

## Kannada workflow

```sh
node tools/kn/extract.js <work>      # <work>/keys/ui.json and keys/<lesson>.json (English strings to translate)
# write <work>/ui.json and <work>/lessons/<lesson>.json: arrays of Kannada strings, same order and length
node tools/kn/build.js <work>        # checks placeholders {n} and tags, writes js/i18n/kn/, lessons-kn.js, app-7.js block
```

Code, commands and proper nouns stay in Latin script.

## Hard rules

- No frameworks, build tools, packages or CDNs in the app (`tools/` is development only).
- Match the original; any visible difference is a bug unless PROGRESS.md lists it.
- Keep `../assets/home-button.js` (floating, bottom-left).

## Run and check

```sh
python3 -m http.server 8765 --bind 127.0.0.1   # repository root
# http://localhost:8765/well-kept-secrets/
```

No automated tests. The parity check is in PROGRESS.md.
