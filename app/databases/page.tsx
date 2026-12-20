import Link from "next/link";
import { ArrowRight, BookOpen, Boxes, CheckSquare, Database, DatabaseZap, MessagesSquare, Table2 } from "lucide-react";
import { DbDiagram } from "@/components/db/DbDiagrams";
import { getSessionUser } from "@/lib/sessionUser";

export const metadata = {
  title: "PostgreSQL Roadmap & Visual Hub | DSA Coach",
  description:
    "Clear step-by-step PostgreSQL learning roadmap: what each tool is for, visual diagrams, 5-phase progression from SQL queries to internals and production triage.",
};

const phases = [
  {
    phase: "Phase 1 · Weeks 1–2",
    title: "SQL Syntax, Core Schemas & Query Muscle Memory",
    goal: "Write bug-free SELECT, JOIN, GROUP BY, CTEs, and Window queries in PostgreSQL before diving into storage internals.",
    steps: [
      {
        title: "SQL Prerequisites & Crispy Notes",
        desc: "Start here: 7 visual rules with PostgreSQL docs, traps (NULL != 2, NOT IN, LAST_VALUE), and mini snippets.",
        href: "/sql/prerequisites",
        badge: "Start First",
        icon: CheckSquare,
        adminOnly: true,
      },
      {
        title: "145-Problem SQL Practice (Stage 1 → 7)",
        desc: "Ordered Basic-to-Intense track (LeetCode, DataLemur, HackerRank, PGExercises & Built-in Postgres scenarios).",
        href: "/sql",
        badge: "Hands-On",
        icon: Database,
        adminOnly: true,
      },
      {
        title: "DB Design Book (PostgreSQL)",
        desc: "Turn product specs into normalized tables, constraints, keys (BIGINT vs UUIDv7), and compare 13 reference schemas.",
        href: "/db-design",
        badge: "Modeling",
        icon: Boxes,
      },
    ],
  },
  {
    phase: "Phase 2 & 3 · Core Engine",
    title: "Indexing, EXPLAIN (ANALYZE, BUFFERS), MVCC & Locks",
    goal: "Understand why queries scan vs seek, how composite indexes & partial indexes work, and how Postgres handles concurrency without locking readers.",
    steps: [
      {
        title: "PostgreSQL Internals Book",
        desc: "Visual guide to 8 KB heap pages, B-tree/GIN/BRIN indexes, EXPLAIN plans, MVCC bloat, autovacuum, WAL, and SDE-1/2/3 Q&A.",
        href: "/internals",
        badge: "Deep Mechanics",
        icon: BookOpen,
      },
      {
        title: "PostgreSQL SQL Cheat Sheet",
        desc: "Copy-ready syntax for sargable predicates, LATERAL joins, JSONB, keyset pagination, ON CONFLICT upserts, and SKIP LOCKED.",
        href: "/cheatsheets/sql",
        badge: "Query Ref",
        icon: Table2,
      },
    ],
  },
  {
    phase: "Phase 4 & 5 · Production & Interviews",
    title: "ORM N+1, Zero-Downtime Migrations, PITR & Incident Drills",
    goal: "Stop N+1 queries, tune PgBouncer, deploy CONCURRENTLY / NOT VALID migrations, and ace SDE-1/SDE-2 triage scenarios.",
    steps: [
      {
        title: "PostgreSQL Interview Track",
        desc: "Structured Problem -> Workable Fix -> Optimal Tradeoff solutions across SQL, Indexing, Concurrency, Migrations, PITR & Incident Drills.",
        href: "/interview/databases",
        badge: "Interview Prep",
        icon: MessagesSquare,
      },
      {
        title: "PostgreSQL Ops & Reference",
        desc: "psql commands, storage/WAL tuning, replication lag queries, PITR recovery config, and live pg_stat_activity triage.",
        href: "/cheatsheets/postgresql",
        badge: "Ops Ref",
        icon: DatabaseZap,
      },
    ],
  },
];

