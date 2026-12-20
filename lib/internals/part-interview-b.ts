import type { BookPage } from "./types";

const pg = "https://www.postgresql.org/docs/current";

export const interviewPagesB: BookPage[] = [
  {
    n: 36,
    slug: "sde2-plans",
    part: "interview",
    title: "SDE-2: plans and index order",
    kicker: "Read the actual line. Then write the index that matches the statement.",
    level: "interview",
    sources: [
      { label: "PostgreSQL EXPLAIN", href: `${pg}/sql-explain.html` },
      { label: "PostgreSQL multicolumn indexes", href: `${pg}/indexes-multicolumn.html` },
    ],
    blocks: [
      {
        type: "qa",
        level: "sde2",
        q: "The endpoint times out. This is the plan. What do you say?",
        a: "The sequential scan removes about five million rows to keep forty thousand, and shared read means those pages were not cached. The estimate of 80 rows is far from the actual 40,000, so I would also check when this table was last analyzed, but the missing access path is already enough. I would select only the columns the page renders, put user_id, status, and created_at into one index in that order, and LIMIT the fifty rows in SQL instead of filtering in the application.",
        plan: `Seq Scan on orders  (actual time=12..940 rows=40000 loops=1)
  Filter: (user_id = 42)
  Rows Removed by Filter: 4960000
  Buffers: shared hit=1200 read=64000`,
        sql: `CREATE INDEX CONCURRENTLY orders_user_status_created_idx
  ON orders (user_id, status, created_at DESC)
  INCLUDE (total_cents);`,
      },
      {
        type: "qa",
        level: "sde2",
        q: "Queries are user_id plus a created_at range, and sometimes also status = 'paid'. Which index?",
        a: "If both queries are hot, (user_id, status, created_at) serves the one that filters status, and the one that does not can still seek on user_id. If status is rarely in the predicate, (user_id, created_at) INCLUDE (status) keeps status as a filter in the leaf instead of a column I have to seek. Equality columns go left of the range. I do not rely on skip scan, added in PostgreSQL 18, to rescue a missing leading column when that column is a high-cardinality id.",
      },
      {
        type: "qa",
        level: "sde2",
        q: "The login query is WHERE lower(email) = lower($1) and it sequential-scans. There is already an index on email.",
        a: "The index is on email, and the predicate is on lower(email). The planner cannot descend the plain index. I create an expression index that matches the call exactly, and I keep the expression in the query. A unique index on lower(email) is also how you stop Ada and ada as two accounts.",
        sql: `CREATE UNIQUE INDEX users_email_lower_idx ON users (lower(email));

SELECT id FROM users WHERE lower(email) = lower($1);`,
      },
      {
        type: "qa",
        level: "sde2",
        q: "Unique on email still allowed two rows. Both emails were null.",
        a: "In PostgreSQL a default unique index treats nulls as distinct, so many rows may omit email. UNIQUE NULLS NOT DISTINCT, since PostgreSQL 15, makes those nulls conflict. A partial unique index is the older form when “missing” should not be unique but a present email must be.",
        sql: `CREATE UNIQUE INDEX users_email_unique
  ON users (email) NULLS NOT DISTINCT;`,
      },
    ],
  },
  {
    n: 37,
    slug: "sde3-internals",
    part: "interview",
    title: "SDE-3: the engine",
    kicker: "MVCC, the log, vacuum, and the scan that looked index-only.",
    level: "interview",
    sources: [
      { label: "PostgreSQL internals: storage", href: `${pg}/storage.html` },
      { label: "PostgreSQL WAL", href: `${pg}/wal.html` },
    ],
    blocks: [
      {
        type: "qa",
        level: "sde3",
        q: "Explain MVCC, and why the table grew even though the row count did not.",
        a: "UPDATE inserts a new tuple and sets xmax on the old one. Readers with an older snapshot still need the old tuple, so vacuum cannot delete it while any transaction might see it. An idle transaction holds that horizon open. Dead tuples and their index entries are the growth. Autovacuum reclaims tuples no snapshot can see. VACUUM FULL rewrites the file and locks out readers, so it is a maintenance window, not the steady state.",
      },
      {
        type: "qa",
        level: "sde3",
        q: "The plan says Index Only Scan and it is still slow. Heap Fetches is almost equal to the row count.",
        a: "The leaf has the columns, but the visibility map bit for those heap pages is clear, so PostgreSQL still opens the heap to test visibility. Updates clear the bit. VACUUM sets it. A table that is updated constantly will not stay all-visible. I would look at n_dead_tup and last_autovacuum, and lower the autovacuum scale factor on that table so the map is rebuilt before the heap fetches dominate.",
      },
      {
        type: "qa",
        level: "sde3",
        q: "What is a HOT update?",
        a: "If the update does not change any indexed column and the new tuple fits on the same heap page, PostgreSQL skips a new index entry. The original item pointer becomes a redirect to the new version. That keeps index maintenance off the hot path for a status or balance column. A lower heap fillfactor leaves room on the page so the next update still fits. pg_stat_all_tables splits n_tup_hot_upd from ordinary updates.",
      },
      {
        type: "qa",
        level: "sde3",
        q: "A crash happens one millisecond after COMMIT returned. Where is the data?",
        a: "In the write-ahead log. COMMIT flushed a commit record before it returned. The heap page may still have been dirty in shared_buffers. Recovery replays the WAL from the last checkpoint’s redo pointer. There is no separate undo log: a transaction without a commit record is not visible, and vacuum removes its tuples later. full_page_writes stores a whole page image after each checkpoint so a torn 8 kB write can be repaired. fsync stays on.",
      },
      {
        type: "qa",
        level: "sde3",
        q: "What is transaction-id wraparound?",
        a: "Xids are 32 bits and the order is circular. A tuple that is not frozen will eventually look like it was inserted in the future and vanish from snapshots. Vacuum freezes tuples old enough that every current and future transaction can see them, and the all-frozen bit lets later vacuums skip the page. If freezing falls behind, PostgreSQL stops accepting commands rather than lose that comparison. A stuck prepared transaction or a replica holding a snapshot is the usual reason vacuum could not finish.",
      },
    ],
  },
  {
    n: 38,
    slug: "sde3-load",
    part: "interview",
    title: "SDE-3: pooling, replicas, backups & incident triage",
    kicker: "Numbers first. Then the mechanism. Then the thing you would not do.",
    level: "interview",
    sources: [
      { label: "Number of database connections", href: "https://wiki.postgresql.org/wiki/Number_Of_Database_Connections" },
      { label: "PostgreSQL streaming replication", href: `${pg}/warm-standby.html` },
    ],
    blocks: [
      {
        type: "qa",
        level: "sde3",
        q: "Eight cores, the working set fits in cache, twenty app instances, each with a pool of twenty. The database falls over. What is the arithmetic?",
        a: "That is four hundred backends on eight cores. The PostgreSQL wiki’s starting point for active connections is about (cores × 2) plus spindles, and spindles are zero when the data is cached, so about sixteen busy backends, then measure. Little’s law agrees: two hundred queries a second held for 5 ms is one busy connection. The pool of four hundred exists because each instance sized itself as if it owned the server, and because transactions were held open across HTTP calls. I put PgBouncer in transaction mode in front, keep a server pool near that small number, and leave max_connections a little higher so an operator can still log in.",
      },
      {
        type: "qa",
        level: "sde3",
        q: "A user inserts a row and the next read, served by a replica, does not show it.",
        a: "Asynchronous streaming replication applies WAL after the primary has committed. The replica is behind, which is ordinary. Read-your-writes means this user’s following reads go to the primary, or to a replica that has replayed at least this write’s log position. Synchronous replication would wait for a standby before COMMIT returns, and that latency belongs on the commit path only if the product requires it. Other users can keep reading the replicas.",
      },
      {
        type: "qa",
        level: "sde3",
        q: "The service writes an order and publishes “order placed” to a queue. How do you keep those from diverging?",
        a: "I insert the order and an outbox row in the same PostgreSQL transaction. A worker reads the outbox, publishes, and marks the row sent. If the worker crashes after the publish, it publishes again, so the consumer is idempotent. I do not try to commit the database and the broker in one two-phase transaction for an ordinary service. A replica or a second database will not share this commit either.",
        sql: `BEGIN;
INSERT INTO orders (id, user_id, total_cents) VALUES ($1, $2, $3);
INSERT INTO outbox (id, topic, payload)
VALUES ($4, 'order.placed', jsonb_build_object('order_id', $1));
COMMIT;`,
      },
      {
        type: "qa",
        level: "sde3",
        q: "When would you leave a B+ tree engine for an LSM, and when would you leave PostgreSQL for a column store?",
        a: "A B+ tree keeps a point read and a range on one leaf chain, and it pays random page writes on update. An LSM makes ingest sequential and pays at compaction and on reads that check several runs. I would consider it for a huge append-mostly key space, not for the orders table I update in place. A column store is for scans of a few columns across a huge number of rows. PostgreSQL stays the system of record for the transaction. The scan moves to a warehouse fed by the outbox or by replication. SELECT * throws away both layouts.",
      },
      {
        type: "qa",
        level: "sde3",
        q: "Someone says the composite index is unnecessary because PostgreSQL 18 can skip-scan. What do you answer?",
        a: "Skip scan probes a later column by walking distinct values of a missing prefix, and EXPLAIN shows that as Index Searches. It helps when the skipped column has low cardinality. user_id does not. I still put equality columns first and the range last, and I treat skip scan as the plan that saves a query I did not design, not as the design.",
      },
      {
        type: "qa",
        level: "sde3",
        q: "A tiny ALTER TABLE ADD COLUMN DEFAULT NULL took down every API endpoint for 40 seconds. Why, and how do you stop it?",
        a: "ALTER TABLE needs ACCESS EXCLUSIVE. A 40-second analytics SELECT held ACCESS SHARE, so the ALTER queued behind it. Because PostgreSQL grants locks in queue order to prevent writer starvation, every subsequent app SELECT (needing ACCESS SHARE) queued behind the waiting ALTER TABLE. Fix: wrap migrations in SET lock_timeout = '2s' inside a retry loop, and verify pg_blocking_pids() if traffic stalls.",
        sql: `SET lock_timeout = '2s';
ALTER TABLE orders ADD COLUMN notes text;`,
      },
      {
        type: "qa",
        level: "sde3",
        q: "A table has 500M time-series events and deleting rows older than 90 days causes massive bloat and autovacuum lag. What changes?",
        a: "Convert it to declarative range partitioning by month or week (`PARTITION BY RANGE (created_at)`). Pruning keeps hot queries on current partitions, and retention becomes `DROP TABLE events_2026_09` or `DETACH PARTITION CONCURRENTLY`, freeing disk immediately with zero dead tuples.",
      },
      {
        type: "qa",
        level: "sde3",
        q: "How do PostgreSQL backups and Point-in-Time Recovery (PITR) protect against a bad DELETE without WHERE?",
        a: "Streaming replicas apply an accidental DELETE within milliseconds, and nightly pg_dump loses hours of commits. PITR pairs regular physical base backups (pg_basebackup / pgBackRest) with continuous WAL segment archiving to object storage. To recover, restore the last base backup prior to the mistake, set restore_command plus recovery_target_time = one second before the bad DELETE, replay WAL forward, verify the table, and promote.",
      },
      {
        type: "qa",
        level: "sde3",
        q: "API p99 latency just spiked 10x across all endpoints while database CPU looks low. What is your PostgreSQL triage order?",
        a: "1) Check pg_stat_activity for Lock wait_event_type and pg_blocking_pids(pid) — a waiting ALTER TABLE or idle-in-transaction session stalls traffic behind it. 2) Check PgBouncer SHOW POOLS (cl_waiting > 0) and app pool timeouts for connection exhaustion (transactions held open across external HTTP calls). 3) Inspect pg_stat_statements + EXPLAIN (ANALYZE, BUFFERS) for sudden plan flips or stale ANALYZE stats, plus pg_stat_user_tables for n_dead_tup bloat. 4) Check pg_stat_replication replay_lag and storage IOPS / checkpoint spikes.",
        sql: `SELECT pid, state, wait_event_type, wait_event,
       NOW() - query_start AS duration,
       pg_blocking_pids(pid) AS blocked_by,
       LEFT(query, 100) AS query
FROM pg_stat_activity
WHERE state != 'idle'
ORDER BY duration DESC;`,
      },
    ],
  },
];
