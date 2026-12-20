"use client";

import { useSqlStore } from "@/store/useSqlStore";
import { useAppStore } from "@/store/useAppStore";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Play,
  Database,
  Clock,
  CheckCircle,
  CheckCircle2,
  Circle,
  Bookmark,
  RotateCcw,
  SkipForward,
  ExternalLink,
  Search,
  BookOpen,
  Compass,
  MessagesSquare,
  ArrowRight,
  FileCode2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { SQL_STAGES } from "@/db/sqlData";

const TOP_PG_QA: { level: string; q: string; a: string; sql?: string }[] = [
  {
    level: "Phase 1 · Schema",
    q: "Why NUMERIC / BIGINT cents instead of FLOAT for money, and TIMESTAMPTZ instead of TIMESTAMP?",
    a: "FLOAT/DOUBLE PRECISION uses binary floating-point approximation and introduces rounding drift (e.g., 0.1 + 0.2 != 0.3). Store integer cents in BIGINT or exact decimals in NUMERIC(12, 2). Always use TIMESTAMPTZ so PostgreSQL normalizes instants to UTC across server time zones and DST changes.",
  },
  {
    level: "Phase 1 · SQL",
    q: "Why does `WHERE id NOT IN (SELECT customer_id FROM orders)` return 0 rows, and how do you fix it?",
    a: "If orders.customer_id contains even a single NULL, `x NOT IN (1, NULL)` becomes `x != 1 AND UNKNOWN` -> UNKNOWN (never TRUE). Use `NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id)` or `LEFT JOIN ... WHERE o.id IS NULL`.",
  },
  {
    level: "Phase 2 · Indexing",
    q: "How do you order columns in a composite B-tree index, and what breaks index usage (sargability)?",
    a: "Place equality (`=`) columns first, range/sort (`>`, `BETWEEN`, `ORDER BY`) columns last, and `INCLUDE (...)` non-key payload columns for Index Only Scans. Wrapping an indexed column in a function like `EXTRACT(YEAR FROM created_at) = 2026` or `LOWER(email)` disables a plain index unless rewritten as a range or backed by an expression index.",
    sql: `CREATE INDEX CONCURRENTLY orders_hot_idx
  ON orders (user_id, status, created_at DESC)
  INCLUDE (total_cents);`,
  },
  {
    level: "Phase 2 · EXPLAIN",
    q: "What are the 3 things you inspect first in `EXPLAIN (ANALYZE, BUFFERS)`?",
    a: "1) Estimated vs Actual rows (a 1000x mismatch -> run `ANALYZE`, causing bad Nested Loop vs Hash Join choices). 2) Unexpected `Seq Scan` or large `Rows Removed by Filter`. 3) `Buffers: shared hit` (RAM) vs `read` (disk) and `Heap Fetches` on Index Only Scans (high Heap Fetches -> stale Visibility Map / autovacuum lag).",
  },
  {
    level: "Phase 3 · Concurrency",
    q: "How do you prevent double-selling inventory or job double-claims without table locks?",
    a: "For inventory/balances, avoid read-then-write TOCTOU races with a single atomic `UPDATE ... WHERE stock >= $qty RETURNING`. For worker queues, use `FOR UPDATE SKIP LOCKED` inside `WITH next_job AS (...)` so concurrent workers claim disjoint due jobs without blocking each other.",
    sql: `WITH next_job AS (
  SELECT id FROM jobs WHERE status = 'queued' AND run_at <= NOW()
  ORDER BY run_at, id LIMIT 1 FOR UPDATE SKIP LOCKED
)
UPDATE jobs j SET status = 'running' FROM next_job WHERE j.id = next_job.id RETURNING j.*;`,
  },
  {
    level: "Phase 3 · MVCC",
    q: "Why does a heavily updated PostgreSQL table bloat in disk size even when row count stays flat?",
    a: "Under MVCC, UPDATE appends a new tuple version and sets `xmax` on the old version. Active readers or long `idle in transaction` sessions pin the oldest `xmin` horizon so autovacuum cannot reclaim dead tuples or refresh the Visibility Map. Keep transactions short and never disable autovacuum.",
  },
  {
    level: "Phase 4 · App Layer",
    q: "How do you fix N+1 ORM queries, slow OFFSET pagination, and connection exhaustion?",
    a: "Fix N+1 by eager joining or batching with `WHERE order_id = ANY($1::bigint[])`. Replace `LIMIT 20 OFFSET 50000` with tuple keyset pagination `WHERE (created_at, id) < ($1, $2) ORDER BY created_at DESC, id DESC LIMIT 20`. Put PgBouncer in transaction pooling mode in front of Postgres so hundreds of app instances share ~`(cores * 2)` active server connections.",
  },
  {
    level: "Phase 4 · Migrations",
    q: "How do you add a NOT NULL column and an index on a hot production table with zero downtime?",
    a: "1) Use `SET lock_timeout = '2s'` with retries so `ALTER TABLE` never queues app SELECTs behind a waiting `ACCESS EXCLUSIVE`. 2) Build indexes with `CREATE INDEX CONCURRENTLY`. 3) Add column nullable -> backfill in 5,000-row batches -> `ADD CONSTRAINT ... CHECK (col IS NOT NULL) NOT VALID` -> `VALIDATE CONSTRAINT` (allows reads/writes!).",
  },
  {
    level: "Phase 5 · Backups",
    q: "How does PostgreSQL Point-in-Time Recovery (PITR) save you from an accidental `DELETE` without `WHERE`?",
    a: "Streaming replicas apply an accidental DELETE immediately. PITR combines periodic physical base backups (`pg_basebackup` / `pgBackRest`) with continuous WAL segment archiving to object storage, letting you restore the base backup and replay WAL up to 1 second before the bad query (`recovery_target_time`).",
  },
  {
    level: "Phase 5 · Triage",
    q: "Incident Drill: 'API latency spiked 10x after deploy' or 'table locked' — what is your triage order?",
    a: "1) Query `pg_stat_activity` + `pg_blocking_pids(pid)` for `Lock` wait queues (an `ALTER TABLE` waiting behind a long SELECT blocks all new SELECTs!) or `idle in transaction` holders. 2) Check PgBouncer `SHOW POOLS` (`cl_waiting`) & app pool exhaustion. 3) Check `pg_stat_statements` + `EXPLAIN (ANALYZE, BUFFERS)` for plan regressions / dead-tuple bloat. 4) Check `pg_stat_replication` lag and host IOPS/CPU.",
  },
];

