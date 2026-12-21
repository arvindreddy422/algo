import type { CheatSheet } from "@/lib/cheatsheets/types";

export const pythonDsaSheet: CheatSheet = {
  slug: "python-dsa",
  title: "Python 3 DSA Weapons & Arena",
  subtitle:
    "Full-width Python 3 battle guide built from AlgoZenith, USACO Guide, TLE Eliminators, MAANG, AtCoder, CSES, CP-Algorithms, LeetCode & InterviewBit — with crystal-clear stdlib intuition, diagrams, and worked examples.",
  guideFile: "python-dsa-guide.md",
  sections: [
    {
      id: "weapons-rack",
      title: "01 · Python 3 Stdlib Weapons (What, Why & Every Key Method)",
      intro:
        "Every Python 3 standard-library tool below is explained with **why it exists**, **what each method returns**, and **concrete Input → Output traces** so you build permanent intuition instead of memorizing syntax.",
      image: {
        src: "/images/dsa/python-dsa-weapons.jpg",
        alt: "Python 3 DSA Arsenal and Pattern Map",
        caption: "High-level Python 3 DSA weapons map covering Stdlib primitives through Hard Arena data structures.",
      },
      diagram: {
        id: "stdlib-memory",
        caption: "Memory & Big-O layout: why deque beats list.pop(0), what Counter.most_common returns, defaultdict vs [[]], and Python 3.7+ dict FIFO.",
      },
      quick: [
        ["Double-ended O(1) queue", "from collections import deque  # append, appendleft, pop, popleft, rotate, maxlen"],
        ["Frequency counts & Top-K", "from collections import Counter  # most_common(k) -> [(item, count), ...]"],
        ["Sparse/string graph adjacency", "from collections import defaultdict  # defaultdict(list) vs [[] for _ in range(n)]"],
        ["FIFO / LRU ordering (Python 3)", "from collections import OrderedDict  # or dict: d.pop(next(iter(d)))"],
        ["Min/Max Priority Queue", "import heapq  # heapify O(n), heappush/heappop O(log n), heappushpop"],
        ["Binary search index bounds", "from bisect import bisect_left, bisect_right, insort"],
        ["Prefix sums & DP cache", "from itertools import accumulate; from functools import cache"],
        ["Math & deep recursion", "import math, sys; sys.setrecursionlimit(300_000)  # math.inf, comb, gcd, isqrt"],
      ],
      groups: [
        {
          title: "Crystal-Clear Stdlib Guides (Every Method Explained)",
          snippets: [
            {
              title: "collections.deque: Every Method & Why list.pop(0) Causes TLE",
              lang: "python",
              desc: "**Why `deque` instead of `list`?** Python's `list` stores pointers in one contiguous memory block—calling `list.pop(0)` shifts all `N - 1` elements left (`O(N)` per pop → `O(N^2)` in BFS!). `deque` is a doubly-linked chain of blocks, giving **`O(1)` insert/delete at BOTH left and right ends**.",
              code: `from collections import deque

# 1. Create empty or seeded deque:
dq = deque([10, 20, 30])
dq.append(40)           # add to RIGHT  -> deque([10, 20, 30, 40])
dq.appendleft(5)        # add to LEFT   -> deque([5, 10, 20, 30, 40])

right = dq.pop()        # remove RIGHT  -> 40, dq is deque([5, 10, 20, 30])
left  = dq.popleft()    # remove LEFT   -> 5,  dq is deque([10, 20, 30])   <-- O(1)!

# 2. Peek ends in O(1) WITHOUT removing:
front, back = dq[0], dq[-1]   # 10, 30 (middle indexing dq[i] is O(N) - avoid!)

# 3. Bounded rolling buffer (auto-drops oldest left element when full!):
recent = deque(maxlen=3)
for x in [1, 2, 3, 4]:
    recent.append(x)          # after 4 -> deque([2, 3, 4], maxlen=3)

# 4. Rotate array right by 1 step in O(k):
dq.rotate(1)                  # deque([30, 10, 20]); rotate(-1) shifts left!`,
              note: "Use `deque` for BFS queues, sliding window monotonic queues, and ring buffers. For stack-only LIFO (`append` + `pop` at right end), a plain `list` is already `O(1)` and slightly lighter.",
            },
            {
              title: "collections.Counter: What most_common Does & Multiset Operations",
              lang: "python",
              desc: "`Counter` is a `dict` subclass built for counting hashables. **`cnt.most_common(k)` returns a list of `(item, count)` tuples sorted from highest frequency to lowest** (`O(N log k)`). Asking for an absent key `cnt['missing']` safely returns `0` without raising `KeyError`.",
              code: `from collections import Counter

cnt = Counter("abracadabra")
# cnt == Counter({'a': 5, 'b': 2, 'r': 2, 'c': 1, 'd': 1})

print(cnt['z'])             # 0 (never raises KeyError; note it does NOT insert 'z')
print(cnt.most_common(2))   # [('a', 5), ('b', 2)]  <- Top-2 (element, freq) tuples!
print(cnt.most_common())    # All items sorted descending by count

# Extract just the top K elements:
top2_chars = [ch for ch, _ in cnt.most_common(2)]  # ['a', 'b']

# Multiset math (awesome for Anagram / Minimum Window / Ransom Note!):
need = Counter("aab")
have = Counter("abac")
print(need <= have)         # True! Checks EVERY char count in 'need' <= count in 'have'
print(need & have)          # Counter({'a': 2, 'b': 1}) -> intersection (min count)
print(+(have - need))       # Unary '+' strips zero/negative counts cleanly!`,
              note: "In **Top K Frequent Elements** (LeetCode 347 / Meta), `Counter(nums).most_common(k)` answers it cleanly—or use bucket sort (`freq -> list[val]`) when `O(N)` strict time is requested.",
            },
            {
              title: "defaultdict(list) vs [[] for _ in range(n)]: Exact Choice Rule",
              lang: "python",
              desc: "**Why NOT always `defaultdict(list)` or always `adj = [[] for _ in range(n)]`?** Choose based on your graph's node IDs! Use **`[[] for _ in range(n)]`** when nodes are contiguous `0..n-1` integers (**CSES / AtCoder / LeetCode**: faster indexing, zero hashing, no accidental creation on reads). Use **`defaultdict(list)`** when nodes are strings (`'JFK'`), grid tuples `(r, c)`, or sparse huge IDs (`10^9`).",
              code: `from collections import defaultdict

# Case A: Dense 0-indexed vertices 0..n-1 (AtCoder / CSES / LeetCode standard) -> USE LIST!
n = 4
edges = [(0, 1), (0, 2), (1, 3)]
adj_list = [[] for _ in range(n)]      # NEVER [[]]*n! Independent buckets per vertex
for u, v in edges:
    adj_list[u].append(v)              # Fast array lookup; adj_list[3] is safely []

# Case B: String keys / Coordinates / Sparse IDs -> USE defaultdict(list)!
flights = [("JFK", "SFO"), ("JFK", "ATL"), ("SFO", "ATL")]
adj_map = defaultdict(list)            # Automatically creates [] the first time a key is written
for src, dst in flights:
    adj_map[src].append(dst)           # No need for: if src not in adj_map: adj_map[src] = []

# TRAP on defaultdict when READING an unseen key:
# adj_map["LAX"] actually INSERTS "LAX": [] into adj_map!
# Use adj_map.get("LAX", ()) when iterating neighbors without mutating the dict!`,
            },
            {
              title: "FIFO & LRU Cache Ordering: Python 3.7+ dict vs OrderedDict",
              lang: "python",
              desc: "Since **Python 3.7+**, standard `dict` remembers exact insertion order. Calling `iter(d)` yields keys from **oldest inserted to newest**—so `next(iter(d))` grabs the oldest key in `O(1)` without building a list! For **LRU** (moving an existing key to the newest position on read/write), use **`OrderedDict`**.",
              code: `from collections import OrderedDict

# 1. FIFO Queue / Cache via built-in dict (Python 3.7+ preserves insertion order):
fifo = {}
fifo["job_1"] = "first"
fifo["job_2"] = "second"
fifo["job_3"] = "third"

oldest_key = next(iter(fifo))          # "job_1" in O(1) — first key in insertion order
oldest_val = fifo.pop(oldest_key)      # removes & returns "first" in O(1)!

# NOTE: Overwriting an existing key in plain dict keeps its OLD position!
# fifo["job_2"] = "updated" -> "job_2" stays BEFORE "job_3".

# 2. LRU Cache via OrderedDict (supports moving existing key to newest end in O(1)):
lru = OrderedDict()
lru["a"] = 1; lru["b"] = 2             # order: ['a', 'b']
lru.move_to_end("a", last=True)        # touched 'a' -> order becomes ['b', 'a'] in O(1)!
evicted_k, evicted_v = lru.popitem(last=False)  # pops oldest ('b', 2) in O(1)!`,
              note: "In **MAANG / Rubrik / Rippling** interviews, know BOTH `OrderedDict` (stdlib tool) and how to write an explicit **Doubly Linked List + HashMap** (Section 07) when asked to implement LRU from scratch.",
            },
            {
              title: "heapq Complete Guide: Heapify, Max-Heap, Tie-Breakers & Two Heaps",
              lang: "python",
              desc: "Python's `heapq` mutates a regular `list` in-place as a **min-heap** (`arr[0]` is always the smallest). Batch-building with `heapify(arr)` takes **`O(N)`**—much faster than `N` calls to `heappush` (`O(N log N)`).",
              code: `import heapq

# 1. Min-Heap basics:
h = [5, 1, 9, 3]
heapq.heapify(h)                       # O(N) in-place -> h[0] is 1
smallest = heapq.heappop(h)            # 1 in O(log N)
heapq.heappush(h, 2)                   # O(log N) -> h[0] is 2
# Fast push+pop combined in 1 sift (better than push then pop):
replaced = heapq.heappushpop(h, 4)     # pushes 4 & pops smallest

# 2. Max-Heap: negate numbers!
scores = [10, 40, 20]
max_h = [-x for x in scores]
heapq.heapify(max_h)
top = -heapq.heappop(max_h)            # 40

# 3. Custom object tuple: ALWAYS add an integer tie-breaker 'uid' if payload isn't comparable!
pq = []
for uid, (dist, node_obj) in enumerate(tasks):
    heapq.heappush(pq, (dist, uid, node_obj))  # Python never compares node_obj directly!`,
            },
            {
              title: "Critical Python 3 Traps (Silent WA & TLE Prevention)",
              lang: "python",
              desc: "Five Python-specific bugs that fail hidden test cases on LeetCode, AtCoder, CSES, and MAANG screens.",
              code: `# 1. Shallow matrix copy bug: [[0]*C]*R shares the SAME row list!
bad = [[0] * 3] * 2; bad[0][0] = 9    # [[9,0,0], [9,0,0]] <-- BUG!
dp  = [[0] * 3 for _ in range(2)]      # Independent rows!

# 2. Negative integer division rounds toward -infinity, NOT 0!
print(-3 // 2)                         # -2 (surprise!)
print(int(-3 / 2))                     # -1 (matches C++/Java truncate-toward-0)

# 3. List membership 'x in list' is O(N) -> convert to set first for O(1)!
lookup = set(nums)                     # Build O(N), then 'x in lookup' is O(1)

# 4. Slicing arr[l:r] inside recursion copies elements -> O(N^2)! Pass indices (l, r) instead.
# 5. Deep recursion limit defaults to 1000 -> call sys.setrecursionlimit(300_000) for N=10^5 trees!`,
              warn: "**Negative modulo/division (`-3 // 2 == -2`)** and **`[[0]*C]*R` shallow row aliasing** are the top two silent Python bugs in coding interviews.",
            },
          ],
        },
      ],
    },
    {
      id: "arena-matrix",
      title: "02 · Multi-Platform Study & Company Arena Matrix",
      intro:
        "Combine the world's best DSA training grounds (**AlgoZenith, USACO Guide, TLE Eliminators, AtCoder, CSES, CP-Algorithms, LeetCode, InterviewBit**) and map them straight to **MAANG, Rubrik, Rippling, ByteDance & Startups**.",
      groups: [
        {
          title: "Platform Playbook & Company Question DNA",
          snippets: [
            {
              title: "Constraint N -> Target Complexity -> Exact Python 3 Weapon",
              lang: "plaintext",
              desc: "Read constraints **first** before inventing an algorithm. Python 3 (~PyPy3 on AtCoder/CSES, CPython 3 on LeetCode) safely clears ~`10^6–3*10^6` simple ops/sec.",
              code: `Input Constraint N     Target Time         Python 3 Weapons
N <= 12                O(N!) / O(N*2^N)    Backtracking / Permutations
N <= 20..22            O(2^N) / O(N*2^N)   Bitmask DP / Submask DP (N <= 40 -> Meet-in-the-Middle)
N <= 400..500          O(N^3)              Floyd-Warshall, Interval DP (MCM / Burst Balloons)
N <= 2,000..5,000      O(N^2)              2D Grid/String DP, All-pairs BFS
N <= 10^5..2*10^5      O(N log N) or O(N)  Sort + Greedy, Two-Ptr, Heap, Bisect, DSU, Dijkstra, BIT/SegTree
N <= 10^6..10^7        O(N)                Dict/Set Hash, Sliding Window, Mono Stack/Deque, Prefix Sum
N >= 10^9              O(log N) or O(1)    Binary Search on Answer, Matrix Exp, Math / Combinatorics`,
            },
          ],
          tables: [
            {
              title: "Best Study Platforms & What to Extract From Each",
              columns: ["Platform / Resource", "Core Strength", "Best Use for Interview Rounds"],
              rows: [
                ["[**AlgoZenith**](https://algozenith.com/)", "Structured **DP Forms (1–5)**, Bitmasks, String Algos, Graph Modeling", "Builds crystal-clear DP state formulation (Form 1 ending/prefix, Form 2 choice, Form 3 multi-seq, Form 4 interval/game, Form 5 tree/DAG)"],
                ["[**USACO Guide**](https://usaco.guide/)", "Invariant-first Silver & Gold chapters + curated multi-judge problems", "Read [Silver](https://usaco.guide/silver/) (Prefix Sums, Two Pointers, Binary Search, Flood Fill) & [Gold](https://usaco.guide/gold/) (DP, DSU, Shortest Paths, Euler Tour)"],
                ["[**TLE Eliminators**](https://www.tle-eliminators.com/)", "Tiered rated sheets (800–1600) + strict implementation discipline", "Builds fast clean observation speed so Easy/Medium OAs finish in <15 min"],
                ["[**AtCoder + Kenkoooo**](https://kenkoooo.com/atcoder/#/table/)", "Clean ABC `C/D/E` & [Educational DP (`A–Z`)](https://atcoder.jp/contests/dp/tasks)", "Best daily algorithmic sharpening without Codeforces hack/math traps ([AtCoder Playbook](/cheatsheets/atcoder))"],
                ["[**CSES Problem Set**](https://cses.fi/problemset/)", "Minimal, pure classical reference exercises (DP, Graphs, Trees, Ranges)", "Your go-to template verification benchmark for Dijkstra, DSU, Topo, Tree Diameter/LCA, BIT/SegTree"],
                ["[**CP-Algorithms**](https://cp-algorithms.com/)", "Exact proofs + reference code for SegTree, BIT, KMP, Z-Algo, Hashing", "Open when you need rigorous insight into String Matching, Sparse Tables, or Flows"],
                ["[**LeetCode**](https://leetcode.com/problemset/) & [**InterviewBit**](https://www.interviewbit.com/)", "Pointer/TreeNode problems, Linked Lists, SQL & Company Tags", "Mandatory for Linked Lists, `TreeNode`, Sliding Window edge cases & timed 35-min InterviewBit/LC rounds"],
              ],
            },
            {
              title: "Target Company Arena DNA (MAANG, Rubrik, Rippling, ByteDance, Startups)",
              columns: ["Company Arena", "Highest-Frequency Patterns", "How Candidates Fail (Fix These Early!)"],
              rows: [
                ["**Google**", "Graphs (Multi-source BFS, Dijkstra, Topo, DSU), Sweep-Line, Tries, 2D/Tree/State DP, Scale follow-ups", "Jumping into code before stating invariants, failing follow-ups when `N` grows 100x"],
                ["**Meta**", "2 bug-free Mediums in 35m: Trees (LCA, Vertical Order), Prefix Sum + Map, Sliding Window, Mono Stack, Intervals", "Overthinking on Q1 (>20 min) or skipping dry-run trace on empty/tie edge cases"],
                ["**Amazon / Microsoft / Apple**", "Leadership/Behavioral + Clean Graphs, Heaps, Trees, LRU Cache, Sliding Window, Binary Search on Answer", "Weak time/space justification or messy helper structure during follow-up variations"],
                ["**Rubrik**", "Stateful DS Design (LRU/LFU, Versioned KV `TimeMap`, All-O(1), In-Memory FS), Intervals, Concurrency locks", "Giving `O(N)` hacks where `O(1)`/`O(log N)` fits, ignoring concurrency/thread-safety tradeoffs"],
                ["**Rippling**", "Multi-part Business DS Machines: Transactional KV (`BEGIN/COMMIT/ROLLBACK`), Spreadsheet cycles, Payout/Rule Engine", "Hardcoding Part 1 so Part 2/Part 3 extension forces a full rewrite"],
                ["**ByteDance / TikTok**", "Hard DP, Binary Search on Answer, Fenwick BIT / SegTree, Graph + State compression, Greedy", "Python TLE from sloppy `list.pop(0)` / recursion depth / `O(N^2)` string concatenation"],
                ["**Startups & Mid-Level**", "Core NeetCode/Grind 169 (Hash/Window/Stack/BFS/Heap/Topo) + clean readable Python OOP", "Unclear variable naming, missing base cases, or inability to debug failing sample tests quickly"],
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
        "Meta & Startup bread-and-butter (USACO Silver core). Know **exactly when Sliding Window breaks (negative numbers!)** and switch instantly to Prefix Sum + HashMap `{0: 1}`.",
      diagram: {
        id: "sliding-prefix",
        caption: "Choose Sliding Window for monotonic positive constraints; switch to Prefix Sum + HashMap when negative numbers exist; use Difference Array for offline range updates.",
      },
      groups: [
        {
          title: "Worked Templates With Real Examples",
          snippets: [
            {
              title: "Exact-K Subarrays via At-Most(K) - At-Most(K-1) + Example Trace",
              lang: "python",
              desc: "Problem: *Subarrays with K Different Integers* (LeetCode 992). Directly shrinking on `len(freq) == k` misses inner valid subarrays—subtracting two monotonic `at_most` counts solves it in `O(N)`.",
              code: `from collections import defaultdict

def at_most_k(nums: list[int], k: int) -> int:
    freq = defaultdict(int)
    left = ans = 0
    for right, x in enumerate(nums):
        freq[x] += 1
        while len(freq) > k:
            y = nums[left]
            freq[y] -= 1
            if freq[y] == 0:
                del freq[y]            # MUST delete 0-count keys so len(freq) shrinks!
            left += 1
        ans += right - left + 1        # all subarrays ending at 'right': [left..right], ..., [right..right]
    return ans

def subarrays_with_k_distinct(nums: list[int], k: int) -> int:
    return at_most_k(nums, k) - at_most_k(nums, k - 1)

# Example: nums = [1, 2, 1, 2, 3], k = 2 -> at_most(2)=12, at_most(1)=5 -> ans = 7`,
            },
            {
              title: "Prefix Sum + HashMap (Negatives Allowed!) & Difference Array",
              lang: "python",
              desc: "**Why `{0: 1}`?** If prefix `cur` equals `k` at index `2` (meaning subarray `[0..2]` sums to `k`), `cur - k == 0` must already exist with count `1`. Difference array handles 10^5 offline range adds (Corporate Flight Bookings / CSES).",
              code: `from collections import defaultdict

def subarray_sum(nums: list[int], k: int) -> int:
    seen = defaultdict(int)
    seen[0] = 1                        # empty prefix BEFORE index 0
    cur = ans = 0
    for x in nums:
        cur += x
        ans += seen[cur - k]           # subarrays ending here with sum == k
        seen[cur] += 1
    return ans
# Trace: nums = [1, 2, -1, 2], k = 2 -> cur: 1->3->2(hit 0: +1)->4(hit 2: +1) => ans = 2 ([2], [1,2,-1], [2,-1,2] -> wait seen[2] hits twice!)

def difference_array(n: int, updates: list[tuple[int, int, int]]) -> list[int]:
    diff = [0] * (n + 1)
    for l, r, delta in updates:        # add delta to inclusive range [l, r]
        diff[l] += delta
        diff[r + 1] -= delta
    out, run = [], 0
    for i in range(n):
        run += diff[i]
        out.append(run)
    return out`,
            },
          ],
        },
      ],
    },
    {
      id: "monotonic-intervals",
      title: "04 · Monotonic Stack, Monotonic Deque & Line Sweep",
      intro:
        "Next greater/smaller element, Largest Rectangle in Histogram, Sliding Window Maximum, and Meeting Rooms / Skyline sweeps in strict `O(N)` or `O(N log N)`.",
      diagram: {
        id: "monotonic-trace",
        caption: "Push INDICES onto stacks/deques (never values alone) so width & window expiration stay O(1).",
      },
      groups: [
        {
          title: "Monotonic & Interval Templates",
          snippets: [
            {
              title: "Next Greater Element + Largest Rectangle in Histogram (With Sentinel)",
              lang: "python",
              desc: "For `[2, 1, 5, 6, 2, 3]`, appending sentinel `0` at the end flushes `5`, `6`, `2`, `3` cleanly without writing a second post-loop `while st:` cleanup.",
              code: `def next_greater_index(nums: list[int]) -> list[int]:
    res = [-1] * len(nums)
    st = []                            # holds indices; values nums[st[0]] > nums[st[1]] > ...
    for i, x in enumerate(nums):
        while st and nums[st[-1]] < x:
            res[st.pop()] = i          # index 'i' is the first greater element to the right!
        st.append(i)
    return res

def largest_rectangle_area(heights: list[int]) -> int:
    st, best = [], 0
    for i, h in enumerate(heights + [0]):   # +[0] flushes all bars at end!
        while st and heights[st[-1]] > h:
            bar_h = heights[st.pop()]
            left = st[-1] if st else -1
            best = max(best, bar_h * (i - left - 1))
        st.append(i)
    return best
# Example: [2, 1, 5, 6, 2, 3] -> bar_h=5 spans [2..3] (width 2) => 10`,
            },
            {
              title: "Sliding Window Max (deque O(N)) & Sweep-Line Events (USACO / Meta)",
              lang: "python",
              desc: "Why `-1` before `+1` in sweep-line sort? Half-open intervals `[1, 5)` and `[5, 8)` don't overlap—sorting `(5, -1)` before `(5, +1)` frees the room at `t = 5` before checking the new meeting.",
              code: `from collections import deque

def max_sliding_window(nums: list[int], k: int) -> list[int]:
    dq = deque()                       # strictly decreasing values; front dq[0] is window max
    out = []
    for i, x in enumerate(nums):
        if dq and dq[0] <= i - k:      # drop index that slid out on the left
            dq.popleft()
        while dq and nums[dq[-1]] <= x:
            dq.pop()                   # smaller elements behind x can NEVER become max
        dq.append(i)
        if i >= k - 1:
            out.append(nums[dq[0]])
    return out

def min_meeting_rooms(intervals: list[tuple[int, int]]) -> int:
    events = []
    for start, end in intervals:
        events.append((start, 1))
        events.append((end, -1))
    events.sort()                      # at tie t, -1 sorts BEFORE +1
    cur = peak = 0
    for _, delta in events:
        cur += delta
        peak = max(peak, cur)
    return peak`,
            },
          ],
        },
      ],
    },
    {
      id: "binary-search",
      title: "05 · Binary Search & Binary Search on Answer",
      intro:
        'Core of **USACO Silver, TLE Eliminators, AtCoder ABC D, ByteDance & Google**: when asked for *"minimize the maximum"* or *"maximize the minimum"*, test feasibility with `O(N)` greedy inside `O(log Range)` binary search.',
      diagram: {
        id: "binary-search-invariant",
        caption: "Keep lo < hi invariants rock-solid: round mid DOWN when hi = mid, round mid UP (+1) when lo = mid.",
      },
      groups: [
        {
          title: "Off-By-One-Free Binary Search Templates",
          snippets: [
            {
              title: "Predicate Binary Search: Koko / Aggressive Cows / Split Array",
              lang: "python",
              desc: "Example: *Aggressive Cows / Magnetic Force Between Two Balls*: maximize minimum distance `d` between `m` balls in sorted `pos`. Predicate is `[True, ..., True, False, ...]` -> use **`last_true`** (`mid = (lo + hi + 1) // 2`).",
              code: `def first_true(lo: int, hi: int, ok) -> int:
    # Monotonic pattern: [False, False, True*, True] -> find smallest True
    while lo < hi:
        mid = (lo + hi) // 2
        if ok(mid): hi = mid
        else:       lo = mid + 1
    return lo

def last_true(lo: int, hi: int, ok) -> int:
    # Monotonic pattern: [True, True*, False, False] -> find largest True
    while lo < hi:
        mid = (lo + hi + 1) // 2       # CRITICAL '+ 1' prevents infinite loop when hi == lo + 1!
        if ok(mid): lo = mid
        else:       hi = mid - 1
    return lo

def max_min_distance(pos: list[int], m: int) -> int:
    pos.sort()
    def can_place(dist: int) -> bool:
        placed, last = 1, pos[0]
        for x in pos[1:]:
            if x - last >= dist:
                placed += 1; last = x
                if placed == m: return True
        return False
    return last_true(1, pos[-1] - pos[0], can_place)`,
            },
            {
              title: "Rotated Sorted Array & Floating-Point Binary Search",
              lang: "python",
              desc: "For floating-point binary search (e.g., *Max Average Segment / Rope Cutting* on CSES/CF/AtCoder), **never loop `while hi - lo > 1e-9`** (can infinite-loop under float precision!). Loop **100 fixed iterations**—`2^100` precision is exact.",
              code: `def search_rotated(nums: list[int], target: int) -> int:
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if nums[lo] <= nums[mid]:      # left half is sorted
            if nums[lo] <= target < nums[mid]: hi = mid - 1
            else:                              lo = mid + 1
        else:                          # right half is sorted
            if nums[mid] < target <= nums[hi]: lo = mid + 1
            else:                              hi = mid - 1
    return -1

def float_binary_search(lo: float, hi: float, ok) -> float:
    for _ in range(80):                # deterministic, zero float-epsilon infinite loops!
        mid = (lo + hi) / 2.0
        if ok(mid): lo = mid
        else:       hi = mid
    return lo`,
            },
          ],
        },
      ],
    },
    {
      id: "graphs-dsu",
      title: "06 · Graphs: BFS, 0-1 BFS, Bipartite, Dijkstra, Topo, Euler & DSU",
      intro:
        "Complete graph playbook covering **AlgoZenith, CSES Graphs, AtCoder D/E, and Google/Meta/ByteDance**: unweighted shortest paths, weighted shortest paths, cycle checks, Eulerian paths, and dynamic connectivity.",
      diagram: {
        id: "graphs-dsu",
        caption: "Pick the lightest graph engine that matches your edge weights: BFS (1) < 0-1 BFS ({0,1}) < Dijkstra (w >= 0) < Bellman-Ford (negative weights).",
      },
      groups: [
        {
          title: "Traversals, Shortest Paths, Coloring & Connectivity",
          snippets: [
            {
              title: "Multi-Source Grid BFS + Bipartite 2-Coloring (CSES Building Teams)",
              lang: "python",
              desc: "Always mark visited **when pushing into `deque`**, never when popping! Bipartite check assigns colors `0 / 1`—if neighbor already has the same color, graph has an odd cycle (not bipartite).",
              code: `from collections import deque

def multi_source_bfs(grid: list[list[int]], sources: list[tuple[int, int]]) -> int:
    R, C = len(grid), len(grid[0])
    q = deque()
    seen = set()
    for r, c in sources:
        q.append((r, c, 0))
        seen.add((r, c))               # mark ON ENQUEUE!
    far = 0
    while q:
        r, c, d = q.popleft()
        far = max(far, d)
        for nr, nc in ((r+1, c), (r-1, c), (r, c+1), (r, c-1)):
            if 0 <= nr < R and 0 <= nc < C and (nr, nc) not in seen and grid[nr][nc] == 1:
                seen.add((nr, nc))
                q.append((nr, nc, d + 1))
    return far

def is_bipartite(n: int, adj: list[list[int]]) -> list[int]:
    color = [-1] * n
    for start in range(n):
        if color[start] != -1: continue
        color[start] = 0
        q = deque([start])
        while q:
            u = q.popleft()
            for v in adj[u]:
                if color[v] == -1:
                    color[v] = color[u] ^ 1
                    q.append(v)
                elif color[v] == color[u]:
                    return []          # odd cycle -> impossible to 2-color!
    return color`,
            },
            {
              title: "Dijkstra (Lazy Stale Skip), 0-1 BFS & Floyd-Warshall",
              lang: "python",
              desc: "**0-1 BFS** solves graphs with edge weights `0` and `1` (e.g., *Minimum Cost to Make at Least One Valid Path*, *CSES/AtCoder*) in `O(V + E)` without a heap. Use `dist[u][v]` Floyd-Warshall when `N <= 400` and all-pairs paths are needed.",
              code: `import heapq, math
from collections import deque

def dijkstra(n: int, adj: list[list[tuple[int, int]]], src: int) -> list[float]:
    dist = [math.inf] * n
    dist[src] = 0
    pq = [(0, src)]
    while pq:
        d, u = heapq.heappop(pq)
        if d > dist[u]: continue       # discard outdated duplicate entry in heap
        for v, w in adj[u]:
            if d + w < dist[v]:
                dist[v] = d + w
                heapq.heappush(pq, (dist[v], v))
    return dist

def zero_one_bfs(n: int, adj: list[list[tuple[int, int]]], src: int) -> list[float]:
    dist = [math.inf] * n
    dist[src] = 0
    dq = deque([src])
    while dq:
        u = dq.popleft()
        for v, w in adj[u]:
            if dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
                if w == 0: dq.appendleft(v)   # 0-cost goes to front!
                else:      dq.append(v)       # 1-cost goes to back!
    return dist`,
            },
            {
              title: "Kahn's Topo Sort, Hierholzer Eulerian Path & Iterative DSU",
              lang: "python",
              desc: "Hierholzer's algorithm finds a path using **every edge once** (`Reconstruct Itinerary` on LeetCode / CSES Teleporters) in `O(E log E)` cleanly using `reversed(route)`.",
              code: `from collections import defaultdict, deque

def topo_sort(n: int, edges: list[tuple[int, int]]) -> list[int]:
    adj = [[] for _ in range(n)]
    indeg = [0] * n
    for u, v in edges:
        adj[u].append(v); indeg[v] += 1
    q = deque(i for i in range(n) if indeg[i] == 0)
    order = []
    while q:
        u = q.popleft()
        order.append(u)
        for v in adj[u]:
            indeg[v] -= 1
            if indeg[v] == 0: q.append(v)
    return order if len(order) == n else []

def euler_path(tickets: list[list[str]], start: str = "JFK") -> list[str]:
    adj = defaultdict(list)
    for src, dst in sorted(tickets, reverse=True):
        adj[src].append(dst)           # smallest lexical neighbor at the end for O(1) pop()!
    route, st = [], [start]
    while st:
        while adj[st[-1]]:
            st.append(adj[st[-1]].pop())
        route.append(st.pop())
    return route[::-1]

class DSU:
    def __init__(self, n: int):
        self.p = list(range(n))
        self.sz = [1] * n
        self.comps = n

    def find(self, x: int) -> int:
        while self.p[x] != x:
            self.p[x] = self.p[self.p[x]]  # iterative path halving -> zero recursion limit risk
            x = self.p[x]
        return x

    def union(self, a: int, b: int) -> bool:
        ra, rb = self.find(a), self.find(b)
        if ra == rb: return False
        if self.sz[ra] < self.sz[rb]: ra, rb = rb, ra
        self.p[rb] = ra
        self.sz[ra] += self.sz[rb]
        self.comps -= 1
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
        "Function-signature tree traversals, memory-safe Tries, **LRU Cache (both `OrderedDict` and explicit DLL)**, **Rippling Transactional KV**, and **Rubrik Versioned `TimeMap`**.",
      groups: [
        {
          title: "Trees, Tries & Stateful OOP Systems",
          snippets: [
            {
              title: "Bottom-Up Tree DFS (LCA & Diameter) + Euler Tour Flattening",
              lang: "python",
              desc: "For **Subtree Queries** (CSES / USACO Gold): recording `(tin[u], tout[u])` entry/exit timestamps turns any tree subtree into a contiguous array slice `[tin[u] .. tout[u]]` for Fenwick/Segment Trees!",
              code: `def lca(root, p, q):
    if root is None or root is p or root is q:
        return root
    l, r = lca(root.left, p, q), lca(root.right, p, q)
    return root if (l and r) else (l or r)

def tree_diameter(root) -> int:
    best = 0
    def height(node) -> int:
        nonlocal best
        if not node: return 0
        lh, rh = height(node.left), height(node.right)
        best = max(best, lh + rh)      # path turning at 'node'
        return 1 + max(lh, rh)         # branch returned upward
    height(root)
    return best`,
            },
            {
              title: "O(1) LRU Cache (Doubly Linked List + Dict — Write From Scratch!)",
              lang: "python",
              desc: "Sentinel nodes `head` and `tail` eliminate `None` edge cases completely. Mention `OrderedDict.move_to_end` as Python's stdlib equivalent, but write DLL cleanly if asked to implement from scratch.",
              code: `class Node:
    __slots__ = ("k", "v", "prev", "next")
    def __init__(self, k=0, v=0):
        self.k, self.v = k, v
        self.prev = self.next = None

class LRUCache:
    def __init__(self, cap: int):
        self.cap = cap
        self.map: dict[int, Node] = {}
        self.head, self.tail = Node(), Node()   # head <-> ...oldest...newest... <-> tail
        self.head.next, self.tail.prev = self.tail, self.head

    def _unlink(self, node: Node) -> None:
        node.prev.next, node.next.prev = node.next, node.prev

    def _append_mru(self, node: Node) -> None:
        p = self.tail.prev
        p.next = node; node.prev = p
        node.next = self.tail; self.tail.prev = node

    def get(self, key: int) -> int:
        if key not in self.map: return -1
        node = self.map[key]
        self._unlink(node); self._append_mru(node)
        return node.v

    def put(self, key: int, value: int) -> None:
        if key in self.map:
            node = self.map[key]; node.v = value
            self._unlink(node); self._append_mru(node)
            return
        if len(self.map) == self.cap:
            lru = self.head.next
            self._unlink(lru)
            del self.map[lru.k]
        node = Node(key, value)
        self.map[key] = node
        self._append_mru(node)`,
            },
            {
              title: "Rippling & Rubrik Classics: Transactional KV Store + Versioned TimeMap",
              lang: "python",
              desc: "Nested `BEGIN` / `COMMIT` / `ROLLBACK` uses a stack of overlay delta dicts plus a `_DELETED` tombstone sentinel (never confuse deleted vs never-set!). `TimeMap` uses Python 3.10+ `bisect_right(..., key=...)`.",
              code: `from bisect import bisect_right
from collections import defaultdict

_DELETED = object()

class TransactionalKV:
    def __init__(self):
        self.base: dict = {}
        self.tx: list[dict] = []

    def begin(self) -> None:
        self.tx.append({})

    def set(self, k, v) -> None:
        (self.tx[-1] if self.tx else self.base)[k] = v

    def delete(self, k) -> None:
        if self.tx: self.tx[-1][k] = _DELETED
        else:       self.base.pop(k, None)

    def get(self, k):
        for layer in reversed(self.tx):
            if k in layer:
                return None if layer[k] is _DELETED else layer[k]
        return self.base.get(k)

    def rollback(self) -> bool:
        if not self.tx: return False
        self.tx.pop()
        return True

    def commit(self) -> bool:
        if not self.tx: return False
        top = self.tx.pop()
        dst = self.tx[-1] if self.tx else self.base
        for k, v in top.items():
            if not self.tx and v is _DELETED: dst.pop(k, None)
            else:                             dst[k] = v
        return True

class TimeMap:
    def __init__(self):
        self.store = defaultdict(list)  # key -> [(timestamp, value)]

    def set(self, key: str, value: str, ts: int) -> None:
        self.store[key].append((ts, value))

    def get(self, key: str, ts: int) -> str:
        arr = self.store.get(key)
        if not arr: return ""
        i = bisect_right(arr, ts, key=lambda p: p[0]) - 1
        return arr[i][1] if i >= 0 else ""`,
            },
          ],
        },
      ],
    },
    {
      id: "backtracking-dp",
      title: "08 · Backtracking & Dynamic Programming Forms (AlgoZenith / AtCoder)",
      intro:
        "Don't memorize 100 unrelated DP tricks. Organize DP into **5 standard forms** (AlgoZenith + AtCoder EDPC + CSES): 0/1 vs Unbounded loop direction, Value-Flip Knapsack when `W = 10^9`, LIS `O(N log N)`, and Tree DP.",
      diagram: {
        id: "dp-knapsack-lis",
        caption: "Backward capacity loop prevents reusing the same item; forward loop allows unlimited reuse; bisect_left maintains minimal LIS tails.",
      },
      groups: [
        {
          title: "DP Templates & Value-Flip Trick",
          snippets: [
            {
              title: "0/1 Knapsack, Unbounded Ways, O(N log N) LIS & AtCoder EDPC-E (W = 10^9)",
              lang: "python",
              desc: "Classic Google / AtCoder twist: what if capacity `W = 10^9` (`N <= 100`, `val[i] <= 1000`)? Flip the DP dimension: **`dp[v] = minimum total weight needed to reach exact value v`**!",
              code: `import math
from bisect import bisect_left

def knapsack_01(weights: list[int], values: list[int], cap: int) -> int:
    dp = [0] * (cap + 1)
    for w, val in zip(weights, values):
        for c in range(cap, w - 1, -1):     # BACKWARD = use each item <= 1 time
            dp[c] = max(dp[c], dp[c - w] + val)
    return dp[cap]

def knapsack_huge_capacity(weights: list[int], values: list[int], cap: int) -> int:
    # When W = 10^9 but sum(values) <= 10^5 -> flip state to dp[val] = min weight!
    max_v = sum(values)
    dp = [math.inf] * (max_v + 1)
    dp[0] = 0
    for w, val in zip(weights, values):
        for v in range(max_v, val - 1, -1):
            dp[v] = min(dp[v], dp[v - val] + w)
    return max(v for v, min_w in enumerate(dp) if min_w <= cap)

def length_of_lis(nums: list[int]) -> int:
    tails = []
    for x in nums:
        i = bisect_left(tails, x)           # use bisect_right for non-decreasing <=
        if i == len(tails): tails.append(x)
        else:               tails[i] = x
    return len(tails)`,
            },
            {
              title: "Backtracking Duplicate-Skip + Tree DP (House Robber III / AtCoder EDPC-P)",
              lang: "python",
              desc: "In Tree DP, return a tuple `(skip_u, take_u)` from every node (`O(N)`) rather than caching over tree node objects.",
              code: `def subsets_unique(nums: list[int]) -> list[list[int]]:
    nums.sort()
    res, path = [], []
    def dfs(start: int) -> None:
        res.append(path.copy())
        for i in range(start, len(nums)):
            if i > start and nums[i] == nums[i - 1]: continue
            path.append(nums[i]); dfs(i + 1); path.pop()
    dfs(0)
    return res

def tree_max_independent_set(root) -> int:
    def dfs(node) -> tuple[int, int]:   # (best_without_node, best_with_node)
        if not node: return (0, 0)
        l_no, l_yes = dfs(node.left)
        r_no, r_yes = dfs(node.right)
        take = node.val + l_no + r_no
        skip = max(l_no, l_yes) + max(r_no, r_yes)
        return (skip, take)
    return max(dfs(root))`,
            },
          ],
        },
      ],
    },
    {
      id: "hard-arena",
      title: "09 · Hard Arena: Bitmasks, BIT, SegTree, KMP, Rolling Hash & Math",
      intro:
        "Google, ByteDance, AlgoZenith, CP-Algorithms & CSES advanced arsenal: `O(log N)` dynamic ranges, submask enumeration, `O(N)` string matching (KMP), collision-free double hashing, and modular inverses.",
      diagram: {
        id: "bit-segtree",
        caption: "Use 18-line Fenwick BIT for invertible prefix sums (+, XOR); use Iterative 2*N Segment Tree for Range Min/Max/GCD.",
      },
      groups: [
        {
          title: "Advanced Data Structures, Strings & Number Theory",
          snippets: [
            {
              title: "Fenwick BIT (O(log N)) & Iterative Segment Tree (Range Max/Min)",
              lang: "python",
              desc: "Fenwick is 3x faster than a Segment Tree in Python for sum/count inversions; Iterative Segment Tree (`2*n` array) avoids recursion completely and handles Range Min/Max/GCD.",
              code: `class Fenwick:
    def __init__(self, n: int):
        self.n, self.bit = n, [0] * (n + 1)

    def add(self, i: int, delta: int) -> None:   # 0-indexed caller
        i += 1
        while i <= self.n:
            self.bit[i] += delta
            i += i & -i

    def prefix(self, i: int) -> int:
        i += 1; s = 0
        while i > 0:
            s += self.bit[i]; i -= i & -i
        return s

class SegTree:
    def __init__(self, nums: list[int]):
        self.n = len(nums)
        self.t = [0] * (2 * self.n)
        for i, v in enumerate(nums): self.t[self.n + i] = v
        for i in range(self.n - 1, 0, -1):
            self.t[i] = max(self.t[2 * i], self.t[2 * i + 1])

    def update(self, idx: int, val: int) -> None:
        pos = idx + self.n; self.t[pos] = val
        while pos > 1:
            pos //= 2
            self.t[pos] = max(self.t[2 * pos], self.t[2 * pos + 1])

    def query(self, l: int, r: int) -> int:      # inclusive [l, r]
        res = -10**18
        l += self.n; r += self.n + 1
        while l < r:
            if l & 1: res = max(res, self.t[l]); l += 1
            if r & 1: r -= 1; res = max(res, self.t[r])
            l //= 2; r //= 2
        return res`,
            },
            {
              title: "KMP Prefix Function (`pi[]`) & Double Rolling Hash (CP-Algorithms)",
              lang: "python",
              desc: "KMP finds exact longest proper prefix-suffix lengths `pi[i]` in `O(N)` (powers pattern matching & Shortest Palindrome). Double rolling hash compares any two substrings in `O(1)` cleanly without collisions.",
              code: `def kmp_prefix_function(s: str) -> list[int]:
    pi = [0] * len(s)
    for i in range(1, len(s)):
        j = pi[i - 1]
        while j > 0 and s[i] != s[j]:
            j = pi[j - 1]
        if s[i] == s[j]:
            j += 1
        pi[i] = j
    return pi
# Pattern search: build kmp_prefix_function(pat + "#" + text) and emit hits where pi[i] == len(pat)!

def build_double_hash(s: str):
    B1, M1, B2, M2 = 131, 1_000_000_007, 137, 1_000_000_009
    n = len(s)
    h1, p1 = [0] * (n + 1), [1] * (n + 1)
    h2, p2 = [0] * (n + 1), [1] * (n + 1)
    for i, ch in enumerate(s):
        v = ord(ch)
        h1[i + 1] = (h1[i] * B1 + v) % M1; p1[i + 1] = (p1[i] * B1) % M1
        h2[i + 1] = (h2[i] * B2 + v) % M2; p2[i + 1] = (p2[i] * B2) % M2
    def get_hash(l: int, r: int) -> tuple[int, int]:  # [l, r)
        return ((h1[r] - h1[l] * p1[r - l]) % M1, (h2[r] - h2[l] * p2[r - l]) % M2)
    return get_hash`,
            },
            {
              title: "Bitmask Submasks (O(3^N)) & Modular Inverse / Sieve (Python 3)",
              lang: "python",
              desc: "In Python 3, `pow(a, MOD - 2, MOD)` computes modular inverse in 1 line using Fermat's Little Theorem (for prime `MOD`), and `math.comb(n, k)` / `int.bit_count()` run in C speed.",
              code: `MOD = 1_000_000_007

# 1. Modular exponentiation & inverse in 1 built-in call:
inv_a = pow(a, MOD - 2, MOD)          # divides by 'a' under prime MOD: (x * inv_a) % MOD

# 2. Submask enumeration (sum of 2^|mask| over all masks = 3^N total iterations):
sub = mask
while sub:
    # combine dp[sub] + dp[mask ^ sub]
    sub = (sub - 1) & mask

# 3. Sieve of Eratosthenes up to N in ~30ms for N = 10^6:
def sieve(n: int) -> list[bool]:
    is_p = [True] * (n + 1)
    is_p[0] = is_p[1] = False
    for p in range(2, int(n**0.5) + 1):
        if is_p[p]:
            is_p[p * p : n + 1 : p] = [False] * len(range(p * p, n + 1, p))
    return is_p`,
            },
          ],
        },
      ],
    },
  ],
};
