import type { CheatSheet } from "@/lib/cheatsheets/types";

export const atcoderSheet: CheatSheet = {
  slug: "atcoder",
  title: "AtCoder & Natural DSA Practice Playbook",
  subtitle:
    "Why AtCoder (ABC C–E & Educational DP) beats Codeforces for interview prep, direct clickable links to every core task and companion site, fast PyPy3 setup, and a light weekly routine so DSA becomes second nature.",
  guideFile: "atcoder-guide.md",
  sections: [
    {
      id: "why-atcoder",
      title: "01 · Why AtCoder Beats Codeforces for DSA Rounds",
      intro:
        "If your only goal is cracking **Google, Meta, Rubrik, Rippling, ByteDance, and top startups** (not chasing ICPC / Grandmaster CP rating), [AtCoder](https://atcoder.jp/) builds pure algorithmic muscle without math-puzzle noise. Pair it directly with [Python DSA Weapons & Arena](/cheatsheets/python-dsa).",
      quick: [
        ["AtCoder Beginner Contests Archive", "[Open ABC Archive (C & D sweet spot)](https://atcoder.jp/contests/archive?ratedType=1)"],
        ["Kenkoooo Problems Table", "[Browse Difficulty-Colored Table](https://kenkoooo.com/atcoder/#/table/)"],
        ["Kenkoooo Filtered Problem List", "[Filter by Difficulty 400–1400](https://kenkoooo.com/atcoder/#/list/)"],
        ["Kenkoooo Virtual Contests", "[Join or Create 90-Min Sprints](https://kenkoooo.com/atcoder/#/contest/recent)"],
        ["Educational DP Contest (EDPC)", "[Solve EDPC Tasks A–Z](https://atcoder.jp/contests/dp/tasks)"],
        ["AtCoder Typical 90", "[Solve Typical 90 (Focus 3★ & 4★)](https://atcoder.jp/contests/typical90/tasks)"],
        ["AtCoder Custom Test Sandbox", "[Test PyPy 3.10 Code Online](https://atcoder.jp/contests/practice/custom_test)"],
      ],
      groups: [
        {
          title: "Signal vs Noise Comparison",
          snippets: [
            {
              title: "Why AtCoder transfers directly to Google / Meta / Rubrik interviews",
              lang: "plaintext",
              desc: "Know what to embrace on [AtCoder](https://atcoder.jp/) and what to intentionally skip so you never feel bogged down.",
              code: `Codeforces Div.2 A/B/C trap:
  - Heavy ad-hoc parity tricks, XOR constructive brainteasers, & hack-trap corner cases.
  - Rarely mirrors real 45-min Google / Meta / Rippling DSA interview prompts.

AtCoder ABC (C, D, E) advantage:
  - Crisp, ambiguity-free problem statements (short to read, zero fluff).
  - Tests clean interview fundamentals: prefix sums, binary search on answer,
    sliding window, BFS/DFS, Dijkstra, Union-Find, intervals, and classic DP.
  - Educational DP (EDPC) teaches state transitions systematically from A -> Z.

Golden Rule to Stay Light:
  Stop at ABC E! Skip ABC F/G/H and skip ARC unless solving E comfortably.`,
              note: "Pair [AtCoder](https://atcoder.jp/) (pure algorithmic problem-solving + stamina) with your [DSA Dashboard](/) (tree pointers, linked lists, OOP DS design like LRU / KV Store).",
            },
          ],
          tables: [
            {
              title: "AtCoder ABC Task -> Interview Level Calibration",
              columns: ["AtCoder Level", "Kenkoooo Difficulty", "Interview Equivalent & Focus"],
              rows: [
                ["**ABC A & B** ([Warmup](https://kenkoooo.com/atcoder/#/table/))", "`10 – 400`", "**Warmup / Fluency**: 5–10 min clean syntax, fast parsing, off-by-one hygiene. Skip once comfortable."],
                ["**ABC C** ([Archive](https://atcoder.jp/contests/archive?ratedType=1))", "`200 – 650`", "**OAs & Startup / Meta Screeners**: Hash maps, sorting, two pointers, basic greedy, simple BFS/DFS."],
                ["**ABC D** *(Sweet Spot)*", "`600 – 1150`", "**Core SDE-1 / SDE-2 Loops (Google, Meta, Startups)**: Binary search on answer, 1D/2D DP, DSU, Dijkstra, prefix sums, monotonic logic."],
                ["**ABC E** *(Stretch)*", "`1000 – 1600`", "**Google / ByteDance / Rubrik Hard Rounds**: State-space Dijkstra, Tree DP, Bitmask DP, Interval sweep, Fenwick/BIT."],
                ["**ABC F / G / H & ARC**", "`1600+`", "**Skip for Interview Prep**: Heavy CP theory (FFT, HLD, Flow, Modulo Combinatorics). Zero interview ROI."],
              ],
            },
          ],
        },
      ],
    },
    {
      id: "atcoder-edpc-roadmap",
      title: "02 · Educational DP Contest (EDPC) — Direct Links Checklist",
      intro:
        "DP feels heavy when you memorize 50 unrelated LeetCode tricks. Solving [Educational DP Contest](https://atcoder.jp/contests/dp/tasks) **A through I + K, N, P** builds permanent state-transition intuition in ~2 weeks.",
      groups: [
        {
          title: "Curated EDPC Problem Map (Click Directly to Solve)",
          snippets: [
            {
              title: "How to train on Kenkoooo without overwhelm",
              lang: "plaintext",
              desc: "Use the [Kenkoooo Table](https://kenkoooo.com/atcoder/#/table/) and [Kenkoooo List](https://kenkoooo.com/atcoder/#/list/) color ladder instead of scrolling random contest archives.",
              code: `Step 1 (Setup):
  Register on atcoder.jp -> enter your handle in kenkoooo.com/atcoder -> open "Table" -> ABC.

Step 2 (Color-Ladder Progression — never jump straight to Cyan/Blue!):
  Week 1-2 (Brown, 400-800):   Solve 2-3 ABC C/D problems/session -> build effortless O(N)/O(N log N) habit.
  Week 3-5 (Green, 800-1200):  Solve ABC D/E + EDPC A..I -> target <30 min per Green problem.
  Week 6+  (Cyan, 1200-1500):  Selective ABC D/E + Virtual Contests (pick C, D, E in 90-min sprint).

Step 3 (AtCoder Typical 90 Bonus):
  In Educational 90, filter for **3★ and 4★** tasks — they are hand-picked classical interview problems.`,
              note: "Always start DP practice with [A — Frog 1](https://atcoder.jp/contests/dp/tasks/dp_a) through [I — Coins](https://atcoder.jp/contests/dp/tasks/dp_i), plus [Typical 90 Tasks](https://atcoder.jp/contests/typical90/tasks).",
            },
          ],
          tables: [
            {
              title: "Must-Solve AtCoder Educational DP (EDPC) Links & Interview Cousins",
              columns: ["EDPC Problem (Direct Link)", "Pattern Unlocked", "Direct LeetCode Interview Cousin"],
              rows: [
                ["[A — Frog 1](https://atcoder.jp/contests/dp/tasks/dp_a) & [B — Frog 2](https://atcoder.jp/contests/dp/tasks/dp_b)", "Linear 1D DP (`min` cost transitions)", "[House Robber](https://leetcode.com/problems/house-robber/) / [Climbing Stairs](https://leetcode.com/problems/climbing-stairs/)"],
                ["[C — Vacation](https://atcoder.jp/contests/dp/tasks/dp_c)", "2D State-Machine DP (`dp[day][last_choice]`)", "[Best Time to Buy & Sell Stock with Cooldown](https://leetcode.com/problems/best-time-to-buy-and-sell-stock-with-cooldown/)"],
                ["[D — Knapsack 1](https://atcoder.jp/contests/dp/tasks/dp_d) & [E — Knapsack 2](https://atcoder.jp/contests/dp/tasks/dp_e)", "0/1 Knapsack **+ Value-Flipping Trick** when `W = 10^9`", "[Partition Equal Subset Sum](https://leetcode.com/problems/partition-equal-subset-sum/) / [Target Sum](https://leetcode.com/problems/target-sum/)"],
                ["[F — LCS](https://atcoder.jp/contests/dp/tasks/dp_f)", "2D DP + **Parent String Reconstruction**", "[Longest Common Subsequence](https://leetcode.com/problems/longest-common-subsequence/) / [Edit Distance](https://leetcode.com/problems/edit-distance/)"],
                ["[G — Longest Path](https://atcoder.jp/contests/dp/tasks/dp_g)", "DP on DAG / Topological Order", "[Longest Increasing Path in a Matrix](https://leetcode.com/problems/longest-increasing-path-in-a-matrix/)"],
                ["[H — Grid 1](https://atcoder.jp/contests/dp/tasks/dp_h)", "2D Grid Path Counting (`mod 10^9+7`)", "[Unique Paths](https://leetcode.com/problems/unique-paths/) & [Unique Paths II](https://leetcode.com/problems/unique-paths-ii/)"],
                ["[I — Coins](https://atcoder.jp/contests/dp/tasks/dp_i)", "Probability DP (`dp[i][heads]`)", "[Knight Probability in Chessboard](https://leetcode.com/problems/knight-probability-in-chessboard/)"],
                ["[K — Stones](https://atcoder.jp/contests/dp/tasks/dp_k) & [L — Deque](https://atcoder.jp/contests/dp/tasks/dp_l)", "Game Theory Minimax DP (`win/lose` & `[l..r]` score diff)", "[Stone Game](https://leetcode.com/problems/stone-game/) / [Predict the Winner](https://leetcode.com/problems/predict-the-winner/)"],
                ["[N — Slimes](https://atcoder.jp/contests/dp/tasks/dp_n)", "Interval DP (`dp[l][r]` merge cost)", "[Minimum Cost to Merge Stones](https://leetcode.com/problems/minimum-cost-to-merge-stones/) / [Burst Balloons](https://leetcode.com/problems/burst-balloons/)"],
                ["[P — Independent Set](https://atcoder.jp/contests/dp/tasks/dp_p)", "Tree DP (`dp[u][0/1]` color node or skip)", "[House Robber III](https://leetcode.com/problems/house-robber-iii/)"],
                ["[Q — Flowers](https://atcoder.jp/contests/dp/tasks/dp_q)", "Weighted LIS + Fenwick/Segment Tree (`Google / ByteDance` Hard)", "[Maximum Balanced Subsequence Sum](https://leetcode.com/problems/maximum-balanced-subsequence-sum/)"],
              ],
            },
          ],
        },
      ],
    },
    {
      id: "pypy-atcoder-io",
      title: "03 · Fast Python / PyPy3 Setup on AtCoder",
      intro:
        "AtCoder reads raw `stdin`/`stdout` (unlike LeetCode function parameters). Test your setup on [Welcome to AtCoder (Practice A)](https://atcoder.jp/contests/practice/tasks/practice_1) or the [Custom Test Sandbox](https://atcoder.jp/contests/practice/custom_test), and **always pick PyPy 3.10** when submitting.",
      groups: [
        {
          title: "Zero-Friction AtCoder Python Harness",
          snippets: [
            {
              title: "Standard PyPy3 AtCoder Template (Fast Token Reader + Recursion Guard)",
              lang: "python",
              desc: "Reading tokens upfront via `sys.stdin.buffer.read().split()` makes I/O instant. Reference Python stdlib docs: [collections](https://docs.python.org/3/library/collections.html), [heapq](https://docs.python.org/3/library/heapq.html), [bisect](https://docs.python.org/3/library/bisect.html).",
              code: `import sys
from collections import defaultdict, deque

# Use PyPy 3.10 on AtCoder! If using recursive DFS/Tree DP, bump recursionlimit
# AND consider iterative stack/BFS if N > 10^5 in PyPy (deep recursion is slow in PyPy JIT).
sys.setrecursionlimit(300_000)

def main() -> None:
    data = sys.stdin.buffer.read().split()
    if not data:
        return
    it = iter(data)
    n = int(next(it))
    m = int(next(it))

    adj = defaultdict(list)
    for _ in range(m):
        u = int(next(it)) - 1        # AtCoder nodes are almost always 1-indexed!
        v = int(next(it)) - 1
        adj[u].append(v)
        adj[v].append(u)

    out = []
    # ... append result lines to out ...
    sys.stdout.write("\\n".join(out) + ("\\n" if out else ""))

if __name__ == "__main__":
    main()`,
              warn: "**1-Indexing & PyPy Recursion**: AtCoder graphs are 1-indexed (`1..N`), so subtract `1` on read. For `N = 2*10^5` trees, iterative DFS / Kahn's BFS runs ~5x faster under PyPy JIT than deep recursion.",
            },
            {
              title: "Testing AtCoder locally in 3 seconds with sample files",
              lang: "plaintext",
              desc: "Keep a scratch `solve.py` + `in.txt` in your editor while solving [ABC Tasks](https://atcoder.jp/contests/archive?ratedType=1).",
              code: `python3 solve.py < in.txt

Or in interactive shell with heredoc:
python3 solve.py << 'EOF'
4 3
1 2
2 3
3 4
EOF`,
            },
          ],
        },
      ],
    },
    {
      id: "companion-websites",
      title: "04 · Best Companion Websites (Direct Practice & Reading Links)",
      intro:
        "Don't collect 20 random tabs. Use **one trusted site per purpose**: visual intuition when stuck, clean topic maps, and fast interview-format reps.",
      groups: [
        {
          title: "Curated Resource & Visualizer Directory",
          tables: [
            {
              title: "Practice, Reading & Visualization Websites",
              columns: ["Website", "Best Used For", "How to Use Without Burnout"],
              rows: [
                ["[AtCoder](https://atcoder.jp/) & [Kenkoooo Table](https://kenkoooo.com/atcoder/#/table/)", "Clean algorithmic problem statements, ABC `C/D/E`, [EDPC](https://atcoder.jp/contests/dp/tasks), [Virtual Contests](https://kenkoooo.com/atcoder/#/contest/recent)", "Filter by difficulty `400–1300`; read the official Editorial immediately after 20–25 min stuck."],
                ["[NeetCode Roadmap](https://neetcode.io/roadmap) & [Practice](https://neetcode.io/practice)", "Pattern-grouped NeetCode 150 tree + crisp intuition explanations", "Best when starting a brand-new pattern (Monotonic Stack, Trie, Intervals) so nothing feels mysterious."],
                ["[CSES Problem Set](https://cses.fi/problemset/)", "Canonical textbook problems (Sorting/Searching, DP, Graphs, Trees)", "Treat CSES as your **reference encyclopedia**—solve 5–8 problems per core section in Python/PyPy."],
                ["[USACO Guide Silver](https://usaco.guide/silver/) & [Gold](https://usaco.guide/gold/)", "Best free structured **reading** chapters on invariants", "Read Silver (Prefix Sums, Two Pointers, Binary Search on Answer, Flood Fill, Graphs) and Gold (DP, DSU, Shortest Paths) when concepts feel hazy."],
                ["[VisuAlgo](https://visualgo.net/en) ([Heap](https://visualgo.net/en/heap), [SSSP](https://visualgo.net/en/sssp), [UFDS](https://visualgo.net/en/ufds), [SegTree](https://visualgo.net/en/segmenttree))", "Live step-by-step interactive **visualizations** of pointers, heaps, graphs & trees", "Watch 5 minutes of VisuAlgo *before* coding—seeing queues/arrays mutate makes structures click effortlessly."],
                ["[LeetCode](https://leetcode.com/problemset/) + [DSA Dashboard](/) + [Python DSA Arsenal](/cheatsheets/python-dsa)", "Function-signature problems (`TreeNode`, Linked Lists, OOP DS design for Meta/Rubrik/Rippling)", "Keep AtCoder for clean algos/DP, and [DSA Dashboard](/) + [LeetCode](https://leetcode.com/problemset/) for Trees, Linked Lists, and DS Design."],
                ["[CP-Algorithms](https://cp-algorithms.com/) & [Python Stdlib Docs](https://docs.python.org/3/library/index.html)", "Deep proofs for Segment Tree, Fenwick BIT, Rolling Hash, Dijkstra", "Open only for targeted deep dives (Google/ByteDance Hard prep)—never read cover-to-cover."],
              ],
            },
          ],
          snippets: [
            {
              title: "What AtCoder does NOT cover (Practice these in App Queue & LeetCode!)",
              lang: "plaintext",
              desc: "Jump directly to [DSA Dashboard](/), [LeetCode](https://leetcode.com/problemset/), and [Python DSA Arsenal](/cheatsheets/python-dsa) for these 4 interview-specific categories.",
              code: `AtCoder omits (must practice on LeetCode / App Queue):
  1. Pointer manipulation: Linked Lists (reverse k-group, LRU doubly linked list, merge k lists).
  2. Binary Tree objects (TreeNode): LCA, vertical order, serialize/deserialize, BST validate/delete.
  3. Stateful OOP Design (Rubrik / Rippling): TimeMap, Transactional KV, Rate Limiter, All-O(1).
  4. String parsing / edge-case implementation (Meta): Basic Calculator II, Valid Number, Simplify Path.`,
            },
          ],
        },
      ],
    },
    {
      id: "natural-anti-heavy-loop",
      title: "05 · Anti-Heaviness Routine: Make DSA Feel Light & Natural",
      intro:
        "DSA feels heavy for two reasons: **staring stuck too long without hints**, and **forgetting old patterns because you never revisit them**. Use your [Review Queue](/review), [Notes](/notes), and [21 Days Plan](/plan) to keep momentum effortless.",
      groups: [
        {
          title: "The 25-Minute Rule & Weekly Rhythm",
          snippets: [
            {
              title: "The 25-Minute No-Burnout Problem Protocol",
              lang: "plaintext",
              desc: "Trade multi-hour frustration for clean, repeatable reps logged in your [DSA Dashboard](/) and [Review Queue](/review).",
              code: `00–05 min: Draw small example by hand (n=3, n=4). State brute force + bottleneck.
05–20 min: Hunt the invariant (monotonic? prefix? graph state? greedy choice? binary search predicate?).
20–25 min: Still stuck? Read ONLY the topic tag or first sentence of the editorial -> try 10 more min.
25+  min:  Read the full editorial/code, understand WHY your brain missed the invariant,
           close the tab completely, re-code it from scratch in Python, and log 1 sentence in Notes.

Why it works:
  - You preserve energy to study consistently for 90 days instead of quitting in Week 2.
  - Reviewing that 1-sentence invariant on Day 3, 7, and 14 locks the pattern into instinct!`,
            },
            {
              title: "Sustainable Weekly Schedule (~60–75 min/day)",
              lang: "plaintext",
              desc: "Balanced weekly rhythm mixing [Kenkoooo](https://kenkoooo.com/atcoder/#/table/), [EDPC](https://atcoder.jp/contests/dp/tasks), [USACO Guide](https://usaco.guide/silver/), [VisuAlgo](https://visualgo.net/en), and your [App Queue](/).",
              code: `Mon:  2 Problems from App Queue (focus on current topic) — 60 min
Tue:  AtCoder ABC C/D via Kenkoooo (diff 500–1000) OR 2 EDPC DP problems — 60 min
Wed:  20 min USACO Guide / VisuAlgo reading + 2 LeetCode/App problems (Trees / OOP DS) — 65 min
Thu:  AtCoder ABC D/E via Kenkoooo (diff 800–1300) — 60 min
Fri:  Spaced Repetition Review queue (clear due cards!) + 1 Rubrik/Rippling DS build — 60 min
Sat:  1 AtCoder Virtual Contest (90 min solving C, D, E only) + editorial review — 100 min
Sun:  OFF or light error-log / Python DSA Arsenal skim (rest consolidates memory!)`,
            },
          ],
          tables: [
            {
              title: "When DSA Feels Heavy -> Immediate Fix",
              columns: ["Symptom", "Root Cause", "Instant Action Link"],
              rows: [
                ["Staring blankly at `D`/`Medium` for 45 min", "Missing prerequisite pattern (e.g., Dijkstra before BFS is automatic)", "Drop 200 rating points on [Kenkoooo](https://kenkoooo.com/atcoder/#/table/) or read [USACO Guide Silver](https://usaco.guide/silver/) first"],
                ["Understand editorial, still can't code next week", "Read passively instead of blank-slate re-coding + spaced repetition", "Log 1-line invariant in [Notes](/notes) and use [Review Queue](/review)"],
                ["Know algorithm, fail with TLE / bugs in Python", "Using `list.pop(0)`, `[[0]*n]*m`, deep recursion in PyPy, or off-by-one binary search", "Drill copy-ready templates on [Python DSA Weapons & Arena](/cheatsheets/python-dsa)"],
                ["Dread opening practice every evening", "Daily goal too big (`4 problems/day` -> burnout)", "Check [Daily Log](/daily) / [21 Days Plan](/plan) and commit to just **1 quality problem or 2 reviews**"],
              ],
            },
          ],
        },
      ],
    },
  ],
};
