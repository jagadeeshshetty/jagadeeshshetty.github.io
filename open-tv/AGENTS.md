# Agent context: OpenTV

You are working on **OpenTV**, free live TV and radio from public sources, in plain HTML, CSS and JavaScript. Unlike the other apps in this repository it is **not a port**: it is an original app. Its look follows [Protocol Explorer](../protocol-explorer/) (same font, blue ink, hairline rules, corner-bracket logo), with streaming UI and UX.

## Read before you start

1. [PROGRESS.md](PROGRESS.md): what is built, how it was checked, decisions and known gaps. **Update it before you finish**, along with [README.md](README.md) when files, data sources or limits change.
2. [README.md](README.md): how to run it, the files, the data sources, daily health and known limits.

## How the code works

- Classic scripts loaded with `defer`, in order: `vendor/hls.min.js`, `js/data.js`, `js/blocked.js`, `js/player.js`, `js/app.js`, then `../assets/home-button.js` (in `.topbar` from 900 px). Each file is an IIFE or plain script sharing globals `TVData`, `TVPlayer`.
- **`js/data.js` (`TVData`)** is pure: M3U parsing, Radio Browser and Famelack mapping (`fromRadioBrowser`, `fromFamelack`), `youtubeId`, XMLTV times, day keys, flags, the http→https `upgrade`. It also exports for Node, so [test/data.test.js](test/data.test.js) can test it. Put new parsing logic here, with a test.
- **`js/player.js` (`TVPlayer`)**: hls.js where Media Source exists, native HLS otherwise (Safari, iOS), plain media straight into `<video>`, YouTube embed URLs in the `#embed` iframe (`.is-embed` hides our controls; play state comes from YouTube's `postMessage` events via `enablejsapi=1`). Hooks `{ok, fail, prev, next}` report the real outcome back to the app. Autoplay refusal shows the "tap" state; a 25 s timeout counts as a failure.
- **`js/app.js`**: one state object `tv`, then sections in order: playlists and daily checks (`loadPlaylist`, `probe`, `pump`), metadata and filters (`loadMeta`, `enrich`, `applyFilters`), guides (`loadCountryGuide`, `loadGuide`, `parseXmltv`, `matchGuides`), the virtualised guide grid (`renderGrid`, `refreshRows`; `ROW`=60 px, `PX`=4 px per minute, 24 h window), the information panel (`renderInfo`), playback (`watch`, `step`), then the drawer, theme, keys, a 30 s tick and `boot`.
- Build DOM with `h(tag, props, ...kids)`; it never uses `innerHTML` for data, because playlist text is untrusted.
- Every channel has `c.kind` (`tv`, `radio`, `webcam`), set in `rebuild`. `inKind()` is the list the top-bar switch allows; use it, not `tv.channels`, for anything the user sees counted.
- **localStorage keys** (`store`, JSON): `open-tv:health` (url → `[day, 1|0, checkedAt]`, pruned after 30 days), `:playlists` (history trimmed to 14 days), `:filters`, `:guides`, `:folds` (which sidebar panels are open), `:last`, `:theme`, `:volume`.
- Data sources are listed in the README. Built-in playlists are in `BUILTIN`; a playlist's `kind` picks its parser (none = M3U, `radio` = Radio Browser, `famelack-<tv|radio|webcams>`); per-country extra guides in `SERVICE_GUIDES`.

## Hard rules

- **No frameworks, build tools, packages or CDNs.** The only third-party code is `vendor/hls.min.js` (hls.js, unchanged from npm). Update it only by copying the npm file and checking it byte for byte.
- **Only free, public sources** that allow reuse. No scraping of paid services, no keys or logins.
- Keep the Protocol Explorer look (tokens in `css/styles.css`) and both light and dark themes.
- Failing streams and playlists stay visible, greyed out (greyscale) and sorted last, never silently removed.
- Keep `../assets/home-button.js`.
- **Removal requests**: add the stream URL (or its host) to `js/blocked.js` with the date and issue number; `rebuild` drops it from every playlist. Never remove the Report button (info panel) or `legal.html`.
- **`legal.html` must stay true.** If a change adds a service the browser contacts, stores something new in localStorage, or changes what OpenTV does with streams, update its Privacy or "What OpenTV is" section and its date.
- **The app is meant to be public.** Keep the About panel (hosts nothing, report link, credits) and `NOTICE.md` current: a new source gets a credit in both, and its licence notice in `NOTICE.md` if the licence asks for one.
- Never commit or push unless the user asks.

## Run and check

```sh
python3 -m http.server 8765 --bind 127.0.0.1   # from the repository root
# open http://localhost:8765/open-tv/
node open-tv/test/data.test.js                  # parser self-check
```

Check by hand in the browser: a TV channel and a radio station play; filters (country, state, language, category) change the guide; the guide shows programmes for a country with a guide; light and dark; a phone width (≤760 px) and the drawer (≤1100 px); the console has no app errors. Browsers cache hard: reload `css/` and `js/` with `fetch(url, {cache: 'reload'})` before checking a change.
