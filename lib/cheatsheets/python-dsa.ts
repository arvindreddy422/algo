import type { CheatSheet } from "@/lib/cheatsheets/types";

export const pythonDsaSheet: CheatSheet = {
  slug: "python-dsa",
  title: "Python DSA Weapons & Arena",
  subtitle:
    "Battle-tested Python 3 stdlib weapons, complexity traps, company arena tactics (Google, Meta, Rubrik, Rippling, ByteDance, Startups), and copy-ready templates.",
  guideFile: "python-dsa-guide.md",
  sections: [
    {
      id: "weapons-rack",
      title: "01 · Weapons Rack: Python Stdlib Arsenal & Traps",
      intro:
        "Speed and accuracy in interviews come from zero-hesitation fluency with Python's `collections`, `heapq`, `bisect`, `functools`, and avoiding silent `O(n)` or mutability bugs.",
      quick: [
        ["O(1) queue / deque ends", "from collections import deque  # append/appendleft/pop/popleft"],
        ["Frequency counts & multiset ops", "from collections import Counter  # c1 & c2 (min), c1 | c2 (max), +c (pos only)"],
        ["Graph adjacency / buckets", "from collections import defaultdict  # defaultdict(list), defaultdict(int)"],
        ["Min-heap / Max-heap", "import heapq  # heapify O(n), heappush/heappop O(log n); negate for max-heap"],
        ["Binary search (lower/upper bound)", "from bisect import bisect_left, bisect_right"],
        ["Top-down DP memoization", "from functools import cache  # remember fn.cache_clear() on huge inputs"],
        ["Infinite / Combinatorics", "import math  # math.inf, math.comb(n, k), math.gcd, math.isqrt(n)"],
        ["Deep DFS / Tree recursion guard", "import sys; sys.setrecursionlimit(200_000)"],
      ],
      groups: [
        {
          title: "Stdlib Weapons & Python Footguns",
          snippets: [
            {
              title: "collections: deque, Counter, defaultdict & dict order",
              lang: "python",
              desc: "`list.pop(0)` is **O(n)** and causes TLE on large BFS grids. Always use `deque`. Since Python 3.7+, `dict` preserves insertion order (`pop(next(iter(d)))` evicts oldest in **O(1)**).",
              code: `from collections import Counter, defaultdict, deque

q = deque([(0, 0, 0)])
r, c, dist = q.popleft()              # O(1), unlike list.pop(0) O(n)

cnt = Counter("abracadabra")          # {'a': 5, 'b': 2, 'r': 2, 'c': 1, 'd': 1}
top2 = cnt.most_common(2)             # [('a', 5), ('b', 2)]
# Counter arithmetic: +cnt drops <= 0 counts; c1 <= c2 checks sub-multiset!

adj = defaultdict(list)
for u, v in edges:
    adj[u].append(v)

# O(1) FIFO eviction using built-in dict (Python 3.7+)
cache = {}
cache["k1"] = 1; cache["k2"] = 2
oldest_key = next(iter(cache))        # 'k1' in O(1)
del cache[oldest_key]`,
            },
            {
              title: "heapq: Min/Max-Heap, Object Tie-Breaker & Lazy Deletion",
              lang: "python",
              desc: "`heapq.heapify(arr)` builds a heap in **O(n)** (faster than `n` pushes). When sorting `(priority, node)`, if `node` isn't comparable, add an integer tie-breaker `(prio, uid, node)` so Python never crashes with `TypeError: '<' not supported`.",
              code: `import heapq

# O(n) heapify + O(k log n) top-K smallest
nums = [9, 1, 5, 3, 7]
heapq.heapify(nums)
smallest = heapq.heappop(nums)          # 1

# Max-Heap: negate numbers; or heapq.nlargest(k, nums) -> O(n log k)
max_h = [-x for x in [9, 1, 5]]
heapq.heapify(max_h)
largest = -heapq.heappop(max_h)         # 9

# Custom tuple with monotonic uid tie-breaker (safe for non-comparable payloads)
pq = []
for uid, (score, payload) in enumerate(items):
    heapq.heappush(pq, (-score, uid, payload))

# Lazy deletion pattern (when invalidating stale heap entries in O(1)):
# Mark key dead in a dict/set, skip popped items while top is dead/stale.`,
            },
            {
              title: "bisect & sorting traps (custom key vs cmp_to_key)",
              lang: "python",
              desc: "Never build a comparator when a tuple `key=` works (`cmp_to_key` is ~5x slower). Understand exact `bisect_left` vs `bisect_right` index semantics.",
              code: `from bisect import bisect_left, bisect_right
from functools import cmp_to_key

a = [10, 20, 20, 20, 30]
l = bisect_left(a, 20)     # 1 -> first idx >= 20  (count < 20 is l)
r = bisect_right(a, 20)    # 4 -> first idx >  20  (freq of 20 is r - l)
# Last index <= x is bisect_right(a, x) - 1; Last index < x is bisect_left(a, x) - 1

# Fast multi-key sort: ascending start, descending end
intervals.sort(key=lambda iv: (iv[0], -iv[1]))

# When custom pairwise order is mandatory (e.g., Largest Number: "3" + "30" > "30" + "3"):
strs.sort(key=cmp_to_key(lambda x, y: -1 if x + y > y + x else (1 if x + y < y + x else 0)))`,
            },
            {
              title: "Critical Python Interview Bug & TLE Traps",
              lang: "python",
              desc: "Four classic traps that burn even experienced Python backend engineers during live coding.",
              code: `# 1. TRAP: Shallow list multiplication copies references!
bad = [[0] * 4] * 3
bad[0][1] = 9                         # mutates ALL 3 rows! -> [[0,9,0,0], [0,9,0,0], ...]
good = [[0] * 4 for _ in range(3)]    # independent rows

# 2. TRAP: String concatenation in a loop is O(n^2) memory churn
parts = []
for ch in chars:
    parts.append(ch)
res = "".join(parts)                  # O(n)

# 3. TRAP: Floor division on negatives! Python // rounds toward -infinity, NOT 0!
print(-3 // 2)                        # -2 (C/Java give -1!)
print(int(-3 / 2))                    # -1 -> always use int(a / b) for truncate-toward-zero

# 4. TRAP: Mutable default arguments & slicing copies inside recursion
# Avoid arr[1:] inside DFS (O(n) copy per call -> O(n^2) total); pass indices (i, j)!`,
              warn: "**Negative modulo/division (`-3 // 2 == -2`)** and **`[[0]*n]*m` shallow rows** are the #1 silent WA bugs in Python coding rounds.",
            },
          ],
          tables: [
            {
              title: "Python Built-in Complexity Cheat Sheet",
              columns: ["Operation", "Average Time", "Hidden Pitfall"],
              rows: [
                ["`list.append` / `list.pop()`", "O(1) amortized", "`list.pop(0)` / `list.insert(0, x)` is **O(n)** — use `deque`"],
                ["`x in list` vs `x in set/dict`", "O(n) vs **O(1)**", "Converting `set(arr)` before membership checks saves TLE"],
                ["`list[l:r]` slice", "O(r - l)", "Slicing inside recursion adds O(N) hidden copy per stack frame"],
                ["`dict` / `set` insert/lookup", "O(1) expected", "Mutable objects (`list`, `set`) aren't hashable; use `tuple`/`frozenset`"],
                ["`heapq.heapify` / `heappush`", "O(n) / O(log n)", "No built-in decrease-key; push duplicate + lazy-skip stale distance"],
                ["`SortedList` (3rd-party)", "O(log n)", "Standard LeetCode/Rubrik interviews have stdlib only unless stated—know `bisect` / Fenwick / Heap fallback"],
              ],
            },
          ],
        },
      ],
    },
    {
      id: "arena-matrix",
      title: "02 · Arena Matrix: Big Tech, Rubrik, Rippling & Startup Playbooks",
      intro:
        "Every company tests a distinct arena style. Know **what patterns they spam**, **the time/quality bar**, and **how to pick your algorithm directly from input constraints `N`**.",
      groups: [
        {
          title: "Constraints -> Complexity -> Weapon",
          snippets: [
            {
              title: "Read N first: Map input size to required algorithm in 10 seconds",
              lang: "plaintext",
              desc: "Python executes roughly ~10^6–5*10^6 simple operations per second in online judges (slower than C++, so tight constant factors matter).",
              code: `Constraint N       Target Complexity   Typical Weapons
N <= 12            O(n!) / O(n * 2^n)  Permutations, Backtracking, TSP Bitmask
N <= 20..22        O(2^n) / O(n * 2^n) Subsets, Meet-in-the-middle (N<=40 -> 2^(N/2)), Bitmask DP
N <= 500           O(n^3)              Floyd-Warshall, Interval DP, Matrix DP
N <= 2,000..5,000  O(n^2)              2D Grid/String DP, All-pairs nested loop, BFS from every node
N <= 10^5          O(n log n) or O(n)  Sort + Greedy/Two-Ptr, Heap, Bisect, Topo, Dijkstra, DSU, BIT/SegTree
N <= 10^6..10^7    O(n)                HashMap/Set, Sliding Window, Monotonic Stack/Queue, Prefix Sum
N >= 10^9          O(log n) or O(1)    Binary Search on Answer, Math / Matrix Exponentiation`,
            },
            {
              title: "Fast 45-Minute Interview Loop (How top candidates execute)",
              lang: "plaintext",
              desc: "Don't jump straight into typing. Companies score problem decomposition, invariant rigor, clean Python, and dry-run verification.",
              code: `1. Clarify (3 min): Types, duplicates, negatives, sorted?, empty input, N bounds, overflow?
2. State brute force + bottleneck (2 min): Name exact O() and what redundant work you eliminate.
3. Lock invariant BEFORE coding (3 min): Write 2-line state/invariant comment -> get interviewer nod.
4. Code cleanly in Python (15-20 min): Descriptive names, helper functions, shallow nesting, no dead branches.
5. Dry-run trace (5 min): Trace empty/1-elem/tie/negative case line-by-line out loud and fix typos first.
6. Scale follow-up (5 min): Mention streaming, distributed sharding, concurrency locks, or memory cap.`,
            },
          ],
          tables: [
            {
              title: "Company Arena Guide (Google, Meta, Rubrik, Rippling, ByteDance, Startups)",
              columns: ["Company Arena", "Highest-Frequency Patterns", "How They Reject Candidates (Avoid These!)"],
              rows: [
                ["**Google**", "Graphs (BFS/Dijkstra/Topo/DSU), Intervals & Sweep-Line, Tries, 2D/Tree/State DP, Design (Snapshot/Autocomplete)", "Jumping into code without stating graph/DP invariants, failing scale follow-up (e.g., `N = 10^9` or memory limits)"],
                ["**Meta**", "Two Pointers, Sliding Window, Trees (LCA, Vertical Order, BST), Subarray Sum, Monotonic Stack, Merge Intervals, BFS", "Taking 30 min on Problem 1 (Meta expects **2 bug-free Mediums in ~35 min**), ignoring edge cases like empty tree or ties"],
                ["**Rubrik**", "Data Structure Design (LRU/LFU, Versioned KV, All-O(1), In-Memory File System), Rate Limiter, Concurrency-flavored DSA, Intervals", "Messy `O(n)` hacks when `O(1)`/`O(log n)` is achievable, weak explanation of locks/concurrency/memory tradeoffs"],
                ["**Rippling**", "Multi-part Business/Infra DS machines: Expense/Payout Ledger, Spreadsheet with Cycles, Transactional KV (`BEGIN/COMMIT/ROLLBACK`), Song/Rule Analytics", "Over-engineering Part 1 or tightly coupling logic so Part 2/Part 3 requirement changes force a total rewrite"],
                ["**ByteDance**", "Binary Search on Answer, Hard DP (Tree/Bitmask/Monotonic Queue), Fenwick/Segment Tree, Shortest Path + State, Greedy", "Python TLE from sloppy `O(n^2)` slices, forgetting lazy deletion / path compression, missing tricky greedy counterexamples"],
                ["**Top Startups & Mid-Level**", "Core NeetCode/Grind 169 (Hash/Window/Stack/BFS/Heap/Intervals/Topo) + clean OOP DS + debugging real specs", "Unreadable variable soup, forgetting base cases, or inability to talk cleanly through time/space complexity"],
              ],
            },
          ],
        },
      ],
    },
    {
      id: "window-twoptr-prefix",
      title: "03 · Sliding Window, Two Pointers & Prefix Sums",
      intro:
        "Bread-and-butter for **Meta, Google, and startup screeners**. Master the `at_most(k)` subtraction trick, `{0: 1}` prefix-hash seeding, and difference arrays.",
      groups: [
        {
          title: "Window & Prefix Templates",
          snippets: [
            {
              title: "Variable Sliding Window + Exact-K via At-Most(K) - At-Most(K-1)",
              lang: "python",
              desc: "Finding substrings/subarrays with **exactly K distinct** directly breaks single-shrink windows. Compute `at_most(k) - at_most(k - 1)` cleanly in `O(n)`.",
              code: `from collections import defaultdict

def count_at_most_k_distinct(nums: list[int], k: int) -> int:
    freq = defaultdict(int)
    left = ans = 0
    for right, x in enumerate(nums):
        freq[x] += 1
        while len(freq) > k:
            y = nums[left]
            freq[y] -= 1
            if freq[y] == 0:
                del freq[y]           # shrink len(freq) cleanly!
            left += 1
        ans += right - left + 1       # all subarrays ending at right
    return ans

def count_exact_k_distinct(nums: list[int], k: int) -> int:
    return count_at_most_k_distinct(nums, k) - count_at_most_k_distinct(nums, k - 1)`,
            },
            {
              title: "Prefix Sum + HashMap (Subarray Sum = K) & Difference Array",
              lang: "python",
              desc: "Negative numbers break Sliding Window (`shrink` stops being monotonic)—switch immediately to **Prefix Sum + HashMap** seeded with `{0: 1}`.",
              code: `from collections import defaultdict

def subarray_sum_equals_k(nums: list[int], k: int) -> int:
    seen = defaultdict(int)
    seen[0] = 1                       # empty prefix sum = 0 occurred once!
    cur = ans = 0
    for x in nums:
        cur += x
        ans += seen[cur - k]          # previous prefix == cur - k
        seen[cur] += 1
    return ans

def range_add_difference_array(n: int, updates: list[tuple[int, int, int]]) -> list[int]:
    diff = [0] * (n + 1)
    for l, r, delta in updates:
        diff[l] += delta
        diff[r + 1] -= delta          # requires diff len n+1
    res, run = [], 0
    for i in range(n):
        run += diff[i]
        res.append(run)
    return res`,
            },
          ],
        },
      ],
    },
    {
      id: "monotonic-intervals",
      title: "04 · Monotonic Stack, Monotonic Deque & Line Sweep",
      intro:
        "Whenever you hear **'next greater/smaller'**, **'sliding window max'**, **'histogram rectangle'**, or **'max overlapping meetings/bandwidth'**, pull these templates.",
      groups: [
        {
          title: "Monotonic Stack, Sliding Max & Sweep-Line",
          snippets: [
            {
              title: "Monotonic Stack (Next Greater + Largest Histogram in O(n))",
              lang: "python",
              desc: "Always push **indices** (not values) onto the stack so you know both width `i - stack[-1] - 1` and value `arr[idx]`. Appending a sentinel `0` flushes remaining bars cleanly.",
              code: `def next_greater_indices(nums: list[int]) -> list[int]:
    res = [-1] * len(nums)
    st = []                           # indices with strictly decreasing nums[idx]
    for i, x in enumerate(nums):
        while st and nums[st[-1]] < x:
            res[st.pop()] = i
        st.append(i)
    return res

def largest_rectangle_area(heights: list[int]) -> int:
    st = []                           # non-decreasing heights
    best = 0
    for i, h in enumerate(heights + [0]):   # sentinel 0 flushes stack at end
        while st and heights[st[-1]] > h:
            height = heights[st.pop()]
            left = st[-1] if st else -1
            best = max(best, height * (i - left - 1))
        st.append(i)
    return best`,
            },
            {
              title: "Sliding Window Maximum (`deque` in O(n)) & Sweep-Line Events",
              lang: "python",
              desc: "For Line Sweep (Meeting Rooms II / Car Pooling), check tie-breaking at identical timestamps: `-1` before `+1` means ending at `t` frees the room before starting at `t`.",
              code: `from collections import deque

def max_sliding_window(nums: list[int], k: int) -> list[int]:
    dq = deque()                      # decreasing indices; front = current window max
    out = []
    for i, x in enumerate(nums):
        if dq and dq[0] <= i - k:
            dq.popleft()
        while dq and nums[dq[-1]] <= x:
            dq.pop()
        dq.append(i)
        if i >= k - 1:
            out.append(nums[dq[0]])
    return out

def max_overlapping_intervals(intervals: list[tuple[int, int]]) -> int:
    events = []
    for s, e in intervals:
        events.append((s, 1))
        events.append((e, -1))        # -1 sorts before +1 at same timestamp (half-open [s, e))
    events.sort()
    cur = best = 0
    for _, delta in events:
        cur += delta
        best = max(best, cur)
    return best`,
            },
          ],
        },
      ],
    },
    {
      id: "binary-search",
      title: "05 · Binary Search & Binary Search on Answer",
      intro:
        "Never waste 10 minutes debugging `+1` / `-1` off-by-one bugs. Memorize ONE invariant template for **First True predicate** (`lo < hi`) and **Rotated Array**.",
      groups: [
        {
          title: "Unified Predicate Binary Search",
          snippets: [
            {
              title: "First True Predicate (Koko / Ship Packages / Split Array / Min Max)",
              lang: "python",
              desc: "Works for ANY monotonic boolean array `[False, ..., False, True, ..., True]`. Returns the smallest `x` in `[lo, hi]` where `feasible(x)` is `True`.",
              code: `def first_true(lo: int, hi: int, feasible) -> int:
    # Invariant: answer lies in [lo, hi] (assume feasible(hi) is True)
    while lo < hi:
        mid = (lo + hi) // 2          # rounds DOWN -> matches hi = mid
        if feasible(mid):
            hi = mid                  # mid could be answer
        else:
            lo = mid + 1              # mid is definitely too small
    return lo

def last_true(lo: int, hi: int, feasible) -> int:
    # For [True, ..., True, False, ..., False]:
    while lo < hi:
        mid = (lo + hi + 1) // 2      # MUST round UP when setting lo = mid!
        if feasible(mid):
            lo = mid
        else:
            hi = mid - 1
    return lo`,
              warn: "In `last_true`, if you set `lo = mid` with `(lo + hi) // 2`, `lo + 1 == hi` infinite loops! Always round `mid` UP `(lo + hi + 1) // 2` when assigning `lo = mid`.",
            },
            {
              title: "Search in Rotated Sorted Array",
              lang: "python",
              desc: "At every `mid`, at least one half (`[lo, mid]` or `[mid, hi]`) is guaranteed sorted. Check whether `target` falls inside that sorted half.",
              code: `def search_rotated(nums: list[int], target: int) -> int:
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if nums[lo] <= nums[mid]:     # left half [lo..mid] is sorted
            if nums[lo] <= target < nums[mid]:
                hi = mid - 1
            else:
                lo = mid + 1
        else:                         # right half [mid..hi] is sorted
            if nums[mid] < target <= nums[hi]:
                lo = mid + 1
            else:
                hi = mid - 1
    return -1`,
            },
          ],
        },
      ],
    },
    {
      id: "graphs-dsu",
      title: "06 · Graphs: BFS, Dijkstra, 0-1 BFS, Topo Sort & Union-Find",
      intro:
        "**Google and ByteDance** love disguising non-obvious problems as shortest-path graphs, topological dependencies, or dynamic connectivity (`DSU`).",
      groups: [
        {
          title: "Graph & Shortest-Path Weapons",
          snippets: [
            {
              title: "Multi-Source Grid BFS (Mark Visited on Enqueue!)",
              lang: "python",
              desc: "Marking visited when *popping* instead of when *pushing* causes duplicate cells in the queue and exponential TLE on grids.",
              code: `from collections import deque

def grid_bfs(grid: list[list[int]], sources: list[tuple[int, int]]) -> int:
    R, C = len(grid), len(grid[0])
    q = deque()
    seen = set()
    for r, c in sources:
        q.append((r, c, 0))
        seen.add((r, c))              # mark visited BEFORE pushing!
    max_d = 0
    while q:
        r, c, d = q.popleft()
        max_d = max(max_d, d)
        for nr, nc in ((r+1, c), (r-1, c), (r, c+1), (r, c-1)):
            if 0 <= nr < R and 0 <= nc < C and (nr, nc) not in seen and grid[nr][nc] == 1:
                seen.add((nr, nc))    # mark visited ON enqueue!
                q.append((nr, nc, d + 1))
    return max_d`,
            },
            {
              title: "Kahn's Topological Sort (DAG Ordering + Cycle Detection)",
              lang: "python",
              desc: "Clean iterative dependency resolution (Course Schedule, Alien Dictionary, Rippling build/rule DAGs). If `len(order) < n`, a cycle exists.",
              code: `from collections import defaultdict, deque

def topo_sort(n: int, edges: list[tuple[int, int]]) -> list[int]:
    adj = defaultdict(list)
    indeg = [0] * n
    for u, v in edges:                # u -> v (u must come before v)
        adj[u].append(v)
        indeg[v] += 1
    q = deque(i for i in range(n) if indeg[i] == 0)
    order = []
    while q:
        u = q.popleft()
        order.append(u)
        for v in adj[u]:
            indeg[v] -= 1
            if indeg[v] == 0:
                q.append(v)
    return order if len(order) == n else []   # [] means cycle!`,
            },
            {
              title: "Dijkstra (Weighted Shortest Path) + 0-1 BFS",
              lang: "python",
              desc: "Use Dijkstra for non-negative edge weights (`O((V+E) log V)`). When weights are strictly `{0, 1}`, **0-1 BFS** with `deque` drops the `log V` factor (`O(V+E)`).",
              code: `import heapq, math
from collections import deque

def dijkstra(n: int, adj: dict[int, list[tuple[int, int]]], src: int) -> list[float]:
    dist = [math.inf] * n
    dist[src] = 0
    pq = [(0, src)]
    while pq:
        d, u = heapq.heappop(pq)
        if d > dist[u]:               # skip stale heap entry!
            continue
        for v, w in adj[u]:
            nd = d + w
            if nd < dist[v]:
                dist[v] = nd
                heapq.heappush(pq, (nd, v))
    return dist

def zero_one_bfs(n: int, adj: dict[int, list[tuple[int, int]]], src: int) -> list[float]:
    dist = [math.inf] * n
    dist[src] = 0
    dq = deque([src])
    while dq:
        u = dq.popleft()
        for v, w in adj[u]:           # w in {0, 1}
            if dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
                if w == 0: dq.appendleft(v)
                else:      dq.append(v)
    return dist`,
            },
            {
              title: "Union-Find (Disjoint Set Union with Path Halving + Union by Size)",
              lang: "python",
              desc: "Tracks connected components, Kruskal MST, Accounts Merge (Meta), and Earliest Moment Everyone Becomes Friends (Google) in ~O(1) amortized.",
              code: `class DSU:
    def __init__(self, n: int):
        self.parent = list(range(n))
        self.size = [1] * n
        self.components = n

    def find(self, x: int) -> int:
        while self.parent[x] != x:
            self.parent[x] = self.parent[self.parent[x]]  # iterative path halving (no recursion limit!)
            x = self.parent[x]
        return x

    def union(self, a: int, b: int) -> bool:
        ra, rb = self.find(a), self.find(b)
        if ra == rb:
            return False
        if self.size[ra] < self.size[rb]:
            ra, rb = rb, ra
        self.parent[rb] = ra
        self.size[ra] += self.size[rb]
        self.components -= 1
        return True`,
            },
          ],
        },
      ],
    },
    {
      id: "trees-tries-design",
      title: "07 · Trees, Tries & DS Design (Rubrik / Rippling / Meta Specials)",
      intro:
        "Rubrik, Rippling, and Meta heavily test **stateful data structure design** in clean modular Python—often adding concurrency or nested transaction follow-ups mid-interview.",
      groups: [
        {
          title: "Trees, Tries & System-Style Data Structures",
          snippets: [
            {
              title: "Lowest Common Ancestor (LCA) & Tree Diameter (Bottom-Up Return)",
              lang: "python",
              desc: "Meta favorite: distinguish *what a DFS returns to its parent* vs *what global best answer it updates at the node*.",
              code: `def lca(root, p, q):
    if root is None or root is p or root is q:
        return root
    left = lca(root.left, p, q)
    right = lca(root.right, p, q)
    if left and right:                # split at root -> root is LCA!
        return root
    return left or right

def tree_diameter(root) -> int:
    best = 0
    def depth(node) -> int:
        nonlocal best
        if not node:
            return 0
        l, r = depth(node.left), depth(node.right)
        best = max(best, l + r)       # path through node
        return 1 + max(l, r)          # height returned to parent
    depth(root)
    return best`,
            },
            {
              title: "Trie with Dict Children (Memory-Safe & Fast)",
              lang: "python",
              desc: "Using `dict` per node instead of a 26-element array handles Unicode/ASCII/IP prefixes effortlessly with low memory overhead.",
              code: `class Trie:
    def __init__(self):
        self.root = {}

    def insert(self, word: str) -> None:
        node = self.root
        for ch in word:
            node = node.setdefault(ch, {})
        node["#"] = True

    def search_prefix(self, prefix: str) -> dict | None:
        node = self.root
        for ch in prefix:
            if ch not in node:
                return None
            node = node[ch]
        return node`,
            },
            {
              title: "O(1) LRU Cache (Doubly Linked List + HashMap — Interview Standard)",
              lang: "python",
              desc: "In interviews, build the explicit Doubly Linked List + `dict` (showing pointer mechanics; never rely solely on `@lru_cache`). Mention `OrderedDict.move_to_end` only as a stdlib note.",
              code: `class Node:
    __slots__ = ("k", "v", "prev", "next")
    def __init__(self, k=0, v=0):
        self.k, self.v = k, v
        self.prev = self.next = None

class LRUCache:
    def __init__(self, cap: int):
        self.cap = cap
        self.map: dict[int, Node] = {}
        self.head, self.tail = Node(), Node()      # sentinels: head <-> ... <-> tail
        self.head.next, self.tail.prev = self.tail, self.head

    def _remove(self, node: Node) -> None:
        node.prev.next, node.next.prev = node.next, node.prev

    def _push_back(self, node: Node) -> None:
        p = self.tail.prev
        p.next = node; node.prev = p
        node.next = self.tail; self.tail.prev = node

    def get(self, key: int) -> int:
        if key not in self.map:
            return -1
        node = self.map[key]
        self._remove(node); self._push_back(node)
        return node.v

    def put(self, key: int, value: int) -> None:
        if key in self.map:
            self._remove(self.map[key])
            self.map[key].v = value
            self._push_back(self.map[key])
            return
        if len(self.map) == self.cap:
            lru = self.head.next
            self._remove(lru)
            del self.map[lru.k]
        node = Node(key, value)
        self.map[key] = node
        self._push_back(node)`,
            },
            {
              title: "Rippling / Rubrik Classic: Transactional KV Store + Versioned Snapshot Map",
              lang: "python",
              desc: "Nested transactions (`BEGIN` / `COMMIT` / `ROLLBACK` with a stack of delta dicts + tombstone sentinel) and `TimeMap` via `bisect_right`.",
              code: `from bisect import bisect_right
from collections import defaultdict

_DELETED = object()                   # sentinel distinguishes deleted key vs missing key

class TransactionalKV:
    def __init__(self):
        self.base: dict = {}
        self.tx_stack: list[dict] = []

    def begin(self) -> None:
        self.tx_stack.append({})

    def set(self, k, v) -> None:
        (self.tx_stack[-1] if self.tx_stack else self.base)[k] = v

    def delete(self, k) -> None:
        if self.tx_stack:
            self.tx_stack[-1][k] = _DELETED
        else:
            self.base.pop(k, None)

    def get(self, k):
        for layer in reversed(self.tx_stack):
            if k in layer:
                return None if layer[k] is _DELETED else layer[k]
        return self.base.get(k)

    def rollback(self) -> bool:
        if not self.tx_stack:
            return False
        self.tx_stack.pop()
        return True

    def commit(self) -> bool:
        if not self.tx_stack:
            return False
        top = self.tx_stack.pop()
        target = self.tx_stack[-1] if self.tx_stack else self.base
        for k, v in top.items():
            if not self.tx_stack and v is _DELETED:
                target.pop(k, None)
            else:
                target[k] = v
        return True

class TimeMap:
    def __init__(self):
        self.store = defaultdict(list)  # key -> [(timestamp, value)]

    def set(self, key: str, value: str, ts: int) -> None:
        self.store[key].append((ts, value))

    def get(self, key: str, ts: int) -> str:
        arr = self.store.get(key)
        if not arr:
            return ""
        # Use chr(127) or large sentinel string? Better: bisect on (ts, "\xff"*20) or separate ts list!
        idx = bisect_right(arr, ts, key=lambda pair: pair[0]) - 1
        return arr[idx][1] if idx >= 0 else ""`,
              note: "Python 3.10+ supports `bisect_right(arr, ts, key=lambda p: p[0])` cleanly without string-comparison tuple hacks!",
            },
          ],
        },
      ],
    },
    {
      id: "backtracking-dp",
      title: "08 · Backtracking & Dynamic Programming Patterns",
      intro:
        "From Google DP follow-ups to ByteDance hard state compression: choose **1D rolling arrays**, recognize **0/1 vs Unbounded loop direction**, and get **LIS in `O(n log n)`**.",
      groups: [
        {
          title: "DP & Backtracking Templates",
          snippets: [
            {
              title: "Backtracking With Duplicate-Skip Sorting Guard",
              lang: "python",
              desc: "To eliminate duplicate subsets/combinations without `set(tuple(...))` overhead: sort first, then skip `if i > start and nums[i] == nums[i - 1]: continue`.",
              code: `def subsets_with_dup(nums: list[int]) -> list[list[int]]:
    nums.sort()
    res, path = [], []
    def dfs(start: int) -> None:
        res.append(path.copy())       # copy once!
        for i in range(start, len(nums)):
            if i > start and nums[i] == nums[i - 1]:
                continue              # skip same value at SAME tree depth
            path.append(nums[i])
            dfs(i + 1)
            path.pop()
    dfs(0)
    return res`,
            },
            {
              title: "0/1 Knapsack (Backward) vs Unbounded Knapsack (Forward) & O(n log n) LIS",
              lang: "python",
              desc: "**Direction rule**: Iterate capacity `c` **backwards** (`cap -> w`) so each item is used at most once (0/1). Iterate **forwards** (`w -> cap`) to allow unlimited reuse (Coin Change).",
              code: `from bisect import bisect_left

def knapsack_01(weights: list[int], values: list[int], cap: int) -> int:
    dp = [0] * (cap + 1)
    for w, val in zip(weights, values):
        for c in range(cap, w - 1, -1):     # BACKWARD = 0/1 (use at most once)
            dp[c] = max(dp[c], dp[c - w] + val)
    return dp[cap]

def unbounded_ways(coins: list[int], amount: int) -> int:
    dp = [0] * (amount + 1)
    dp[0] = 1
    for coin in coins:
        for c in range(coin, amount + 1):   # FORWARD = Unbounded combinations (outer loop = coins!)
            dp[c] += dp[c - coin]
    return dp[amount]

def length_of_lis(nums: list[int]) -> int:
    tails = []                              # tails[i] = min tail of increasing subseq len i+1
    for x in nums:
        idx = bisect_left(tails, x)         # use bisect_right for non-decreasing!
        if idx == len(tails):
            tails.append(x)
        else:
            tails[idx] = x
    return len(tails)`,
              note: "Coin Change **Combinations** puts `coins` on the outer loop; **Permutations** (`Combination Sum IV`) puts `amount` on the outer loop!",
            },
          ],
        },
      ],
    },
    {
      id: "hard-arena",
      title: "09 · Hard Arena Arsenal: Bitmasks, BIT/Segment Tree & Rolling Hash",
      intro:
        "When **Google or ByteDance** throws dynamic range queries, `N <= 18` assignment matching, or `O(n)` substring hashing—having compact iterative templates wins the round.",
      groups: [
        {
          title: "Advanced Competitive & Hard-Round Templates",
          snippets: [
            {
              title: "Bitmask Tricks & Submask Enumeration (O(3^n) Total!)",
              lang: "python",
              desc: "Know Python's `int.bit_count()` (fast C popcount in Python 3.10+) and iterating all submasks of `mask` via `sub = (sub - 1) & mask`.",
              code: `x = 0b101100
pop = x.bit_count()                   # 3 (faster than bin(x).count("1"))
lsb = x & -x                          # 0b100 (lowest set bit)
cleared = x & (x - 1)                 # 0b101000 (drops lowest set bit)

# Iterate all non-empty submasks of mask (across all masks, total work = 3^n):
sub = mask
while sub:
    # use sub and mask ^ sub
    sub = (sub - 1) & mask`,
            },
            {
              title: "Fenwick Tree (Binary Indexed Tree) — 18-Line O(log n) Point Add / Prefix Sum",
              lang: "python",
              desc: "Tiny, zero-recursion, 3x faster constant factor than a Segment Tree in Python. Use for Count of Smaller Numbers After Self / Inversions / Dynamic Prefix Sums.",
              code: `class Fenwick:
    def __init__(self, n: int):
        self.n = n
        self.bit = [0] * (n + 1)      # 1-indexed!

    def add(self, i: int, delta: int) -> None:
        i += 1                        # accept 0-indexed caller input
        while i <= self.n:
            self.bit[i] += delta
            i += i & -i

    def prefix(self, i: int) -> int:  # sum [0..i] inclusive
        i += 1
        s = 0
        while i > 0:
            s += self.bit[i]
            i -= i & -i
        return s

    def range_sum(self, l: int, r: int) -> int:
        return self.prefix(r) - (self.prefix(l - 1) if l > 0 else 0)`,
            },
            {
              title: "Iterative Segment Tree — O(n) Build, O(log n) Update & Range Query",
              lang: "python",
              desc: "Iterative `2*n` Segment Tree avoids recursion stack frames completely and handles Range Max/Min/GCD/Sum cleanly in pure Python.",
              code: `class SegTree:
    def __init__(self, nums: list[int]):
        self.n = len(nums)
        self.t = [0] * (2 * self.n)
        for i, v in enumerate(nums):
            self.t[self.n + i] = v
        for i in range(self.n - 1, 0, -1):
            self.t[i] = max(self.t[2 * i], self.t[2 * i + 1])

    def update(self, idx: int, val: int) -> None:
        pos = idx + self.n
        self.t[pos] = val
        while pos > 1:
            pos //= 2
            self.t[pos] = max(self.t[2 * pos], self.t[2 * pos + 1])

    def query(self, l: int, r: int) -> int:   # inclusive [l, r]
        res = -10**18
        l += self.n; r += self.n + 1
        while l < r:
            if l & 1:
                res = max(res, self.t[l]); l += 1
            if r & 1:
                r -= 1; res = max(res, self.t[r])
            l //= 2; r //= 2
        return res`,
            },
            {
              title: "Double Rolling Hash (Collision-Free String Matching in O(1)/query)",
              lang: "python",
              desc: "Single-mod hashes can collide under adversarial tests (`ByteDance`). Pairing two primes makes collision probability negligible.",
              code: `def build_double_hash(s: str):
    B1, M1 = 131, 1_000_000_007
    B2, M2 = 137, 1_000_000_009
    n = len(s)
    h1, p1 = [0] * (n + 1), [1] * (n + 1)
    h2, p2 = [0] * (n + 1), [1] * (n + 1)
    for i, ch in enumerate(s):
        v = ord(ch)
        h1[i + 1] = (h1[i] * B1 + v) % M1
        p1[i + 1] = (p1[i] * B1) % M1
        h2[i + 1] = (h2[i] * B2 + v) % M2
        p2[i + 1] = (p2[i] * B2) % M2

    def get_hash(l: int, r: int) -> tuple[int, int]:  # half-open [l, r)
        x1 = (h1[r] - h1[l] * p1[r - l]) % M1
        x2 = (h2[r] - h2[l] * p2[r - l]) % M2
        return (x1, x2)
    return get_hash`,
            },
          ],
        },
      ],
    },
  ],
};