export default function SqlDashboard() {
  const { sqlProblems, getNextSqlProblem } = useSqlStore();
  const { problemOrder } = useAppStore();
  const [mounted, setMounted] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedStage, setSelectedStage] = useState<string>("all");
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>("all");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");

  useEffect(() => {
    setMounted(true);
  }, []);

  const stageMeta = useMemo(() => new Map<string, (typeof SQL_STAGES)[number]>(SQL_STAGES.map((s) => [s.id, s])), []);

  const filteredProblems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sqlProblems.filter((p) => {
      if (selectedStage !== "all" && p.stage !== selectedStage) return false;
      if (selectedDifficulty !== "all" && p.difficulty !== selectedDifficulty) return false;
      if (selectedStatus !== "all" && p.status !== selectedStatus) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.source.toLowerCase().includes(q) ||
        p.topics.some((t) => t.toLowerCase().includes(q)) ||
        (p.prompt?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [sqlProblems, query, selectedStage, selectedDifficulty, selectedStatus]);

  const groupedByStage = useMemo(() => {
    const groups: { stageId: string; short: string; desc: string; items: typeof filteredProblems }[] = [];
    const seen = new Map<string, (typeof groups)[number]>();

    for (const s of SQL_STAGES) {
      const entry = { stageId: s.id, short: s.short, desc: s.desc, items: [] as typeof filteredProblems };
      seen.set(s.id, entry);
      groups.push(entry);
    }

    const other: (typeof groups)[number] = {
      stageId: "Other",
      short: "Additional Queries",
      desc: "Extra SQL practice prompts.",
      items: [],
    };

    for (const p of filteredProblems) {
      const bucket = p.stage ? seen.get(p.stage) : undefined;
      if (bucket) bucket.items.push(p);
      else other.items.push(p);
    }

    if (other.items.length > 0) groups.push(other);
    return groups.filter((g) => g.items.length > 0);
  }, [filteredProblems]);

  if (!mounted) return <div className="p-8 animate-pulse">Loading...</div>;

  const solved = sqlProblems.filter((p) => p.status === "solved").length;
  const total = sqlProblems.length;
  const progressPercent = total > 0 ? Math.round((solved / total) * 100) : 0;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const solvedToday = sqlProblems.filter((p) => p.solvedAt && new Date(p.solvedAt) >= today).length;
  const reviewDueCount = sqlProblems.filter(
    (p) => p.status === "solved" && p.reviewDate && new Date(p.reviewDate) <= new Date(),
  ).length;

  const nextProblem = getNextSqlProblem(problemOrder);

  return (
    <div className="py-6 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 ease-out flex flex-col">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-1">SQL Practice</h1>
          <p className="text-zinc-500 dark:text-zinc-400">
            Structured Basic-to-Intense SQL track across LeetCode, DataLemur, StrataScratch, HackerRank, PGExercises &amp; built-in PostgreSQL problems.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/databases"
            className="bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
          >
            DB Roadmap
          </Link>
          <Link
            href="/sql/prerequisites"
            className="bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400 px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-blue-100 dark:hover:bg-blue-500/20 transition-colors"
          >
            Prerequisites &amp; Notes
          </Link>
          <Link
            href="/sql/review"
            className="bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
          >
            Review ({reviewDueCount})
          </Link>
          <Link
            href="/sql/bookmarks"
            className="bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
          >
            Bookmarks
          </Link>
          <Link
            href="/sql/completed"
            className="bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
          >
            Completed
          </Link>
          <Link
            href="/cheatsheets/sql"
            className="bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
          >
            SQL Cheat Sheet
          </Link>
        </div>
      </header>

      {/* Recommended 5-Phase PostgreSQL Study Order */}
      <section className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            5-Phase PostgreSQL Study Order (Start With SQL &amp; Schemas First)
          </div>
          <Link href="/interview/databases" className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline">
            Open Full PostgreSQL Interview Track →
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 text-sm">
          <div className="flex items-start gap-2.5 rounded-lg border border-blue-500/40 bg-blue-50/50 dark:bg-blue-500/10 p-3">
            <Database className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold text-blue-700 dark:text-blue-300 text-xs">Phase 1 · Weeks 1–2</div>
              <div className="font-semibold text-zinc-900 dark:text-zinc-100">SQL &amp; Schemas (Here)</div>
              <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                Stages 1–5 + <Link href="/db-design" className="underline">DB Design</Link>
              </div>
            </div>
          </div>
          <Link
            href="/interview/databases/indexing"
            className="flex items-start gap-2.5 rounded-lg border border-zinc-200/80 dark:border-zinc-800 p-3 hover:border-sky-400/70 transition-colors"
          >
            <BookOpen className="w-4 h-4 text-sky-500 shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold text-sky-600 dark:text-sky-400 text-xs">Phase 2</div>
              <div className="font-semibold text-zinc-900 dark:text-zinc-100">Indexing &amp; EXPLAIN</div>
              <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">Composite order, sargability</div>
            </div>
          </Link>
          <Link
            href="/internals"
            className="flex items-start gap-2.5 rounded-lg border border-zinc-200/80 dark:border-zinc-800 p-3 hover:border-emerald-400/70 transition-colors"
          >
            <Compass className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold text-emerald-600 dark:text-emerald-400 text-xs">Phase 3</div>
              <div className="font-semibold text-zinc-900 dark:text-zinc-100">TX, MVCC &amp; Locks</div>
              <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">Isolation, SKIP LOCKED, WAL</div>
            </div>
          </Link>
          <Link
            href="/interview/databases/backend-ops"
            className="flex items-start gap-2.5 rounded-lg border border-zinc-200/80 dark:border-zinc-800 p-3 hover:border-amber-400/70 transition-colors"
          >
            <FileCode2 className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold text-amber-600 dark:text-amber-400 text-xs">Phase 4</div>
              <div className="font-semibold text-zinc-900 dark:text-zinc-100">App &amp; Migrations</div>
              <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">N+1, keyset, CONCURRENTLY</div>
            </div>
          </Link>
          <Link
            href="/interview/databases/distributed-scale"
            className="flex items-start gap-2.5 rounded-lg border border-zinc-200/80 dark:border-zinc-800 p-3 hover:border-purple-400/70 transition-colors"
          >
            <MessagesSquare className="w-4 h-4 text-purple-500 shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold text-purple-600 dark:text-purple-400 text-xs">Phase 5</div>
              <div className="font-semibold text-zinc-900 dark:text-zinc-100">Scale &amp; Incidents</div>
              <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">Replicas, PITR, 10x triage</div>
            </div>
          </Link>
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-2 text-emerald-500">
            <Database className="w-5 h-5" />
            <h3 className="font-medium text-sm text-zinc-600 dark:text-zinc-400">SQL Progress</h3>
          </div>
          <div className="text-3xl font-bold">
            {progressPercent}%{" "}
            <span className="text-lg font-medium text-zinc-500 dark:text-zinc-400">
              ({solved}/{total})
            </span>
          </div>
          <div className="w-full bg-zinc-100 dark:bg-zinc-800 rounded-full h-1.5 mt-3">
            <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: `${progressPercent}%` }} />
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-2 text-blue-500">
            <CheckCircle className="w-5 h-5" />
            <h3 className="font-medium text-sm text-zinc-600 dark:text-zinc-400">Solved Today</h3>
          </div>
          <div className="text-3xl font-bold">{solvedToday}</div>
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-2 text-purple-500">
            <Clock className="w-5 h-5" />
            <h3 className="font-medium text-sm text-zinc-600 dark:text-zinc-400">Review Due</h3>
          </div>
          <div className="text-3xl font-bold">
            {reviewDueCount} <span className="text-lg font-medium text-zinc-500 dark:text-zinc-400">pending</span>
          </div>
        </div>
      </div>

      <div>
        <h2 className="text-xl font-semibold mb-4">Up Next in SQL</h2>
        {nextProblem ? (
          <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl p-6 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span
                  className={cn(
                    "text-xs px-2.5 py-0.5 rounded-full font-medium border",
                    nextProblem.difficulty === "Easy"
                      ? "bg-green-50 text-green-700 border-green-200 dark:bg-green-500/10 dark:text-green-400 dark:border-green-500/20"
                      : nextProblem.difficulty === "Medium"
                        ? "bg-yellow-50 text-yellow-700 border-yellow-200 dark:bg-yellow-500/10 dark:text-yellow-400 dark:border-yellow-500/20"
                        : "bg-red-50 text-red-700 border-red-200 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20",
                  )}
                >
                  {nextProblem.difficulty}
                </span>
                <span className="text-xs px-2.5 py-0.5 border border-blue-200 bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20 rounded-full font-medium">
                  {nextProblem.source === "Curated" ? "Built-in" : nextProblem.source}
                </span>
                {nextProblem.stage && (
                  <span className="text-xs px-2.5 py-0.5 border border-zinc-200 bg-zinc-50 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700 rounded-full font-medium">
                    {nextProblem.stage}
                  </span>
                )}
                {nextProblem.status === "review" && (
                  <span className="text-xs px-2.5 py-0.5 border border-purple-200 bg-purple-50 text-purple-700 dark:bg-purple-500/10 dark:text-purple-400 dark:border-purple-500/20 rounded-full font-medium">
                    Review
                  </span>
                )}
                {nextProblem.reviewDate && new Date(nextProblem.reviewDate) <= new Date() && nextProblem.status === "solved" && (
                  <span className="text-xs px-2.5 py-0.5 border border-amber-200 bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20 rounded-full font-medium">
                    Spaced Repetition Due
                  </span>
                )}
              </div>
              <h3 className="text-xl font-semibold mb-2">
                #{nextProblem.id} · {nextProblem.title}
              </h3>
              <div className="flex flex-wrap gap-2">
                {nextProblem.topics.slice(0, 4).map((topic) => (
                  <span
                    key={topic}
                    className="text-xs text-zinc-500 dark:text-zinc-400 bg-zinc-100 dark:bg-zinc-800 px-2 py-1 rounded-md"
                  >
                    {topic}
                  </span>
                ))}
              </div>
            </div>

            <Link
              href={`/sql/problem/${nextProblem.id}`}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium inline-flex items-center gap-2 hover:bg-blue-700 transition-colors whitespace-nowrap shadow-sm"
            >
              <Play className="w-4 h-4 fill-current" />
              Solve SQL
            </Link>
          </div>
        ) : (
          <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl p-8 shadow-sm text-center">
            <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-semibold mb-2">All Caught Up!</h3>
            <p className="text-zinc-500 dark:text-zinc-400 max-w-md mx-auto">
              You have solved all pending SQL problems and have no reviews due.
            </p>
          </div>
        )}
      </div>

      {/* Top PostgreSQL Interview Q&A Quick Practice */}
      <details className="group rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 [&::-webkit-details-marker]:hidden">
          <div>
            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
              Top 10 PostgreSQL Interview Q&amp;A (Quick Self-Test)
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Expand to quiz yourself across Phases 1–5 (types, sargability, EXPLAIN, MVCC, SKIP LOCKED, N+1, migrations, PITR, incident triage).
            </p>
          </div>
          <span className="text-xs font-medium text-blue-600 dark:text-blue-400 whitespace-nowrap">
            Toggle 10 Q&amp;As
          </span>
        </summary>
        <div className="border-t border-zinc-200 dark:border-zinc-800 divide-y divide-zinc-100 dark:divide-zinc-800">
          {TOP_PG_QA.map((item, idx) => (
            <details key={idx} className="px-5 py-3">
              <summary className="cursor-pointer flex flex-wrap items-baseline gap-2 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                <span className="text-[11px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
                  {item.level}
                </span>
                <span>{item.q}</span>
              </summary>
              <div className="mt-2.5 pl-1 space-y-2">
                <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">{item.a}</p>
                {item.sql && (
                  <pre className="overflow-x-auto rounded-lg bg-zinc-950 p-3 text-xs font-mono text-emerald-300">
                    {item.sql}
                  </pre>
                )}
              </div>
            </details>
          ))}
        </div>
      </details>

      {/* Progressive Question List Browser */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-semibold">Progressive SQL Curriculum (Basic → Intense)</h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              Follow Stages 1 to 7 in order. Problems marked <span className="font-medium text-zinc-700 dark:text-zinc-300">Built-in</span> contain the full schema, prompt, and PostgreSQL solution directly in the solver.
            </p>
          </div>
          <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
            Showing {filteredProblems.length} / {total}
          </span>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl p-3">
          <div className="relative md:col-span-2">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search title, topic, or platform (e.g. window, DataLemur, LATERAL)..."
              className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"
            />
          </div>
          <select
            value={selectedStage}
            onChange={(e) => setSelectedStage(e.target.value)}
            className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-3 py-2 text-sm"
          >
            <option value="all">All Stages</option>
            {SQL_STAGES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.id}
              </option>
            ))}
          </select>
          <div className="flex gap-2">
            <select
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value)}
              className="flex-1 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-2.5 py-2 text-sm"
            >
              <option value="all">All Diff</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="flex-1 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-2.5 py-2 text-sm"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="solved">Solved</option>
              <option value="review">Review</option>
              <option value="bookmarked">Bookmarked</option>
            </select>
          </div>
        </div>

        <div className="space-y-6">
          {groupedByStage.map((group) => {
            const stageSolved = group.items.filter((i) => i.status === "solved").length;
            const info = stageMeta.get(group.stageId);
            return (
              <div
                key={group.stageId}
                className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl overflow-hidden shadow-sm"
              >
                <div className="px-4 py-3 border-b border-gray-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/60 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-semibold text-sm text-zinc-900 dark:text-zinc-100">{group.stageId}</h3>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">{info?.desc ?? group.desc}</p>
                  </div>
                  <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
                    {stageSolved}/{group.items.length} solved
                  </span>
                </div>
                <div className="divide-y divide-gray-100 dark:divide-zinc-800">
                  {group.items.map((p) => (
                    <div
                      key={p.id}
                      className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-zinc-50/80 dark:hover:bg-zinc-800/40 transition-colors"
                    >
                      <div className="flex items-start sm:items-center gap-3 min-w-0">
                        <span className="shrink-0" title={`Status: ${p.status}`}>
                          {p.status === "solved" ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                          ) : p.status === "bookmarked" ? (
                            <Bookmark className="w-4 h-4 text-blue-500" />
                          ) : p.status === "review" ? (
                            <RotateCcw className="w-4 h-4 text-purple-500" />
                          ) : p.status === "skipped" ? (
                            <SkipForward className="w-4 h-4 text-zinc-400" />
                          ) : (
                            <Circle className="w-4 h-4 text-zinc-300 dark:text-zinc-600" />
                          )}
                        </span>
                        <span className="text-xs font-mono text-zinc-400 w-6 shrink-0">
                          {String(p.id).padStart(2, "0")}
                        </span>
                        <div className="min-w-0">
                          <Link
                            href={`/sql/problem/${p.id}`}
                            className="font-medium text-sm text-zinc-900 dark:text-zinc-100 hover:text-blue-600 dark:hover:text-blue-400 transition-colors block truncate"
                          >
                            {p.title}
                          </Link>
                          <div className="flex flex-wrap items-center gap-1.5 mt-1">
                            {p.topics.slice(0, 3).map((t) => (
                              <span
                                key={t}
                                className="text-[11px] px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400"
                              >
                                {t}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 pl-7 sm:pl-0">
                        <span
                          className={cn(
                            "text-[11px] px-2 py-0.5 rounded-full font-medium border",
                            p.difficulty === "Easy"
                              ? "bg-green-50 text-green-700 border-green-200 dark:bg-green-500/10 dark:text-green-400 dark:border-green-500/20"
                              : p.difficulty === "Medium"
                                ? "bg-yellow-50 text-yellow-700 border-yellow-200 dark:bg-yellow-500/10 dark:text-yellow-400 dark:border-yellow-500/20"
                                : "bg-red-50 text-red-700 border-red-200 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20",
                          )}
                        >
                          {p.difficulty}
                        </span>
                        <span className="text-[11px] px-2 py-0.5 rounded-full border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300">
                          {p.source === "Curated" ? "Built-in" : p.source}
                        </span>
                        {p.url ? (
                          <a
                            href={p.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            title={`Open on ${p.source}`}
                            className="p-1.5 rounded-md text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        ) : (
                          <span
                            title="Built-in prompt & schema"
                            className="p-1.5 text-blue-500"
                          >
                            <FileCode2 className="w-3.5 h-3.5" />
                          </span>
                        )}
                        <Link
                          href={`/sql/problem/${p.id}`}
                          className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline pl-1"
                        >
                          Open <ArrowRight className="w-3 h-3" />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
