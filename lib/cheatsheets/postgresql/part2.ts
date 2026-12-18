import type { CheatSection } from "@/lib/cheatsheets/types";

export const pgSectionsPart2: CheatSection[] = [
  {
    id: "full-text-search",
    title: "Full Text Search",
    groups: [
      {
        title: "Full Text Search",
        snippets: [
          {
            title: "Match documents against a query",
            lang: "sql",
            desc: "to_tsvector splits text into normalized lexemes: stop words such as the disappear and words are reduced to their stems, so foxes matches fox. websearch_to_tsquery accepts what users type into a search box, with quotes, minus and or, and never raises a syntax error.",
            code: `SELECT to_tsvector('english', 'The quick brown foxes jumped');
SELECT to_tsvector('english', 'foxes jumping') @@ to_tsquery('english', 'fox & jump');
SELECT websearch_to_tsquery('english', '"oak desk" -pine or walnut');   -- search box syntax`,
            output: `             to_tsvector
--------------------------------------
 'brown':3 'fox':4 'jump':5 'quick':2
(1 row)`,
          },
          {
            title: "A searchable column with a GIN index",
            lang: "sql",
            code: `ALTER TABLE articles ADD COLUMN search tsvector
  GENERATED ALWAYS AS (setweight(to_tsvector('english', coalesce(title, '')), 'A') ||
                       setweight(to_tsvector('english', coalesce(body, '')), 'B')) STORED;
CREATE INDEX ON articles USING gin (search);

SELECT id, title, ts_rank(search, q) AS rank
FROM articles, websearch_to_tsquery('english', 'postgres vacuum') q
WHERE search @@ q
ORDER BY rank DESC LIMIT 10;`,
            output: ` id  |             title             |  rank
-----+-------------------------------+--------
 118 | Tuning autovacuum on Postgres | 0.9148
 204 | VACUUM FULL versus pg_repack  | 0.6079
(2 rows)`,
          },
          {
            title: "Highlight the matches",
            lang: "sql",
            desc: "ts_headline re-parses the original text, so it is slow; run it only on the few rows you display, after ranking and LIMIT, never across the whole table. Escape the result before inserting it into HTML, since the document text itself may contain markup.",
            code: `SELECT ts_headline('english', body, websearch_to_tsquery('english', 'vacuum'),
                   'StartSel=<mark>, StopSel=</mark>, MaxWords=30, MinWords=10')
FROM articles WHERE id = 118;`,
          },
          {
            title: "Prefix and phrase search",
            lang: "sql",
            desc: ":* matches every lexeme starting with the prefix, which powers autocomplete boxes. <-> means followed by, and <N> means N positions later, so phrase search respects word order that plain & ignores.",
            code: `SELECT title FROM articles WHERE search @@ to_tsquery('english', 'postg:*');          -- prefix: search as you type
SELECT title FROM articles WHERE search @@ phraseto_tsquery('english', 'point in time recovery');
SELECT to_tsquery('english', 'logical <-> replication'), to_tsquery('english', 'vacuum <2> table');`,
            output: `      to_tsquery      |     to_tsquery
----------------------+---------------------
 'logic' <-> 'replic' | 'vacuum' <2> 'tabl'
(1 row)`,
          },
          {
            title: "Text search configurations and debugging",
            added: true,
            lang: "sql",
            desc: "The configuration decides the stemmer and stop words. Index and query with the same configuration, or the lexemes will not match. ts_debug shows how each token was classified and which dictionary turned it into a lexeme; 'simple' only lowercases, which suits names, codes and mixed-language text.",
            code: `SHOW default_text_search_config;                       -- pg_catalog.english
SELECT cfgname FROM pg_ts_config;                       -- available configurations
SELECT * FROM ts_debug('english', 'Running PostgreSQL 17');
SELECT to_tsvector('simple', 'Running Foxes');           -- 'foxes':2 'running':1 (no stemming)`,
          },
        ],
      },
      {
        title: "Fuzzy Matching",
        snippets: [
          {
            title: "Trigrams: typo tolerant search and fast ILIKE",
            lang: "sql",
            desc: "pg_trgm breaks strings into three character pieces and compares how many they share, which tolerates typos in names and product titles where full text search, built for words, does not. Its GIN index also accelerates LIKE and ILIKE with leading wildcards and regular expression searches.",
            code: `CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX ON customers USING gin (name gin_trgm_ops);
SELECT name, similarity(name, 'Jonh Smiht') AS score
FROM customers WHERE name % 'Jonh Smiht' ORDER BY score DESC LIMIT 5;
SELECT * FROM customers WHERE name ILIKE '%smith%';     -- the same index serves this`,
            output: `    name    |   score
------------+------------
 John Smith |      0.375
 Jon Smythe | 0.29411766
(2 rows)`,
          },
          {
            title: "Ignore accents",
            lang: "sql",
            code: `CREATE EXTENSION IF NOT EXISTS unaccent;
SELECT unaccent('Brașov, Timișoara, São Paulo');
CREATE TEXT SEARCH CONFIGURATION ro_unaccent (COPY = simple);
ALTER TEXT SEARCH CONFIGURATION ro_unaccent ALTER MAPPING FOR hword, hword_part, word WITH unaccent, simple;`,
            output: `           unaccent
------------------------------
 Brasov, Timisoara, Sao Paulo
(1 row)`,
          },
        ],
      },
    ],
  },
  {
    id: "indexes",
    title: "Indexes",
    groups: [
      {
        title: "Create the Right Index",
        snippets: [
          {
            title: "B-tree basics and multicolumn order",
            lang: "sql",
            desc: "A multicolumn B-tree is sorted by the first column, then the second within it, so equality columns go first and the range or ORDER BY column last. Before 18, a condition on only the second column usually could not use the index; the skip scan added in 18 helps when the leading column has few distinct values, but the right column order is still the reliable fix.",
            code: `CREATE INDEX CONCURRENTLY orders_customer_created_idx ON orders (customer_id, created_at DESC);
-- serves: WHERE customer_id = ?                     (leftmost column)
-- serves: WHERE customer_id = ? ORDER BY created_at DESC LIMIT 10
-- serves: WHERE customer_id = ? AND created_at >= ?
-- 18+ can also skip scan it for: WHERE created_at >= ? (few distinct customer_id values)

CREATE UNIQUE INDEX CONCURRENTLY customers_email_key ON customers (lower(email));`,
          },
          {
            title: "CONCURRENTLY: build and drop indexes on a live table",
            lang: "sql",
            since: 12,
            desc: "A plain CREATE INDEX blocks every INSERT, UPDATE and DELETE on the table until it finishes. CONCURRENTLY scans the table twice and waits for older transactions, taking longer but letting writes continue. It cannot run inside a transaction block, and if it fails it leaves an INVALID index behind that you must drop and create again.",
            warn: "A failed CREATE INDEX CONCURRENTLY leaves an INVALID index that still slows writes: drop it and build again.",
            code: `CREATE INDEX CONCURRENTLY orders_status_idx ON orders (status);
DROP INDEX CONCURRENTLY IF EXISTS orders_old_idx;
REINDEX INDEX CONCURRENTLY orders_status_idx;       -- 12+: rebuild a bloated index online
SELECT indexrelid::regclass FROM pg_index WHERE NOT indisvalid;   -- leftovers from failed builds`,
            output: `    indexrelid
-------------------
 orders_status_idx
(1 row)`,
          },
          {
            title: "Partial, expression and covering indexes",
            lang: "sql",
            desc: "A partial index is smaller and faster when queries always filter on the same condition, and a partial unique index enforces rules such as one active row per user. An expression index only serves queries that use exactly the same expression. Casting timestamptz to date depends on the TimeZone setting, so PostgreSQL rejects it in an index; index (created_at AT TIME ZONE 'UTC')::date instead.",
            code: `CREATE INDEX ON jobs (run_at) WHERE status = 'queued';                   -- only the rows you query
CREATE INDEX ON customers (lower(email));                               -- matches WHERE lower(email) = ?
CREATE INDEX ON orders ((created_at::date));                             -- error for timestamptz: not immutable
CREATE INDEX ON orders (customer_id) INCLUDE (total, status);           -- 11+: index only scans
CREATE UNIQUE INDEX ON subscriptions (user_id) WHERE cancelled_at IS NULL;   -- one active subscription each`,
          },
          {
            title: "Index-only scans and the visibility map",
            added: true,
            lang: "sql",
            desc: "An index-only scan can skip the table only for pages the visibility map marks all-visible; for every other page it must still visit the heap to check the row is visible, which shows up as Heap Fetches in EXPLAIN ANALYZE. VACUUM sets those bits, so tables that are written constantly and vacuumed rarely get little benefit from covering indexes.",
            code: `EXPLAIN (ANALYZE) SELECT customer_id, total FROM orders WHERE customer_id = 12;
--  Index Only Scan using orders_customer_id_total_idx on orders ...
--    Heap Fetches: 0            -- high numbers mean the visibility map is stale

CREATE EXTENSION IF NOT EXISTS pg_visibility;
SELECT * FROM pg_visibility_map_summary('orders');     -- all_visible vs all_frozen pages
VACUUM orders;                                          -- refreshes the visibility map`,
          },
        ],
      },
      {
        title: "Beyond B-tree",
        snippets: [
          {
            title: "BRIN for append only time series",
            lang: "sql",
            desc: "BRIN stores only the minimum and maximum value for each block range, so it is thousands of times smaller than a B-tree. It works when the physical row order follows the column, as with append only logs keyed by time, and becomes useless when rows are updated or inserted out of order.",
            code: `CREATE INDEX events_created_brin ON events USING brin (created_at) WITH (pages_per_range = 64);
SELECT pg_size_pretty(pg_relation_size('events_created_brin')) AS brin,
       pg_size_pretty(pg_relation_size('events_created_at_idx')) AS btree;`,
            output: ` brin  |  btree
-------+---------
 48 kB | 2140 MB
(1 row)`,
          },
          {
            title: "GIN vs GiST trade-offs",
            added: true,
            lang: "sql",
            desc: "GIN is an inverted index: fast lookups for 'contains' queries on jsonb, arrays, tsvector and trigrams, but slower and larger to build and update (pending-list inserts with fastupdate). GiST is a lossy, balanced tree: smaller and cheaper to update, supports ranges, geometry, nearest-neighbour ORDER BY <-> and exclusion constraints, but lookups recheck rows. Prefer GIN for read-heavy search, GiST for ranges, spatial data and write-heavy text.",
            code: `CREATE INDEX ON docs USING gin (data jsonb_path_ops);         -- smaller GIN, supports @> only
CREATE INDEX ON docs USING gin (tags);                          -- arrays: @>, &&
CREATE INDEX ON articles USING gist (search);                   -- tsvector: cheaper writes, slower reads
CREATE INDEX ON places USING gist (location);                   -- ORDER BY location <-> point '(0,0)'
ALTER INDEX docs_data_idx SET (fastupdate = off);               -- predictable GIN insert latency

CREATE EXTENSION IF NOT EXISTS btree_gist;
ALTER TABLE bookings ADD EXCLUDE USING gist (room_id WITH =, during WITH &&);   -- no overlapping bookings`,
          },
        ],
        tables: [
          {
            title: "Which index type for which query",
            columns: ["Type", "Good for", "Example"],
            rows: [
              ["B-tree", "=, <, >, BETWEEN, ORDER BY, LIKE 'abc%'", "CREATE INDEX ON orders (created_at)"],
              ["GIN", "arrays, jsonb, full text, trigrams", "CREATE INDEX ON docs USING gin (search)"],
              ["GiST", "ranges, geometry, exclusion constraints, nearest neighbour", "CREATE INDEX ON bookings USING gist (during)"],
              ["SP-GiST", "points, IP ranges, non balanced data", "CREATE INDEX ON hosts USING spgist (ip inet_ops)"],
              ["BRIN", "huge tables whose rows are stored roughly in column order", "CREATE INDEX ON events USING brin (created_at)"],
              ["Hash", "= only", "CREATE INDEX ON sessions USING hash (token)"],
            ],
          },
        ],
      },
      {
        title: "Keep Indexes Honest",
        snippets: [
          {
            title: "Unused and oversized indexes",
            lang: "sql",
            desc: "Every index slows every write to its table and takes memory in shared_buffers. idx_scan counts since the statistics were last reset, and only on this server, so check replicas too before dropping an index that reports zero scans on the primary.",
            code: `SELECT s.relname AS table, s.indexrelname AS index, s.idx_scan,
       pg_size_pretty(pg_relation_size(s.indexrelid)) AS size
FROM pg_stat_user_indexes s
JOIN pg_index i ON i.indexrelid = s.indexrelid
WHERE s.idx_scan = 0 AND NOT i.indisunique AND NOT i.indisprimary
ORDER BY pg_relation_size(s.indexrelid) DESC;`,
            output: ` table  |       index        | idx_scan |  size
--------+--------------------+----------+--------
 orders | orders_status_idx  |        0 | 312 MB
 events | events_payload_idx |        0 | 88 MB
(2 rows)`,
          },
          {
            title: "Duplicate indexes",
            lang: "sql",
            code: `SELECT indrelid::regclass AS table, array_agg(indexrelid::regclass) AS duplicates
FROM pg_index
GROUP BY indrelid, indkey::text, indclass::text, coalesce(indexprs::text, ''), coalesce(indpred::text, '')
HAVING count(*) > 1;`,
          },
          {
            title: "Index bloat, roughly",
            lang: "sql",
            desc: "A freshly built B-tree has leaf pages about 90 percent full. After many updates and deletes, density can fall to half, so the index is twice the size it needs to be and caches worse. REINDEX CONCURRENTLY rebuilds it without blocking writes.",
            code: `CREATE EXTENSION IF NOT EXISTS pgstattuple;
SELECT avg_leaf_density, leaf_fragmentation FROM pgstatindex('orders_customer_created_idx');`,
            output: ` avg_leaf_density | leaf_fragmentation
------------------+--------------------
            48.32 |              31.05
(1 row)`,
          },
        ],
      },
    ],
  },
  {
    id: "explain-tuning",
    title: "EXPLAIN & Tuning",
    groups: [
      {
        title: "Read a Plan",
        snippets: [
          {
            title: "EXPLAIN and EXPLAIN ANALYZE",
            lang: "sql",
            desc: "cost is in arbitrary planner units, first to return the first row and then all rows; rows is the estimate. With ANALYZE, actual time is in milliseconds per loop and rows is per loop too, so multiply by loops. From 18, BUFFERS is on by default with ANALYZE, actual rows show decimals, and index scans report Index Searches.",
            warn: "EXPLAIN ANALYZE really executes the statement: wrap INSERT, UPDATE and DELETE in BEGIN ... ROLLBACK.",
            code: `EXPLAIN SELECT * FROM orders WHERE customer_id = 12;                         -- estimated plan only
EXPLAIN (ANALYZE, BUFFERS) SELECT * FROM orders WHERE customer_id = 12;      -- runs it, real numbers
EXPLAIN (ANALYZE, BUFFERS, VERBOSE, SETTINGS) SELECT ...;
BEGIN; EXPLAIN ANALYZE DELETE FROM orders WHERE id = 1; ROLLBACK;            -- ANALYZE executes writes`,
            output: `                                                                QUERY PLAN
-------------------------------------------------------------------------------------------------------------------------------------------
 Index Scan using orders_customer_created_idx on orders  (cost=0.43..38.12 rows=31 width=64) (actual time=0.021..0.058 rows=29.00 loops=1)
   Index Cond: (customer_id = 12)
   Buffers: shared hit=33
   Index Searches: 1
 Planning Time: 0.118 ms
 Execution Time: 0.081 ms
(6 rows)`,
          },
          {
            title: "What to look for in a plan",
            lang: "sql",
            desc: "Check a plan for the usual suspects: sequential scans that discard most rows, sorts and hashes that spill to disk, estimates that are off by more than ten times, nested loops over sequential scans, missing parallel workers and index only scans with stale visibility maps. Then find the step that took the most time on its own: a node's actual time includes its children, so subtract them, and multiply per-loop numbers by loops.",
            code: `EXPLAIN (ANALYZE, BUFFERS) SELECT c.id, sum(o.total)
FROM customers c JOIN orders o ON o.customer_id = c.id
WHERE o.created_at >= '2026-01-01' GROUP BY c.id ORDER BY 2 DESC;
-- compare estimated rows= with actual rows=, look for "external merge", "Batches: 4",
-- "Rows Removed by Filter" and high "Heap Fetches"`,
          },
        ],
        tables: [
          {
            title: "The node types, in plain words",
            columns: ["Node", "Means", "Worry when"],
            rows: [
              ["Seq Scan", "reads the whole table", "the table is large and Rows Removed by Filter is huge"],
              ["Index Scan", "walks the index, fetches each row", "it returns a large share of the table"],
              ["Index Only Scan", "answers from the index alone", "Heap Fetches is high: VACUUM the table"],
              ["Bitmap Heap Scan", "collects matching pages, then reads them in order", "lossy blocks appear: raise work_mem"],
              ["Nested Loop", "for each outer row, look up the inner side", "the inner side is a Seq Scan with many loops"],
              ["Hash Join", "builds a hash of one side", "Batches is above 1: work_mem too small"],
              ["Merge Join", "walks two sorted inputs", "an explicit Sort feeds it on a big input"],
              ["Sort", "sorts in memory or on disk", "Sort Method: external merge"],
            ],
          },
        ],
      },
      {
        title: "Find the Slow Queries",
        snippets: [
          {
            title: "pg_stat_statements: the most expensive queries",
            lang: "sql",
            tag: "pg_stat_statements",
            desc: "Sort by total time, not mean time: a 2 ms query run a million times costs more than a 2 second report run twice a day. pg_stat_statements normalizes constants into $1 placeholders so repeated queries group together; it is the first thing to install on any server you care about.",
            code: `-- postgresql.conf: shared_preload_libraries = 'pg_stat_statements'   (restart)
CREATE EXTENSION IF NOT EXISTS pg_stat_statements;
SELECT round(total_exec_time::numeric / 1000, 1) AS total_s, calls,
       round(mean_exec_time::numeric, 2) AS mean_ms, rows,
       round(100 * shared_blks_hit::numeric / nullif(shared_blks_hit + shared_blks_read, 0), 1) AS hit_pct,
       left(query, 60) AS query
FROM pg_stat_statements ORDER BY total_exec_time DESC LIMIT 5;
SELECT pg_stat_statements_reset();`,
            output: ` total_s | calls  | mean_ms |  rows  | hit_pct |                            query
---------+--------+---------+--------+---------+--------------------------------------------------------------
  1840.2 | 912044 |    2.02 | 912044 |    99.8 | SELECT * FROM orders WHERE customer_id = $1 ORDER BY created
   611.9 |    288 | 2124.62 |    288 |    41.3 | SELECT date_trunc($1, created_at), sum(total) FROM orders GR
(2 rows)`,
          },
          {
            title: "pg_stat_statements: slowest per call, jittery, and targeted resets",
            added: true,
            lang: "sql",
            tag: "pg_stat_statements",
            desc: "Mean time finds queries that hurt individual users; a high stddev relative to the mean points at plan flips or lock waits. Since 12 you can reset a single query by queryid instead of wiping all statistics, and since 14 pg_stat_statements_info shows when the last full reset happened and how many entries were evicted.",
            code: `SELECT queryid, calls, round(mean_exec_time::numeric, 1) AS mean_ms,
       round(stddev_exec_time::numeric, 1) AS stddev_ms, left(query, 60) AS query
FROM pg_stat_statements WHERE calls > 50
ORDER BY mean_exec_time DESC LIMIT 10;

SELECT pg_stat_statements_reset(0, 0, 4207583311251093126);   -- userid, dbid, queryid (0 = any)
SELECT dealloc, stats_reset FROM pg_stat_statements_info;      -- 14+`,
          },
          {
            title: "Log slow queries and their plans",
            lang: "sql",
            desc: "auto_explain writes the plan of every statement slower than the threshold to the server log, which catches the queries that are only slow with production data or parameters. log_analyze adds real row counts and timings at a small overhead on every query.",
            code: `ALTER SYSTEM SET log_min_duration_statement = '500ms';
ALTER SYSTEM SET auto_explain.log_min_duration = '1s';
ALTER SYSTEM SET session_preload_libraries = 'auto_explain';
ALTER SYSTEM SET auto_explain.log_analyze = on;
SELECT pg_reload_conf();`,
          },
          {
            title: "Prepared statements and the plan cache",
            lang: "sql",
            desc: "After five executions PostgreSQL may switch a prepared statement to a generic plan that ignores the parameter value, which is bad for skewed data where one customer has millions of orders and most have ten. plan_cache_mode lets you force custom or generic plans per session or role when a driver's prepared statements behave differently from your psql tests.",
            code: `PREPARE by_customer(bigint) AS SELECT * FROM orders WHERE customer_id = $1;
EXECUTE by_customer(12);
EXPLAIN EXECUTE by_customer(12);
SET plan_cache_mode = force_custom_plan;     -- 12+: always plan with the actual value
DEALLOCATE by_customer;`,
          },
          {
            title: "Progress of long running maintenance",
            lang: "sql",
            code: `SELECT relid::regclass, phase, round(100.0 * blocks_done / nullif(blocks_total, 0), 1) AS pct
FROM pg_stat_progress_create_index;              -- CREATE INDEX and REINDEX
SELECT relid::regclass, phase, round(100.0 * sample_blks_scanned / nullif(sample_blks_total, 0), 1) AS pct
FROM pg_stat_progress_analyze;`,
            output: ` relid  |             phase              | pct
--------+--------------------------------+------
 orders | building index: scanning table | 63.8
(1 row)`,
          },
        ],
      },
      {
        title: "Help the Planner",
        snippets: [
          {
            title: "Statistics: ANALYZE, targets and extended statistics",
            lang: "sql",
            desc: "The planner estimates rows from per column statistics and assumes columns are independent, so WHERE city = 'Cluj' AND zip = '400001' is underestimated by the size of the correlation. CREATE STATISTICS teaches it about such dependencies. Bad estimates are behind most bad plans, so fix estimates before reaching for planner settings.",
            code: `ANALYZE orders;
ALTER TABLE orders ALTER COLUMN status SET STATISTICS 1000;     -- more detail for a skewed column
CREATE STATISTICS orders_city_zip (dependencies, ndistinct) ON city, zip FROM addresses;
ANALYZE addresses;
SELECT attname, n_distinct, most_common_vals FROM pg_stats WHERE tablename = 'orders' AND attname = 'status';`,
            output: ` attname | n_distinct |      most_common_vals
---------+------------+-----------------------------
 status  |          4 | {shipped,paid,refunded,new}
(1 row)`,
          },
          {
            title: "Test a plan by switching things off, in one session only",
            lang: "sql",
            desc: "The enable_ settings do not forbid a plan type; they add a huge cost to it, which is useful to compare the chosen plan with the alternative. Never set them globally as a fix. PostgreSQL has no query hints in core; the pg_hint_plan extension adds them, and 19 adds pg_plan_advice for stabilizing plans.",
            code: `SET enable_seqscan = off;         -- would it use the index if forced to?
SET enable_nestloop = off;
SET work_mem = '256MB';           -- would the sort fit in memory?
SET random_page_cost = 1.1;       -- SSD storage
EXPLAIN (ANALYZE, BUFFERS) SELECT ...;
RESET ALL;`,
          },
        ],
      },
    ],
  },
  {
    id: "vacuum",
    title: "VACUUM & Autovacuum",
    groups: [
      {
        title: "Why VACUUM Exists",
        snippets: [
          {
            title: "MVCC, WAL and checkpoints: the mental model",
            added: true,
            lang: "sql",
            desc: "Every row version carries xmin (the transaction that created it) and xmax (the one that deleted or replaced it). Each statement or transaction sees a snapshot: versions committed before it started and not yet deleted from its point of view. That is why readers never block writers, and why old versions linger until VACUUM removes them. Every change is first written to the write-ahead log (WAL); data pages are flushed later, and a checkpoint marks the point from which crash recovery replays WAL.",
            code: `SELECT xmin, xmax, ctid, * FROM orders WHERE id = 1;   -- hidden system columns
SELECT pg_current_xact_id(), pg_current_snapshot();     -- 13+: my xid and snapshot
UPDATE orders SET status = 'paid' WHERE id = 1;
SELECT xmin, xmax, ctid FROM orders WHERE id = 1;       -- new xmin and ctid: a new row version
SELECT pg_current_wal_lsn();                            -- current position in the WAL`,
          },
          {
            title: "Dead rows and what VACUUM does",
            lang: "sql",
            desc: "An UPDATE in PostgreSQL writes a new row version and marks the old one dead; a DELETE only marks it. VACUUM makes the space of dead versions reusable, updates the visibility map for index only scans and freezes old rows. Plain VACUUM does not shrink the file and runs alongside normal traffic; autovacuum does it for you when it is not held back.",
            code: `SELECT relname, n_live_tup, n_dead_tup,
       round(100.0 * n_dead_tup / nullif(n_live_tup + n_dead_tup, 0), 1) AS dead_pct,
       last_autovacuum, last_autoanalyze
FROM pg_stat_user_tables ORDER BY n_dead_tup DESC LIMIT 5;
VACUUM (VERBOSE, ANALYZE) orders;`,
            output: ` relname  | n_live_tup | n_dead_tup | dead_pct |      last_autovacuum
----------+------------+------------+----------+----------------------------
 sessions |      84012 |     912440 |     91.6 | 2026-09-22 03:14:09.112+00
 orders   |    1204331 |      61220 |      4.8 | 2026-09-29 09:48:51.402+00
(2 rows)`,
          },
          {
            title: "VACUUM FULL versus online alternatives",
            lang: "sql",
            desc: "VACUUM FULL and CLUSTER build a new copy of the table and lock it against reads and writes until done, which on a large table is an outage. pg_repack and pg_squeeze do the same rewrite while the table stays usable. PostgreSQL 19 adds a REPACK command that replaces both, and REPACK ... CONCURRENTLY rebuilds without the long lock; reviewers flagged the concurrent option as at risk late in the beta, so check the final 19 release notes.",
            warn: "VACUUM FULL and CLUSTER hold an ACCESS EXCLUSIVE lock for the whole rewrite: on a large table that is an outage.",
            code: `VACUUM FULL orders;                         -- rewrites the table compactly; ACCESS EXCLUSIVE lock throughout
CLUSTER orders USING orders_customer_created_idx;   -- rewrite in index order; also locks
-- online, with an extension: pg_repack --table=orders --no-order -d shop`,
          },
        ],
      },
      {
        title: "Tune Autovacuum",
        snippets: [
          {
            title: "Per table settings for big, busy tables",
            lang: "sql",
            desc: "By default autovacuum starts when dead rows exceed 20 percent of the table, which for a 500 million row table means 100 million dead rows first. Lowering the scale factor per table makes it run earlier and finish faster. Raising the cost limit lets it work harder on modern disks instead of throttling itself.",
            code: `ALTER TABLE events SET (autovacuum_vacuum_scale_factor = 0.01, autovacuum_vacuum_threshold = 10000);
ALTER TABLE events SET (autovacuum_analyze_scale_factor = 0.02);
ALTER TABLE events SET (autovacuum_vacuum_insert_scale_factor = 0.05);   -- 13+: insert only tables too
-- postgresql.conf, for the whole server
autovacuum_max_workers = 5
autovacuum_vacuum_cost_limit = 2000        -- default -1 uses vacuum_cost_limit (200): too slow for SSDs
autovacuum_naptime = 30s`,
          },
          {
            title: "What is autovacuum doing right now",
            lang: "sql",
            code: `SELECT p.pid, p.relid::regclass AS table, p.phase,
       round(100.0 * p.heap_blks_scanned / nullif(p.heap_blks_total, 0), 1) AS pct,
       now() - a.xact_start AS running
FROM pg_stat_progress_vacuum p JOIN pg_stat_activity a USING (pid);`,
            output: `  pid  | table  |     phase     | pct  | running
-------+--------+---------------+------+----------
 51022 | events | scanning heap | 38.2 | 00:04:12
(1 row)`,
          },
          {
            title: "What stops VACUUM from cleaning up",
            lang: "sql",
            desc: "VACUUM can only remove row versions that no running transaction could still see. One session idle in transaction for six hours, an abandoned replication slot, a forgotten prepared transaction or a replica with hot_standby_feedback running a long query holds that horizon back for the whole cluster, and dead rows pile up in every table.",
            code: `SELECT pid, usename, state, now() - xact_start AS age, left(query, 50) AS query
FROM pg_stat_activity WHERE xact_start IS NOT NULL ORDER BY xact_start LIMIT 5;
SELECT slot_name, active, age(xmin) AS xmin_age FROM pg_replication_slots;
SELECT gid, prepared, owner FROM pg_prepared_xacts;`,
          },
        ],
      },
      {
        title: "Transaction ID Wraparound",
        snippets: [
          {
            title: "How far from wraparound is each database",
            lang: "sql",
            desc: "Transaction ids are 32 bits, so every row must eventually be frozen by VACUUM before its id is two billion transactions old. Autovacuum starts aggressive anti wraparound vacuums at autovacuum_freeze_max_age (200 million by default). If they cannot keep up, PostgreSQL finally stops accepting writes to protect the data, so alert well before 50 percent.",
            code: `SELECT datname, age(datfrozenxid) AS xid_age,
       round(100.0 * age(datfrozenxid) / 2147483648, 1) AS pct_to_wraparound
FROM pg_database ORDER BY 2 DESC;
SELECT relname, age(relfrozenxid) FROM pg_class WHERE relkind = 'r' ORDER BY 2 DESC LIMIT 5;`,
            output: ` datname  |  xid_age  | pct_to_wraparound
----------+-----------+-------------------
 shop     | 612044181 |              28.5
 postgres |  48213410 |               2.2
(2 rows)`,
          },
          {
            title: "HOT updates and fillfactor",
            lang: "sql",
            desc: "A heap only tuple (HOT) update puts the new row version on the same page and skips updating indexes, which is much cheaper, but only when no indexed column changed and the page has free space. A lower fillfactor on frequently updated tables leaves that space; an index on a column that changes on every update prevents HOT entirely.",
            code: `SELECT relname, n_tup_upd, n_tup_hot_upd, round(100.0 * n_tup_hot_upd / nullif(n_tup_upd, 0), 1) AS hot_pct
FROM pg_stat_user_tables ORDER BY n_tup_upd DESC LIMIT 5;
ALTER TABLE counters SET (fillfactor = 80);      -- leave room on each page for new row versions`,
          },
        ],
      },
    ],
  },
  {
    id: "server-config",
    title: "Server Config",
    groups: [
      {
        title: "Read and Change Settings",
        snippets: [
          {
            title: "SHOW, SET, ALTER SYSTEM, reload",
            lang: "sql",
            desc: "Settings apply in layers: postgresql.conf, then postgresql.auto.conf written by ALTER SYSTEM, then per database, per role and per role in database, then SET in the session. Some settings such as shared_buffers and max_connections only change on restart; most others take effect on reload.",
            code: `SHOW work_mem;
SET work_mem = '64MB';                                  -- this session
SET LOCAL work_mem = '256MB';                           -- this transaction only
ALTER SYSTEM SET work_mem = '32MB';                     -- writes postgresql.auto.conf
SELECT pg_reload_conf();
ALTER DATABASE shop SET statement_timeout = '30s';
ALTER ROLE reporting SET work_mem = '256MB';`,
            output: ` work_mem
----------
 4MB
(1 row)`,
          },
          {
            title: "Where a setting came from, and what needs a restart",
            lang: "sql",
            desc: "context tells you how a setting can change: postmaster needs a restart, sighup a reload, user and superuser can be set per session. shared_buffers is reported in 8 kB pages, so 16384 means 128 MB; the unit column says which unit the number is in.",
            code: `SELECT name, setting, unit, source, sourcefile, pending_restart
FROM pg_settings WHERE source NOT IN ('default', 'override') ORDER BY name;
SELECT name, setting, context FROM pg_settings WHERE name IN ('shared_buffers', 'work_mem', 'max_connections');
SELECT * FROM pg_file_settings WHERE error IS NOT NULL;      -- typos in the config files`,
            output: `      name       | setting |  context
-----------------+---------+------------
 max_connections |     100 | postmaster
 shared_buffers  |   16384 | postmaster
 work_mem        |    4096 | user
(3 rows)`,
          },
          {
            title: "Lock ALTER SYSTEM down",
            lang: "ini",
            since: 17,
            selfHosted: true,
            desc: "When Ansible, Kubernetes operators or Patroni own postgresql.conf, a superuser's ALTER SYSTEM writes settings into postgresql.auto.conf that silently override them. allow_alter_system = off makes ALTER SYSTEM fail instead; it is a guard rail, not a security boundary, since superusers can still change files.",
            code: `allow_alter_system = off                # postgresql.conf, 17+: configuration stays under config management
SHOW allow_alter_system;`,
          },
        ],
      },
      {
        title: "Managed PostgreSQL",
        snippets: [
          {
            title: "Habits that transfer to any managed service",
            lang: "sql",
            desc: "You do not get a real superuser, shell access, or the data directory on a managed service, so anything that reads server files, loads arbitrary extensions or edits pg_hba.conf goes through the provider's console instead. Cards marked self-hosted only need those powers and do not apply on managed services.",
            code: `SELECT current_setting('server_version'), current_setting('max_connections');
SELECT name, setting, source FROM pg_settings WHERE source <> 'default' ORDER BY name;
SELECT extname, extversion FROM pg_extension ORDER BY 1;
\\copy big_table TO 'big_table.csv' WITH (FORMAT csv, HEADER true)     -- instead of server side COPY`,
          },
        ],
        tables: [
          {
            title: "What changes on RDS, Cloud SQL and Azure",
            columns: ["Topic", "Amazon RDS and Aurora", "Google Cloud SQL", "Azure Flexible Server"],
            rows: [
              ["admin role", "rds_superuser", "cloudsqlsuperuser", "azure_pg_admin"],
              ["settings", "parameter groups", "database flags", "server parameters"],
              ["extensions", "SHOW rds.extensions lists the allowed ones", "fixed allow list in the docs", "allow list in azure.extensions"],
              ["server files, COPY FROM a path", "not available: use \\copy or aws_s3", "not available: use \\copy", "not available: use \\copy"],
              ["self-hosted only cards on this page", "do not apply", "do not apply", "do not apply"],
            ],
          },
        ],
      },
      {
        title: "The Settings That Matter",
        snippets: [
          {
            title: "Memory and I/O on a dedicated server",
            lang: "ini",
            desc: "The trap is work_mem: a complex query can use several multiples of it, once per sort and hash, and every connection can run such a query, so a large value times many connections can exhaust memory.",
            code: `shared_buffers = 4GB                # about 25% of RAM (restart)
effective_cache_size = 12GB         # about 75% of RAM: a planner hint, allocates nothing
work_mem = 32MB                     # per sort or hash node, per query, per connection
maintenance_work_mem = 1GB          # VACUUM, CREATE INDEX
random_page_cost = 1.1              # SSD; the default 4 assumes spinning disks
effective_io_concurrency = 200      # SSD
max_wal_size = 8GB                  # fewer, larger checkpoints
huge_pages = try                    # large shared_buffers`,
          },
          {
            title: "Checkpoints and WAL size",
            added: true,
            lang: "sql",
            desc: "A checkpoint flushes all dirty pages and lets old WAL be recycled. They happen every checkpoint_timeout or when max_wal_size worth of WAL has accumulated, whichever comes first. Checkpoints requested by WAL volume (num_requested) rather than the timer mean max_wal_size is too small for the write load, causing write spikes and extra full-page writes. A manual CHECKPOINT is useful before a planned shutdown or a base backup.",
            code: `SHOW checkpoint_timeout;                  -- 5min default; 15min is common on busy servers
SHOW max_wal_size;                        -- 1GB default
SHOW checkpoint_completion_target;        -- 0.9: spread the writes over the interval
SELECT num_timed, num_requested, write_time, sync_time
FROM pg_stat_checkpointer;                -- 17+; older: pg_stat_bgwriter.checkpoints_timed / _req
SELECT pg_size_pretty(sum(size)) AS wal_on_disk FROM pg_ls_waldir();
CHECKPOINT;                               -- force one now (superuser or pg_checkpoint role)`,
          },
          {
            title: "Connections and pooling",
            lang: "ini",
            desc: "Each PostgreSQL connection is a separate server process with its own memory, so thousands of mostly idle connections waste resources and slow snapshots. A pooler such as PgBouncer in transaction mode shares a few dozen server connections among thousands of clients; session state such as SET, temporary tables and session advisory locks does not survive between transactions in that mode.",
            code: `SELECT count(*), state FROM pg_stat_activity GROUP BY state;
SHOW max_connections;
-- pgbouncer.ini
[databases]
shop = host=127.0.0.1 port=5432 dbname=shop
[pgbouncer]
pool_mode = transaction
max_client_conn = 2000
default_pool_size = 40`,
            output: ` count |        state
-------+---------------------
    38 | active
   412 | idle
     6 | idle in transaction
(3 rows)`,
          },
          {
            title: "Logging worth turning on",
            lang: "ini",
            code: `log_min_duration_statement = 500ms
log_checkpoints = on                 # default on since 15
log_connections = on
log_lock_waits = on
log_temp_files = 0                   # every sort or hash that spilled to disk
log_autovacuum_min_duration = 1s
log_line_prefix = '%m [%p] %q%u@%d '`,
          },
          {
            title: "Asynchronous I/O in 18",
            lang: "sql",
            since: 18,
            desc: "PostgreSQL 18 reads ahead asynchronously for sequential scans, bitmap heap scans and VACUUM, instead of waiting for one block at a time, which helps most on cloud volumes with high latency. worker mode works everywhere; io_uring avoids the extra processes on Linux; sync restores the old behaviour for comparison.",
            code: `SHOW io_method;                          -- worker (default), io_uring or sync
ALTER SYSTEM SET io_method = 'io_uring'; -- Linux builds with liburing; restart
SHOW io_workers;                         -- worker mode: background I/O processes, default 3
SELECT * FROM pg_aios;                   -- in flight asynchronous I/O`,
          },
        ],
      },
    ],
  },
  {
    id: "partitioning",
    title: "Partitioning",
    groups: [
      {
        title: "Declarative Partitioning",
        snippets: [
          {
            title: "Range partitions by month",
            lang: "sql",
            desc: "A primary key or unique constraint on a partitioned table must include the partition key, because uniqueness is enforced per partition. The default partition catches rows that fit nowhere else, but it must be scanned whenever you add a partition that overlaps it, so keep it empty and alert when it is not.",
            code: `CREATE TABLE events (
  id          bigint GENERATED ALWAYS AS IDENTITY,
  created_at  timestamptz NOT NULL,
  payload     jsonb,
  PRIMARY KEY (id, created_at)
) PARTITION BY RANGE (created_at);
CREATE TABLE events_2026_09 PARTITION OF events FOR VALUES FROM ('2026-09-01') TO ('2026-10-01');
CREATE TABLE events_2026_10 PARTITION OF events FOR VALUES FROM ('2026-10-01') TO ('2026-11-01');
CREATE TABLE events_default PARTITION OF events DEFAULT;
CREATE INDEX ON events (created_at);        -- created on every partition, present and future
\\d+ events`,
            output: `                                 Partitioned table "public.events"
Partition key: RANGE (created_at)
Indexes:
    "events_pkey" PRIMARY KEY, btree (id, created_at)
    "events_created_at_idx" btree (created_at)
Partitions: events_2026_09 FOR VALUES FROM ('2026-09-01 00:00:00+00') TO ('2026-10-01 00:00:00+00'),
            events_2026_10 FOR VALUES FROM ('2026-10-01 00:00:00+00') TO ('2026-11-01 00:00:00+00'),
            events_default DEFAULT`,
          },
          {
            title: "List and hash partitioning",
            lang: "sql",
            code: `CREATE TABLE customers_by_region (id bigint, region text NOT NULL, name text) PARTITION BY LIST (region);
CREATE TABLE customers_eu PARTITION OF customers_by_region FOR VALUES IN ('RO', 'DE', 'FR');
CREATE TABLE customers_us PARTITION OF customers_by_region FOR VALUES IN ('US', 'CA');

CREATE TABLE sessions (id uuid, data jsonb) PARTITION BY HASH (id);
CREATE TABLE sessions_0 PARTITION OF sessions FOR VALUES WITH (MODULUS 4, REMAINDER 0);
INSERT INTO customers_by_region VALUES (1, 'JP', 'Kenji');`,
            output: `ERROR:  no partition of relation "customers_by_region" found for row
DETAIL:  Partition key of the failing row contains (region) = (JP).`,
          },
          {
            title: "Retention: drop old data instantly",
            lang: "sql",
            since: 14,
            desc: "Dropping a partition removes a month of data in milliseconds with no dead rows and no VACUUM, which is the main reason to partition time series. Attaching a table you loaded separately needs a scan to validate its rows, unless a matching CHECK constraint already proves they fit.",
            code: `ALTER TABLE events DETACH PARTITION events_2025_09 CONCURRENTLY;     -- 14+: no lock on queries of events
DROP TABLE events_2025_09;
ALTER TABLE events ATTACH PARTITION events_2026_11 FOR VALUES FROM ('2026-11-01') TO ('2026-12-01');`,
          },
          {
            title: "Check that pruning happens",
            lang: "sql",
            desc: "Partition pruning only works when the WHERE clause constrains the partition key with values the planner or executor can compare, so a query filtering on date(created_at) or on another column reads every partition. Look for a single partition in the plan; with thousands of partitions, planning time itself becomes the cost.",
            code: `EXPLAIN SELECT count(*) FROM events WHERE created_at >= '2026-09-15' AND created_at < '2026-09-20';
SELECT tableoid::regclass AS partition, count(*) FROM events GROUP BY 1;`,
            output: `                                            QUERY PLAN
--------------------------------------------------------------------------------------------------
 Aggregate  (cost=1804.12..1804.13 rows=1 width=8)
   ->  Index Only Scan using events_2026_09_created_at_idx on events_2026_09 events
         Index Cond: ((created_at >= '2026-09-15 00:00:00+00'::timestamp with time zone) AND ...)`,
          },
          {
            title: "Merge or split partitions today",
            lang: "sql",
            desc: "Copy, detach and attach in one transaction, so readers see either the old partitions or the new one. ALTER TABLE ... MERGE PARTITIONS and SPLIT PARTITION were committed for PostgreSQL 19 but reverted in August 2026 before release because of correctness problems, so this manual route remains the way.",
            code: `BEGIN;
CREATE TABLE events_2026_q1 (LIKE events INCLUDING ALL);
INSERT INTO events_2026_q1 SELECT * FROM events WHERE created_at >= '2026-01-01' AND created_at < '2026-04-01';
ALTER TABLE events DETACH PARTITION events_2026_01;
ALTER TABLE events DETACH PARTITION events_2026_02;
ALTER TABLE events DETACH PARTITION events_2026_03;
ALTER TABLE events ATTACH PARTITION events_2026_q1 FOR VALUES FROM ('2026-01-01') TO ('2026-04-01');
COMMIT;
DROP TABLE events_2026_01, events_2026_02, events_2026_03;`,
          },
          {
            title: "pg_partman: create and drop time partitions automatically",
            lang: "sql",
            tag: "pg_partman",
            desc: "Partitions for next month must exist before the first row arrives, or inserts land in the default partition or fail. pg_partman creates them ahead of time with premake and drops expired ones under a retention policy, which is the part people forget to automate.",
            code: `CREATE EXTENSION IF NOT EXISTS pg_partman;
SELECT partman.create_parent(p_parent_table => 'public.events', p_control => 'created_at', p_interval => '1 month', p_premake => 3);
UPDATE partman.part_config SET retention = '12 months', retention_keep_table = false WHERE parent_table = 'public.events';
SELECT partman.run_maintenance();            -- schedule it, for example with pg_cron every hour`,
          },
        ],
      },
    ],
  },
  {
    id: "plpgsql",
    title: "Functions & PL/pgSQL",
    groups: [
      {
        title: "Functions",
        snippets: [
          {
            title: "A SQL function in one line",
            lang: "sql",
            desc: "The RETURN form, added in 14, stores the function body parsed rather than as a string, so dependencies are tracked and the planner can inline simple SQL functions into the calling query. Mark functions IMMUTABLE only when the result depends on nothing but the arguments; STABLE for functions that read tables; VOLATILE, the default, for anything else.",
            code: `CREATE OR REPLACE FUNCTION price_with_vat(p numeric, country text DEFAULT 'RO')
RETURNS numeric LANGUAGE sql IMMUTABLE PARALLEL SAFE
RETURN round(p * CASE country WHEN 'RO' THEN 1.21 WHEN 'DE' THEN 1.19 ELSE 1.20 END, 2);

SELECT name, price_with_vat(price) FROM products;
SELECT price_with_vat(100, country => 'DE');`,
            output: ` price_with_vat
----------------
         119.00
(1 row)`,
          },
          {
            title: "PL/pgSQL: variables, IF, loops, RETURN QUERY",
            lang: "sql",
            desc: "The body between the dollar quotes is a string that PL/pgSQL parses at first call, so a typo in a column name only shows up when that line runs. Qualify columns with a table alias inside functions that RETURNS TABLE, because the output column names are variables too and an unqualified status would be ambiguous.",
            code: `CREATE OR REPLACE FUNCTION customer_summary(p_customer bigint)
RETURNS TABLE (status text, orders bigint, revenue numeric)
LANGUAGE plpgsql STABLE AS $$
DECLARE
  v_exists boolean;
BEGIN
  SELECT EXISTS (SELECT 1 FROM customers WHERE id = p_customer) INTO v_exists;
  IF NOT v_exists THEN
    RAISE EXCEPTION 'customer % not found', p_customer USING ERRCODE = 'no_data_found';
  END IF;
  RETURN QUERY
    SELECT o.status, count(*), sum(o.total)
    FROM orders o WHERE o.customer_id = p_customer
    GROUP BY o.status;
END;
$$;
SELECT * FROM customer_summary(12);`,
            output: ` status  | orders | revenue
---------+--------+---------
 paid    |      2 |  274.75
 shipped |      1 |  410.00
(2 rows)`,
          },
          {
            title: "Catch errors and report details",
            lang: "sql",
            desc: "A block with an EXCEPTION clause sets up a subtransaction every time it is entered, which costs noticeably inside tight loops, and consumes transaction ids. For the get or create pattern, INSERT ... ON CONFLICT DO NOTHING followed by a SELECT is cheaper than catching unique_violation.",
            code: `CREATE OR REPLACE FUNCTION safe_insert_tag(p_name text) RETURNS bigint LANGUAGE plpgsql AS $$
DECLARE v_id bigint; v_msg text; v_state text;
BEGIN
  INSERT INTO tags (name) VALUES (p_name) RETURNING id INTO v_id;
  RETURN v_id;
EXCEPTION
  WHEN unique_violation THEN
    SELECT id INTO v_id FROM tags WHERE name = p_name;
    RETURN v_id;
  WHEN OTHERS THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT, v_state = RETURNED_SQLSTATE;
    RAISE WARNING 'tag insert failed: % (%)', v_msg, v_state;
    RETURN NULL;
END;
$$;`,
          },
        ],
      },
      {
        title: "Procedures, DO Blocks and Dynamic SQL",
        snippets: [
          {
            title: "Procedures can COMMIT between batches",
            lang: "sql",
            desc: "Functions always run inside the caller's transaction; procedures, called with CALL, may COMMIT and ROLLBACK themselves, so one call can process a large backlog in small committed batches. CALL must not itself run inside an explicit transaction block for that to work.",
            code: `CREATE OR REPLACE PROCEDURE purge_events(p_days int)
LANGUAGE plpgsql AS $$
DECLARE n int;
BEGIN
  LOOP
    DELETE FROM events WHERE ctid IN (
      SELECT ctid FROM events WHERE created_at < now() - make_interval(days => p_days) LIMIT 5000);
    GET DIAGNOSTICS n = ROW_COUNT;
    COMMIT;
    EXIT WHEN n = 0;
  END LOOP;
END;
$$;
CALL purge_events(90);`,
          },
          {
            title: "DO: run a block of code once",
            lang: "sql",
            code: `DO $$
DECLARE r record;
BEGIN
  FOR r IN SELECT schemaname, tablename FROM pg_tables WHERE schemaname = 'staging' LOOP
    EXECUTE format('ANALYZE %I.%I', r.schemaname, r.tablename);
    RAISE NOTICE 'analyzed %.%', r.schemaname, r.tablename;
  END LOOP;
END;
$$;`,
            output: `NOTICE:  analyzed staging.products
NOTICE:  analyzed staging.orders
DO`,
          },
          {
            title: "Dynamic SQL without injection",
            lang: "sql",
            desc: "Identifiers go through %I, literals through %L or, better, as parameters with USING, which keeps the plan reusable and makes injection impossible. Never concatenate a value from outside into SQL text, and never pass a type name from user input through %s without checking it against a list.",
            code: `EXECUTE format('SELECT count(*) FROM %I.%I WHERE status = $1', p_schema, p_table)
  INTO v_count USING p_status;
EXECUTE format('ALTER TABLE %I ADD COLUMN %I %s', p_table, p_column, 'text');`,
          },
          {
            title: "SECURITY DEFINER done safely",
            lang: "sql",
            desc: "A SECURITY DEFINER function runs with its owner's privileges, so a caller who can put objects earlier in the search_path could hijack unqualified names. Pin search_path on the function, qualify table names, and revoke the default EXECUTE grant to PUBLIC before granting it to specific roles.",
            warn: "A SECURITY DEFINER function without a pinned search_path can be hijacked by any caller who can create objects in a schema earlier on the path.",
            code: `CREATE OR REPLACE FUNCTION reset_password(p_user bigint, p_hash text) RETURNS void
LANGUAGE sql SECURITY DEFINER
SET search_path = pg_catalog, pg_temp
BEGIN ATOMIC
  UPDATE public.users SET password_hash = p_hash WHERE id = p_user;
END;
REVOKE ALL ON FUNCTION reset_password(bigint, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION reset_password(bigint, text) TO app;`,
          },
        ],
      },
    ],
  },
  {
    id: "views-triggers",
    title: "Views & Triggers",
    groups: [
      {
        title: "Views",
        snippets: [
          {
            title: "Views, updatable views and CHECK OPTION",
            lang: "sql",
            desc: "A view that selects from one table without aggregates is automatically updatable. WITH CHECK OPTION rejects inserts and updates through the view that would produce rows the view cannot see. By default a view accesses its tables with the view owner's privileges, which bypasses row level security for the caller; security_invoker, added in 15, makes it use the caller's.",
            code: `CREATE OR REPLACE VIEW active_customers AS
  SELECT id, name, email, country FROM customers WHERE deleted_at IS NULL;
CREATE VIEW ro_customers WITH (security_invoker = true) AS         -- 15+: caller's privileges and RLS
  SELECT * FROM customers WHERE country = 'RO'
  WITH CHECK OPTION;
UPDATE active_customers SET email = 'new@example.com' WHERE id = 12;   -- simple views are updatable`,
          },
          {
            title: "Materialized views for expensive reports",
            lang: "sql",
            desc: "A materialized view stores the query result like a table and is only as fresh as its last refresh. A plain REFRESH locks it against reads while it runs; CONCURRENTLY keeps it readable and swaps in the changes, but needs a unique index on the view. Schedule the refresh with cron or pg_cron.",
            code: `CREATE MATERIALIZED VIEW daily_revenue AS
  SELECT created_at::date AS day, count(*) AS orders, sum(total) AS revenue
  FROM orders GROUP BY 1
WITH DATA;
CREATE UNIQUE INDEX ON daily_revenue (day);
REFRESH MATERIALIZED VIEW CONCURRENTLY daily_revenue;`,
            output: `REFRESH MATERIALIZED VIEW`,
          },
        ],
      },
      {
        title: "Triggers",
        snippets: [
          {
            title: "Keep updated_at current",
            lang: "sql",
            desc: "A BEFORE trigger can change the row before it is written by modifying NEW and returning it; returning NULL skips the row. The WHEN clause avoids touching rows where nothing actually changed, so an UPDATE that sets the same values does not bump the timestamp.",
            code: `CREATE OR REPLACE FUNCTION set_updated_at() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;
CREATE TRIGGER orders_updated_at
BEFORE UPDATE ON orders
FOR EACH ROW
WHEN (OLD.* IS DISTINCT FROM NEW.*)
EXECUTE FUNCTION set_updated_at();`,
          },
          {
            title: "An audit trail in jsonb",
            lang: "sql",
            code: `CREATE TABLE audit_log (id bigint GENERATED ALWAYS AS IDENTITY, tbl text, op text, row_id bigint,
                        old jsonb, new jsonb, by_user text DEFAULT current_user, at timestamptz DEFAULT now());
CREATE OR REPLACE FUNCTION audit() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  INSERT INTO audit_log (tbl, op, row_id, old, new)
  VALUES (TG_TABLE_NAME, TG_OP, coalesce(NEW.id, OLD.id),
          CASE WHEN TG_OP <> 'INSERT' THEN to_jsonb(OLD) END,
          CASE WHEN TG_OP <> 'DELETE' THEN to_jsonb(NEW) END);
  RETURN NULL;
END;
$$;
CREATE TRIGGER orders_audit AFTER INSERT OR UPDATE OR DELETE ON orders FOR EACH ROW EXECUTE FUNCTION audit();`,
          },
          {
            title: "Statement triggers with transition tables",
            lang: "sql",
            desc: "A row trigger fires once per row, which adds up on bulk loads. A statement trigger with a transition table fires once per statement and sees every affected row as a table, so aggregate bookkeeping becomes one set based query.",
            code: `CREATE TRIGGER orders_bulk_stats
AFTER INSERT ON orders
REFERENCING NEW TABLE AS inserted
FOR EACH STATEMENT EXECUTE FUNCTION refresh_counts();
-- inside refresh_counts(): SELECT customer_id, count(*) FROM inserted GROUP BY 1`,
          },
          {
            title: "LISTEN and NOTIFY",
            lang: "sql",
            desc: "Notifications are delivered only when the sending transaction commits and only to sessions currently listening, so they are a wake up signal, not a durable queue; pair them with a table the listener reads. Payloads are limited to 8000 bytes. LISTEN does not work through PgBouncer in transaction mode.",
            code: `LISTEN order_events;
CREATE OR REPLACE FUNCTION notify_order() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  PERFORM pg_notify('order_events', json_build_object('id', NEW.id, 'status', NEW.status)::text);
  RETURN NULL;
END;
$$;
CREATE TRIGGER orders_notify AFTER INSERT OR UPDATE OF status ON orders FOR EACH ROW EXECUTE FUNCTION notify_order();`,
            output: `Asynchronous notification "order_events" with payload "{"id" : 10042, "status" : "paid"}" received from server process with PID 48213.`,
          },
          {
            title: "Event triggers: react to DDL",
            lang: "sql",
            code: `CREATE OR REPLACE FUNCTION log_ddl() RETURNS event_trigger LANGUAGE plpgsql AS $$
DECLARE r record;
BEGIN
  FOR r IN SELECT * FROM pg_event_trigger_ddl_commands() LOOP
    RAISE NOTICE 'DDL: % on %', r.command_tag, r.object_identity;
  END LOOP;
END;
$$;
CREATE EVENT TRIGGER track_ddl ON ddl_command_end EXECUTE FUNCTION log_ddl();`,
          },
        ],
      },
    ],
  },
  {
    id: "roles-security",
    title: "Roles & Security",
    groups: [
      {
        title: "Roles and Grants",
        snippets: [
          {
            title: "Roles, users and group roles",
            lang: "sql",
            desc: "Users and groups are the same thing in PostgreSQL: a role with LOGIN can connect, and any role can be granted to another. Prefer \\password in psql over typing PASSWORD in SQL, which may end up in the server log and in shell history. A role that owns objects cannot be dropped until REASSIGN OWNED BY and DROP OWNED BY clean up after it.",
            code: `CREATE ROLE app LOGIN PASSWORD 'change-me' CONNECTION LIMIT 50;     -- CREATE USER = CREATE ROLE ... LOGIN
CREATE ROLE readers NOLOGIN;                                        -- a group
GRANT readers TO analyst;
ALTER ROLE app WITH PASSWORD 'new-secret' VALID UNTIL '2027-12-31';
ALTER ROLE app SET statement_timeout = '15s';
DROP ROLE IF EXISTS old_app;
\\du`,
            output: `                             List of roles
 Role name |                         Attributes
-----------+------------------------------------------------------------
 analyst   |
 app       | 50 connections
 postgres  | Superuser, Create role, Create DB, Replication, Bypass RLS
 readers   | Cannot login`,
          },
          {
            title: "GRANT on tables, schemas and databases",
            lang: "sql",
            desc: "A role needs permission at every level: CONNECT on the database, USAGE on the schema, then privileges on the table. ON ALL TABLES only covers tables that exist now; tables created later need ALTER DEFAULT PRIVILEGES or another GRANT, which is the most common reason an application suddenly gets permission denied after a migration.",
            code: `GRANT CONNECT ON DATABASE shop TO app;
GRANT USAGE ON SCHEMA public TO app;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO app;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO app;
GRANT SELECT (id, name, email) ON customers TO support;       -- column privileges
REVOKE DELETE ON orders FROM app;
\\dp orders`,
          },
          {
            title: "Default privileges for tables created later",
            lang: "sql",
            desc: "Default privileges apply to objects created by a specific role, the one named in FOR ROLE or the one running the statement. If migrations run as migrator, the default privileges must be defined for migrator; defining them as postgres does nothing for tables migrator creates.",
            code: `ALTER DEFAULT PRIVILEGES FOR ROLE migrator IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO app;
ALTER DEFAULT PRIVILEGES FOR ROLE migrator IN SCHEMA public
  GRANT USAGE, SELECT ON SEQUENCES TO app;
\\ddp`,
          },
        ],
        tables: [
          {
            title: "Predefined roles instead of superuser",
            columns: ["Role", "Grants", "Since"],
            rows: [
              ["pg_read_all_data", "SELECT on every table, view and sequence", "14"],
              ["pg_write_all_data", "INSERT, UPDATE, DELETE everywhere", "14"],
              ["pg_monitor", "read all monitoring views and pg_stat_statements", "10"],
              ["pg_signal_backend", "cancel and terminate other sessions (not superusers)", "9.6"],
              ["pg_checkpoint", "run CHECKPOINT", "15"],
              ["pg_create_subscription", "create logical replication subscriptions", "16"],
              ["pg_maintain", "VACUUM, ANALYZE, REINDEX, REFRESH, CLUSTER, LOCK on any table", "17"],
              ["pg_read_server_files", "COPY FROM server files", "11"],
            ],
          },
        ],
      },
      {
        title: "Row Level Security",
        snippets: [
          {
            title: "One database, many tenants",
            lang: "sql",
            desc: "USING filters which existing rows a role can see or change, WITH CHECK validates new and updated rows. Superusers and roles with BYPASSRLS ignore policies, and the owner does too unless FORCE is set. With a connection pool, use SET LOCAL inside each transaction so one request's tenant id never leaks into the next.",
            code: `ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices FORCE ROW LEVEL SECURITY;            -- apply to the table owner too
CREATE POLICY tenant_isolation ON invoices
  USING (tenant_id = current_setting('app.tenant_id')::bigint)
  WITH CHECK (tenant_id = current_setting('app.tenant_id')::bigint);
SET app.tenant_id = '42';                                 -- the application sets this per request
SELECT count(*) FROM invoices;                            -- only tenant 42's rows`,
            output: ` count
-------
   318
(1 row)`,
          },
          {
            title: "Per-user policies with current_user",
            added: true,
            lang: "sql",
            desc: "When each person connects as their own database role, policies can compare a column directly with current_user, with no application setting to forget. Policies can be limited to one command and one role; several permissive policies for the same command are combined with OR, while AS RESTRICTIVE policies must all pass as well.",
            code: `ALTER TABLE notes ENABLE ROW LEVEL SECURITY;
CREATE POLICY own_notes ON notes
  USING (owner = current_user)
  WITH CHECK (owner = current_user);
CREATE POLICY managers_read ON notes FOR SELECT TO managers USING (true);
CREATE POLICY not_archived ON notes AS RESTRICTIVE USING (archived_at IS NULL);
SELECT polname, polcmd, polroles::regrole[] FROM pg_policy WHERE polrelid = 'notes'::regclass;`,
          },
          {
            title: "Check what a role may do",
            lang: "sql",
            code: `SELECT has_table_privilege('app', 'orders', 'DELETE'), has_schema_privilege('app', 'public', 'CREATE');
SELECT grantee, privilege_type FROM information_schema.role_table_grants WHERE table_name = 'orders';
SET ROLE app;  SELECT * FROM orders LIMIT 1;  RESET ROLE;       -- test as that role`,
            output: ` has_table_privilege | has_schema_privilege
---------------------+----------------------
 f                   | f
(1 row)`,
          },
        ],
      },
      {
        title: "Authentication and Encryption",
        snippets: [
          {
            title: "Client certificates instead of passwords",
            lang: "ini",
            desc: "Certificates are hard to phish and easy to rotate from a secrets manager, which makes them a good fit for services talking to the database. With cert alone the certificate's common name must match the role, or a map in pg_ident.conf translates it; clientcert=verify-full on a scram line demands both.",
            code: `# pg_hba.conf
hostssl  all  all  10.0.0.0/16  cert                                   # the certificate CN must equal the role
hostssl  all  all  0.0.0.0/0    scram-sha-256 clientcert=verify-full   # password and certificate
# postgresql.conf: ssl_ca_file = 'root.crt' (the CA that signs client certificates)

psql "host=db1 dbname=shop user=app sslmode=verify-full sslcert=app.crt sslkey=app.key sslrootcert=root.crt"`,
          },
          {
            title: "pgAudit: who changed what",
            lang: "sql",
            desc: "Normal logging records statements but not reliably who touched which object; pgAudit writes structured audit lines for the classes you choose, which compliance frameworks such as SOC 2 and PCI DSS ask for. Logging every read is expensive, so enable read auditing per role or per object rather than globally.",
            code: `-- postgresql.conf: shared_preload_libraries = 'pgaudit'   (restart)
CREATE EXTENSION pgaudit;
ALTER SYSTEM SET pgaudit.log = 'ddl, role, write';
ALTER ROLE analyst SET pgaudit.log = 'read';
SELECT pg_reload_conf();`,
            output: `AUDIT: SESSION,1,1,DDL,ALTER TABLE,,,ALTER TABLE orders ADD COLUMN note text,<not logged>`,
          },
          {
            title: "SCRAM passwords, and finding md5 leftovers",
            lang: "sql",
            desc: "md5 password authentication is deprecated as of 18, with warnings after md5 logins in 19, and will be removed. Moving a role means setting its password again while password_encryption is scram-sha-256, then changing its pg_hba.conf lines from md5 to scram-sha-256. Reading pg_authid needs superuser.",
            warn: "md5 authentication is deprecated and will be removed: re-set passwords as SCRAM before switching pg_hba.conf lines, or those roles can no longer log in.",
            code: `SHOW password_encryption;                                   -- scram-sha-256, the default since 14
SELECT rolname FROM pg_authid WHERE rolpassword LIKE 'md5%';
SET password_encryption = 'scram-sha-256';
\\password app                                                -- re-enter to store a SCRAM hash`,
          },
          {
            title: "Require TLS",
            lang: "sql",
            code: `-- postgresql.conf
ssl = on
ssl_cert_file = 'server.crt'
ssl_key_file = 'server.key'
ssl_min_protocol_version = 'TLSv1.2'
-- pg_hba.conf: hostssl lines only, and a final reject for plain host
SELECT ssl, version, cipher FROM pg_stat_ssl JOIN pg_stat_activity USING (pid) WHERE pid = pg_backend_pid();`,
            output: ` ssl | version |         cipher
-----+---------+------------------------
 t   | TLSv1.3 | TLS_AES_256_GCM_SHA384
(1 row)`,
          },
          {
            title: "OAuth sign-in, 18+",
            lang: "ini",
            since: 18,
            desc: "PostgreSQL 18 can accept OAuth 2.0 bearer tokens, so people sign in to psql with the company's single sign on instead of a database password. Core ships the protocol support; token validation comes from a validator module, so check what your identity provider or managed service supports before planning around it.",
            code: `# pg_hba.conf
host  all  all  0.0.0.0/0  oauth  issuer="https://login.example.com" scope="openid postgres"
# postgresql.conf: a validator module from your identity provider or a third party
oauth_validator_libraries = 'my_validator'`,
          },
        ],
      },
    ],
  },
  {
    id: "backup-restore",
    title: "Backup & Restore",
    groups: [
      {
        title: "Logical Backups",
        snippets: [
          {
            title: "pg_dump and pg_restore",
            lang: "bash",
            desc: "pg_dump takes a consistent snapshot without blocking writes, but it only covers one database and never the roles, which live in the cluster; dump those with pg_dumpall --globals-only. The custom and directory formats let pg_restore run in parallel and restore single objects, so prefer them over plain SQL for anything but small databases.",
            code: `pg_dump -Fc -d shop -f shop.dump                       # custom format: compressed, selective restore
pg_dump -Fd -j 8 -d shop -f shop.d                     # directory format: parallel dump
pg_dumpall --globals-only -f globals.sql               # roles and tablespaces
createdb shop_restored
pg_restore -d shop_restored -j 8 --no-owner shop.dump
pg_restore -d shop_restored -t orders --data-only shop.dump   # one table
pg_restore -l shop.dump | head -5`,
            output: `;
; Archive created at 2026-09-29 03:00:02 UTC
;     dbname: shop
;     TOC Entries: 412
;     Compression: gzip`,
          },
          {
            title: "Restore only some objects",
            lang: "bash",
            code: `pg_restore -l shop.dump > toc.list          # table of contents
# edit toc.list: comment out lines with ;
pg_restore -L toc.list -d shop_restored shop.dump
pg_restore --schema-only -f schema.sql shop.dump     # just the DDL, as SQL
pg_restore -f - shop.dump | grep -i 'CREATE INDEX'   # read the archive without a database`,
            output: `218; 1259 16390 TABLE public customers app
219; 1259 16402 TABLE public orders app
;3456; 0 16402 TABLE DATA public orders app
3457; 0 16390 TABLE DATA public customers app`,
          },
          {
            title: "Copy one database to another server",
            lang: "bash",
            desc: "Piping skips the intermediate file, which helps when disk is short, but a failure halfway leaves a partial database and nothing to retry from. For big databases, dump to a directory with -j, copy it, then restore with -j.",
            code: `pg_dump -Fc -d shop -h old-db | pg_restore -h new-db -d shop --no-owner
pg_dump -d shop -h old-db | psql -h new-db -d shop -v ON_ERROR_STOP=1`,
          },
        ],
      },
      {
        title: "Three Ways to Back Up",
        snippets: [
          {
            title: "pg_dump: logical, one database, portable",
            lang: "bash",
            desc: "Portable across major versions and architectures, restorable table by table, and fine up to a few hundred gigabytes. It captures one moment, not the changes after it, and restoring a large dump takes hours because every index is rebuilt.",
            code: `pg_dump -Fc -d shop -f shop-$(date +%F).dump
pg_restore -d shop_restored -j 8 shop-2026-09-29.dump`,
          },
          {
            title: "pg_basebackup: a physical copy of the whole cluster",
            lang: "bash",
            desc: "Copies the data files of every database at the speed of the disk, and with archived WAL it restores to any point in time. It only restores into the same major version and platform, and retention, compression and verification are left to you.",
            code: `pg_basebackup -h db1 -U replicator -D /backups/base -X stream -P --checkpoint=fast`,
            output: `waiting for checkpoint
412088/412088 kB (100%), 1/1 tablespace`,
          },
          {
            title: "pgBackRest: physical backups with retention and PITR",
            lang: "ini",
            desc: "pgBackRest adds what production needs on top of physical backups: full, differential and incremental backups, parallel compression, encryption, S3 or Azure repositories, retention policies and checksums verified on every backup. Barman is the main alternative.",
            code: `# /etc/pgbackrest/pgbackrest.conf
[global]
repo1-path=/var/lib/pgbackrest
repo1-retention-full=2
[shop]
pg1-path=/var/lib/postgresql/18/main
# postgresql.conf: archive_command = 'pgbackrest --stanza=shop archive-push %p'

pgbackrest --stanza=shop stanza-create
pgbackrest --stanza=shop --type=full backup
pgbackrest --stanza=shop info
pgbackrest --stanza=shop --type=time --target='2026-09-29 14:02:00+00' restore`,
          },
        ],
      },
      {
        title: "Physical Backups and PITR",
        snippets: [
          {
            title: "WAL archiving plus a base backup",
            lang: "ini",
            selfHosted: true,
            desc: "A physical backup copies the data files while the server runs, and the archived WAL replays every change since, so you can restore to any moment, not only to the last dump. In production, use a tool such as pgBackRest or Barman, which handle compression, retention, parallelism and verification that a cp command does not.",
            code: `# postgresql.conf
wal_level = replica
archive_mode = on                                          # restart
archive_command = 'test ! -f /archive/%f && cp %p /archive/%f'

pg_basebackup -D /backups/base-2026-09-29 -X stream -P -h db1 -U replicator
pg_verifybackup /backups/base-2026-09-29`,
            output: `waiting for checkpoint
4128812/4128812 kB (100%), 1/1 tablespace
backup successfully verified`,
          },
          {
            title: "Point in time recovery",
            lang: "ini",
            selfHosted: true,
            desc: "Since 12 there is no recovery.conf: recovery settings live in postgresql.conf and an empty recovery.signal file tells the server to start in recovery. Pausing at the target lets you inspect the data read only before ending recovery; once promoted, the timeline changes and you cannot continue replaying past that point.",
            code: `# restore the base backup into an empty data directory, then:
restore_command = 'cp /archive/%f %p'
recovery_target_time = '2026-09-29 14:02:00+00'     # just before the bad DELETE
recovery_target_action = 'pause'

touch $PGDATA/recovery.signal
pg_ctl -D $PGDATA start
SELECT pg_wal_replay_resume();                      -- after checking the data looks right`,
          },
          {
            title: "Incremental backups, 17+",
            lang: "bash",
            since: 17,
            selfHosted: true,
            desc: "An incremental backup copies only the blocks changed since the previous backup, using WAL summaries the server keeps when summarize_wal is on. pg_combinebackup merges a full backup and its chain of incrementals into a normal data directory ready to start.",
            code: `ALTER SYSTEM SET summarize_wal = on;  SELECT pg_reload_conf();
pg_basebackup -D /backups/full -h db1 -U replicator
pg_basebackup -D /backups/incr1 --incremental=/backups/full/backup_manifest -h db1 -U replicator
pg_combinebackup /backups/full /backups/incr1 -o /restore/data`,
          },
        ],
      },
    ],
  },
  {
    id: "replication-ha",
    title: "Replication & HA",
    groups: [
      {
        title: "Streaming Replication",
        snippets: [
          {
            title: "Build a replica",
            lang: "bash",
            selfHosted: true,
            desc: "-R writes primary_conninfo into postgresql.auto.conf and creates standby.signal, so the copy starts as a streaming replica. -C -S creates a replication slot, which makes the primary keep WAL until the replica has received it; without a slot, a replica that falls far behind can find the WAL it needs already recycled.",
            code: `-- on the primary
CREATE ROLE replicator LOGIN REPLICATION PASSWORD 'change-me';
-- pg_hba.conf: host replication replicator 10.0.0.0/16 scram-sha-256

# on the replica host, into an empty data directory
pg_basebackup -h db1 -U replicator -D /var/lib/postgresql/18/main -X stream -R -C -S replica1 -P
pg_ctl -D /var/lib/postgresql/18/main start`,
          },
          {
            title: "Lag, from both sides",
            lang: "sql",
            code: `-- on the primary
SELECT application_name, client_addr, state, sync_state,
       pg_size_pretty(pg_wal_lsn_diff(pg_current_wal_lsn(), replay_lsn)) AS behind, replay_lag
FROM pg_stat_replication;
-- on the replica
SELECT pg_is_in_recovery(), now() - pg_last_xact_replay_timestamp() AS delay;`,
            output: ` application_name | client_addr |   state   | sync_state | behind |   replay_lag
------------------+-------------+-----------+------------+--------+-----------------
 replica1         | 10.0.3.21   | streaming | async      | 48 kB  | 00:00:00.001822
(1 row)`,
          },
          {
            title: "Slots that silently fill the disk",
            lang: "sql",
            desc: "An inactive slot makes the primary keep every WAL segment since the slot's consumer went away, until the disk fills and the primary stops. Alert on inactive slots and retained WAL, and set max_slot_wal_keep_size so a forgotten slot is invalidated instead; 18 adds idle_replication_slot_timeout for the same job.",
            warn: "An inactive replication slot retains WAL forever: the primary's disk fills up and the server stops.",
            code: `SELECT slot_name, slot_type, active,
       pg_size_pretty(pg_wal_lsn_diff(pg_current_wal_lsn(), restart_lsn)) AS retained_wal
FROM pg_replication_slots;
SELECT pg_drop_replication_slot('old_replica');
ALTER SYSTEM SET max_slot_wal_keep_size = '50GB';        -- 13+: cap what one slot can hold`,
            output: `  slot_name  | slot_type | active | retained_wal
-------------+-----------+--------+--------------
 replica1    | physical  | t      | 48 kB
 old_replica | physical  | f      | 212 GB
(2 rows)`,
          },
        ],
      },
      {
        title: "Failover",
        snippets: [
          {
            title: "Patroni: automatic failover in practice",
            lang: "bash",
            desc: "Patroni keeps the cluster state in etcd, Consul or Kubernetes, promotes a replica when the leader stops renewing its lease, and fences the old leader so it cannot accept writes. Put HAProxy or a DNS name that follows the leader in front of it, or use libpq's target_session_attrs=read-write with all hosts listed.",
            code: `patronictl -c /etc/patroni/patroni.yml list
patronictl -c /etc/patroni/patroni.yml switchover --leader db1 --candidate db2
patronictl -c /etc/patroni/patroni.yml edit-config      # cluster wide postgresql settings`,
            output: `+ Cluster: shop (7412345678901234567) -----+----+-----------+
| Member | Host      | Role    | State     | TL | Lag in MB |
+--------+-----------+---------+-----------+----+-----------+
| db1    | 10.0.3.21 | Leader  | running   |  4 |           |
| db2    | 10.0.3.22 | Replica | streaming |  4 |         0 |
+--------+-----------+---------+-----------+----+-----------+`,
          },
          {
            title: "CloudNativePG on Kubernetes",
            lang: "yaml",
            desc: "An operator runs PostgreSQL the way an experienced DBA would inside Kubernetes: it creates the primary and replicas, handles failover, rolling minor upgrades and backups to object storage, and exposes read write and read only services. CloudNativePG is the most widely used one; Crunchy PGO, StackGres and Zalando's operator are alternatives.",
            code: `apiVersion: postgresql.cnpg.io/v1
kind: Cluster
metadata:
  name: shop-db
spec:
  instances: 3
  imageName: ghcr.io/cloudnative-pg/postgresql:18
  storage:
    size: 100Gi
  postgresql:
    parameters:
      shared_buffers: 2GB
# then: kubectl cnpg status shop-db`,
          },
          {
            title: "Read your own writes on a replica, PostgreSQL 19",
            lang: "sql",
            since: 19,
            desc: "After a user saves something on the primary, a read routed to a replica may not see it yet. WAIT FOR LSN, new in 19, blocks until the replica has replayed up to that point or the timeout passes, so the application can route reads to replicas without showing stale data right after a write. 19 was at the release candidate stage in late September 2026.",
            code: `-- on the primary, after the write
SELECT pg_current_wal_insert_lsn();          -- for example 0/3F2A1B8
-- on the replica, before the read
WAIT FOR LSN '0/3F2A1B8' WITH (TIMEOUT '2s');`,
            output: ` status
---------
 success
(1 row)`,
          },
          {
            title: "Promote a replica",
            lang: "sql",
            selfHosted: true,
            desc: "Promotion is the easy part; making sure the old primary cannot come back and accept writes, and pointing clients at the new one, is what a failover manager such as Patroni does with a consensus store. With asynchronous replication, the last transactions committed on the old primary may not have reached the replica; synchronous replication trades commit latency for zero loss.",
            code: `SELECT pg_promote();                   -- on the replica; 12+
pg_ctl -D /var/lib/postgresql/18/main promote
SHOW synchronous_standby_names;        -- on the primary, for synchronous replicas
ALTER SYSTEM SET synchronous_standby_names = 'ANY 1 (replica1, replica2)';`,
          },
        ],
      },
      {
        title: "Logical Replication",
        snippets: [
          {
            title: "Publish and subscribe tables",
            lang: "sql",
            desc: "Logical replication sends row changes rather than disk blocks, so the target can be a different major version, have different indexes or only some tables, which makes it the standard tool for near zero downtime major upgrades. It does not replicate DDL, and in releases before 19 it does not replicate sequence values either, so sync those before switching over.",
            code: `-- source: wal_level = logical (restart)
CREATE PUBLICATION shop_pub FOR TABLE orders, customers;
CREATE PUBLICATION paid_orders FOR TABLE orders WHERE (status = 'paid');          -- 15+: row filter
CREATE PUBLICATION eu_pub FOR TABLES IN SCHEMA eu;                                 -- 15+
-- target: the tables must already exist
CREATE SUBSCRIPTION shop_sub
  CONNECTION 'host=db1 dbname=shop user=replicator password=change-me'
  PUBLICATION shop_pub;
SELECT * FROM pg_stat_subscription;`,
          },
          {
            title: "Turn a physical replica into a logical one",
            lang: "bash",
            since: 17,
            selfHosted: true,
            desc: "Copying a large database for a new logical subscriber can take days; pg_createsubscriber converts an existing streaming replica, which already has the data, into a logical subscriber in minutes. Failover slots, also new in 17, let a subscription continue after the publisher's primary fails over to a standby; set failover = true at CREATE SUBSCRIPTION, or disable the subscription before changing it.",
            code: `pg_createsubscriber -D /var/lib/postgresql/18/replica -P 'host=db1 dbname=shop' -d shop --publication=shop_pub --subscription=shop_sub
ALTER SUBSCRIPTION shop_sub DISABLE;
ALTER SUBSCRIPTION shop_sub SET (failover = true);      -- 17+: only while the subscription is disabled
ALTER SUBSCRIPTION shop_sub ENABLE;`,
          },
          {
            title: "Logical decoding: stream changes with pg_recvlogical",
            added: true,
            lang: "bash",
            desc: "Logical decoding turns WAL into a stream of row changes that any consumer can read, which is how change data capture tools such as Debezium work. A logical slot plus an output plugin (test_decoding ships with PostgreSQL, wal2json emits JSON, pgoutput is what built-in replication uses) produces the stream; the slot retains WAL until the consumer confirms it, so drop slots you no longer read.",
            code: `# postgresql.conf: wal_level = logical
pg_recvlogical -d shop --slot=cdc --create-slot --plugin=wal2json
pg_recvlogical -d shop --slot=cdc --start -f -       # stream JSON changes to stdout

# or peek from SQL without consuming
psql -d shop -c "SELECT * FROM pg_logical_slot_peek_changes('cdc', NULL, 10);"
pg_recvlogical -d shop --slot=cdc --drop-slot`,
          },
        ],
      },
    ],
  },
  {
    id: "monitoring",
    title: "Monitoring",
    groups: [
      {
        title: "What Is Running",
        snippets: [
          {
            title: "Active queries, longest first",
            lang: "sql",
            desc: "wait_event_type says what a busy session is waiting for: Lock means it is blocked by another session, IO means it is reading from disk, and an empty value with state active means it is using CPU. idle in transaction sessions hold locks and block VACUUM while doing nothing.",
            code: `SELECT pid, usename, datname, state, wait_event_type, wait_event,
       now() - query_start AS runtime, left(query, 60) AS query
FROM pg_stat_activity
WHERE state <> 'idle' AND pid <> pg_backend_pid()
ORDER BY query_start;`,
            output: `  pid  | usename | datname | state  | wait_event_type |  wait_event   |    runtime     |                   query
-------+---------+---------+--------+-----------------+---------------+----------------+--------------------------------------------
 48213 | report  | shop    | active | IO              | DataFileRead  | 00:12:41.20391 | SELECT c.country, sum(o.total) FROM orders
 48301 | app     | shop    | active | Lock            | transactionid | 00:00:41.00811 | UPDATE orders SET status = 'paid' WHERE id
(2 rows)`,
          },
          {
            title: "Who holds the lock I am waiting for",
            added: true,
            lang: "sql",
            desc: "pg_blocking_pids returns the sessions blocking a given pid, so joining it back to pg_stat_activity shows the waiting query next to the one holding the lock. pg_locks lists every lock with its mode and whether it was granted; ungranted rows are the waiters. Usually the culprit is an idle in transaction session at the head of the chain.",
            code: `SELECT w.pid AS waiting_pid, left(w.query, 40) AS waiting_query,
       b.pid AS blocking_pid, b.state AS blocking_state, left(b.query, 40) AS blocking_query,
       now() - b.xact_start AS blocking_xact_age
FROM pg_stat_activity w
JOIN LATERAL unnest(pg_blocking_pids(w.pid)) AS bp(pid) ON true
JOIN pg_stat_activity b ON b.pid = bp.pid;

SELECT l.pid, l.locktype, l.relation::regclass, l.mode, l.granted
FROM pg_locks l WHERE NOT l.granted;`,
          },
          {
            title: "Cancel or kill a session",
            lang: "sql",
            desc: "Always try pg_cancel_backend first: it stops the query and the client gets an error it can handle. Terminating a backend rolls back its open transaction; never kill a PostgreSQL process with kill -9 from the shell, which makes the postmaster restart every connection to guarantee shared memory is consistent.",
            warn: "Never kill -9 a PostgreSQL backend from the shell: the postmaster then restarts every connection to protect shared memory.",
            code: `SELECT pg_cancel_backend(48213);          -- cancel the current query, keep the connection
SELECT pg_terminate_backend(48213);       -- close the connection
SELECT pg_terminate_backend(pid) FROM pg_stat_activity
WHERE state = 'idle in transaction' AND now() - state_change > interval '10 minutes';`,
            output: ` pg_cancel_backend
-------------------
 t
(1 row)`,
          },
        ],
      },
      {
        title: "Health Numbers",
        snippets: [
          {
            title: "Cache hit ratio, rollbacks, temp files, deadlocks",
            lang: "sql",
            desc: "A busy OLTP database usually serves over 99 percent of reads from shared_buffers; a steady drop means the working set outgrew memory. temp_files counts sorts and hashes that spilled to disk, the signal to look at work_mem or at the queries doing big sorts.",
            code: `SELECT datname,
       round(100.0 * blks_hit / nullif(blks_hit + blks_read, 0), 2) AS cache_hit_pct,
       xact_commit, xact_rollback, deadlocks, temp_files, pg_size_pretty(temp_bytes) AS temp
FROM pg_stat_database WHERE datname = current_database();`,
            output: ` datname | cache_hit_pct | xact_commit | xact_rollback | deadlocks | temp_files | temp
---------+---------------+-------------+---------------+-----------+------------+-------
 shop    |         99.42 |   418220913 |         12044 |         3 |       1812 | 38 GB
(1 row)`,
          },
          {
            title: "What is in shared_buffers right now",
            added: true,
            lang: "sql",
            tag: "pg_buffercache",
            desc: "pg_buffercache shows one row per shared buffer, so you can see which tables and indexes occupy the cache and how much of each is dirty. A table that takes most of shared_buffers but is rarely queried hints at a sequential scan evicting the hot set. The query scans all buffers, so run it occasionally, not from a dashboard every few seconds.",
            code: `CREATE EXTENSION IF NOT EXISTS pg_buffercache;
SELECT c.relname, count(*) AS buffers,
       pg_size_pretty(count(*) * current_setting('block_size')::bigint) AS cached,
       round(100.0 * count(*) / (SELECT setting::int FROM pg_settings WHERE name = 'shared_buffers'), 1) AS pct_of_cache,
       count(*) FILTER (WHERE b.isdirty) AS dirty
FROM pg_buffercache b
JOIN pg_class c ON b.relfilenode = pg_relation_filenode(c.oid)
WHERE b.reldatabase = (SELECT oid FROM pg_database WHERE datname = current_database())
GROUP BY c.relname ORDER BY buffers DESC LIMIT 10;`,
          },
          {
            title: "Tables read by sequential scans",
            lang: "sql",
            code: `SELECT relname, seq_scan, seq_tup_read, idx_scan, n_live_tup
FROM pg_stat_user_tables
WHERE seq_scan > 0 AND n_live_tup > 100000
ORDER BY seq_tup_read DESC LIMIT 5;`,
            output: `  relname  | seq_scan | seq_tup_read | idx_scan  | n_live_tup
-----------+----------+--------------+-----------+------------
 events    |     4120 |  13588230410 |     91002 |    3298114
 customers |      212 |     44529328 | 418220011 |     210044
(2 rows)`,
          },
          {
            title: "I/O by backend type and checkpoints",
            lang: "sql",
            since: 16,
            desc: "pg_stat_io, added in 16, shows who reads and writes: client backends, autovacuum, the checkpointer or background writer, which tells you whether slow I/O comes from queries or from maintenance.",
            code: `SELECT backend_type, object, context, reads, writes, extends, hits
FROM pg_stat_io WHERE reads > 0 OR writes > 0 ORDER BY reads DESC LIMIT 5;`,
          },
          {
            title: "Checkpoints: timed or forced",
            lang: "sql",
            since: 17,
            desc: "Many requested checkpoints compared with timed ones mean max_wal_size is too small for the write load, so checkpoints run early and more often than checkpoint_timeout intends. In 17 these counters moved from pg_stat_bgwriter to pg_stat_checkpointer.",
            code: `SELECT num_timed, num_requested, write_time, buffers_written FROM pg_stat_checkpointer;`,
            output: ` num_timed | num_requested | write_time | buffers_written
-----------+---------------+------------+-----------------
      4120 |           388 |   91204411 |         8804213
(1 row)`,
          },
          {
            title: "Is the server up",
            lang: "bash",
            code: `pg_isready -h db1 -p 5432
SELECT pg_postmaster_start_time(), now() - pg_postmaster_start_time() AS uptime, version();`,
            output: `db1:5432 - accepting connections`,
          },
        ],
      },
      {
        title: "Major Version Upgrades",
        snippets: [
          {
            title: "pg_upgrade: minutes instead of a dump and restore",
            lang: "bash",
            selfHosted: true,
            desc: "pg_upgrade reuses the data files and only rebuilds the system catalogs, so a large database moves to a new major version in minutes. Run --check first, stop both clusters, keep a backup, and remember extensions must be installed in the new version too.",
            code: `pg_upgrade --check -b /usr/lib/postgresql/17/bin -B /usr/lib/postgresql/18/bin \\
  -d /var/lib/postgresql/17/main -D /var/lib/postgresql/18/main
pg_upgrade -b ... -B ... -d ... -D ... --link --jobs 8     # hard links: fast, old cluster unusable after start
vacuumdb --all --analyze-in-stages                         # before 18: statistics must be rebuilt`,
          },
          {
            title: "Upgrading to 18: --swap and kept statistics",
            lang: "bash",
            since: 18,
            selfHosted: true,
            desc: "--swap moves the old data directories into the new cluster instead of copying or linking file by file, the fastest mode for clusters with many relations. Upgrades to 18 also keep most planner statistics, so the new cluster plans well from the first query instead of after a full ANALYZE.",
            code: `pg_upgrade -b /usr/lib/postgresql/17/bin -B /usr/lib/postgresql/18/bin -d ... -D ... --swap --jobs 8
vacuumdb --all --analyze-in-stages --missing-stats-only    # 18 carries planner statistics over; fill only the gaps`,
          },
        ],
      },
    ],
  },
  {
    id: "extensions",
    title: "Extensions",
    groups: [
      {
        title: "Manage Extensions",
        snippets: [
          {
            title: "Install, list, update",
            lang: "sql",
            desc: "CREATE EXTENSION installs objects into the current database only, from files that must already be present on the server; contrib extensions ship with PostgreSQL, others such as pgvector or PostGIS are separate packages. Managed services allow a fixed list, so check it before designing around an extension.",
            code: `SELECT name, default_version, installed_version FROM pg_available_extensions ORDER BY name;
CREATE EXTENSION IF NOT EXISTS pgcrypto;
ALTER EXTENSION pg_stat_statements UPDATE;
\\dx
DROP EXTENSION IF EXISTS hstore;`,
            output: `                                   List of installed extensions
        Name        | Version |   Schema   |                    Description
--------------------+---------+------------+----------------------------------------------------
 pg_stat_statements |    1.12 | public     | track planning and execution statistics of all SQL
 pgcrypto           |     1.3 | public     | cryptographic functions
 plpgsql            |     1.0 | pg_catalog | PL/pgSQL procedural language
(3 rows)`,
          },
        ],
      },
      {
        title: "Popular Extensions",
        snippets: [
          {
            title: "pgvector: similarity search on embeddings",
            lang: "sql",
            desc: "pgvector adds a vector type and distance operators: <-> for Euclidean, <=> for cosine and <#> for negative inner product. An HNSW index makes nearest neighbour queries approximate but fast; the ORDER BY must use the same operator as the index's operator class, and LIMIT must be present for the index to be used.",
            code: `CREATE EXTENSION IF NOT EXISTS vector;
CREATE TABLE docs (id bigint PRIMARY KEY, body text, embedding vector(1536));
CREATE INDEX ON docs USING hnsw (embedding vector_cosine_ops);
SELECT id, body, embedding <=> $1 AS distance      -- $1: the query embedding
FROM docs ORDER BY embedding <=> $1 LIMIT 5;`,
          },
          {
            title: "PostGIS: distance and nearby searches",
            lang: "sql",
            desc: "The geography type measures in meters on the Earth's surface, which is what store locators and delivery radii need; geometry is faster and planar, better for projected data. ST_MakePoint takes longitude first, then latitude, the reverse of how most people write coordinates.",
            code: `CREATE EXTENSION IF NOT EXISTS postgis;
CREATE TABLE stores (id bigint PRIMARY KEY, name text, location geography(Point, 4326));
CREATE INDEX ON stores USING gist (location);
SELECT name, round(ST_Distance(location, ST_MakePoint(23.5947, 46.7712)::geography)) AS meters
FROM stores
WHERE ST_DWithin(location, ST_MakePoint(23.5947, 46.7712)::geography, 5000)
ORDER BY location <-> ST_MakePoint(23.5947, 46.7712)::geography LIMIT 5;`,
            output: `    name     | meters
-------------+--------
 Cluj Center |    412
 Cluj Iulius |   3140
(2 rows)`,
          },
          {
            title: "pgcrypto: password hashes and random bytes",
            lang: "sql",
            tag: "pgcrypto",
            desc: "crypt with a bcrypt salt stores a slow, salted hash, so a leaked table does not reveal passwords. Hashing in the application is usually better still, because the plain password then never travels to the database or into its logs.",
            code: `CREATE EXTENSION IF NOT EXISTS pgcrypto;
UPDATE users SET password_hash = crypt('user-password', gen_salt('bf', 12)) WHERE id = 1;
SELECT id FROM users WHERE email = 'ana@example.com' AND password_hash = crypt('user-password', password_hash);
SELECT encode(gen_random_bytes(32), 'hex') AS api_token;`,
          },
          {
            title: "pgcrypto: encrypt a column with pgp_sym_encrypt",
            added: true,
            lang: "sql",
            tag: "pgcrypto",
            desc: "pgp_sym_encrypt stores ciphertext in a bytea column, so a stolen backup or a replica does not expose the values. The key travels with every query and can land in pg_stat_statements or the server log, so pass it as a bind parameter from the application and keep it in a secrets manager. Encrypted columns cannot be indexed or searched by value; store a separate keyed hash (hmac) if you need equality lookups.",
            code: `CREATE EXTENSION IF NOT EXISTS pgcrypto;
ALTER TABLE customers ADD COLUMN ssn_enc bytea, ADD COLUMN ssn_hmac bytea;
UPDATE customers
SET ssn_enc  = pgp_sym_encrypt('123-45-6789', $1, 'cipher-algo=aes256'),   -- $1: key from the app
    ssn_hmac = hmac('123-45-6789', $2, 'sha256')                           -- $2: separate lookup key
WHERE id = 12;
SELECT pgp_sym_decrypt(ssn_enc, $1) FROM customers WHERE ssn_hmac = hmac('123-45-6789', $2, 'sha256');`,
          },
          {
            title: "postgres_fdw: query another PostgreSQL server",
            lang: "sql",
            code: `CREATE EXTENSION IF NOT EXISTS postgres_fdw;
CREATE SERVER legacy FOREIGN DATA WRAPPER postgres_fdw OPTIONS (host 'old-db', dbname 'shop');
CREATE USER MAPPING FOR app SERVER legacy OPTIONS (user 'reader', password 'change-me');
CREATE SCHEMA legacy;
IMPORT FOREIGN SCHEMA public LIMIT TO (orders, customers) FROM SERVER legacy INTO legacy;
SELECT count(*) FROM legacy.orders WHERE created_at >= '2026-01-01';`,
          },
          {
            title: "pg_cron: scheduled jobs inside the database",
            lang: "sql",
            tag: "pg_cron",
            code: `CREATE EXTENSION IF NOT EXISTS pg_cron;     -- needs shared_preload_libraries = 'pg_cron'
SELECT cron.schedule('refresh-revenue', '*/15 * * * *', 'REFRESH MATERIALIZED VIEW CONCURRENTLY daily_revenue');
SELECT cron.schedule('purge-sessions', '0 3 * * *', $$DELETE FROM sessions WHERE expires_at < now()$$);
SELECT jobid, jobname, schedule, active FROM cron.job;
SELECT cron.unschedule('purge-sessions');`,
            output: ` jobid |     jobname     |   schedule   | active
-------+-----------------+--------------+--------
     1 | refresh-revenue | */15 * * * * | t
     2 | purge-sessions  | 0 3 * * *    | t
(2 rows)`,
          },
        ],
        tables: [
          {
            title: "Small ones worth knowing",
            columns: ["Extension", "What it adds"],
            rows: [
              ["citext", "case insensitive text type, handy for emails"],
              ["pg_trgm", "trigram similarity and fast LIKE with leading wildcards"],
              ["unaccent", "strip accents for search"],
              ["btree_gist", "scalar columns in GiST indexes and exclusion constraints"],
              ["hstore", "a flat key/value type, older than jsonb"],
              ["pgstattuple", "exact table and index bloat numbers"],
              ["pg_buffercache", "what is in shared_buffers right now"],
              ["pg_partman", "automatic creation and retention of time partitions"],
              ["pg_repack", "rebuild bloated tables and indexes without long locks"],
              ["TimescaleDB", "time series hypertables, compression, continuous aggregates"],
            ],
          },
        ],
      },
    ],
  },
  {
    id: "from-code",
    title: "PostgreSQL From Code",
    groups: [
      {
        title: "The Same Query in Five Languages",
        snippets: [
          {
            title: "Python: psycopg 3",
            lang: "python",
            desc: "%s here is a parameter placeholder, not Python string formatting: the values travel separately from the SQL, so quotes in the data cannot change the query. psycopg 3 also supports COPY from Python objects with cur.copy(), which is far faster than executemany for bulk loads.",
            code: `import psycopg

with psycopg.connect("postgresql://app@db.internal/shop?sslmode=verify-full") as conn:
    with conn.cursor() as cur:
        cur.execute("SELECT id, total FROM orders WHERE customer_id = %s AND status = %s", (12, "paid"))
        for order_id, total in cur.fetchall():
            print(order_id, total)
        cur.execute("INSERT INTO tags (name) VALUES (%s) RETURNING id", ("oak",))
        tag_id = cur.fetchone()[0]
    # leaving the with block commits; an exception rolls back`,
            output: `10042 249.50
10049 199.00`,
          },
          {
            title: "Node.js: node-postgres (pg)",
            lang: "javascript",
            desc: "node-postgres returns bigint and numeric values as strings, because JavaScript numbers cannot hold every value exactly; parse them deliberately, or register a type parser. A transaction must run on one client checked out from the pool; calling pool.query for BEGIN and COMMIT may send them to different connections. Always release the client in finally, or the pool slowly runs dry.",
            code: `import pg from 'pg';
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 10 });

const { rows } = await pool.query(
  'SELECT id, total FROM orders WHERE customer_id = $1 AND status = $2', [12, 'paid']);

const client = await pool.connect();
try {
  await client.query('BEGIN');
  await client.query('UPDATE accounts SET balance = balance - $1 WHERE id = $2', [100, 1]);
  await client.query('COMMIT');
} catch (e) { await client.query('ROLLBACK'); throw e; } finally { client.release(); }`,
            output: `[ { id: '10042', total: '249.50' }, { id: '10049', total: '199.00' } ]`,
          },
          {
            title: "Go: pgx",
            lang: "go",
            code: `pool, err := pgxpool.New(ctx, os.Getenv("DATABASE_URL"))
if err != nil { return err }
defer pool.Close()

rows, err := pool.Query(ctx,
    "SELECT id, total FROM orders WHERE customer_id = $1 AND status = $2", 12, "paid")
if err != nil { return err }
defer rows.Close()
for rows.Next() {
    var id int64; var total pgtype.Numeric
    if err := rows.Scan(&id, &total); err != nil { return err }
}
return rows.Err()`,
          },
          {
            title: "Java: JDBC with HikariCP",
            lang: "java",
            code: `HikariConfig cfg = new HikariConfig();
cfg.setJdbcUrl("jdbc:postgresql://db.internal:5432/shop?sslmode=verify-full");
cfg.setUsername("app"); cfg.setPassword(System.getenv("DB_PASSWORD"));
cfg.setMaximumPoolSize(10);
try (var ds = new HikariDataSource(cfg);
     var con = ds.getConnection();
     var ps = con.prepareStatement("SELECT id, total FROM orders WHERE customer_id = ? AND status = ?")) {
  ps.setLong(1, 12); ps.setString(2, "paid");
  try (var rs = ps.executeQuery()) { while (rs.next()) { System.out.println(rs.getLong("id")); } }
}`,
          },
          {
            title: "PHP: PDO with pdo_pgsql",
            lang: "php",
            code: `$pdo = new PDO('pgsql:host=db.internal;dbname=shop;sslmode=verify-full', 'app', getenv('DB_PASSWORD'), [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
]);
$stmt = $pdo->prepare('SELECT id, total FROM orders WHERE customer_id = :c AND status = :s');
$stmt->execute(['c' => 12, 's' => 'paid']);
$rows = $stmt->fetchAll();
$id = $pdo->query("SELECT nextval('orders_id_seq')")->fetchColumn();`,
          },
          {
            title: "Connection strings: URI vs key/value, multiple hosts",
            added: true,
            lang: "bash",
            desc: "libpq, and most drivers built on it, accept both a postgresql:// URI and a space separated key=value string; special characters in a URI password must be percent-encoded. Listing several hosts with target_session_attrs=read-write makes the client try each in turn and keep the one that accepts writes, a simple failover without a proxy; prefer-standby or read-only routes reporting traffic to replicas.",
            code: `psql "postgresql://app:s3cr%40t@db1.internal:5432/shop?sslmode=verify-full&application_name=api"
psql "host=db1.internal port=5432 dbname=shop user=app sslmode=verify-full application_name=api"

# try hosts in order, keep the primary
psql "postgresql://app@db1,db2,db3/shop?target_session_attrs=read-write&connect_timeout=3"
psql "host=db1,db2 port=5432,5432 dbname=shop target_session_attrs=prefer-standby"   # 14+

# PG* environment variables and ~/.pgpass fill in what the string omits
export PGHOST=db1.internal PGDATABASE=shop PGUSER=app
echo 'db1.internal:5432:shop:app:s3cr@t' >> ~/.pgpass && chmod 600 ~/.pgpass`,
          },
        ],
      },
      {
        title: "Pools, ORMs and Habits",
        snippets: [
          {
            title: "Pool size: smaller than you think",
            lang: "sql",
            desc: "A database with 8 cores cannot run more than about 8 queries truly at once; hundreds of connections just queue inside PostgreSQL with more context switching and memory. Keep application pools small, add PgBouncer in transaction mode when many services connect, and watch the ratio of active to total connections.",
            code: `-- a starting point for the total across all application servers
connections ~= (CPU cores x 2) + number of disks
SELECT count(*) FILTER (WHERE state = 'active') AS active, count(*) AS total FROM pg_stat_activity;`,
            output: ` active | total
--------+-------
     11 |   412
(1 row)`,
          },
          {
            title: "See the SQL an ORM sends",
            lang: "sql",
            desc: "ORMs produce the N+1 pattern by default: one query for a list, then one per item for a relation. Eager loading (select_related, prefetch_related, joinedload, include, with) turns that into one or two queries. pg_stat_statements with a huge call count for a simple WHERE id = $1 query is the usual symptom.",
            code: `ALTER ROLE app SET log_min_duration_statement = 0;     -- temporarily: log everything app runs
# Django:     print(queryset.query), or django-debug-toolbar
# SQLAlchemy: create_engine(url, echo=True)
# Prisma:     new PrismaClient({ log: ['query'] })
# Laravel:    DB::enableQueryLog(); ... DB::getQueryLog();
ALTER ROLE app RESET log_min_duration_statement;`,
          },
          {
            title: "Bulk inserts from code: COPY beats INSERT",
            lang: "python",
            desc: "COPY streams rows in one command with no per statement overhead, typically ten times faster than batched INSERTs and a hundred times faster than single row inserts in a loop. Load into a staging table first when you need ON CONFLICT handling, then INSERT ... SELECT from it.",
            code: `# psycopg 3
with cur.copy("COPY events (user_id, kind, created_at) FROM STDIN") as copy:
    for row in rows:
        copy.write_row(row)
// node: pg-copy-streams;  Go: pool.CopyFrom(ctx, pgx.Identifier{"events"}, cols, pgx.CopyFromRows(rows))`,
          },
          {
            title: "Transactional outbox + idempotency key",
            added: true,
            lang: "sql",
            desc: "Avoid dual-write bugs between Postgres and Kafka/webhooks: write the business row and the outbox event in one transaction, and deduplicate webhooks with a unique idempotency key.",
            code: `BEGIN;
INSERT INTO payments (provider_event_id, amount_cents, status)
VALUES ($1, $2, 'captured')
ON CONFLICT (provider_event_id) DO NOTHING
RETURNING id;
-- Only if a row was returned (not a duplicate webhook):
INSERT INTO outbox_events (topic, payload)
VALUES ('payment.captured', jsonb_build_object('payment_id', $3, 'amount', $2));
COMMIT;`,
          },
          {
            title: "Keyset (cursor) pagination with row-value comparison",
            added: true,
            lang: "sql",
            desc: "Pair a composite B-tree index on (created_at DESC, id DESC) with a tuple comparison so deep pages never scan and discard OFFSET rows.",
            code: `CREATE INDEX CONCURRENTLY idx_orders_cursor ON orders (created_at DESC, id DESC);

SELECT id, created_at, total
FROM orders
WHERE (created_at, id) < ($1, $2)
ORDER BY created_at DESC, id DESC
LIMIT 25;`,
          },
        ],
        tables: [
          {
            title: "What breaks behind PgBouncer in transaction mode",
            columns: ["Feature", "Why it breaks", "Workaround"],
            rows: [
              ["SET without LOCAL", "the next transaction may run on another server connection", "SET LOCAL inside the transaction, or ALTER ROLE ... SET"],
              ["session advisory locks", "lock stays on a connection another client gets", "pg_advisory_xact_lock"],
              ["LISTEN", "notifications arrive on a connection you no longer hold", "a direct connection for listeners"],
              ["temporary tables", "they belong to one server session", "ON COMMIT DROP inside one transaction"],
              ["protocol level prepared statements", "the statement lives on one server connection", "PgBouncer 1.21+ max_prepared_statements"],
            ],
          },
        ],
      },
      {
        title: "Zero-Downtime Migrations",
        snippets: [
          {
            title: "Guard every migration with lock_timeout",
            added: true,
            lang: "sql",
            desc: "An ALTER TABLE waits for an ACCESS EXCLUSIVE lock; while queued, it blocks all new SELECTs and writes behind it. Fail fast with lock_timeout and retry rather than taking down the app.",
            code: `SET lock_timeout = '2s';
SET statement_timeout = '30s';
ALTER TABLE orders ADD COLUMN IF NOT EXISTS notes text DEFAULT '';`,
            note: "Since PostgreSQL 11, ADD COLUMN ... DEFAULT with a constant (non-volatile) value is metadata-only and does not rewrite the table.",
          },
          {
            title: "Add CHECK or FOREIGN KEY without blocking reads/writes",
            added: true,
            lang: "sql",
            desc: "NOT VALID skips scanning existing rows under ACCESS EXCLUSIVE; VALIDATE CONSTRAINT then scans under SHARE UPDATE EXCLUSIVE, allowing normal reads and writes concurrently.",
            code: `-- Step 1: fast metadata lock only
ALTER TABLE orders
  ADD CONSTRAINT fk_orders_user FOREIGN KEY (user_id) REFERENCES users (id) NOT VALID;

-- Step 2: validates existing rows without blocking reads/writes
ALTER TABLE orders VALIDATE CONSTRAINT fk_orders_user;`,
          },
          {
            title: "Build or drop indexes online with CONCURRENTLY",
            added: true,
            lang: "sql",
            desc: "Must run outside an explicit BEGIN/COMMIT block. Check pg_index.indisvalid if a build fails mid-way, because an invalid index is still updated on writes without helping reads.",
            code: `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_orders_user_created
  ON orders (user_id, created_at DESC);

-- If it failed and left an INVALID index:
DROP INDEX CONCURRENTLY IF EXISTS idx_orders_user_created;`,
            warn: "Never run CREATE INDEX (without CONCURRENTLY) on a busy production table: it blocks all INSERT/UPDATE/DELETE until finished.",
          },
        ],
      },
    ],
  },
  {
    id: "error-codes",
    title: "Error Codes",
    groups: [
      {
        title: "SQLSTATE Codes Decoded",
        snippets: [
          {
            title: "Catch errors by SQLSTATE, not by message text",
            lang: "python",
            desc: "Message texts are translated with lc_messages and change between versions; SQLSTATE codes are stable and documented. Retry logic should key on 40001 and 40P01, and unique violations on 23505, never on string matching.",
            code: `# psycopg 3
from psycopg import errors
try:
    cur.execute("INSERT INTO tags (name) VALUES (%s)", ("oak",))
except errors.UniqueViolation:
    conn.rollback()
# node-postgres: if (err.code === '23505') { ... }
# JDBC: if ("40001".equals(e.getSQLState())) { retry(); }`,
          },
          {
            title: "Retry loop for serialization failures and deadlocks",
            added: true,
            lang: "python",
            desc: "Under SERIALIZABLE or REPEATABLE READ isolation, and whenever deadlocks are possible, a correct application must be ready to rerun the whole transaction, not just the failed statement. Retry only on 40001 and 40P01, roll back first, back off with jitter, and cap the attempts so a persistent conflict surfaces as an error.",
            code: `import random, time
from psycopg import errors

RETRYABLE = (errors.SerializationFailure, errors.DeadlockDetected)   # 40001, 40P01

def run_in_transaction(conn, work, attempts=5):
    for attempt in range(attempts):
        try:
            with conn.transaction():          # BEGIN ... COMMIT, ROLLBACK on exception
                return work(conn)
        except RETRYABLE:
            if attempt == attempts - 1:
                raise
            time.sleep((2 ** attempt) * 0.05 + random.random() * 0.05)`,
          },
        ],
        tables: [
          {
            title: "SQLSTATE codes",
            columns: ["SQLSTATE", "Name", "Message", "Usual fix"],
            rows: [
              ["23505", "unique_violation", "duplicate key value violates unique constraint", "ON CONFLICT, or check the sequence with setval after a bulk load"],
              ["23503", "foreign_key_violation", "insert or update on table violates foreign key constraint", "insert the parent first, or delete children first"],
              ["23502", "not_null_violation", "null value in column violates not-null constraint", "provide the value or a DEFAULT"],
              ["23514", "check_violation", "new row violates check constraint", "fix the data, or the constraint"],
              ["22001", "string_data_right_truncation", "value too long for type character varying(n)", "widen the column or validate length"],
              ["22P02", "invalid_text_representation", "invalid input syntax for type integer", "cast or validate input; empty string is not NULL"],
              ["22003", "numeric_value_out_of_range", "integer out of range", "bigint, especially for ids"],
              ["22012", "division_by_zero", "division by zero", "x / nullif(y, 0)"],
              ["42P01", "undefined_table", "relation \"orders\" does not exist", "schema missing from search_path, or quoted mixed case name"],
              ["42703", "undefined_column", "column \"Name\" does not exist", "unquoted names fold to lower case"],
              ["42883", "undefined_function", "function lower(integer) does not exist", "add an explicit cast"],
              ["42601", "syntax_error", "syntax error at or near", "often a reserved word such as user or order used as a name"],
              ["42501", "insufficient_privilege", "permission denied for table orders", "GRANT, and ALTER DEFAULT PRIVILEGES for new tables"],
              ["42P07", "duplicate_table", "relation already exists", "IF NOT EXISTS"],
              ["2BP01", "dependent_objects_still_exist", "cannot drop table because other objects depend on it", "drop the dependents, or CASCADE with care"],
              ["25P02", "in_failed_sql_transaction", "current transaction is aborted, commands ignored until end of transaction block", "ROLLBACK, or use a savepoint"],
              ["40001", "serialization_failure", "could not serialize access", "retry the whole transaction"],
              ["40P01", "deadlock_detected", "deadlock detected", "retry; lock rows in a consistent order"],
              ["55P03", "lock_not_available", "could not obtain lock / lock timeout", "retry later; find the blocker"],
              ["57014", "query_canceled", "canceling statement due to statement timeout", "tune the query or the timeout"],
              ["53300", "too_many_connections", "sorry, too many clients already", "a pooler, smaller pools"],
              ["53100", "disk_full", "could not extend file: No space left on device", "free space; check WAL and replication slots"],
              ["28P01", "invalid_password", "password authentication failed for user", "the password, or md5 versus SCRAM"],
              ["3D000", "invalid_catalog_name", "database \"shop\" does not exist", "typo, or createdb"],
              ["08006", "connection_failure", "server closed the connection unexpectedly", "server logs: crash, OOM killer, or idle timeout"],
            ],
          },
        ],
      },
      {
        title: "Messages You Will See",
        snippets: [
          {
            title: "Connection refused and pg_hba.conf rejects",
            lang: "bash",
            desc: "Connection refused means nothing is listening at that address and port, so check the service, listen_addresses and firewalls. no pg_hba.conf entry means the server is reachable and refused the combination of address, user, database and SSL; the message tells you exactly which line to add.",
            code: `sudo systemctl status postgresql                 # is it running?
SHOW listen_addresses;  SHOW port;                # is it listening beyond localhost?
-- add a pg_hba.conf line for 10.0.9.4, then SELECT pg_reload_conf();`,
            output: `psql: error: connection to server at "db.internal" (10.0.3.17), port 5432 failed: Connection refused
\tIs the server running on that host and accepting TCP/IP connections?
psql: error: connection to server at "db.internal" (10.0.3.17), port 5432 failed: FATAL:  no pg_hba.conf entry for host "10.0.9.4", user "app", database "shop", SSL encryption`,
          },
          {
            title: "Mixed case names and relation does not exist",
            lang: "sql",
            desc: "PostgreSQL folds unquoted identifiers to lower case, while quoted ones keep their exact case. Tools that generate DDL with quotes, as many ORMs and migration tools from other databases do, create names that must be quoted forever after. Lowercase snake_case avoids the whole problem.",
            code: `CREATE TABLE "Customers" ("Name" text);
SELECT Name FROM Customers;              -- fails: both fold to lower case
SELECT "Name" FROM "Customers";          -- works
ALTER TABLE "Customers" RENAME TO customers;`,
            output: `ERROR:  relation "customers" does not exist
LINE 1: SELECT Name FROM Customers;
                         ^`,
          },
          {
            title: "current transaction is aborted",
            lang: "sql",
            desc: "After an error, PostgreSQL refuses every statement in the transaction until it ends, so a web request that swallowed the first error and continued sees this second one. Roll back, or wrap the risky statement in a SAVEPOINT; psql's ON_ERROR_ROLLBACK does this automatically for interactive use.",
            code: `BEGIN;
SELECT 1/0;
SELECT 1;       -- any statement now fails
ROLLBACK;`,
            output: `ERROR:  division by zero
ERROR:  current transaction is aborted, commands ignored until end of transaction block`,
          },
          {
            title: "Out of memory and the OOM killer",
            lang: "bash",
            desc: "When Linux runs out of memory it kills the biggest process, and PostgreSQL then restarts all sessions to protect shared memory. The usual causes are work_mem multiplied by many connections and complex queries, or too little RAM for shared_buffers plus connections. Set vm.overcommit_memory = 2 on dedicated database servers so allocations fail inside PostgreSQL instead.",
            code: `sudo dmesg -T | grep -i -E 'killed process|out of memory'
grep -i 'terminated by signal 9' /var/log/postgresql/postgresql-18-main.log
SHOW work_mem;  SHOW max_connections;  SHOW shared_buffers;`,
            output: `LOG:  server process (PID 48213) was terminated by signal 9: Killed
LOG:  terminating any other active server processes
LOG:  all server processes terminated; reinitializing`,
          },
        ],
      },
    ],
  },
  {
    id: "versions-mysql",
    title: "Versions & MySQL",
    groups: [
      {
        title: "Supported Releases",
        snippets: [
          {
            title: "Which version am I on, and should I upgrade",
            lang: "sql",
            desc: "Each major version gets five years of fixes. Minor releases, such as 18.5 to 18.6, contain only bug and security fixes and need just a restart with new binaries, so apply them promptly. Major upgrades change the data format and need pg_upgrade, a dump and restore, or logical replication. PostgreSQL 14 reaches end of life on November 12, 2026, so plan that upgrade now.",
            code: `SELECT version();
SHOW server_version_num;          -- 180006: easy to compare in scripts
psql --version`,
            output: ` server_version_num
--------------------
             180006
(1 row)`,
          },
        ],
        tables: [
          {
            title: "Supported releases",
            columns: ["Version", "Released", "Supported until", "Latest minor, September 2026"],
            rows: [
              ["19", "beta 4 on September 24, 2026; release candidate planned for early October, final release possibly in October", "five years after release", "beta"],
              ["18", "September 25, 2025", "November 14, 2030", "18.6"],
              ["17", "September 26, 2024", "November 8, 2029", "17.11"],
              ["16", "September 14, 2023", "November 9, 2028", "16.15"],
              ["15", "October 13, 2022", "November 11, 2027", "15.19"],
              ["14", "September 30, 2021", "November 12, 2026", "14.24"],
              ["13", "September 24, 2020", "ended November 13, 2025", "13.23, final"],
            ],
          },
        ],
      },
      {
        title: "What Is New",
        snippets: [
          {
            title: "PostgreSQL 18 highlights",
            lang: "sql",
            since: 18,
            code: `SHOW io_method;                                   -- asynchronous I/O
SELECT uuidv7();                                  -- time ordered UUIDs
ALTER TABLE t ADD COLUMN c int GENERATED ALWAYS AS (a + b);   -- virtual by default
UPDATE t SET x = 1 RETURNING old.x, new.x;       -- OLD and NEW in RETURNING
PRIMARY KEY (id, valid WITHOUT OVERLAPS)          -- temporal keys
-- also: B-tree skip scan, statistics kept by pg_upgrade, EXPLAIN ANALYZE shows BUFFERS by default,
-- OAuth authentication, data checksums on by default, md5 passwords deprecated, casefold()`,
          },
          {
            title: "PostgreSQL 19, as of beta 4",
            lang: "sql",
            since: 19,
            desc: "This list follows the 19 release notes and the beta 4 announcement of September 24, 2026. The release candidate is planned for early October and the final release could follow in October, but may slip; test against the release you deploy.",
            code: `INSERT ... ON CONFLICT (k) DO SELECT RETURNING id;          -- get or create in one statement
REPACK orders;                                              -- replaces VACUUM FULL and CLUSTER
WAIT FOR LSN '0/3F2A1B8' WITH (TIMEOUT '2s');               -- read your own writes on a replica
SELECT lag(price) IGNORE NULLS OVER (ORDER BY day) FROM prices;
-- also: sequences replicated by logical replication, pg_plan_advice, parallel autovacuum,
-- jit off by default, a warning after every md5 login, RADIUS authentication removed`,
          },
          {
            title: "Announced for 19, then reverted",
            lang: "sql",
            desc: "Articles written in the spring still describe these as PostgreSQL 19 features. The community removed them late in the beta to keep the release reliable, so code or plans built on them need to wait for PostgreSQL 20.",
            code: `-- committed during the 19 cycle and removed before release, likely to return in 20:
GROUP BY ALL                                   -- reverted in July: wrong results with some ORDER BY cases
ALTER TABLE ... MERGE PARTITIONS / SPLIT PARTITION   -- reverted in August: correctness problems
SQL/PGQ property graphs (GRAPH_TABLE)          -- reverted on September 7
UPDATE / DELETE ... FOR PORTION OF             -- reverted on September 15: concurrency problem
online enabling of data checksums              -- reverted on September 16
pg_get_role_ddl() and related DDL functions    -- removed in beta 4`,
          },
        ],
      },
      {
        title: "PostgreSQL Next to MySQL",
        snippets: [
          {
            title: "Behaviour that surprises people coming from MySQL",
            lang: "sql",
            desc: "PostgreSQL is strict where MySQL is forgiving: no silent truncation, no zero dates, no implicit casts between text and numbers, case sensitive string comparison by default, and GROUP BY must name every non aggregated column unless it is functionally dependent on the key. Porting mostly means fixing queries that relied on MySQL guessing.",
            code: `SELECT 'abc' = 'ABC';                          -- false: comparisons are case sensitive
SELECT '5' + 3;                                -- 8 only because '5' is an untyped literal
SELECT '5'::text + 3;                          -- error: no implicit text to number cast
SELECT count(*) FROM t WHERE flag = '';        -- '' is not NULL and not 0
BEGIN; CREATE TABLE x (id int); ROLLBACK;      -- DDL rolls back too`,
            output: `ERROR:  operator does not exist: text + integer
LINE 1: SELECT '5'::text + 3;
                         ^
HINT:  No operator matches the given name and argument types. You might need to add explicit type casts.`,
          },
        ],
        tables: [
          {
            title: "The same task, translated",
            columns: ["Task", "MySQL", "PostgreSQL"],
            rows: [
              ["auto increment key", "id INT AUTO_INCREMENT PRIMARY KEY", "id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY"],
              ["quote an identifier", "backticks around the name", "\"order\""],
              ["upsert", "ON DUPLICATE KEY UPDATE x = VALUES(x)", "ON CONFLICT (k) DO UPDATE SET x = EXCLUDED.x"],
              ["insert or skip", "INSERT IGNORE", "ON CONFLICT DO NOTHING"],
              ["paging", "LIMIT 20, 10", "LIMIT 10 OFFSET 20"],
              ["null fallback", "IFNULL(a, b)", "coalesce(a, b)"],
              ["join strings in a group", "GROUP_CONCAT(x SEPARATOR ',')", "string_agg(x, ',')"],
              ["format a date", "DATE_FORMAT(d, '%Y-%m')", "to_char(d, 'YYYY-MM')"],
              ["boolean", "TINYINT(1)", "boolean"],
              ["date and time", "DATETIME", "timestamp, or timestamptz for instants"],
              ["case insensitive match", "default collation", "ILIKE, citext or a nondeterministic collation"],
              ["last inserted id", "LAST_INSERT_ID()", "INSERT ... RETURNING id"],
              ["show tables", "SHOW TABLES", "\\dt"],
              ["describe a table", "DESCRIBE t", "\\d t"],
              ["running queries", "SHOW PROCESSLIST", "SELECT * FROM pg_stat_activity"],
              ["dump", "mysqldump", "pg_dump"],
            ],
          },
          {
            title: "One task, three databases",
            columns: ["", "PostgreSQL", "MySQL", "SQLite"],
            rows: [
              ["best at", "complex queries, data integrity, extensions", "simple web workloads, replication, managed hosting", "embedded, single file, zero administration"],
              ["concurrency", "MVCC, row locks, many writers", "MVCC in InnoDB, row locks", "one writer at a time"],
              ["JSON", "jsonb with GIN indexes, jsonpath, JSON_TABLE", "JSON type, multi valued indexes, JSON_TABLE", "JSON functions on text"],
              ["upsert", "ON CONFLICT, MERGE", "ON DUPLICATE KEY UPDATE", "ON CONFLICT"],
              ["transactional DDL", "yes", "no", "yes"],
              ["partial and expression indexes", "yes", "functional indexes, no partial", "yes"],
              ["license", "PostgreSQL License, permissive", "GPL plus commercial", "public domain"],
            ],
          },
        ],
      },
      {
        title: "Removed and Renamed",
        snippets: [
          {
            title: "recovery.conf is gone",
            lang: "ini",
            tag: "Removed in 12",
            since: 12,
            desc: "Scripts and runbooks written before PostgreSQL 12 still create recovery.conf; a 12 or newer server refuses to start when it finds one, which is a nasty surprise during a restore.",
            code: `recovery.conf                         -- recovery.signal or standby.signal, settings in postgresql.conf
standby_mode = on                     -- standby.signal
trigger_file                          -- pg_promote() or pg_ctl promote`,
          },
          {
            title: "Renamed in 13",
            lang: "ini",
            tag: "Removed in 13",
            code: `wal_keep_segments = 64                -- wal_keep_size = '1GB'
pg_stat_statements.total_time         -- total_exec_time, plus total_plan_time
pg_stat_statements.mean_time          -- mean_exec_time`,
          },
          {
            title: "Changed in 15",
            lang: "sql",
            tag: "Removed in 15",
            code: `pg_start_backup() / pg_stop_backup()  -- pg_backup_start() / pg_backup_stop(); exclusive mode removed
CREATE on schema public for PUBLIC     -- revoked by default in new databases; GRANT it explicitly`,
          },
          {
            title: "Removed in 16 and 17",
            lang: "ini",
            tag: "Removed in 17",
            code: `promote_trigger_file                  -- removed in 16: pg_promote()
vacuum_defer_cleanup_age              -- removed in 16: hot_standby_feedback or a replication slot
old_snapshot_threshold                -- removed in 17
db_user_namespace                     -- removed in 17
adminpack extension                   -- removed in 17
pg_stat_bgwriter.checkpoints_timed    -- 17: pg_stat_checkpointer.num_timed`,
          },
        ],
      },
    ],
  },
];
