import type { DbDiagramId } from "@/components/db/DbDiagrams";

export type PrerequisiteGuide = {
  id: number;
  bullets: string[];
  trap: string;
  sql: string;
  diagram?: { id: DbDiagramId; caption: string };
  appLinks: { label: string; href: string }[];
};

/** Short, crispy PostgreSQL study notes paired with each item in SQL_PREREQUISITES (ids 1..7). */
export const PREREQUISITE_GUIDES: Record<number, PrerequisiteGuide> = {
  1: {
    id: 1,
    diagram: {
      id: "execution-order",
      caption: "PostgreSQL executes FROM and WHERE before evaluating SELECT aliases, DISTINCT, ORDER BY, or LIMIT.",
    },
    bullets: [
      "**Execution ≠ Reading Order**: `WHERE` cannot use a `SELECT` alias because `SELECT` runs after `WHERE` and `GROUP BY`.",
      "**3-Valued NULL Logic**: `NULL = 2`, `NULL != 2`, and `NULL = NULL` all evaluate to `UNKNOWN` (filtered out). Always use `IS NULL`, `IS NOT NULL`, or PostgreSQL's `IS DISTINCT FROM`.",
      "**Core Postgres Types**: Money goes in `BIGINT` (cents) or `NUMERIC` (never `FLOAT`), timestamps go in `TIMESTAMPTZ` (UTC), strings in `TEXT` + `CHECK`.",
      "**Sargable Filters**: Never wrap an indexed column in a function (`WHERE EXTRACT(YEAR FROM created_at) = 2026`); rewrite as a range `created_at >= '2026-01-01' AND created_at < '2027-01-01'`.",
    ],
    trap: "`WHERE referee_id != 2` silently drops rows where `referee_id IS NULL`! Write `WHERE referee_id IS DISTINCT FROM 2`.",
    sql: `-- Null-safe filter + explicit NULL sort + Postgres single-row-per-user DISTINCT ON:
SELECT DISTINCT ON (user_id) user_id, id AS order_id, created_at
FROM orders
WHERE deleted_at IS NULL
ORDER BY user_id, created_at DESC NULLS LAST;`,
    appLinks: [
      { label: "SQL Cheat Sheet · Querying", href: "/cheatsheets/sql#querying" },
      { label: "DB Design · Core Types & Constraints", href: "/db-design/money-and-time" },
    ],
  },
  2: {
    id: 2,
    bullets: [
      "**WHERE vs HAVING**: `WHERE` filters individual rows before grouping (fast, indexable); `HAVING` filters whole groups after `GROUP BY` and aggregates.",
      "**COUNT(*) vs COUNT(col)**: `COUNT(*)` counts every row in the group (including NULLs); `COUNT(col)` counts only non-NULL values; `COUNT(DISTINCT col)` deduplicates first.",
      "**Integer Division Trap**: In PostgreSQL, `3 / 10` equals `0`! Always multiply by `100.0` or cast `::numeric` before dividing, and guard zero denominators with `NULLIF(denom, 0)`.",
      "**PostgreSQL Pivot Shortcut**: `COUNT(*) FILTER (WHERE status = 'paid')` is cleaner and faster than verbose `SUM(CASE WHEN ... THEN 1 ELSE 0 END)`.",
    ],
    trap: "`GROUP BY` drops buckets that have `0` matching rows! Seed fixed buckets with `UNION ALL`, `VALUES`, or `generate_series` + `LEFT JOIN`.",
    sql: `SELECT
  DATE_TRUNC('month', created_at)::date AS month,
  COUNT(*) FILTER (WHERE status = 'paid') AS paid_orders,
  ROUND(100.0 * COUNT(*) FILTER (WHERE status = 'refunded')
    / NULLIF(COUNT(*), 0), 2) AS refund_pct
FROM orders
GROUP BY 1
HAVING COUNT(*) >= 5;`,
    appLinks: [
      { label: "SQL Cheat Sheet · Aggregations", href: "/cheatsheets/sql#aggregations" },
      { label: "PostgreSQL Interviews · SQL", href: "/interview/databases/sql-queries" },
    ],
  },
  3: {
    id: 3,
    diagram: {
      id: "joins-nulls",
      caption: "Pick the right join shape and avoid turning LEFT JOIN into INNER JOIN or triggering the NOT IN NULL trap.",
    },
    bullets: [
      "**ON vs WHERE in LEFT JOIN**: Putting `right_table.status = 'paid'` inside `WHERE` strips out unmatched `NULL` rows—keep optional-table filters inside `ON`.",
      "**Anti-Join Rule**: Never write `WHERE id NOT IN (SELECT nullable_col FROM ...)`; if ANY NULL exists, `NOT IN` returns `0 rows`. Always use `NOT EXISTS` or `LEFT JOIN ... WHERE right.id IS NULL`.",
      "**Fan-Out Multiplication**: Joining two 1-to-many child tables (`orders -> payments` AND `orders -> items`) creates a Cartesian product per order—aggregate each side in a CTE first.",
      "**FK Indexes in Postgres**: PostgreSQL does NOT auto-index foreign key columns—index child FK columns explicitly so deletes/joins don't Seq Scan.",
    ],
    trap: "Multi-join fan-out silently doubles/triples `SUM(amount)` totals—always verify the row grain before aggregating!",
    sql: `-- Keep customers with 0 paid orders + safe NOT EXISTS anti-join:
SELECT c.id, COUNT(o.id) AS paid_orders
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id AND o.status = 'paid'
WHERE NOT EXISTS (SELECT 1 FROM banned_users b WHERE b.user_id = c.id)
GROUP BY c.id;`,
    appLinks: [
      { label: "SQL Cheat Sheet · Joins & Lateral", href: "/cheatsheets/sql#joins-lateral" },
      { label: "DB Design · Foreign Keys", href: "/db-design/foreign-keys" },
    ],
  },
  4: {
    id: 4,
    bullets: [
      "**Readable Pipelines**: Chain multi-step logic cleanly (`WITH raw_orders AS (...), per_user AS (...), ranked AS (...)`) so every CTE keeps a clear, verifiable row grain.",
      "**Postgres 12+ CTE Optimization**: Non-recursive single-use CTEs are automatically inlined by PostgreSQL so outer `WHERE` filters push down to indexes (use `AS MATERIALIZED` only when intentionally computing an expensive CTE once).",
      "**Canonical Unordered Pairs**: Normalize bidirectional pairs `(A, B)` and `(B, A)` with `LEAST(a, b)` and `GREATEST(a, b)` before grouping.",
      "**Set Operations**: Prefer `UNION ALL` over `UNION` unless deduplication is actually needed (`UNION` pays a sort/hash step).",
    ],
    trap: "Scalar subqueries expecting 1 row return `NULL` cleanly if 0 rows match, whereas a bare `GROUP BY` query returns **0 rows** if no rows exist (classic *Second Highest Salary* / *Biggest Single Number* edge case).",
    sql: `WITH monthly AS (
  SELECT user_id, DATE_TRUNC('month', created_at)::date AS m, SUM(amount_cents) AS spend
  FROM orders WHERE status = 'paid' GROUP BY 1, 2
)
SELECT m, user_id, spend
FROM monthly
WHERE spend > 10000;`,
    appLinks: [
      { label: "SQL Cheat Sheet · CTEs", href: "/cheatsheets/sql#ctes-recursive" },
    ],
  },
  5: {
    id: 5,
    diagram: {
      id: "window-frames",
      caption: "With ORDER BY inside OVER(), PostgreSQL's default frame stops at CURRENT ROW unless overridden with ROWS BETWEEN.",
    },
    bullets: [
      "**No Group Collapse**: Window functions (`OVER (PARTITION BY ... ORDER BY ...)`) compute rankings, running sums, or neighbor deltas while keeping every input row intact.",
      "**Ranking Differences**: `ROW_NUMBER` (unique `1,2,3,4`), `RANK` (ties gap `1,1,3,4`), `DENSE_RANK` (ties dense `1,1,2,3`).",
      "**Filter Window Results via CTE**: SQL evaluates window functions after `WHERE`/`GROUP BY`—put the window call in a CTE, then filter `WHERE rn <= 3` in the outer query.",
      "**LAST_VALUE Gotcha**: Because the default ordered frame ends at `CURRENT ROW`, add `ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING` for true partition end values.",
    ],
    trap: "Using `RANGE BETWEEN` instead of `ROWS BETWEEN` groups equal tie values together; for sliding N-row windows, specify `ROWS BETWEEN 6 PRECEDING AND CURRENT ROW` explicitly.",
    sql: `WITH ranked AS (
  SELECT department_id, employee_id, salary,
         DENSE_RANK() OVER (PARTITION BY department_id ORDER BY salary DESC) AS dr,
         LAG(salary) OVER (PARTITION BY department_id ORDER BY salary DESC) AS prev_sal
  FROM employees
)
SELECT * FROM ranked WHERE dr <= 3;`,
    appLinks: [
      { label: "SQL Cheat Sheet · Windows", href: "/cheatsheets/sql#windows" },
    ],
  },
  6: {
    id: 6,
    diagram: {
      id: "islands-retention",
      caption: "Use date - ROW_NUMBER() to cluster consecutive streaks, and LAG + cumulative SUM to sessionize clickstreams.",
    },
    bullets: [
      "**Gaps & Islands (`date - rn`)**: Deduplicate `(user_id, day)` first, then subtract `ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY day)`—every consecutive run produces an identical `grp` key.",
      "**Clickstream Sessionization**: Compute `is_new = CASE WHEN ts - LAG(ts) > INTERVAL '30m' OR LAG(ts) IS NULL THEN 1 ELSE 0 END`, then take cumulative `SUM(is_new) OVER (ORDER BY ts)` as `session_id`.",
      "**Day-N Retention**: Anchor every user to `MIN(activity_date) OVER (PARTITION BY user_id)` (or `signup_week`), then measure `FILTER (WHERE active_day = first_day + 1)`.",
      "**Zero-Filled Calendars**: Sparse tables break `ROWS BETWEEN 6 PRECEDING`—generate dense days with `generate_series(..., INTERVAL '1 day')` and `LEFT JOIN` first.",
    ],
    trap: "Computing login streaks without deduplicating multiple logins on the same calendar day (`DISTINCT user_id, ts::date`) breaks the `date - ROW_NUMBER()` invariant!",
    sql: `WITH daily AS (SELECT DISTINCT user_id, login_ts::date AS d FROM logins),
islands AS (
  SELECT user_id, d, d - (ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY d))::int AS grp
  FROM daily
)
SELECT user_id, MIN(d) AS start_day, MAX(d) AS end_day, COUNT(*) AS streak_days
FROM islands GROUP BY user_id, grp ORDER BY streak_days DESC;`,
    appLinks: [
      { label: "SQL Cheat Sheet · Analytics", href: "/cheatsheets/sql#windows" },
    ],
  },
  7: {
    id: 7,
    diagram: {
      id: "mvcc-locks",
      caption: "PostgreSQL production essentials: composite index column order, MVCC cleanup, lock timeouts & SKIP LOCKED.",
    },
    bullets: [
      "**Composite Index Rule**: Order columns as **`(equality_cols, range_or_sort_col)`**, plus `INCLUDE (...)` payload columns for Index Only Scans (`EXPLAIN (ANALYZE, BUFFERS)` verifies `Heap Fetches: 0`).",
      "**Concurrency & Queues**: Use single atomic `UPDATE ... WHERE stock >= $1 RETURNING` for inventory, `ON CONFLICT DO UPDATE WHERE ... IS DISTINCT FROM` for idempotency, and `FOR UPDATE SKIP LOCKED` for worker queues.",
      "**Backend Scaling**: Fix ORM N+1 queries with `ANY($1::bigint[])`, replace `OFFSET` with tuple keyset pagination `(created_at, id) < ($1, $2)`, and pool with `PgBouncer`.",
      "**Zero-Downtime Migrations & Ops**: Always set `lock_timeout = '2s'`, use `CREATE INDEX CONCURRENTLY`, backfill before `NOT VALID` + `VALIDATE CONSTRAINT`, and protect with physical base backups + WAL PITR.",
    ],
    trap: "Running an unguarded `ALTER TABLE` behind a slow analytics `SELECT` queues `ACCESS EXCLUSIVE`—stalling EVERY incoming app `SELECT` in PostgreSQL's FIFO lock queue!",
    sql: `-- Zero-lock live index + non-blocking worker dequeue:
CREATE INDEX CONCURRENTLY orders_user_created_idx ON orders (user_id, created_at DESC) INCLUDE (total_cents);

WITH next_job AS (
  SELECT id FROM jobs WHERE status = 'queued' AND run_at <= NOW()
  ORDER BY run_at, id LIMIT 1 FOR UPDATE SKIP LOCKED
)
UPDATE jobs j SET status = 'running' FROM next_job WHERE j.id = next_job.id RETURNING j.*;`,
    appLinks: [
      { label: "PostgreSQL Internals Book", href: "/internals" },
      { label: "Postgres Ops & Incident Drills", href: "/interview/databases/backend-ops" },
      { label: "PostgreSQL Cheat Sheet", href: "/cheatsheets/postgresql" },
    ],
  },
};
