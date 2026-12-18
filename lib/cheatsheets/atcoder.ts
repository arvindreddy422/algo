import type { CheatSheet } from "@/lib/cheatsheets/types";

export const atcoderSheet: CheatSheet = {
  slug: "atcoder",
  title: "AtCoder & Natural DSA Practice Playbook",
  subtitle:
    "Why AtCoder (ABC C–E & Educational DP) beats Codeforces for interview prep, exact PyPy3 I/O setup, the best low-friction companion sites for practice and reading, and a light weekly routine so DSA becomes second nature.",
  guideFile: "atcoder-guide.md",
  sections: [
    {
      id: "why-atcoder",
      title: "01 · Why AtCoder Beats Codeforces for DSA Rounds",
      intro:
        "If your only goal is cracking **Google, Meta, Rubrik, Rippling, ByteDance, and top startups** (not chasing ICPC / Grandmaster CP rating), AtCoder builds pure algorithmic muscle without math-puzzle noise.",
      quick: [
        ["AtCoder Beginner Contests", "https://atcoder.jp/contests/archive?ratedType=1  (Start at ABC C & D!)"],
        ["AtCoder Problems Tracker", "https://kenkoooo.com/atcoder  (Filter by difficulty 400–1400 + Virtual Contests)"],
        ["Educational DP Contest", "https://atcoder.jp/contests/dp  (Solve A–I, K, N, P — covers ~90% of interview DP)"],
        ["Submission Engine on AtCoder", "Choose PyPy 3.10 (NOT CPython) for 5–10x faster loops & graph BFS"],
      ],
      groups: [
        {
          title: "Signal vs Noise Comparison",
          snippets: [
            {
              title: "Why AtCoder transfers directly to Google / Meta / Rubrik interviews",
              lang: "plaintext",
              desc: "Know what to embrace and what to intentionally skip so you never feel bogged down.",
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
              note: "Pair **AtCoder** (pure algorithmic problem-solving + stamina) with **LeetCode / App Queue** (tree pointers, linked lists, OOP DS design like LRU / KV Store).",
            },
          ],
          tables: [
            {
              title: "AtCoder ABC Task -> Interview Level Calibration",
              columns: ["AtCoder Level", "Kenkoooo Difficulty", "Interview Equivalent & Focus"],
              rows: [
                ["**ABC A & B**", "`10 – 400`", "**Warmup / Fluency**: 5–10 min clean syntax, fast parsing, off-by-one hygiene. Skip once comfortable."],
                ["**ABC C**", "`200 – 650`", "**OAs & Startup / Meta Screeners**: Hash maps, sorting, two pointers, basic greedy, simple BFS/DFS."],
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
      title: "02 · Educational DP Contest (EDPC) & Classical Track",
      intro:
        "DP feels heavy when you memorize 50 unrelated LeetCode tricks. Solving **AtCoder Educational DP (`atcoder.jp/contests/dp`) A through I + K, N, P** builds permanent state-transition intuition in ~2 weeks.",
      groups: [
        {
          title: "Curated EDPC Problem Map",
          snippets: [
            {
              title: "How to train on Kenkoooo (`kenkoooo.com/atcoder`) without overwhelm",
              lang: "plaintext",
              desc: "Use Kenkoooo's Table + Difficulty Colors instead of scrolling random contest archives.",
              code: `Step 1 (Setup):
  Create an AtCoder handle -> enter it in kenkoooo.com/atcoder -> click "Table" -> ABC.

Step 2 (Color-Ladder Progression — never jump straight to Cyan/Blue!):
  Week 1-2 (Brown, 400-800):  Solve 2-3 ABC C/D problems/session -> build effortless O(N)/O(N log N) habit.
  Week 3-5 (Green, 800-1200): Solve ABC D/E + EDPC A..I -> target <30 min per Green problem.
  Week 6+  (Cyan, 1200-1500): Selective ABC D/E + Virtual Contests (pick C, D, E in 90-min sprint).

Step 3 (AtCoder Library / Typical 90 Bonus):
  AtCoder "Typical 90 (Educational 90)" problems tagged **3★ and 4★** are hand-picked interview gems!`,
            },
          ],
          tables: [
            {
              title: "Must-Solve AtCoder Educational DP (EDPC) Checklist",
              columns: ["Problem", "Pattern Unlocked", "Direct Interview Cousin"],
              rows: [
                ["**A & B — Frog 1 / Frog 2**", "Linear 1D DP (`min` cost transitions)", "Climbing Stairs / House Robber / Jump Game"],
                ["**C — Vacation**", "2D State-Machine DP (`dp[day][last_choice]`)", "Paint House / Buy & Sell Stock with Cooldown"],
                ["**D & E — Knapsack 1 & 2**", "0/1 Knapsack **+ Value-Flipping Trick** when `W = 10^9`!", "Partition Equal Subset Sum / Target Sum"],
                ["**F — LCS**", "2D DP + **Parent Reconstruction** (not just length!)", "Longest Common Subsequence / Edit Distance"],
                ["**G — Longest Path**", "DP on DAG / Topological Sort DP", "Longest Increasing Path in Matrix"],
                ["**H — Grid 1**", "2D Grid Path Counting (`mod 10^9+7`)", "Unique Paths I & II"],
                ["**I — Coins**", "Probability DP (`dp[i][heads]`)", "Knight Probability in Chessboard / Dice Roll"],
                ["**K — Stones**", "Game Theory Minimax DP (`win/lose` state)", "Stone Game /Nim Variants"],
                ["**N — Slimes**", "Interval DP (`dp[l][r]` merge cost)", "Minimum Cost to Merge Stones / Burst Balloons"],
                ["**P — Independent Set**", "Tree DP (`dp[u][0/1]` color root or not)", "House Robber III (Tree DP)"],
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
        "AtCoder reads raw `stdin`/`stdout` (unlike LeetCode function parameters). Keep ONE tiny I/O harness ready, and **always select PyPy 3.10** when submitting loops, DP, or BFS.",
      groups: [
        {
          title: "Zero-Friction AtCoder Python Harness",
          snippets: [
            {
              title: "Standard PyPy3 AtCoder Template (Fast Token Reader + Recursion Guard)",
              lang: "python",
              desc: "Reading all tokens upfront via `sys.stdin.buffer.read().split()` makes I/O instant (`~20ms` for `10^6` integers). Notice **PyPy3 prefers iterative BFS/DFS/DP** over ultra-deep recursion when possible.",
              code: `import sys
from collections import defaultdict, deque

# Use PyPy 3.10 on AtCoder! If using recursive DFS/Tree DP, bump recursionlimit
# AND consider @bootstrap / iterative stack if N > 10^5 in PyPy (deep recursion is slow in PyPy JIT).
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

    # Example output:
    out = []
    # ... append strings to out ...
    sys.stdout.write("\\n".join(out) + ("\\n" if out else ""))

if __name__ == "__main__":
    main()`,
              warn: "**1-Indexing & PyPy Recursion**: AtCoder graphs are 1-indexed (`1..N`), so convert `-1` on read. For `N = 2*10^5` trees, iterative DFS / Kahn's BFS runs ~5x faster under PyPy JIT than deep recursion.",
            },
            {
              title: "Testing AtCoder locally in 3 seconds with sample files",
              lang: "plaintext",
              desc: "Keep a scratch `solve.py` + `in.txt` in your editor while solving ABC C/D/E.",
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
      title: "04 · Best Companion Websites for Natural Practice & Reading",
      intro:
        "Don't collect 20 random tabs. Use **one site per purpose**: visual intuition when stuck, clean topic maps, and fast interview-format reps.",
      groups: [
        {
          title: "Curated Resource Map (Zero Fluff)",
          tables: [
            {
              title: "Practice, Reading & Visualization Websites",
              columns: ["Website", "Best Used For", "How to Use Without Burnout"],
              rows: [
                ["**AtCoder + Kenkoooo** (`atcoder.jp`, `kenkoooo.com/atcoder`)", "Clean algorithmic problem statements, ABC `C/D/E`, EDPC DP, Virtual Contests", "Filter by difficulty `400–1300`; read editorial immediately after 20–25 min stuck."],
                ["**NeetCode** (`neetcode.io`)", "Pattern-grouped NeetCode 150 roadmap + concise intuition videos", "Best when starting a brand-new pattern (e.g., Monotonic Stack, Trie, Intervals) so nothing feels mysterious."],
                ["**CSES Problem Set** (`cses.fi/problemset`)", "Classic canonical textbook problems (Sorting/Searching, DP, Graphs, Trees)", "Treat CSES as your **reference encyclopedia**—solve 5–8 problems per core section in PyPy/Python."],
                ["**USACO Guide** (`usaco.guide`)", "Best free structured **reading** explanations (Bronze → Silver → Gold)", "Read **Silver** (Prefix Sums, Two Pointers, Binary Search, Flood Fill, Graphs) and **Gold DP/DSU/Shortest Paths** when concepts feel hazy."],
                ["**VisuAlgo** (`visualgo.net`)", "Live step-by-step interactive **visualizations** of Heap, AVL/BST, Dijkstra, DSU, Fenwick, DP", "Watch 5 minutes of VisuAlgo *before* memorizing code—seeing pointers/queues move makes structures click permanently."],
                ["**LeetCode + This App's Queue** (`/`, `/cheatsheets/python-dsa`)", "Function-signature problems (`TreeNode`, Linked Lists, OOP Design for Meta/Rubrik/Rippling) + Spaced Repetition", "Keep AtCoder for clean algos/DP, and this app + LeetCode for Trees, Linked Lists, and company-tagged DS design."],
                ["**CP-Algorithms** (`cp-algorithms.com`)", "Rigorous mathematical proofs & Segment Tree / Fenwick / Rolling Hash details", "Only open for specific deep dives (Google/ByteDance Hard prep)—never read cover-to-cover."],
              ],
            },
          ],
          snippets: [
            {
              title: "What AtCoder does NOT cover (Pair with This App's Queue!)",
              lang: "plaintext",
              desc: "Cover these 4 interview-specific areas explicitly in Python because CP sites use arrays instead of pointer objects.",
              code: `AtCoder omits (must practice on LeetCode / App Queue):
  1. Pointer manipulation: Linked Lists (reverse k-group, LRU doubly linked list, merge k lists).
  2. Binary Tree objects (TreeNode): LCA, vertical order, Morris/serialize, BST validate/delete.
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
        "DSA feels heavy for two reasons: **staring stuck too long without hints**, and **forgetting old patterns because you never revisit them**. Fix the loop and confidence becomes automatic.",
      groups: [
        {
          title: "The 25-Minute Rule & Weekly Rhythm",
          snippets: [
            {
              title: "The 25-Minute No-Burnout Problem Protocol",
              lang: "plaintext",
              desc: "Struggling for 2 hours doesn't make you smarter—it drains willpower. Trade brute-force misery for high-frequency clean reps.",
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
              desc: "Balanced mix of intuition reading, AtCoder ABC/EDPC reps, company DS design, and spaced review.",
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
              title: "When DSA Feels Heavy -> Immediate Diagnosis",
              columns: ["Symptom", "Root Cause", "Instant Fix"],
              rows: [
                ["Staring blankly at `D`/`Medium` for 45 min", "Missing prerequisite pattern (e.g., trying Dijkstra problems before BFS is automatic)", "Drop difficulty by 200 rating points on Kenkoooo or read the USACO Guide Silver chapter first"],
                ["Understand editorial, still can't code it next week", "Read solution passively instead of re-coding blank-slate + spaced repetition", "Close editorial, re-type from memory, log 1-line invariant in Notes, mark `Review`"],
                ["Know algorithm, fail with TLE / bugs in Python", "Using `list.pop(0)`, `[[0]*n]*m`, deep recursion in PyPy, or off-by-one binary search", "Drill templates from **Python DSA Weapons & Arena** until automatic"],
                ["Dread opening practice every evening", "Scope too large (`4 problems/day` goal -> burnout)", "Cut daily minimum to **1 quality problem or 2 reviews**—momentum beats intensity every time"],
              ],
            },
          ],
        },
      ],
    },
  ],
};
