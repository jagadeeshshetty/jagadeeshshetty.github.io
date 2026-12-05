# System Design

*An interactive course*

System Design teaches how big systems are built, one idea at a time. Each lesson is an animated isometric diagram (users, load balancers, servers, caches, databases, queues) that you step through. Each step changes the diagram and comes with a short card of text, live metrics and a key idea. The course goes from one server to whole-system designs for millions of users.

It is plain HTML, CSS and JavaScript. There is no framework, no build step and no dependencies. It is a faithful port of [System Design](https://designed-to-scale.vercel.app/) by Dilum Sanjaya. The original is built with Vite; this copy runs as classic scripts, in the same style as [Easy DSA](../dsa/).

## Run it

Serve the repository root with any static server:

```sh
python3 -m http.server 8765 --bind 127.0.0.1
# open http://localhost:8765/system-design/#/latency-throughput/1
```

## Use it

| Action | How |
| --- | --- |
| Next / previous step | **→** / **←** (reversed in Arabic and Hebrew), the Back and Next buttons, or a step in "In this lesson" |
| Jump to a lesson | The Course tree, or `#/<lesson-id>/<step>` (e.g. `#/caching/3`) |
| Replay the step | **R**, or Replay |
| Pause / play the traffic | **Space**, or Pause |
| Fit the diagram | **0** |
| Search lessons and concepts | **⌘K** / **Ctrl K**, or the search box |
| Read aloud | **L** turns it on or off, **P** pauses (where the browser has a voice for the language) |
| Language | The language menu: 22 languages (21 from the original, plus hand-written Kannada), loaded on demand (`?lang=<code>` in the link also works) |
| Dark mode | The moon button (remembered) |

Progress, the last lesson, recent searches and settings are saved in `localStorage` (keys starting `sdt:`). Practice, Design Lab and Cheatsheets show "coming soon", as in the original.

## What's in it

| Chapter | Lessons |
| --- | --- |
| 01. Foundations | How a Request Travels · Latency & Throughput · Napkin Math |
| 02. Scaling | Vertical vs Horizontal · Load Balancing · Stateless Services · Caching · Content Delivery |
| 03. Data & Storage | SQL vs NoSQL · Indexes · Storage Engines · Replication · Sharding · Consistent Hashing · Unique IDs at Scale · CAP & Consistency · Consensus & Leaders · Transactions & Isolation · Files & Media |
| 04. Communication | REST, RPC & GraphQL · Message Queues · Pub/Sub & Events · Real-time Updates |
| 05. Reliability | Redundancy & Failover · Rate Limiting · Timeouts & Retries · Observability |
| 06. Architecture | Monolith vs Microservices · Service Discovery · Sagas & Distributed Tx · Batch & Stream Processing |
| 07. Security | Authentication · Authorization · Encryption & Secrets |
| 08. Shipping | Testing · CI/CD & Deployments |
| 09. Whole Systems | HLD & LLD · Design a URL Shortener · Design a News Feed · Design a Chat System |

40 lessons in 9 chapters.

## Project layout

```text
index.html                 The page: head metadata, the early theme/language/layout script, the scripts in load order
css/styles.css             All styles: tokens for light and dark, layout, cards, stage, menus
fonts/                     JetBrains Mono (SIL Open Font License), split by script
js/chunks.js               Chunks: loads a translation file from js/i18n/ on demand
js/icons.js                The line-icon set and its SVG helpers
js/lessons-1.js            Course content, part 1: step kinds, chapters, diagram building blocks, early lessons
js/draw.js                 Translation lookup O() and the isometric drawing kit
js/lessons-2.js            Course content, part 2: the remaining lessons
js/stage.js                The stage: SVG helpers, easing, the Stage class that draws a step and animates traffic
js/i18n.js                 Which chunk holds each language's text; loading and applying it
js/search.js               The search index (every language) and the search palette
js/speech.js               Read aloud
js/app.js                  The app: shell, course tree, lesson view, timeline, menus, theme, layout, keyboard, start-up
js/i18n/<lang>/ui.js       Interface strings per language
js/i18n/<lang>/lessons/<id>.js   One lesson's text per language
js/i18n/lessons-<lang>.js  Every lesson's text in one file (used by search)
tools/                     port.js: regenerates js/ from the original's build (see AGENTS.md)
```

## Documentation

- [AGENTS.md](AGENTS.md): how the code fits together and the rules for changing it. Read it first.
- [PROGRESS.md](PROGRESS.md): what was ported, how it was verified, decisions and known gaps.

## Credits

System Design, its lessons, diagrams, translations and code are by [Dilum Sanjaya](https://x.com/DilumSanjaya); the original is at <https://designed-to-scale.vercel.app/>. The designer credit in the top bar is kept. JetBrains Mono is used under the SIL Open Font License.
