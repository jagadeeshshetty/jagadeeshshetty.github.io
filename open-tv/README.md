# OpenTV

Free, public live TV and radio streams from around the world, in plain HTML, CSS and JavaScript.
It looks like [Protocol Explorer](../protocol-explorer/): the same font, blue ink, hairline rules and corner-bracket logo.

## Run

```sh
python3 -m http.server 8765 --bind 127.0.0.1   # from the repository root
# open http://localhost:8765/open-tv/
node open-tv/test/data.test.js                  # parser self-check
```

## Files

| File | What it holds |
| --- | --- |
| `index.html` | The page: top bar, filters and playlists, player, information panel, guide |
| `css/styles.css` | All styles, light and dark, desktop to phone |
| `js/data.js` | Pure helpers: M3U parsing, XMLTV times, day keys, flags. Runs in Node for the test |
| `js/player.js` | The player: hls.js where Media Source exists, native HLS elsewhere, plain files directly |
| `js/app.js` | Playlists and daily checks, filters, guide data, the guide grid, the information panel, keys |
| `vendor/hls.min.js` | hls.js 1.7.5, unchanged from npm (checked byte for byte against the npm tarball) |

## Data

- **Playlists**: [iptv-org](https://github.com/iptv-org/iptv) and [Free-TV](https://github.com/Free-TV/IPTV), plus any `.m3u` URL the user adds.
- **Country, state, language**: country comes from the playlist (`tvg-country`, or the `tvg-id` suffix). State and language come from the iptv-org API (`feeds.json`, `languages.json`, `subdivisions.json`), matched by `tvg-id`.
- **Programme guide**: [epg.pw](https://epg.pw) publishes one XMLTV file per country (`epg_IN.xml.gz`). OpenTV loads it for the chosen country, the channel being watched, and the browser's own region. Guide channels are matched by `tvg-id`, else by name within that country. Users can add more XMLTV URLs.

## Daily health

Everything is kept in `localStorage` under `open-tv:*`, per calendar day:

- **Streams**: each channel is checked once a day (what's on screen first, 6 at a time, 3 while something plays). A check fetches the first bytes and expects a playlist (`#EXTM3U`) or media. Playing a channel records the real outcome. Channels that fail are greyed out, struck through and sorted last; the information panel still offers "Try anyway". Results older than 30 days are dropped.
- **Playlists**: downloaded on every visit. A playlist is down for the day if it can't be downloaded or every channel in it failed. Down playlists are greyed out and their channels leave the guide. The 7 squares show the last 7 days.

## Known limits

- A browser can only play what the stream server lets other websites read (CORS). Safari also falls back to its own player, which doesn't need CORS. Streams that need a special user agent or referrer can't play in any browser.
- On an `https` page, `http` streams are blocked by the browser, so they count as not working there.
- DASH (`.mpd`), RTMP and RTSP streams aren't supported.
- epg.pw doesn't publish a guide for every country. Channels without one show a single "Live" block.
