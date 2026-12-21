import type { CheatSheet } from "@/lib/cheatsheets/types";

export const pythonDsaSheet: CheatSheet = {
  slug: "python-dsa",
  title: "Python 3 DSA Weapons & Arena",
  subtitle:
    "Interview-focused Python 3 battle guide extracting proven tricks from AlgoZenith, USACO Guide, TLE Eliminators, AtCoder, CSES, CP-Algorithms, LeetCode & InterviewBit — built for Google, Meta, Rubrik, Rippling, ByteDance & Startups.",
  guideFile: "python-dsa-guide.md",
  sections: [
    {
      id: "weapons-rack",
      title: "01 · Python 3 Stdlib Weapons (What, Why & Every Key Method)",
      intro:
        "Every Python 3 standard-library tool below is explained with **why it exists**, **what each method returns**, and **concrete Input -> Output traces** so you build permanent interview muscle memory instead of memorizing syntax.",
      image: {
        src: "/images/dsa/python-dsa-weapons.jpg",
        alt: "Python 3 DSA Arsenal and Pattern Map",
        caption: "High-level Python 3 DSA weapons map covering Stdlib primitives through Interview Hard data structures.",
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
        ["Binary search & key= bounds", "from bisect import bisect_left, bisect_right, insort"],
        ["Prefix sums & DP cache", "from itertools import accumulate; from functools import cache"],
        ["Bit count & combinatorics", "x.bit_count(); math.comb(n, k); sys.setrecursionlimit(300_000)"],
      ],
      groups: [
        {
          title: "Crystal-Clear Stdlib Guides (Every Method Explained)",
          snippets: [
            {
              title: "collections.deque: Every Method & Why list.pop(0) Causes TLE",
              lang: "python",
              desc: "**Why `deque` instead of `list`?** Python's `list` stores pointers in one contiguous block—calling `list.pop(0)` shifts all `N - 1` elements left (`O(N)` per pop -> `O(N^2)` in BFS!). `deque` is a doubly-linked chain of blocks giving **`O(1)` push/pop at BOTH left and right ends**.",
              code: `from collections import deque

# 1. Create empty or seeded deque:
dq = deque([10, 20, 30])
dq.append(40)           # add to RIGHT  -> deque([10, 20, 30, 40])
dq.appendleft(5)        # add to LEFT   -> deque([5, 10, 20, 30, 40])

right = dq.pop()        # remove RIGHT  -> 40, dq is deque([5, 10, 20, 30])
left  = dq.popleft()    # remove LEFT   -> 5,  dq is deque([10, 20, 30])   <-- O(1)!

# 2. Peek ends in O(1) WITHOUT removing:
front, back = dq[0], dq[-1]   # 10, 30 (middle indexing dq[i] is O(N) - avoid!)

# 3. Bounded rolling buffer (auto-drops oldest left item when full!):
recent = deque(maxlen=3)
for x in [1, 2, 3, 4]:
    recent.append(x)          # after 4 -> deque([2, 3, 4], maxlen=3)

# 4. Rotate array right by 1 step in O(k):
dq.rotate(1)                  # deque([30, 10, 20]); rotate(-1) shifts left!`,
              note: "Use `deque` for BFS queues, sliding window monotonic queues, and ring buffers. For stack-only LIFO (`append` + `pop` at right end), a plain `list` is already `O(1)`.",
            },
            {
              title: "collections.Counter: What most_common Does & Multiset Operations",
              lang: "python",
              desc: "`Counter` is a `dict` subclass built for counting hashables. **`cnt.most_common(k)` returns a list of `(item, count)` tuples sorted from highest frequency to lowest** (`O(N log k)`). Asking for an absent key `cnt['missing']` safely returns `0` without `KeyError`.",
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
              note: "In **Top K Frequent Elements** (LeetCode 347 / Meta), `Counter(nums).most_common(k)` answers it cleanly—or use bucket sort (`freq -> list[val]`) when strict `O(N)` time is requested.",
            },
            {
              title: "defaultdict(list) vs [[] for _ in range(n)]: Exact Choice Rule",
              lang: "python",
              desc: "**Why NOT always `defaultdict(list)` or always `[[] for _ in range(n)]`?** Match your graph's node IDs! Use **`[[] for _ in range(n)]`** when nodes are contiguous `0..n-1` ints (faster indexing, zero hashing, no accidental mutation on read). Use **`defaultdict(list)`** when nodes are strings (`'JFK'`), `(r, c)` tuples, or sparse huge IDs.",
              code: `from collections import defaultdict

# Case A: Dense 0-indexed vertices 0..n-1 (LeetCode / CSES / AtCoder) -> USE LIST!
n = 4
edges = [(0, 1), (0, 2), (1, 3)]
adj_list = [[] for _ in range(n)]      # NEVER [[]]*n! Independent buckets per vertex
for u, v in edges:
    adj_list[u].append(v)              # Fast array lookup; adj_list[3] is safely []

# Case B: String keys / Coordinates / Sparse IDs -> USE defaultdict(list)!
flights = [("JFK", "SFO"), ("JFK", "ATL"), ("SFO", "ATL")]
adj_map = defaultdict(list)            # Automatically creates [] the first time a key is written
for src, dst in flights:
    adj_map[src].append(dst)           # Cleaner than: if src not in adj_map: adj_map[src] = []

# TRAP on defaultdict when READING an unseen key:
# adj_map["LAX"] actually INSERTS "LAX": [] into adj_map!
# Use adj_map.get("LAX", ()) when iterating neighbors without mutating the dict!`,
            },
            {
              title: "FIFO & LRU Cache Ordering: Python 3.7+ dict vs OrderedDict",
              lang: "python",
              desc: "Since **Python 3.7+**, standard `dict` remembers exact insertion order. Calling `iter(d)` yields keys from **oldest inserted to newest**—so `next(iter(d))` grabs the oldest key in `O(1)`! For **LRU** (moving an existing key to the newest end on read/write), use **`OrderedDict`**.",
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
              note: "In **MAANG / Rubrik / Rippling** interviews, know BOTH `OrderedDict` (stdlib tool) and how to write an explicit **Doubly Linked List + HashMap** (Section 07) from scratch.",
            },
            {
              title: "heapq & bisect Complete Guide (Max-Heap, Tie-Breakers, key= Bounds)",
              lang: "python",
              desc: "`heapq` mutates a list in-place as a **min-heap**. `heapify(arr)` is `O(N)`. Python 3.10+ added `key=` to `bisect_left` / `bisect_right` so you can binary search lists of objects/tuples directly.",
              code: `import heapq
from bisect import bisect_left, bisect_right

# 1. Min-Heap & O(N) Heapify:
h = [5, 1, 9, 3]
heapq.heapify(h)                       # O(N) in-place -> h[0] is 1
smallest = heapq.heappop(h)            # 1 in O(log N)
heapq.heappush(h, 2)                   # O(log N) -> h[0] is 2
replaced = heapq.heappushpop(h, 4)     # pushes 4 & pops smallest in 1 sift

# 2. Max-Heap: negate numbers!
max_h = [-x for x in [10, 40, 20]]
heapq.heapify(max_h)
top = -heapq.heappop(max_h)            # 40

# 3. Custom object tuple: ALWAYS put unique int 'uid' BEFORE non-comparable objects!
pq = []
for uid, (dist, node_obj) in enumerate(tasks):
    heapq.heappush(pq, (dist, uid, node_obj))

# 4. bisect exact bounds (Python 3.10+ supports key=):
arr = [10, 20, 20, 30]
l = bisect_left(arr, 20)               # 1 -> first index >= 20
r = bisect_right(arr, 20)              # 3 -> first index > 20; count of 20s == r - l`,
            },
            {
              title: "Critical Python 3 Interview Traps (LeetCode / Google / Meta)",
              lang: "python",
              desc: "Six Python-specific bugs that silently fail hidden test cases or pollute multiple LeetCode runs.",
              code: `# 1. Shallow matrix copy bug: [[0]*C]*R shares the SAME row list!
bad = [[0] * 3] * 2; bad[0][0] = 9    # [[9,0,0], [9,0,0]] <-- BUG!
dp  = [[0] * 3 for _ in range(2)]      # Independent rows!

# 2. Negative integer division rounds toward -infinity, NOT 0!
print(-3 // 2)                         # -2 (surprise!)
print(int(-3 / 2))                     # -1 (matches C++/Java truncate-toward-0)

# 3. Mutable default argument / class attribute shared across LeetCode test cases!
# BAD:  def dfs(u, path=[]): ...   # leaks values from test 1 into test 2!
# GOOD: def dfs(u, path=None): path = [] if path is None else path

# 4. List membership 'x in list' is O(N) -> convert to set first for O(1)!
lookup = set(nums)                     # Build O(N), then 'x in lookup' is O(1)

# 5. Slicing arr[l:r] inside recursion copies elements -> O(N^2)! Pass indices (l, r).
# 6. Recursion limit defaults to 1000 -> call sys.setrecursionlimit(300_000) for deep trees!`,
              warn: "**Negative division (`-3 // 2 == -2`)**, **mutable default args**, and **`[[0]*C]*R`** are the top Python bugs in coding interviews.",
            },
          ],
        },
      ],
    },
    {
      id: "arena-matrix",
      title: "02 · Cross-Platform Interview Tricks & Company Arena Playbooks",
      intro:
        "Don't just bookmark **AlgoZenith, USACO Guide, TLE Eliminators, AtCoder, CSES, CP-Algorithms, LeetCode & InterviewBit**—use the **exact interview tricks extracted from them** below, focused purely on cracking software engineering interviews (not ICPC math hacks).",
      groups: [
        {
          title: "Extracted Website Tricks & Constraint-to-Weapon Playbook",
          snippets: [
            {
              title: "Constraint N -> Target Complexity -> Exact Python 3 Weapon",
              lang: "plaintext",
              desc: "Read constraints **before** inventing an algorithm (**TLE Eliminators Rule #1**). Saying *'Since N <= 10^5, I need O(N log N) or O(N)'* immediately signals seniority.",
              code: `Input Constraint N     Target Time         Interview Python 3 Weapons
N <= 12                O(N!) / O(N*2^N)    Backtracking / Permutations / N-Queens
N <= 20..22            O(2^N) / O(N*2^N)   Bitmask DP / Subsets (N <= 40 -> Meet-in-the-Middle)
N <= 400..500          O(N^3)              Floyd-Warshall, Interval DP (Burst Balloons / MCM)
N <= 2,000..5,000      O(N^2)              2D Grid/String DP (LCS, Edit Distance), All-pairs BFS
N <= 10^5..2*10^5      O(N log N) or O(N)  Sort + Greedy, Two-Ptr, Heap, Bisect, DSU, Dijkstra, BIT
N <= 10^6..10^7        O(N)                Dict/Set Hash, Sliding Window, Mono Stack/Deque, Prefix Sum
N >= 10^9              O(log N) or O(1)    Binary Search on Answer, Math / Combinatorics`,
            },
            {
              title: "TLE Eliminators & USACO Observation Weapons (Solve Medium/Hard in <15m)",
              lang: "plaintext",
              desc: "When stuck on a Google or Meta interview problem for >3 minutes, run these 6 observation triggers instead of guessing blindly:",
              code: `1. THINK BACKWARDS (USACO / TLE):
   Hard to remove elements / decay forward? Reverse time!
   Turn "split & delete edges" into "add edges in reverse with DSU".

2. SORT ONE AXIS, SWEEP OR HEAP THE OTHER (Meta / Google / TLE):
   Given pairs (start, end) or (quality, wage) or (deadline, duration):
   Sort by 1st field -> loop -> maintain running best/min in a Heap!

3. FIX THE MIDDLE INDEX 'j' INSTEAD OF LOOPING (i, j, k) (InterviewBit / TLE):
   Counting triplets i < j < k? Fix j and precompute prefix_left[j] & suffix_right[j].
   Turns O(N^3) brute force straight into O(N^2) or O(N log N).

4. PARITY / INVARIANT CHECK (TLE / AtCoder):
   Does an operation leave sum % 2, total XOR, or relative order unchanged?
   If target violates the invariant, return False / -1 immediately!

5. CONTRIBUTION TECHNIQUE (AlgoZenith):
   Instead of "for every subarray -> sum f(subarray)" in O(N^2),
   ask: "In how many subarrays is element nums[i] the minimum/winner?"
   Count = (i - prev_smaller[i]) * (next_smaller[i] - i) in O(N)!

6. COORDINATE COMPRESSION (USACO Gold / Google):
   Values up to 10^9, but only N <= 10^5 distinct elements?
   rank = {v: i for i, v in enumerate(sorted(set(nums)))} -> shrinks array to 0..N-1!`,
            },
            {
              title: "The 45-Minute Interview Execution Loop (Meta / Google / Rubrik Rubric)",
              lang: "plaintext",
              desc: "How top candidates avoid blanking or failing on silly edge cases during live rounds:",
              code: `[Min 0-5]   Clarify: empty/1-elem? negatives/zeros? duplicates? sorted? directed? mutating input ok?
[Min 5-10]  Check Constraints + Brute Force -> State target Big-O -> Pick Pattern + Invariant out loud
[Min 10-15] Dry-run YOUR OWN tiny tricky example ([2, 2, -1], disconnected graph) BEFORE coding!
[Min 15-32] Code clean helpers (small readable functions, sentinel nodes, early returns)
[Min 32-40] Line-by-line dry run (NOT just happy path—test empty, duplicates, ties, negative values)
[Min 40-45] Handle Scale Follow-up: What if stream/infinite? 100x larger N? Multi-threaded locks?`,
            },
          ],
          tables: [
            {
              title: "Study Websites -> Exact Interview Takeaways (Zero ICPC Fluff)",
              columns: ["Website", "Best Interview Trick Extracted", "When to Open It"],
              rows: [
                ["[**AlgoZenith**](https://algozenith.com/)", "**5 DP Forms**, **Contribution Technique** (`left * right`), **Graph State Modeling** `(node, k_used)`", "When a DP problem feels random or you don't know how to define `dp[...]`"],
                ["[**USACO Guide**](https://usaco.guide/)", "**Invariant-first Silver** (2D Prefix Sums, Two Pointers, Coordinate Compression) & **Gold** (DSU, Topo, Euler Tour)", "When off-by-one bugs hit Binary Search, Prefix Sums, or Tree Subtrees"],
                ["[**TLE Eliminators**](https://www.tle-eliminators.com/)", "**Think Backwards**, **Fix Middle `j`**, **Sort-One-Axis + Heap**, **Invariant/Parity check**", "When you get stuck on novel OA / Google Medium-Hard observation steps"],
                ["[**AtCoder + Kenkoooo**](https://kenkoooo.com/atcoder/#/table/)", "Clean **ABC C/D/E** logic & [**Educational DP (`A-Z`)**](https://atcoder.jp/contests/dp/tasks) (`A-P` = all interview DP!)", "Daily 1-problem speed drills without Codeforces trickery ([AtCoder Playbook](/cheatsheets/atcoder))"],
                ["[**CSES Problem Set**](https://cses.fi/problemset/)", "Pure bug-free benchmark for **Dijkstra, 0-1 BFS, Kahn Topo, DSU, Diameter, BIT/SegTree**", "To stress-test your core Python graph/tree templates cleanly"],
                ["[**CP-Algorithms**](https://cp-algorithms.com/)", "Clean proofs & intuition for **KMP `pi[]`, Rolling Hash, Iterative SegTree, DSU path halving**", "Only for Google/ByteDance Hard string or range-query follow-ups"],
                ["[**LeetCode**](https://leetcode.com/problemset/) & [**InterviewBit**](https://www.interviewbit.com/)", "**Linked Lists, `TreeNode`, In-place Matrix, Timed 35m Company Tags, Edge Cases**", "Mandatory 70% of your daily prep time for pointer surgery & company speed"],
              ],
            },
            {
              title: "Target Company Arena DNA (MAANG, Rubrik, Rippling, ByteDance, Startups)",
              columns: ["Company Arena", "Highest-Frequency Patterns", "How Candidates Fail (Fix These Early!)"],
              rows: [
                ["**Google**", "Graphs (Multi-source/State BFS, Dijkstra, Topo, DSU), Sweep-Line, Tries, Interval/Tree DP, Follow-up scaling", "Coding before stating invariants, or failing follow-ups when `N` / concurrency grows 100x"],
                ["**Meta**", "2 bug-free Mediums in 35m: Trees (LCA, Vertical Order), Prefix Sum + Map, Sliding Window, Mono Stack, Intervals", "Spending >20m on Q1 or skipping dry-run trace on empty / duplicate / tie cases"],
                ["**Amazon / Microsoft / Apple**", "Leadership/Behavioral + Clean Graphs, Heaps, Trees, LRU Cache, Sliding Window, Binary Search on Answer", "Weak time/space justification or messy nested code during follow-up variations"],
                ["**Rubrik**", "Stateful DS Design (LRU/LFU, `TimeMap`, `SnapshotArray`, `All-O(1)`, In-Memory FS), Intervals, Lock/Concurrency notes", "Giving `O(N)` scans where `O(1)`/`O(log N)` fits, ignoring thread-safety questions"],
                ["**Rippling**", "Multi-part Business DS Machines: Transactional KV (`BEGIN/COMMIT/ROLLBACK`), Spreadsheet cycles, Rule/Payout Engine", "Hardcoding Part 1 tightly so Part 2/Part 3 requirements force a full rewrite"],
                ["**ByteDance / TikTok**", "Hard DP, Binary Search on Answer, Fenwick BIT / SegTree, KMP/Trie, Greedy proofs", "Python TLE from `list.pop(0)`, slicing inside recursion, or slow nested string concatenation"],
                ["**Startups & Mid-Level**", "NeetCode / Grind 169 core (Hash/Window/Stack/BFS/Heap/Topo) + clean readable Python OOP", "Unclear variable names, forgetting edge cases (`[]`, 1 node), slow debugging"],
              ],
            },
          ],
        },
      ],
    },
    {
      id: "window-twoptr-prefix",
      title: "03 · Sliding Window, Prefix Sums, Compression & Linked Lists",
      intro:
        "Meta, LeetCode & InterviewBit bread-and-butter (+ USACO Silver core). Master **monotonic window vs `{0: 1}` prefix sums**, **2D prefix queries**, **Coordinate Compression**, and **bug-free Linked List surgery**.",
      diagram: {
        id: "sliding-prefix",
        caption: "Sliding Window for positive/monotonic rules; Prefix Sum + HashMap when negatives exist; Difference Array for offline range adds.",
      },
      groups: [
        {
          title: "Window, Prefix Sum, 2D Grid & Coordinate Compression",
          snippets: [
            {
              title: "Exact-K Subarrays via At-Most(K) - At-Most(K-1) + Example Trace",
              lang: "python",
              desc: "Problem: *Subarrays with K Different Integers* (LC 992). Shrinking on `len(freq) == k` directly misses inner valid windows—subtracting two monotonic `at_most` counts solves it in `O(N)`.",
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
        ans += right - left + 1        # subarrays ending at 'right': [left..right], ..., [right..right]
    return ans

def subarrays_with_k_distinct(nums: list[int], k: int) -> int:
    return at_most_k(nums, k) - at_most_k(nums, k - 1)

# Trace: nums = [1, 2, 1, 2, 3], k = 2 -> at_most(2)=12, at_most(1)=5 -> ans = 7`,
            },
            {
              title: "Prefix Sum + HashMap ({0: 1}, % K) & USACO 2D Prefix + Compression",
              lang: "python",
              desc: "**Why `{0: 1}`?** If prefix `cur == k`, `cur - k == 0` hits `{0: 1}`! Also in Python `cur % k` is always non-negative (`-1 % 5 == 4`). Use **Difference Array** for offline range updates, **1-indexed `pref[R+1][C+1]`** for 2D grids, and **Coordinate Compression** for `10^9` coordinates.",
              code: `from collections import defaultdict

def subarray_sum_negatives(nums: list[int], k: int) -> int:
    seen = defaultdict(int, {0: 1})    # empty prefix sum=0 seen once before index 0
    cur = ans = 0
    for x in nums:
        cur += x
        ans += seen[cur - k]           # subarrays ending here summing to k
        seen[cur] += 1
    return ans

def difference_array(n: int, updates: list[tuple[int, int, int]]) -> list[int]:
    diff = [0] * (n + 1)
    for l, r, delta in updates:        # add delta to inclusive range [l, r]
        diff[l] += delta
        diff[r + 1] -= delta
    out, run = [], 0
    for i in range(n):
        run += diff[i]
        out.append(run)
    return out

def build_2d_prefix(grid: list[list[int]]) -> list[list[int]]:
    R, C = len(grid), len(grid[0])
    pref = [[0] * (C + 1) for _ in range(R + 1)]
    for r in range(R):
        for c in range(C):
            pref[r + 1][c + 1] = grid[r][c] + pref[r][c + 1] + pref[r + 1][c] - pref[r][c]
    return pref

def query_2d(pref: list[list[int]], r1: int, c1: int, r2: int, c2: int) -> int:
    # Sum over inclusive rectangle (r1..r2, c1..c2) in O(1)!
    return pref[r2 + 1][c2 + 1] - pref[r1][c2 + 1] - pref[r2 + 1][c1] + pref[r1][c1]

def compress_coords(vals: list[int]) -> dict[int, int]:
    # USACO Gold trick: map huge coords [-10^9..10^9] -> dense ranks 0..U-1
    return {v: i for i, v in enumerate(sorted(set(vals)))}`,
            },
            {
              title: "InterviewBit / LeetCode Linked List Weapons (Dummy, Reverse, Cycle, K-Merge)",
              lang: "python",
              desc: "Always allocate **`dummy = ListNode(0, head)`** so head deletions/reversals never need special-case `if`. In Floyd's cycle finder, resetting `slow = head` after collision meets `fast` right at the cycle entry.",
              code: `import heapq

def reverse_between(head, left: int, right: int):
    if not head or left == right: return head
    dummy = ListNode(0, head)
    prev = dummy
    for _ in range(left - 1): prev = prev.next
    cur = prev.next
    for _ in range(right - left):      # pull 'nxt' to the front of sublist in-place
        nxt = cur.next
        cur.next = nxt.next
        nxt.next = prev.next
        prev.next = nxt
    return dummy.next

def detect_cycle_start(head):
    slow = fast = head
    while fast and fast.next:
        slow, fast = slow.next, fast.next.next
        if slow is fast:
            slow = head                # reset slow to head; advance both 1 step -> cycle entry!
            while slow is not fast:
                slow, fast = slow.next, fast.next
            return slow
    return None

def merge_k_lists(lists):
    dummy = tail = ListNode(0)
    pq = []
    for i, node in enumerate(lists):
        if node: heapq.heappush(pq, (node.val, i, node))  # 'i' avoids comparing ListNode!
    while pq:
        _, i, node = heapq.heappop(pq)
        tail.next = node; tail = tail.next
        if node.next: heapq.heappush(pq, (node.next.val, i, node.next))
    return dummy.next`,
            },
          ],
        },
      ],
    },
    {
      id: "monotonic-intervals",
      title: "04 · Monotonic Stack/Deque, Intervals & Contribution Trick",
      intro:
        "Next greater/smaller, Histogram sentinel, Sliding Window Max, **TLE Eliminators interval sorting rules**, and **AlgoZenith's `O(N)` Contribution Technique**.",
      diagram: {
        id: "monotonic-trace",
        caption: "Push INDICES onto stacks/deques (never values alone) so width, window expiry & contribution spans stay O(1).",
      },
      groups: [
        {
          title: "Monotonic, Sweep-Line & Contribution Templates",
          snippets: [
            {
              title: "Next Greater + Histogram Sentinel + Contribution Technique (AlgoZenith)",
              lang: "python",
              desc: "Problem: *Sum of Subarray Minimums* (LC 907 / Google). Instead of scanning `O(N^2)` subarrays, compute each element's minimum span `(i - left) * (right - i)` with **strict `>` left & non-strict `>=` right** so equal values are never double-counted!",
              code: `def next_greater_index(nums: list[int]) -> list[int]:
    res = [-1] * len(nums)
    st = []                            # decreasing stack of indices
    for i, x in enumerate(nums):
        while st and nums[st[-1]] < x:
            res[st.pop()] = i          # index 'i' is the first greater element to the right!
        st.append(i)
    return res

def largest_rectangle_area(heights: list[int]) -> int:
    st, best = [], 0
    for i, h in enumerate(heights + [0]):   # +[0] flushes all bars cleanly!
        while st and heights[st[-1]] > h:
            bar_h = heights[st.pop()]
            left = st[-1] if st else -1
            best = max(best, bar_h * (i - left - 1))
        st.append(i)
    return best

def sum_subarray_mins(nums: list[int]) -> int:
    MOD = 1_000_000_007
    st, total = [], 0
    # Sentinel -inf flushes every element in one single pass!
    for i, x in enumerate(nums + [-10**18]):
        while st and nums[st[-1]] >= x:     # '>=' here breaks ties asymmetrically -> zero double count!
            mid = st.pop()
            left = st[-1] if st else -1
            # nums[mid] is the min for all starts in (left..mid] and ends in [mid..i)
            total = (total + nums[mid] * (mid - left) * (i - mid)) % MOD
        st.append(i)
    return total`,
            },
            {
              title: "Sliding Window Max (deque O(N)) & Interval Sort Rules (TLE Eliminators)",
              lang: "python",
              desc: "**Interval Sort Rule of Thumb**: Sort by **`end` (`x[1]`)** when *selecting max non-overlapping intervals / min arrows*. Sort by **`start` (`x[0]`)** when *merging intervals or covering `[0..T]`*. Use sweep-line `(end, -1)` before `(start, +1)` for room counting.",
              code: `from collections import deque

def max_sliding_window(nums: list[int], k: int) -> list[int]:
    dq, out = deque(), []              # stores indices; values strictly decreasing
    for i, x in enumerate(nums):
        if dq and dq[0] <= i - k: dq.popleft()
        while dq and nums[dq[-1]] <= x: dq.pop()
        dq.append(i)
        if i >= k - 1: out.append(nums[dq[0]])
    return out

def max_non_overlapping(intervals: list[list[int]]) -> int:
    # Rule: pick earliest END first so remaining timeline stays as open as possible!
    intervals.sort(key=lambda iv: iv[1])
    kept, prev_end = 0, -10**18
    for s, e in intervals:
        if s >= prev_end:
            kept += 1; prev_end = e
    return kept

def min_meeting_rooms(intervals: list[tuple[int, int]]) -> int:
    events = []
    for s, e in intervals:
        events.append((s, 1)); events.append((e, -1))
    events.sort()                      # at tie t, -1 sorts BEFORE +1 (room freed first!)
    cur = peak = 0
    for _, delta in events:
        cur += delta; peak = max(peak, cur)
    return peak`,
            },
          ],
        },
      ],
    },
    {
      id: "binary-search",
      title: "05 · Binary Search on Answer & Two-Heap Streaming",
      intro:
        "Core of **USACO Silver, TLE Eliminators, AtCoder ABC D, Google & Rubrik**: never suffer an off-by-one bug in binary search, plus maintain dynamic **median / K-th best** with Two Heaps.",
      diagram: {
        id: "binary-search-invariant",
        caption: "Keep lo < hi invariants rock-solid: round mid DOWN when hi = mid, round mid UP (+1) when lo = mid.",
      },
      groups: [
        {
          title: "Off-By-One-Free Binary Search & Streaming Heaps",
          snippets: [
            {
              title: "Predicate Binary Search: first_true / last_true + Rotated + Float",
              lang: "python",
              desc: "*Minimize the max* (`Split Array`, `Koko`) -> `first_true`. *Maximize the min* (`Aggressive Cows`, `Magnetic Force`) -> `last_true`. For floating-point answers, loop 80 fixed steps—never `while hi - lo > 1e-9`.",
              code: `def first_true(lo: int, hi: int, ok) -> int:
    # Pattern: [False, False, True*, True] -> smallest True
    while lo < hi:
        mid = (lo + hi) // 2
        if ok(mid): hi = mid
        else:       lo = mid + 1
    return lo

def last_true(lo: int, hi: int, ok) -> int:
    # Pattern: [True, True*, False, False] -> largest True
    while lo < hi:
        mid = (lo + hi + 1) // 2       # CRITICAL '+1' avoids infinite loop when hi == lo + 1!
        if ok(mid): lo = mid
        else:       hi = mid - 1
    return lo

def max_min_distance(pos: list[int], m: int) -> int:
    # Aggressive Cows / Magnetic Force Between Two Balls
    pos.sort()
    def can_place(dist: int) -> bool:
        placed, last = 1, pos[0]
        for x in pos[1:]:
            if x - last >= dist:
                placed += 1; last = x
                if placed == m: return True
        return False
    return last_true(1, pos[-1] - pos[0], can_place)

def search_rotated(nums: list[int], target: int) -> int:
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target: return mid
        if nums[lo] <= nums[mid]:      # left side sorted
            if nums[lo] <= target < nums[mid]: hi = mid - 1
            else:                              lo = mid + 1
        else:                          # right side sorted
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
            {
              title: "Two-Heap Streaming Median (Google / Meta / Rubrik Standard)",
              lang: "python",
              desc: "Keep `len(lo) >= len(hi)` (at most 1 extra in max-heap `lo`). Pushing to `lo`, popping its max to `hi`, and balancing back guarantees `lo` and `hi` stay ordered without `if num <= -lo[0]` branches!",
              code: `import heapq

class MedianFinder:
    def __init__(self):
        self.lo = []                   # max-heap (negated) for smaller half
        self.hi = []                   # min-heap for larger half

    def add_num(self, num: int) -> None:
        heapq.heappush(self.lo, -num)
        heapq.heappush(self.hi, -heapq.heappop(self.lo))
        if len(self.hi) > len(self.lo):
            heapq.heappush(self.lo, -heapq.heappop(self.hi))

    def find_median(self) -> float:
        if len(self.lo) > len(self.hi):
            return float(-self.lo[0])
        return (-self.lo[0] + self.hi[0]) / 2.0`,
              note: "For **Sliding Window Median (LC 480)**: store a `delayed = defaultdict(int)` removal map and pop stale tops right before reading `lo[0]` or `hi[0]` (lazy deletion!).",
            },
          ],
        },
      ],
    },
    {
      id: "graphs-dsu",
      title: "06 · Graphs: Multi-Source & State BFS, 0-1 BFS, Dijkstra, Topo & DSU",
      intro:
        "Complete interview graph arsenal (**AlgoZenith, CSES Graphs, USACO Gold, Google & Meta**): state-space BFS `(node, mask_or_k)`, 3-color cycle checks, weighted shortest paths, and reverse-time offline DSU.",
      diagram: {
        id: "graphs-dsu",
        caption: "Pick the lightest graph engine that matches your edge weights: BFS (1) < 0-1 BFS ({0,1}) < Dijkstra (w >= 0).",
      },
      groups: [
        {
          title: "BFS, State BFS, Cycles, Shortest Paths & Connectivity",
          snippets: [
            {
              title: "Multi-Source BFS, State-Space BFS `(r, c, rem_k)` & 3-Color Cycle Check",
              lang: "python",
              desc: "**AlgoZenith Graph Modeling**: whenever a node carries extra state (e.g., *Shortest Path in Grid with `k` Obstacle Eliminations*, LC 1293), put the extra state directly into the BFS node tuple `(r, c, k_left)` and `seen`!",
              code: `from collections import deque

def multi_source_bfs(grid: list[list[int]], sources: list[tuple[int, int]]) -> int:
    R, C = len(grid), len(grid[0])
    q, seen = deque(), set()
    for r, c in sources:
        q.append((r, c, 0))
        seen.add((r, c))               # mark visited ON ENQUEUE, never on pop!
    far = 0
    while q:
        r, c, d = q.popleft()
        far = max(far, d)
        for nr, nc in ((r+1, c), (r-1, c), (r, c+1), (r, c-1)):
            if 0 <= nr < R and 0 <= nc < C and (nr, nc) not in seen and grid[nr][nc] == 1:
                seen.add((nr, nc)); q.append((nr, nc, d + 1))
    return far

def shortest_path_k_breaks(grid: list[list[int]], k: int) -> int:
    R, C = len(grid), len(grid[0])
    best_rem = [[-1] * C for _ in range(R)]
    best_rem[0][0] = k
    q = deque([(0, 0, k, 0)])          # (r, c, remaining_breaks, dist)
    while q:
        r, c, rem, d = q.popleft()
        if (r, c) == (R - 1, C - 1): return d
        for nr, nc in ((r+1, c), (r-1, c), (r, c+1), (r, c-1)):
            if 0 <= nr < R and 0 <= nc < C:
                nrem = rem - grid[nr][nc]
                # Prune unless we arrive with strictly MORE remaining breaks!
                if nrem >= 0 and nrem > best_rem[nr][nc]:
                    best_rem[nr][nc] = nrem
                    q.append((nr, nc, nrem, d + 1))
    return -1

def has_directed_cycle(n: int, adj: list[list[int]]) -> bool:
    state = [0] * n                    # 0=unvisited, 1=visiting(on stack), 2=done
    def dfs(u: int) -> bool:
        state[u] = 1
        for v in adj[u]:
            if state[v] == 1 or (state[v] == 0 and dfs(v)):
                return True
        state[u] = 2
        return False
    return any(state[i] == 0 and dfs(i) for i in range(n))`,
            },
            {
              title: "Dijkstra (Lazy Stale Skip), 0-1 BFS & Bipartite 2-Coloring",
              lang: "python",
              desc: "**0-1 BFS** solves `{0, 1}`-weighted grids/graphs in `O(V + E)` without a heap (push `0`-edges to `appendleft`, `1`-edges to `append`).",
              code: `import heapq, math
from collections import deque

def dijkstra(n: int, adj: list[list[tuple[int, int]]], src: int) -> list[float]:
    dist = [math.inf] * n; dist[src] = 0
    pq = [(0, src)]
    while pq:
        d, u = heapq.heappop(pq)
        if d > dist[u]: continue       # stale heap entry -> skip!
        for v, w in adj[u]:
            if d + w < dist[v]:
                dist[v] = d + w; heapq.heappush(pq, (dist[v], v))
    return dist

def zero_one_bfs(n: int, adj: list[list[tuple[int, int]]], src: int) -> list[float]:
    dist = [math.inf] * n; dist[src] = 0
    dq = deque([src])
    while dq:
        u = dq.popleft()
        for v, w in adj[u]:
            if dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
                if w == 0: dq.appendleft(v)
                else:      dq.append(v)
    return dist

def is_bipartite(n: int, adj: list[list[int]]) -> bool:
    color = [-1] * n
    for s in range(n):
        if color[s] != -1: continue
        color[s] = 0; q = deque([s])
        while q:
            u = q.popleft()
            for v in adj[u]:
                if color[v] == -1: color[v] = color[u] ^ 1; q.append(v)
                elif color[v] == color[u]: return False
    return True`,
            },
            {
              title: "Kahn's Topo Sort, Hierholzer Euler Path & Iterative DSU (CSES)",
              lang: "python",
              desc: '**USACO / TLE Reverse-Time DSU Trick**: DSU cannot easily *delete* edges—so if queries ask *"remove edge e[i], count components"*, answer queries **from last to first** by *unioning* edges in reverse!',
              code: `from collections import defaultdict, deque

def topo_sort(n: int, edges: list[tuple[int, int]]) -> list[int]:
    adj = [[] for _ in range(n)]; indeg = [0] * n
    for u, v in edges: adj[u].append(v); indeg[v] += 1
    q = deque(i for i in range(n) if indeg[i] == 0)
    order = []
    while q:
        u = q.popleft(); order.append(u)
        for v in adj[u]:
            indeg[v] -= 1
            if indeg[v] == 0: q.append(v)
    return order if len(order) == n else []

def euler_path(tickets: list[list[str]], start: str = "JFK") -> list[str]:
    adj = defaultdict(list)
    for src, dst in sorted(tickets, reverse=True): adj[src].append(dst)
    route, st = [], [start]
    while st:
        while adj[st[-1]]: st.append(adj[st[-1]].pop())
        route.append(st.pop())
    return route[::-1]

class DSU:
    def __init__(self, n: int):
        self.p = list(range(n)); self.sz = [1] * n; self.comps = n
    def find(self, x: int) -> int:
        while self.p[x] != x:
            self.p[x] = self.p[self.p[x]]  # iterative path halving -> no recursion overflow
            x = self.p[x]
        return x
    def union(self, a: int, b: int) -> bool:
        ra, rb = self.find(a), self.find(b)
        if ra == rb: return False
        if self.sz[ra] < self.sz[rb]: ra, rb = rb, ra
        self.p[rb] = ra; self.sz[ra] += self.sz[rb]; self.comps -= 1
        return True`,
            },
          ],
        },
      ],
    },
    {
      id: "trees-tries-design",
      title: "07 · Trees, Tries & DS Design (Meta / Rubrik / Rippling Specials)",
      intro:
        "Interview classics: **LCA, Diameter, Tree Serialization & Euler Tour `tin/tout`**, **Trie (with Word Search II pruning)**, **LRU Cache (DLL + Dict)**, **Rippling Transactional KV**, and **Rubrik `TimeMap`**.",
      groups: [
        {
          title: "Trees, Euler Tour, Tries & Stateful OOP Systems",
          snippets: [
            {
              title: "LCA, Diameter, Preorder Tree Codec & Euler Tour `tin/tout`",
              lang: "python",
              desc: "**USACO Gold Euler Tour trick**: recording entry/exit timestamps `tin[u], tout[u]` answers *is `u` an ancestor of `v`?* in `O(1)` (`tin[u] <= tin[v] <= tout[u]`) and turns subtrees into array ranges!",
              code: `def lca(root, p, q):
    if root is None or root is p or root is q: return root
    l, r = lca(root.left, p, q), lca(root.right, p, q)
    return root if (l and r) else (l or r)

def tree_diameter(root) -> int:
    best = 0
    def height(node) -> int:
        nonlocal best
        if not node: return 0
        lh, rh = height(node.left), height(node.right)
        best = max(best, lh + rh)      # path turning at 'node'
        return 1 + max(lh, rh)         # longest single branch returned upward
    height(root)
    return best

def serialize_preorder(root) -> str:
    out = []
    def dfs(node):
        if not node: out.append("#"); return
        out.append(str(node.val))
        dfs(node.left); dfs(node.right)
    dfs(root)
    return ",".join(out)

def deserialize_preorder(data: str):
    it = iter(data.split(","))
    def build():
        val = next(it)
        if val == "#": return None
        node = TreeNode(int(val))
        node.left = build(); node.right = build()
        return node
    return build()

def euler_tour(n: int, adj: list[list[int]], root: int = 0):
    tin, tout, timer = [0] * n, [0] * n, 0
    def dfs(u: int, parent: int):
        nonlocal timer
        tin[u] = timer; timer += 1
        for v in adj[u]:
            if v != parent: dfs(v, u)
        tout[u] = timer - 1            # subtree of u spans [tin[u] .. tout[u]]
    dfs(root, -1)
    # is_ancestor(u, v): tin[u] <= tin[v] <= tout[u]`,
            },
            {
              title: "Compact Dict Trie (Prefix Search + Grid Word Search II Pruning)",
              lang: "python",
              desc: "In Python interviews, a nested `dict` Trie with `\"#\"` end-marker is half the code of a 26-slot array class and fast to modify for wildcards `.` or lazy word deletion.",
              code: `class Trie:
    def __init__(self):
        self.root = {}

    def insert(self, word: str) -> None:
        cur = self.root
        for ch in word:
            cur = cur.setdefault(ch, {})
        cur["#"] = word                # storing full word at leaf simplifies Word Search II!

    def search(self, word: str) -> bool:
        cur = self.root
        for ch in word:
            if ch not in cur: return False
            cur = cur[ch]
        return "#" in cur

    def starts_with(self, prefix: str) -> bool:
        cur = self.root
        for ch in prefix:
            if ch not in cur: return False
            cur = cur[ch]
        return True
# Word Search II speedup: once child dict becomes empty after finding word, pop(ch) to prune dead branches!`,
            },
            {
              title: "O(1) LRU Cache (Doubly Linked List + Dict — Write From Scratch!)",
              lang: "python",
              desc: "Sentinel nodes `head` and `tail` eliminate all `None` pointer edge cases. Use `__slots__` on `Node` to cut per-node RAM in Python OOP interviews.",
              code: `class Node:
    __slots__ = ("k", "v", "prev", "next")
    def __init__(self, k=0, v=0):
        self.k, self.v = k, v
        self.prev = self.next = None

class LRUCache:
    def __init__(self, cap: int):
        self.cap = cap
        self.map: dict[int, Node] = {}
        self.head, self.tail = Node(), Node()   # head <-> oldest ... newest <-> tail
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
            self._unlink(node); self._append_mru(node); return
        if len(self.map) == self.cap:
            lru = self.head.next; self._unlink(lru); del self.map[lru.k]
        node = Node(key, value); self.map[key] = node; self._append_mru(node)`,
            },
            {
              title: "Rippling & Rubrik Classics: Transactional KV Store + Versioned TimeMap",
              lang: "python",
              desc: "Nested `BEGIN` / `COMMIT` / `ROLLBACK` uses a stack of overlay delta dicts plus a `_DELETED` tombstone sentinel (so deleting an inherited key shadows parent layers cleanly!). `TimeMap` uses Python 3.10+ `bisect_right(..., key=...)`.",
              code: `from bisect import bisect_right
from collections import defaultdict

_DELETED = object()

class TransactionalKV:
    def __init__(self):
        self.base: dict = {}
        self.tx: list[dict] = []

    def begin(self) -> None:   self.tx.append({})
    def set(self, k, v) -> None: (self.tx[-1] if self.tx else self.base)[k] = v

    def delete(self, k) -> None:
        if self.tx: self.tx[-1][k] = _DELETED
        else:       self.base.pop(k, None)

    def get(self, k):
        for layer in reversed(self.tx):
            if k in layer: return None if layer[k] is _DELETED else layer[k]
        return self.base.get(k)

    def rollback(self) -> bool:
        if not self.tx: return False
        self.tx.pop(); return True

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
      title: "08 · Backtracking & The 5 Interview DP Forms (AlgoZenith / AtCoder)",
      intro:
        "Don't memorize 100 unrelated DP solutions. Map every interview DP question into **AlgoZenith's 5 DP Forms** (`Form 1` prefix/ending -> `Form 5` Tree/DAG), plus **Value-Flip Knapsack** and **Meet-in-the-Middle**.",
      diagram: {
        id: "dp-knapsack-lis",
        caption: "Backward capacity loop prevents item reuse (0/1); forward loop allows unlimited reuse; bisect_left maintains minimal LIS tails.",
      },
      groups: [
        {
          title: "All 5 AlgoZenith DP Forms + AtCoder EDPC + Meet-in-the-Middle",
          snippets: [
            {
              title: "Form 1 (Prefix), Form 2 (Knapsack + Value-Flip) & Form 3 (Dual Sequence)",
              lang: "python",
              desc: "Know the 3 core linear/grid forms cold: **Form 1** (`dp[i]` best ending/starting at `i`), **Form 2** (0/1 backward vs Unbounded forward, or `dp[val] = min_wt` when `W=10^9`), and **Form 3** (comparing two strings `s1[:i], s2[:j]` with 1D rolling row).",
              code: `import math
from bisect import bisect_left

# Form 1: Word Break (does prefix s[:i] segment cleanly into dictionary?)
def word_break(s: str, word_dict: list[str]) -> bool:
    words = set(word_dict)
    dp = [True] + [False] * len(s)
    for i in range(1, len(s) + 1):
        dp[i] = any(dp[j] and s[j:i] in words for j in range(i))
    return dp[-1]

# Form 2: Standard 0/1 Knapsack + Value-Flip Knapsack (AtCoder EDPC-E when W = 10^9)
def knapsack_01(weights: list[int], values: list[int], cap: int) -> int:
    dp = [0] * (cap + 1)
    for w, val in zip(weights, values):
        for c in range(cap, w - 1, -1):     # backward = use each item <= 1 time!
            dp[c] = max(dp[c], dp[c - w] + val)
    return dp[cap]

def knapsack_huge_capacity(weights: list[int], values: list[int], cap: int) -> int:
    max_v = sum(values)
    dp = [math.inf] * (max_v + 1); dp[0] = 0
    for w, val in zip(weights, values):
        for v in range(max_v, val - 1, -1):  # backward = each item <= 1 time!
            dp[v] = min(dp[v], dp[v - val] + w)
    return max(v for v, min_w in enumerate(dp) if min_w <= cap)

# Form 3: Edit Distance (space-compressed O(N) row) & O(N log N) LIS
def min_distance(a: str, b: str) -> int:
    dp = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        prev, dp[0] = dp[0], i
        for j, cb in enumerate(b, 1):
            cur = dp[j]
            dp[j] = prev if ca == cb else 1 + min(prev, dp[j], dp[j - 1])
            prev = cur
    return dp[-1]

def length_of_lis(nums: list[int]) -> int:
    tails = []
    for x in nums:
        i = bisect_left(tails, x)       # bisect_right for non-decreasing <=
        if i == len(tails): tails.append(x)
        else:               tails[i] = x
    return len(tails)`,
            },
            {
              title: "Form 4 (Interval DP: Burst Balloons) & Form 5 (Tree DP + Backtracking)",
              lang: "python",
              desc: "**Form 4 Rule**: Always loop `length` from small to large! In *Burst Balloons*, let `k` be the **LAST** balloon popped in `[l..r]` so left & right sides stay independent. In **Form 5 (Tree DP)**, return `(skip, take)` tuples.",
              code: `def max_coins_burst_balloons(nums: list[int]) -> int:
    a = [1] + nums + [1]
    n = len(a)
    dp = [[0] * n for _ in range(n)]   # dp[l][r] = max coins popping strictly inside (l, r)
    for span in range(2, n):
        for l in range(0, n - span):
            r = l + span
            for k in range(l + 1, r):  # k popped LAST inside (l, r) -> neighbors are l & r!
                dp[l][r] = max(dp[l][r], a[l] * a[k] * a[r] + dp[l][k] + dp[k][r])
    return dp[0][n - 1]

def tree_max_independent_set(root) -> int:
    def dfs(node) -> tuple[int, int]:   # (best_skip_node, best_take_node)
        if not node: return (0, 0)
        l_no, l_yes = dfs(node.left)
        r_no, r_yes = dfs(node.right)
        return (max(l_no, l_yes) + max(r_no, r_yes), node.val + l_no + r_no)
    return max(dfs(root))

def subsets_unique(nums: list[int]) -> list[list[int]]:
    nums.sort(); res, path = [], []
    def dfs(start: int) -> None:
        res.append(path.copy())
        for i in range(start, len(nums)):
            if i > start and nums[i] == nums[i - 1]: continue
            path.append(nums[i]); dfs(i + 1); path.pop()
    dfs(0); return res`,
            },
            {
              title: "Meet-in-the-Middle (When N <= 40 Breaks Normal DP!)",
              lang: "python",
              desc: "Classic Google / ByteDance Hard: `2^40` is impossible (`10^12`), **but splitting into two halves of `20` produces two sorted lists of size `2^20` (`~10^6`)** you can pair with `bisect_left`!",
              code: `from bisect import bisect_left

def closest_subset_sum(nums: list[int], goal: int) -> int:
    def gen_sums(arr: list[int]) -> list[int]:
        sums = [0]
        for x in arr:
            sums += [s + x for s in sums]
        return sums

    left = gen_sums(nums[: len(nums) // 2])
    right = sorted(gen_sums(nums[len(nums) // 2 :]))
    best = 10**18
    for s in left:
        need = goal - s
        i = bisect_left(right, need)
        if i < len(right): best = min(best, abs(s + right[i] - goal))
        if i > 0:          best = min(best, abs(s + right[i - 1] - goal))
    return best`,
            },
          ],
        },
      ],
    },
    {
      id: "hard-arena",
      title: "09 · Hard Interview Arsenal: Bits, BIT/SegTree, KMP & Rolling Hash",
      intro:
        "Save time in hard **Google, ByteDance & Rubrik** rounds: crisp bit tricks, 18-line **Fenwick BIT**, iterative **Segment Tree**, **`O(N)` KMP prefix matching**, and **Double Rolling Hash** (zero ICPC bloat).",
      diagram: {
        id: "bit-segtree",
        caption: "Use 18-line Fenwick BIT for invertible prefix/inversion counts; use Iterative 2*N Segment Tree for Range Min/Max.",
      },
      groups: [
        {
          title: "Practical Bits, Dynamic Ranges & String Matching",
          snippets: [
            {
              title: "Fenwick BIT (Count Inversions / Mutable Prefix) & Iterative SegTree",
              lang: "python",
              desc: "Use Fenwick BIT for **Count of Smaller Numbers After Self** (`LC 315` + Coordinate Compression!) or dynamic prefix sums; use Iterative SegTree for Range Min/Max updates.",
              code: `class Fenwick:
    def __init__(self, n: int):
        self.n, self.bit = n, [0] * (n + 1)

    def add(self, i: int, delta: int) -> None:   # 0-indexed caller
        i += 1
        while i <= self.n:
            self.bit[i] += delta; i += i & -i

    def prefix(self, i: int) -> int:
        i += 1; s = 0
        while i > 0:
            s += self.bit[i]; i -= i & -i
        return s

class SegTree:
    def __init__(self, nums: list[int]):
        self.n = len(nums); self.t = [0] * (2 * self.n)
        for i, v in enumerate(nums): self.t[self.n + i] = v
        for i in range(self.n - 1, 0, -1): self.t[i] = max(self.t[2 * i], self.t[2 * i + 1])

    def update(self, idx: int, val: int) -> None:
        pos = idx + self.n; self.t[pos] = val
        while pos > 1:
            pos //= 2; self.t[pos] = max(self.t[2 * pos], self.t[2 * pos + 1])

    def query(self, l: int, r: int) -> int:      # inclusive [l, r]
        res = -10**18; l += self.n; r += self.n + 1
        while l < r:
            if l & 1: res = max(res, self.t[l]); l += 1
            if r & 1: r -= 1; res = max(res, self.t[r])
            l //= 2; r //= 2
        return res`,
            },
            {
              title: "KMP Prefix Function (`pi[]`) & Double Rolling Hash (CP-Algorithms)",
              lang: "python",
              desc: "KMP finds exact longest proper prefix-suffix lengths `pi[i]` in `O(N)` (powers pattern search & *Shortest Palindrome*). Double rolling hash compares any substring `[l, r)` in `O(1)` cleanly (e.g. *Longest Duplicate Substring*).",
              code: `def kmp_prefix_function(s: str) -> list[int]:
    pi = [0] * len(s)
    for i in range(1, len(s)):
        j = pi[i - 1]
        while j > 0 and s[i] != s[j]: j = pi[j - 1]
        if s[i] == s[j]: j += 1
        pi[i] = j
    return pi
# Find all pattern occurrences: run kmp_prefix_function(pat + "#" + text) -> indices where pi[i] == len(pat)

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
              title: "High-Yield Interview Bit Manipulation Tricks (XOR, Brian Kernighan & Masks)",
              lang: "python",
              desc: "Interview bit questions boil down to 5 tiny identities—remember Python ints have **unlimited precision**, so mask negative 32-bit two's complement outputs with `& 0xFFFFFFFF` when emulating 32-bit C++/Java ints.",
              code: `# 1. Lowest set bit & drop lowest set bit (Brian Kernighan):
low_bit = x & -x                       # isolates rightmost 1-bit (e.g. 12 (1100) -> 4 (0100))
cleared = x & (x - 1)                  # drops rightmost 1-bit; x > 0 and (x & (x-1)) == 0 checks power of 2!

# 2. Fast C-speed popcount in Python 3.10+:
ones = x.bit_count()

# 3. Single Number III (two unique numbers when all others appear twice):
xor_all = 0
for v in nums: xor_all ^= v
diff_bit = xor_all & -xor_all          # bit where the two uniques differ!
a = b = 0
for v in nums:
    if v & diff_bit: a ^= v
    else:            b ^= v            # (a, b) are the two unique numbers!

# 4. Iterate submasks of a bitmask in O(3^N) total (for N <= 15 partition DP):
sub = mask
while sub:
    # combine dp[sub] + dp[mask ^ sub]
    sub = (sub - 1) & mask`,
            },
          ],
        },
      ],
    },
  ],
};
