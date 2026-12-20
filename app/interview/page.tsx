import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { interviewSubjects } from "@/lib/interview/catalog";

export const metadata = {
  title: "Interview | DSA Coach",
  description: "Interview question banks by topic — start with Golang.",
};

export default function InterviewHubPage() {
  return (
    <div className="space-y-10 pb-10">
      <header className="overflow-hidden rounded-3xl border border-violet-200 bg-gradient-to-br from-violet-50 via-white to-white p-6 shadow-sm dark:border-violet-900 dark:from-violet-950/50 dark:via-zinc-950 dark:to-zinc-950 sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-violet-700 dark:text-violet-300">
          Interview · {interviewSubjects.length} track{interviewSubjects.length === 1 ? "" : "s"}
        </p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-zinc-950 dark:text-white">
          Question banks for the round
        </h1>
        <p className="mt-3 max-w-2xl text-lg leading-8 text-zinc-600 dark:text-zinc-300">
          Questions only — answer out loud or on a whiteboard. Levels follow how screens escalate.
        </p>
      </header>

      <ol className="grid gap-4">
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

      <section aria-labelledby="study-tracks">
        <h2 id="study-tracks" className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white">
          Study tracks
        </h2>
        <p className="mt-2 max-w-2xl text-[16px] leading-7 text-zinc-600 dark:text-zinc-300">
          Taught concepts, separate from the question banks above.
        </p>
        <div className="mt-4 grid gap-4">
          <Link
            href="/interview/databases"
            className="group flex items-start gap-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm transition-colors hover:border-violet-400 hover:bg-violet-50/60 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-violet-700 dark:hover:bg-violet-950/20"
          >
            <span className="min-w-0 flex-1">
              <span className="block text-xl font-semibold text-zinc-950 dark:text-white">Database interviews</span>
              <span className="mt-1 block text-[16px] leading-7 text-zinc-600 dark:text-zinc-300">
                SDE-1 and SDE-2 backend databases. Each concept starts from a concrete failure and climbs to the approach you can defend.
              </span>
            </span>
            <ArrowRight className="mt-1 hidden h-5 w-5 shrink-0 text-violet-700 transition-transform group-hover:translate-x-0.5 dark:text-violet-300 sm:block" />
          </Link>
          <Link
            href="/internals"
            className="group flex items-start gap-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm transition-colors hover:border-violet-400 hover:bg-violet-50/60 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-violet-700 dark:hover:bg-violet-950/20"
          >
            <span className="min-w-0 flex-1">
              <span className="block text-xl font-semibold text-zinc-950 dark:text-white">Database internals</span>
              <span className="mt-1 block text-[16px] leading-7 text-zinc-600 dark:text-zinc-300">
                A separate book, one page at a time: storage, indexes, plans, locks, WAL, load, and the SDE-1 to SDE-3 questions.
              </span>
            </span>
            <ArrowRight className="mt-1 hidden h-5 w-5 shrink-0 text-violet-700 transition-transform group-hover:translate-x-0.5 dark:text-violet-300 sm:block" />
          </Link>
          <Link
            href="/db-design"
            className="group flex items-start gap-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm transition-colors hover:border-violet-400 hover:bg-violet-50/60 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-violet-700 dark:hover:bg-violet-950/20"
          >
            <span className="min-w-0 flex-1">
              <span className="block text-xl font-semibold text-zinc-950 dark:text-white">Database design</span>
              <span className="mt-1 block text-[16px] leading-7 text-zinc-600 dark:text-zinc-300">
                Schema design, keys, constraints, outbox, zero-downtime migrations, and 13 reference schemas to draw and compare.
              </span>
            </span>
            <ArrowRight className="mt-1 hidden h-5 w-5 shrink-0 text-violet-700 transition-transform group-hover:translate-x-0.5 dark:text-violet-300 sm:block" />
          </Link>
          <Link
            href="/lld"
            className="group flex items-start gap-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm transition-colors hover:border-violet-400 hover:bg-violet-50/60 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-violet-700 dark:hover:bg-violet-950/20"
          >
            <span className="min-w-0 flex-1">
              <span className="block text-xl font-semibold text-zinc-950 dark:text-white">Low-level design</span>
              <span className="mt-1 block text-[16px] leading-7 text-zinc-600 dark:text-zinc-300">
                A separate book in Python, one page at a time: objects, SOLID, patterns, concurrency, then parking, seats, splitwise, cache, rate limiter, pub/sub, and scheduler.
              </span>
            </span>
            <ArrowRight className="mt-1 hidden h-5 w-5 shrink-0 text-violet-700 transition-transform group-hover:translate-x-0.5 dark:text-violet-300 sm:block" />
          </Link>
          <Link
            href="/hld"
            className="group flex items-start gap-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm transition-colors hover:border-violet-400 hover:bg-violet-50/60 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-violet-700 dark:hover:bg-violet-950/20"
          >
            <span className="min-w-0 flex-1">
              <span className="block text-xl font-semibold text-zinc-950 dark:text-white">System design (HLD)</span>
              <span className="mt-1 block text-[16px] leading-7 text-zinc-600 dark:text-zinc-300">
                23-page HLD Study Book (Vol 1 &amp; 2, ByteByteGo, Hello Interview): 1-to-10M progressive evolution, diagrams, math, and 15 practice systems with hidden solutions.
              </span>
            </span>
            <ArrowRight className="mt-1 hidden h-5 w-5 shrink-0 text-violet-700 transition-transform group-hover:translate-x-0.5 dark:text-violet-300 sm:block" />
          </Link>
          <Link
            href="/cheatsheets/infra"
            className="group flex items-start gap-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm transition-colors hover:border-violet-400 hover:bg-violet-50/60 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-violet-700 dark:hover:bg-violet-950/20"
          >
            <span className="min-w-0 flex-1">
              <span className="block text-xl font-semibold text-zinc-950 dark:text-white">Infra &amp; production craft</span>
              <span className="mt-1 block text-[16px] leading-7 text-zinc-600 dark:text-zinc-300">
                Docker, Kubernetes probes &amp; limits, observability (RED/USE, OTel), REST/gRPC/TLS/Auth, and safe CI/CD rollouts.
              </span>
            </span>
            <ArrowRight className="mt-1 hidden h-5 w-5 shrink-0 text-violet-700 transition-transform group-hover:translate-x-0.5 dark:text-violet-300 sm:block" />
          </Link>
        </div>
      </section>
    </div>
  );
}
