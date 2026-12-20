import type { Concept } from "../types";

export const backendOpsConcepts: Concept[] = [
  {
    id: "zero-downtime-migrations",
    title: "Zero-Downtime PostgreSQL Migrations (Expand & Contract)",
    because: "During rolling deploys, old and new app code hit the same database simultaneously, while naive ALTER TABLE statements queue ACCESS EXCLUSIVE and halt production traffic.",
    expect: {
      sde1: "Never drop or rename a live column in one deploy, and always use CREATE INDEX CONCURRENTLY so writes are not blocked.",
      sde2: "Run Expand-and-Contract with SET lock_timeout, chunked backfills before NOT NULL, CHECK (...) NOT VALID + VALIDATE CONSTRAINT, and invalid-index cleanup.",
    },
    rungs: [
      {
        phase: "Problem",
        title: "A simple migration locks the orders table and takes down checkout",
        body: "Someone runs ALTER TABLE orders RENAME COLUMN name TO full_name or CREATE INDEX ON orders (user_id). Old app pods crash querying missing columns, or plain CREATE INDEX blocks every INSERT/UPDATE/DELETE for 15 minutes.",
      },
      {
        phase: "Workable fix",
        bar: "sde1",
        title: "CREATE INDEX CONCURRENTLY + lock_timeout",
        body: "Always build and drop live indexes with CONCURRENTLY (cannot run inside BEGIN...COMMIT). Wrap DDL in SET lock_timeout = '2s' so a migration waiting behind a slow analytics SELECT fails cleanly instead of blocking every new SELECT behind it in PostgreSQL’s lock queue.",
      },
      {
        phase: "Still costly",
        title: "Adding NOT NULL or renaming columns still breaks half the fleet",
        body: "Running ALTER TABLE ... ALTER COLUMN col SET NOT NULL acquires ACCESS EXCLUSIVE across a full-table scan. And renaming a column breaks whichever app version (old or new) expects the other name during rolling rollout.",
      },
      {
        phase: "Optimal",
        bar: "sde2",
        title: "Expand -> Chunked Backfill -> NOT VALID Validate -> Contract",
        body: "1. Expand: ADD COLUMN new_col TEXT (instant metadata change in Postgres; nullable or safe non-volatile constant DEFAULT). Deploy app dual-writing both columns and reading COALESCE(new_col, old_col). 2. Backfill existing rows in bounded chunks (5,000 rows/tx) so WAL and autovacuum stay healthy. 3. Enforce NOT NULL without holding ACCESS EXCLUSIVE during scan: ADD CONSTRAINT ... CHECK (new_col IS NOT NULL) NOT VALID, then run VALIDATE CONSTRAINT (holds only SHARE UPDATE EXCLUSIVE, allowing concurrent reads & writes!). 4. Once old pods are gone, drop the old column. Also check pg_index WHERE NOT indisvalid after any failed CONCURRENTLY build.",
        sql: `SET lock_timeout = '2s';

-- 1. Live non-blocking index:
CREATE INDEX CONCURRENTLY orders_tenant_created_idx ON orders (tenant_id, created_at DESC);

-- 2. Zero-downtime NOT NULL check without table-scan write lock:
ALTER TABLE orders ADD CONSTRAINT orders_full_name_nn CHECK (full_name IS NOT NULL) NOT VALID;
ALTER TABLE orders VALIDATE CONSTRAINT orders_full_name_nn;`,
        tradeoff: "Expand-and-contract takes 2–3 PR deploys instead of 1, and failed CONCURRENTLY index builds leave invalid indexes behind until dropped. That small workflow discipline prevents multi-minute full outages.",
      },
    ],
  },
  {
    id: "backups-pitr",
    title: "PostgreSQL Backups & Point-in-Time Recovery (PITR)",
    because: "Replication copies accidental DELETE/DROP TABLE mistakes instantly to every replica. Only physical base backups + archived WAL let you rewind to 1 second before the bad deploy.",
    expect: {
      sde1: "Separate logical backups (pg_dump) for small exports/migrations from continuous physical backups + WAL archiving for production disaster recovery.",
      sde2: "Walk pg_basebackup + continuous archive_command/WAL archiving, recovery_target_time PITR replay, and why untested backups are worthless.",
    },
    rungs: [
      {
        phase: "Problem",
        title: "An engineer runs DELETE FROM orders without WHERE—and replicas replay it immediately",
        body: "Async streaming replication dutifully applies the destructive DELETE to every standby within 50 milliseconds. Nightly pg_dump at 02:00 AM would lose 14 hours of customer orders.",
      },
      {
        phase: "Workable fix",
        bar: "sde1",
        title: "Daily pg_dump for small DBs; pg_basebackup + WAL for production",
        body: "pg_dump outputs logical SQL/custom format consistently via a single repeatable-read snapshot, great for small databases or schema/table exports. Production services need physical base backups (pg_basebackup or pgBackRest) paired with continuous WAL archiving so recovery is possible up to the exact minute or second before the mistake.",
      },
      {
        phase: "Still costly",
        title: "WAL archives sit on the same region/account—or restore was never rehearsed",
        body: "Shipping WAL only to local disk fails if the host volume dies, and assuming a backup works without automated restore drills discovers missing permissions, missing WAL segments, or 6-hour recovery times during a real P0 incident.",
      },
      {
        phase: "Optimal",
        bar: "sde2",
        title: "pgBackRest / pg_basebackup + Immutable WAL Archive + PITR Drills",
        body: "Take regular physical base backups (pg_basebackup / pgBackRest) and continuously ship completed WAL segments (archive_command) to immutable object storage (S3 with Object Lock / separate region). To execute PITR: restore the latest base backup prior to the accident into a fresh cluster, set restore_command + recovery_target_time = '2026-12-20 14:22:10+00' (plus recovery_target_action = 'promote'), replay WAL right up to the second before the destructive query, verify data, and cut over. Schedule automated weekly restore + pg_checksums verification drills.",
        sql: `# Restore target configuration (postgresql.conf / standby/recovery):
restore_command = 'pgbackrest --stanza=prod archive-get %f "%p"'
recovery_target_time = '2026-12-20 14:22:10+00'
recovery_target_action = 'promote'`,
        tradeoff: "Continuous WAL archiving adds object storage cost and operational setup (pgBackRest/Barman). Logical pg_dump remains slow to restore at >100 GB because indexes rebuild from scratch, making physical PITR essential for large transactional Postgres clusters.",
      },
    ],
  },
  {
    id: "latency-spike-triage",
    title: "Incident Drill: 'API Latency Spiked 10x' on PostgreSQL",
    because: "In SDE-2 interviews and on-call, guessing random indexes or restarting the database destroys evidence and prolongs outages. You need a calm, deterministic 4-step triage order.",
    expect: {
      sde1: "Check active queries and lock waits first (pg_stat_activity), verify app connection pool saturation, and inspect EXPLAIN (ANALYZE, BUFFERS) on the slowest query.",
      sde2: "Run the full PostgreSQL triage order: 1. Active locks/blockers -> 2. Pool/PgBouncer queuing -> 3. Query plan flip / bloat / stale ANALYZE -> 4. IOPS/CPU/Replication lag.",
    },
    rungs: [
      {
        phase: "Problem",
        title: "API p99 jumps from 35ms to 2,800ms across multiple endpoints at once",
        body: "Alerts fire: checkout, profile, and feed endpoints all stall. App CPU is low (~15%). Someone suggests increasing pool size or restarting Postgres—which could drop cache warmness or multiply connection contention.",
      },
      {
        phase: "Workable fix",
        bar: "sde1",
        title: "Check pg_stat_activity and connection pools before restarting anything",
        body: "Connect directly as superuser/admin (using reserved superuser_reserved_connections) and query pg_stat_activity for long-running active/idle-in-transaction queries or lock waits, and inspect PgBouncer / app pool metrics for waiting clients.",
      },
      {
        phase: "Still costly",
        title: "Killing one victim query without fixing the blocker or stale plan",
        body: "Terminating random slow requests fails when one upstream idle transaction holds a row lock, when stale table statistics flipped a Hash Join into a million-loop Nested Loop after a data spike, or when a burst exhausted shared/pool connections.",
      },
      {
        phase: "Optimal",
        bar: "sde2",
        title: "Follow the 4-Step PostgreSQL Triage Runbook",
        body: "Step 1 (Locks & Active Work): Query pg_stat_activity with wait_event_type, pg_blocking_pids(pid), and query duration—spot Lock blockers or sudden spikes of identical queries. Step 2 (Pool Exhaustion): Check PgBouncer SHOW POOLS (cl_waiting > 0, sv_active maxed) and app pool acquisition wait times—remember transactions stuck on external HTTP calls starve pools! Step 3 (Slow Queries / Plan Flip / Bloat): Check pg_stat_statements top total_exec_time, run EXPLAIN (ANALYZE, BUFFERS) to compare estimated vs actual rows (run ANALYZE table if off by 100x), and inspect pg_stat_user_tables for n_dead_tup bloat or stuck autovacuum. Step 4 (Infra & Replicas): Check pg_stat_replication replay_lag, disk IOPS/checkpoint spikes, and CPU saturation.",
        sql: `-- 1. Immediate lock & active query triage:
SELECT pid, state, wait_event_type, wait_event,
       NOW() - query_start AS duration,
       pg_blocking_pids(pid) AS blocked_by,
       LEFT(query, 100) AS query
FROM pg_stat_activity
WHERE state != 'idle'
ORDER BY duration DESC;

-- 2. Top cumulative DB time consumers (requires pg_stat_statements):
SELECT calls, ROUND(total_exec_time::numeric, 1) AS total_ms,
       ROUND(mean_exec_time::numeric, 2) AS mean_ms,
       LEFT(query, 100) AS query
FROM pg_stat_statements
ORDER BY total_exec_time DESC LIMIT 10;`,
        tradeoff: "pg_cancel_backend(pid) gracefully cancels a query; pg_terminate_backend(pid) kills the session (faster to clear idle-in-transaction lock holders). Always capture EXPLAIN or blocker pids first so the root cause gets fixed permanently after recovery.",
      },
    ],
  },
  {
    id: "post-deploy-lock-drill",
    title: "Incident Drill: 'Table Locked After Deploy'",
    because: "PostgreSQL grants locks in strict FIFO queue order to prevent writer starvation—so one blocked DDL statement behind a slow read piles up every ordinary SELECT behind it.",
    expect: {
      sde1: "Recognize that ALTER TABLE takes ACCESS EXCLUSIVE and even a short wait queues all incoming SELECT queries behind it.",
      sde2: "Identify the exact head blocker via pg_blocking_pids(), safely terminate/cancel to restore traffic, and enforce SET lock_timeout + retry loops in CI/CD.",
    },
    rungs: [
      {
        phase: "Problem",
        title: "Migration hangs at deploy start and every endpoint touching orders freezes",
        body: "Someone deploys ALTER TABLE orders ADD COLUMN coupon_code TEXT. An analytics dashboard query has been running SELECT ... FROM orders for 3 minutes. Within 5 seconds, all 200 app pods hang on simple primary-key SELECTs.",
      },
      {
        phase: "Workable fix",
        bar: "sde1",
        title: "Spot the Lock wait queue in pg_stat_activity and kill the waiting ALTER (or slow reader)",
        body: "The analytics SELECT holds ACCESS SHARE. The ALTER TABLE needs ACCESS EXCLUSIVE, so it sleeps waiting. PostgreSQL blocks every new SELECT behind the waiting ALTER in the FIFO queue! Canceling the waiting ALTER immediately unblocks all queued app traffic.",
      },
      {
        phase: "Still costly",
        title: "Manual recovery works once—until next Friday’s migration triggers it again",
        body: "Relying on engineers remembering “only deploy DDL at midnight” fails as soon as a batch job, autovacuum wraparound freeze, or pg_dump runs at midnight.",
      },
      {
        phase: "Optimal",
        bar: "sde2",
        title: "Always guard DDL with SET lock_timeout + bounded retry backoff",
        body: "Never run unguarded DDL in migrations. Set SET lock_timeout = '2s' and SET statement_timeout = '10s' inside every migration transaction: if the DDL cannot grab ACCESS EXCLUSIVE within 2 seconds, PostgreSQL aborts ONLY the migration instead of queuing hundreds of app SELECTs behind it! Retry the migration 3–5 times with short jittered sleep. During an active outage, inspect pg_blocking_pids(pid) first, terminate either the waiting DDL pid or the stale head-blocker analytics query, and restore service within seconds.",
        sql: `-- Find the exact blocker chain during an outage:
SELECT pid, pg_blocking_pids(pid) AS blocked_by,
       wait_event, LEFT(query, 90) AS query
FROM pg_stat_activity
WHERE cardinality(pg_blocking_pids(pid)) > 0;

-- Safe migration preamble in CI/CD:
SET lock_timeout = '2s';
ALTER TABLE orders ADD COLUMN coupon_code TEXT;`,
        tradeoff: "Short lock_timeout means migrations may fail and retry during heavy traffic instead of blindly waiting, which protects live user latency—the exact trade a production backend wants.",
      },
    ],
  },
];
