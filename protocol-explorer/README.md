# Protocol Explorer

*Learn how the internet works*

Protocol Explorer shows the internet working one packet at a time. Each lesson is an isometric network (a laptop, a router, servers, the internet) with a lesson's packets travelling between the devices. Every packet appears in a packet-flow table, and you can open it to see each byte decoded, layer by layer.

It is plain HTML, CSS and JavaScript. There is no framework, no build step and no dependencies. It is a faithful port of [Protocol Explorer](https://protocol-explorer-alpha.vercel.app/) by Dilum Sanjaya. The original is built with Vite; this copy runs as classic scripts, in the same style as [Easy DSA](../dsa/).

## Run it

Serve the repository root with any static server:

```sh
python3 -m http.server 8765 --bind 127.0.0.1
# open http://localhost:8765/protocol-explorer/
```

## Use it

| Action | How |
| --- | --- |
| Play or pause | **Space**, or the Play button |
| Next / previous step | **→** / **←** (reversed in Arabic and Hebrew), or click a step under the protocol |
| One packet at a time | **S**, or the Step button |
| Jump to step 1–9 | **1** … **9** |
| Slower / faster | **[** / **]**, or the speed menu |
| Back to the overview | **Esc** |
| Network or sequence view | **V**, or the Network / Sequence switch |
| Diagram only / protocol list / fullscreen | **D** / **L** / **F** |
| Light or dark theme | **T**, or the sun/moon switch (remembered) |
| Search protocols and steps | **⌘K** / **Ctrl K** or **/** |
| Next or previous protocol | **N** / **P** |
| All shortcuts | **?** |
| Inspect a packet | Click its row in Packet Flow; **←** / **→** walk the packets, **Esc** closes |
| Language | The globe button: 23 languages (22 from the original, plus hand-written Kannada), loaded on demand (remembered) |

Progress (which steps you've seen and which protocols you've finished) is saved in `localStorage`.

## What's in it

39 protocols in three groups (Core 11, Application 19, Security 9), from HTTP, DNS and TCP to TLS, QUIC, BGP, Wi-Fi, WireGuard, IPsec and Modbus. Each has an overview, a handful of steps and a packet flow whose packets decode byte by byte.

## Project layout

```text
index.html          The page: head metadata, the early theme script, the scripts in load order
css/styles.css      All styles: tokens for light and dark, layout, panels, scene, inspector
fonts/              Noto Sans Mono (SIL Open Font License)
js/chunks.js        Chunks: loads a translation file from js/i18n/ on demand
js/lessons.js       Lesson content: devices, steps and packets for every protocol
js/wire.js          Byte writer and the RTMP lesson (built from real bytes); toolbar icons
js/progress.js      Saved progress and shared motion helpers
js/i18n.js          Language list, loading a language, S() to translate, RTL helpers
js/chrome.js        Top bar, layer meter, menus, shortcuts dialog, search palette, protocol list
js/scene.js         The isometric drawing: devices, links, packets
js/sequence.js      The sequence-diagram view
js/decoders.js      One decoder per protocol: a packet to named fields and bytes
js/frames.js        Wraps each packet in Ethernet/IP/TCP/UDP headers
js/panels.js        Packet inspector, playback controls, overview card, packet-flow table
js/network.js       The network view: scene layout and per-step animation
js/main.js          Start-up: builds the page and wires everything together
js/i18n/<code>.js   One translation file per language (plus shared.js: number and RTL formatting)
tools/              port.js: regenerates js/ from the original's build (see AGENTS.md)
```

## Documentation

- [AGENTS.md](AGENTS.md): how the code fits together and the rules for changing it. Read it first.
- [PROGRESS.md](PROGRESS.md): what was ported, how it was verified, decisions and known gaps.

## Credits

Protocol Explorer, its lessons, illustrations, translations and code are by [Dilum Sanjaya](https://x.com/DilumSanjaya); the original is at <https://protocol-explorer-alpha.vercel.app/>. The designer credit in the top bar is kept. Noto Sans Mono is used under the SIL Open Font License.
