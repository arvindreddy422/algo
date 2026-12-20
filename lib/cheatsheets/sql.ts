import type { CheatSheet } from "@/lib/cheatsheets/types";

export const sqlSheet: CheatSheet = {
  slug: "sql",
  title: "PostgreSQL SQL Cheat Sheet",
  subtitle:
    "Pure PostgreSQL SQL from basics to production: joins, sargable predicates, CTEs, lateral joins, windows, JSONB, bulk writes, locks, migrations, and EXPLAIN (ANALYZE, BUFFERS).",
  guideFile: "sql-guide.md",
  sections: [
    {
      id: "querying",
      title: "01 · Querying, Types & Sargable Predicates",
      intro:
        "Master **Phase 1 foundations** in PostgreSQL: execution order (`FROM → WHERE → GROUP BY → HAVING → SELECT → DISTINCT → ORDER BY → LIMIT`), `NUMERIC` vs `FLOAT`, `TIMESTAMPTZ`, NULL semantics, and writing index-friendly (**sargable**) predicates.",
      quick: [
        ["Distinct first row per group", "SELECT DISTINCT ON (user_id) * FROM orders ORDER BY user_id, created_at DESC;"],
        ["Null-safe equality check", "WHERE a IS DISTINCT FROM b"],
        ["Explicit NULL sort placement", "ORDER BY deleted_at DESC NULLS LAST"],
        ["Sargable date range filter", "WHERE created_at >= '2026-01-01' AND created_at < '2026-02-01'"],
        ["Money / exact decimal column", "amount_cents BIGINT  (or NUMERIC(12, 2) — NEVER FLOAT/DOUBLE)"],
      ],
      groups: [
        {
          title: "SELECT Anatomy, Execution Order & Data Types",
          snippets: [
            {
              title: "Logical query execution order",
              lang: "sql",
              desc: "PostgreSQL parses `SELECT` early, but **executes** `FROM` and `WHERE` before `GROUP BY`, `HAVING`, window functions, and `ORDER BY`. That is why a `SELECT` alias cannot be referenced in `WHERE`.",
              code: `-- 1. FROM / JOIN    -> build candidate rows
-- 2. WHERE          -> filter raw rows (cannot use SELECT aliases or aggregates)
-- 3. GROUP BY       -> form groups
-- 4. HAVING         -> filter groups by aggregate expressions
-- 5. WINDOW funcs   -> evaluate OVER (...) per partition without collapsing rows
-- 6. SELECT         -> project columns and aliases
-- 7. DISTINCT       -> deduplicate projected rows
-- 8. ORDER BY       -> sort output (can use SELECT aliases)
-- 9. LIMIT / OFFSET -> slice final rows
SELECT country, COUNT(*) AS orders
FROM orders
WHERE status = 'paid'
GROUP BY country
HAVING COUNT(*) >= 10
ORDER BY orders DESC
LIMIT 20;`,
            },
            {
              title: "PostgreSQL Core Types: Money, Time & Text",
              lang: "sql",
              desc: "Never store money in `FLOAT`/`REAL` (binary rounding drift) or timestamps in `TIMESTAMP` without time zone.",
              code: `CREATE TABLE invoices (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  customer_id BIGINT NOT NULL,
  amount_cents BIGINT NOT NULL CHECK (amount_cents >= 0), -- exact integer cents (or NUMERIC(12,2))
  status TEXT NOT NULL DEFAULT 'draft',                   -- prefer TEXT + CHECK over VARCHAR(255)
  issued_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),           -- always UTC-normalized timestamptz
  notes TEXT
);`,
            },
            {
              title: "DISTINCT ON, NULLS LAST & IS DISTINCT FROM",
              lang: "sql",
              desc: "PostgreSQL treats `NULL` as `UNKNOWN` in `=` and `!=`. Use `IS NULL` / `IS DISTINCT FROM`, put `NULLS LAST` when sorting descending timestamps, and use `DISTINCT ON` for fast first-per-group queries.",
              code: `-- Null-safe comparison (returns true if one is NULL and the other is not):
SELECT * FROM customers WHERE referee_id IS DISTINCT FROM 2;

-- Sort newest first, keeping NULL timestamps at the bottom:
SELECT id, email, last_login_at
FROM users
ORDER BY last_login_at DESC NULLS LAST, id DESC
LIMIT 20;

-- PostgreSQL exclusive: latest order per customer in one clean pass
SELECT DISTINCT ON (customer_id) customer_id, id AS order_id, created_at
FROM orders
ORDER BY customer_id, created_at DESC, id DESC;`,
            },
            {
              title: "COALESCE, NULLIF & CASE Expression",
              lang: "sql",
              code: `SELECT
  id,
  COALESCE(nickname, first_name, 'Anonymous') AS display_name,
  ROUND(100.0 * paid_orders / NULLIF(total_orders, 0), 2) AS conversion_pct,
  CASE
    WHEN total_cents >= 10000 THEN 'vip'
    WHEN total_cents >= 2000 THEN 'standard'
    ELSE 'small'
  END AS tier
FROM customer_stats;`,
            },
          ],
        },
        {
          title: "Sargable Predicates & Search (Index-Friendly SQL)",
          snippets: [
            {
              title: "Sargable vs Non-Sargable Predicates (Avoid Breaking Indexes!)",
              lang: "sql",
              added: true,
              desc: "**Sargable** = *Search ARGument ABLE*. Wrapping an indexed column inside a function (`DATE(created_at)`, `LOWER(email)`, `price * 1.1`) prevents PostgreSQL from using a plain B-tree index unless a matching expression index exists.",
              code: `-- BAD (Sequential Scan — wraps column in function):
SELECT * FROM orders WHERE EXTRACT(YEAR FROM created_at) = 2026;
SELECT * FROM users  WHERE LOWER(email) = 'alice@example.com';

-- GOOD (Sargable Range — uses idx on (created_at)):
SELECT * FROM orders
WHERE created_at >= '2026-01-01'::timestamptz
  AND created_at <  '2027-01-01'::timestamptz;

-- GOOD (Matching Expression Index or Pre-Normalized Email):
CREATE UNIQUE INDEX CONCURRENTLY users_email_lower_uidx ON users (LOWER(email));
SELECT * FROM users WHERE LOWER(email) = LOWER('Alice@Example.com');`,
              warn: "Writing `WHERE created_at::date = '2026-12-20'` on a `TIMESTAMPTZ` column scans the entire table even when `created_at` is indexed!",
            },
            {
              title: "Pattern Matching: LIKE, ILIKE & Full-Text Search (tsvector / GIN)",
              lang: "sql",
              desc: "Prefix `LIKE 'abc%'` can use a B-tree index with `text_pattern_ops` (or `C` collation). Arbitrary `%term%` scans unless backed by `pg_trgm` or a `tsvector` GIN index.",
              code: `-- Case-insensitive match (escape % and _ if coming from user input):
SELECT id, name FROM products WHERE name ILIKE 'post%' ESCAPE '\\';

-- PostgreSQL Regex (~ case-sensitive, ~* case-insensitive):
SELECT id, email FROM users WHERE email ~ '^[a-z0-9._-]+@example\\.com$';

-- Ranked Full-Text Search using GIN-indexed tsvector:
SELECT id, title, ts_rank(search_vec, q) AS rank
FROM articles, websearch_to_tsquery('english', 'postgres vacuum -lock') AS q
WHERE search_vec @@ q
ORDER BY rank DESC
LIMIT 10;`,
            },
          ],
          tables: [
            {
              title: "PostgreSQL Type Selection Quick Guide",
              columns: ["Use Case", "PostgreSQL Type", "Avoid & Why"],
              rows: [
                ["Primary keys", "`BIGINT GENERATED ALWAYS AS IDENTITY` (or `UUID` v7)", "`INT` overflows at 2.1B; random UUIDv4 fragments B-trees at scale"],
                ["Money / prices", "`BIGINT` (cents) or `NUMERIC(14, 4)`", "`FLOAT` / `DOUBLE PRECISION` (rounding errors on `0.1 + 0.2`)"],
                ["Timestamps", "`TIMESTAMPTZ` (stored UTC)", "`TIMESTAMP` without time zone (breaks across DST / servers)"],
                ["Strings", "`TEXT` + `CHECK (char_length(col) <= N)`", "Arbitrary `VARCHAR(255)` myths; `CHAR(n)` pads spaces"],
                ["Flexible attributes", "`JSONB` + GIN index", "`JSON` (re-parses text on every read, no GIN indexing)"],
              ],
            },
          ],
        },
      ],
    },
    {
      id: "joins-lateral",
      title: "02 · Joins, Lateral & Set Operations",
      intro:
        "Combine tables safely without accidental Cartesian row multiplication, avoid the `NOT IN` NULL trap, and use PostgreSQL `LATERAL` joins for index-friendly Top-K lookups and single-scan unpivoting.",
      groups: [
        {
          title: "Core Joins, Anti-Joins & Lateral Joins",
          snippets: [
            {
              title: "INNER, LEFT, FULL OUTER & Multi-Join Fanout Trap",
              lang: "sql",
              desc: "Filtering a nullable `LEFT JOIN` table inside `WHERE` converts it back into an `INNER JOIN`—keep optional predicates in `ON`. Never join two independent 1-to-many child tables before aggregating (`orders -> payments` + `orders -> items` causes a cross-product!).",
              code: `-- Keep optional filter in ON so customers with 0 paid orders still appear:
SELECT c.id, COUNT(o.id) AS paid_orders
FROM customers c
LEFT JOIN orders o
  ON o.customer_id = c.id
 AND o.status = 'paid'
GROUP BY c.id;

-- Safe FULL OUTER JOIN (e.g., billed vs shipped reconciliation):
SELECT
  COALESCE(b.order_id, s.order_id) AS order_id,
  b.billed_cents,
  s.shipped_cents
FROM billed b
FULL OUTER JOIN shipped s ON s.order_id = b.order_id;`,
            },
            {
              title: "Anti-Join: NOT EXISTS vs NOT IN (NULL Trap)",
              lang: "sql",
              desc: "If a subquery inside `NOT IN (...)` returns even ONE `NULL`, the entire `NOT IN` evaluates to `UNKNOWN` and returns **0 rows**. Always prefer `NOT EXISTS` or `LEFT JOIN ... WHERE right.id IS NULL`.",
              code: `-- SAFE: returns customers with no orders (even if orders.customer_id has NULLs)
SELECT c.id, c.email
FROM customers c
WHERE NOT EXISTS (
  SELECT 1 FROM orders o WHERE o.customer_id = c.id
);

-- Equivalent LEFT JOIN anti-join:
SELECT c.id, c.email
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
WHERE o.id IS NULL;`,
              warn: "Never write `WHERE id NOT IN (SELECT nullable_col FROM ...)` unless the subquery column is proven `NOT NULL`.",
            },
            {
              title: "LATERAL Join: Fast Per-User Top-K & Single-Scan Unpivot",
              lang: "sql",
              added: true,
              desc: "`JOIN LATERAL` executes a correlated subquery per outer row—perfect with a `(customer_id, created_at DESC)` index when fetching the latest `K` orders for a page of customers, or unpivoting columns without scanning the table multiple times.",
              code: `-- 1. Latest 2 orders per customer (uses (customer_id, created_at DESC) index seek):
SELECT c.id, c.name, r.id AS order_id, r.total_cents, r.created_at
FROM customers c
LEFT JOIN LATERAL (
  SELECT o.id, o.total_cents, o.created_at
  FROM orders o
  WHERE o.customer_id = c.id
  ORDER BY o.created_at DESC
  LIMIT 2
) r ON true
WHERE c.id = ANY($1::bigint[]);

-- 2. Unpivot quarterly columns in ONE scan:
SELECT s.product_id, v.quarter, v.revenue
FROM sales_wide s
CROSS JOIN LATERAL (
  VALUES ('Q1', s.q1), ('Q2', s.q2), ('Q3', s.q3), ('Q4', s.q4)
) AS v(quarter, revenue)
WHERE v.revenue IS NOT NULL;`,
            },
            {
              title: "Set Operations: UNION ALL, INTERSECT & EXCEPT",
              lang: "sql",
              code: `-- Prefer UNION ALL over UNION unless duplicate elimination is required (avoids sort/hash step):
SELECT email FROM leads_web
UNION ALL
SELECT email FROM leads_mobile;

-- Rows in A that are absent from B:
SELECT user_id FROM signed_up
EXCEPT
SELECT user_id FROM churned;`,
            },
          ],
        },
      ],
    },
    {
      id: "aggregations",
      title: "03 · Aggregations, FILTER & Grouping Sets",
      intro:
        "Write clean single-pass pivots using PostgreSQL's `FILTER (WHERE ...)`, concatenate sorted lists with `STRING_AGG`, compute exact percentiles with `PERCENTILE_CONT`, and avoid integer-division truncation.",
      groups: [
        {
          title: "Grouping, Pivoting & Ordered Aggregates",
          snippets: [
            {
              title: "COUNT(*) vs COUNT(col), FILTER (WHERE ...) & Ratio Division",
              lang: "sql",
              desc: "Remember `COUNT(*)` counts NULL rows while `COUNT(col)` skips NULLs. Multiply integers by `100.0` (or cast `::numeric`) before dividing so `3 / 10` doesn't truncate to `0`.",
              code: `SELECT
  DATE_TRUNC('month', created_at)::date AS month,
  COUNT(*) AS total_orders,
  COUNT(*) FILTER (WHERE status = 'paid') AS paid_orders,
  COALESCE(SUM(amount_cents) FILTER (WHERE status = 'paid'), 0) AS paid_cents,
  ROUND(
    100.0 * COUNT(*) FILTER (WHERE status = 'refunded')
    / NULLIF(COUNT(*) FILTER (WHERE status IN ('paid', 'refunded')), 0),
    2
  ) AS refund_pct
FROM orders
GROUP BY 1
ORDER BY 1;`,
            },
            {
              title: "STRING_AGG, ARRAY_AGG & Exact Percentiles (p50 / p95 / p99)",
              lang: "sql",
              code: `-- Ordered distinct list and array aggregation:
SELECT
  sell_date,
  COUNT(DISTINCT product) AS num_sold,
  STRING_AGG(DISTINCT product, ',' ORDER BY product) AS products
FROM activities
GROUP BY sell_date;

-- Within-group ordered-set aggregate for SLA percentiles:
SELECT
  route,
  ROUND(PERCENTILE_CONT(0.50) WITHIN GROUP (ORDER BY duration_ms)::numeric, 2) AS p50_ms,
  ROUND(PERCENTILE_CONT(0.95) WITHIN GROUP (ORDER BY duration_ms)::numeric, 2) AS p95_ms,
  ROUND(PERCENTILE_CONT(0.99) WITHIN GROUP (ORDER BY duration_ms)::numeric, 2) AS p99_ms
FROM request_logs
GROUP BY route;`,
            },
            {
              title: "ROLLUP, CUBE & GROUPING() Subtotals",
              lang: "sql",
              code: `SELECT
  COALESCE(region, 'ALL') AS region,
  COALESCE(category, 'ALL') AS category,
  GROUPING(region) AS is_all_regions,
  SUM(amount_cents) AS revenue_cents
FROM sales
GROUP BY ROLLUP (region, category)
ORDER BY region NULLS LAST, category NULLS LAST;`,
            },
          ],
        },
      ],
    },
    {
      id: "ctes-recursive",
      title: "04 · Subqueries, CTEs & Recursive Queries",
      intro:
        "Break multi-step queries into readable `WITH` CTEs, know when `MATERIALIZED` helps or hurts optimization, and traverse trees/graphs safely with `WITH RECURSIVE`.",
      groups: [
        {
          title: "CTEs & Hierarchical Recursion",
          snippets: [
            {
              title: "Multi-Step CTEs & MATERIALIZED Fence Control",
              lang: "sql",
              desc: "Since PostgreSQL 12+, non-recursive single-use CTEs are inlined into the parent query by default so outer `WHERE` filters can push down to indexes. Force `AS MATERIALIZED` if an expensive calculation is referenced multiple times.",
              code: `WITH paid_totals AS (
  SELECT user_id, SUM(amount_cents) AS lifetime_cents
  FROM orders
  WHERE status = 'paid'
  GROUP BY user_id
),
ranked AS (
  SELECT user_id, lifetime_cents, DENSE_RANK() OVER (ORDER BY lifetime_cents DESC) AS rnk
  FROM paid_totals
)
SELECT u.email, r.lifetime_cents
FROM ranked r
JOIN users u ON u.id = r.user_id
WHERE r.rnk <= 10;`,
            },
            {
              title: "WITH RECURSIVE: Hierarchy Path Traversal + Cycle Guard",
              lang: "sql",
              desc: "Always carry an `ARRAY[id]` visited trail (or PostgreSQL 14+ `CYCLE id SET is_cycle USING path`) and a depth cap so corrupted data never causes infinite recursion.",
              code: `WITH RECURSIVE org AS (
  SELECT id, name, manager_id, 0 AS depth, name AS path, ARRAY[id] AS visited
  FROM employees
  WHERE manager_id IS NULL

  UNION ALL

  SELECT e.id, e.name, e.manager_id, o.depth + 1, o.path || ' -> ' || e.name, o.visited || e.id
  FROM employees e
  JOIN org o ON e.manager_id = o.id
  WHERE NOT (e.id = ANY(o.visited))
    AND o.depth < 25
)
SELECT id, name, depth, path
FROM org
ORDER BY path;`,
            },
          ],
        },
      ],
    },
    {
      id: "windows",
      title: "05 · Window Functions & Analytical Patterns",
      intro:
        "Compute rankings, deltas (`LAG`/`LEAD`), rolling averages, and **gaps-and-islands streaks** without collapsing rows.",
      groups: [
        {
          title: "Ranking, Frames & Classic Interview Patterns",
          snippets: [
            {
              title: "ROW_NUMBER, RANK, DENSE_RANK & LAST_VALUE Frame Trap",
              lang: "sql",
              desc: "`ROW_NUMBER` (1,2,3,4), `RANK` (1,1,3,4), `DENSE_RANK` (1,1,2,3). Watch out for the default frame when `ORDER BY` is present (`RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`)—without overriding to `UNBOUNDED FOLLOWING`, `LAST_VALUE` returns the **current row**!",
              code: `SELECT
  symbol,
  traded_at,
  price,
  FIRST_VALUE(price) OVER w AS day_open,
  LAST_VALUE(price)  OVER w AS day_close,
  DENSE_RANK() OVER (PARTITION BY symbol ORDER BY price DESC) AS price_rank
FROM ticks
WINDOW w AS (
  PARTITION BY symbol, traded_at::date
  ORDER BY traded_at
  ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING
);`,
              warn: "Always add `ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING` when using `LAST_VALUE` or `NTH_VALUE` across an entire partition.",
            },
            {
              title: "Gaps & Islands Streaks + 30-Minute Sessionization",
              lang: "sql",
              code: `-- 1. Longest consecutive login days per user (deduplicate dates first!):
WITH daily AS (
  SELECT DISTINCT user_id, login_at::date AS d FROM logins
),
islands AS (
  SELECT user_id, d, d - (ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY d))::int AS grp
  FROM daily
)
SELECT user_id, MIN(d) AS start_day, MAX(d) AS end_day, COUNT(*) AS streak_days
FROM islands
GROUP BY user_id, grp
ORDER BY streak_days DESC;

-- 2. Clickstream sessionization (30-min inactivity gap):
WITH flags AS (
  SELECT user_id, event_at,
    CASE WHEN event_at - LAG(event_at) OVER (PARTITION BY user_id ORDER BY event_at) > INTERVAL '30 minutes'
           OR LAG(event_at) OVER (PARTITION BY user_id ORDER BY event_at) IS NULL
         THEN 1 ELSE 0 END AS new_sess
  FROM events
)
SELECT user_id, event_at, SUM(new_sess) OVER (PARTITION BY user_id ORDER BY event_at) AS session_num
FROM flags;`,
            },
            {
              title: "Dense Moving Average With generate_series",
              lang: "sql",
              desc: "`ROWS BETWEEN 6 PRECEDING AND CURRENT ROW` skips missing days if the table has gaps! Fill missing calendar dates via `generate_series` first.",
              code: `WITH cal AS (
  SELECT d::date AS day FROM generate_series('2026-01-01'::date, '2026-01-31'::date, INTERVAL '1 day') AS d
),
daily AS (
  SELECT created_at::date AS day, SUM(amount_cents) AS cents
  FROM orders GROUP BY 1
)
SELECT
  cal.day,
  COALESCE(daily.cents, 0) AS cents,
  SUM(COALESCE(daily.cents, 0)) OVER (ORDER BY cal.day ROWS BETWEEN 6 PRECEDING AND CURRENT ROW) AS rolling_7d
FROM cal
LEFT JOIN daily ON daily.day = cal.day
ORDER BY cal.day;`,
            },
          ],
        },
      ],
    },
    {
      id: "jsonb-bulk-app",
      title: "06 · JSONB, Bulk Writes, N+1 Fixes & Keyset Pagination",
      intro:
        "**Phase 4 Backend Integration**: stop emitting N+1 loops from ORMs, batch writes via `UNNEST` or `COPY`, index `JSONB` properly, and paginate in `O(log N)` using keyset cursors instead of slow `OFFSET`.",
      groups: [
        {
          title: "JSONB Indexing & Querying",
          snippets: [
            {
              title: "JSONB Operators, GIN Containment (@>) & Unnesting Arrays",
              lang: "sql",
              desc: "Use `jsonb_path_ops` GIN indexes for fast `@>` containment queries (`3x` smaller than default `jsonb_ops`). Use `jsonb_array_elements` inside `CROSS JOIN LATERAL` to aggregate nested arrays.",
              code: `CREATE INDEX CONCURRENTLY events_payload_gin ON events USING gin (payload jsonb_path_ops);

-- Containment lookup (uses GIN index):
SELECT id FROM events WHERE payload @> '{"currency":"USD","status":"paid"}';

-- Extract nested items and aggregate:
SELECT
  item->>'sku' AS sku,
  SUM((item->>'qty')::int) AS units
FROM checkout_events e
CROSS JOIN LATERAL jsonb_array_elements(e.payload->'items') AS item
GROUP BY 1;`,
            },
          ],
        },
        {
          title: "App-Layer SQL: Fixing N+1, Bulk Writes & Keyset Pagination",
          snippets: [
            {
              title: "Fix N+1 Queries & Bulk Write via UNNEST / ANY($1)",
              lang: "sql",
              added: true,
              desc: "Never loop `SELECT * FROM items WHERE order_id = $1` per order, or fire 1,000 separate `UPDATE` round-trips. Pass typed array parameters (`$1::bigint[]`) or bulk-bind columns via `UNNEST`.",
              code: `-- Fix N+1 in one query instead of N round-trips:
SELECT order_id, sku, qty FROM order_items WHERE order_id = ANY($1::bigint[]);

-- Single-round-trip bulk UPSERT / UPDATE from application arrays:
INSERT INTO inventory (sku, delta)
SELECT * FROM UNNEST($1::text[], $2::int[]) AS t(sku, delta)
ON CONFLICT (sku) DO UPDATE SET stock = inventory.stock + EXCLUDED.stock;

-- Ultra-fast raw ingest (10x-50x faster than individual INSERTs):
-- psql / driver COPY protocol:
COPY telemetry (ts, service, latency_ms) FROM STDIN WITH (FORMAT csv);`,
            },
            {
              title: "Keyset (Cursor) Pagination vs Slow OFFSET",
              lang: "sql",
              added: true,
              desc: "`OFFSET 100000` still reads and discards 100k rows and duplicates/skips rows as new items arrive. Keyset tuple comparison `(created_at, id) < ($1, $2)` walks the B-tree directly in `O(log N)`.",
              code: `CREATE INDEX CONCURRENTLY feed_cursor_idx ON feed_posts (created_at DESC, id DESC);

-- Page N (pass last row's (created_at, id) as cursor):
SELECT id, author_id, created_at, body
FROM feed_posts
WHERE (created_at, id) < ($1, $2)
ORDER BY created_at DESC, id DESC
LIMIT 20;`,
            },
          ],
        },
      ],
    },
    {
      id: "transactions-migrations",
      title: "07 · Transactions, Locks, Upserts & Zero-Downtime Migrations",
      intro:
        "**Phases 3 & 4**: prevent lost updates and deadlocks under concurrency, make writes idempotent with `ON CONFLICT ... RETURNING`, and evolve live schemas without taking a table-wide lock outage.",
      groups: [
        {
          title: "Concurrency, Upserts & Idempotency",
          snippets: [
            {
              title: "Idempotent UPSERT + Atomic Conditional Update + SKIP LOCKED Queue",
              lang: "sql",
              code: `-- 1. Upsert avoiding no-op WAL/dead-tuple churn:
INSERT INTO products (sku, price_cents) VALUES ($1, $2)
ON CONFLICT (sku) DO UPDATE
SET price_cents = EXCLUDED.price_cents
WHERE products.price_cents IS DISTINCT FROM EXCLUDED.price_cents
RETURNING sku, price_cents;

-- 2. Atomic inventory decrement (no read-then-write TOCTOU race):
UPDATE inventory SET stock = stock - $2
WHERE sku = $1 AND stock >= $2
RETURNING sku, stock;

-- 3. Non-blocking job worker dequeue (FOR UPDATE SKIP LOCKED):
WITH next_job AS (
  SELECT id FROM jobs
  WHERE status = 'queued' AND run_at <= NOW()
  ORDER BY run_at, id LIMIT 1
  FOR UPDATE SKIP LOCKED
)
UPDATE jobs j SET status = 'running', attempts = j.attempts + 1
FROM next_job WHERE j.id = next_job.id
RETURNING j.id, j.payload;`,
            },
            {
              title: "Zero-Downtime Expand & Contract Migrations",
              lang: "sql",
              added: true,
              desc: "Never run plain `CREATE INDEX`, volatile `NOT NULL`, or `ALTER TABLE` without `lock_timeout` on a busy table. Remember `ALTER TABLE`'s queued `ACCESS EXCLUSIVE` lock blocks ALL incoming `SELECT` queries behind a long read!",
              code: `SET lock_timeout = '2s'; -- fail fast instead of piling up app queries behind ACCESS EXCLUSIVE!

-- 1. Live index creation without blocking reads/writes:
CREATE INDEX CONCURRENTLY orders_user_created_idx ON orders (user_id, created_at DESC);

-- 2. Add NOT NULL constraint in 2 safe steps (avoid long table rewrite/lock):
ALTER TABLE orders ADD CONSTRAINT orders_country_nn CHECK (country IS NOT NULL) NOT VALID;
-- (Backfill existing NULLs in batches of 5,000...)
ALTER TABLE orders VALIDATE CONSTRAINT orders_country_nn; -- SHARE UPDATE EXCLUSIVE (allows R/W!)`,
              warn: "In PostgreSQL 11+, `ADD COLUMN col TEXT DEFAULT 'x'` is instant metadata-only; however `ADD CONSTRAINT ... CHECK ...` without `NOT VALID` scans the whole table holding `ACCESS EXCLUSIVE`!",
            },
          ],
          tables: [
            {
              title: "PostgreSQL MVCC Isolation Levels & Anomalies",
              columns: ["Isolation Level", "Dirty Read", "Non-Repeatable Read", "Phantom Read", "Write Skew / Lost Update"],
              rows: [
                ["**READ COMMITTED** *(PG Default)*", "Impossible", "Possible (new snapshot per statement)", "Possible", "Lost update possible without atomic `UPDATE` or `FOR UPDATE`"],
                ["**REPEATABLE READ** *(PG Snapshot)*", "Impossible", "Prevented (snapshot per TX)", "Prevented (PG MVCC prevents phantoms too!)", "Write skew still possible; concurrent update on same row raises `40001` (`serialization_failure`) -> retry TX"],
                ["**SERIALIZABLE** *(SSI)*", "Impossible", "Prevented", "Prevented", "Fully prevented via Predicate Locks; app MUST retry on SQLSTATE `40001`"],
              ],
            },
          ],
        },
      ],
    },
    {
      id: "explain-triage",
      title: "08 · EXPLAIN (ANALYZE, BUFFERS), Indexing & Incident Triage",
      intro:
        "**Phases 2 & 5**: verify query plans quantitatively with `EXPLAIN (ANALYZE, BUFFERS)`, design composite/covering indexes, and execute a crisp **PostgreSQL outage triage runbook** in SDE-2 interviews.",
      groups: [
        {
          title: "Query Plans & Production Incident Drills",
          snippets: [
            {
              title: "Reading EXPLAIN (ANALYZE, BUFFERS) + Composite Index Rule",
              lang: "sql",
              desc: "Composite B-tree order rule: **Equality columns (`=`) first, Sort/Range columns (`>`, `BETWEEN`, `ORDER BY`) last**, then `INCLUDE (...)` for covering **Index Only Scans**.",
              code: `-- Composite Index Rule: (user_id [=], status [=], created_at DESC [range/sort]) INCLUDE (total_cents)
CREATE INDEX CONCURRENTLY orders_hot_idx
  ON orders (user_id, status, created_at DESC)
  INCLUDE (total_cents)
  WHERE deleted_at IS NULL; -- partial index excludes soft-deleted bloat!

EXPLAIN (ANALYZE, BUFFERS)
SELECT id, created_at, total_cents
FROM orders
WHERE user_id = 42 AND status = 'paid' AND deleted_at IS NULL
ORDER BY created_at DESC
LIMIT 20;
-- Check: 1. Actual rows vs estimated rows (if 100x off -> run ANALYZE orders)
--        2. Buffers: shared hit (RAM) vs read (disk)
--        3. Heap Fetches: 0 on Index Only Scan (stale if autovacuum lags)`,
            },
            {
              title: "Incident Triage SQL: 'API Latency Spiked 10x' or 'Table Locked'",
              lang: "sql",
              added: true,
              desc: "Run these 4 diagnostic queries in order during live incidents or interview triage drills (`pg_stat_activity` -> locks -> bloat/vacuum -> replication lag).",
              code: `-- 1. Active slow queries & exact lock blockers:
SELECT pid, state, wait_event_type, wait_event,
       NOW() - query_start AS duration,
       pg_blocking_pids(pid) AS blocked_by,
       LEFT(query, 120) AS query
FROM pg_stat_activity
WHERE state != 'idle'
ORDER BY duration DESC;

-- 2. Inspect dead-tuple bloat & autovacuum lag (stale stats cause bad plans!):
SELECT relname, n_live_tup, n_dead_tup, last_autovacuum, last_autoanalyze
FROM pg_stat_user_tables
ORDER BY n_dead_tup DESC LIMIT 10;

-- 3. Check replica replay lag (bytes / seconds behind primary):
SELECT client_addr, state,
       pg_wal_lsn_diff(pg_current_wal_lsn(), replay_lsn) AS lag_bytes,
       replay_lag
FROM pg_stat_replication;`,
            },
          ],
          tables: [
            {
              title: "PostgreSQL Join Algorithms (What the Planner Picks)",
              columns: ["Join Type", "How It Works", "When Best / Red Flag"],
              rows: [
                ["**Nested Loop**", "For each outer row, look up matching inner row (usually via index)", "Fast when outer set is tiny (`< 1,000` rows) + inner column indexed. Catastrophic if outer estimate was `5` but actual is `500,000`!"],
                ["**Hash Join**", "Build in-memory hash table of smaller input (`work_mem`), probe with larger input", "Default winner for unsorted medium/large equi-joins (`=`). Slow if hash spills to temp disk (`Batches > 1`)"],
                ["**Merge Join**", "Walk two inputs already sorted on join key (via index or Sort)", "Great for huge pre-sorted inputs or non-hashable conditions, and preserves sort order for downstream `ORDER BY`"],
              ],
            },
          ],
        },
      ],
    },
  ],
};
