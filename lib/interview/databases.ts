import type { InterviewTrack } from "./types";

export const dbInterview: InterviewTrack = {
  slug: "databases",
  title: "SQL, DBMS & PostgreSQL",
  blurb:
    "Crisp, open-ended interview answers ranked by frequency — SQL & joins, query optimization with EXPLAIN, index internals, MVCC/WAL/Vacuum, locking, and production outage triage.",
  guideHref: "/databases",
  guideLabel: "Open 8-Level DB Study Path",
  levels: [
    {
      id: "sql-joins",
      title: "1. SQL, Joins & NULL Traps",
      subtitle: "Screening · Practical Query Writing",
      focus: "Logical execution order, LEFT JOIN vs WHERE, NOT IN null bug, windows, LATERAL.",
      topics: [
        {
          id: "sql-core",
          title: "Execution Order, Joins & Windows",
          questions: [
            {
              q: "What is the logical execution order of a SQL query, and why can't `WHERE` use a `SELECT` alias?",
              hint: "FROM -> WHERE -> GROUP BY -> HAVING -> SELECT -> WINDOW -> DISTINCT -> ORDER BY -> LIMIT.",
              a: "SQL executes **`FROM/JOIN` -> `WHERE` -> `GROUP BY` -> `HAVING` -> `SELECT` -> `WINDOW` -> `DISTINCT` -> `ORDER BY` -> `LIMIT`**. Because `WHERE` runs before `SELECT`, column aliases defined in `SELECT` don't exist yet (only `ORDER BY` sees `SELECT` aliases). Filter rows early in `WHERE` before grouping; reserve `HAVING` for aggregate conditions.",
              lang: "sql",
              code: `SELECT tenant_id, COUNT(*) AS paid_cnt
FROM orders
WHERE status = 'paid'        -- filters rows BEFORE grouping
GROUP BY tenant_id
HAVING COUNT(*) >= 10        -- filters groups AFTER aggregation
ORDER BY paid_cnt DESC;      -- ORDER BY can use SELECT alias`,
            },
            {
              q: "What is the difference between putting a filter in `ON` vs `WHERE` for a `LEFT JOIN`?",
              hint: "WHERE runs after the join and discards NULL-padded unmatched rows.",
              a: "In a `LEFT JOIN`, putting a condition on the right table inside `WHERE` (e.g. `WHERE o.status = 'paid'`) eliminates rows where no match existed (`o.status IS NULL`), silently turning the query into an `INNER JOIN`. Put right-table filters inside `ON` so unmatched left rows stay preserved with `NULL`s.",
              lang: "sql",
              code: `-- Keeps customers with 0 paid orders:
SELECT c.id, COUNT(o.id) AS paid_orders
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id AND o.status = 'paid'
GROUP BY c.id;`,
            },
            {
              q: "Why is `NOT IN (subquery)` dangerous in SQL, and what replaces it?",
              hint: "SQL three-valued logic: x != NULL is UNKNOWN, making the whole NOT IN return 0 rows.",
              a: "`x NOT IN (1, NULL)` evaluates to `x != 1 AND x != NULL` -> `UNKNOWN`, so **if the subquery returns even one `NULL`, `NOT IN` returns zero rows**. Always use `NOT EXISTS` (null-safe and short-circuits on the first match) or `LEFT JOIN ... WHERE right.id IS NULL`.",
              lang: "sql",
              code: `SELECT u.id
FROM users u
WHERE NOT EXISTS (
    SELECT 1 FROM blocked_users b WHERE b.user_id = u.id
);`,
            },
            {
              q: "Explain `ROW_NUMBER` vs `RANK` vs `DENSE_RANK`, and the `LAST_VALUE` window frame trap.",
              hint: "Default frame ends at CURRENT ROW when ORDER BY is present.",
              a: "`ROW_NUMBER()` assigns unique `1,2,3,4`; `RANK()` leaves gaps on ties `1,1,3`; `DENSE_RANK()` has no gaps `1,1,2`. Trap: with `ORDER BY`, Postgres defaults window frame to `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`, so `LAST_VALUE()` returns the current row! Specify `ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING`.",
              lang: "sql",
              code: `SELECT id, dept, salary,
       LAST_VALUE(salary) OVER (
           PARTITION BY dept ORDER BY salary
           ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING
       ) AS max_in_dept
FROM employees;`,
            },
          ],
        },
      ],
    },
    {
      id: "indexes-optimization",
      title: "2. Query Optimization & Indexes",
      subtitle: "Open-Ended · Highest Interview Impact",
      focus: "How to optimize a slow query, EXPLAIN (ANALYZE, BUFFERS), composite order, covering/partial/GIN/BRIN.",
      topics: [
        {
          id: "query-tuning",
          title: "Query Optimization & EXPLAIN",
          questions: [
            {
              q: "Walk through how you optimize a slow SQL query in production from start to finish.",
              hint: "Measure with EXPLAIN (ANALYZE, BUFFERS) -> buffers/I/O -> est vs actual rows -> scan/sargability -> join/memory -> query shape.",
              a: "1) Run **`EXPLAIN (ANALYZE, BUFFERS)`** (never guess from `EXPLAIN` alone). 2) Inspect `Buffers: shared hit=... read=...` (disk reads vs CPU). 3) Compare estimated `rows=` vs `actual rows=`—if skewed 10x+, run `ANALYZE` or add `CREATE STATISTICS`. 4) Check scan type: make predicates **sargable** and add an Equality->Sort->Range composite or partial index to replace large `Seq Scan`s. 5) Check Join method (`Nested Loop` with huge `loops`, or `Hash Join` spilling `Batches > 1` -> tune `work_mem`). 6) Fix query shape (`OFFSET` -> keyset pagination, `N+1` -> batch `ANY($1)`, select only needed columns).",
              lang: "sql",
              code: `EXPLAIN (ANALYZE, BUFFERS)
SELECT id, total_cents
FROM orders
WHERE tenant_id = 42 AND status = 'paid' AND created_at >= '2026-12-01'
ORDER BY created_at DESC
LIMIT 20;`,
            },
            {
              q: "What makes a predicate 'non-sargable', and why does it defeat an index?",
              hint: "Wrapping indexed columns in functions/expressions hides sorted index keys.",
              a: "Calling a function or math on an indexed column (e.g., `DATE(created_at) = '2026-12-01'`, `LOWER(email) = ...`, `amount * 1.1 > 100`) prevents Postgres from seeking the B-tree directly. Rewrite as a half-open range (`created_at >= ... AND created_at < ...`), or build an expression index like `ON users (lower(email))`.",
              lang: "sql",
              code: `-- Bad: DATE(created_at) = '2026-12-01'  (Seq Scan)
-- Good (Sargable B-Tree range scan):
WHERE created_at >= '2026-12-01'::timestamptz
  AND created_at <  '2026-12-02'::timestamptz`,
            },
            {
              q: "How do you choose column order in a composite index, and what are Covering (`INCLUDE`) & Partial indexes?",
              hint: "Equality -> Sort -> Range; INCLUDE avoids heap fetch; WHERE indexes only hot rows.",
              a: "Order composite columns as **Equality (`=`) first, then Sort (`ORDER BY`) or Range (`>`, `BETWEEN`) last**—once a range predicate appears, later columns cannot narrow index seeks. Use `INCLUDE (col)` to satisfy `Index-Only Scan` without bloating B-tree search keys, and use **partial indexes** (`WHERE status = 'ready'`) to keep indexes tiny on hot subsets.",
              lang: "sql",
              code: `-- Equality (tenant_id, status) -> Range/Sort (created_at) + Covering (total_cents)
CREATE INDEX idx_orders_hot
ON orders (tenant_id, created_at DESC)
INCLUDE (total_cents)
WHERE status = 'paid';`,
            },
            {
              q: "Compare B-Tree, GIN, GiST, and BRIN indexes—when do you pick each in PostgreSQL?",
              hint: "Match index access method to the operator (=,<,> vs @> vs overlap vs physical time order).",
              a: "**B-Tree:** default for `=`, `<`, `>`, `BETWEEN`, `ORDER BY`, prefix `LIKE 'abc%'`. **GIN:** inverted index for JSONB `@>`, arrays `&&`, full-text `@@` (higher write cost). **GiST:** geospatial (PostGIS) and range overlap `&&`. **BRIN:** stores min/max per physical page block—100x smaller than B-Tree for huge append-only time-series tables (`created_at`).",
            },
            {
              q: "Explain Nested Loop, Hash Join, and Merge Join—when does the planner pick each?",
              hint: "Small+indexed = Nested Loop; large unsorted = Hash; pre-sorted = Merge.",
              a: "**Nested Loop:** best when outer input is small (e.g., 10 rows) and inner side has an index. **Hash Join:** builds a hash table on the smaller side and probes with the larger—best for large unsorted equality joins (spills to disk if `work_mem` is too small). **Merge Join:** walks two already-sorted streams in O(N+M), great when both sides come from B-tree indexes.",
            },
          ],
        },
      ],
    },
    {
      id: "postgres-internals",
      title: "3. PostgreSQL Internals (Storage, MVCC, WAL & Vacuum)",
      subtitle: "SDE-2 / Senior · Engine Architecture",
      focus: "8 KB heap pages, xmin/xmax MVCC, HOT updates, Autovacuum & wraparound, WAL & shared_buffers.",
      topics: [
        {
          id: "pg-engine",
          title: "Storage, MVCC & Durability",
          questions: [
            {
              q: "Explain PostgreSQL's storage architecture and what happens internally during `UPDATE`.",
              hint: "8 KB heap pages (ctid), MVCC xmin/xmax, new tuple version, WAL flush, HOT optimization.",
              a: "Postgres stores table rows in unordered **8 KB heap pages** (`ctid = (page, slot)`), with secondary B-trees mapping `key -> ctid`. Under **MVCC**, `UPDATE` does NOT overwrite in place: it marks the old tuple `xmax = current_txid`, writes a **new tuple** (`xmin = current_txid`), logs changes sequentially to **WAL** (`fsync` on `COMMIT`), and updates indexes—unless it qualifies for a **HOT (Heap-Only Tuple)** update (no indexed column changed + fits on same 8 KB page), which skips index writes.",
            },
            {
              q: "How does MVCC allow readers to never block writers in PostgreSQL?",
              hint: "Snapshots + xmin/xmax visibility rules inside tuple headers.",
              a: "Every query/transaction takes a lightweight snapshot listing active transaction IDs. A reader inspects each tuple's `xmin`/`xmax` against its snapshot: committed rows created before the snapshot (and not yet deleted by a committed tx) are visible, while uncommitted concurrent writes are ignored—so **readers never take row locks against writers**.",
            },
            {
              q: "What is table bloat, how do `VACUUM` vs `VACUUM FULL` differ, and what is XID wraparound?",
              hint: "Dead tuples stay until VACUUM; VACUUM FULL locks the table; 32-bit XID freeze prevents wraparound.",
              a: "Updates/deletes leave **dead tuples** behind. **`VACUUM` / Autovacuum** runs concurrently (no read/write lock), marks dead space reusable in the Free Space Map, updates the Visibility Map (needed for Index-Only Scans!), and **freezes** old `xmin`s so 32-bit transaction IDs don't wrap around after ~2B txns. **`VACUUM FULL`** rewrites the table to shrink disk size under an **`ACCESS EXCLUSIVE` lock**—avoid in prod (use `pg_repack`).",
            },
            {
              q: "Why is `WAL` fast on commit, and what are `full_page_writes` and checkpoints?",
              hint: "Sequential append vs random 8 KB heap writes; torn-page protection after checkpoint.",
              a: "On `COMMIT`, Postgres only `fsync`s sequential **WAL** records—not random 8 KB heap pages inside `shared_buffers`. Background **checkpoints** periodically flush dirty pages to heap files so crash recovery only replays WAL since the last checkpoint. `full_page_writes = on` logs the full 8 KB page on its first modification after a checkpoint to heal torn 4 KB OS writes on power loss.",
            },
          ],
        },
      ],
    },
    {
      id: "schema-transactions",
      title: "4. DBMS, Schema Design, Isolation & Locks",
      subtitle: "Correctness Under Concurrency",
      focus: "Isolation levels, lost updates, SKIP LOCKED, deadlocks, 3NF, BIGINT vs UUIDv7 vs UUIDv4.",
      topics: [
        {
          id: "tx-schema",
          title: "Isolation, Locking & Schema",
          questions: [
            {
              q: "Compare `Read Committed`, `Repeatable Read`, and `Serializable` in PostgreSQL.",
              hint: "Statement-level vs transaction-level snapshot; PG Repeatable Read also prevents phantoms.",
              a: "**Read Committed** (default): each *statement* gets a fresh snapshot, so two `SELECT`s in one tx can see newly committed rows (non-repeatable read). **Repeatable Read**: the entire *transaction* shares one snapshot (in Postgres, no phantoms either); concurrent updates to the same row fail with `40001 serialization_failure`. **Serializable (SSI)**: tracks predicate read/write conflicts to prevent write skew—requires app retry loops on `40001`.",
            },
            {
              q: "What is a 'lost update', and how do you prevent it three ways in PostgreSQL?",
              hint: "Read-modify-write race; atomic UPDATE, optimistic version, SELECT FOR UPDATE.",
              a: "Two concurrent requests read `bal = 100`, subtract `30`, and both write `70` (`30` lost). Fix with: 1) **Atomic SQL** (`SET bal = bal - $1 WHERE id = $2 AND bal >= $1`), 2) **Optimistic lock** (`WHERE id = $1 AND version = $2`, check `rows_affected == 1`), or 3) **Pessimistic lock** (`SELECT ... FOR UPDATE` inside a short transaction).",
            },
            {
              q: "How do you build a deadlock-free job queue in PostgreSQL (`FOR UPDATE SKIP LOCKED`)?",
              hint: "Lock 1 ready row, skip rows held by other workers, commit lease fast.",
              a: "Workers claim jobs inside a short transaction using `SELECT id FROM jobs WHERE status='ready' AND run_at <= now() ORDER BY run_at FOR UPDATE SKIP LOCKED LIMIT 1`, mark it `leased` with `lease_until`, **commit before running the job**, and have a reaper reset expired leases. Always back `WHERE + ORDER BY` with a partial index.",
              lang: "sql",
              code: `UPDATE jobs
SET status = 'leased', lease_until = now() + interval '30 seconds'
WHERE id = (
    SELECT id FROM jobs
    WHERE status = 'ready' AND run_at <= now()
    ORDER BY run_at
    FOR UPDATE SKIP LOCKED
    LIMIT 1
)
RETURNING id, payload;`,
            },
            {
              q: "Compare `BIGINT`, `UUIDv7`, and `UUIDv4` as primary keys in PostgreSQL.",
              hint: "Random UUIDv4 scatters B-tree inserts across cold leaf pages, hurting cache & WAL.",
              a: "`BIGINT` (8B) and time-ordered **`UUIDv7`** (16B) append monotonically to the rightmost B-tree leaf page, keeping hot pages in RAM. Random **`UUIDv4`** scatters inserts across random pages, causing frequent page splits, lower cache hit rates, and heavy WAL `full_page_writes`.",
            },
          ],
        },
      ],
    },
    {
      id: "production-triage",
      title: "5. Backend Craft, Zero-Downtime DDL & Live Triage",
      subtitle: "Production Incidents · Senior Bar",
      focus: "N+1, keyset pagination, PgBouncer traps, CONCURRENTLY/NOT VALID, Transactional Outbox, live triage.",
      topics: [
        {
          id: "prod-ops",
          title: "Migrations, Scaling & Outage Triage",
          questions: [
            {
              q: "Why does `OFFSET 100000` degrade, and how do you fix it + `N+1` queries?",
              hint: "Keyset (created_at, id) seek vs scanning discarded rows; ANY($1) batching.",
              a: "`OFFSET 100000` must scan and discard 100,000 rows on every page. Use **keyset pagination** (`WHERE (created_at, id) < ($1, $2) ORDER BY created_at DESC, id DESC LIMIT 20`) backed by a composite index for O(log N) seeks. Fix `N+1` loops with a single `JOIN` or `WHERE id = ANY($1)`.",
            },
            {
              q: "How do you add an index or constraint to a busy 50M-row table with zero downtime?",
              hint: "CREATE INDEX CONCURRENTLY + lock_timeout; CHECK/FK NOT VALID then VALIDATE.",
              a: "Plain `CREATE INDEX` takes a `SHARE` lock (blocks writes), and `ALTER TABLE ADD CONSTRAINT` takes `ACCESS EXCLUSIVE` (blocks reads+writes). Instead: 1) Set `lock_timeout = '2s'` so blocked DDL fails fast instead of queueing traffic. 2) Use **`CREATE INDEX CONCURRENTLY`** (non-blocking, outside a tx block). 3) For constraints, add with **`NOT VALID`** (instant metadata lock) then run **`VALIDATE CONSTRAINT`** (allows concurrent reads/writes).",
              lang: "sql",
              code: `SET lock_timeout = '2s';
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_orders_user ON orders (user_id);

ALTER TABLE orders ADD CONSTRAINT chk_amt CHECK (amount_cents > 0) NOT VALID;
ALTER TABLE orders VALIDATE CONSTRAINT chk_amt;`,
            },
            {
              q: "Production DB latency just spiked 10x after a deploy—what 3 SQL commands do you run first?",
              hint: "pg_stat_activity + pg_blocking_pids(pid) -> terminate idle-in-tx blockers -> pg_stat_statements.",
              a: "1) Query `pg_stat_activity` + `pg_blocking_pids(pid)` to spot lock chains or `idle in transaction` sessions blocking a DDL/write queue. 2) Check `wait_event_type`/`wait_event` (`Lock`, `IO`, `LWLock`), and run `pg_cancel_backend(pid)` / `pg_terminate_backend(pid)` on stuck blockers. 3) Inspect `pg_stat_statements` sorted by `total_exec_time` to find the new unindexed query or N+1 storm.",
              lang: "sql",
              code: `SELECT pid, state, wait_event_type, wait_event,
       now() - query_start AS dur, pg_blocking_pids(pid) AS blocked_by,
       left(query, 100)
FROM pg_stat_activity
WHERE state <> 'idle'
ORDER BY dur DESC;`,
            },
            {
              q: "What breaks when you put PgBouncer in `transaction` pooling mode, and how do you handle read-replica lag?",
              hint: "Session state (SET, LISTEN, TEMP TABLE, advisory locks) leaks/breaks; route recent writes to primary.",
              a: "In PgBouncer **transaction mode**, connections return to the pool after every `COMMIT`, breaking session-level `SET`, `TEMP TABLE`, `LISTEN/NOTIFY`, and session advisory locks. For **read-replica lag**, route reads for ~1–2s after a user's mutation back to the Primary (or compare `pg_last_wal_replay_lsn()`).",
            },
          ],
        },
      ],
    },
  ],
};

export function countDbInterviewQuestions(): number {
  let n = 0;
  for (const level of dbInterview.levels) {
    for (const topic of level.topics) {
      n += topic.questions.length;
    }
  }
  return n;
}
