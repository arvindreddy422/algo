# Level 8 — Replicas, partitioning, PITR & live outage triage

## 1. Read Replicas & LSN Lag
- Streaming replication ships WAL bytes (`LSN`) asynchronously from Primary -> Replicas.
- **Read-your-own-writes bug:** User creates order on Primary, redirects, reads stale Replica!
- **Fixes:** Route recent writer's reads to Primary for ~2s, or pass Primary's `pg_current_wal_lsn()` and wait/fallback if Replica's `pg_last_wal_replay_lsn()` is behind.

## 2. Partitioning vs Sharding
- **Partitioning (inside 1 Postgres):** Split a 500M-row `events` table by `RANGE (created_at)` monthly. Benefit: instant `DROP TABLE events_2025_01` (zero vacuum bloat!) + partition pruning + smaller active B-trees.
- **Sharding (multiple Postgres clusters):** Split by `tenant_id` hash when **writes or total IOPS/storage** exceed one primary node. Costs cross-shard joins and distributed transactions.

## 3. Backups: `pg_dump` vs Physical WAL + PITR
- **`pg_dump`:** Logical SQL snapshot; fine for small DBs/dev, slow to restore at TB scale, no point-in-time recovery between dumps.
- **Physical Basebackup (`pg_basebackup`) + Continuous WAL Archiving (PITR):** Restores base image + replays WAL up to an exact timestamp (`recovery_target_time = '2026-12-29 14:02:00Z'`) right before an accidental `DROP` or bad deploy.

## 4. Live Outage Triage Playbook (Run These First!)
*"Production DB CPU hit 100% or queries are timing out after a deploy—what do you run?"*

```sql
-- 1. Active & blocked queries right now
SELECT pid, state, wait_event_type, wait_event,
       now() - query_start AS duration,
       pg_blocking_pids(pid) AS blocked_by,
       left(query, 120) AS sql
FROM pg_stat_activity
WHERE state <> 'idle'
ORDER BY duration DESC;

-- 2. Cancel query gently (or terminate stuck idle-in-transaction blocker)
SELECT pg_cancel_backend(12345);
SELECT pg_terminate_backend(12345);

-- 3. Top total-time / I/O offenders (requires pg_stat_statements)
SELECT calls, round(total_exec_time::numeric, 1) AS total_ms,
       round(mean_exec_time::numeric, 2) AS mean_ms, left(query, 100)
FROM pg_stat_statements
ORDER BY total_exec_time DESC LIMIT 10;
```

## Exit Checklist
- Explain how to fix read-your-writes lag on replicas.
- State the 3 triage commands you run during a lock storm or latency spike.
