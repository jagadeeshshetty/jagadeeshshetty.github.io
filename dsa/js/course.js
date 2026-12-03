/* Course outline: chapters and lessons. A lesson is playable when js/lessons/ registers it in window.Lessons. */
window.Course = [
  ['Foundations', 'Big-O Notation@big-o|Memory & Pointers@memory|Recursion@recursion|Divide & Conquer@divide-and-conquer'],
  ['Arrays & Strings', 'Arrays@arrays|Dynamic Arrays@dynamic-arrays|Two Pointers@two-pointers|Sliding Window@sliding-window|Prefix Sums@prefix-sums|Maximum Subarray@maximum-subarray|Merge Intervals@merge-intervals|Pattern Matching@pattern-matching|KMP Search@kmp|2D Arrays@matrices'],
  ['Linked Lists', 'Singly Linked Lists@linked-lists|Doubly Linked Lists@doubly-linked-lists|Fast & Slow Pointers@fast-slow|Reversing a List@reversing-a-list|Merging Sorted Lists@merge-sorted-lists|LRU Cache@lru-cache'],
  ['Stacks & Queues', 'Stacks@stacks|Balanced Brackets@balanced-brackets|Queues@queues|Circular Buffer@circular-buffer|Deques@deques|Monotonic Stack@monotonic-stack|Monotonic Queue@monotonic-queue'],
  ['Hashing', 'Hash Tables@hash-tables|Collision Handling@collision-handling|Resizing & Rehashing@resizing|Sets & Maps@sets-and-maps|Bloom Filters@bloom-filters'],
  ['Trees', 'Binary Trees@binary-trees|Tree Traversals@tree-traversals|Lowest Common Ancestor@lowest-common-ancestor|Binary Search Trees@binary-search-trees|BST Deletion@bst-deletion|Balanced Trees@balanced-trees|Tries@tries|Segment Trees@segment-trees'],
  ['Heaps', 'Binary Heaps@binary-heaps|Building a Heap@building-a-heap|Priority Queues@priority-queues|Top-K Problems@top-k|Median of a Stream@median-of-a-stream|Heap Sort@heap-sort'],
  ['Graphs', 'Graph Representation@graph-representation|Breadth-First Search@breadth-first-search|Depth-First Search@depth-first-search|Connected Components@connected-components|Cycle Detection@cycle-detection|Topological Sort@topological-sort|Strongly Connected Components@strongly-connected-components|Shortest Paths@shortest-paths|Bellman–Ford@bellman-ford|Floyd–Warshall@floyd-warshall|Union-Find@union-find|Minimum Spanning Trees@minimum-spanning-trees|Prim’s Algorithm@prims-algorithm'],
  ['Sorting & Searching', 'Binary Search@binary-search|Binary Search on the Answer@binary-search-on-answer|Simple Sorts@simple-sorts|Merge Sort@merge-sort|Quick Sort@quick-sort|Quickselect@quickselect|Counting & Radix Sort@counting-radix-sort|Stability & the Sorting Limit@stability-and-limits'],
  ['Greedy Algorithms', 'Interval Scheduling@interval-scheduling|Huffman Coding@huffman-coding|When Greedy Fails@when-greedy-fails'],
  ['Backtracking', 'Subsets@subsets|Permutations@permutations|N-Queens@n-queens|Solving a Maze@maze'],
  ['Dynamic Programming', 'Memoization@memoization|Tabulation@tabulation|Grid Paths@grid-paths|Knapsack@knapsack|Coin Change@coin-change|Longest Increasing Subsequence@longest-increasing-subsequence|Sequences@sequences|Edit Distance@edit-distance'],
  ['Bit Manipulation', 'Bits & Masks@bits-and-masks|Bit Tricks@bit-tricks|Bitsets@bitsets'],
  ['Hard Problems', 'P vs NP@p-vs-np'],
].map(([title, list], i) => ({
  num: String(i + 1).padStart(2, '0'),
  title,
  lessons: list.split('|').map((s, j) => {
    const [name, id] = s.split('@');
    return { name, id, chapter: i, index: j };
  }),
}));

window.Lessons = {}; // filled by js/lessons/*.js
