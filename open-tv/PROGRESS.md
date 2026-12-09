# Progress

This is the project's memory. **Read it before starting work, and update it before you finish.**

Last updated: 2026-12-09

## Status

| Part | Files | Status |
| --- | --- | --- |
| Page, early theme script | [index.html](index.html) | Done |
| Styles, light and dark, desktop to phone | [css/styles.css](css/styles.css), [fonts/](fonts/) | Done |
| Parsing helpers and their test | [js/data.js](js/data.js), [test/data.test.js](test/data.test.js) | Done |
| Player (hls.js, native HLS, plain media) | [js/player.js](js/player.js), [vendor/hls.min.js](vendor/hls.min.js) | Done |
| Playlists, daily health, filters, guide, info panel | [js/app.js](js/app.js) | Done |
| Radio Browser stations | `js/app.js`, `js/data.js` | Done |
| i.mjh.nz service guides | `js/app.js` | Done |
| Card on the site's home page | [../index.html](../index.html) | Done |

## Log

- **2026-12-09: first version** (commit `3d732f3` on `ftr/open-tv`). iptv-org and Free-TV playlists, filters for country, state, language and category, the guide from epg.pw, the information panel, the player, daily checks of streams and playlists with greyed-out failures and 7-day history.
- **2026-12-09: more free sources.** Radio Browser as a third built-in playlist (top 3,000 worldwide, plus up to 1,000 for the chosen country) and i.mjh.nz guides (Pluto TV, Samsung TV Plus, Plex, and Roku for the US). Streams are asked for over `https` on an `https` page. Plain media whose server blocks CORS counts as working if it answers, since `<video>` plays it anyway.

## Verification (2026-12-09, Chrome)

- `node test/data.test.js` passes.
- Played: a Slovak HLS channel, Asianet Suvarna News (Kannada), Air FM Rainbow Bangalore (radio, with logo and level meter).
- India → Kannada: 31 TV channels with programmes; India → Radio: 731 stations.
- US channels with programme times: 194 with epg.pw alone, 590 with the i.mjh.nz guides. India gained 52 from Samsung TV Plus.
- Error overlay, light and dark, phone layout and drawer looked right.
- Not tested: Safari, iOS, Android, Firefox, a TV browser.

## Decisions

- **Original app, not a port**, styled after Protocol Explorer.
- **Sources** were chosen for being free to use: iptv-org, Free-TV, Radio Browser (public domain data), epg.pw, i.mjh.nz. Paid or login-only services are out.
- **Health is per browser** (localStorage), checked once per calendar day, visible streams first. There is no shared server.
- **Failures are faded, not hidden**, except that a playlist that is down for the day leaves the guide; "Try anyway" stays in the info panel.
- **Radio Browser uses one fixed server** (`de1`); see the `shortcut:` comment in `js/app.js`.

## Known gaps

- Right after a filter change, the extra country radio stations arrive and the guide redraws; a click at that moment can be lost.
- Some names come raw from the data: `IN-OR` (Odisha) is missing from iptv-org's `subdivisions.json`; "Bangla" and "Bengali" show as two languages.
- No DASH, RTMP or RTSP. Streams that need a special referrer or user agent can't play in a browser.
- epg.pw and i.mjh.nz don't cover every country.
