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
| Legal: terms, privacy, removal, Report button, blocklist | `legal.html`, `js/blocked.js`, `js/data.js`, `js/app.js`, `index.html`, `css/styles.css` | Done |
| Collapsible Playlists and Guide data panels | `index.html`, `css/styles.css`, `js/app.js` | Done |
| About panel, NOTICE.md, hls.js licence (ready to publish) | `index.html`, `css/styles.css`, `NOTICE.md`, `vendor/hls.js.LICENSE` | Done |
| TV / Radio / Webcams switch in the top bar | `index.html`, `css/styles.css`, `js/app.js` | Done |
| Famelack TV, radio, webcams; YouTube embed player | `js/app.js`, `js/data.js`, `js/player.js`, `index.html`, `css/styles.css` | Done |
| Card on the site's home page | [../index.html](../index.html) | Done |

## Log

- **2026-12-09: first version** (commit `3d732f3` on `ftr/open-tv`). iptv-org and Free-TV playlists, filters for country, state, language and category, the guide from epg.pw, the information panel, the player, daily checks of streams and playlists with greyed-out failures and 7-day history.
- **2026-12-09: more free sources.** Radio Browser as a third built-in playlist (top 3,000 worldwide, plus up to 1,000 for the chosen country) and i.mjh.nz guides (Pluto TV, Samsung TV Plus, Plex, and Roku for the US). Streams are asked for over `https` on an `https` page. Plain media whose server blocks CORS counts as working if it answers, since `<video>` plays it anyway.

- **2026-12-09: Famelack** (MIT data): three built-in playlists, TV, Radio and Webcams. The player plays YouTube embeds (all webcams, ~600 TV channels) in an iframe and learns play and error states from YouTube's messages; their daily check uses YouTube's oEmbed. Radio Garden was looked at and left out: no public API or reuse terms.
- **2026-12-09: TV / Radio / Webcams switch** left of TODAY. One kind at a time (click again for all); it scopes the guide, every filter list and its counts, and the TODAY meter. Kind is worked out per channel in `rebuild` (`Webcams` group → webcam, `Radio` group or Radio Browser → radio, else TV) and saved with the filters (`filters.kind`). Changing kind clears the category. Labels hide below 760 px, counts below 1280 px.
- **2026-12-09: ready to publish.** About panel in the sidebar: OpenTV hosts nothing, a report link (GitHub issues), credits with licences. `NOTICE.md` holds the Famelack MIT notice and the source licences (iptv-org: Unlicense; Free-TV: none stated); `vendor/hls.js.LICENSE` the hls.js Apache notice. `Using Kilo/index.html`, committed by mistake in `3d732f3`, is untracked (the file stays on disk). Publishing = merging `ftr/open-tv` into `master` (GitHub Pages serves `master`), at <https://jagadeeshshetty.github.io/open-tv/>.
- **2026-12-09: collapsible sidebar panels.** Playlists and Guide data are `<details data-fold>` panels, closed by default; whether each is open is saved in `open-tv:folds`. Checked in Chrome: closed on first load, opens on click, still open after a reload.
- **2026-12-09: legal.** `legal.html`: what OpenTV is (an index that hosts, relays and proxies nothing, bypasses nothing, earns nothing), terms of use (personal and lawful use, no bypassing geo-blocks or DRM, as-is, no liability), copyright and removal process, privacy (no cookies or tracking; what localStorage keeps; which services the browser contacts; YouTube Terms and Google Privacy Policy, required with the embedded player), trademarks and no affiliation, licences, contact. The info panel has a **Report** button that opens a GitHub issue with the channel and stream filled in. `js/blocked.js` lists removed streams (URL or host); `rebuild` skips them. Checked in Chrome: the page in light mode; the Report link carries the channel name and stream URL; blocking a stream removed it (48,228 → 48,227) and emptying the list restored it.

## Verification (2026-12-09, Chrome)

- `node test/data.test.js` passes.
- Played: a Slovak HLS channel, Asianet Suvarna News (Kannada), Air FM Rainbow Bangalore (radio, with logo and level meter).
- India → Kannada: 31 TV channels with programmes; India → Radio: 731 stations.
- US channels with programme times: 194 with epg.pw alone, 590 with the i.mjh.nz guides. India gained 52 from Samsung TV Plus.
- Famelack: all three lists load (48,227 entries in all after removing duplicate URLs, 3,834 webcams). A Southampton traffic webcam played, the app's pause and play controlled it and playing recorded "working". A made-up video ID showed the error overlay and failed its check. Akashvani Bijapur (Famelack radio) played. India → Kannada: 75 entries, 46 with Famelack as a source.
- Switch: TV 15,207 · Radio 29,186 · Webcams 3,834. Radio showed only radio (29,186), with matching country counts and meter; a second click showed all 48,227 again. Light and dark looked right. Phone width not checked.
- Error overlay, light and dark, phone layout and drawer looked right.
- Not tested: Safari, iOS, Android, Firefox, a TV browser.

## Decisions

- **Original app, not a port**, styled after Protocol Explorer.
- **Sources** were chosen for being free to use: iptv-org, Free-TV, Radio Browser (public domain data), epg.pw, i.mjh.nz. Paid or login-only services are out.
- **Health is per browser** (localStorage), checked once per calendar day, visible streams first. There is no shared server.
- **Failures are faded, not hidden**, except that a playlist that is down for the day leaves the guide; "Try anyway" stays in the info panel.
- **YouTube embeds use `youtube-nocookie.com`** and YouTube's own controls; ours are hidden for them. Autoplay may wait for a tap on YouTube's play button.
- **Famelack uses the first stream** of each entry; its alternates are ignored.
- **Radio Browser uses one fixed server** (`de1`); see the `shortcut:` comment in `js/app.js`.

## Known gaps

- Not legal advice: the terms were written without a lawyer and name no governing law. Removal requests go to public GitHub issues; there is no private contact address.

- On the public `https` site, streams offered only over `http` fail and show as not working.

- Right after a filter change, the extra country radio stations arrive and the guide redraws; a click at that moment can be lost.
- Some names come raw from the data: `IN-OR` (Odisha) is missing from iptv-org's `subdivisions.json`; "Bangla" and "Bengali" show as two languages.
- No DASH, RTMP or RTSP. Streams that need a special referrer or user agent can't play in a browser.
- epg.pw and i.mjh.nz don't cover every country.
- Famelack categories (radio genres, webcam types like beach or city) aren't loaded: they are in ~80 separate files.
- M (mute) does nothing for YouTube embeds; use YouTube's own button.
- Some language names come from the ISO list as-is, for example "Oriya (macrolanguage)" and "Undetermined".
