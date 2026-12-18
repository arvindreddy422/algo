import type { BookPage } from "./types";

const pg = "https://www.postgresql.org/docs/current";

export const planPages: BookPage[] = [
  {
    n: 10,
    slug: "query-lifecycle",
    part: "plans",
    title: "From SQL text to an executed row",
    kicker: "Parser, rewriter, cost-based planner, and the Volcano pull loop that actually fetches tuples.",
    level: "core",
    sources: [
      { label: "PostgreSQL planner and optimizer", href: `${pg}/planner-optimizer.html` },
      { label: "CMU 15-445 query execution & planning", href: "https://15445.courses.cs.cmu.edu/fall2024/schedule.html" },
    ],
    blocks: [
      {
        type: "p",
        text: "A SQL query is declarative: you say *what* rows you want, not *how* to read them. Every engine walks four stages between the wire protocol and the bytes in `shared_buffers`.",
      },
      {
        type: "ul",
        items: [
          "**Parser & Analyzer**: turns SQL text into a parse tree, resolves table/column names against `pg_class` and `pg_attribute`, and type-checks operators.",
          "**Rewriter**: expands views and rules before planning.",
          "**Planner / Optimizer**: enumerates legal physical plans (scan types, join orders, join algorithms), estimates selectivity from `pg_statistic` (**Most Common Values** + equi-depth **histograms** + `correlation`), and picks the lowest-cost tree.",
          "**Executor**: runs the chosen tree using the **Volcano (iterator) model**, where each node implements `next() -> tuple` pulling one row at a time from its child.",
        ],
      },
      {
        type: "h",
        text: "Why the Volcano iterator model explains LIMIT vs Sort",
      },
      {
        type: "py",
        caption: "Volcano pull execution in Python: Filter and Limit stream row-by-row in O(1) memory, while Sort is a pipeline breaker that must buffer every input row before yielding the first.",
        code: `def seq_scan(rows):
    for row in rows:
        yield row

def filter_node(child, pred):
    for row in child:
        if pred(row):
            yield row

def sort_node(child, key_fn):
    # Pipeline breaker: drains child completely before yielding 1st row
    buf = list(child)
    buf.sort(key=key_fn)
    yield from buf

def limit_node(child, n):
    for i, row in enumerate(child):
        if i >= n:
            break
        yield row`,
      },
      {
        type: "h",
        text: "CTEs (MATERIALIZED vs inlined) and LATERAL",
      },
      {
        type: "sql",
        caption: "Since PostgreSQL 12, non-recursive CTEs referenced once are inlined so outer WHERE filters push down. Force MATERIALIZED only when an expensive sub-result is reused multiple times.",
        code: `-- Inlined by default: user_id = 42 pushes into the CTE's index scan
WITH recent AS (
  SELECT id, user_id, created_at FROM orders WHERE created_at >= now() - interval '7 days'
)
SELECT * FROM recent WHERE user_id = 42;

-- Top-N per group via LATERAL: runs one indexed lookup per customer
SELECT c.id, latest.id AS order_id, latest.created_at
FROM customers c
CROSS JOIN LATERAL (
  SELECT id, created_at
  FROM orders o
  WHERE o.customer_id = c.id
  ORDER BY o.created_at DESC
  LIMIT 3
) latest;`,
      },
      {
        type: "callout",
        tone: "say",
        title: "Volcano vs Vectorized engines",
        text: "OLTP engines like PostgreSQL pull one tuple per `next()` call, which is flexible for point lookups and `LIMIT`. Analytical column stores (ClickHouse, DuckDB) pass batches of 1,024+ column values per call to keep CPU caches and SIMD pipelines full.",
      },
    ],
  },
  {
    n: 11,
    slug: "explain",
    part: "plans",
    title: "EXPLAIN (ANALYZE, BUFFERS)",
    kicker: "The plan is the program. The estimate is a guess. The actual line is the measurement.",
    level: "core",
    sources: [
      { label: "PostgreSQL EXPLAIN", href: `${pg}/sql-explain.html` },
      { label: "Use The Index, Luke — getting a PostgreSQL plan", href: "https://use-the-index-luke.com/sql/explain-plan/postgresql/getting-an-execution-plan" },
    ],
    blocks: [
      {
        type: "p",
        text: "EXPLAIN prints the plan the planner chose and does not run the statement. EXPLAIN ANALYZE runs it, so an UPDATE under ANALYZE writes rows. Wrap it in a transaction you roll back when the statement changes data. BUFFERS adds the page counts. That is the form to ask for.",
      },
      {
        type: "plan",
        caption: "A teaching plan in the shape PostgreSQL prints. Costs are arbitrary units, not milliseconds. This one is healthy: the guess and the actual rows are in the same neighborhood, and every page was a hit.",
        code: `Index Scan using orders_user_status_created_idx on orders
  (cost=0.43..18.50 rows=40 width=24)
  (actual time=0.04..0.11 rows=38 loops=1)
  Index Cond: ((user_id = 42) AND (status = 'paid'))
  Buffers: shared hit=6
Planning Time: 0.3 ms
Execution Time: 0.2 ms`,
      },
      {
        type: "ul",
        items: [
          "cost=startup..total. Startup is the work before the first row. Total is the work to produce every row the node was asked for. The unit is page-cost, with a sequential page defined as 1.",
          "rows= is the planner’s guess on the first line and the measured count on the actual line. A guess that is off by about 10× can still be a fine plan. A guess off by 1,000× means the statistics, the correlation, or a hidden function are lying.",
          "loops= multiplies the node. An inner index scan with loops=40000 ran forty thousand times. actual time is per loop.",
          "shared hit is the buffer pool. shared read is a page the pool had to fetch. A fast development database that is fully cached will hide a plan that melts on a cold production cache. Read the buffer line, not only the milliseconds.",
          "PostgreSQL 18 and later can print Index Searches when a B-tree scan, including a skip scan, descends the tree more than once.",
        ],
      },
      {
        type: "callout",
        tone: "trap",
        title: "Prepared statements",
        text: "A plan for a prepared statement can be generic and ignore the specific parameter. EXPLAIN the statement the application runs, with a representative value. A custom plan for user_id = 42 and a generic plan that expects the average user are different programs.",
      },
    ],
  },
  {
    n: 12,
    slug: "scans",
    part: "plans",
    title: "Scan nodes",
    kicker: "Four names cover almost every slow plan you will be shown.",
    level: "core",
    sources: [
      { label: "PostgreSQL planner method configuration", href: `${pg}/runtime-config-query.html` },
      { label: "PostgreSQL combining indexes with bitmap scans", href: `${pg}/indexes-bitmap-scans.html` },
    ],
    blocks: [
      {
        type: "table",
        headers: ["Node", "What it does", "The line that indicts it"],
        rows: [
          ["Seq Scan", "Reads the heap in order and keeps rows that pass Filter.", "Rows Removed by Filter in the millions, and a large shared read."],
          ["Index Scan", "Descends the B-tree, then fetches each matching heap tuple.", "A wide row or a poorly correlated index: many random heap fetches for a selective-looking predicate."],
          ["Bitmap Index Scan + Bitmap Heap Scan", "Builds a map of matching pages, then reads those heap pages in order. Two indexes can be AND-ed or OR-ed.", "Heap Blocks: lossy. The bitmap ran out of room and remembered pages instead of tuples, so Recheck Cond throws rows away."],
          ["Index Only Scan", "Answers from the leaf when the visibility map allows it.", "Heap Fetches almost as large as the row count. The map is cold because the table is being updated."],
        ],
      },
      {
        type: "p",
        text: "A bitmap scan is the planner’s way to turn random heap I/O into ordered I/O, and to combine indexes. It is a good sign on a medium-selectivity predicate. It is a bad sign when the bitmap is lossy and the recheck throws away most of the page.",
      },
      {
        type: "callout",
        tone: "rule",
        title: "Read from the inside out",
        text: "The indented child runs to feed the parent. A Limit on top of an Index Scan can stop early. A Limit on top of a Sort cannot: the sort has to see every input row before it knows the first one.",
      },
    ],
  },
  {
    n: 13,
    slug: "joins",
    part: "plans",
    title: "Joins, sorts, and hashes",
    kicker: "The join algorithm is a consequence of the indexes and of work_mem.",
    level: "core",
    sources: [
      { label: "CMU 15-445 join lectures", href: "https://15445.courses.cs.cmu.edu/fall2024/schedule.html" },
      { label: "PostgreSQL explicit joins", href: `${pg}/explicit-joins.html` },
    ],
    blocks: [
      {
        type: "table",
        headers: ["Algorithm", "When it wins", "When it hurts"],
        rows: [
          ["Nested Loop", "The outer side is small and the inner side is an index lookup.", "The outer side is large. loops= on the inner scan is the damage."],
          ["Hash Join", "No useful order, and the smaller side fits in a hash table.", "The hash spills work_mem to disk. Batches climb and the temp files show up."],
          ["Merge Join", "Both sides are already ordered on the join key, often by an index.", "A Sort is inserted on a large side just to feed the merge."],
        ],
      },
      {
        type: "p",
        text: "Sort and HashAggregate follow the same rule as the hash join. The operation gets `work_mem`. That budget is per node, per backend, not a global cap. A query with four hashes, running on fifty connections, can ask for four times fifty times `work_mem`.",
      },
      {
        type: "h",
        text: "What happens when work_mem runs out: Grace Hash Join & External Sort",
      },
      {
        type: "ul",
        items: [
          "**Grace Hash Join**: if the build table exceeds `work_mem`, PostgreSQL partitions both inputs by hash into `Batches: N` temporary files on disk, then hash-joins one batch pair at a time. Look for `Batches: 4  Memory Usage: ...` in `EXPLAIN ANALYZE`.",
          "**Sort methods**: `quicksort Memory` fits in `work_mem`; `top-N heapsort` keeps only the `LIMIT k` smallest/largest rows in `O(k)` RAM; `external merge Disk` spills sorted runs to temp files and multi-way merges them.",
        ],
      },
      {
        type: "plan",
        caption: "Real production clues: Sort Method tells you whether RAM sufficed, and OFFSET vs keyset shows why deep pagination dies.",
        code: `-- Bad: OFFSET 100000 still scans and discards 100,000 rows
Limit  (actual time=48.2..48.3 rows=50 loops=1)
  -> Index Scan using orders_created_id_idx on orders
       (actual time=0.04..44.1 rows=100050 loops=1)

-- Good: keyset seek jumps directly to the cursor in O(log N + 50)
Limit  (actual time=0.05..0.09 rows=50 loops=1)
  -> Index Scan using orders_created_id_idx on orders
       Index Cond: (ROW(created_at, id) < ('2026-12-01'::timestamptz, 991042))`,
      },
      {
        type: "sql",
        caption: "The N+1 of a single statement: one query per order, expressed as a nested loop the ORM did not mean to write. Fetch the lines in one query, with an index on order_lines (order_id).",
        code: `SELECT o.id, l.sku, l.qty
FROM orders o
JOIN order_lines l ON l.order_id = o.id
WHERE o.user_id = $1
  AND o.created_at >= now() - interval '30 days';`,
      },
      {
        type: "callout",
        tone: "say",
        title: "SDE-2 sentence",
        text: "Nested loop with an index when I have a small outer side. Hash join when I do not have order and the build side fits. Merge join when both inputs are already sorted. A sort under a limit is a sign I wanted an index that already matches ORDER BY.",
      },
    ],
  },
  {
    n: 14,
    slug: "orm-under-load",
    part: "plans",
    title: "The ORM query under load",
    kicker: "The statement that was fine at ten thousand rows is a sequential read at five million.",
    level: "core",
    sources: [
      { label: "PostgreSQL indexes", href: `${pg}/indexes.html` },
      { label: "Use The Index, Luke", href: "https://use-the-index-luke.com/" },
    ],
    blocks: [
      {
        type: "p",
        text: "The endpoint “recent paid orders for this user” is implemented as a fetch of every order for the user. The application then keeps the paid ones from the last 30 days and renders fifty of them. The table has five million rows. A power user has forty thousand.",
      },
      {
        type: "plan",
        caption: "Teaching plan, before. The filter removes millions of rows. shared read means those pages were not in the pool. This is the outage.",
        code: `Seq Scan on orders
  (cost=0.00..180000 rows=80 width=420)
  (actual time=12.4..940.1 rows=40000 loops=1)
  Filter: (user_id = 42)
  Rows Removed by Filter: 4960000
  Buffers: shared hit=1200 read=64000`,
      },
      {
        type: "p",
        text: "Even after a single-column index on user_id, the index scan heap-fetches forty thousand wide rows, including a jsonb payload the screen never shows, and the application throws most of them away. The index fixed the sequential scan and left the real work in place.",
      },
      {
        type: "sql",
        caption: "Push the predicate, the sort, and the limit into SQL. Cover the columns the screen renders.",
        code: `CREATE INDEX CONCURRENTLY orders_user_status_created_idx
  ON orders (user_id, status, created_at DESC)
  INCLUDE (total_cents);

SELECT id, total_cents, created_at
FROM orders
WHERE user_id = $1
  AND status = 'paid'
  AND created_at >= now() - interval '30 days'
ORDER BY created_at DESC
LIMIT 50;`,
      },
      {
        type: "plan",
        caption: "Teaching plan, after. The index condition matches the WHERE. The limit stops the scan. The buffer count is the number you defend.",
        code: `Limit  (actual time=0.08..0.15 rows=50 loops=1)
  Buffers: shared hit=8
  -> Index Only Scan using orders_user_status_created_idx on orders
       Index Cond: ((user_id = 42) AND (status = 'paid')
                    AND (created_at >= ...))
       Heap Fetches: 0
       Index Searches: 1
       Buffers: shared hit=8`,
      },
      {
        type: "callout",
        tone: "rule",
        title: "What you say in the review",
        text: "I read actual rows against the estimate, rows removed by the filter, loops, and shared hit versus shared read. Then I change the statement so the index order matches the equality, the range, and the ORDER BY, and I stop selecting columns the page does not render.",
      },
    ],
  },
];