export default async function DatabasesHubPage() {
  const user = await getSessionUser();
  const isAdmin = user?.role === "admin";

  return (
    <div className="mx-auto max-w-4xl space-y-8 pb-16">
      <header className="space-y-3 border-b border-zinc-200 pb-6 dark:border-zinc-800">
        <span className="text-xs font-semibold uppercase tracking-[0.16em] text-sky-700 dark:text-sky-400">
          PostgreSQL Only · Learning Hub
        </span>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-3xl">
          One Clear Flow: What Is What in Databases
        </h1>
        <p className="max-w-[68ch] text-[15px] leading-6 text-zinc-600 dark:text-zinc-300">
          Everything here uses **PostgreSQL** exclusively—no juggling conflicting MySQL, Oracle, or NoSQL dialects.
          Follow the 5 phases top-to-bottom so SQL queries, schema design, internals, and outage triage build on each other naturally.
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400">
          Visual Flow Map
        </h2>
        <figure className="overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/db/pg-learning-roadmap.jpg"
            alt="PostgreSQL Learning Flow Phase 1 to 5"
            className="w-full h-auto bg-white"
          />
          <figcaption className="border-t border-zinc-200 px-4 py-2 text-[12.5px] leading-5 text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
            5-Phase PostgreSQL roadmap: clear SQL &amp; schemas before diving into query internals, migrations, and incident drills.
          </figcaption>
        </figure>
        <DbDiagram
          id="five-phase-flow"
          caption="Interactive step summary: SQL practice -> Schema design -> Internals -> Backend migrations & incident triage."
        />
      </section>

      <div className="space-y-8">
        {phases.map((group) => {
          const visibleSteps = group.steps.filter((s) => isAdmin || !s.adminOnly);
          return (
            <section key={group.phase} className="space-y-3">
              <div>
                <div className="text-xs font-semibold uppercase tracking-[0.14em] text-sky-700 dark:text-sky-400">
                  {group.phase}
                </div>
                <h2 className="text-lg font-semibold text-zinc-950 dark:text-white">{group.title}</h2>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">{group.goal}</p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {visibleSteps.map((step) => {
                  const Icon = step.icon;
                  return (
                    <Link
                      key={step.href}
                      href={step.href}
                      className="group flex flex-col justify-between rounded-xl border border-zinc-200 bg-white p-4 transition-colors hover:border-sky-400 hover:bg-sky-50/30 dark:border-zinc-800 dark:bg-zinc-900/50 dark:hover:border-sky-600 dark:hover:bg-zinc-900"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-950 dark:text-white">
                            <Icon className="h-4 w-4 text-sky-600 dark:text-sky-400 shrink-0" />
                            {step.title}
                          </span>
                          <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300 shrink-0">
                            {step.badge}
                          </span>
                        </div>
                        <p className="text-[13.5px] leading-6 text-zinc-600 dark:text-zinc-400">{step.desc}</p>
                      </div>
                      <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-sky-700 dark:text-sky-400 group-hover:translate-x-0.5 transition-transform">
                        Open <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </Link>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      <section className="space-y-4 border-t border-zinc-200 pt-6 dark:border-zinc-800">
        <div>
          <h2 className="text-lg font-semibold text-zinc-950 dark:text-white">
            Visual Cheat Gallery (Core Mechanics at a Glance)
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Four diagrams you will reach for repeatedly while writing SQL, modeling schemas, and reading `EXPLAIN (ANALYZE, BUFFERS)`.
          </p>
        </div>
        <DbDiagram
          id="execution-order"
          caption="Logical SQL execution order: why WHERE cannot see SELECT aliases and HAVING runs after GROUP BY."
        />
        <DbDiagram
          id="joins-nulls"
          caption="Join invariants: keep optional filters in ON, and use NOT EXISTS instead of NOT IN when NULLs exist."
        />
        <DbDiagram
          id="mvcc-locks"
          caption="PostgreSQL execution essentials: composite index order, MVCC tuple updates, lock_timeout, and SKIP LOCKED."
        />
        <figure className="overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/db/pg-architecture-flow.jpg"
            alt="Inside PostgreSQL: Query to Disk architecture"
            className="w-full h-auto bg-white"
          />
          <figcaption className="border-t border-zinc-200 px-4 py-2 text-[12.5px] leading-5 text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
            Inside PostgreSQL: Client → PgBouncer Pool → Planner &amp; Indexes → Shared Buffers (RAM) ↔ 8 KB Heap Pages, WAL &amp; Autovacuum.
          </figcaption>
        </figure>
      </section>
    </div>
  );
}
