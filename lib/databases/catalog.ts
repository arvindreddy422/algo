import type { LucideIcon } from "lucide-react";
import {
  BookOpen,
  Boxes,
  Database,
  Gauge,
  HardDrive,
  Lock,
  ShieldAlert,
  Table2,
} from "lucide-react";

export type DbPhaseId = 1 | 2 | 3;

export type DbLevel = {
  n: number;
  slug: string;
  short: string;
  title: string;
  blurb: string;
  icon: LucideIcon;
  phase: DbPhaseId;
  priority: "High Impact" | "Core" | "Deep Dive";
  mustKnow: string;
};

export const DB_PHASES: Array<{
  id: DbPhaseId;
  title: string;
  subtitle: string;
}> = [
  {
    id: 1,
    title: "Phase 1 · SQL & Schema Foundations",
    subtitle: "Write bug-free SQL queries and model normalized schemas before tuning internals.",
  },
  {
    id: 2,
    title: "Phase 2 · Query Optimization & PostgreSQL Internals (Highest Interview Impact)",
    subtitle: "Master indexes, EXPLAIN (ANALYZE, BUFFERS), 8 KB heap pages, MVCC, WAL, and locks.",
  },
  {
    id: 3,
    title: "Phase 3 · Production Backend & Outage Triage",
    subtitle: "Stop N+1s, deploy zero-downtime migrations, handle PgBouncer/replicas, and debug live locks.",
  },
];

export const dbLevels: DbLevel[] = [
  {
    n: 1,
    slug: "level-01-sql-and-joins",
    short: "SQL & Joins",
    title: "SQL execution order, joins, NULLs & windows",
    blurb: "Execution order, INNER/LEFT/LATERAL joins, NOT IN null trap, and window frame gotchas.",
    icon: Table2,
    phase: 1,
    priority: "High Impact",
    mustKnow: "FROM -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY -> LIMIT; LEFT JOIN filter in ON vs WHERE; NOT EXISTS over NOT IN.",
  },
  {
    n: 2,
    slug: "level-02-schema-and-keys",
    short: "Schema & Keys",
    title: "Schema design, constraints & key choices",
    blurb: "3NF invariants, DB constraints over app checks, BIGINT/UUIDv7 vs UUIDv4, money in integer cents.",
    icon: Boxes,
    phase: 1,
    priority: "Core",
    mustKnow: "UNIQUE/CHECK/FK enforce invariants atomically; random UUIDv4 fragments B-tree leaf pages; use int64 minor units or NUMERIC.",
  },
  {
    n: 3,
    slug: "level-03-indexes",
    short: "Indexes",
    title: "B-Tree, composite, covering, partial & GIN/BRIN",
    blurb: "Equality -> Sort -> Range composite order, INCLUDE covering scans, partial indexes, and operator matching.",
    icon: Database,
    phase: 2,
    priority: "High Impact",
    mustKnow: "Leftmost prefix + Equality->Sort->Range rule; INCLUDE enables Index-Only Scans; GIN for JSONB @>, BRIN for append-only time.",
  },
  {
    n: 4,
    slug: "level-04-query-optimization",
    short: "Query Tuning",
    title: "Query optimization & EXPLAIN (ANALYZE, BUFFERS)",
    blurb: "6-step slow-query playbook, sargability, Seq vs Index vs Bitmap scans, and join algorithms.",
    icon: Gauge,
    phase: 2,
    priority: "High Impact",
    mustKnow: "Check buffers (shared hit/read), scan type, join method (Nested Loop/Hash/Merge), est vs actual row mismatch, and sargable predicates.",
  },
  {
    n: 5,
    slug: "level-05-postgres-internals",
    short: "PG Internals",
    title: "8 KB heap pages, MVCC, HOT updates, WAL & vacuum",
    blurb: "How Postgres stores rows, handles concurrent snapshots without read locks, and cleans dead tuples.",
    icon: HardDrive,
    phase: 2,
    priority: "High Impact",
    mustKnow: "xmin/xmax tuple visibility; UPDATE writes a new tuple; HOT updates skip index writes; Autovacuum prevents bloat & XID wraparound.",
  },
  {
    n: 6,
    slug: "level-06-transactions-locks",
    short: "TX & Locks",
    title: "Transactions, isolation levels, locks & SKIP LOCKED",
    blurb: "Read Committed vs Repeatable Read vs Serializable, lost updates, optimistic locks, and job queues.",
    icon: Lock,
    phase: 2,
    priority: "High Impact",
    mustKnow: "Prevent lost updates via UPDATE ... WHERE version=$2 or SELECT FOR UPDATE; SKIP LOCKED for queues; lock in deterministic ID order.",
  },
  {
    n: 7,
    slug: "level-07-app-and-migrations",
    short: "App & DDL",
    title: "N+1 batching, keyset pagination, pooling & zero-downtime DDL",
    blurb: "PgBouncer transaction pooling, keyset pagination, CONCURRENTLY indexes, lock_timeout, and Outbox.",
    icon: BookOpen,
    phase: 3,
    priority: "High Impact",
    mustKnow: "Keyset (created_at, id) beats OFFSET; CONCURRENTLY + lock_timeout avoids table-lock outages; NOT VALID + VALIDATE for FKs/CHECKs.",
  },
  {
    n: 8,
    slug: "level-08-scale-and-triage",
    short: "Scale & Triage",
    title: "Replicas, partitioning, PITR & live outage triage",
    blurb: "Read-your-writes LSN lag, range partitioning, physical WAL PITR, and live pg_stat_activity queries.",
    icon: ShieldAlert,
    phase: 3,
    priority: "Deep Dive",
    mustKnow: "Inspect pg_stat_activity + pg_blocking_pids(pid) first on outages; terminate idle-in-transaction blockers; route critical reads to primary.",
  },
];

export function dbLevelBySlug(slug: string): DbLevel | null {
  return dbLevels.find((l) => l.slug === slug) ?? null;
}

export function dbLevelNeighbors(slug: string) {
  const i = dbLevels.findIndex((l) => l.slug === slug);
  if (i < 0) return { prev: null, next: null };
  return {
    prev: i > 0 ? dbLevels[i - 1] : null,
    next: i < dbLevels.length - 1 ? dbLevels[i + 1] : null,
  };
}
