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
| Search lessons | **⌘K** / **Ctrl K** or the search box: recent lessons, chapters, and matches in names, step titles and step text |
| Language | The globe button: 22 languages (21 from the reference, plus hand-written Kannada), switched in place (remembered in `localStorage`) |
| Pseudocode language | The **EN / <language>** switch on the Pseudocode card (shown when the page is not in English). Pseudocode is English by default; the choice is remembered in `localStorage` |
| Dark mode | The moon button (remembered in `localStorage`) |

## What's built

| Chapter | Lesson | Steps |
| --- | --- | --- |
| Foundations | Big-O Notation | 7 |
| Foundations | Memory & Pointers | 7 |
| Foundations | Recursion | 7 |
| Foundations | Divide & Conquer | 7 |
| Arrays & Strings | Arrays | 6 |
| Arrays & Strings | Dynamic Arrays | 7 |
| Arrays & Strings | Two Pointers | 6 |
| Arrays & Strings | Sliding Window | 6 |
| Arrays & Strings | Prefix Sums | 6 |
| Arrays & Strings | Maximum Subarray | 6 |
| Arrays & Strings | Merge Intervals | 6 |
| Arrays & Strings | Pattern Matching | 6 |
| Arrays & Strings | KMP Search | 6 |
| Arrays & Strings | 2D Arrays | 5 |
| Linked Lists | Singly Linked Lists | 7 |
| Linked Lists | Doubly Linked Lists | 6 |
| Linked Lists | Fast & Slow Pointers | 7 |
| Linked Lists | Reversing a List | 8 |
| Linked Lists | Merging Sorted Lists | 6 |
| Linked Lists | LRU Cache | 6 |
| Stacks & Queues | Stacks | 6 |
| Stacks & Queues | Balanced Brackets | 6 |
| Stacks & Queues | Queues | 6 |
| Stacks & Queues | Circular Buffer | 6 |
| Stacks & Queues | Deques | 8 |
| Stacks & Queues | Monotonic Stack | 8 |
| Stacks & Queues | Monotonic Queue | 6 |
| Hashing | Hash Tables | 6 |
| Hashing | Collision Handling | 6 |
| Hashing | Resizing & Rehashing | 5 |
| Hashing | Sets & Maps | 6 |
| Hashing | Bloom Filters | 6 |
| Trees | Binary Trees | 6 |
| Trees | Tree Traversals | 5 |
| Trees | Lowest Common Ancestor | 6 |
| Trees | Binary Search Trees | 6 |
| Trees | BST Deletion | 6 |
| Trees | Balanced Trees | 6 |
| Trees | Tries | 6 |
| Trees | Segment Trees | 6 |
| Heaps | Binary Heaps | 6 |
| Heaps | Building a Heap | 6 |
| Heaps | Priority Queues | 6 |
| Heaps | Top-K Problems | 6 |
| Heaps | Median of a Stream | 6 |
| Heaps | Heap Sort | 6 |
| Graphs | Graph Representation | 6 |
| Graphs | Breadth-First Search | 5 |
| Graphs | Depth-First Search | 6 |
| Graphs | Connected Components | 5 |
| Graphs | Cycle Detection | 5 |
| Graphs | Topological Sort | 6 |
| Graphs | Strongly Connected Components | 7 |
| Graphs | Shortest Paths | 6 |
| Graphs | Bellman–Ford | 6 |
| Graphs | Floyd–Warshall | 6 |
| Graphs | Union-Find | 6 |
| Graphs | Minimum Spanning Trees | 5 |
| Graphs | Prim’s Algorithm | 6 |
| Sorting & Searching | Binary Search | 7 |
| Sorting & Searching | Binary Search on the Answer | 6 |
| Sorting & Searching | Simple Sorts | 8 |
| Sorting & Searching | Merge Sort | 6 |
| Sorting & Searching | Quick Sort | 6 |
| Sorting & Searching | Quickselect | 6 |
| Sorting & Searching | Counting & Radix Sort | 8 |
| Sorting & Searching | Stability & the Sorting Limit | 7 |
| Greedy Algorithms | Interval Scheduling | 6 |
| Greedy Algorithms | Huffman Coding | 6 |
| Greedy Algorithms | When Greedy Fails | 6 |
| Backtracking | Subsets | 5 |
| Backtracking | Permutations | 7 |
| Backtracking | N-Queens | 6 |
| Backtracking | Solving a Maze | 6 |
| Dynamic Programming | Memoization | 6 |
| Dynamic Programming | Tabulation | 6 |
| Dynamic Programming | Grid Paths | 6 |
| Dynamic Programming | Knapsack | 6 |
| Dynamic Programming | Coin Change | 6 |
| Dynamic Programming | Longest Increasing Subsequence | 6 |
| Dynamic Programming | Sequences | 6 |
| Dynamic Programming | Edit Distance | 5 |
| Bit Manipulation | Bits & Masks | 6 |
| Bit Manipulation | Bit Tricks | 7 |
| Bit Manipulation | Bitsets | 6 |
| Hard Problems | P vs NP | 6 |

All 86 lessons are built. The Practice, Cheatsheets, Challenges and Progress tabs and the language button are placeholders.

See [PROGRESS.md](PROGRESS.md) for what each lesson contains and what comes next.

## Project layout

```text
index.html            App shell: top bar, course sidebar, stage, step rail, step card, pseudocode
css/styles.css        Design tokens (light + dark), layout, components, scene colours and transitions
js/iso.js             Isometric kit: projection, shape helpers, and the Stage animation engine
js/scene.js           Iso.Scene: the tween-target engine newer lessons use
js/shapes.js          Iso.K: shapes for Scene lessons
js/kit-*.js           Scene kits shared by several lessons (strip, sort row, table, …)
js/course.js          The course outline (chapters → lessons) and the empty Lessons registry
js/lessons/*.js       One file per built lesson: scene builder, steps, pseudocode
js/i18n.js            T() / I18N: language list, loading, lookup with {placeholder} templates, RTL
js/i18n/<code>.js     One dictionary per language (English → translation), generated by tools/i18n_gen.py
js/app.js             Routing, sidebar tree, step rail, step card, search palette, language panel, keyboard, theme
tools/                i18n_parse.py and i18n_gen.py: rebuild the dictionaries from the reference's chunks
```

## Documentation

- [AGENTS.md](AGENTS.md): working rules and context for anyone (human or AI) changing the code. Read it first.
- [docs/DESIGN.md](docs/DESIGN.md): the design philosophy for the visuals, the motion and the code.
- [PROGRESS.md](PROGRESS.md): the lesson log, the patterns each lesson introduced, and the backlog.

## Credits

The layout, illustration style and step-by-step motion are modelled on [Byte-Sized Algorithms](https://byte-sized-algorithms.vercel.app/). The lesson text here is our own wording. This is a local study project and is not published.
