import Link from "next/link";
import { ArrowLeft, ChevronRight } from "lucide-react";
import { dbConceptCount, dbTopics } from "@/lib/db-interview/catalog";
import { highlightConceptsSql, toSerializableTopics } from "@/lib/db-interview/highlight";
import { DatabaseStudyView } from "@/components/db-interview/DatabaseStudyView";

export const metadata = {
  title: "PostgreSQL interviews | DSA Coach",
  description:
    "SDE-1 and SDE-2 backend PostgreSQL prep: 5-phase study flow, SQL, schema design, indexing/EXPLAIN, MVCC/concurrency, storage/WAL, migrations, PITR, and incident drills.",
};

export default async function DatabaseInterviewPage() {
  const conceptsCount = dbConceptCount();
  const allConcepts = dbTopics.flatMap((topic) => topic.concepts);
  const sqlHtmlByKey = await highlightConceptsSql(allConcepts);
  const serializableTopics = toSerializableTopics(dbTopics);

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-16">
      <header className="space-y-3 border-b border-zinc-200 pb-6 dark:border-zinc-800">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link
            href="/interview"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
            Interview
          </Link>
          <span className="font-mono text-xs text-zinc-400 dark:text-zinc-500">
            {conceptsCount} problems · {dbTopics.length} topics
          </span>
        </div>

        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-3xl">
            PostgreSQL interviews
          </h1>
          <p className="mt-1.5 max-w-[68ch] text-[15px] leading-6 text-zinc-600 dark:text-zinc-300">
            100% PostgreSQL backend prep for SDE-1 and SDE-2 loops: query writing, schema invariants, indexing, MVCC/locks, zero-downtime migrations, PITR, and live outage drills.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-5 text-xs">
          <Link href="/sql" className="rounded-lg border border-zinc-200/80 dark:border-zinc-800 px-3 py-2 hover:border-emerald-500/60 transition-colors">
            <span className="font-semibold text-zinc-900 dark:text-zinc-100 block">Phase 1 · SQL &amp; Schema</span>
            <span className="text-zinc-500 dark:text-zinc-400">Joins, constraints, NUMERIC, windows</span>
          </Link>
          <Link href="/interview/databases/indexing" className="rounded-lg border border-zinc-200/80 dark:border-zinc-800 px-3 py-2 hover:border-emerald-500/60 transition-colors">
            <span className="font-semibold text-zinc-900 dark:text-zinc-100 block">Phase 2 · Indexing &amp; Plans</span>
            <span className="text-zinc-500 dark:text-zinc-400">Composite order, EXPLAIN, sargability</span>
          </Link>
          <Link href="/interview/databases/concurrency" className="rounded-lg border border-zinc-200/80 dark:border-zinc-800 px-3 py-2 hover:border-emerald-500/60 transition-colors">
            <span className="font-semibold text-zinc-900 dark:text-zinc-100 block">Phase 3 · TX &amp; Locking</span>
            <span className="text-zinc-500 dark:text-zinc-400">Isolation, MVCC, deadlocks, SKIP LOCKED</span>
          </Link>
          <Link href="/interview/databases/backend-ops" className="rounded-lg border border-zinc-200/80 dark:border-zinc-800 px-3 py-2 hover:border-emerald-500/60 transition-colors">
            <span className="font-semibold text-zinc-900 dark:text-zinc-100 block">Phase 4 · App &amp; Migrations</span>
            <span className="text-zinc-500 dark:text-zinc-400">N+1, keyset, CONCURRENTLY, pools</span>
          </Link>
          <Link href="/interview/databases/distributed-scale" className="rounded-lg border border-zinc-200/80 dark:border-zinc-800 px-3 py-2 hover:border-emerald-500/60 transition-colors">
            <span className="font-semibold text-zinc-900 dark:text-zinc-100 block">Phase 5 · Scale &amp; Drills</span>
            <span className="text-zinc-500 dark:text-zinc-400">Replicas, PITR, latency/lock triage</span>
          </Link>
        </div>

        {/* Secondary rubric collapsed by default so content stays first */}
        <details className="group rounded-xl border border-zinc-200/90 bg-white dark:border-zinc-800 dark:bg-zinc-900/40">
          <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-2.5 text-xs font-medium text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white [&::-webkit-details-marker]:hidden">
            <ChevronRight
              className="h-3.5 w-3.5 shrink-0 text-zinc-400 transition-transform duration-150 group-open:rotate-90"
              aria-hidden
            />
            <span>SDE-1 vs SDE-2 grading rubric &amp; dedicated topic pages</span>
          </summary>
          <div className="border-t border-zinc-100 px-4 py-3 dark:border-zinc-800/80">
            <div
              tabIndex={0}
              role="region"
              aria-label="SDE-1 and SDE-2 grading rubric by database domain"
              className="overflow-x-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50"
            >
              <table className="w-full min-w-[580px] border-collapse text-left text-[13.5px] leading-6">
                <thead>
                  <tr className="border-b border-zinc-200 text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                    <th scope="col" className="py-2 pr-4 font-medium">
                      Topic
                    </th>
                    <th scope="col" className="py-2 pr-4 font-medium text-emerald-700 dark:text-emerald-400">
                      SDE-1
                    </th>
                    <th scope="col" className="py-2 font-medium text-violet-700 dark:text-violet-400">
                      SDE-2
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
                  {dbTopics.map((topic) => (
                    <tr key={topic.slug}>
                      <th scope="row" className="py-2.5 pr-4 align-top font-medium text-zinc-900 dark:text-zinc-100">
                        <Link
                          href={`/interview/databases/${topic.slug}`}
                          className="whitespace-nowrap underline decoration-zinc-300 underline-offset-4 hover:decoration-emerald-500 dark:decoration-zinc-700"
                        >
                          {topic.n}. {topic.short}
                        </Link>
                      </th>
                      <td className="py-2.5 pr-4 align-top text-zinc-600 dark:text-zinc-300">{topic.sde1}</td>
                      <td className="py-2.5 align-top text-zinc-600 dark:text-zinc-300">{topic.sde2}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </details>
      </header>

      <DatabaseStudyView topics={serializableTopics} sqlHtmlByKey={sqlHtmlByKey} />
    </div>
  );
}
