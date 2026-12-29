import type { CheatSection } from "@/lib/cheatsheets/types";

export const pgSectionsPart2: CheatSection[] = [
  {
    id: "pg-live-triage",
    title: "Live Outage & Lock Triage",
    groups: [
      {
        title: "pg_stat_activity & pg_stat_statements",
        snippets: [
          {
            title: "Find blockers, locks & top slow queries",
            lang: "sql",
            desc: "Run immediately during latency spikes or lock queues after a deploy.",
            code: `-- 1. Active queries & who is blocking whom
SELECT pid, state, wait_event_type, wait_event,
       now() - query_start AS dur, pg_blocking_pids(pid) AS blocked_by,
       left(query, 100)
FROM pg_stat_activity
WHERE state <> 'idle'
ORDER BY dur DESC;

-- 2. Cancel or terminate a stuck idle-in-transaction blocker
SELECT pg_cancel_backend(12345);
SELECT pg_terminate_backend(12345);

-- 3. Top cumulative time offenders
SELECT calls, round(total_exec_time::numeric, 1) AS total_ms,
       round(mean_exec_time::numeric, 2) AS mean_ms, left(query, 100)
FROM pg_stat_statements
ORDER BY total_exec_time DESC LIMIT 10;`,
          },
        ],
      },
    ],
  },
  {
    id: "pg-vacuum-pitr",
    title: "Vacuum, Bloat & Backups (PITR)",
    groups: [
      {
        title: "Dead Tuples & Recovery",
        snippets: [
          {
            title: "Check dead tuples & logical vs physical backup",
            lang: "sql",
            desc: "Monitor autovacuum progress and dead tuple ratios; use pg_basebackup + WAL archiving for PITR at scale.",
            code: `SELECT relname, n_live_tup, n_dead_tup, last_autovacuum
FROM pg_stat_user_tables
ORDER BY n_dead_tup DESC LIMIT 10;

-- Logical backup (small DBs / dev):
-- pg_dump -Fc -d app -f app.dump
-- Physical PITR base backup:
-- pg_basebackup -D /var/lib/pg/backup -Fp -Xs -P`,
          },
        ],
      },
    ],
  },
];
