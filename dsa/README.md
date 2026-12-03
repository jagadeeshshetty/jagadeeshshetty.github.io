# Easy DSA

*Visualize the DSA*

Easy DSA teaches data structures and algorithms one small step at a time. Each lesson is an isometric 3D illustration paired with a short card of text and the matching pseudocode. When you step forward, the illustration animates exactly the change that step describes and nothing else.

It is plain HTML, CSS and JavaScript. There is no framework, no build step and no dependencies.

## Run it

The scripts are classic (non-module) scripts, so any static server works:

```sh
python3 -m http.server 8765
# open http://localhost:8765/#/big-o/1
```

Opening `index.html` straight from disk also works in most browsers.

## Use it

| Action | How |
| --- | --- |
| Step forward / back | **→** / **←**, the Next and Back buttons, or click a step in "In this lesson" |
| Jump to a lesson | Click it in the Course tree, or go to `#/<lesson-id>/<step>` (e.g. `#/stacks/3`) |
| Search lessons | **⌘K** / **Ctrl K**, then type |
| Dark mode | The moon button (remembered in `localStorage`) |

## What's built

| Chapter | Lesson | Steps |
| --- | --- | --- |
| Foundations | Big-O Notation | 7 |
| Foundations | Memory & Pointers | 7 |
| Foundations | Recursion | 7 |
| Foundations | Divide & Conquer | 7 |
| Arrays & Strings | Arrays | 6 |
| Stacks & Queues | Stacks | 6 |

The other 80 lessons in the course tree show "This lesson hasn't been built yet." The Practice, Cheatsheets, Challenges and Progress tabs and the language button are placeholders.

See [PROGRESS.md](PROGRESS.md) for what each lesson contains and what comes next.

## Project layout

```text
index.html            App shell: top bar, course sidebar, stage, step rail, step card, pseudocode
css/styles.css        Design tokens (light + dark), layout, components, scene colours and transitions
js/iso.js             Isometric kit: projection, shape helpers, and the Stage animation engine
js/course.js          The course outline (chapters → lessons) and the empty Lessons registry
js/lessons/*.js       One file per built lesson: scene builder, steps, pseudocode
js/app.js             Routing, sidebar tree, step rail, step card, keyboard, theme
```

## Documentation

- [AGENTS.md](AGENTS.md): working rules and context for anyone (human or AI) changing the code. Read it first.
- [docs/DESIGN.md](docs/DESIGN.md): the design philosophy for the visuals, the motion and the code.
- [PROGRESS.md](PROGRESS.md): the lesson log, the patterns each lesson introduced, and the backlog.

## Credits

The layout, illustration style and step-by-step motion are modelled on [Byte-Sized Algorithms](https://byte-sized-algorithms.vercel.app/). The lesson text here is our own wording. This is a local study project and is not published.
