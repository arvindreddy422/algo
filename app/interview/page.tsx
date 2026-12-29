import Link from "next/link";
import { ArrowRight, Database } from "lucide-react";
import { interviewSubjects } from "@/lib/interview/catalog";
import { countDbInterviewQuestions } from "@/lib/interview/databases";

export const metadata = {
  title: "Interview | DSA Coach",
  description: "Crisp open-ended interview question banks by topic.",
};

export default function InterviewHubPage() {
  const dbCount = countDbInterviewQuestions();

  return (
    <div className="space-y-10 pb-10">
      <header className="overflow-hidden rounded-3xl border border-violet-200 bg-gradient-to-br from-violet-50 via-white to-white p-6 shadow-sm dark:border-violet-900 dark:from-violet-950/50 dark:via-zinc-950 dark:to-zinc-950 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-700 dark:text-violet-300">
          Interview · {interviewSubjects.length + 1} tracks
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-3xl">
          Question banks for the round
        </h1>
        <p className="mt-2.5 max-w-2xl text-[15.5px] leading-7 text-zinc-600 dark:text-zinc-300">
          Crisp open-ended questions &amp; answers — speak out loud first, then expand to verify.
        </p>
      </header>

      <ol className="grid gap-4">
        <li>
          <Link
            href="/interview/databases"
            className="group flex items-start gap-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm transition-colors hover:border-violet-400 hover:bg-violet-50/60 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-violet-700 dark:hover:bg-violet-950/20"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-violet-600 text-white">
              <Database className="h-6 w-6" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-2 text-xl font-semibold text-zinc-950 dark:text-white">
                SQL, DBMS &amp; PostgreSQL
              </span>
              <span className="mt-1 block text-[16px] leading-7 text-zinc-600 dark:text-zinc-300">
                Joins, query optimization with EXPLAIN, index internals, MVCC/WAL/Vacuum, locking, and live outage triage.
              </span>
              <span className="mt-2 block text-sm text-zinc-500">
                5 levels · {dbCount} questions
              </span>
            </span>
            <ArrowRight className="mt-1 hidden h-5 w-5 shrink-0 text-violet-700 transition-transform group-hover:translate-x-0.5 dark:text-violet-300 sm:block" />
          </Link>
        </li>

        {interviewSubjects.map((subject) => {
          const Icon = subject.icon;
          return (
            <li key={subject.slug}>
              <Link
                href={`/interview/${subject.slug}`}
                className="group flex items-start gap-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm transition-colors hover:border-violet-400 hover:bg-violet-50/60 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-violet-700 dark:hover:bg-violet-950/20"
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-violet-600 text-white">
                  <Icon className="h-6 w-6" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2 text-xl font-semibold text-zinc-950 dark:text-white">
                    {subject.title}
                  </span>
                  <span className="mt-1 block text-[16px] leading-7 text-zinc-600 dark:text-zinc-300">
                    {subject.blurb}
                  </span>
                  <span className="mt-2 block text-sm text-zinc-500">
                    {subject.levelCount} levels · {subject.questionCount} questions
                  </span>
                </span>
                <ArrowRight className="mt-1 hidden h-5 w-5 shrink-0 text-violet-700 transition-transform group-hover:translate-x-0.5 dark:text-violet-300 sm:block" />
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
